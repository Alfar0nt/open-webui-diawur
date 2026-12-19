import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const FAKE_SERVER = `import readline from 'node:readline';
const rl = readline.createInterface({ input: process.stdin });
rl.on('line', (line) => {
  if (!line.trim()) return;
  let msg;
  try { msg = JSON.parse(line); } catch { return; }
  if (msg.method === 'initialize') {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { protocolVersion: '2024-11-05', capabilities: {}, serverInfo: { name: 'fake', version: '1' } } }) + '\\n');
  } else if (msg.method === 'notifications/initialized') {
    // no response
  } else if (msg.method === 'tools/list') {
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { tools: [{ name: 'echo', description: 'echo tool', inputSchema: { type: 'object' } }] } }) + '\\n');
  } else if (msg.method === 'tools/call') {
    const args = (msg.params && msg.params.arguments) || {};
    process.stdout.write(JSON.stringify({ jsonrpc: '2.0', id: msg.id, result: { content: [{ type: 'text', text: JSON.stringify(args) }], isError: false } }) + '\\n');
  }
});
`;

test('bridge: cors preflight, tools list, tools call with spaced args', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'br-'));
  const fakePath = path.join(dir, 'fake.mjs');
  fs.writeFileSync(fakePath, FAKE_SERVER);
  const cfgPath = path.join(dir, 'mcp.json');
  fs.writeFileSync(cfgPath, JSON.stringify({ servers: { fake: { command: ['node', fakePath] } } }));

  const port = 3199;
  const bridgePath = path.resolve('tools/mcp-bridge.mjs');
  const bridge = spawn(process.execPath, [bridgePath, '--port', String(port), '--config', cfgPath], {
    stdio: ['ignore', 'pipe', 'pipe'],
    cwd: process.cwd(),
  });
  let stderr = '';
  bridge.stderr.on('data', (c) => { stderr += c.toString(); });

  t.after(() => { try { bridge.kill(); } catch {} });

  async function waitReady() {
    for (let i = 0; i < 50; i++) {
      try {
        const r = await fetch(`http://127.0.0.1:${port}/health`);
        if (r.ok) return;
      } catch {}
      await new Promise((r) => setTimeout(r, 100));
    }
    throw new Error('bridge not ready: ' + stderr);
  }
  await waitReady();

  const opt = await fetch(`http://127.0.0.1:${port}/tools/list`, { method: 'OPTIONS' });
  assert.equal(opt.status, 204);
  assert.equal(opt.headers.get('access-control-allow-origin'), '*');
  assert.equal(opt.headers.get('access-control-allow-methods'), 'GET,POST,OPTIONS');

  const lr = await fetch(`http://127.0.0.1:${port}/tools/list`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ server: 'fake' }),
  });
  assert.equal(lr.status, 200);
  const lj = await lr.json();
  assert.deepEqual(lj.tools.map((x) => x.name), ['echo']);

  const cr = await fetch(`http://127.0.0.1:${port}/tools/call`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ server: 'fake', name: 'echo', arguments: { text: 'hello world', path: '/a b/c' } }),
  });
  assert.equal(cr.status, 200);
  const cj = await cr.json();
  assert.equal(cj.isError, false);
  const parsed = JSON.parse(cj.content[0].text);
  assert.equal(parsed.text, 'hello world');
  assert.equal(parsed.path, '/a b/c');
});

test('bridge: missing executable returns 500, does not kill the server', async (t) => {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'br-miss-'));
  const cfgPath = path.join(dir, 'mcp.json');
  fs.writeFileSync(cfgPath, JSON.stringify({ servers: { gone: { command: ['/nope/definitely-missing.exe', 'mcp'] } } }));

  const port = 3198;
  const bridge = spawn(process.execPath, [path.resolve('tools/mcp-bridge.mjs'), '--port', String(port), '--config', cfgPath], {
    stdio: ['ignore', 'pipe', 'pipe'],
    cwd: process.cwd(),
  });
  t.after(() => { try { bridge.kill(); } catch {} });
  let exited = false;
  bridge.on('exit', () => { exited = true; });

  for (let i = 0; i < 50; i++) {
    try { if ((await fetch(`http://127.0.0.1:${port}/health`)).ok) break; } catch {}
    await new Promise((r) => setTimeout(r, 100));
  }

  const r = await fetch(`http://127.0.0.1:${port}/tools/call`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ server: 'gone', name: 'x', arguments: {} }),
  });
  assert.equal(r.status, 500);
  assert.match((await r.json()).error, /ENOENT|spawn/);
  assert.equal(exited, false);
  assert.equal((await fetch(`http://127.0.0.1:${port}/health`)).status, 200);
});
