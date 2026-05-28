# AGENTS.md — Voice Transcriber

Electron + React + TypeScript desktop app for voice-to-text transcription. Supports two engines: SiliconFlow API and Alibaba Tingwu (通义听悟).

## Developer Commands

```
npm run dev     # tsc electron → vite build → launch Electron (dev mode, opens DevTools)
npm run build   # vite build + tsc -p tsconfig.node.json (production build)
npm run start   # electron . (requires prior build)
npm run dist    # electron-builder (creates installer in release/)
```

**Critical order for `dev`:** `tsc -p tsconfig.node.json` MUST run before `electron .` — it compiles `electron/*.ts` → `dist-electron/electron/main.js` which is the Electron entry point (`package.json` `"main"`).

## Architecture

```
electron/          ← Main process (Node.js)
  main.ts          ←   Electron entry, IPC handlers, transcription engines (SiliconFlow + Tingwu)
  preload.ts       ←   contextBridge exposing window.electronAPI
  db.ts            ←   better-sqlite3 layer (settings + transcriptions)
src/               ← Renderer (React 18 + TypeScript)
  main.tsx         ←   React entry, wraps App in I18nProvider
  App.tsx          ←   Sidebar nav (home/history/settings), keyboard shortcuts
  components/
    UploadArea.tsx ←   File drop/select, engine+language picker, progress, result modal
    HistoryList.tsx←   Searchable table of past transcriptions
    ResultView.tsx ←   Modal: plain text or segments view, copy/export .txt
    Settings.tsx   ←   Two-tab form (SiliconFlow / Tingwu), persisted to SQLite
  i18n/
    translations.ts←   en/zh string maps
    index.tsx      ←   I18nProvider (reads ui_language from Electron settings)
  styles/index.css ←   Tailwind + custom components (btn-primary, card, drop-zone, etc.)
  types/electron.d.ts ← window.electronAPI type declarations
```

### Two TypeScript Configs

| Config | Covers | Module | Output |
|---|---|---|---|
| `tsconfig.json` | `src/**/*.ts`, `src/**/*.tsx` | ESNext, bundler resolution | noEmit (Vite handles build) |
| `tsconfig.node.json` | `electron/**/*.ts` | CommonJS | `dist-electron/` |

Path alias `@/*` → `src/*` is configured in `tsconfig.json`.

### IPC Channels (preload.ts → main.ts)

| Channel | Direction | Purpose |
|---|---|---|
| `transcription:start` | renderer → main | Start transcription (filePath, options: {language, engine}) |
| `transcription:progress` | main → renderer | Progress events ({status, progress, message}) |
| `transcription:complete` | main → renderer | Result object |
| `transcription:error` | main → renderer | Error string |
| `settings:get` | renderer → main | Get all settings |
| `settings:save` | renderer → main | Save settings (key-value pairs) |
| `history:list` | renderer → main | Get all or search transcriptions |
| `history:get` | renderer → main | Get single transcription by ID |
| `history:delete` | renderer → main | Delete transcription by ID |
| `file:select` | renderer → main | Open native file dialog (.mp3, .m4a) |

### Database (better-sqlite3)

DB file: `{app.getPath('userData')}/voice-transcriber.db`

- **settings** table: key-value store (all values are strings). Default engine: `siliconflow`, default model: `FunAudioLLM/SenseVoiceSmall`.
- **transcriptions** table: id, filename, filepath, text, model, language, duration, status, error, segments (JSON string), created_at.

### Transcription Engines

**SiliconFlow** (default): Direct file upload via `form-data` to `{api_base_url}/audio/transcriptions`. Bearer auth. Returns plain text only (no segments).

**Tingwu** (通义听悟): Multi-step flow:
1. Upload audio to Alibaba OSS (HMAC-SHA1 signed PUT)
2. Create Tingwu task (ROA V3 HMAC-SHA256 signature, `PUT /openapi/tingwu/v2/tasks?type=offline`)
3. Poll `GET /openapi/tingwu/v2/tasks/{taskId}` every 5s (max 120 attempts = 10 min timeout)
4. Download result JSON from presigned URL
5. Parse paragraphs → segments with speaker IDs and timestamps

### Audio Format Constraint

Only `.mp3` and `.m4a` files are accepted (validated in both `main.ts` `isValidAudioFile()` and `UploadArea.tsx` drag handler).

### Keyboard Shortcuts

- `Ctrl/Cmd+O` — Open file dialog (when on home page)
- `Esc` — Close modal

### UI Theme

Dark theme via Tailwind. Custom colors in `tailwind.config.js`:
- `dark-bg`: `#0f0f0f`, `dark-surface`: `#1a1a1a`, `dark-border`: `#2a2a2a`
- `accent`: `#14b8a6` (teal), `accent-hover`: `#0d9488`

Component classes defined in `src/styles/index.css`: `btn-primary`, `btn-secondary`, `input-field`, `card`, `drop-zone`, `progress-bar`, `sidebar-item`, `lang-switcher`, `modal-overlay`, `modal-content`, `modal-body`, `table-header`, `table-cell`.

### i18n

Two languages: `en` and `zh`. Language stored in both localStorage (`voice-transcriber-language`) and Electron settings (`ui_language`). Electron settings takes priority on load. Translation function supports parameter interpolation: `t('modalSegmentsInfo', { count: 5, speakers: 2 })`.
