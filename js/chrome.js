// js/chrome.js — W1 (v2): render chrome W3Schools SQL + wiring prompt/tema/menu/sidebar.
// Tidak ada kata AI/chat/bot/LLM/assistant di DOM yang di-render sini.
import { bus, emit } from './bus.js';
import { CHAPTERS } from './lessons.js';
import {
  getSettings, setTheme, getTheme, createSession, setActiveId,
  listSessions, deleteSession, getActiveId,
} from './store.js';
import { openSettings as openSettingsModal } from './settings.js';
import { abort } from './chat.js';

const TABS = [
  'HTML','CSS','JAVASCRIPT','SQL','PYTHON','JAVA','PHP','C','C++','C#',
  'AWS','W3.CSS','HOW TO','BOOTSTRAP','REACT','MYSQL','JQUERY',
];
let activeTab = 'SQL';
let activeSessionId = null;
let activeChapterSlug = 'sql-home';

export function getActiveTab() { return activeTab; }

export function getActiveChapter() { return activeChapterSlug; }

export function switchTab(tab) {
  if (!TABS.includes(tab)) return;
  activeTab = tab;
  document.querySelectorAll('#sub-nav a[data-tab]').forEach((a) => {
    a.classList.toggle('active', a.dataset.tab === tab);
  });
  emit('tab:change', { tab });
}

function setChapterActive(slug) {
  if (!slug) return;
  activeChapterSlug = slug;
  document.querySelectorAll('#chapter-list .chapter-item').forEach((li) => {
    li.classList.toggle('active', li.dataset.slug === slug);
  });
}

function setSessionActive(id) {
  activeSessionId = id;
  document.querySelectorAll('#session-list .session-item').forEach((li) => {
    li.classList.toggle('active', li.dataset.id === id);
  });
  document.querySelectorAll('#chapter-list .chapter-item').forEach((li) => {
    li.classList.remove('active');
  });
  activeChapterSlug = null;
}

function setSidebarActive(kind) {
  // kind: 'chapter' | 'session' | null -> clear both
  if (kind === 'chapter') {
    document.querySelectorAll('#session-list .session-item').forEach((li) => li.classList.remove('active'));
    activeSessionId = null;
  } else if (kind === 'session') {
    document.querySelectorAll('#chapter-list .chapter-item').forEach((li) => li.classList.remove('active'));
    activeChapterSlug = null;
  } else {
    document.querySelectorAll('#chapter-list .chapter-item, #session-list .session-item').forEach((li) => li.classList.remove('active'));
    activeChapterSlug = null;
    activeSessionId = null;
  }
}

export function renderChrome() {
  renderTopBar();
  renderSubNav();
  renderSidebar();
  renderRail();
  renderFooter();
  renderCookie();
  wireGlobal();
}

function renderTopBar() {
  const mount = document.getElementById('top-bar-mount');
  if (!mount) return;
  const theme = getTheme();
  mount.innerHTML = `
    <header id="top-bar">
      <div class="brand" role="button" aria-label="New Tutorial"><img class="logo" src="./assets/w3-logo.svg" alt="W3" width="20" height="20"><span>W3Schools</span></div>
      <nav class="main-nav">
        <span class="nav-item">Tutorials<span class="caret">▾</span></span>
        <span class="nav-item">References<span class="caret">▾</span></span>
        <span class="nav-item">Exercises<span class="caret">▾</span></span>
        <span class="nav-item">Certificates<span class="caret">▾</span></span>
      </nav>
      <form id="prompt" class="prompt-form" aria-label="Cari tutorial">
        <input id="prompt-input" type="text" placeholder="Search W3Schools..." autocomplete="off">
        <button id="prompt-btn" type="submit">🔍</button>
      </form>
      <div class="topbar-right">
        <button id="theme-toggle" class="topbar-btn" aria-label="Ganti tema">${theme === 'dark' ? '☀' : '🌙'}</button>
        <button id="menu" class="topbar-btn" aria-label="Menu">⋮</button>
        <div class="right">
          <span class="nav-item">Upgrade<span class="caret">▾</span></span>
          <span class="badge">NEW</span>
          <span class="nav-item">Paid Courses</span>
          <span class="nav-item" role="button" aria-label="Sign In">Sign In</span>
        </div>
      </div>
    </header>
  `;
  wireTopBar(mount);
}

