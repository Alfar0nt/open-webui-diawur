// Decoy page content: static SQL lesson reader shown during panic mode.
// Imports lesson data only; must keep working even if the app shell fails.
import { CHAPTERS, LESSONS } from './lessons.js';

const HOME = 'sql-home';
let installed = false;
let current = HOME;

function blockEl(b) {
  if (b.t === 'h2') {
    const h = document.createElement('h2');
    h.textContent = b.v;
    return h;
  }
  if (b.t === 'code') {
    const pre = document.createElement('pre');
    const code = document.createElement('code');
    code.className = 'language-sql';
    code.textContent = b.v;
    pre.append(code);
    return pre;
  }
  const p = document.createElement('p');
  p.textContent = b.v;
  return p;
}

function renderNav(slug) {
  const nav = document.getElementById('decoy-nav');
  if (!nav) return;
  if (!nav.childElementCount) {
    nav.replaceChildren(...CHAPTERS.map((c) => {
      const a = document.createElement('a');
      a.dataset.slug = c.slug;
      a.textContent = c.title;
      return a;
    }));
  }
  for (const a of nav.children) a.classList.toggle('active', a.dataset.slug === slug);
}

export function renderDecoy(slug = current) {
  if (typeof document === 'undefined') return;
  const lesson = LESSONS[slug] || LESSONS[HOME];
  if (!lesson) return;
  current = slug;
  renderNav(slug);

  const article = document.getElementById('decoy-article');
  if (!article) return;
  const h1 = document.createElement('h1');
  h1.textContent = lesson.h1 || lesson.title || 'SQL Tutorial';
  const nodes = [h1];

  let blocks = lesson.blocks || [];
  if (slug === HOME && blocks[0]?.t === 'p') {
    const info = document.createElement('div');
    info.className = 'decoy-info';
    info.textContent = blocks[0].v; // opening paragraph, same as the real article
    nodes.push(info);
    blocks = blocks.slice(1);
  }
  for (const b of blocks) nodes.push(blockEl(b));
  article.replaceChildren(...nodes);
}

export function installDecoyNav() {
  if (installed || typeof document === 'undefined') return;
  const root = document.getElementById('decoy-root');
  if (!root) return;
  installed = true;
  root.addEventListener('click', (e) => {
    const a = e.target.closest('#decoy-nav a');
    if (!a) return;
    e.preventDefault();
    renderDecoy(a.dataset.slug);
  });
}
