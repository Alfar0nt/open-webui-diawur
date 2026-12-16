# Design (revisi) — W3Schools Visual Fidelity + Instan Render

- **Date:** 2026-12-16
- **Status:** Draft — menunggu persetujuan
- **Ukuran:** Proyek (redesign UI + perubahan streaming)
- **Acuan visual:** https://www.w3schools.com/sql/default.asp (slice langsung; screenshot `docs/recon-w3schools-sql.png`, `-dark.png`)
- **Spec induk:** `docs/superpowers/specs/2026-12-16-w3schools-9router-chat-design.md`

## 1. Intent & Why

Tampilan lama (berbasis hero) jauh dari W3Schools. Pengguna ingin **mirip 1:1** halaman
`sql/default.asp`: chrome tetap (top bar + sub-nav + sidebar), artikel tutorial, rail kanan, footer.
Input prompt dipindah ke **search pill di top bar yang fixed** (tak berpindah). Respons **tidak lagi
dirender per-kata** (terlalu kentara seperti AI) — ditampilkan utuh saat selesai, dengan **placeholder
teks tutorial** saat menunggu.

## 2. Keputusan (dari pengguna)

- **Cakupan:** opsi **B** — semirip mungkin, **termasuk** rail kanan (iklan/"QUEST"/sosial), footer, dan cookie bar (semua **faux statik**, bukan iklan nyata).
- **Landing:** **hero dihapus**. App default langsung tampilan SQL tutorial (satu view).
- **Menunggu respons:** opsi **A** — tampilkan **placeholder teks tutorial** halus; saat selesai, ganti dengan jawaban penuh sekaligus.

## 3. Nilai visual presisi (dari slice)

Font UI: `"Segoe UI", -apple-system, Arial, Verdana, sans-serif`. Font kode: `Consolas, Menlo, "Courier New", monospace`.

| Elemen | Light | Dark |
|---|---|---|
| Top bar | fixed, h **56px**, bg `#FFFFFF` | bg `#FFFFFF` (tetap putih) |
| Sub-nav | fixed, top 56px, h **33px**, bg `#282A35`, teks `#F1F1F1` 15px | bg `#0D1721` |
| Sub-nav tab aktif | bg `#EBEDEE`, teks `#000` | (sama, terang) |
| Sidebar | fixed, w **230px**, bg `#FFFFFF` | bg `#15202B` |
| Sidebar header (`SQL TUTORIAL`) | `#888`, 14px, uppercase, letter-spacing 2px | sama |
| Sidebar link | 16px, padding `2px 15px 1px 17px` | teks `#DDD` |
| Sidebar item aktif | bg `#D5D9DD`, border-left **2px `#04AA6D`** | (sesuai tema) |
| Body | bg `#FFFFFF`, teks `#000` | bg `#1D2A35`, teks `#DDD` |
| H1 artikel | **42px**/400 | `#DDD` |
| Paragraf | 17px, line-height 1.5, margin 0 0 20px | — |
| Contoh (`.w3-example`) | bg `#EBEDEE`, padding `8px 20px`, radius 5px | bg `#38444D` |
| Blok kode (`.w3-code`) | bg `#FFFFFF`, **border-left 4px `#04AA6D`**, padding `8px 12px`, 15px | bg `#15202B`, border-left `#282C34` |
| Tombol `❮ Previous` | putih, `1px solid #000`, radius 5px, padding `8px 19px`, 18px | border `#DDD` |
| Tombol `Next ❯` | bg `#04AA6D`, teks putih, radius 5px | sama |
| Tombol `Sign In`/primer | bg `#04AA6D`, radius 8px, padding `8px 16px` | sama |
| Info panel (intro) | bg `#D9EEE1`, border-left 6px `#04AA6D`, padding 16px, margin 16px 0 | bg `#193D3D` |

Link brand: `#04AA6D`, hover `#059862`.

## 4. Struktur & layout

```
#view (single page)
├── header#top-bar (fixed 56px, putih)
│   ├── .brand  → logo W3 + "W3Schools"   (klik = New Tutorial)
│   ├── nav.main-nav → Tutorials▾ References▾ Exercises▾ Certificates▾   (dekoratif)
│   ├── form#prompt (search pill, pusat, fixed)  → INPUT PROMPT + tombol 🔍
│   ├── button#theme-toggle (🌙/☀)
│   ├── button#menu (⋮ → Settings + Tools)
│   └── .right → Upgrade▾ · badge · Paid Courses · Sign In   (dekoratif)
├── nav#sub-nav (fixed top:56px, 33px, #282A35) → HTML CSS JAVASCRIPT [SQL] … (SQL aktif; dekoratif)
├── aside#sidebar (fixed, w230)
│   ├── header "SQL TUTORIAL"
│   ├── button "+ New Tutorial / Search"
│   └── .toc → daftar sesi (chapter); aktif border-left hijau
├── main#article (margin-left 230px)
│   ├── h1#art-title · bookmark
│   ├── nav.art-nav → [❮ Previous]        [Next ❯]
│   ├── .intro (info panel)
│   └── .art-body → turn: h2(query) + jawaban; code fence → kartu Example (+Copy, +Try it »)
├── aside#rail (kanan, faux) → blok iklan abu, kartu QUEST 01 + START QUEST, ikon sosial, REMOVE ADS
├── footer#site-footer (#282A35) → kolom TOP TUTORIALS / REFERENCES / EXAMPLES / TEMPLATES (faux) + ©
└── div#cookie-bar (fixed bawah, faux, dismissible)
```

Lebar: sidebar 230px; artikel `max-width:875px`; rail ~160–300px; topbar/subnav full-width.

## 5. Perilaku

