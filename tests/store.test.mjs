import { test } from 'node:test';
import assert from 'node:assert/strict';

// Shim localStorage untuk uji di Node.
const mem = new Map();
globalThis.localStorage = {
  getItem: k => (mem.has(k) ? mem.get(k) : null),
  setItem: (k, v) => mem.set(k, String(v)),
  removeItem: k => mem.delete(k),
};

const s = await import('../js/store.js');

test('createSession + appendMessage persists', () => {
  mem.clear();
  const sess = s.createSession({ title: 'SELECT basics', categoryTab: 'SQL' });
  assert.match(sess.id, /^s_/);
  assert.equal(sess.title, 'SELECT basics');
  assert.equal(sess.categoryTab, 'SQL');
  assert.equal(s.getActiveId(), sess.id);
  const ok = s.appendMessage(sess.id, { role: 'user', content: 'hi' });
  assert.equal(ok, true);
  assert.equal(s.getSession(sess.id).messages.length, 1);
  assert.equal(s.getSession(sess.id).messages[0].role, 'user');
});

test('appendMessage pada id tidak dikenal mengembalikan false', () => {
  mem.clear();
  s.createSession({ title: 'x', categoryTab: 'SQL' });
  assert.equal(s.appendMessage('s_tidak_ada', { role: 'user', content: 'hi' }), false);
});

test('rename & delete sesi', () => {
  mem.clear();
  const sess = s.createSession({ title: 'lama', categoryTab: 'SQL' });
  assert.equal(s.renameSession(sess.id, 'baru'), true);
  assert.equal(s.getSession(sess.id).title, 'baru');
  assert.equal(s.deleteSession(sess.id), true);
  assert.equal(s.getSession(sess.id), undefined);
  assert.equal(s.deleteSession('s_tidak_ada'), false);
});

test('korup JSON mereset tanpa melempar', () => {
  mem.clear();
  mem.set('w3chat.v1', '{bad');
  assert.deepEqual(s.listSessions(), []);
  assert.equal(s.getSettings().apiKey, '');
  assert.equal(s.getTheme(), 'light');
});

test('setTheme & getTheme', () => {
  mem.clear();
  s.setTheme('dark');
  assert.equal(s.getTheme(), 'dark');
  assert.equal(globalThis.localStorage.getItem('w3chat.theme'), 'dark');
});
