# v3 — Pinned Chapter Sidebar + Footer/Topbar Fixes

> Follow-on to `docs/superpowers/plans/2026-12-16-w3schools-visual-fidelity.md`. Spec: `.../specs/2026-12-16-w3schools-visual-fidelity-design.md`.

**Goal:** (1) Sidebar default = daftar chapter SQL statis yang bisa dibuka + konten lesson nyata (bukan kosong);
(2) footer tak tertimpa sidebar; (3) jarak topbar (logo → nav) dirapikan.

**Dari pengguna:** daftar chapter statis + konten lesson nyata, **chapter inti ~15–20** (bukan 80). Sesi AI tetap terpisah.

## Data (Planner — DONE)
- `js/lessons.js` (generated oleh `tools/slice-lessons.mjs`): `CHAPTERS` = `[{slug,title}]` (20, urut W3Schools), `LESSONS` = `{[slug]: {slug,title,h1,blocks:[{t:'h2'|'p'|'code', v}]}}`. Sumber: w3schools SQL, dipangkas (iklan/promo dibuang).

## Global Constraints
- **JANGAN git commit/push.** Node WSL. Desktop. Warna/ukuran hanya `tokens.css` via `var()`.
- Anti-stealth: tanpa kata `AI|chat|bot|LLM|assistant` di DOM/title/URL. Title netral.
- Planner owns: `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/`, `js/lessons.js`, `tools/slice-lessons.mjs`.
- Port cek manual: W1=3101, W2=3102.

## Task W1 (`wY:p2`) — sidebar chapters + topbar + footer
**Files:** `js/chrome.js`, `styles/chrome.css` ONLY.
- [ ] **Sidebar:** render daftar chapter dari `import { CHAPTERS } from './lessons.js'` sebagai `<li class="chapter-item" data-slug>`. Klik → `emit('lesson:open', { slug })` + tandai `.active`. Tetap ada tombol `+ New Tutorial / Search`. **Sesi AI** tetap tampil (di bawah chapter, diberi judul kecil "Saved" / "Searches"); keduanya tidak saling menghapus.
- [ ] **Default aktif:** chapter `sql-home` ditandai `.active` saat boot. Sinkron: saat `lesson:open`, hapus `.active` dari sesi & chapter lain→set chapter; saat `session:open/new`, hapus `.active` dari chapter.
- [ ] **Footer fix:** `#footer-mount { margin-left: var(--sidebar-w); margin-right: var(--rail-w); }` (jangan full width). `@media (max-width:1239px){ #footer-mount{ margin-right:0; } }`. Pastikan footer mulai di kanan sidebar (x=230 @1280), tak tertimpa.
- [ ] **Topbar spacing:** beri jarak logo→nav (mis. `.brand{ margin-right:20px }`, nav-item `padding:0 8px`), dan gap antar grup. Samakan rasa dengan W3Schools (tidak dempet).
- [ ] **DoD:** `npx serve -l 3101` + Playwright: sidebar penuh (20 chapter) & klik chapter mengubah highlight + emit; footer mulai x≈230 (tak tertimpa) di 1280 & 1440 setelah prompt panjang; topbar tak dempet; konsol bersih. Tanpa commit.

## Task W2 (`wY:p3`) — render lesson
**Files:** `js/article.js`, `styles/article.css` ONLY.
- [ ] `import { LESSONS } from './lessons.js'`. `renderLesson(slug)`: set H1 = `lesson.h1`; sembunyikan intro panel session; render `blocks` berurutan: `h2`→`<h2>`, `p`→`<p>`, `code`→ kartu Example (pakai `wrapExamples`/existing `.example`+`.example-code`, tanpa Copy/Try bila tak perlu—boleh reuse). `applyNeutralTitle('tutorial')`.
- [ ] **Default saat boot / tanpa sesi:** `renderLesson('sql-home')` (ganti `DEFAULT_LESSON` hardcoded; pakai data lessons). Tetap tampilkan intro panel `#D9EEE1` untuk HOME bila ada paragraf pembuka.
- [ ] Listen `on('lesson:open', ({slug}) => renderLesson(slug))`. `lesson:open` juga membersihkan `activeId` (bukan sesi) agar Prev/Next & streaming tak salah target.
- [ ] Pertahankan semua perilaku sesi/stream (`chat:start`/`chat:full`, placeholder, Prev/Next, XSS escape).
- [ ] **DoD:** `node --test tests/*.test.mjs` hijau; `npx serve -l 3102` + Playwright: boot menampilkan lesson HOME ("SQL Tutorial"); klik beberapa chapter → H1 & isi berganti; prompt AI → kembali ke tampilan sesi + placeholder→jawaban utuh; light/dark; XSS aman. Tanpa commit.

## Task Planner — integrasi + DoD
- [ ] serve 3000 + bridge 3001; E2E: boot lesson, klik chapter (≥3), prompt AI, footer tak tertimpa, topbar rapi, panic, dark.
- [ ] Screenshot compare; perbaiki selisih besar. Centang `.ai/IMPLEMENTATION-PLAN.md`. Tanpa commit.