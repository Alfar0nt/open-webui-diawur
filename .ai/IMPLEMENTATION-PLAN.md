# IMPLEMENTATION-PLAN — W3Schools-Clone AI Chat UI (9Router)

Rencana detail: [`docs/superpowers/plans/2026-12-16-w3schools-9router-chat.md`](../docs/superpowers/plans/2026-12-16-w3schools-9router-chat.md)
Spec: [`docs/superpowers/specs/2026-12-16-w3schools-9router-chat-design.md`](../docs/superpowers/specs/2026-12-16-w3schools-9router-chat-design.md)

> Tanpa `git commit`/`git push` (AGENTS.md). Planner mencentang setelah DoD lulus di branch integrasi.

## Blok Planner (`wY:p1`)
- [x] Task 0 — Foundation: `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/*`, spike
- [x] Task 12 — Integrasi + verifikasi DoD penuh + `README.md` + `LESSONS.md`

Kontrak terpaku (planner): `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/`.

## Blok W1 (`wY:p2`) — View1 + Settings + discovery + web
- [x] Task 1 `js/store.js` (+`tests/store.test.mjs` 5/5)
- [x] Task 2 `js/api.js` (+`tests/api.test.mjs` 4/4)
- [x] Task 3 `js/home.js` + `styles/home.css` + `assets/w3-logo.svg`
- [x] Task 4 `js/settings.js` (discovery + web tersembunyi default)
- **Verifikasi:** serve 3101 OK. (Bug integrasi diperbaiki planner: import `getTheme`; kirim `prompt` di `session:new`.)

## Blok W2 (`wY:p3`) — View2 + streaming + markdown + stealth
- [x] Task 5 `js/markdown.js` (+`tests/markdown.test.mjs`)
- [x] Task 6 `js/chat.js` (+`tests/sse.test.mjs`)
- [x] Task 7 `js/tutorial.js` + `styles/tutorial.css`
- [x] Task 8 `js/stealth.js` (+`tests/derive.test.mjs`)
- **Verifikasi:** 19/19 PASS; Playwright 3102 (stream, XSS, abort, panic, light/dark).

## Blok W3 (`wY:p4`) — MCP bridge + klien + tool-loop
- [x] Task 9 `tools/mcp-bridge.mjs` + `mcp.json` (+`tests/bridge.test.mjs` PASS)
- [x] Task 10 `js/mcp.js` + `styles/tools.css` (+`tests/mcp.test.mjs`)
- [x] Task 11 integrasi baca PDF (bridge hidup, tools/call pdfcraft baca PDF nyata)

## Hasil integrasi (Planner, 2026-12-16)
- Suite penuh `node --test tests/*.test.mjs` → **29/29 PASS**.
- E2E Playwright (Brave headless isolated) di `localhost:3000`:
  - Home render + navigasi + tema ✓
  - Search → View2, **streaming nyata** (model `worker-1`) → jawaban + kartu **Example** + Copy/Try ✓
  - Panic `Ctrl+Shift+X` → decoy, title netral, URL `/sql/`, 0 error konsol ✓
  - Bridge dari browser: CORS OK, `/tools/list` pdfcraft → 17 tool ✓
- Bug integrasi yang ditemukan & diperbaiki: (1) `home.js` import `getTheme`; (2) query awal tak terkirim.
- **Catatan:** repo tanpa commit → isolasi via kepemilikan file (bukan worktree). Tidak ada commit/push.

## Sisa / upgrade opsional
- Web fetch/search: implementasi ada tapi tersembunyi (endpoint 9Router belum tersedia).
- Tool-loop MCP end-to-end dengan model nyata (W3 verifikasi manual; belum lewat UI penuh).

---

# v2 — Visual Fidelity (W3Schools SQL) + Instan Render

Plan: [`docs/superpowers/plans/2026-12-16-w3schools-visual-fidelity.md`](../docs/superpowers/plans/2026-12-16-w3schools-visual-fidelity.md)
Spec: [`docs/superpowers/specs/2026-12-16-w3schools-visual-fidelity-design.md`](../docs/superpowers/specs/2026-12-16-w3schools-visual-fidelity-design.md)

## Planner (`wY:p1`)
- [x] Task F — Foundation v2: `index.html` mount murni, `tokens.css` presisi, `bus.js` (`chat:start`/`chat:full`), `app.js` single-view, scaffold css
- [x] Task 5 — integrasi + fidelity loop + DoD (fix `app.js` import `emit`; hapus `styles/home.css`/`tutorial.css` mati; E2E 1280/1440, dark, stream, panic, bridge CORS/PDF)

## W1 (`wY:p2`)
- [x] Task 1 — `js/chrome.js` + `styles/chrome.css` (topbar/subnav/sidebar/rail/footer/cookie + prompt pill + tab fungsional); `home.js` dihapus

