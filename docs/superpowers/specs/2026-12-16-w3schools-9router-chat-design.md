# Design — Local-Only W3Schools-Clone AI Chat UI (9Router Backend)

- **Date:** 2026-12-16
- **Status:** Draft — menunggu persetujuan
- **Ukuran:** Proyek (multi-worker)

## 1. Intent & Why

Membangun antarmuka chat AI **lokal** yang **tersamarkan 1:1 seperti situs W3Schools**.
Pengguna mengetik di search bar ala W3Schools; respons AI di-stream ke dalam **layout halaman
tutorial SQL W3Schools** (sidebar tutorial kiri, kotak "Example", tombol navigasi). Tujuannya
*stealth*: di layar desktop, aplikasi tampak seperti tutorial W3Schools biasa, bukan chatbot.

Backend LLM = **9Router** (OpenAI-compatible, `http://127.0.0.1:20128/v1`). Semua state di
`localStorage`. Tanpa backend berat: app statik zero-build + **satu** proses Node kecil (bridge MCP).

## 2. Goals

- Fidelitas visual W3Schools 1:1 (Light + Dark) — warna, tipografi, layout, komponen.
- **View 1** (Home/Hero search) → **View 2** (layout SQL Tutorial) transisi mulus.
- Streaming SSE dari 9Router ke View 2; Markdown + syntax highlight; code block → kartu "Example"
  dengan border kiri `4px solid #04AA6D` + tombol Copy / "Try it Yourself »".
- Multi-turn session persist di `localStorage`, tampil sebagai daftar "chapter" di sidebar kiri.
- **Stealth**: judul tab netral (tanpa kata AI/chat/bot), panic key menyembunyikan UI ke halaman
  tutorial palsu, URL dibersihkan.
- **Tools**:
  - Web fetch + web search **via 9Router** (`/v1/web/fetch`, `/v1/web/search`) — **user-triggered**
    (tombol di toolbar), hasil disuntik sebagai konteks; **bukan** tool-loop.
  - **MCP lokal** (pdfcraft, wordcraft) lewat bridge Node (stdio → HTTP + CORS), dipakai model
    lewat tool-loop (baca PDF/DOCX langsung dari laptop).
- Model discovery otomatis dari `/v1/models` + default dari `config.json`. **`config.json` tidak memuat API key**; key 9Router disimpan hanya di `localStorage` (`settings.apiKey`), diisi lewat field password di Settings.
- Desktop-only. Serve `npx serve . -l 3000`. Zero dependency front-end (lib di-vendor lokal).

## 3. Non-Goals

- Mobile/touch responsif, drawer hamburger.
- Auth/multi-user, backend FastAPI/SQLite/Docker.
- OAuth penuh untuk MCP remote; selain figma (opsional, tak di v1).
- Menambah MCP server selain `pdfcraft` + `wordcraft`.
- Cloud sync.

## 4. Anti-Goals (gagal walau jalan)

- Kata terlihat `AI`, `chat`, `bot`, `LLM`, `assistant` muncul di DOM/title/URL yang bisa dibaca mata.
- Menambah dependency build (webpack/vite/bundler).
- API key hardcoded di file ter-commit.
- Mengganggu/menutup jendela Brave aktif pengguna (semua test headless + isolated).

## 5. Constraints

- OS: **Windows 11 + WSL Debian**. Node/npm harus dari WSL (`command -v node` → `/home/frank/.nvm/...`).
- Serve: `npx serve . -l 3000`. Bridge: `node tools/mcp-bridge.mjs --port 3001`.
- 9Router: `http://127.0.0.1:20128/v1`, header `Authorization: Bearer <key>`.
- MCP stdio exe: `/mnt/c/Program Files/ArtCraft/PdfCraft/pdfcraft-cli.exe`,
  `/mnt/c/Program Files/ArtCraft/WordCraft/wordcraft-cli.exe`. pdfcraft root `C:\Users\YourName`.
- Repo di `/mnt/d/...` → I/O Git lebih lambat; jaga ukuran task.
- **Tidak** `git commit`/`git push` otomatis.
- Test browser: Playwright MCP (Brave `--headless --isolated`) + Brave DevTools.

## 6. Approaches (yang dipertimbangkan)

