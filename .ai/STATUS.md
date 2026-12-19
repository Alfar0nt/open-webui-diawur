# STATUS

Tiap worker hanya menulis di bloknya sendiri. Jangan sentuh blok lain, `.ai/IMPLEMENTATION-PLAN.md`, `docs/*`, atau `README.md`.

## Planner (`wY:p1`)
- Task 0 Foundation: _selesai_ (aset 200, spike: tools LOLOS, CORS ADA, web TIDAK ada)
- Task 12 Integrasi/DoD: _selesai_ (suite 29/29; E2E home→stream→Example→panic OK)
- v2 Task F Foundation: _selesai_ (mount murni, tokens presisi, bus chat:start/full, app single-view)
- v2 Task 5 Integrasi+fidelity: _belum_

## v2 W1 (`wY:p2`)
- Task 1 chrome.js + chrome.css: _selesai_ (renderChrome, prompt pill submit→createSession+emit session:new {session,prompt}, subnav tab fungsional set activeTab+emit tab:change, sidebar listSessions urut createdAt desc aktif border-left hijau, rail/footer/cookie faux href="#" preventDefault, tema toggle, ⋮→Settings)
- Catatan: js/home.js dihapus (digantikan chrome.js); settings.js impor tetap (tidak perlu ubah); serve manual port 3101 semua aset W1 200, konsol tak ada error milik W1. (styles/article.css + js/article.js = milik W2, belum ada → app.js try/catch mencatat 'pending', bukan error W1.)

## v2 W2 (`wY:p3`)
- Task 2 chat buffer→chat:full: **selesai** — `chat:start` sebelum request, `chat:full` sekali (teks utuh) + persist; `chat:stream`/`chat:done` dihapus; abort → `chat:full` parsial (`aborted:true`, bukan error); `AbortError` bukan "tidak terjangkau"; tool-loop: non-stream saat `tools` ada, `MAX_TOOL_HOPS=5`; fallback store lama dihapus (pakai `js/store.js`)
- Task 3 article.js + article.css: **selesai** — `initArticle/renderArticle`, default lesson "SQL Tutorial" (H1 42px + intro + 2 Example), placeholder saat `chat:start` → ganti utuh saat `chat:full`, Prev(lebih lama)/Next(lebih baru), Example bg `--example-bg` + `.example-code pre` bg `--code-bg` border-left 4px `--code-border` + Copy/Try it, `js/tutorial.js` dihapus
- Test: `node --test tests/sse.test.mjs tests/derive.test.mjs tests/markdown.test.mjs` → 20/20 PASS (test baru: sekali `chat:full`, tanpa `chat:stream`, abort→parsial)
- Verifikasi 3102 (Playwright headless, fetch SSE distub): default lesson; placeholder→jawaban utuh 1×; Example+Copy; Prev/Next ganti H1; 1280 & 1440 tanpa overlap (sidebar 230 | artikel ≤875 | rail 300; artikel x=230,w=750/875); panic `Ctrl+Shift+X` → decoy + `/sql/` + title netral; light+dark
- Catatan: (1) `chrome.css` (W1) set `body{padding-left/right:230/300}` → dobel dengan margin artikel; `article.css` menetralkan via `body:has(#article-mount){padding-left/right:0}` (hapus bila W1 pindah ke margin/shell). (2) `js/app.js` (Planner) error konsol `emit is not defined` saat boot (`emit('app:ready')` — hanya `bus` diimpor); bukan file W2.

## v2 W3 (`wY:p4`)
- Task 4 verifikasi mcp di shell baru: _selesai (planner)_ — `#modal-root` ada di index.html baru, `panelRender()` default `#modal-root`, tools.css ter-link, bridge.test 1/1 PASS
- Catatan: pane W3 blocked — model `nibierouter-free` menolak request ber-tools (`invalid_request_error: unsupported input`). Verifikasi dikerjakan planner; tak perlu ubah kode.