## W2 (`wY:p3`)
- [x] Task 2 — `chat.js` buffer → `chat:full`/`chat:start`; `tests/sse.test.mjs` 20/20
- [x] Task 3 — `js/article.js` + `styles/article.css` (pelajaran default, placeholder, Example, Prev/Next); `tutorial.js` dihapus

## W3 (`wY:p4`)
- [x] Task 4 — verifikasi `mcp.js` + panel Tools di shell baru (selesai oleh planner; pane W3 blocked-model)

---

# v3 — Chapter Sidebar + Footer/Topbar Fixes

Plan: [`docs/superpowers/plans/2026-12-17-chapter-sidebar-footer.md`](../docs/superpowers/plans/2026-12-17-chapter-sidebar-footer.md)

## Planner (`wY:p1`)
- [x] Data: `js/lessons.js` (20 chapter W3Schools, generated oleh `tools/slice-lessons.mjs`; iklan/promo/video dibuang)
- [x] Integrasi + DoD: fix CSS `.chapter-item`/`.session-item` (W1 lupa style, highlight aktif hilang) di `chrome.css`; intro prefix `Learn SQL SQL is` dibersihkan di generator

## W1 (`wY:p2`)
- [x] Sidebar 20 chapter statis + klik `lesson:open` + aktif; sesi di "Saved"; footer `margin-left:sidebar / margin-right:rail` (x=230, tak tertimpa); topbar `brand margin-right:20px` + `nav-item padding:0 8px`

## W2 (`wY:p3`)
- [x] `renderLesson(slug)` dari `LESSONS`; default `sql-home`; `lesson:open`; sesi/stream utuh dipertahankan; suite 30/30

---

# v4 — Multi-turn + Control Fixes (2 workers)

Target: P0 functional + P1 keyboard/error. Desktop-only. Tanpa dependency baru, tanpa commit/push.
Antislop mode: DURING. Label UI tetap netral (tanpa kata AI/chat/bot/LLM/assistant).
Port: W1=3104, W2=3105, integrasi=3000. Bridge=3001 bila perlu.

## Planner (`wA:p1`)
- [x] P4.0 Baseline: serve 3000, audit E2E awal, catat hasil. Lindungi `config.json`, `mcp.json`, `opencode.json` (setup lokal, jangan diubah/commit).
- [x] P4.1 Tulis plan v4 + blok STATUS untuk 2 worker.
- [x] P4.2 Briefing kritik W1/W2, revisi plan, approval user (approve + dispatch).
- [x] P4.3 Integrasi: unit 30/30; E2E integrasi (serve 3120) 22/22 PASS; e2e-w1 PASS; konsol 0. Fix planner: klik sesi tidak memasang `.active` (guard listener melewatkan render), favicon relatif 404 setelah panic -> path absolut.
- [x] P4.4 `index.html`: link `styles/tools.css` dilepas dan file dihapus (404). Update docs/STATUS, centang plan.
- [x] P4.5 Panic toggle (`Ctrl+Shift+X` aktif/nonaktif), `exitPanic()` pulihkan shell/title/path; aset `index.html` absolut; README `serve -s`. E2E `e2e-panic.mjs` 14/14 PASS.
- [x] P4.6 Decoy interaktif: `js/decoy.js` render 20 chapter dari `lessons.js` (identik dengan artikel asli), nav aktif, konten read-only, sesi tersimpan tetap tersembunyi. E2E `e2e-decoy.mjs` 17/17 PASS; regresi `e2e-panic.mjs`, `e2e-integration.mjs`, unit 30/30 PASS.
- **Milik planner:** `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/`, `.ai/*`, `docs/*`, `README.md`.

