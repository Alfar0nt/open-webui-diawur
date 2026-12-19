# Bug Report — W3Schools Clone + 9Router

Tanggal: 2026-12-17
Metode: audit 2 worker (W1: chat/render/store, W2: chrome/settings/panic) + verifikasi planner dengan Playwright (Brave headless) dan pembacaan kode.
Baseline yang lolos: `node --test tests/*.test.mjs` 30/30, E2E v4 (multi-turn, delete sync, panic toggle, decoy interaktif) PASS.

Legenda: **P1** = fitur rusak/macet untuk user, **P2** = salah perilaku/teks atau risiko, **P3** = dead code/utang kecil.
Status: **Terverifikasi planner** = direproduksi sendiri; **Audit worker** = dibuktikan probe worker, belum direproduksi ulang.

---

## P1

### 1. Panic saat Settings terbuka meninggalkan shell `inert` (UI mati setelah keluar panic)
- **File:** `js/settings.js:14-26` (`setShellInert`, `SHELL_MOUNTS`), `js/stealth.js:70-90` (`triggerPanic`/`exitPanic`).
- **Masalah:** `openSettings()` menambahkan `inert` ke 7 mount shell. `triggerPanic()` hanya `hidden` pada mount; `exitPanic()` melepas `hidden` tetapi **tidak** melepas `inert` dan tidak menutup modal. Setelah kembali dari panic, sidebar/artikel/top bar tetap `inert` → klik dan Tab tidak berfungsi. Modal juga tampil kembali (`#modal-root` ter-unhide).
- **Bukti (planner):** `e2e-bughunt.mjs` — setelah Settings → panic → keluar panic: `[inert]` berisi `top-bar-mount, sub-nav-mount, sidebar-mount, article-mount, rail-mount, footer-mount, cookie-mount`.
- **Bukti (W2):** `modalDisplay: flex, modalVisible: true, inertCount: 7, active: BODY`.
- **Fix minimal:** tutup modal saat panic masuk (`closeModal()` dari `settings.js` lewat import dinamis seperti `chat.js`), atau `exitPanic()` melepas semua `[inert]` + menyembunyikan `.settings-modal`.
- **Status:** **DIPERBAIKI** — `closeModal` di-export & dipanggil dari `triggerPanic` (sebelum shell disembunyikan).

### 2. Request chat tidak punya timeout — gateway macet mengunci form selamanya
- **File:** `js/chat.js:34-39` (`sendChat`), `js/chat.js:82-90` (`runHop`).
- **Masalah:** hanya `ctrl.signal` yang bisa menyelesaikan request; `api.js` punya timeout 30 detik, `chat.js` tidak. `pending` baru dihapus pada `chat:full`/`chat:error`, jadi stream yang menggantung membuat placeholder berdenyut terus dan input follow-up `disabled` permanen.
- **Bukti (W1):** fetch mock dengan body yang tidak pernah ditutup → `still-pending` setelah 250 ms; tidak ada timer di sumber.
- **Fix minimal:** `const timer = setTimeout(() => ctrl.abort(), 60000)` di `sendChat`, `clearTimeout` di `finally`; saat abort karena timeout, emit `chat:error` (bukan `chat:full` aborted) dengan pesan "Gateway tidak merespons".

### 3. Reload saat panic memuat konfigurasi dari path yang salah
- **File:** `js/app.js:6` dan `js/mcp.js:19` — `fetch('./config.json')`.
- **Masalah:** panic mengubah URL ke `/sql/`; semua aset shell sudah absolut (`/js`, `/styles`), tetapi `config.json` masih relatif → diminta sebagai `/sql/config.json`. Dengan SPA fallback server mengembalikan `index.html` → `JSON.parse` gagal → `window.__W3_CONFIG = {}` → `baseUrl`/`model`/`systemPrompt` dari config hilang, chat jatuh ke default.
- **Bukti (planner):** reload di `/sql/` → `__W3_CONFIG = {}` dan request tercatat `GET /sql/config.json`.
- **Fix minimal:** `fetch('/config.json')` di kedua file.
- **Status:** **DIPERBAIKI** — path absolut di `js/app.js` dan `js/mcp.js`.