function wireTopBar(mount) {
  const form = mount.querySelector('#prompt');
  const input = mount.querySelector('#prompt-input');
  const btn = mount.querySelector('#prompt-btn');
  const submit = () => {
    const q = (input.value || '').trim();
    if (!q) return;
    input.value = '';
    const sess = createSession({ title: q, categoryTab: activeTab });
    setActiveId(sess.id);
    activeSessionId = sess.id;
    renderSidebarList();
    emit('session:new', { session: sess, prompt: q });
  };
  form.addEventListener('submit', (e) => { e.preventDefault(); submit(); });
  btn.addEventListener('click', (e) => { e.preventDefault(); submit(); });
  input.addEventListener('keydown', (e) => { if (e.key === 'Enter') submit(); });

  mount.querySelector('#theme-toggle').addEventListener('click', () => {
    const t = getTheme() === 'dark' ? 'light' : 'dark';
    setTheme(t);
    document.documentElement.dataset.theme = t;
    emit('theme:changed', { theme: t });
    mount.querySelector('#theme-toggle').textContent = t === 'dark' ? '☀' : '🌙';
  });

  mount.querySelector('#menu').addEventListener('click', () => openSettingsModal(document.getElementById('menu')));

  mount.querySelector('.brand').addEventListener('click', () => {
    const sess = createSession({ title: 'New Tutorial', categoryTab: activeTab });
    setActiveId(sess.id);
    activeSessionId = sess.id;
    renderSidebarList();
    emit('session:new', { session: sess, prompt: '' });
  });
}

function renderSubNav() {
  const mount = document.getElementById('sub-nav-mount');
  if (!mount) return;
  mount.innerHTML = `<nav id="sub-nav">${TABS.map((t) =>
    `<a href="#" class="tab ${t === activeTab ? 'active' : ''}" data-tab="${t}">${t}</a>`
  ).join('')}</nav>`;
  mount.querySelectorAll('.tab').forEach((a) => {
    a.addEventListener('click', (e) => { e.preventDefault(); switchTab(a.dataset.tab); });
  });
}

function renderSidebar() {
  const mount = document.getElementById('sidebar-mount');
  if (!mount) return;
  mount.innerHTML = `
    <aside id="sidebar">
      <header class="sidebar-header">SQL TUTORIAL</header>
      <button id="btn-new" class="btn-new">+ New Tutorial / Search</button>
      <div class="toc-wrap">
        <div class="toc-title">Chapters</div>
        <ul id="chapter-list" class="chapter-list"></ul>
        <div class="toc-title">Saved</div>
        <ul id="session-list" class="session-list"></ul>
      </div>
    </aside>
  `;
  wireSidebar(mount);
  renderChapterList();
  renderSessionList();
}

function wireSidebar(mount) {
  mount.querySelector('#btn-new').addEventListener('click', () => {
    const sess = createSession({ title: 'New Tutorial', categoryTab: activeTab });
    setActiveId(sess.id);
    activeSessionId = sess.id;
    setSidebarActive('session');
    renderSessionList();
    emit('session:new', { session: sess, prompt: '' });
  });
  bus.addEventListener('session:open', (e) => {
    if (activeSessionId === e.detail.id) return; // already synced by the emitter
    setActiveId(e.detail.id);
    activeSessionId = e.detail.id;
    setSidebarActive('session');
    renderSessionList();
  });
  bus.addEventListener('session:new', (e) => {
    if (activeSessionId === e.detail.session.id) return;
    setActiveId(e.detail.session.id);
    activeSessionId = e.detail.session.id;
    setSidebarActive('session');
    renderSessionList();
  });
  bus.addEventListener('lesson:open', (e) => {
    setChapterActive(e.detail.slug);
    setSidebarActive('chapter');
  });
}

export function renderChapterList() {
  const list = document.getElementById('chapter-list');
  if (!list) return;
  list.innerHTML = '';
  CHAPTERS.forEach((c) => {
    const li = document.createElement('li');
    li.className = 'chapter-item' + (c.slug === activeChapterSlug ? ' active' : '');
    li.dataset.slug = c.slug;
    li.textContent = c.title;
    li.addEventListener('click', () => {
      setChapterActive(c.slug);
      setSidebarActive('chapter');
      emit('lesson:open', { slug: c.slug });
    });
    list.appendChild(li);
  });
  // Default chapter sql-home aktif saat boot
  if (!activeChapterSlug) {
    setChapterActive('sql-home');
    const el = list.querySelector('[data-slug="sql-home"]');
    if (el) el.classList.add('active');
  }
}

export function renderSessionList() {
  const list = document.getElementById('session-list');
  if (!list) return;
  const sessions = listSessions().sort((a, b) => b.createdAt - a.createdAt);
  list.innerHTML = '';
  sessions.forEach((s) => {
    const li = document.createElement('li');
    li.className = 'session-item' + (s.id === activeSessionId ? ' active' : '');
    li.dataset.id = s.id;
    li.tabIndex = -1;
    li.innerHTML = `
      <span class="session-title">${escapeHtml(s.title)}</span>
      <span class="session-meta">${escapeHtml(s.categoryTab)}</span>
      <button class="session-del" aria-label="Hapus ${escapeHtml(s.title)}">×</button>
    `;
    li.addEventListener('click', (e) => {
      if (e.target.closest('.session-del')) {
        e.stopPropagation();
        handleDelete(s);
        return;
      }
      setActiveId(s.id);
      activeSessionId = s.id;
      setSidebarActive('session');
      renderSessionList();
      emit('session:open', { id: s.id });
    });
    list.appendChild(li);
  });
}

