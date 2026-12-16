// Article (W2 v3): renders lessons from js/lessons.js or a live session into #article-mount.
// Sessions still render once via chat:full (placeholder until then).
import { on } from './bus.js';
import * as store from './store.js';
import { renderMarkdown, wrapExamples } from './markdown.js';
import { sendChat } from './chat.js';
import { applyNeutralTitle } from './stealth.js';
import { LESSONS } from './lessons.js';

const HOME_SLUG = 'sql-home';

let activeId = null;
let ui = null;
const pending = new Set(); // sessionIds with a request in flight (placeholder on re-render)

function el(tag, cls, text) {
  const n = document.createElement(tag);
  if (cls) n.className = cls;
  if (text != null) n.textContent = text;
  return n;
}

function shell() {
  const root = document.getElementById('article-mount');
  if (!root) return null;
  if (ui?.root === root && root.firstChild) return ui; // build once; re-renders only touch the body

  root.className = 'art';
  root.replaceChildren();

  const h1 = el('h1', 'art-title');
  h1.id = 'art-title';
  const bookmark = el('span', 'art-bookmark');
  bookmark.innerHTML = '<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M6 2h12v20l-6-4-6 4z"/></svg>';

  const nav = el('nav', 'art-nav');
  nav.id = 'art-nav';
  const prev = el('button', 'art-prev', '❮ Previous');
  prev.type = 'button';
  const next = el('button', 'art-next', 'Next ❯');
  next.type = 'button';
  nav.append(prev, next);

  const intro = el('div', 'intro');
  intro.id = 'art-intro';

  const body = el('div', 'art-body');
  body.id = 'art-body';

  root.append(h1, bookmark, nav, intro, body);
  ui = { root, h1, nav, intro, body };
  return ui;
}

function bodyEl() { return document.getElementById('art-body'); }

export function renderArticle(session) {
  const ui = shell();
  if (!ui) return;
  if (!session) return renderLesson(HOME_SLUG);

  activeId = session.id;
  ui.h1.textContent = session.title || 'SQL Tutorial';
  ui.nav.hidden = false;
  ui.intro.hidden = true;
  ui.body.replaceChildren();

  for (const m of session.messages || []) {
    if (m.role === 'user') ui.body.append(el('h2', 'art-q', m.content));
    else if (m.role === 'assistant') {
      const resp = el('div', 'art-response');
      resp.innerHTML = renderMarkdown(m.content); // sanitized in markdown.js
      wrapExamples(resp);
      ui.body.append(resp);
    }
  }
  if (pending.has(session.id)) ui.body.append(placeholder());
}

export function renderLesson(slug = HOME_SLUG) {
  const ui = shell();
  if (!ui) return;
  const lesson = LESSONS[slug] || LESSONS[HOME_SLUG];
  if (!lesson) return;
  activeId = null; // a lesson is not a session: Prev/Next & chat targets clear
  ui.h1.textContent = lesson.h1 || lesson.title || 'SQL Tutorial';
  ui.nav.hidden = false;
  ui.intro.hidden = true;

  let blocks = lesson.blocks || [];
  if (slug === HOME_SLUG && blocks[0]?.t === 'p') {
    ui.intro.hidden = false;
    ui.intro.textContent = blocks[0].v; // opening paragraph → green info panel
    blocks = blocks.slice(1);
  }

  ui.body.replaceChildren();
  for (const b of blocks) {
    if (b.t === 'h2') ui.body.append(el('h2', null, b.v));
    else if (b.t === 'p') ui.body.append(el('p', null, b.v));
    else if (b.t === 'code') {
      const pre = document.createElement('pre');
      const code = document.createElement('code');
      code.className = 'language-sql';
      code.textContent = b.v; // textContent: lesson data never becomes live HTML
      pre.append(code);
      ui.body.append(pre);
    }
  }
  wrapExamples(ui.body); // every code block becomes an "Example" card
  applyNeutralTitle('tutorial');
}

function placeholder() {
  const box = el('div', 'art-placeholder');
  box.setAttribute('aria-busy', 'true');
  for (let i = 0; i < 3; i += 1) box.append(el('div', 'ph-line'));
  box.append(el('div', 'ph-note', 'Loading…'));
  return box;
}

