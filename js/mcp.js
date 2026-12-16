import { bus } from './bus.js';

const DEFAULT_BRIDGE = 'http://127.0.0.1:3001';

async function readSettings() {
  try {
    const m = await import('./store.js');
    if (m && typeof m.getSettings === 'function') return m.getSettings();
  } catch {}
  try {
    const raw = localStorage.getItem('w3chat.v1');
    if (raw) {
      const p = JSON.parse(raw);
      if (p && p.settings) return p.settings;
    }
  } catch {}
  try {
    const cfg = await (await fetch('./config.json', { cache: 'no-store' })).json();
    return { bridgeUrl: cfg.bridgeUrl || DEFAULT_BRIDGE };
  } catch {}
  return { bridgeUrl: DEFAULT_BRIDGE };
}

export async function getBridgeUrl() {
  const s = await readSettings();
  return (s && s.bridgeUrl) || DEFAULT_BRIDGE;
}

async function bridgeFetch(path, init) {
  const base = await getBridgeUrl();
  const res = await fetch(base + path, init);
  if (!res.ok) {
    const txt = await res.text().catch(() => '');
    throw new Error(`bridge ${res.status}: ${txt || res.statusText}`);
  }
  return res.json();
}

let schemaCache = null;
let schemaCacheBridge = null;

export async function listServers() {
  return bridgeFetch('/servers', { method: 'GET' });
}

export async function listTools(server) {
  const data = await bridgeFetch('/tools/list', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ server }),
  });
  return data.tools || [];
}

export async function callTool(server, name, args) {
  const data = await bridgeFetch('/tools/call', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ server, name, arguments: args || {} }),
  });
  if (data && data.isError) {
    const msg = (data.content && data.content.map((c) => c.text || '').join('\n')) || 'tool error';
    throw new Error(msg);
  }
  return data;
}

export async function getToolSchemas() {
  const base = await getBridgeUrl();
  if (schemaCache && schemaCacheBridge === base) return schemaCache;
  let servers;
  try { servers = await listServers(); } catch { return []; }
  const schemas = [];
  for (const s of servers) {
    const name = typeof s === 'string' ? s : s.name;
    let tools = [];
    try { tools = await listTools(name); } catch { tools = []; }
    for (const t of tools) {
      schemas.push({
        type: 'function',
        function: {
          name: `${name}__${t.name}`,
          description: t.description || '',
          parameters: t.inputSchema || { type: 'object', properties: {} },
        },
      });
    }
  }
  schemaCache = schemas;
  schemaCacheBridge = base;
  return schemas;
}

export function invalidateSchemaCache() {
  schemaCache = null;
  schemaCacheBridge = null;
}

try {
  bus.addEventListener('settings:changed', () => invalidateSchemaCache());
} catch {}

export async function panelRender(root) {
  const container = root || document.getElementById('modal-root');
  if (!container) return;
  container.innerHTML = '';
  const wrap = document.createElement('div');
  wrap.className = 'tools-panel';
  const title = document.createElement('h3');
  title.textContent = 'Tools';
  wrap.appendChild(title);
  let servers = [];
  try { servers = await listServers(); } catch (e) {
    const err = document.createElement('p');
    err.textContent = 'Bridge tidak terjangkau: ' + (e.message || e);
    wrap.appendChild(err);
    container.appendChild(wrap);
    return;
  }
  for (const s of servers) {
    const name = typeof s === 'string' ? s : s.name;
    const sec = document.createElement('section');
    const h = document.createElement('h4');
    h.textContent = name;
    sec.appendChild(h);
    let tools = [];
    try { tools = await listTools(name); } catch { tools = []; }
    const ul = document.createElement('ul');
    for (const t of tools) {
      const li = document.createElement('li');
      const btn = document.createElement('button');
      btn.textContent = t.name;
      btn.title = t.description || '';
      btn.addEventListener('click', async () => {
        try {
          const res = await callTool(name, t.name, {});
          // eslint-disable-next-line no-console
          console.log('tool result', res);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.error(e);
        }
      });
      li.appendChild(btn);
      ul.appendChild(li);
    }
    sec.appendChild(ul);
    wrap.appendChild(sec);
  }
  container.appendChild(wrap);
}
