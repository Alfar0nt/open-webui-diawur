# W3Schools-Clone AI Chat UI (9Router) — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans, OR — in this repo — dispatch per-worker blocks to Herdr worker panes (`wY:p2`=W1, `wY:p3`=W2, `wY:p4`=W3) per ORCHESTRATION.md. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Antarmuka chat AI lokal tersamarkan 1:1 seperti W3Schools (hero search → layout tutorial SQL), di-stream dari 9Router, plus MCP lokal (pdfcraft/wordcraft) via bridge Node.

**Architecture:** App statik zero-build (ESM, lib di-`vendor/`) + satu proses Node tanpa dependency (`tools/mcp-bridge.mjs`) yang menjembatani MCP stdio ke HTTP+CORS untuk browser. State di `localStorage`. Tool-loop MCP dijalankan di klien; web fetch/search user-triggered.

**Tech Stack:** HTML/CSS/ESM JavaScript; `marked` + `highlight.js` (vendored); Node 24 (`node --test`, `node:http`, `node:child_process`); `npx serve`; Playwright MCP (Brave `--headless --isolated`); Brave DevTools.

**Spec:** `docs/superpowers/specs/2026-12-16-w3schools-9router-chat-design.md` — baca spec sebelum tiap task.

## Global Constraints

- **JANGAN `git commit` / `git push`.** Aturan AGENTS.md mengalahkan alur commit di skill. Setiap langkah "Commit" di plan ini = **berhenti di verifikasi**; biarkan perubahan uncommitted. Planner yang memutuskan commit bila user minta.
- Node/npm **WSL Debian** (`command -v node` → `/home/frank/.nvm/...`), bukan shim Windows.
- **Zero build dependency.** Lib hanya di `vendor/` (ter-vendor offline). Tak ada bundler.
- Desktop-only, viewport 1280–1920px.
- Warna/tipografi **hanya** dari `styles/tokens.css` (tak ada hex hardcoded di file CSS lain).
- API key 9Router **hanya** di `localStorage` (`settings.apiKey`); `config.json` tanpa key.
- **Anti-goal:** string tampak `AI`/`chat`/`bot`/`LLM`/`assistant` di DOM/title/URL.
- Browser test: Brave **headless + isolated** (jangan ganggu jendela Brave aktif).
- `styles/tokens.css`, `js/bus.js`, `index.html`, `js/app.js`, `config.json`, `vendor/` = milik **Planner**. Worker tak mengubahnya.

## Review Focus

Input/kegagalan yang spec tidak eksplisit, paling mungkin menggigit pengguna (tiap baris → punya test di task pemiliknya):

1. **Output model mengandung HTML/`<script>`** → harus di-escape sebelum di-`innerHTML`; code block tak boleh HTML mentah (XSS). Test di Task 5.
2. **Ganti/ mulai sesi saat stream lama jalan** → delta lama tak boleh bocor ke sesi baru. Test di Task 6.
3. **API key kosong / `401` / gateway mati / timeout** → pesan jelas, tombol retry, app tak hang. Test di Task 2 + Task 6.
4. **Panic key saat stream aktif** → stream berhenti, halaman palsu tampil, title netral, tak ada sisa UI chat. Test di Task 8.
5. **PDF/DOCX besar & path Windows ber-spasi** → `tools/call` tak crash, argumen ber-spasi di-quote benar. Test di Task 9 + Task 11.

---

## File Structure

```
index.html                     # Planner: shell statik (kontainer view1/view2/modal/decoy)
styles/tokens.css              # Planner: kontrak warna/typography (LOCKED)
styles/home.css                # W1
styles/tutorial.css            # W2
styles/tools.css               # W3
js/bus.js                      # Planner: event bus (LOCKED)
js/app.js                      # Planner: bootstrap + router View1<->View2
js/store.js  js/api.js  js/settings.js  js/home.js     # W1
js/chat.js   js/markdown.js  js/tutorial.js  js/stealth.js   # W2
js/mcp.js                      # W3
vendor/marked.min.js  vendor/highlight.min.js  vendor/highlight-light.css  vendor/highlight-dark.css   # Planner
assets/w3-logo.svg             # W1
config.json                    # Planner
mcp.json                       # W3
tools/mcp-bridge.mjs           # W3
tests/store.test.mjs  tests/api.test.mjs  tests/markdown.test.mjs  tests/sse.test.mjs  tests/bridge.test.mjs  tests/derive.test.mjs
```

