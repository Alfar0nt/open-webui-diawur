# Visual Fidelity (W3Schools SQL) Implementation Plan — v2

> **For agentic workers:** dispatch per-worker blocks to Herdr panes (`wY:p2`=W1, `wY:p3`=W2, `wY:p4`=W3) per ORCHESTRATION.md, or use subagent-driven/executing-plans.

**Goal:** Ubah UI menjadi mirip 1:1 `w3schools.com/sql/default.asp` (chrome fixed + artikel + rail + footer) dan render jawaban utuh sekaligus (bukan per-kata).

**Architecture:** Single view. `index.html` = mount murni (Planner). `chrome.js` (W1) render topbar/subnav/sidebar/rail/footer/cookie. `article.js` (W2) render artikel + placeholder→`chat:full`. `chat.js` (W2) buffer → emit `chat:full`. W3 (MCP) tak berubah.

**Tech Stack:** HTML/CSS/ESM, `marked`+`highlight.js`+`DOMPurify` (vendored), Node 24 (`node --test`), Playwright MCP (Brave headless isolated).

**Spec:** `docs/superpowers/specs/2026-12-16-w3schools-visual-fidelity-design.md` (nilai presisi §3, struktur §4, perilaku §5, streaming §6, keputusan §12).

## Global Constraints

- **JANGAN `git commit`/`git push`.** Berhenti di verifikasi.
- Node/npm **WSL**. Zero build dependency. Desktop-only.
- Warna/tipografi **hanya** dari `styles/tokens.css`.
- API key hanya `localStorage`. Anti-goal: kata `AI|chat|bot|LLM|assistant` di DOM/title/URL tampak.
- Browser test: Brave **headless + isolated**. Port cek manual: W1=`3101`, W2=`3102`, W3=`3103`.
- Planner owns: `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/`.

## Review Focus

1. **Layout 1280–1920 tak tumpang tindih:** sidebar(230)+artikel+rail(300) fixed, footer scroll. Test di 1280 & 1440 (Playwright bounding boxes tak overlap).
2. **Render instan:** tidak ada teks per-kata; hanya placeholder lalu teks utuh pada `chat:full`. Test: tak ada `chat:stream`.
3. **Abort mid-stream:** tetap tampil teks parsial (emit `chat:full` parsial), bukan kosong/error.
4. **Anti-stealth:** title netral; tab fungsional tanpa mengubah tampilan W3Schools; panic tetap jalan.
5. **Faux rail/footer/cookie** tak menautkan keluar (semua `href="#"`/`preventDefault`, `target` tak ada).

## Task F (Planner) — Foundation v2 — DONE
`index.html` (mount murni + decoy), `styles/tokens.css` (nilai presisi + dark + decoy), `js/bus.js` (`chat:start`,`chat:full`; hapus `chat:stream`), `js/app.js` (import `chrome.js`/`article.js`/`stealth.js`), scaffold `styles/chrome.css`,`styles/article.css`.

---

## Task 1 (W1 · wY:p2): `chrome.js` — render chrome + wire prompt
**Files:** Create `js/chrome.js`; Modify `js/settings.js` (impor tetap); Delete `js/home.js` (digantikan). Own `styles/chrome.css`, `assets/*`.
**Interfaces (Produces):** `renderChrome()`; `activeTab` state; emit `session:new {session,prompt}` saat submit prompt, `tab:change {tab}`, `theme:changed`.
- [ ] Topbar 56px: brand (logo+W3Schools, klik=New), `Tutorials/References/Exercises/Certificates` (dekoratif, caret), **prompt pill** `#prompt-input` (fixed, pusat, radius 25px) + tombol 🔍, theme toggle, ⋮ menu (Settings+Tools), `Upgrade/Paid Courses/Sign In` (dekoratif).
- [ ] Subnav 33px `#282A35`: `HTML CSS JAVASCRIPT SQL PYTHON JAVA PHP C C++ C# AWS W3.CSS HOW TO BOOTSTRAP REACT MYSQL JQUERY`; tab aktif `#EBEDEE`/hitam; klik = set `activeTab` + emit `tab:change` (fungsional, tampil dekoratif).
- [ ] Sidebar 230px: header `SQL TUTORIAL`, tombol `+ New Tutorial / Search`, daftar sesi (urut `createdAt` desc, aktif bg `#D5D9DD`+border-left 2px `#04AA6D`, hover rename/delete).
- [ ] Rail 300px faux: blok iklan abu, kartu `QUEST 01`+`START QUEST` hijau, ikon sosial (SVG inline), `REMOVE ADS`.
- [ ] Footer `#282A35` faux: kolom `TOP TUTORIALS / REFERENCES / EXAMPLES / TEMPLATES` + © (link `href="#"` preventDefault).
- [ ] Cookie bar faux bawah (dismissible, `localStorage` flag).
- [ ] `chrome.css` sesuai tokens; topbar/subnav/sidebar/rail `position:fixed`; `body` padding-top `--topbar-h+--subnav-h`; rail `display:none` <1240px.
- [ ] **DoD:** `npx serve -l 3101` + Playwright: topbar/subnav/sidebar/rail/footer tampil & fixed; prompt submit meneruskan ke `session:new`; resolusi 1280 & 1440 tanpa overlap; konsol bersih. Tanpa commit.

