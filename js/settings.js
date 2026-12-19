// js/settings.js — W1: modal Settings + model discovery + tombol web (user-triggered).
// Tampilan netral (tanpa kata AI/chat/bot). Web fetch/search default disembunyikan
// karena endpoint /v1/web/* tidak tersedia pada 9Router ini.
import { getSettings, setSettings } from './store.js';
import { setAuth, listModels, webFetch, webSearch, apiError } from './api.js';
import { emit } from './bus.js';

let modalEl = null;
let lastTrigger = null;

// Mounts milik shell (di luar modal). Di-inert selama modal terbuka supaya
// aria-modal jujur: Tab tidak bisa keluar ke belakang. #decoy-root sengaja
// tidak ikut: decoy harus tetap bisa dipakai saat panic terjadi ketika modal terbuka.
const SHELL_MOUNTS = [
  '#top-bar-mount', '#sub-nav-mount', '#sidebar-mount', '#article-mount',
  '#rail-mount', '#footer-mount', '#cookie-mount',
];

function setShellInert(on) {
  for (const sel of SHELL_MOUNTS) {
    const el = document.querySelector(sel);
    if (!el) continue;
    if (on) el.setAttribute('inert', '');
    else el.removeAttribute('inert');
  }
}

function handleTabKey(e) {
  if (!modalEl || modalEl.hidden) return;
  const focusables = [...modalEl.querySelectorAll('button, input, select, textarea, a[href], [tabindex]:not([tabindex="-1"])')]
    .filter((el) => !el.disabled && el.tabIndex !== -1 && el.getClientRects().length);
  if (!focusables.length) return;
  const first = focusables[0];
  const last = focusables[focusables.length - 1];
  const active = document.activeElement;
  const inside = modalEl.contains(active);
  if (e.shiftKey && (active === first || !inside)) { e.preventDefault(); last.focus(); return; }
  if (!e.shiftKey && (active === last || !inside)) { e.preventDefault(); first.focus(); }
}

export function openSettings(trigger) {
  if (!modalEl) build();
  lastTrigger = trigger || document.activeElement;
  populate();
  modalEl.hidden = false;
  setShellInert(true);
  document.getElementById('s-apikey').focus();
}

export function closeModal() {
  if (!modalEl || modalEl.hidden) return;
  modalEl.hidden = true;
  setShellInert(false);
  if (lastTrigger && lastTrigger.isConnected) lastTrigger.focus();
  lastTrigger = null;
}

export async function refreshModels() {
  const sel = document.getElementById('s-model');
  const msg = document.getElementById('s-model-msg');
  if (!sel) return;
  sel.innerHTML = '<option>Memuat...</option>';
  msg.textContent = '';
  try {
    const s = getSettings();
    setAuth({ baseUrl: s.baseUrl, apiKey: s.apiKey });
    const models = await listModels();
    sel.innerHTML = '';
    if (models.length) {
      models.forEach(m => {
        const o = document.createElement('option');
        o.value = m;
        o.textContent = m;
        sel.appendChild(o);
      });
      if (s.model) sel.value = s.model;
      msg.textContent = models.length + ' model tersedia';
    } else {
      const o = document.createElement('option');
      o.value = '';
      o.textContent = '(tidak ada model — masukkan manual)';
      sel.appendChild(o);
      msg.textContent = 'Gagal menemukan model — masukkan manual';
    }
  } catch (e) {
    msg.textContent = apiError(e);
  }
}