Jalankan test: `node --test tests/`. Serve: `npx serve . -l 3000`. Bridge: `node tools/mcp-bridge.mjs --port 3001`.

---

## Task 0: Foundation, kontrak terkunci, spike — [Planner]

**Files:** Create `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/*`, `.ai/IMPLEMENTATION-PLAN.md`, `.ai/STATUS.md`.

**Interfaces:**
- Produces: `window.__W3` mount points `#view1`, `#view2`, `#modal-root`, `#decoy-root` di `index.html`; CSS var set di `tokens.css`; `bus` (EventTarget) + nama event (§7.3 spec); `getConfig()` di `config.json` (`{baseUrl, model, systemPrompt, bridgeUrl}`).

- [ ] **Step 1: Vendor lib (offline, build ESM + sanitizer).** Unduh ke `vendor/`:
  `curl -L https://cdn.jsdelivr.net/npm/marked/lib/marked.esm.js -o vendor/marked.esm.js`
  `curl -L https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11/es/highlight.min.js -o vendor/highlight.esm.js`
  `curl -L https://cdn.jsdelivr.net/npm/@highlightjs/cdn-assets@11/styles/github.min.css -o vendor/highlight-light.css`
  `curl -L https://cdn.jsdelivr.net/npm/dompurify/dist/purify.es.mjs -o vendor/dompurify.esm.js`
  Buat `package.json` = `{"type":"module"}` (nada dependency). Verifikasi tiap file non-kosong (`wc -c`).
  Bila build ESM highlight tak tersedia, pakai IIFE dan saniter via DOMPurify + shim `globalThis` di test.
- [ ] **Step 2: `styles/tokens.css`** — tulis persis token §7.2 spec (`:root` + `html[data-theme="dark"]`), termasuk `--w3-maxw`, `--w3-sidebar-w`.
- [ ] **Step 3: `index.html`** — shell: `<html data-theme="light">`, top bar placeholder, `<main id="view1">`, `<main id="view2" hidden>`, `<div id="modal-root">`, `<div id="decoy-root" hidden>` **berisi markup halaman tutorial SQL statik palsu** (judul, sidebar, contoh kode — offline); `<script type="module" src="js/app.js">`.
- [ ] **Step 4: `js/bus.js`** — `export const bus = new EventTarget()`; helper `emit(name, detail)` / `on(name, fn)`. Daftar event: `views:show`, `session:new`, `session:open`, `session:changed`, `settings:changed`, `theme:changed`, `chat:stream`, `chat:done`, `chat:error`, `tool:activity`, **`context:inject`**.
- [ ] **Step 5: `js/app.js`** — bootstrap: baca config, `store.getTheme()`→set `data-theme`, router (`views:show` event men-toggle `#view1`/`#view2`), import `home/renderHome` & `tutorial/renderTutorial` secara dinamis (guard jika modul belum ada).
- [ ] **Step 6: `config.json`** — `{"baseUrl":"http://127.0.0.1:20128/v1","model":"","systemPrompt":"You are a concise W3Schools-style coding tutor.","bridgeUrl":"http://127.0.0.1:3001"}`.
- [ ] **Step 7: Spike 9Router.** Cek (a) `tools` passthrough, (b) `/v1/web/fetch` & `/v1/web/search` ada + shape:
  ```bash
  curl -s -X POST http://127.0.0.1:20128/v1/chat/completions -H "Authorization: Bearer $NINEROUTER_API_KEY" -H "Content-Type: application/json" \
    -d '{"model":"<id>","messages":[{"role":"user","content":"hi"}],"tools":[{"type":"function","function":{"name":"ping","description":"p","parameters":{"type":"object","properties":{}}}}]}' | head -c 600
  curl -s -X POST http://127.0.0.1:20128/v1/web/fetch -H "Authorization: Bearer $NINEROUTER_API_KEY" -H "Content-Type: application/json" -d '{"model":"jina-reader","url":"https://example.com","format":"markdown"}' | head -c 400
  ```
  Catat hasil (lolos/tidak) di komentar blok W3 & W1 di `.ai/IMPLEMENTATION-PLAN.md`. Bila `tools` tak lolos → aktifkan fallback "panel Tools" (§7.8 spec) di Task 10. **Juga cek CORS:** `curl -s -D- -o /dev/null -H "Origin: http://localhost:3000" http://127.0.0.1:20128/v1/models | grep -i access-control` — bila tak ada header CORS → aktifkan fallback proxy `/v1` di bridge (Task 9).

