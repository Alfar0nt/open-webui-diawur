// js/settings.js — W1: modal Settings + model discovery + tombol web (user-triggered).
// Tampilan netral (tanpa kata AI/chat/bot). Web fetch/search default disembunyikan
// karena endpoint /v1/web/* tidak tersedia pada 9Router ini.
import { getSettings, setSettings } from './store.js';
import { setAuth, listModels, webFetch, webSearch, apiError } from './api.js';
import { emit } from './bus.js';

let modalEl = null;

export function openSettings() {
  if (!modalEl) build();
  populate();
  modalEl.hidden = false;
  document.getElementById('s-apikey').focus();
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
    <div class="settings-panel">
      <button class="settings-close" id="s-close" aria-label="Tutup">×</button>
      <h2>Pengaturan</h2>
      <div class="field"><label>Base URL</label><input type="text" id="s-baseurl" placeholder="http://127.0.0.1:20128/v1"></div>
      <div class="field"><label>API Key (9Router)</label><input type="password" id="s-apikey" placeholder="Masukkan kunci"></div>
      <div class="field"><label>Model / Combo</label>
        <div class="model-row"><select id="s-model"></select><button id="s-refresh">Refresh Models</button><span id="s-model-msg" class="hint"></span></div>
      </div>
      <div class="field"><label>System Prompt</label><textarea id="s-system" rows="4"></textarea></div>
      <div class="field"><label>Bridge URL</label><input type="text" id="s-bridgeurl" placeholder="http://127.0.0.1:3001"></div>
      <div class="field"><label><input type="checkbox" id="s-mcp"> Aktifkan MCP lokal (pdfcraft/wordcraft)</label></div>
      <div class="field"><label>Tema</label><select id="s-theme"><option value="light">Light</option><option value="dark">Dark</option></select></div>
      <div class="web" id="s-web" hidden>
        <div class="field"><label>Mengambil URL</label>
          <div class="web-row"><input type="text" id="s-weburl" placeholder="https://contoh.com"><button id="s-webfetch">Ambil</button></div>
        </div>
        <div class="field"><label>Cari web</label>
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
  const close = () => { modalEl.hidden = true; };
  document.getElementById('s-close').addEventListener('click', close);
  document.getElementById('s-backdrop').addEventListener('click', close);
  document.getElementById('s-cancel').addEventListener('click', close);
  document.getElementById('s-refresh').addEventListener('click', refreshModels);
  document.getElementById('s-webfetch').addEventListener('click', webFetchUI);
  document.getElementById('s-websearch').addEventListener('click', webSearchUI);
  document.getElementById('s-save').addEventListener('click', saveSettings);
  document.getElementById('s-theme').addEventListener('change', (e) => {
    const t = e.target.value;
    document.documentElement.dataset.theme = t === 'dark' ? 'dark' : 'light';
    emit('theme:changed', { theme: t });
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
  modalEl.hidden = true;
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