- **Input tunggal = search pill di top bar** (fixed, pusat). Submit → jika ada sesi aktif, tambah turn ke sesi itu; jika belum, buat sesi baru. Beri judul sesi dari query.
- **`+ New Tutorial / Search`** (sidebar) → sesi baru/ bersih.
- **Prev/Next** → pindah sesi (chapter) sebelumnya/berikutnya.
- **Theme toggle** → `data-theme` + persist (`localStorage`).
- **⋮ menu** → Settings (API key, model discovery, system prompt, bridgeUrl/MCP) + panel Tools.
- Sidebar = daftar sesi tersimpan (chapter), aktif disorot hijau-left-border.

## 6. Perubahan streaming (inti)

- `chat.js`: **buffer** seluruh delta dalam memori; **jangan** emit per-chunk. Saat `[DONE]`/selesai → emit **`chat:full`** berisi pesan asisten lengkap (sekali) + simpan ke store.
- `article.js`: saat mengirim, tambahkan blok asisten dengan **placeholder teks tutorial** (mis. skeleton paragraf abu + "Loading…" gaya W3); saat `chat:full`, **ganti** dengan HTML Markdown penuh + `wrapExamples`.
- Pertahankan: abort (`Map<sessionId,AbortController>`), guard anti bocor antar-sesi, `AbortError` bukan error jaringan. Abort mid-stream → simpan teks parsial yang sudah dibuffer.
- Tool-loop tetap: hop `tool_calls` non-stream; hop final dikumpulkan penuh lalu dirender sekali.

## 7. Non-goals

- Iklan/iklan nyata, jaringan iklan, analytics, login nyata.
- Cookie/consent nyata (hanya tampilan faux dismissible).
- Menambah MCP selain pdfcraft/wordcraft.
- Build/bundler.

## 8. Anti-goals

- Munculnya kata `AI`/`chat`/`bot`/`LLM`/`assistant` di DOM/title/URL tampak.
- Scroll jump/geser: top bar, sub-nav, sidebar, rail **fixed** (tak ikut scroll artikel).
- Token tampil satu-per-satu.

## 9. Struktur file & kepemilikan (v2)

```
index.html                 # Planner: chrome shell + decoy (hero DIHAPUS)
styles/tokens.css          # Planner: nilai presisi §3
styles/chrome.css          # W1: topbar, subnav, sidebar, rail, footer, cookie, modal
styles/article.css         # W2: artikel, h1, prev/next, info panel, Example, code, placeholder
styles/tools.css           # W3 (tak berubah)
js/bus.js                  # Planner (tambah event `chat:full`)
js/app.js                  # Planner: single-view bootstrap (render chrome + article)
js/store.js  js/api.js     # W1 (tak berubah struktural)
js/chrome.js               # W1: render chrome + wire prompt input/tema/menu
js/settings.js             # W1: Settings + Tools panel
js/article.js              # W2: render artikel + placeholder + render saat chat:full
js/chat.js                 # W2: buffer + chat:full (ganti perilaku stream)
js/markdown.js js/stealth.js  # W2
js/mcp.js                  # W3 (tak berubah)
assets/*                   # W1: logo W3 + ikon faux (SVG/CSS)
```

`home.js`/`tutorial.js` lama digantikan `chrome.js`/`article.js`.

## 10. Yang diserahkan ke Builder

Teks persis faux (footer/cookie/rail), ikon SVG spesifik, micro-spacing, isi placeholder loading,
label menu ⋮, jumlah link sidebar dekoratif.

## 11. Risiko

- Fidelity butuh tuning loop dengan screenshot (Playwright) sampai mirip.
- "Mirip footer/rail" tetap faux; jangan sampai mengundang link keluar.
- Fixed 3 kolom + rail di 1280px harus tak tumpang tindih.

## 12. Keputusan lanjutan (hasil builder check)

1. **Tab sub-nav/main-nav:** **fungsional** (klik tab = set `categoryTab` + sisipkan konteks domain ke system prompt untuk sesi baru), tapi tampil dekoratif seperti W3Schools. Klik juga menyorot tab aktif. *(Bisa diubah ke murni dekoratif bila Anda mau.)*
2. **Tampilan saat diam / tanpa sesi:** `article.js` memiliki **pelajaran default "SQL Tutorial" hardcoded** (H1 + intro panel `#D9EEE1` + 2 kartu Example) sehingga app tampak tutorial nyata saat load. Sidebar menampilkan header + daftar sesi (bila kosong, tampil beberapa link chapter dekoratif).
3. **Model layout:** halaman **scroll sebagai satu dokumen**. Top bar + sub-nav + **sidebar (fixed, full-height)** + **rail (fixed)** menempel; **footer full-width** ikut scroll di bawah artikel. Lebar rail **300px**, disembunyikan `< 1240px`. Artikel `margin-left:230px`, `margin-right:300px`, `max-width:875px`.
4. **Kepemilikan markup chrome:** `index.html` (Planner) = **kontainer mount murni** (`#top-bar-mount`, `#sub-nav-mount`, `#sidebar-mount`, `#article-mount`, `#rail-mount`, `#footer-mount`, `#cookie-mount`, `#modal-root`, `#decoy-root`). **`chrome.js` (W1) merender** topbar/subnav/sidebar/rail/footer/cookie. `article.js` (W2) merender artikel.
5. **Streaming migrasi:** `chat:stream` **dihapus** dari kontrak; ganti `chat:start` (article pasang placeholder) + **`chat:full`** (teks lengkap sekali). Abort → emit `chat:full` dengan teks parsial yang sudah dibuffer (tetap tampil). `article.js` merender hanya pada `chat:full`.
6. **Urutan sidebar & Prev/Next:** sidebar urut **`createdAt` desc** (stabil, tak diacak tiap turn); `Prev` = lebih lama, `Next` = lebih baru (konsisten urutan tampil).