### 4. Reload di `/sql/` 404 bila server dijalankan tanpa SPA fallback
- **File:** `index.html` (aset absolut), `README.md` (perintah `serve -s`), `js/stealth.js:78` (`history.replaceState('/sql/')`).
- **Masalah:** README lama/instruksi menjalankan `npx serve . -l 3000` (tanpa `-s`). Setelah panic, alamat bar `/sql/`; F5 → `GET /sql/` 404. README sekarang memakai `-s`, tetapi tidak ada peringatan eksplisit bahwa `-s` **wajib**.
- **Bukti (W2):** probe reload di `/sql/` → `404`, `hasShell: false`, konsol 2× 404.
- **Fix minimal:** dokumentasikan `-s` sebagai syarat (sudah ada satu baris; tambahkan di bagian troubleshooting). Alternatif: fallback `sql/index.html`. **Tidak** perlu mengubah panic path.

---

## P2

### 5. `inert`/Escape tetap aktif saat modal tersembunyi oleh panic
- **File:** `js/settings.js:29`, `js/settings.js:136-142`.
- **Masalah:** guard Escape hanya memeriksa `modalEl.hidden`, padahal panic menyembunyikan `#modal-root` (bukan elemen modal). Escape saat decoy tampil memanggil `closeModal()` pada modal tak terlihat; `setShellInert(false)` ikut jalan. Satu akar dengan #1.
- **Fix:** ikut ditutup oleh perbaikan #1; tambahkan guard `modalEl.getClientRects().length`.
- **Status:** **DIPERBAIKI** — guard `getClientRects()` ditambahkan di handler keydown.

### 6. Judul tema berubah di modal tetapi tidak tersimpan saat Cancel/Escape
- **File:** `js/settings.js:131-135` (handler `s-theme`), `js/settings.js:51-56` (`closeModal`).
- **Masalah:** ganti tema langsung mengubah `dataset.theme` + `emit('theme:changed')`, tetapi tidak memanggil `setSettings`. Cancel/Escape → DOM sudah dark, store masih light; setelah reload tema kembali. Toggle top bar memakai `setTheme` sehingga state makin tidak konsisten.
- **Bukti (W2):** `dataset.theme=dark`, `w3chat.theme=null`, `settings.theme=light`; Escape tetap dark; reload light.
- **Fix:** terapkan tema hanya di `saveSettings()`, atau rollback `dataset.theme` dari `getSettings().theme` di `closeModal()` bila tidak disimpan.

### 7. `write()` localStorage tidak dibungkus try/catch — quota error memutus alur
- **File:** `js/store.js:38-41`; dampak di `js/article.js:91-100` (`submitFollow`) dan `focusTurn`.
- **Masalah:** komentar file menjanjikan tahan localStorage error, tetapi hanya `read()` yang dijaga. `QuotaExceededError` dari `appendMessage`/`createSession` dilempar keluar; pada follow-up hal ini terjadi setelah `pending.add` dan di luar `try` → form tetap `disabled`.
- **Bukti (W1):** `setItem` yang melempar → `appendMessage`/`createSession` `THREW`.
- **Fix:** try/catch di `write()`, dan pindahkan `appendMessage` ke dalam blok `try` pada `submitFollow`/`focusTurn` dengan cleanup `pending`.

### 8. Follow-up mematikan input yang sedang fokus → fokus keyboard hilang tiap turn
- **File:** `js/article.js:80-82` (`syncFollowForm`), `js/article.js:90-92`.
- **Masalah:** `input.disabled = true` saat input memegang fokus → browser memindahkan fokus ke `<body>`; setelah `chat:full` input aktif lagi tetapi fokus tidak dikembalikan. Pengguna keyboard harus Tab ulang setiap pertanyaan.
- **Fix:** setelah `chat:full`/`chat:error`, jika fokus ada di `body`, fokuskan `#followup-input`; atau jangan disable input (cukup guard `pending`).

### 9. Jawaban kosong tidak memunculkan apa pun (diam total)
- **File:** `js/chat.js:48-53`.
- **Masalah:** model mengirim `[DONE]` tanpa token → `acc === ''` → tidak ada append ke store, tetapi tetap `emit('chat:full')` dengan konten kosong; artikel menghapus placeholder dan merender nol jawaban. User melihat pertanyaan tanpa jawaban dan tanpa error.
- **Bukti (W1):** event `[["full",""]]`, messages `[]`.
- **Fix:** bila `!acc && !aborted`, emit `chat:error` ("Tidak ada jawaban dari gateway").

### 10. Request superseded bisa menghapus `pending` milik request baru
- **File:** `js/chat.js:36,71`; `js/article.js:258-259`.
- **Masalah:** `sendChat` memanggil `abort(sessionId)`; request lama selesai `AbortError` → `full({aborted})` → `chat:full` → handler menghapus `pending` tanpa syarat. Bila request baru sudah berjalan, `pending` hilang lebih awal → form aktif kembali dan placeholder hilang di tengah jalan.
- **Fix:** di `full()` dan `catch`, bail bila `streams.get(sessionId) !== ctrl`.