## Task 2 (W2 · wY:p3): `chat.js` buffer → `chat:full`
**Files:** Modify `js/chat.js`, `tests/sse.test.mjs`. Own `js/markdown.js`, `js/stealth.js`.
- [ ] Hapus emit `chat:stream`; tambah emit `chat:start {sessionId}` sebelum request, dan **`chat:full {sessionId, message}`** sekali saat selesai (assistant content lengkap) + simpan store.
- [ ] Abort → emit `chat:full` dengan teks parsial yang sudah dibuffer (bukan error). `AbortError` bukan "tidak terjangkau".
- [ ] Tool-loop: hop `tool_calls` non-stream; akumulasi; hop final dikumpulkan penuh → `chat:full`.
- [ ] Update `tests/sse.test.mjs`: ganti assertion `chat:done`/`chat:stream` → `chat:start`+`chat:full`; tambah test abort→`chat:full` parsial.
- [ ] `stealth.js`: `applyNeutralTitle('tutorial')` pakai `SQL Tutorial`; panic tetap ke `#decoy-root` + `replaceState('/sql/')`.
- [ ] **DoD:** `node --test tests/sse.test.mjs tests/derive.test.mjs tests/markdown.test.mjs` hijau; tak ada emit `chat:stream`. Tanpa commit.

## Task 3 (W2 · wY:p3): `article.js` + `article.css` — render artikel + placeholder
**Files:** Create `js/article.js`, `styles/article.css`; Delete `js/tutorial.js`.
**Interfaces (Produces):** `initArticle()`, `renderArticle(session)`; listens `session:new/open/changed`, `chat:start`, `chat:full`, `chat:error`, `tool:activity`, `context:inject`.
- [ ] Layout: `margin-left:230px; margin-right:300px; max-width:875px;` (rail sidebar offset). H1 **42px**; bookmark ikon.
- [ ] Nav: `❮ Previous` (putih, border hitam, radius 5px) + `Next ❯` (`#04AA6D`) → pindah sesi (Prev=lebih lama, Next=lebih baru).
- [ ] **Pelajaran default** saat tanpa sesi: H1 `SQL Tutorial` + intro panel `#D9EEE1` + 2 kartu Example (Select, Where).
- [ ] Turn: `h2` query + jawaban Markdown (`renderMarkdown`+`wrapExamples`); Example: bg `#EBEDEE`→`.w3-code` putih border-left `4px #04AA6D` + Copy + `Try it Yourself »`; paragraf 17px/1.5.
- [ ] `chat:start` → sisip blok placeholder teks tutorial halus ("Loading…" gaya W3); `chat:full` → ganti dengan jawaban utuh + Example.
- [ ] **DoD:** `npx serve -l 3102` + Playwright: load→pelajaran default; submit→placeholder→(jawaban utuh sekali, tak per-kata); code→kartu Example; Prev/Next; light/dark; XSS ter-escape. Tanpa commit.

## Task 4 (W3 · wY:p4): verifikasi kompatibilitas
- [ ] Pastikan `js/mcp.js` + panel Tools masih mount ke `#modal-root` di shell baru; bridge tetap jalan.
- [ ] **DoD:** `node --test tests/bridge.test.mjs` hijau; panel Tools terbuka dari ⋮. Tanpa commit.

## Task 5 (Planner): integrasi + fidelity loop + DoD
- [ ] Jalankan serve 3000 + bridge 3001.
- [ ] Playwright E2E: load (default SQL), submit→placeholder→jawaban utuh, Example, fixed chrome, theme, panic, tab fungsional, MCP PDF.
- [ ] Screenshot compare vs `docs/recon-w3schools-sql.png`/`-dark.png` di 1280 & 1440; perbaiki selisih besar (spacing/ukuran/posisi).
- [ ] Centang `.ai/IMPLEMENTATION-PLAN.md`; update `README`/`LESSONS` bila perlu. Tanpa commit/push.