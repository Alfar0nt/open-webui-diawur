// Buffer→chat:full (W2 v2). No per-chunk rendering: chat:start → chat:full once (whole answer).
// Deltas stay in memory; abort emits chat:full with the partial text (never a network error).
import { emit } from './bus.js';
import * as store from './store.js';

const MAX_TOOL_HOPS = 5;
const streams = new Map(); // sessionId -> AbortController

export function parseSSE(line) {
  const s = String(line ?? '').trim();
  if (!s.startsWith('data:')) return { done: false, delta: '' };
  const payload = s.slice(5).trim();
  if (payload === '[DONE]') return { done: true, delta: '' };
  let json;
  try { json = JSON.parse(payload); } catch { return { done: false, delta: '' }; }
  const ch = json.choices?.[0];
  return {
    done: false,
    delta: ch?.delta?.content || '',
    toolCalls: ch?.delta?.tool_calls,
    finishReason: ch?.finish_reason,
    raw: json,
  };
}

// Split a growing text buffer into complete SSE frames (blank-line separated). Returns the leftover.
export function splitFrames(buf = '') {
  const t = String(buf).replace(/\r\n/g, '\n');
  const i = t.lastIndexOf('\n\n');
  if (i === -1) return { frames: [], rest: t };
  return { frames: t.slice(0, i).split('\n\n').filter(Boolean), rest: t.slice(i + 2) };
}

export async function sendChat({ sessionId, messages = [], tools = null } = {}) {
  if (!sessionId) return;
  abort(sessionId); // supersede any in-flight request for this session
  const ctrl = new AbortController();
  streams.set(sessionId, ctrl);
  emit('chat:start', { sessionId });

  const settings = store.getSettings?.() || {};
  const cfg = globalThis.__W3_CONFIG || {};
  const baseUrl = String(settings.baseUrl || cfg.baseUrl || '').replace(/\/+$/, '');
  const model = settings.model || cfg.model || '';
  const convo = messages.slice();
  let acc = '';

  const full = (extra = {}) => {
    if (acc) {
      try { store.appendMessage(sessionId, { role: 'assistant', content: acc, createdAt: Date.now() }); }
      catch (e) { console.warn('appendMessage', e); }
    }
    emit('chat:full', { sessionId, message: { role: 'assistant', content: acc, createdAt: Date.now() }, ...extra });
  };

  try {
    const toolList = tools || (settings.mcpEnabled ? await loadToolSchemas() : []);
    // No tools → stream; with tools → non-stream hops so tool_calls can be resolved, then one full answer.
    const stream = !toolList.length;
    for (let hop = 0; hop < MAX_TOOL_HOPS; hop += 1) {
      const { text, calls } = await runHop({
        baseUrl, apiKey: settings.apiKey, model, messages: convo, tools: toolList, ctrl, stream,
        onText: (d) => { acc += d; }, // accumulate so abort still has the partial text
      });
      if (!calls.length) break;
      convo.push({ role: 'assistant', content: text || null, tool_calls: calls });
      for (const call of calls) convo.push({ role: 'tool', tool_call_id: call.id, content: await execTool(call, sessionId) });
    }
    full();
  } catch (err) {
    if (err?.name === 'AbortError' || ctrl.signal.aborted) full({ aborted: true });
    else emit('chat:error', { sessionId, error: describeError(err) });
  } finally {
    if (streams.get(sessionId) === ctrl) streams.delete(sessionId);
  }
}

async function runHop({ baseUrl, apiKey, model, messages, tools, ctrl, stream, onText }) {
  const body = { model, messages, stream };
  if (tools?.length) body.tools = tools;

  const res = await fetch(`${baseUrl}/chat/completions`, {
    method: 'POST',
    signal: ctrl.signal,
    headers: {
      'Content-Type': 'application/json',
      ...(apiKey ? { Authorization: `Bearer ${apiKey}` } : {}),
    },
    body: JSON.stringify(body),
  });
  if (!res.ok) {
    const e = new Error(`HTTP ${res.status}`);
    e.status = res.status;
    throw e;
  }

  if (!stream || !res.body?.getReader) {
    const json = await res.json();
    const ch = json.choices?.[0];
    const text = ch?.message?.content || ch?.delta?.content || '';
    if (text) onText?.(text);
    return { text, calls: ch?.message?.tool_calls || ch?.delta?.tool_calls || [] };
  }

  const reader = res.body.getReader();
  const dec = new TextDecoder();
  const calls = [];
  let buf = '';
  let text = '';

  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    buf += dec.decode(value, { stream: true });
    const split = splitFrames(buf);
    buf = split.rest;
    for (const frame of split.frames) {
      for (const line of frame.split('\n')) {
        const p = parseSSE(line);
        if (p.done) return { text, calls };
        if (p.delta) {
          text += p.delta;
          onText?.(p.delta);
        }
        if (p.toolCalls) mergeToolCalls(calls, p.toolCalls);
      }
    }
  }
  return { text, calls };
}

function mergeToolCalls(acc, chunks) {
  for (const c of chunks) {
    const i = c.index ?? acc.length;
    acc[i] ||= { id: '', type: 'function', function: { name: '', arguments: '' } };
    if (c.id) acc[i].id = c.id;
    if (c.function?.name) acc[i].function.name += c.function.name;
    if (c.function?.arguments) acc[i].function.arguments += c.function.arguments;
  }
}

async function loadMCP() {
  try { return await import('./mcp.js'); } catch { return null; } // W3 may be absent
}

async function loadToolSchemas() {
  const mcp = await loadMCP();
  try { return (await mcp?.getToolSchemas?.()) || []; } catch { return []; }
}

async function execTool(call, sessionId) {
  const full = call.function?.name || '';
  const cut = full.indexOf('__'); // split on the FIRST __ only
  const server = cut > 0 ? full.slice(0, cut) : '';
  const name = cut > 0 ? full.slice(cut + 2) : full;
  let args = {};
  try { args = JSON.parse(call.function?.arguments || '{}'); } catch { /* keep {} */ }

  emit('tool:activity', { sessionId, name: full, status: 'running' });
  const mcp = await loadMCP();
  try {
    const out = await mcp.callTool(server, name, args);
    emit('tool:activity', { sessionId, name: full, status: 'done' });
    return typeof out === 'string' ? out : JSON.stringify(out?.content ?? out);
  } catch (err) {
    emit('tool:activity', { sessionId, name: full, status: 'error' });
    return `ERROR: ${err.message}`;
  }
}

export function abort(sessionId) {
  const ctrl = streams.get(sessionId);
  if (ctrl) { ctrl.abort(); streams.delete(sessionId); }
}

export function abortAll() {
  for (const id of [...streams.keys()]) abort(id);
}

function describeError(err) {
  if (err?.status === 401) return 'Periksa kunci di Pengaturan.';
  if (err?.status === 429) return 'Terlalu banyak permintaan. Coba lagi sebentar lagi.';
  if (err?.status) return `Gateway menolak permintaan (HTTP ${err.status}).`;
  const settings = store.getSettings?.() || {};
  const base = String(settings.baseUrl || globalThis.__W3_CONFIG?.baseUrl || '');
  const host = base.replace(/^https?:\/\//, '').replace(/\/.*$/, '');
  return host ? `Gateway ${host} tidak terjangkau.` : 'Gateway tidak terjangkau.';
}