> **Hasil spike (2026-12-16):** tools passthrough **LOLOS** (`worker-1`, `nous` balas `tool_calls`); CORS `access-control-allow-origin: *` **ADA** (tak perlu proxy bridge); `/v1/web/fetch` & `/v1/web/search` **TIDAK tersedia** di instance ini (tak ada provider web) → **sembunyikan tombol web** (render hanya bila endpoint merespons sukses). Default model `config.json` = `worker-1` (terbukti jalan + tools).
- [ ] **Step 8: Verifikasi + jangan commit.** `npx serve . -l 3000` → Playwright MCP buka `http://localhost:3000`, screenshot shell tanpa error konsol (Brave DevTools). Simpan `.ai/STATUS.md` kerangka blok W1/W2/W3.

---

## Task 1: `store.js` — skema localStorage + CRUD — [W1 · wY:p2]

**Files:** Create `js/store.js`, `tests/store.test.mjs`.

**Interfaces (Produces):** `getSettings() -> object`, `setSettings(patch)`, `getTheme() -> 'light'|'dark'`, `setTheme(t)`, `listSessions() -> Session[]`, `getSession(id) -> Session|undefined`, `createSession({title,categoryTab}) -> Session`, `appendMessage(id,msg)`, `renameSession(id,title)`, `deleteSession(id)`, `getActiveId() -> string|null`, `setActiveId(id)`. `Session = {id,title,categoryTab,createdAt,updatedAt,messages:Msg[]}`, `Msg={role,content,createdAt}`. Kunci storage `w3chat.v1`.

- [ ] **Step 1: Tulis test gagal** `tests/store.test.mjs` (pakai shim `globalThis.localStorage`):
  ```js
  import { test } from 'node:test'; import assert from 'node:assert/strict';
  // shim localStorage
  const mem = new Map();
  globalThis.localStorage = { getItem:k=>mem.get(k)??null, setItem:(k,v)=>mem.set(k,String(v)), removeItem:k=>mem.delete(k) };
  const s = await import('../js/store.js');
  test('createSession + appendMessage persists', () => {
    const sess = s.createSession({ title: 'SELECT basics', categoryTab: 'SQL' });
    assert.match(sess.id, /^s_/);
    s.appendMessage(sess.id, { role: 'user', content: 'hi' });
    assert.equal(s.getSession(sess.id).messages.length, 1);
  });
  test('corrupt JSON resets, does not throw', () => {
    mem.set('w3chat.v1', '{bad');
    assert.deepEqual(s.listSessions(), []);
  });
  ```
- [ ] **Step 2: Jalankan, pastikan gagal** — `node --test tests/store.test.mjs` → FAIL (modul belum ada).
- [ ] **Step 3: Implement `js/store.js`** — satu objek memori sinkron dengan `localStorage['w3chat.v1']`; `id = 's_'+Date.now()+random`; `appendMessage(id,msg)` **guard: bila id tak ada → return `false`, jangan simpan**; `Msg` mendukung field opsional `tool_calls`, `tool_call_id`, `toolName` (untuk tool-loop, backward-compatible); `appendMessage` update `updatedAt`; `createSession` set `activeSessionId`; semua baca `try/catch JSON.parse` → reset ke default bila korup.
- [ ] **Step 4: Lulus** — `node --test tests/store.test.mjs` → PASS.
- [ ] **Step 5: Verifikasi, jangan commit.**

## Task 2: `api.js` — 9Router (models, web fetch/search, error mapping) — [W1 · wY:p2]

**Files:** Create `js/api.js`, `tests/api.test.mjs`.

**Interfaces (Produces):** `setAuth({baseUrl,apiKey})`, `listModels() -> string[]`, `webFetch({url,format='markdown',model='fetch-combo'}) -> {title,content}`, `webSearch({q}) -> {results}`, `apiError(e) -> string`. Header selalu `Authorization: Bearer <apiKey>` + `Content-Type`. 
**Consumes:** `store.getSettings()`.

