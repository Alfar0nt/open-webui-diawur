import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseSSE, splitFrames } from '../js/chat.js';

function memStorage() {
  const mem = new Map();
  globalThis.localStorage = {
    getItem: (k) => (mem.has(k) ? mem.get(k) : null),
    setItem: (k, v) => mem.set(k, String(v)),
    removeItem: (k) => mem.delete(k),
  };
  return mem;
}

function record(bus) {
  const events = [];
  for (const name of ['chat:start', 'chat:full', 'chat:error', 'chat:stream']) {
    bus.addEventListener(name, (e) => events.push([name, e.detail]));
  }
  return events;
}

function sseFetch(frames, delay = 10) {
  const enc = new TextEncoder();
  return async (url, init) => {
    let i = 0;
    return new Response(new ReadableStream({
      async pull(c) {
        if (init?.signal?.aborted) return c.error(new DOMException('Aborted', 'AbortError'));
        if (i >= frames.length) return c.close();
        await new Promise((r) => setTimeout(r, delay));
        c.enqueue(enc.encode(frames[i++]));
      },
    }), { status: 200 });
  };
}

test('parseSSE extracts a content delta', () => {
  const r = parseSSE('data: {"choices":[{"delta":{"content":"Hi"}}]}');
  assert.equal(r.done, false);
  assert.equal(r.delta, 'Hi');
});

test('parseSSE detects [DONE]', () => {
  const r = parseSSE('data: [DONE]');
  assert.equal(r.done, true);
  assert.equal(r.delta, '');
});

test('parseSSE ignores blank / comment / malformed frames', () => {
  for (const line of ['', ': keep-alive', 'data: {bad json']) {
    const r = parseSSE(line);
    assert.equal(r.done, false);
    assert.equal(r.delta, '');
  }
});

test('parseSSE exposes tool_calls chunks for the tool-loop', () => {
  const chunk = { index: 0, id: 'c1', function: { name: 'pdfcraft__doc_open', arguments: '{"pa' } };
  const r = parseSSE(`data: ${JSON.stringify({ choices: [{ delta: { tool_calls: [chunk] } }] })}`);
  assert.equal(r.toolCalls[0].function.name, 'pdfcraft__doc_open');
});

test('splitFrames waits for the blank-line terminator', () => {
  let { frames, rest } = splitFrames('data: {"a":1}\n\ndata: {"b"');
  assert.deepEqual(frames, ['data: {"a":1}']);
  assert.equal(rest, 'data: {"b"');

  ({ frames, rest } = splitFrames(`${rest}:2}\n\n`));
  assert.deepEqual(frames, ['data: {"b":2}']);
  assert.equal(rest, '');
});

test('splitFrames tolerates CRLF', () => {
  const { frames, rest } = splitFrames('data: x\r\n\r\n');
  assert.deepEqual(frames, ['data: x']);
  assert.equal(rest, '');
});

test('streamed answer arrives once via chat:full (no chat:stream, no chat:done)', async () => {
  memStorage();
  const realFetch = globalThis.fetch;
  globalThis.fetch = sseFetch([
    'data: {"choices":[{"delta":{"content":"Use an "}}]}\n\n',
    'data: {"choices":[{"delta":{"content":"index."}}]}\n\n',
    'data: [DONE]\n\n',
  ]);

  const store = await import('../js/store.js');
  store.setSettings({ baseUrl: 'http://127.0.0.1:1/v1', apiKey: 'k', model: 'm' });
  const sess = store.createSession({ title: 'single render' });
  const { bus } = await import('../js/bus.js');
  const events = record(bus);

  const { sendChat } = await import('../js/chat.js');
  await sendChat({ sessionId: sess.id, messages: [{ role: 'user', content: 'q' }] });
  globalThis.fetch = realFetch;

  const names = events.map(([n]) => n);
  assert.equal(names[0], 'chat:start');
  assert.equal(names.filter((n) => n === 'chat:full').length, 1, names.join(','));
  assert.ok(!names.includes('chat:stream'));
  assert.ok(!names.includes('chat:error'));
  const full = events.find(([n]) => n === 'chat:full')[1];
  assert.equal(full.message.content, 'Use an index.');
  assert.equal(store.getSession(sess.id).messages.at(-1).content, 'Use an index.');
});

test('abort mid-stream emits chat:full with the partial text (not chat:error)', async () => {
  memStorage();
  const realFetch = globalThis.fetch;
  const frames = Array.from({ length: 8 }, (_, i) => `data: {"choices":[{"delta":{"content":"W${i}"}}]}\n\n`);
  globalThis.fetch = sseFetch(frames, 15);

  const store = await import('../js/store.js');
  store.setSettings({ baseUrl: 'http://127.0.0.1:1/v1', apiKey: 'k', model: 'm' });
  const sess = store.createSession({ title: 'abort case' });
  const { bus } = await import('../js/bus.js');
  const events = record(bus);

  const { sendChat, abort } = await import('../js/chat.js');
  const pending = sendChat({ sessionId: sess.id, messages: [{ role: 'user', content: 'q' }] });
  await new Promise((r) => setTimeout(r, 60));
  abort(sess.id);
  await pending;
  globalThis.fetch = realFetch;

  const names = events.map(([n]) => n);
  assert.equal(names.filter((n) => n === 'chat:full').length, 1, names.join(','));
  assert.ok(!names.includes('chat:error'));
  const full = events.find(([n]) => n === 'chat:full')[1];
  assert.match(full.message.content, /^W0/);
  assert.equal(store.getSession(sess.id).messages.at(-1).content, full.message.content);
});