| Topik | Opsi dipilih | Opsi ditolak | Alasan |
|---|---|---|---|
| A. Bentuk repo | 3-file + `vendor/` + modul JS ESM per-fitur | single-file `index.html` | single-file 2000+ baris, worker paralel tak bisa pisah kepemilikan |
| B. Render | vendored `marked` + `highlight.js` | parser buatan sendiri | kode lebih sedikit, bug lebih sedikit |
| C. Stealth | judul netral + panic key → halaman tutorial palsu statik + `replaceState` | layar kosong | halaman palsu paling tidak mencurigakan |
| D. Split | 3 worker paralel + worktree terisolasi | 1 worker serial | 3 workstream independen (View1 / View2 / MCP) |
| E. Test | `npx serve` + Playwright MCP + Brave DevTools | manual | otomatis + bukti |
| F. Web fetch | via 9Router `/v1/web/fetch` + `/v1/web/search` | `fetch` langsung browser | browser tak bisa curl URL sembarang (CORS); 9Router server-side |
| G. MCP | bridge Node (stdio → HTTP + CORS) **sekarang** | browser-direct ke MCP (M1) | pdfcraft/wordcraft = stdio `.exe`, browser tak bisa spawn |

## 7. Keputusan "How" (mengikat builder)

### 7.1 Struktur repo & kepemilikan file

```
open-webui-diawur/
├── index.html                     # shell statik (planner) — kontainer View1/View2/modal
├── styles/
│   ├── tokens.css                 # :root + [data-theme="dark"] (planner, kontrak terkunci)
│   ├── home.css                   # W1 — top nav, sub-nav, hero, search pill, settings modal
│   ├── tutorial.css               # W2 — sidebar, artikel, Example cards, follow-up bar
│   └── tools.css                  # W3 — panel Tools di settings
├── js/
│   ├── bus.js                     # event bus (planner, kontrak)
│   ├── app.js                     # bootstrap + router View1↔View2 (planner)
│   ├── store.js                   # schema localStorage + CRUD sesi (W1)
│   ├── api.js                     # 9Router: /models, web/fetch, web/search (W1)
│   ├── settings.js                # modal Settings + model discovery (W1)
│   ├── home.js                    # render View1 (W1)
│   ├── chat.js                    # chat completions SSE + abort (W2)
│   ├── markdown.js                # marked + highlight + wrapper "Example" (W2)
│   ├── tutorial.js                # render View2 (sidebar sesi + artikel) (W2)
│   ├── stealth.js                 # judul netral + panic key + halaman palsu (W2)
│   └── mcp.js                     # klien bridge + tool-loop (W3)
├── vendor/                        # marked.esm.js, highlight.esm.js, highlight-*.css, dompurify.min.js (planner)
├── package.json                   # {"type":"module"} — nol dependency, untuk node --test ESM (planner)
├── assets/w3-logo.svg             # emblem W3 hijau (W1)
├── config.json                    # {baseUrl, model, systemPrompt} — TANPA key (planner)
├── mcp.json                       # {servers:{pdfcraft,wordcraft}} (W3)
├── tools/mcp-bridge.mjs           # bridge stdio→HTTP+CORS, tanpa dependency (W3)
└── docs/ .ai/                     # planner
```

ESM (`<script type="module">`) supaya tiap worker punya file sendiri → nol tabrakan edit.

### 7.2 Kontrak CSS tokens (dikunci planner di `tokens.css`)

```
--w3-green:#04AA6D; --w3-green-hover:#059862;
--w3-dark-charcoal:#282A35; --w3-canvas:#1D2A35; --w3-surface:#15202B;
--w3-mint:#D9EEE1; --w3-mint-dark:#193D3D;
--w3-card:#E7E9EB; --w3-card-dark:#38444D;
--w3-code-bg:#FFFFFF; --w3-code-bg-dark:#15202B;
--w3-text:#000000; --w3-text-dark:#DDDDDD;
--w3-maxw:1000px; --w3-sidebar-w:240px;
font-stack: "Segoe UI",Arial,sans-serif; mono: Consolas,Menlo,"Courier New",monospace;
```
`html[data-theme="dark"]` menimpa. Tidak ada warna hardcoded di `home.css`/`tutorial.css`/`tools.css`.

### 7.3 Kontrak event bus (`bus.js`)

```js
export const bus = new EventTarget();
// nama event (CustomEvent):
//   'views:show'    detail:{view:'home'|'tutorial'}
//   'session:new'   detail:{session}
//   'session:open'  detail:{id}
//   'session:changed'
//   'settings:changed' detail:{settings}
//   'theme:changed' detail:{theme:'light'|'dark'}
//   'chat:stream'   detail:{sessionId, delta}
//   'chat:done'     detail:{sessionId, message}
//   'chat:error'    detail:{sessionId, error}
//   'tool:activity' detail:{sessionId, name, status}
```