- [ ] **Step 1: Test gagal** `tests/api.test.mjs` (inject `globalThis.fetch` mock): 
  - `listModels` mengirim header Bearer & mem-parse `data[].id`.
  - `401` → `apiError` mengembalikan string berisi "kunci".
  - network reject → `apiError` berisi "tidak terjangkau".
- [ ] **Step 2: Jalankan gagal** — `node --test tests/api.test.mjs` → FAIL.
- [ ] **Step 3: Implement** — `fetch` dengan timeout `AbortController` 30s; `listModels` fallback ke `[]`; `webFetch`/`webSearch` POST JSON; `apiError` memetakan `401`→kunci, `429`/`5xx`/timeout→gagal umum, `TypeError`→tidak terjangkau. Bila mode proxy bridge aktif (spike Task 0 gagal CORS) → base URL = `settings.bridgeUrl`.
- [ ] **Step 4: Lulus** — PASS.
- [ ] **Step 5: Verifikasi, jangan commit.**

## Task 3: `home.js` + `styles/home.css` — View 1 + nav + theme — [W1 · wY:p2]

**Files:** Create `js/home.js`, `styles/home.css`, `assets/w3-logo.svg`.

**Interfaces (Produces):** `renderHome()` — render ke `#view1`; emit `session:new` saat submit; `switchTab(tab)` emit konteks tab; `applyTheme(t)` (pakai `store.setTheme`). 
**Consumes:** `store`, `bus`, `tokens.css` vars.

- [ ] **Step 1: Struktur** — top utility bar (emblem W3, nav `Tutorials/References/Exercises/Certificates` → trigger New/Model/System/Settings), theme toggle, indikator status API; sub-navbar `#282A35` (HTML…MYSQL, tab aktif disorot); hero `#282A35` "Learn to Code" + subtitle; search pill putih `border-radius:25px 0 0 25px` + tombol `#04AA6D` ikon kaca pembesar; kartu quick-start `Learn SQL/Python/JavaScript`.
- [ ] **Step 2: Wiring** — tabel mapping tab→domain di `home.js` (`SQL→"SQL tutor"`, `JAVASCRIPT→"JavaScript tutor"`, dst, default `HOW TO`); Enter/klik → `emit('session:new',{title:query,categoryTab:activeTab})` → app pindah View2; theme toggle → `applyTheme` + emit `theme:changed`; klik tab → `switchTab`.
- [ ] **Step 3: Verifikasi Playwright** — Serve 3000; hero tampil; ketik query + Enter → `#view2` terlihat; toggle tema mengubah `html[data-theme]`; reload → tema persist. Brave DevTools: konsol bersih.
- [ ] **Step 4: Jangan commit.**

## Task 4: `settings.js` — modal Settings + model discovery + web toolbar — [W1 · wY:p2]

**Files:** Create `js/settings.js`.

**Interfaces (Produces):** `openSettings()`, `refreshModels()` (isi `<select>` dari `api.listModels()`, fallback input manual dari `config.model`), `saveSettings()` (tulis via `store.setSettings`), tombol `webFetchUI()`/`webSearchUI()` (user-triggered, §7.8 spec: hasil disuntik sebagai pesan konteks ke sesi aktif via `bus`).

- [ ] **Step 1: Field** — Base URL, API Key (password, simpan localStorage), Model/Combo (dropdown + Refresh Models + input manual), System Prompt (textarea), `bridgeUrl`, toggle `mcpEnabled`. Styling netral (tanpa kata AI/chat). **Tombol web fetch/search hanya dirender bila endpoint `/v1/web/*` merespons sukses** (spike: tidak ada provider → default tersembunyi).
- [ ] **Step 2: Wire** — `saveSettings` emit `settings:changed`; `refreshModels` menampilkan error `apiError` tanpa crash; tombol web fetch (`prompt` URL) / web search (`prompt` query) → `api.webFetch/webSearch` → `bus.emit('context:inject',{text})`.
- [ ] **Step 3: Verifikasi Playwright** — buka Settings, `Refresh Models` mengisi dropdown (atau tampil fallback + pesan error bila 401/mati), simpan → reload persist; klik Fetch URL contoh → konteks masuk.
- [ ] **Step 4: Jangan commit.**