### 11. `apiError` masih hardcode `127.0.0.1:20128`
- **File:** `js/api.js:71-77`.
- **Masalah:** `chat.js` sudah memakai host dari setting, tetapi `apiError` (dipakai Settings: model discovery, web fetch/search) tetap menyebut host default. Pesan menyesatkan untuk `baseUrl` kustom.
- **Fix:** turunkan host dari `getSettings().baseUrl` (pola `chat.js:184-187`).

### 12. Settings menerima `baseUrl`/`bridgeUrl` yang bukan URL
- **File:** `js/settings.js:158-173`.
- **Masalah:** `not a url` tersimpan apa adanya; request berikutnya resolve relatif ke origin → `HTTP 404` dan pesan "Gateway menolak permintaan", bukan validasi.
- **Bukti (W2):** `baseUrl="not a url"` tersimpan; kirim pesan → 404.
- **Fix:** validasi `^https?://` + `new URL()`; tampilkan hint dan batalkan simpan.

### 13. Bus listener chrome bertambah setiap `renderChrome()`
- **File:** `js/chrome.js:186-203` (`wireSidebar`), dipanggil dari `renderChrome` (`js/chrome.js:67-75`).
- **Masalah:** `bus.addEventListener('session:open'|'session:new'|'lesson:open')` dipasang ulang tiap render. Saat boot hanya sekali sehingga aman, tetapi render kedua (retry/HMR/re-init) menggandakan handler → N render sesi dan N `setItem` per event.
- **Bukti (W2):** 1 `lesson:open` → 1 query; setelah `renderChrome()` ekstra → 2, dua ekstra → 3. Emit `session:open` → tulisan `w3chat.v1` bertambah sesuai jumlah handler.
- **Fix:** pindahkan penempelan bus listener ke scope modul dengan guard `let busWired = false`.

### 14. Streaming answer tidak diumumkan ke screen reader
- **File:** `js/article.js:120-128` (`placeholder`), `js/article.js:290-296` (`showError`).
- **Masalah:** placeholder `aria-busy` tanpa role/live region; jawaban mengganti placeholder tanpa notifikasi. Error juga tidak `role="alert"`.
- **Fix:** `role="status" aria-live="polite"` pada placeholder/area jawaban, `role="alert"` pada `.art-error`.

### 15. Kontrol "rajin tampil, malas bekerja" (a11y + kejujuran UI)
- **File:** `js/chrome.js:83` (`.brand`, `role="button"` tanpa `tabindex`/keydown), `js/chrome.js:300-310` (`.quest-start` button tanpa handler; `REMOVE ADS` `div role="button"` tanpa keyboard), link sosial/footer `href="#"` yang di-`preventDefault` (dead).
- **Masalah:** kontrol diumumkan sebagai tombol tetapi tidak bisa diaktifkan keyboard, atau sama sekali tidak melakukan apa pun.
- **Fix:** jadikan `.brand` tombol nyata (atau lepas `role="button"`), beri handler pada `quest-start`/`REMOVE ADS` atau lepas semantik tombolnya.

### 16. `js/chrome.js:83` logo memakai path relatif
- **File:** `js/chrome.js:83` — `<img src="./assets/w3-logo.svg">`.
- **Masalah:** jika chrome dirender ulang saat URL `/sql/`, request menjadi `/sql/assets/w3-logo.svg` → 404. Sekarang tidak terpicu (render sekali), tetapi rapuh.
- **Fix:** `src="/assets/w3-logo.svg"`.

### 17. `session:changed` handler membaca `activeId` lokal yang bisa basi
- **File:** `js/article.js:12`, `js/article.js:245-249`.
- **Masalah:** `activeId` adalah sumber kebenaran kedua selain `store.activeSessionId` dan `chrome.activeSessionId`. Handler `session:changed` (tidak pernah di-emit saat ini) akan merender sesi lama setelah `store.setActiveId(newId)`.
- **Fix:** hapus handler/event yang tidak dipakai, atau turunkan id dari `store.getActiveId()`.

---

## P3

### 18. Event tanpa listener
- **File:** `js/app.js:16` (`app:ready`), `js/chrome.js:29-30` (`tab:change`), `js/settings.js:134` + `js/chrome.js` (`theme:changed` diemisi ganda, tanpa listener).
- **Dampak:** dead contract; `theme:changed` ganda membingungkan di masa depan.
- **Fix:** hapus, atau sambungkan konsumen bila memang diinginkan.