### 7.4 Kontrak exports modul (mengikat)

- `store.js`: `getSettings()/setSettings(patch)`, `listSessions()`, `getSession(id)`,
  `createSession({title,categoryTab})`, `appendMessage(id,msg)`, `renameSession(id,title)`,
  `deleteSession(id)`, `getActiveId()/setActiveId(id)`, `getTheme()/setTheme(t)`.
- `api.js`: `listModels()`, `webFetch({url,format})`, `webSearch({q})`, `baseUrl`/`apiKey` dari settings.
- `chat.js`: `sendChat({sessionId, messages, tools})` → stream via `bus`; `abort(sessionId)`.
- `markdown.js`: `renderMarkdown(text)` → HTML; `wrapExamples(rootEl)` — semua `<pre><code>`
  jadi kartu "Example" + tombol Copy + "Try it Yourself »".
- `tutorial.js`: `renderTutorial(session)`, `renderSidebar()`, `focusFollowUp()`.
- `home.js`: `renderHome()`.
- `settings.js`: `openSettings()`, `refreshModels()`.
- `stealth.js`: `applyNeutralTitle(topic)`, `installPanicKey()`.
- `mcp.js`: `listServers()`, `listTools(server)`, `callTool(server,name,args)`,
  `getToolSchemas()` (untuk tool-loop), `bridgeBaseUrl` dari settings.

### 7.5 Skema `localStorage` (key `w3chat.v1`)

```json
{
  "settings": { "baseUrl":"http://127.0.0.1:20128/v1", "apiKey":"",
    "model":"", "systemPrompt":"...", "bridgeUrl":"http://127.0.0.1:3001",
    "theme":"light", "mcpEnabled":false },
  "activeSessionId": "s_...",
  "sessions": [{
    "id":"s_...", "title":"SELECT Query Optimization", "categoryTab":"SQL",
    "createdAt": 1735000000000, "updatedAt": 1735000000000,
    "messages": [ { "role":"user","content":"...","createdAt":1 },
                  { "role":"assistant","content":"...","createdAt":2,
                    "tool_calls":[{"id":"call_1","type":"function","function":{"name":"pdfcraft__doc_open","arguments":"{...}"}}] },
                  { "role":"tool","tool_call_id":"call_1","toolName":"pdfcraft__doc_open","content":"...","createdAt":3 } ]
  }]
}
```
`apiKey` hanya di localStorage, tidak pernah ke file. Migrasi/`try/catch` bila JSON korup → reset.

### 7.6 API 9Router

9Router **memerlukan kunci**: setiap request memakai header `Authorization: Bearer <key>`.
Kunci hidup **hanya di `localStorage`** (`settings.apiKey`, default `""`), diisi lewat field password
Settings. Bila `apiKey` kosong / `401` → pesan "periksa kunci di Pengaturan".

- `GET /v1/models` → isi dropdown. Gagal → pakai `config.json.model` + input manual.
- `POST /v1/chat/completions` `{model,messages,stream:true}` → parse `data:`…`[DONE]`,
  `choices[0].delta.content`. `AbortController` untuk stop.
- `POST /v1/web/fetch` `{model:"fetch-combo"|provider,url,format:"markdown"}`.
- `POST /v1/web/search` `{...}`.
- Error: `401` → pesan "periksa kunci di Pengaturan"; `429`/`5xx`/timeout → pesan gagal umum yang jelas;
  network → "gateway 127.0.0.1:20128 tidak terjangkau".
- **Fallback CORS (bila browser→9Router diblok CORS di spike Task 0):** bridge juga mem-proxy `POST/GET /v1/*`
  ke 9Router (meneruskan `Authorization`), dan `api.js` memakai `settings.bridgeUrl` sebagai base saat mode ini aktif.

### 7.7 Kontrak bridge MCP (`tools/mcp-bridge.mjs`) — dikunci

- Jalankan: `node tools/mcp-bridge.mjs --port 3001`. Baca `mcp.json`. Tanpa dependency (Node stdlib).
- **CORS**: `Access-Control-Allow-Origin: *`, `Access-Control-Allow-Headers: Content-Type`,
  `Access-Control-Allow-Methods: GET,POST,OPTIONS`; tangani `OPTIONS` preflight (204).