## Task 5: `markdown.js` — render + Example card + escape — [W2 · wY:p3]

**Files:** Create `js/markdown.js`, `tests/markdown.test.mjs`.

**Interfaces (Produces):** `renderMarkdown(text) -> string` (HTML aman); `wrapExamples(rootEl)` — ubah tiap `<pre><code>` jadi kartu `Example` (container `--w3-card`, judul "Example", blok kode bg `--w3-code-bg` + border kiri `4px solid --w3-green`, tombol `Copy Code` + `Try it Yourself »`).

- [ ] **Step 1: Test gagal** `tests/markdown.test.mjs` (Node, import vendor ESM):
  - `renderMarkdown("```sql\nSELECT 1\n```")` mengandung `<pre><code class="language-sql` dan `hljs`.
  - `renderMarkdown("<script>alert(1)</script>")` **tidak** mengandung `<script` mentah (ter-escape / disanitasi).
- [ ] **Step 2: Gagal** — `node --test tests/markdown.test.mjs` → FAIL.
- [ ] **Step 3: Implement** — konfigurasi `marked` (ESM, sinkron) + `hljs`; **sanitasi output dengan DOMPurify** (allowlist default) sebelum di-`innerHTML` — cegah `<script>`, `onerror`, `href="javascript:"` (Review Focus #1); `wrapExamples` di browser, **idempoten** (tandai `data-example` agar tak bungkus ganda).
- [ ] **Step 4: Lulus** — PASS.
- [ ] **Step 5: Jangan commit.**

## Task 6: `chat.js` — SSE streaming + abort + tool-loop — [W2 · wY:p3]

**Files:** Create `js/chat.js`, `tests/sse.test.mjs`.

**Interfaces (Produces):** `sendChat({sessionId, messages}) -> void` (stream, emit `chat:stream`/`chat:done`/`chat:error`), `abort(sessionId)`, `abortAll()`, `parseSSE(line) -> {done:boolean, delta:string}`, `runToolLoop(...)` (internal). 
**Consumes:** `api` (auth/base), `store.appendMessage`, `mcp.callTool`/`mcp.getToolSchemas` (Task 10), `bus`.

- [ ] **Step 1: Test gagal** `tests/sse.test.mjs`: `parseSSE('data: {"choices":[{"delta":{"content":"Hi"}}]}')` → `{done:false,delta:'Hi'}`; `parseSSE('data: [DONE]')` → `{done:true}`; baris kosong → `{done:false,delta:''}`.
- [ ] **Step 2: Gagal** → FAIL.
- [ ] **Step 3: Implement** — `fetch` `stream:true`, `TextDecoder` + buffer split `\n\n`; `Map<sessionId,AbortController>`; guard semua delta dengan `sessionId` (Review Focus #2); `401`/network → `chat:error` dengan `apiError` (Review Focus #3). **Abort = `chat:done` + persist parsial, bukan error; `AbortError` jangan dimap jadi "tidak terjangkau"**. Tool-loop: bila `settings.mcpEnabled`, **dynamic-import `../js/mcp.js` di dalam fungsi** (jangan static import; no-op bila gagal), sisipkan `tools` dari `mcp.getToolSchemas()`; hop `finish_reason==='tool_calls'` → `stream:false`, `mcp.callTool` per call, append `assistant(tool_calls)`+`role:'tool'` (dengan `tool_call_id`), ulang; maks `MAX_TOOL_HOPS=5`; hop final stream; render mentah via `bus` (throttle di tutorial.js).
- [ ] **Step 4: Lulus** → PASS.
- [ ] **Step 5: Jangan commit.**

## Task 7: `tutorial.js` + `styles/tutorial.css` — View 2 — [W2 · wY:p3]

**Files:** Create `js/tutorial.js`, `styles/tutorial.css`.

**Interfaces (Produces):** `renderTutorial(session)`, `renderSidebar()`, `appendStreamDelta(sessionId, delta)`, `focusFollowUp()`. 
**Consumes:** `store`, `markdown.renderMarkdown`/`wrapExamples`, `chat.sendChat`, `bus`.

- [ ] **Step 1: Sidebar** (`240px`, `--w3-card`/`--w3-surface`): tombol `+ New Tutorial / Search`; judul `Search History`; daftar sesi (aktif `--w3-green` + teks putih), hover rename/delete.
- [ ] **Step 2: Artikel** — `<h1>` judul sesi; tombol `❮ Previous` / `Next ❯`; kotak info `--w3-mint`; tiap turn user → `<h2>` query, respons → HTML `markdown` + `wrapExamples`; follow-up bar di dasar → `chat.sendChat`.
- [ ] **Step 3: Verifikasi Playwright** — mulai sesi → streaming muncul bertahap (render throttle `rAF`/150ms, `wrapExamples` idempoten); code fence jadi kartu `Example` + tombol Copy; follow-up menambah turn; ganti sesi di sidebar merender ulang; hapus sesi aktif saat streaming → `chat.abort(id)`; rename/delete bekerja.
- [ ] **Step 4: Jangan commit.**

## Task 8: `stealth.js` — judul netral + panic — [W2 · wY:p3]

**Files:** Create `js/stealth.js`, `tests/derive.test.mjs`.

**Interfaces (Produces):** `deriveTitle(query) -> string` (rapikan + potong ±60 char), `applyNeutralTitle(topic)`, `installPanicKey()` (default `Ctrl+Shift+X`), `triggerPanic()`.

- [ ] **Step 1: Test gagal** `tests/derive.test.mjs`: `deriveTitle('  Optimasi   query JOIN yang panjang ...')` → trimmed, ≤60 char, tanpa spasi ganda; input kosong → `'New Tutorial'`. (Regex larangan `AI|chat|bot|…` **hanya** untuk label statik/`applyNeutralTitle`, bukan untuk query pengguna — uji terpisah.)
- [ ] **Step 2: Gagal** → FAIL.
- [ ] **Step 3: Implement** — `deriveTitle`; `applyNeutralTitle` set `document.title` (mis. `SQL Tutorial` / `W3Schools Online Web Tutorials`, tak pernah kata terlarang); `triggerPanic`: `chat.abortAll()` (semua sesi, Review Focus #4), sembunyikan `#view1`/`#view2`, tampilkan `#decoy-root` (markup statik dimiliki Planner di `index.html`), `history.replaceState(null,'','/sql/')`. Tanpa `sessionStorage` (reload = app muncul lagi).
- [ ] **Step 4: Lulus** → PASS.
- [ ] **Step 5: Verifikasi Playwright** — saat stream aktif tekan `Ctrl+Shift+X` → stream berhenti, decoy tampil, title netral, DOM tanpa string terlarang. Jangan commit.

## Task 9: `tools/mcp-bridge.mjs` — stdio → HTTP + CORS — [W3 · wY:p4]

**Files:** Create `tools/mcp-bridge.mjs`, `mcp.json`, `tests/bridge.test.mjs`.

**Interfaces (Produces, HTTP):** `GET /health`→`{ok,servers:[{name,ready}]}`; `GET /servers`; `POST /tools/list` `{server}`→`{tools}`; `POST /tools/call` `{server,name,arguments}`→`{content,isError}`. CORS `*` + preflight 204. CLI `--port 3001`.

- [ ] **Step 1: `mcp.json`** — servers `pdfcraft` (`["/mnt/c/Program Files/ArtCraft/PdfCraft/pdfcraft-cli.exe","mcp","--compact","--root","C:\\Users\\YourName"]`) + `wordcraft` (`["/mnt/c/Program Files/ArtCraft/WordCraft/wordcraft-cli.exe","mcp","--root","C:\\Users\\YourName"]`) — verifikasi format argumen wordcraft saat runtime.
- [ ] **Step 2: Test gagal** `tests/bridge.test.mjs` — spawn **fake** MCP server (node one-liner yang menjawab JSON-RPC `initialize`/`tools/list`/`tools/call` newline-delimited), override `mcp.json` via env ke fake itu, start bridge di port acak, lalu: `POST /tools/list` → daftar tool; `POST /tools/call` dengan argumen ber-spasi (`Review Focus #5`) → echo benar; `OPTIONS` → 204 + header CORS.
- [ ] **Step 3: Gagal** — `node --test tests/bridge.test.mjs` → FAIL.
- [ ] **Step 4: Implement** — `node:http` + `child_process.spawn` **tanpa `shell:true`**; framing JSON newline; korelasi `id` + buffer partial line + queue tulis stdin; abaikan notification; reject pending saat exit; handshake `initialize`+`notifications/initialized` per server (cache proses, timeout ≥30s); `stderr`→log; config dari `MCP_CONFIG` env/`--config`; output besar utuh. Bila mode proxy CORS: tambah route `POST/GET /v1/*` → proxy ke `config.baseUrl` meneruskan `Authorization`.
- [ ] **Step 5: Lulus** → PASS.
- [ ] **Step 6: Verifikasi nyata (manual)** — `node tools/mcp-bridge.mjs --port 3001`; `curl -s localhost:3001/health`; baca PDF nyata di bawah `C:\Users\YourName` via `POST /tools/call` `pdfcraft doc_open`→`text_extract`. Jangan commit.

## Task 10: `js/mcp.js` + `styles/tools.css` — klien + panel Tools — [W3 · wY:p4]

**Files:** Create `js/mcp.js`, `styles/tools.css`, `tests/mcp.test.mjs`.

**Interfaces (Produces):** `listServers()`, `listTools(server)`, `callTool(server,name,args)`, `getToolSchemas() -> [{type:'function',function:{name:'<server>__<tool>',description,parameters}}]` (dipakai Task 6), `panelRender()` (panel Tools di Settings, list server/tool + tombol uji). 
**Consumes:** `settings.bridgeUrl`.

- [ ] **Step 1: Test gagal** `tests/mcp.test.mjs` (mock `fetch`): `getToolSchemas` menghasilkan nama ber-prefix `pdfcraft__doc_open`; `callTool` POST body `{server,name,arguments}` ke `${bridgeUrl}/tools/call`; error bridge → throw ter-map.
- [ ] **Step 2: Gagal** → FAIL.
- [ ] **Step 3: Implement** — thin fetch client; `getToolSchemas()` **return `[]` bila bridge mati** (jangan throw), cache per server + invalidate saat `settings:changed`; prefix `server__tool` (pecah di `__` pertama); panel di `#modal-root` gaya netral; bila spike Task 0 menunjukkan `tools` tak lolos → panel jadi jalur utama (panggil `callTool` manual, hasil disuntik ke prompt).
- [ ] **Step 4: Lulus** → PASS. Jangan commit.

## Task 11: Integrasi MCP end-to-end (baca PDF) — [W3 · wY:p4]

**Files:** Modify `js/mcp.js`/`js/chat.js` bila perlu integrasi; verifikasi.

- [ ] **Step 1:** Start `node tools/mcp-bridge.mjs --port 3001` + `npx serve . -l 3000`.
- [ ] **Step 2:** Playwright: aktifkan `mcpEnabled`, kirim prompt "baca PDF <path>" → model memanggil `pdfcraft__doc_open` + `text_extract`, hasil masuk jawaban; atau panel Tools memanggil langsung bila fallback.
- [ ] **Step 3:** Brave DevTools: cek call ke `localhost:3001` sukses, CORS ok, tak ada error konsol.
- [ ] **Step 4:** Jangan commit. Update blok W3 di `.ai/STATUS.md`.

## Task 12: Integrasi, DoD, dokumentasi — [Planner]

**Files:** Modify `js/app.js` (wiring final), `README.md`; verify semua.

- [ ] **Step 1:** Merge/verifikasi di branch integrasi lokal (worktree per worker, `git worktree add ../wt-worker-{1,2,3}`), tanpa commit/push.
- [ ] **Step 2:** Jalankan `npx serve . -l 3000` + bridge; Playwright skenario penuh: home→search→stream→Example→follow-up→sidebar rename/delete→settings/discovery→web fetch→MCP PDF→panic.
- [ ] **Step 3:** Brave DevTools: konsol bersih, hanya host 9Router+bridge, audit tak ada string terlarang.
- [ ] **Step 4:** Centang `[x]` di `.ai/IMPLEMENTATION-PLAN.md` hanya untuk task yang DoD-nya lulus di branch integrasi; tulis `README.md`; catat pelajaran di `LESSONS.md`.
- [ ] **Step 5:** Bersihkan worktree/branch sementara (`git worktree remove`, `git branch -d`). Tidak commit/push tanpa instruksi user.