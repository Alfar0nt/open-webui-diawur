import { test } from 'node:test';
import assert from 'node:assert/strict';
import { renderMarkdown, escapeHtml } from '../js/markdown.js';

test('code fence becomes highlighted SQL block', () => {
  const html = renderMarkdown('```sql\nSELECT 1;\n```');
  assert.match(html, /<pre><code class="language-sql/);
  assert.match(html, /hljs/);
  assert.match(html, /SELECT/);
});

test('raw <script> is escaped, never executable', () => {
  const html = renderMarkdown('<script>alert(1)</script>');
  assert.ok(!/<script/i.test(html), html);
});

test('inline html handlers are escaped', () => {
  const html = renderMarkdown('<img src=x onerror="alert(1)">');
  assert.ok(!/<img/i.test(html), html);
  assert.ok(!/<[^>]*onerror/i.test(html), html); // no live tag → not an attribute
  assert.match(html, /&lt;img/);
});

test('javascript: links are stripped', () => {
  const html = renderMarkdown('[click](javascript:alert(1))');
  assert.ok(!/javascript:/i.test(html), html);
  assert.match(html, /click/);
});

test('http links are kept', () => {
  const html = renderMarkdown('[w3](https://www.w3schools.com)');
  assert.match(html, /<a href="https:\/\/www\.w3schools\.com"/);
});

test('escapeHtml covers the 5 entities', () => {
  assert.equal(escapeHtml(`&<>"'`), '&amp;&lt;&gt;&quot;&#39;');
});
