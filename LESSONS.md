# LESSONS

## WSL / Windows & lingkungan
- `node`/`npm` harus dari WSL (`command -v node` → `/home/frank/.nvm/...`), bukan shim `/mnt/c` Windows.
- MCP `pdfcraft`/`wordcraft` = `.exe` **stdio** Windows. Browser tak bisa spawn → wajib bridge Node.
- Flag `wordcraft-cli.exe` berbeda: pakai `--automation-read-root`/`--automation-write-root`/`--headless`
  (bukan `--root` seperti `pdfcraft`). Verifikasi flag CLI per-binary sebelum dipakai.
- Repo `/mnt/d/...`: I/O lebih lambat; cold-start `.exe` ~100MB dari `/mnt/c` perlu timeout handshake ≥30s.

## Git & worktree
- Repo tanpa commit → `git worktree` tak bisa dibuat, dan commit otomatis dilarang (AGENTS.md).
  Isolasi paralel dilakukan via **kepemilikan file disjoint** di working dir yang sama (bukan worktree).
- Tidak ada `git commit`/`push` tanpa instruksi user.

## Integrasi (bug nyata yang ketangkap verifikasi E2E)
- `home.js` memakai `getTheme()` tanpa meng-import dari `store.js` → View1 kosong (`ReferenceError`).
  Import yang dipakai harus dicocokkan dengan yang diekspor.
- Query awal tidak terkirim: `home.js` emit `session:new` hanya `{session}`, handler View2 hanya membuka
  sesi → tak ada stream. Perbaikan: kirim `prompt` + append user message + `sendChat` di handler `session:new`.
- Verifikasi E2E dengan browser nyata (Playwright) menangkap kedua bug di atas yang lolos dari unit test.
- Guard "jangan double render" di listener bus bisa mematikan sinkronisasi UI: `session:open` early-return
  melewati `renderSessionList()` sehingga item sesi tidak pernah dapat `.active`. Emitter wajib
  menyelesaikan seluruh update UI sebelum emit, atau guard harus tetap menjalankan bagian render.
- Path aset relatif (`./assets/...`) di `index.html` patah setelah `history.replaceState('/sql/')` (panic):
  favicon di-reload relatif ke `/sql/` -> 404. Aset root shell pakai path absolut `/assets/...`.
- Selector E2E harus diverifikasi ke markup nyata (`.settings-modal`, bukan `.settings-panel`);
  kelas salah = asersi palsu negatif, bukan bug aplikasi.
- SPA fallback (`serve -s`) + path aset relatif = modul `.js` di-serve sebagai `text/html` setelah URL
  diganti ke `/sql/` -> "Failed to load module script: MIME type text/html". Shell terlihat tapi kosong,
  jadi asersi "hidden=false" menipu. Semua aset shell pakai path absolut; uji reload di path palsu.

## 9Router
- CORS `access-control-allow-origin: *` ADA → browser bisa memanggil `/v1/*` langsung (tak perlu proxy).
- Parameter `tools` (OpenAI tool-calling) **diloloskan** (`worker-1`, `nous` balas `tool_calls`) → tool-loop viable.
- `/v1/web/fetch` & `/v1/web/search` **tidak tersedia** di instance ini (tak ada provider web) → fitur web disembunyikan.
- `/v1/models` bisa lambat/timeout saat cold; beri timeout.

## v2 — Fidelity & instan render
- Fidelity W3Schools: slice nilai langsung dari `w3schools.com/sql/default.asp` via Playwright
  (getComputedStyle + rect) → token presisi (topbar 56px, subnav 33px `#282A35`, sidebar 230px,
  rail 300px, H1 42px, Example `#EBEDEE`→`.w3-code` `4px #04AA6D`, dark `#1D2A35`).
- Render "instan": buffer semua delta, emit `chat:start` (placeholder) lalu `chat:full` sekali.
  Abort → `chat:full` parsial. Hapus `chat:stream`. Placeholder class `.art-placeholder`.
- Glif emoji (🔍/🌙/⋮) render tofu di Brave headless Linux (font emoji absen) — di browser Windows
  user tampil normal. Bukan bug CSS.
- Model pane W3 `nibierouter-free` menolak request ber-tools → pane `blocked`; tugas verifikasi
  dikerjakan planner. Verifikasi tool-ringan sebaiknya tak dilempar ke model tanpa dukungan tools.

## v3 — Chapter sidebar + footer
- Konten chapter di-slice sekali ke `js/lessons.js` via `tools/slice-lessons.mjs` (fetch + regex;
  W3Schools menaruh konten antara `<h1>` artikel dan `id="footer"`, kode di `<div class="w3-code">`).
  Buang iklan/promo/"Video:"/quiz CTA. Regenerate bila perlu update.
- **Bug integrasi:** W1 mengganti class JS ke `.chapter-item`/`.session-item` tapi tak menambah CSS-nya
  (CSS lama `.toc-item`) → highlight aktif tak terlihat. Planner menambah aturan CSS. Lesson:
  saat rename class di JS, cari & ganti aturan CSS-nya juga.
- Footer tertimpa sidebar terjadi karena `article.css` menetralkan `body{padding-left/right}` →
  `#footer-mount` selebar layar. Fix: beri `#footer-mount{margin-left:sidebar;margin-right:rail}`.
  Asli W3Schools: footer mulai di x=230 (samping sidebar), bukan di bawahnya.

## Herdr orkestrasi
- Output pane opencode = alternate screen; `herdr agent read` sering tak menampilkan pesan akhir.
  Fallback: minta agent menulis hasil ke file temp (`/tmp/opencode/...`) lalu baca file itu.
- Kritik pra-eksekusi dari worker menemukan cacat plan dini (flag CLI, XSS/DOMPurify, import silang, abort) —
  jalankan briefing kritik sebelum eksekusi.