- Endpoint:
  - `GET /health` → `{ok:true, servers:[{name,ready}]}`
  - `GET /servers` → `[{name}]`
  - `POST /tools/list` `{server}` → `{tools:[{name,description,inputSchema}]}`
  - `POST /tools/call` `{server,name,arguments}` → `{content:[...], isError:false}`
- Transport ke server: spawn command dari `mcp.json`, **JSON-RPC newline-delimited** via stdin/stdout;
  handshake `initialize` + `notifications/initialized` sekali; proses di-cache per server; `stderr` server
  di-pipe ke log bridge (bukan stdout protokol).
- `mcp.json`:
```json
{ "servers": {
  "pdfcraft": { "command":["/mnt/c/Program Files/ArtCraft/PdfCraft/pdfcraft-cli.exe","mcp","--compact","--root","C:\\Users\\YourName"] },
  "wordcraft":{ "command":["/mnt/c/Program Files/ArtCraft/WordCraft/wordcraft-cli.exe","mcp","--automation-read-root","C:\\Users\\YourName","--automation-write-root","C:\\Users\\YourName","--headless"] }
}}
```
- **Harden bridge:** bind `127.0.0.1` (bukan `0.0.0.0`); `spawn(cmd[0],cmd.slice(1))` **tanpa** `shell:true`
  (path ber-spasi); korelasi JSON-RPC by `id` + buffer partial line lintas chunk + queue tulis stdin;
  abaikan notification (tanpa `id`); reject pending saat proses exit; timeout handshake ≥30s; cache proses/server;
  `notifications/initialized` terkirim; output besar (text PDF) diteruskan utuh (tanpa truncation);
  baca config dari env `MCP_CONFIG` atau `--config` (default `./mcp.json`) agar test bisa inject fake server.
- **Root akses** dibatasi `C:\Users\YourName` oleh server; path di luar ditolak — dokumentasikan batas ini.

### 7.8 Tool-loop

Bila `mcpEnabled`: sertakan `tools:[{type:"function",function:{name,description,parameters}}]`
(dari `mcp.getToolSchemas()`) pada request chat. Bila `finish_reason=="tool_calls"`: eksekusi tiap call
via `mcp.callTool`, append pesan `assistant(tool_calls)` + `role:"tool"` hasil, lalu request ulang.
Batas iterasi `MAX_TOOL_HOPS=5` (anti loop). Aktivitas tool di-render sebagai blok bergaya
"Try it Yourself" yang bisa dilipat. Nama tool di-prefix server (`pdfcraft__doc_open`).

**Kepemilikan & orkestrasi (keputusan planner):** **`chat.js` (W2) yang menjalankan tool-loop**,
memanggil `mcp.callTool`/`mcp.getToolSchemas` (interface W3, terkunci §7.4). Hop yang mengembalikan
`tool_calls` dijalankan **non-stream** (`stream:false`); hop final (tanpa tool_calls) **stream** seperti biasa.
Bila 9Router tak meloloskan `tools`, fallback: mode "panel Tools" manual (panggil `mcp.callTool` langsung
dari UI, hasil disuntik ke prompt).

**Web fetch/search BUKAN tool-loop (keputusan user = opsi B):** dipicu tombol di toolbar oleh pengguna
("Fetch URL" / "Cari"), memanggil `api.webFetch`/`api.webSearch` (W1), hasil disuntik sebagai pesan konteks
ke sesi aktif. Tool-loop hanya berisi tool MCP.

### 7.9 Stealth

- `document.title` = judul topik bila di View2 (mis. `SQL Tutorial`), statik `W3Schools Online Web Tutorials` di View1.
- **Panic key** `Ctrl+Shift+X` (dapat diubah): 1) `abort` semua stream aktif, 2) render halaman tutorial
  statik palsu yang meyakinkan (HTML offline), 3) `history.replaceState(null,'','/sql/')`.
- Label UI netral: "Example", "Exercise", "Lesson", "Reset", "Search" — bukan "chat/AI/bot".
- Tak ada string terlarang di DOM yang terlihat.

### 7.10 Alur

View1 (hero + search pill) → Enter → `createSession` + `session:open` → View2 → `chat.sendChat` stream
→ render sebagai section `<h2>` query + respons. Follow-up bar di dasar kolom mengirim turn berikutnya.
Top search bar tetap aktif → sesi baru. Sidebar: `+ New Tutorial / Search`, daftar sesi (aktif disorot
`#04AA6D`), hover → rename/delete.