function build() {
  const root = document.getElementById('modal-root');
  modalEl = document.createElement('div');
  modalEl.className = 'settings-modal';
  modalEl.innerHTML = `
    <div class="settings-backdrop" id="s-backdrop"></div>
    <div class="settings-panel" role="dialog" aria-modal="true" aria-labelledby="s-title">
      <button class="settings-close" id="s-close" aria-label="Tutup">×</button>
      <h2 id="s-title">Pengaturan</h2>
      <div class="field"><label for="s-baseurl">Base URL</label><input type="text" id="s-baseurl" placeholder="http://127.0.0.1:20128/v1"></div>
      <div class="field"><label for="s-apikey">API Key (9Router)</label><input type="password" id="s-apikey" placeholder="Masukkan kunci"></div>
      <div class="field"><label for="s-model">Model / Combo</label>
        <div class="model-row"><select id="s-model"></select><button id="s-refresh">Refresh Models</button><span id="s-model-msg" class="hint"></span></div>
      </div>
      <div class="field"><label for="s-system">System Prompt</label><textarea id="s-system" rows="4"></textarea></div>
      <div class="field"><label for="s-bridgeurl">Bridge URL</label><input type="text" id="s-bridgeurl" placeholder="http://127.0.0.1:3001"></div>
      <div class="field"><label><input type="checkbox" id="s-mcp"> Aktifkan MCP lokal (pdfcraft/wordcraft)</label></div>
      <div class="field"><label for="s-theme">Tema</label><select id="s-theme"><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div class="web" id="s-web" hidden>
        <div class="field"><label for="s-weburl">Mengambil URL</label>
          <div class="web-row"><input type="text" id="s-weburl" placeholder="https://contoh.com"><button id="s-webfetch">Ambil</button></div>
        </div>
        <div class="field"><label for="s-webq">Cari web</label>
          <div class="web-row"><input type="text" id="s-webq" placeholder="kata kunci"><button id="s-websearch">Cari</button></div>
        </div>
      </div>
      <div class="settings-actions"><button class="settings-btn" id="s-cancel">Batal</button><button class="settings-btn settings-btn-save" id="s-save">Simpan</button></div>
    </div>
  `;
  root.appendChild(modalEl);
  wire();
}

function wire() {
  document.getElementById('s-close').addEventListener('click', closeModal);
  document.getElementById('s-backdrop').addEventListener('click', closeModal);
  document.getElementById('s-cancel').addEventListener('click', closeModal);
  document.getElementById('s-refresh').addEventListener('click', refreshModels);
  document.getElementById('s-webfetch').addEventListener('click', webFetchUI);
  document.getElementById('s-websearch').addEventListener('click', webSearchUI);
  document.getElementById('s-save').addEventListener('click', saveSettings);
  document.getElementById('s-theme').addEventListener('change', (e) => {
    const t = e.target.value;
    document.documentElement.dataset.theme = t === 'dark' ? 'dark' : 'light';
    emit('theme:changed', { theme: t });
  });
  document.addEventListener('keydown', (e) => {
    if (!modalEl || modalEl.hidden || !modalEl.getClientRects().length) return; // guard: modal tidak terbuka/tersembunyi
    if (e.key === 'Tab') { handleTabKey(e); return; }
    if (e.key !== 'Escape') return;
    e.preventDefault();
    closeModal();
  });
}

function populate() {
  const s = getSettings();
  document.getElementById('s-baseurl').value = s.baseUrl;
  document.getElementById('s-apikey').value = s.apiKey;
  const sel = document.getElementById('s-model');
  if (s.model) sel.value = s.model;
  document.getElementById('s-system').value = s.systemPrompt;
  document.getElementById('s-bridgeurl').value = s.bridgeUrl;
  document.getElementById('s-mcp').checked = !!s.mcpEnabled;
  document.getElementById('s-theme').value = s.theme || 'light';
  document.getElementById('s-model-msg').textContent = '';
}

function saveSettings() {
  const patch = {
    baseUrl: document.getElementById('s-baseurl').value.trim(),
    apiKey: document.getElementById('s-apikey').value,
    model: document.getElementById('s-model').value.trim(),
    systemPrompt: document.getElementById('s-system').value,
    bridgeUrl: document.getElementById('s-bridgeurl').value.trim(),
    mcpEnabled: document.getElementById('s-mcp').checked,
    theme: document.getElementById('s-theme').value,
  };
  setSettings(patch);
  document.documentElement.dataset.theme = patch.theme === 'dark' ? 'dark' : 'light';
  emit('theme:changed', { theme: patch.theme });
  emit('settings:changed', { settings: getSettings() });
  closeModal();
}

export async function webFetchUI() {
  const url = document.getElementById('s-weburl').value.trim();
  if (!url) return alert('Masukkan URL');
  try {
    setAuth({ baseUrl: getSettings().baseUrl, apiKey: getSettings().apiKey });
    const res = await webFetch({ url });
    emit('context:inject', { text: `Hasil ambil URL (${url}):\n${res.content || '(kosong)'}` });
  } catch (e) {
    alert(apiError(e));
  }
}

export async function webSearchUI() {
  const q = document.getElementById('s-webq').value.trim();
  if (!q) return alert('Masukkan kata kunci');
  try {
    setAuth({ baseUrl: getSettings().baseUrl, apiKey: getSettings().apiKey });
    const res = await webSearch({ q });
    emit('context:inject', { text: `Hasil cari web ("${q}"):\n${JSON.stringify(res.results || [], null, 2)}` });
  } catch (e) {
    alert(apiError(e));
  }
}
