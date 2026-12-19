import http from 'node:http';
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const TIMEOUT_MS = 30000;
const isWin = process.platform === 'win32';

// mcp.json di-commit pakai path WSL (/mnt/c/...). Terjemahkan saat jalan di Windows native.
function exePath(p) {
  const m = /^\/mnt\/([a-z])(\/.*)?$/i.exec(p);
  return m && isWin ? `${m[1].toUpperCase()}:${(m[2] || '').replace(/\//g, '\\')}` : p;
}

// Placeholder di mcp.json = folder home user Windows yang sebenarnya.
function resolveRoot(arg) {
  if (isWin && /^c:\\users\\yourname$/i.test(arg) && process.env.USERPROFILE) return process.env.USERPROFILE;
  return arg;
}

function parseArgs(argv) {
  let port = 3001;
  let configPath = process.env.MCP_CONFIG || null;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--port') port = Number(argv[++i]);
    else if (argv[i] === '--config') configPath = argv[++i];
  }
  if (!configPath) configPath = './mcp.json';
  return { port, configPath };
}

const { port, configPath } = parseArgs(process.argv.slice(2));
const config = JSON.parse(fs.readFileSync(configPath, 'utf8'));
const serverDefs = config.servers || {};

const procs = new Map();
let nextId = 1;

function setCors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
  res.setHeader('Access-Control-Allow-Methods', 'GET,POST,OPTIONS');
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];
    req.on('data', (c) => chunks.push(c));
    req.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
    req.on('error', reject);
  });
}

function json(res, status, obj) {
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(obj));
}

function spawnServer(name) {
  const def = serverDefs[name];
  if (!def) throw new Error(`unknown server: ${name}`);
  const cmd = def.command;
  const proc = spawn(exePath(cmd[0]), cmd.slice(1).map((a) => resolveRoot(exePath(a))), { stdio: ['pipe', 'pipe', 'pipe'] });
  const entry = { name, proc, pending: new Map(), buffer: '', ready: null, exited: false };
  proc.stdout.on('data', (chunk) => {
    entry.buffer += chunk.toString('utf8');
    let idx;
    while ((idx = entry.buffer.indexOf('\n')) !== -1) {
      const line = entry.buffer.slice(0, idx).trim();
      entry.buffer = entry.buffer.slice(idx + 1);
      if (!line) continue;
      let msg;
      try { msg = JSON.parse(line); } catch { continue; }
      if (msg.id !== undefined && entry.pending.has(msg.id)) {
        const p = entry.pending.get(msg.id);
        entry.pending.delete(msg.id);
        clearTimeout(p.timer);
        if (msg.error) p.reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else p.resolve(msg.result);
      }
    }
  });
  proc.stderr.on('data', (chunk) => { process.stderr.write(`[${name}] ${chunk}`); });
  proc.stdin.on('error', () => {});
  // spawn gagal (ENOENT dsb) harus jadi error HTTP, bukan crash process.
  proc.on('error', (err) => {
    entry.exited = true;
    procs.delete(name);
    for (const p of entry.pending.values()) { clearTimeout(p.timer); p.reject(err); }
    entry.pending.clear();
  });
  proc.on('exit', (code) => {
    entry.exited = true;
    procs.delete(name);
    for (const p of entry.pending.values()) { clearTimeout(p.timer); p.reject(new Error(`server exited (${code})`)); }
    entry.pending.clear();
  });
  entry.ready = (async () => {
    const result = await requestRaw(entry, 'initialize', {
      protocolVersion: '2024-11-05',
      capabilities: {},
      clientInfo: { name: 'mcp-bridge', version: '1' },
    });
    try { proc.stdin.write(JSON.stringify({ jsonrpc: '2.0', method: 'notifications/initialized', params: {} }) + '\n'); } catch {}
    return result;
  })();
  procs.set(name, entry);
  return entry;
}

function requestRaw(entry, method, params) {
  return new Promise((resolve, reject) => {
    const id = nextId++;
    const timer = setTimeout(() => {
      entry.pending.delete(id);
      reject(new Error('timeout'));
    }, TIMEOUT_MS);
    entry.pending.set(id, { resolve, reject, timer });
    const msg = { jsonrpc: '2.0', id, method };
    if (params !== undefined) msg.params = params;
    try {
      entry.proc.stdin.write(JSON.stringify(msg) + '\n');
    } catch (e) {
      entry.pending.delete(id);
      clearTimeout(timer);
      reject(e);
    }
  });
}

function ensureServer(name) {
  if (!serverDefs[name]) throw new Error(`unknown server: ${name}`);
  let entry = procs.get(name);
  if (!entry || entry.exited) entry = spawnServer(name);
  return entry;
}

async function callServer(name, method, params) {
  const entry = ensureServer(name);
  await entry.ready;
  return requestRaw(entry, method, params);
}

const httpServer = http.createServer(async (req, res) => {
  setCors(res);
  if (req.method === 'OPTIONS') { res.statusCode = 204; res.end(); return; }
  try {
    const url = new URL(req.url, 'http://127.0.0.1');
    if (req.method === 'GET' && url.pathname === '/health') {
      const list = Object.keys(serverDefs).map((name) => {
        const e = procs.get(name);
        return { name, ready: !!(e && !e.exited && e.ready) };
      });
      json(res, 200, { ok: true, servers: list });
      return;
    }
    if (req.method === 'GET' && url.pathname === '/servers') {
      json(res, 200, Object.keys(serverDefs).map((name) => ({ name })));
      return;
    }
    if (req.method === 'POST' && url.pathname === '/tools/list') {
      const body = JSON.parse(await readBody(req) || '{}');
      const result = await callServer(body.server, 'tools/list', {});
      json(res, 200, { tools: result.tools || [] });
      return;
    }
    if (req.method === 'POST' && url.pathname === '/tools/call') {
      const body = JSON.parse(await readBody(req) || '{}');
      const result = await callServer(body.server, 'tools/call', { name: body.name, arguments: body.arguments || {} });
      json(res, 200, result);
      return;
    }
    json(res, 404, { error: 'not found' });
  } catch (e) {
    json(res, 500, { error: e.message || String(e) });
  }
});

httpServer.listen(port, '127.0.0.1', () => {
  process.stderr.write(`mcp-bridge listening on 127.0.0.1:${port}\n`);
});