### 19. `getToolSchemas()`/bridge tanpa timeout
- **File:** `js/mcp.js:29-37` (`bridgeFetch`), dipakai `js/chat.js:151`.
- **Masalah:** bridge MCP menggantung → tool loop `sendChat` menunggu tanpa batas (diperberat oleh #2).
- **Fix:** teruskan `AbortSignal.timeout(30000)`.

### 20. `deleteSession` di store memilih `sessions[0]` (urutan penyimpanan), bukan sesi terbaru
- **File:** `js/store.js:112-120`.
- **Masalah:** `chrome.handleDelete` menimpanya dengan pilihan "createdAt desc" sebelum emit, tetapi pemanggil store lain (masa depan) akan mendapat sesi acak.
- **Fix:** samakan urutan di store atau pindahkan seluruh logika pemilihan ke chrome.

### 21. `sendChat` tidak mem-flush `TextDecoder`
- **File:** `js/chat.js:104-125`.
- **Masalah:** karakter multi-byte yang terpotong di chunk terakhir bisa hilang karena `dec.decode()` tanpa argumen final tidak dipanggil.
- **Fix:** setelah loop baca, `buf += dec.decode()` lalu proses sisa.

---

## Sudah diperiksa — bukan bug
- XSS markdown: `html` renderer escape, `SAFE_URL` membatasi skema, atribut di-escape, DOMPurify lapisan ekstra (probe W1: `<script>`, `onerror`, `javascript:`, injeksi kelas fence semua inert).
- SSE rusak/`[DONE]` hilang: parser menoleransi frame parsial, CRLF, JSON invalid; socket tertutup mengakhiri stream.
- Double-submit follow-up/Enter: satu handler `submit` native + guard `pending`.
- Delete sesi aktif/non-aktif/terakhir/mode lesson, delete saat streaming, panic saat streaming, toggle panic cepat: terverifikasi PASS.
- Focus trap modal, restore fokus 4 jalur tutup, `role="dialog"`/`aria-modal`/`aria-labelledby`, `for` non-checkbox, `#s-mcp` implisit: PASS.
- `index.html`: 11 id unik, tidak ada referensi `tools.css`/`panelRender` tersisa.
- MCP: `/servers` bridge mengembalikan array, `getToolSchemas` aman; export `js/mcp.js` lengkap.
- Duplikasi pesan user / urutan pesan / id sesi: tidak ditemukan masalah.

---

## Perubahan yang sudah dilakukan (v4 + pasca-integrasi)

Semua tanpa commit/push. Baseline unit 30/30 sebelum dan sesudah.

| # | File | Perubahan | Alasan | Verifikasi |
|---|------|-----------|--------|------------|
| 1 | `js/article.js` (+54/-1) | Form follow-up `<form id="followup">` sebagai sibling setelah `#art-body`; fisik dilepas di `renderLesson`, dipasang lagi di `renderArticle`; satu jalur `submit` native; guard kosong/`pending`; `input.disabled` sinkron sebelum kirim; `aria-busy` | Sebelumnya `#followup-input` tidak ada sehingga "Try it Yourself" selalu jatuh ke Copy dan tidak ada multi-turn | E2E: follow-up sesi sama, +1 user/+1 assistant, disabled saat pending |
| 2 | `styles/article.css` (+46) | Styling form follow-up + state disabled/`aria-busy` | Menyesuaikan form baru | Screenshot/E2E dark mode utuh |
| 3 | `js/chat.js` (+5/-1) | `describeError` memakai host dari `settings.baseUrl`/`config.baseUrl`; pemetaan 401/429/HTTP/network | Host `127.0.0.1:20128` hardcode menyesatkan | E2E error map |
| 4 | `js/chrome.js` | `handleDelete` baru: `abort(s.id)` sebelum hapus; non-aktif/mode lesson tidak menyentuh artikel; aktif → sesi terbaru tersisa; kosong → `setActiveId(null)` + SQL HOME; fokus ke item tetangga/`#btn-new`; `setSidebarActive('chapter')` men-null-kan `activeSessionId`; `tabIndex=-1` item sesi | Hapus sesi aktif meninggalkan artikel sesi terhapus | E2E delete 4 skenario PASS |
| 5 | `js/chrome.js` (fix integrasi) | `renderSessionList()` ditambahkan di handler klik sesi | Guard listener `session:open` early-return melewati render → item `.active` tidak pernah terpasang | E2E integrasi: klik sesi → H1 + `.active` + store sinkron |
| 6 | `js/settings.js` | Satu `closeModal()` untuk 4 jalur tutup (X/backdrop/Batal/Simpan); `Escape` di `document` dengan guard; simpan + restore fokus; `role="dialog"`, `aria-modal`, `aria-labelledby`; `for` hanya field non-checkbox; `inert` pada 7 mount shell (`#decoy-root` dikecualikan) | Modal tidak bisa ditutup keyboard, semantik dialog tidak ada, Tab keluar ke belakang | E2E: Escape → fokus `#menu`, Tab trap, label terasosiasi |
| 7 | `styles/chrome.css` | `.session-del:focus-visible { opacity: 1 }`, outline item sesi | Tombol hapus tak terlihat saat fokus keyboard | E2E focus visible |
| 8 | `js/mcp.js` | `panelRender` + komentar eslint dihapus; export lain dipertahankan | Panel Tools mati (tidak pernah dipanggil) | `grep panelRender` kosong, import sukses |
| 9 | `styles/tools.css` | Dikosongkan (komentar), lalu **dihapus** oleh planner setelah link dilepas | Token `--w3-text`/`--w3-card` sudah tidak ada | `GET /styles/tools.css` 404 (disengaja) |
| 10 | `index.html` | `<link>` `styles/tools.css` dilepas | Panel mati | 4 stylesheet tersisa, konsol 0 |
| 11 | `js/stealth.js` | Panic jadi **toggle**: `Ctrl+Shift+X` saat decoy tampil memanggil `exitPanic()` (lepas `hidden` shell, sembunyikan decoy, pulihkan `title` + path asal). `triggerPanic` idempoten, menyimpan `prevTitle`/`prevPath` | Panic sekali jalan; tidak ada cara kembali | E2E `e2e-panic.mjs` 14/14 |
| 12 | `index.html` | Semua aset absolut: `/styles/...`, `/vendor/...`, `/js/app.js`, `/assets/w3-logo.svg` | Reload di `/sql/` + SPA fallback mengembalikan HTML untuk `.js` → `Failed to load module script: MIME type text/html` | E2E: reload `/sql/` boot normal, konsol 0 |
| 13 | `js/decoy.js` (baru) | Render 20 chapter dari `CHAPTERS`/`LESSONS` (blok `p`/`h2`/`code` via `textContent`), nav aktif, klik ganti artikel | Decoy statis: semua tombol mati, tidak terlihat seperti tutorial | E2E `e2e-decoy.mjs` 17/17: H1/H2/kode identik aplikasi asli |
| 14 | `index.html` (decoy) | Nav statis 9 link diganti `<nav id="decoy-nav">` + `<article id="decoy-article">` | Daftar dibangun dari sumber data yang sama, tidak ada link mati | 20 item, semua render |
| 15 | `styles/tokens.css` | CSS decoy: hover/aktif nav, `h2`, `pre code` | Keterbacaan chapter | Visual E2E |
| 16 | `README.md` | `npx --yes serve -s . -l 3000`; panic dijelaskan sebagai toggle + chapter bisa diklik | Tanpa `-s`, reload di `/sql/` 404 | Manual |
| 17 | `.ai/IMPLEMENTATION-PLAN.md`, `.ai/STATUS.md`, `LESSONS.md` | P4.0–P4.6 dicentang, status worker/planner, 5 pelajaran baru (guard bus mematikan sinkronisasi UI, path aset relatif pasca-panic, selector E2E harus cocok markup, SPA fallback + modul relatif, verifikasi browser nyata) | Dokumentasi proses | — |

Bug yang ditemukan **setelah** perubahan-perubahan ini tercantum di bawah (#1–#21); `REPORT.md` tidak mengubah status kode.

---

## Usulan v5 (belum dieksekusi)
1. W1 (`js/chat.js`, `js/api.js`, `js/article.js`, `js/store.js`): #2, #7, #8, #9, #10, #11, #14, #17, #20, #21.
2. W2 (`js/chrome.js`, `js/settings.js`, `js/mcp.js`, `js/app.js`): #1, #5, #6, #12, #13, #15, #16, #19, #3 (`fetch('/config.json')` di `mcp.js`).
3. Planner: #3 (`fetch('/config.json')` di `app.js`), #4 (README troubleshooting `-s`), #18/#19 triage, verifikasi integrasi + regresi E2E.
