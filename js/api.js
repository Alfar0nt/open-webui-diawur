// js/api.js — W1: klien 9Router (/models, /web/fetch, /web/search) + pemetaan error.
// Header selalu Authorization: Bearer <apiKey> + Content-Type. Timeout 30s.
// Konfigurasi melalui setAuth(); bila belum di-set, ambil dari store.getSettings().
import { getSettings } from './store.js';

let auth = { baseUrl: '', apiKey: '' };

export function setAuth({ baseUrl, apiKey } = {}) {
  if (baseUrl !== undefined) auth.baseUrl = baseUrl;
  if (apiKey !== undefined) auth.apiKey = apiKey;
}

function cfg() {
  const s = getSettings();
  return {
    baseUrl: auth.baseUrl || s.baseUrl || 'http://127.0.0.1:20128/v1',
    apiKey: auth.apiKey !== '' ? auth.apiKey : (s.apiKey || ''),
  };
}

function headers() {
  return {
    'Content-Type': 'application/json',
    'Authorization': `Bearer ${cfg().apiKey}`,
  };
}

async function request(path, { method = 'POST', body } = {}) {
  const { baseUrl } = cfg();
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), 30000);
  try {
    const res = await fetch(`${baseUrl}${path}`, {
      method,
      headers: headers(),
      body: body ? JSON.stringify(body) : undefined,
      signal: ctrl.signal,
    });
    clearTimeout(timer);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const ct = res.headers.get('content-type') || '';
    if (ct.includes('application/json')) return res.json();
    return res.text();
  } catch (e) {
    clearTimeout(timer);
    throw e;
  }
}

export async function listModels() {
  try {
    const data = await request('/models', { method: 'GET' });
    const arr = Array.isArray(data) ? data : (data && Array.isArray(data.data) ? data.data : []);
    return arr.map(m => (typeof m === 'string' ? m : m && m.id)).filter(Boolean);
  } catch (e) {
    return [];
  }
}

export async function webFetch({ url, format = 'markdown', model = 'fetch-combo' } = {}) {
  const data = await request('/web/fetch', { body: { model, url, format } });
  return { title: data && data.title || '', content: data && data.content || '' };
}

export async function webSearch({ q } = {}) {
  const data = await request('/web/search', { body: { q } });
  return { results: data && Array.isArray(data.results) ? data.results : [] };
}

export function apiError(e) {
  if (e instanceof TypeError) return 'gateway 127.0.0.1:20128 tidak terjangkau';
  const m = String(e.message || e);
  if (/401/.test(m)) return 'periksa kunci di Pengaturan';
  if (/429/.test(m)) return 'terlalu banyak permintaan, coba lagi nanti';
  if (/5[0-9][0-9]/.test(m)) return 'gateway 127.0.0.1:20128 merespon gagal';
  return m || 'terjadi kesalahan';
}