## v2 Planner (`wY:p1`)
- Task 5 integrasi + fidelity + DoD: _selesai_ — fix `js/app.js` import `emit`; hapus `styles/home.css`/`tutorial.css` mati; suite 30/30 PASS; E2E Playwright 1280/1440 (tak overlap, artikel x230 w750/875), dark `#1D2A35`, stream (placeholder→jawaban utuh 1×), Example+Copy/Try, panic `Ctrl+Shift+X` (decoy/`sql/`/title netral/no forbidden), bridge CORS 17 tool pdfcraft, konsol 0 error.

## v3 Planner (`wY:p1`)
- Data: `js/lessons.js` (generated, 20 chapter dari W3Schools) + `tools/slice-lessons.mjs`: _selesai_
- Integrasi + DoD: _selesai_ — fix CSS `.chapter-item`/`.session-item` (W1 lupa; highlight aktif hilang), prefix intro `Learn SQL` dibersihkan; suite 30/30; E2E boot HOME+intro+Example, klik chapter (where/group-by/select) ganti H1+aktif, prompt→placeholder→jawaban utuh, footer x=230 tak overlap (1280/1440), topbar rapi, dark, panic, 0 error.

## v3 W1 (`wY:p2`) — chapter sidebar + topbar + footer
- Task: _selesai_ (js/chrome.js + styles/chrome.css saja)
  - Sidebar: import `CHAPTERS` dari `./lessons.js` → `<li class="chapter-item" data-slug>`; klik → `emit('lesson:open',{slug})` + `.active`; `sql-home` aktif saat boot; `+ New Tutorial / Search` tetap ada; sesi AI di bawah judul "Saved" (terpisah, tidak saling hapus).
  - Sinkron: `lesson:open` hapus `.active` sesi→set chapter; `session:open/new` hapus `.active` chapter→set sesi.
  - Footer: `#footer-mount{ margin-left:var(--sidebar-w); margin-right:var(--rail-w); }` + `@media(max-width:1239px){#footer-mount{margin-right:0}}`.
  - Topbar: `.brand{margin-right:20px}`, `.nav-item{padding:0 8px}` (tidak dempet).
- Catatan: serve manual port 3101 semua aset W1 200, konsol tak ada error milik W1. Impor chrome.js bersih (eksport: renderChrome, switchTab, getActiveTab, getActiveChapter, renderChapterList, renderSessionList, renderSidebarList).

