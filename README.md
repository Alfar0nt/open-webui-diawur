# open-webui-diawur

## Prerequisites

- **Node.js 18+** (run inside WSL/Linux, not a Windows `/mnt/c` shim — verify with `command -v node`).
- **git**.
- A running **9Router** instance (default `http://127.0.0.1:20128`) that provides an OpenAI-compatible API.
- Optional: **pdfcraft** / **wordcraft** CLIs for local PDF/DOCX reading (used via the MCP bridge).

No build step, no `npm install` — the app is a static site served as-is.

---

## 1. Install with an AI agent

Paste this into your AI agent (Claude Code, Cursor, OpenCode, etc.):

```
Clone and set up this project on my machine.

BEFORE you start, ask me ONE question and wait for my answer:
"Do you want local PDF/DOCX reading via the MCP bridge (pdfcraft/wordcraft)?
 - If YES: I will also start the bridge and you must set your file folder in mcp.json.
 - If NO:  skip the bridge entirely."

Then:
1. Detect my platform first and adjust paths accordingly:
   - Run `uname -a`; also check if `grep -qi microsoft /proc/version` reports WSL.
   - If running inside WSL (Linux): executable paths in mcp.json use `/mnt/c/Program Files/...`.
   - If native Windows (PowerShell/CMD): executable paths use `C:\Program Files\...`.
   - File roots stay Windows-style (`C:\Users\...`) in both cases, since the MCP servers are Windows CLIs.
   - Tell me which platform you detected before continuing.
2. git clone https://github.com/Alfar0nt/open-webui-diawur.git
3. cd open-webui-diawur
4. Confirm `command -v node` resolves to a Linux/WSL node (v18+). Stop and tell me if it does not.
5. There is nothing to build or install — it is a static site. Do NOT run npm install.
6. Start the local server:  npx --yes serve -s . -l 3000
7. Report the local URL (http://localhost:3000) when it is up.
8. Only if I answered YES to the MCP question:
   - open mcp.json and set the executable paths for my platform (see step 1),
   - replace `C:\Users\YourName` in the read-root args with the folder I want readable,
   - then start the bridge:  node tools/mcp-bridge.mjs --port 3001
   - tell me to enable "Aktifkan MCP lokal" in the app Settings.
9. Do NOT commit or push anything.
```

---

## 2. Manual install

```bash
git clone https://github.com/Alfar0nt/open-webui-diawur.git
cd open-webui-diawur
```

---

## 3. Run locally

```bash
npx --yes serve -s . -l 3000
```

Open **http://localhost:3000**.

`-s` (single-page mode) keeps reload working while panic mode shows `/sql/` in the address bar.

Optional MCP bridge (needed only for the pdfcraft/wordcraft tools):

```bash
node tools/mcp-bridge.mjs --port 3001
```

---

## 4. Configuration

Open the app, then click the **⋮** button in the top-right bar → **Pengaturan** (Settings).

| Field | Value | Notes |
|-------|-------|-------|
| **Base URL** | `http://127.0.0.1:20128/v1` | 9Router OpenAI-compatible endpoint. Change if your 9Router runs elsewhere/host port. |
| **API Key (9Router)** | your key | Created in the 9Router dashboard (see below). |
| **Model / Combo** | e.g. `worker-1` | Type it, or click **Refresh Models** to load the list from `/v1/models`. |
| **System Prompt** | free text | Prepended to every request. |
| **Bridge URL** | `http://127.0.0.1:3001` | Only used when the MCP toggle is on. |
| **Aktifkan MCP lokal** | checkbox | Enables the pdfcraft/wordcraft tools. |
| **Tema** | Light / Dark | |

Settings are stored in the browser only (`localStorage`, key `w3chat.v1`). The API key is **never** written to any repo file.

### Where to find the Base URL and API Key (9Router dashboard)

1. Open the 9Router dashboard at **http://127.0.0.1:20128/** (it redirects to `/login`).
2. Log in. It is the *"9Router — AI Infrastructure Management"* dashboard.
3. **API Key** — create/copy one in the dashboard's **API Keys** section (the endpoint is `/api/keys`).
4. **Base URL** — the OpenAI-compatible base is the dashboard host + `/v1`, i.e. `http://127.0.0.1:20128/v1`.

### Defaults (`config.json`)

The defaults shown in Settings come from `config.json` at the repo root:

```json
{
  "baseUrl": "http://127.0.0.1:20128/v1",
  "model": "worker-1",
  "systemPrompt": "...",
  "bridgeUrl": "http://127.0.0.1:3001"
}
```

Edit this file to change the shipped defaults. (A value saved in Settings overrides it for that browser.)

---

## 5. Customize

- **Default model / system prompt / base URL** → edit `config.json`.
- **MCP servers and file roots** → edit `mcp.json`. Each server is a `command` array; adjust the executable path and the read root (default `C:\Users\YourName`). Restart the bridge after editing.

  ```json
  { "servers": { "pdfcraft": { "command": [".../pdfcraft-cli.exe", "mcp", "--compact", "--root", "C:\\Users\\YourName"] } } }
  ```

  **Path style depends on where you run it** (the MCP servers are Windows `.exe` CLIs, so their *arguments* always use Windows paths):
  - **Inside WSL** — executable paths are `/mnt/...`, e.g. `"/mnt/c/Program Files/ArtCraft/PdfCraft/pdfcraft-cli.exe"`. This is what the committed `mcp.json` uses.
  - **Native Windows** (PowerShell/CMD) — executable paths are drive-letter, e.g. `"C:\\Program Files\\ArtCraft\\PdfCraft\\pdfcraft-cli.exe"`.
  - Detect: `grep -qi microsoft /proc/version && echo WSL || echo not-WSL`. On native Windows that file does not exist.
  - You usually do **not** need to edit anything: the bridge rewrites `/mnt/c/...` to `C:\...` automatically when it runs on native Windows, so the committed `mcp.json` works in both places. `C:\Users\YourName` is replaced with your real home (`%USERPROFILE%`) on Windows.
  - File roots stay Windows-style (`C:\Users\...`) in both cases. Set an explicit folder if you do not want your whole home readable.

- **Ports** → app: `npx --yes serve -s . -l <port>`; bridge: `node tools/mcp-bridge.mjs --port <port>` (then set the matching **Bridge URL** in Settings).
- **Panic / hide** → press **`Ctrl+Shift+X`** to replace the page with a static tutorial view. The chapter list still works (same 20 SQL lessons, read-only). Press the same keys again to return.
- **Theme** → toggle in the top bar, or via Settings.

### Reading local files through MCP

The pdfcraft/wordcraft servers only read files **under their configured root** (default `C:\Users\YourName`). Put the PDF/DOCX anywhere under that folder, enable MCP, and reference it by its **Windows path**, e.g.:

> Read `C:\Users\YourName\Documents\report.pdf` and summarize it.

---

## 6. Tests

```bash
node --test tests/*.test.mjs
```

---

## 7. Troubleshooting

- **Local port unreachable from Windows browser** — use the WSL IP instead: run `hostname -I` in WSL, then open `http://<WSL-IP>:3000`.
- **`/v1/models` times out** — 9Router can be slow on cold start; retry, or type the model name manually.
- **MCP bridge shows `ready:false`** — normal; servers spawn lazily on the first tool call.
- **Node resolves to a Windows shim** — open a WSL shell so `command -v node` points at a Linux `node`.
- **Reload at `/sql/` gives 404** — you started `serve` without `-s`; use `npx --yes serve -s . -l 3000` (single-page mode is required after panic mode changes the URL).