## W1 (`wA:p2`) — Multi-turn + error map
**Files:** `js/article.js`, `js/chat.js`, `styles/article.css` ONLY.
**Kontrak event beku:** hanya `session:new`, `session:open`, `lesson:open`. **Jangan** pakai `session:changed` (handler artikel membaca `activeId` lokal yang bisa basi).
- [x] **Follow-up form:** satu `<form>` + `<button type="submit">` + `input#followup-input`, label sr-only netral. Form adalah **sibling setelah `#art-body`**, bukan child (re-render `replaceChildren` tidak boleh menghapus ketikan). `renderLesson` **remove** form dari DOM; `renderArticle` append bila belum terpasang. Jangan pakai `hidden` (akan menangkap "Try it Yourself" di lesson).
- [x] **Submit:** hanya event `submit` native (Enter dan tombol otomatis satu jalur). Guard kosong/`pending`; lalu `focusTurn(sess, prompt)` di sesi yang sama. Tidak membuat sesi baru.
- [x] **Race disabled:** set `input.disabled = true` sinkron sebelum `focusTurn`; `syncForm()` di `renderArticle` + `chat:start`/`chat:full`/`chat:error`; `aria-busy` saat pending.
- [x] **Try it Yourself:** otomatis jalan karena `#followup-input` ada di sesi; di lesson form absen sehingga fallback copy tetap. Tidak ada task terpisah, `markdown.js` tidak disentuh.
- [x] **Error map:** `describeError(err, baseUrl)` tampilkan 401 (kunci), 429 (hint), status HTTP lain, dan network dengan host dari `settings.baseUrl`/`config.baseUrl`. Hapus hardcode `127.0.0.1:20128`.
- [x] Perilaku lesson, Prev/Next, XSS, abort, tool-loop tidak berubah. Tanpa test baru (DoD Playwright).
- **DoD:** `node --test tests/*.test.mjs` 30/30; serve 3104 + Playwright (Brave headless isolated): prompt→jawaban, follow-up di sesi sama (jumlah sesi +0), tepat +1 user dan +1 assistant, input disabled selama pending, submit kosong no-op, reload history persist, Example di lesson tetap copy (tidak ada input tersembunyi), dark mode utuh, konsol 0 error; tanpa commit.

## W2 (`wA:p3`) — Delete sync + Settings keyboard + hapus panel mati
**Files:** `js/chrome.js`, `js/settings.js`, `js/mcp.js`, `styles/chrome.css`, `styles/tools.css` ONLY.
**Kontrak event beku:** `session:open {id}` untuk pindah sesi; `lesson:open {slug:'sql-home'}` untuk kosong. **Jangan** `session:changed`. `index.html` milik planner.
- [x] **Delete sesi:** import `getActiveId` + `abort`; `wasActive = !activeChapterSlug && (s.id === activeSessionId || s.id === getActiveId())`. Non-aktif: delete + `renderSessionList` saja, artikel tidak berubah. Aktif: `abort(s.id)`, delete, `next = listSessions()[0]` (paling baru, urutan `createdAt desc`); bila ada `setActiveId(next.id)` + `emit('session:open',{id:next.id})` (biarkan listener chrome meng-update UI), bila kosong `activeSessionId=null` + `setActiveId(null)` + `renderSessionList()` + `emit('lesson:open',{slug:'sql-home'})`. Setelah emit fokus ke `.session-item.active` atau `#btn-new`.
- [x] **State sinkron:** `setSidebarActive('chapter')` men-null-kan `activeSessionId`; `renderSessionList` hanya menandai sesi aktif jika `!activeChapterSlug`; item sesi `tabIndex=-1`; listener `session:open` guard agar tidak double render bila id sama.
- [x] **Settings keyboard:** satu `closeModal()` untuk 4 jalur tutup (close, backdrop, cancel, save). `Escape` di `document` dengan guard modal terbuka; simpan pemicu di `openSettings()` sebelum fokus `#s-apikey`; restore fokus bila `isConnected`.
- [x] **A11y modal:** `role="dialog"`, `aria-modal="true"`, `aria-labelledby` ke `<h2 id="settings-title">`; `for` hanya untuk field non-checkbox (checkbox `s-mcp` tetap implisit agar CSS `:has` tidak rusak); saat buka set `inert` pada mount shell, lepas saat tutup.
- [x] **Hapus panel mati:** buang `panelRender` + komentar eslint di `js/mcp.js`; kosongkan isi `styles/tools.css` menjadi komentar saja, **jangan hapus file** (link masih ada sampai planner P4.4). Export lain (`getToolSchemas`, `callTool`, `listServers`, `listTools`, `getBridgeUrl`, `invalidateSchemaCache`) tetap.
- [x] **CSS a11y:** `.session-del:focus-visible { opacity: 1; }` (1 baris).
- **DoD:** `node --test tests/*.test.mjs` 30/30; serve 3105 + Playwright: hapus sesi aktif dengan sisa sesi → pindah ke sesi paling baru, H1 cocok, item `.active`, `store.getActiveId()` = id baru; hapus sesi terakhir → SQL HOME; hapus sesi non-aktif → artikel/H1 tidak berubah; hapus saat mode lesson → artikel tetap lesson; `Escape` tutup + fokus kembali ke `#menu`; Tab tidak keluar modal (inert); `label`/`for` terasosiasi; `styles/tools.css` tetap 200 dan kosong; import `js/mcp.js` sukses tanpa `panelRender`; dark mode modal utuh; konsol 0 error; tanpa commit.

## Out of scope v4
Mobile/responsive, bridge CORS/token, web fetch/search, fidelity polish, perubahan data lessons, commit/push.
