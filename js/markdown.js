// Markdown → safe HTML + W3Schools "Example" cards (W2).
// Renderer-level escaping keeps this usable in Node tests (DOMPurify needs a DOM, so it is only a browser extra).
import { marked } from '../vendor/marked.esm.js';
import hljs from '../vendor/highlight.esm.js';
import DOMPurify from '../vendor/dompurify.esm.js';

const SAFE_URL = /^(https?:|mailto:|#|\/|\.{0,2}\/)/i;
const ENT = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export function escapeHtml(s = '') {
  return String(s).replace(/[&<>"']/g, (c) => ENT[c]);
}

function highlight(code, lang) {
  if (lang && hljs.getLanguage?.(lang)) {
    try { return hljs.highlight(code, { language: lang, ignoreIllegals: true }).value; } catch { /* fall through */ }
  }
  return escapeHtml(code);
}

marked.use({
  gfm: true,
  breaks: false,
  renderer: {
    html({ text }) { return escapeHtml(text); },
    code({ text, lang }) {
      const l = (lang || '').trim().split(/\s+/)[0];
      const cls = l ? `language-${escapeHtml(l)} hljs` : 'hljs';
      return `<pre><code class="${cls}">${highlight(text, l)}</code></pre>\n`;
    },
    link({ href = '', title, text }) {
      if (!SAFE_URL.test(href)) return text;
      return `<a href="${escapeHtml(href)}"${title ? ` title="${escapeHtml(title)}"` : ''}>${text}</a>`;
    },
    image({ href = '', title, text }) {
      if (!/^https?:\/\//i.test(href)) return escapeHtml(text);
      return `<img src="${escapeHtml(href)}" alt="${escapeHtml(text)}"${title ? ` title="${escapeHtml(title)}"` : ''}>`;
    },
  },
});

export function renderMarkdown(md = '') {
  let html;
  try { html = marked.parse(String(md ?? '')); } catch { html = `<p>${escapeHtml(md)}</p>`; }
  if (typeof DOMPurify?.sanitize === 'function') {
    try { html = DOMPurify.sanitize(html, { USE_PROFILES: { html: true } }); } catch { /* keep escaped output */ }
  }
  return html;
}

// Browser only: turn every <pre><code> into a W3Schools "Example" card. Idempotent (data-example).
export function wrapExamples(rootEl) {
  if (!rootEl?.querySelectorAll || typeof document === 'undefined') return 0;
  let wrapped = 0;
  for (const pre of [...rootEl.querySelectorAll('pre')]) {
    if (pre.closest('[data-example]')) continue;
    const code = pre.querySelector('code');
    if (!code) continue;

    const card = document.createElement('div');
    card.className = 'example';
    card.dataset.example = '';

    const title = document.createElement('div');
    title.className = 'example-title';
    title.textContent = 'Example';

    const body = document.createElement('div');
    body.className = 'example-code';
    pre.replaceWith(card);
    body.append(pre);

    const actions = document.createElement('div');
    actions.className = 'example-actions';
    const copy = document.createElement('button');
    copy.type = 'button';
    copy.className = 'example-btn';
    copy.textContent = 'Copy Code';
    copy.addEventListener('click', () => {
      const text = code.textContent;
      if (navigator.clipboard?.writeText) navigator.clipboard.writeText(text).catch(() => {});
      else {
        const ta = document.createElement('textarea');
        ta.value = text;
        document.body.append(ta);
        ta.select();
        try { document.execCommand('copy'); } catch { /* ignore */ }
        ta.remove();
      }
      copy.textContent = 'Copied!';
      setTimeout(() => { copy.textContent = 'Copy Code'; }, 1200);
    });
    const tryIt = document.createElement('button');
    tryIt.type = 'button';
    tryIt.className = 'example-btn example-btn-ghost';
    tryIt.textContent = 'Try it Yourself »';
    tryIt.addEventListener('click', () => {
      const input = document.getElementById('followup-input');
      if (input) { input.value = code.textContent; input.focus(); }
      else copy.click();
    });
    actions.append(copy, tryIt);
    card.append(title, body, actions);
    wrapped += 1;
  }
  return wrapped;
}