// Hapus sesi: hanya sesi aktif (dan bukan mode lesson) yang mengubah artikel.
// Sesi aktif -> sesi terbaru yang tersisa, atau lesson sql-home bila kosong.
function handleDelete(s) {
  const wasActive = (s.id === activeSessionId || s.id === getActiveId()) && !activeChapterSlug;
  const items = [...(document.getElementById('session-list')?.querySelectorAll('.session-item') || [])];
  const idx = Math.max(0, items.findIndex((el) => el.dataset.id === s.id));
  abort(s.id);
  deleteSession(s.id);

  if (!wasActive) {
    renderSessionList();
    return;
  }

  const remaining = listSessions().sort((a, b) => b.createdAt - a.createdAt);
  if (remaining.length) {
    const next = remaining[0];
    activeSessionId = next.id;
    setActiveId(next.id);
    setSidebarActive('session');
    emit('session:open', { id: next.id });
  } else {
    activeSessionId = null;
    setActiveId(null);
    setSidebarActive(null);
    emit('lesson:open', { slug: 'sql-home' });
  }
  renderSessionList();
  focusSessionList(idx);
}

function focusSessionList(preferIndex) {
  const list = document.getElementById('session-list');
  if (!list) return;
  const items = [...list.querySelectorAll('.session-item')];
  if (!items.length) {
    document.getElementById('btn-new')?.focus();
    return;
  }
  const pick = items[Math.min(Math.max(preferIndex, 0), items.length - 1)] || items[0];
  pick.focus();
}

// Backwards-compat alias (renderSidebarList panggil session list).
export function renderSidebarList() {
  renderSessionList();
}

function escapeHtml(t) {
  return String(t).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function renderRail() {
  const mount = document.getElementById('rail-mount');
  if (!mount) return;
  mount.innerHTML = `
    <aside id="rail">
      <div class="rail-ad">
        <div class="ad-dot">•</div><div class="ad-dot">•</div><div class="ad-dot">•</div>
        <div class="ad-text">Your ad here</div>
      </div>
      <div class="rail-card quest">
        <div class="quest-head">QUEST 01</div>
        <button class="quest-start">START QUEST »</button>
      </div>
      <div class="rail-social">
        <a href="#" class="soc">facebook</a>
        <a href="#" class="soc">twitter</a>
        <a href="#" class="soc">instagram</a>
      </div>
      <div class="rail-remove" role="button">REMOVE ADS</div>
    </aside>
  `;
  mount.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}

function renderFooter() {
  const mount = document.getElementById('footer-mount');
  if (!mount) return;
  mount.innerHTML = `
    <footer id="site-footer">
      <div class="footer-wrap">
        <div class="foot-col"><div class="foot-head">TOP TUTORIALS</div>
          <a href="#">HTML Tutorial</a><a href="#">CSS Tutorial</a><a href="#">JavaScript Tutorial</a><a href="#">SQL Tutorial</a><a href="#">Python Tutorial</a>
        </div>
        <div class="foot-col"><div class="foot-head">REFERENCES</div>
          <a href="#">HTML Reference</a><a href="#">CSS Reference</a><a href="#">JavaScript Reference</a><a href="#">SQL Reference</a><a href="#">Python Reference</a>
        </div>
        <div class="foot-col"><div class="foot-head">EXAMPLES</div>
          <a href="#">HTML Examples</a><a href="#">CSS Examples</a><a href="#">JavaScript Examples</a><a href="#">SQL Examples</a><a href="#">Python Examples</a>
        </div>
        <div class="foot-col"><div class="foot-head">TEMPLATES</div>
          <a href="#">HTML Templates</a><a href="#">CSS Templates</a><a href="#">JavaScript Templates</a><a href="#">SQL Templates</a><a href="#">Python Templates</a>
        </div>
      </div>
      <div class="foot-copy">© W3Schools. All rights reserved.</div>
    </footer>
  `;
  mount.querySelectorAll('a[href="#"]').forEach((a) => a.addEventListener('click', (e) => e.preventDefault()));
}

function renderCookie() {
  const mount = document.getElementById('cookie-mount');
  if (!mount) return;
  const ls = globalThis.localStorage;
  const dismissed = ls && ls.getItem('w3cookie.dismissed') === '1';
  if (dismissed) { mount.hidden = true; return; }
  mount.innerHTML = `
    <div id="cookie-bar" class="cookie-bar">
      <span class="cookie-text">Kami menggunakan cookie untuk menyediakan layanan dan meningkatkan pengalaman Anda. Dengan menggunakan situs ini, Anda setuju dengan kebijakan kami.</span>
      <button id="cookie-accept" class="cookie-btn">Terima</button>
      <button id="cookie-dismiss" class="cookie-btn cookie-btn-ghost">Tutup</button>
    </div>
  `;
  const accept = () => { if (ls) ls.setItem('w3cookie.dismissed', '1'); mount.hidden = true; };
  mount.querySelector('#cookie-accept').addEventListener('click', accept);
  mount.querySelector('#cookie-dismiss').addEventListener('click', accept);
}

function wireGlobal() {
  window.__W3_CHROME = { getActiveTab, getActiveChapter, switchTab, renderSidebarList, setChapterActive, setSidebarActive };
}