function removePlaceholder() {
  bodyEl()?.querySelector('.art-placeholder')?.remove();
}

async function openSession(id) {
  const sess = store.getSession(id);
  if (!sess) return renderLesson(HOME_SLUG);
  store.setActiveId?.(id);
  renderArticle(sess);
  applyNeutralTitle('tutorial');
}

function orderedSessions() {
  return store.listSessions().slice().sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
}

async function focusTurn(session, prompt) {
  const clean = String(prompt || '').trim();
  if (!clean) { renderArticle(session); return; }
  store.appendMessage(session.id, { role: 'user', content: clean, createdAt: Date.now() });
  const sess = store.getSession(session.id) || session;
  renderArticle(sess);
  sendTurn(sess);
}

function sendTurn(sess) {
  const st = store.getSettings?.() || {};
  const cfg = globalThis.__W3_CONFIG || {};
  const sys = [st.systemPrompt || cfg.systemPrompt || '', sess.categoryTab ? `Focus on ${sess.categoryTab}.` : '']
    .filter(Boolean).join(' ');
  const messages = [
    { role: 'system', content: sys },
    ...(sess.messages || []).filter((m) => m.role === 'user' || m.role === 'assistant').map(({ role, content }) => ({ role, content })),
  ];
  sendChat({ sessionId: sess.id, messages });
}

export function initArticle() {
  const ui = shell();
  if (!ui) return;

  const prev = ui.nav.querySelector('.art-prev');
  const next = ui.nav.querySelector('.art-next');
  prev.addEventListener('click', () => {
    const ids = orderedSessions().map((s) => s.id);
    const i = ids.indexOf(activeId);            // list is createdAt desc
    if (i >= 0 && ids[i + 1]) openSession(ids[i + 1]); // Prev = older
  });
  next.addEventListener('click', () => {
    const ids = orderedSessions().map((s) => s.id);
    const i = ids.indexOf(activeId);
    if (i > 0) openSession(ids[i - 1]);         // Next = newer
  });

  on('session:new', ({ session, prompt }) => {
    if (!session?.id) return;
    activeId = session.id;
    store.setActiveId?.(session.id);
    applyNeutralTitle('tutorial');
    focusTurn(session, prompt);
  });
  on('session:open', ({ id }) => openSession(id));
  on('lesson:open', ({ slug }) => renderLesson(slug));
  on('session:changed', () => {
    const sess = activeId ? store.getSession(activeId) : null;
    if (sess) renderArticle(sess);
    else renderLesson(HOME_SLUG);
  });

  on('chat:start', ({ sessionId }) => {
    pending.add(sessionId);
    if (sessionId !== activeId) return;
    removePlaceholder();
    bodyEl()?.append(placeholder());
  });
  on('chat:full', ({ sessionId }) => {
    pending.delete(sessionId);
    if (sessionId !== activeId) return;
    const sess = store.getSession(sessionId);
    if (sess) renderArticle(sess);
  });
  on('chat:error', ({ sessionId, error }) => {
    pending.delete(sessionId);
    if (sessionId !== activeId) return;
    removePlaceholder();
    showError(error);
  });
  on('tool:activity', ({ sessionId, name, status }) => {
    if (sessionId !== activeId || !name) return;
    bodyEl()?.append(el('div', 'art-tool', `${name} — ${status}`));
  });
  on('context:inject', ({ text }) => {
    if (!text || !activeId) return;
    store.appendMessage(activeId, { role: 'user', content: String(text), createdAt: Date.now() });
    const sess = store.getSession(activeId);
    if (sess) renderArticle(sess);
  });

  renderLesson(HOME_SLUG);
}

function showError(message) {
  const body = bodyEl();
  if (!body) return;
  const box = el('div', 'art-error');
  box.append(el('p', null, message || 'The request failed.'));
  const retry = el('button', 'art-btn', 'Retry');
  retry.type = 'button';
  retry.addEventListener('click', () => {
    box.remove();
    const sess = store.getSession(activeId);
    if (sess) sendTurn(sess);
  });
  box.append(retry);
  body.append(box);
}
