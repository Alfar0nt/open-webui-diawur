import { test } from 'node:test';
import assert from 'node:assert/strict';
import { deriveTitle, applyNeutralTitle, TITLES, FORBIDDEN } from '../js/stealth.js';

test('deriveTitle trims and collapses whitespace', () => {
  assert.equal(deriveTitle('  Optimasi   query   JOIN  '), 'Optimasi query JOIN');
});

test('deriveTitle caps length at 60 without breaking layout', () => {
  const long = 'SELECT ' + 'very_long_column_name, '.repeat(10) + 'FROM t';
  const title = deriveTitle(long);
  assert.ok(title.length <= 60, `${title.length}: ${title}`);
  assert.equal(title, title.trim());
});

test('deriveTitle falls back for empty input', () => {
  assert.equal(deriveTitle('   '), 'New Tutorial');
  assert.equal(deriveTitle(null), 'New Tutorial');
});

test('static labels never contain forbidden words', () => {
  for (const label of [...Object.values(TITLES), deriveTitle('')]) {
    assert.ok(!FORBIDDEN.test(label), label);
  }
});

test('deriveTitle keeps the user query as-is (user text is not a static label)', () => {
  assert.equal(deriveTitle('chatbot basics'), 'chatbot basics');
});

test('applyNeutralTitle sets a neutral document title', () => {
  globalThis.document = { title: '' };
  assert.equal(applyNeutralTitle('tutorial'), 'SQL Tutorial');
  assert.equal(globalThis.document.title, 'SQL Tutorial');
  assert.ok(!FORBIDDEN.test(globalThis.document.title));
  delete globalThis.document;
});