## v3 W2 (`wY:p3`) — render lesson
- Task: _selesai_ — `js/article.js`: `import { LESSONS } from './lessons.js'`; `renderLesson(slug)` set H1 = `lesson.h1`, render `blocks` urut (`h2`→`<h2>`, `p`→`<p>`, `code`→`<pre><code class="language-sql">` lalu `wrapExamples` → kartu `.example`/`.example-code`), `applyNeutralTitle('tutorial')`, `activeId = null`. Default boot/tanpa sesi = `renderLesson('sql-home')` (DEFAULT_LESSON hardcoded dihapus); intro panel `--info-bg` (#D9EEE1) hanya untuk HOME saat blok pertama `p`. `on('lesson:open', ({slug}) => renderLesson(slug))`.
- Sesi/stream utuh: `session:new/open/changed`, `chat:start` → placeholder → `chat:full` render utuh 1×, `chat:error`+Retry, Prev/Next (Prev=lebih lama), `context:inject`, tool line, XSS via `textContent`/`renderMarkdown`.
- Test: `node --test tests/*.test.mjs` → **30/30 PASS**.
- Verifikasi 3102 (Playwright headless): boot H1 "SQL Tutorial" + intro + 1 Example; `lesson:open` sql-where→"SQL WHERE Clause" (5 h2, 3 Example), sql-syntax→4 h2/1 Example, kembali sql-home intro tampil; sesi stream placeholder→jawaban utuh, klik lesson saat stream → target bersih (jawaban tak bocor, persist ke sesi), `chat:stream` 0; XSS `<script>`/`javascript:` 0; light+dark OK; konsol 0 error.
- Sentuh hanya `js/article.js` (+`styles/article.css` tak perlu ubah; `.intro`/`.example` sudah sesuai spec).

## W1 (`wY:p2`)
- Task 1 store: _selesai_ (tests/store.test.mjs 5/5)
- Task 2 api: _selesai_ (tests/api.test.mjs 4/4)
- Task 3 home: _selesai_ (renderHome, switchTab, applyTheme, session:new→views:show)
- Task 4 settings: _selesai_ (openSettings, refreshModels, saveSettings, webFetchUI/webSearchUI tersembunyi default)
- Catatan: semua tes `node --test tests/store.test.mjs tests/api.test.mjs` = 9/9 lulus; serve manual port 3101 OK (200 semua aset W1). Endpoint /v1/web/* tidak tersedia → tombol web default hidden. Default model worker-1.

## W2 (`wY:p3`)
- Task 5 markdown: **selesai** — `renderMarkdown` (marked v18 + hljs, renderer escape + scheme allowlist, DOMPurify di browser) + `wrapExamples` idempoten (`data-example`, Copy Code + Try it Yourself »)
- Task 6 chat/SSE: **selesai** — `parseSSE`/`splitFrames`, stream via TextDecoder, `Map<sessionId,AbortController>`, abort → `chat:done` + persist parsial (bukan error), `AbortError` tak dimap ke "tidak terjangkau", tool-loop MCP via dynamic-import `mcp.js`, `MAX_TOOL_HOPS=5`
- Task 7 tutorial: **selesai** — sidebar 240px + artikel + follow-up bar, render throttle rAF/150ms, `appendStreamDelta` per-sesi (tak bocor antar sesi), ganti/hapus sesi saat streaming → `chat.abort(id)`, Example card, Prev/Next, rename/delete
- Task 8 stealth: **selesai** — `deriveTitle` (≤60, fallback `New Tutorial`), `applyNeutralTitle`, panic `Ctrl+Shift+X` → abortAll + `#decoy-root` + `history.replaceState('/sql/')`, title netral
- Test: `node --test tests/markdown.test.mjs tests/sse.test.mjs tests/derive.test.mjs` → 19/19 PASS
- Verifikasi: serve 3102 headless — stream bertahap, XSS ter-escape, abort persist parsial, no cross-session leak, panic OK, light+dark OK
- Catatan: (1) `chat.js` punya fallback store `w3chat.v1` sampai `js/store.js` ada (auto-pakai store asli bila ada) — hapus bila W1 final. (2) `mcp.js` (W3) cek `m.getSettings` padahal `store.js` export flat → fallback config di mcp.js kemungkinan tak baca settings; bukan file W2. (3) test W1 (`store`/`api`) masih 4 fail saat blok ini ditulis.


## v4 Planner (`wA:p1`)
- Plan v4: **selesai** (revisi pasca-kritik W1/W2, approve user).
- Baseline/E2E: **selesai** — unit 30/30; E2E integrasi `e2e-integration.mjs` (serve 3120, Brave headless) 22/22 PASS; `e2e-w1.mjs` PASS.
- Fix planner saat integrasi: (1) klik sesi tidak memasang `.active` karena guard listener `session:open` melewatkan `renderSessionList` -> `renderSessionList()` ditambah di handler klik; (2) favicon/apple-touch relatif 404 setelah panic `history.replaceState('/sql/')` -> path absolut `/assets/w3-logo.svg`; (3) `styles/tools.css` dilepas dari `index.html` lalu file dihapus (404), panel mati hilang total.
- Pasca-integrasi (permintaan user): **panic jadi toggle** — `Ctrl+Shift+X` saat decoy tampil memanggil `exitPanic()` (lepas `hidden` shell, sembunyikan decoy, pulihkan title + `pathname` asal). `Ctrl+Shift+C` bukan panic key (no-op). Semua aset `index.html` jadi absolut (`/styles/...`, `/vendor/...`, `/js/app.js`) supaya reload di `/sql/` tetap memuat modul (tanpa absolut + `serve -s`, fallback mengembalikan HTML untuk `.js` -> MIME error). README: `serve -s`.
- E2E `e2e-panic.mjs` (serve 3121 + SPA fallback): 14/14 PASS. Regresi: unit 30/30, `e2e-integration.mjs` PASS, `e2e-w1.mjs` PASS.
- P4.6 Decoy interaktif: `js/decoy.js` (baru) membaca `CHAPTERS`/`LESSONS` dan merender artikel read-only di decoy; nav statis di `index.html` diganti `<nav id="decoy-nav">` kosong + `<article id="decoy-article">`; CSS decoy di `styles/tokens.css` (link aktif/hover, `pre code`). Kelas `active` mengikuti chapter; klik tidak mengubah URL (`/sql/` tetap) dan tidak menyentuh store/sesi. E2E `e2e-decoy.mjs` 17/17 PASS: 20 chapter, H1/H2/kode identik dengan aplikasi asli, sesi tersimpan tidak terlihat, toggle keluar-masuk tetap bekerja, konsol 0.
- P4.7 Audit bug 2 worker + verifikasi planner: **`REPORT.md`** di root berisi 21 temuan (4 P1, 13 P2, 4 P3) dengan file:line, bukti, dan fix minimal. Yang direproduksi planner: #1 (panic saat Settings → shell `inert` permanen), #3 (reload `/sql/` → `__W3_CONFIG = {}` karena `./config.json` relatif). Usulan v5 belum dieksekusi.

## v4 W1 (`wA:p2`) — multi-turn + error map
- **Selesai + terverifikasi.** `js/article.js` (+54/-1), `js/chat.js` (+5/-1), `styles/article.css` (+46).
- Form `<form id="followup">` sibling setelah `#art-body`, fisik dilepas di `renderLesson` (Try it Yourself tetap copy), satu jalur submit native, guard kosong/pending, disable sinkron + `aria-busy`, error map pakai host dari settings/config.
- Bukti: unit 30/30; e2e-w1: follow-up sesi sama (sessions 1 -> 1), msgs 2 -> 4 (user,assistant,user,assistant), disabled/aria-busy true saat pending lalu false, submit kosong 4 -> 4, Enter 6, reload 3 bubble, lesson form count 0, konsol 0.

## v4 W2 (`wA:p3`) — delete sync + settings keyboard + hapus panel mati
- **Selesai + terverifikasi** (kecuali "tools.css tetap 200", superseded P4.4: file dihapus).
- `js/chrome.js`, `js/settings.js`, `js/mcp.js`, `styles/chrome.css`, `styles/tools.css` (dihapus planner).
- Delete: `abort(s.id)` sebelum delete, non-aktif/lesson tidak menyentuh artikel, aktif -> sesi terbaru tersisa, kosong -> `setActiveId(null)` + SQL HOME, fokus ke tetangga/`#btn-new`. Settings: satu `closeModal`, Escape guard, focus restore, `role=dialog`/`aria-modal`/`aria-labelledby`, `for` non-checkbox saja, 7 mount `inert` (`#decoy-root` dikecualikan). `panelRender` dihapus; import `mcp.js` bersih.
- Bukti: unit 30/30; `w2-e2e*.mjs` A-H PASS; abort terbukti (`signal.aborted false -> true`); konsol 0 (kecuali 404 probe `tools.css` yang memang sengaja dihapus).

## W3 (`wY:p4`)
- Task 9 bridge: _selesai_ (`tools/mcp-bridge.mjs`, `mcp.json`, `tests/bridge.test.mjs`)
- Task 10 mcp client: _selesai_ (`js/mcp.js`, `styles/tools.css`)
- Task 11 integrasi PDF: _terverifikasi manual_ (bridge hidup, `POST /tools/call` pdfcraft `doc_open` baca PDF nyata di `C:\Users\YourName`)
- Catatan: wordcraft ganti flag `--automation-read-root`/`--automation-write-root`/`--headless` (bukan `--root`); bridge bind `127.0.0.1`, timeout 30s, cache proses, `MCP_CONFIG` override