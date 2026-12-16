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