**Derivasi `title`/`categoryTab` (keputusan planner):** `title` = teks query pertama, dirapikan,
dipotong ±60 karakter (fallback `New Tutorial`); tidak di-generate model. `categoryTab` = tab sub-nav
yang sedang aktif saat sesi dibuat (klik tab men-set konteks domain + system prompt tambahan), default `HOW TO`.

**Konkurensi stream (keputusan planner):** stream in-flight dilacak `Map<sessionId, AbortController>`.
Berpindah sesi **tidak** menghentikan stream latar; delta ditulis ke sesi pemiliknya. `abort(sessionId)`
per-sesi; panic key meng-abort semua. Tak ada delta bocor ke sesi lain (guard `sessionId`).

## 8. Pembagian Worker & Definition of Done

**Kontrak terkunci lebih dulu oleh Planner** (sebelum worker mulai): `styles/tokens.css`, `js/bus.js`,
`index.html` shell, `config.json`, potongan ini. Worker tak mengubah file itu.

- **W1 — `wY:p2`** — *View1 + Settings + model discovery + web fetch/search (tombol toolbar)*
  Own: `styles/home.css`, `js/home.js`, `js/settings.js`, `js/api.js`, `js/store.js`, `assets/w3-logo.svg`.
- **W2 — `wY:p3`** — *View2 + streaming + markdown/Example + stealth*
  Own: `styles/tutorial.css`, `js/chat.js`, `js/markdown.js`, `js/tutorial.js`, `js/stealth.js`.
- **W3 — `wY:p4`** — *MCP bridge + klien + tool-loop*
  Own: `tools/mcp-bridge.mjs`, `js/mcp.js`, `mcp.json`, `styles/tools.css`.
- **Planner** — `index.html`, `styles/tokens.css`, `js/bus.js`, `js/app.js`, `config.json`, `vendor/`, docs, `.ai/*`.

**DoD tiap worker:**
1. Tidak menambah dependency build; hanya lib di `vendor/`.
2. `npx serve . -l 3000` memuat app tanpa error konsol (Brave DevTools).
3. Flow relevan lulus di **Playwright MCP** (Brave headless isolated):
   - W1: hero search → sesi baru; theme toggle persist; model discovery dari `/v1/models`; web fetch/search.
   - W2: streaming muncul bertahap; code block jadi kartu "Example" + Copy; follow-up turn; panic key → halaman palsu + title netral.
   - W3: `node tools/mcp-bridge.mjs` hidup; `POST /tools/call` baca sebuah PDF nyata via pdfcraft; tool-loop model memanggil tool.
4. Laporan status hanya di blok worker-nya sendiri (`.ai/STATUS.md` di worktree / output sesi); tak menyentuh `.ai/IMPLEMENTATION-PLAN.md`, `docs/*`, `README.md`.

## 9. Verifikasi (Planner, setelah merge)

- Jalankan `npx serve . -l 3000` + `node tools/mcp-bridge.mjs --port 3001`.
- Playwright MCP: skenario end-to-end (home → search → stream → Example → follow-up → sidebar rename/delete → panic).
- Brave DevTools: konsol bersih, cek tak ada permintaan ke host eksternal selain ke 9Router & bridge,
  audit tak ada string terlarang, cek CORS bridge.
- Uji baca PDF nyata di bawah `C:\Users\YourName`.
- Item `[x]` di `.ai/IMPLEMENTATION-PLAN.md` hanya setelah DoD lulus di branch integrasi.

## 10. Yang diserahkan ke Builder

Teks halaman palsu panic, spasi/detail visual, teks error, nilai `MAX_TOOL_HOPS`, strategi cache tools,
titik pemicu refresh `/v1/models`, struktur ESM persis.

## 11. Risiko & Spikes

- **Spike wajib (sebelum W2/W3):** apakah 9Router meloloskan parameter `tools` (OpenAI tool-calling)
  apa adanya? Uji 1 `curl`. Bila tak diloloskan → fallback mode "panel Tools" (§7.8).
- **Spike wajib (sebelum W1):** konfirmasi `POST /v1/web/fetch` & `POST /v1/web/search` ada di 9Router ini,
  beserta nilai `model` dan bentuk responsnya. Bila tak ada → sembunyikan fitur web atau pakai fallback.
- CORS `npx serve` (origin `http://localhost:3000`) → bridge: sudah ditangani header di 7.7.
- Latensi spawn `.exe` Windows dari WSL: cache proses; tandai bila lambat.
- Format argumen `wordcraft` belum dikonfirmasi → verifikasi saat implementasi.
- Abort mid-stream harus bersih (tak ada chunk bocor ke sesi lain).
