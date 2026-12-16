// js/store.js — W1: skema localStorage (kunci `w3chat.v1`) + CRUD sesi.
// Semua baca tulis melalui localStorage (tidak di-cache) sehingga uji korup JSON
// dan muat ulang halaman selalu konsisten. Tahan terhadap localStorage yang
// tidak tersedia (lingkungan uji Node).
const STORAGE_KEY = 'w3chat.v1';
// Sinkron dengan js/app.js (Planner) yang membaca kunci ini saat boot.
const THEME_KEY = 'w3chat.theme';

const DEFAULT_SETTINGS = {
  baseUrl: 'http://127.0.0.1:20128/v1',
  apiKey: '',
  model: '',
  systemPrompt: 'You are a concise W3Schools-style coding tutor.',
  bridgeUrl: 'http://127.0.0.1:3001',
  theme: 'light',
  mcpEnabled: false,
};

function defaultState() {
  return { settings: { ...DEFAULT_SETTINGS }, activeSessionId: null, sessions: [] };
}

function read() {
  try {
    const ls = globalThis.localStorage;
    const raw = ls ? ls.getItem(STORAGE_KEY) : null;
    if (!raw) return defaultState();
    const s = JSON.parse(raw);
    if (!s || typeof s !== 'object') return defaultState();
    s.settings = { ...DEFAULT_SETTINGS, ...(s.settings || {}) };
    if (!Array.isArray(s.sessions)) s.sessions = [];
    return s;
  } catch (e) {
    return defaultState();
  }
}

function write(state) {
  const ls = globalThis.localStorage;
  if (ls) ls.setItem(STORAGE_KEY, JSON.stringify(state));
}

function cloneSession(s) {
  return { ...s, messages: [...(s.messages || [])] };
}

export function getSettings() {
  return { ...read().settings };
}

export function setSettings(patch) {
  const s = read();
  s.settings = { ...s.settings, ...(patch || {}) };
  if (patch && patch.theme !== undefined) {
    const ls = globalThis.localStorage;
    if (ls) ls.setItem(THEME_KEY, String(patch.theme));
  }
  write(s);
}

export function getTheme() {
  return read().settings.theme || 'light';
}

export function setTheme(t) {
  const s = read();
  s.settings.theme = t;
  const ls = globalThis.localStorage;
  if (ls) ls.setItem(THEME_KEY, String(t));
  write(s);
}

export function listSessions() {
  return (read().sessions || []).map(cloneSession);
}

export function getSession(id) {
  return (read().sessions || []).find(s => s.id === id);
}

export function createSession({ title = 'New Tutorial', categoryTab = 'HOW TO' } = {}) {
  const s = read();
  const now = Date.now();
  const id = 's_' + now + '_' + Math.random().toString(36).slice(2, 10);
  const session = { id, title, categoryTab, createdAt: now, updatedAt: now, messages: [] };
  s.sessions.unshift(session);
  s.activeSessionId = id;
  write(s);
  return cloneSession(session);
}

export function appendMessage(id, msg) {
  const s = read();
  const sess = s.sessions.find(x => x.id === id);
  if (!sess) return false;
  sess.messages.push({ ...msg, createdAt: msg.createdAt ?? Date.now() });
  sess.updatedAt = Date.now();
  write(s);
  return true;
}

export function renameSession(id, title) {
  const s = read();
  const sess = s.sessions.find(x => x.id === id);
  if (!sess) return false;
  sess.title = title;
  sess.updatedAt = Date.now();
  write(s);
  return true;
}

export function deleteSession(id) {
  const s = read();
  const idx = s.sessions.findIndex(x => x.id === id);
  if (idx === -1) return false;
  s.sessions.splice(idx, 1);
  if (s.activeSessionId === id) s.activeSessionId = s.sessions[0]?.id ?? null;
  write(s);
  return true;
}

export function getActiveId() {
  return read().activeSessionId;
}

export function setActiveId(id) {
  const s = read();
  s.activeSessionId = id;
  write(s);
}
