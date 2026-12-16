import { test } from 'node:test';
import assert from 'node:assert/strict';

async function setup(handler) {
  const calls = [];
  globalThis.fetch = async (input, init) => {
    calls.push({ url: String(input), headers: init && init.headers, body: init && init.body });
    return handler(calls.length - 1, input, init);
  };
  const api = await import('../js/api.js');
  return { api, calls };
}

test('listModels mengirim Bearer & parse data[].id', async () => {
  const { api, calls } = await setup(() => new Response(JSON.stringify({ data: [{ id: 'm1' }, { id: 'm2' }] }), { status: 200, headers: { 'content-type': 'application/json' } }));
  api.setAuth({ baseUrl: 'http://127.0.0.1:20128/v1', apiKey: 'kunci-123' });
  const models = await api.listModels();
  assert.deepEqual(models, ['m1', 'm2']);
  assert.equal(calls[0].url, 'http://127.0.0.1:20128/v1/models');
  const auth = calls[0].headers && (calls[0].headers.Authorization || calls[0].headers.authorization);
  assert.equal(auth, 'Bearer kunci-123');
  assert.equal(calls[0].headers && (calls[0].headers['content-type'] || calls[0].headers['Content-Type']), 'application/json');
  assert.equal(calls[0].body, undefined);
});

test('listModels gagal mengembalikan [] (tanpa crash)', async () => {
  const { api } = await setup(() => { throw new Error('HTTP 401'); });
  api.setAuth({ baseUrl: 'http://127.0.0.1:20128/v1', apiKey: 'kunci-123' });
  assert.deepEqual(await api.listModels(), []);
});

test('apiError 401 mengandung "kunci"', async () => {
  const { api } = await setup(() => {});
  assert.ok(/kunci/i.test(api.apiError(new Error('HTTP 401'))));
});

test('apiError TypeError (jaringan) mengandung "tidak terjangkau"', async () => {
  const { api } = await setup(() => {});
  assert.ok(/tidak terjangkau/i.test(api.apiError(new TypeError('failed to fetch'))));
});
