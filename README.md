# Voice Transcriber / 韦恩语音转录

> Desktop voice-to-text transcription app powered by AI. / 桌面端 AI 语音转文字应用。

[English](#english) · [中文](#中文)

---

## English

### Features

- **Dual transcription engines** — SiliconFlow (fast, simple) and Alibaba Tingwu (speaker diarization, timestamps)
- **Drag & drop** — Drop `.mp3` or `.m4a` files or click to browse
- **Transcription history** — Search, view, copy, and delete past transcriptions (SQLite-backed)
- **Settings persistence** — API keys, models, and preferences saved locally
- **i18n** — English and Chinese UI, switchable from the sidebar
- **Dark theme** — Clean, modern dark interface

### Quick Start

```bash
# Install dependencies
npm install

# Start development mode (opens DevTools)
npm run dev

# Build for production
npm run build

# Run the built app
npm run start

# Create Windows installer (NSIS)
npm run dist
```

### Configuration

#### SiliconFlow (Default)

1. Open **Settings** → **SiliconFlow** tab
2. Enter your **API Base URL** (default: `https://api.siliconflow.cn/v1`)
3. Enter your **API Key**
4. Optionally change the **Model** (default: `FunAudioLLM/SenseVoiceSmall`)

#### Alibaba Tingwu (通义听悟)

1. Open **Settings** → **通义听悟** tab
2. Enter **AccessKey ID**, **AccessKey Secret**, and **AppKey**
3. Enter your **OSS Bucket** name and **Region** (default: `cn-beijing`)
4. Toggle **Speaker Diarization** and set speaker count

### Keyboard Shortcuts

| Shortcut | Action |
|---|---|
| `Ctrl/Cmd + O` | Open file dialog |
| `Esc` | Close result modal |

### Architecture

| Layer | Path | Description |
|---|---|---|
| Main process | `electron/main.ts` | IPC handlers, transcription engines, OSS upload |
| Preload | `electron/preload.ts` | `contextBridge` exposing `window.electronAPI` |
| Database | `electron/db.ts` | `better-sqlite3` — settings + transcriptions |
| Renderer | `src/` | React 18 + TypeScript, Vite build |

### Tech Stack

Electron 33 · React 18 · TypeScript · Vite 6 · Tailwind CSS · better-sqlite3

---

## 中文

### 功能特性

- **双引擎支持** — SiliconFlow（快速简洁）和 通义听悟（说话人分离、时间戳）
- **拖拽上传** — 拖入 `.mp3` 或 `.m4a` 文件，或点击选择
- **转录历史** — 搜索、查看、复制、删除历史记录（SQLite 持久化）
- **设置持久化** — API 密钥、模型和偏好本地保存
- **双语界面** — 中英文切换，侧边栏一键切换
- **深色主题** — 简洁现代的深色界面

### 快速开始

```bash
# 安装依赖
npm install

# 开发模式（自动打开 DevTools）
npm run dev

# 生产构建
npm run build

# 运行构建后的应用
npm run start

# 打包 Windows 安装包（NSIS）
npm run dist
```

### 配置说明

#### SiliconFlow（默认）

1. 打开 **设置** → **SiliconFlow** 标签页
2. 填写 **API 基础地址**（默认：`https://api.siliconflow.cn/v1`）
3. 填写 **API 密钥**
4. 可选修改 **模型**（默认：`FunAudioLLM/SenseVoiceSmall`）

#### 通义听悟

1. 打开 **设置** → **通义听悟** 标签页
2. 填写 **AccessKey ID**、**AccessKey Secret** 和 **AppKey**
3. 填写 **OSS 存储桶** 名称和 **区域**（默认：`cn-beijing`）
4. 开启 **说话人分离** 并设置说话人数量

### 快捷键

| 快捷键 | 操作 |
|---|---|
| `Ctrl/Cmd + O` | 打开文件选择对话框 |
| `Esc` | 关闭结果弹窗 |

### 架构说明

| 层级 | 路径 | 说明 |
|---|---|---|
| 主进程 | `electron/main.ts` | IPC 处理、转录引擎、OSS 上传 |
| 预加载 | `electron/preload.ts` | `contextBridge` 暴露 `window.electronAPI` |
| 数据库 | `electron/db.ts` | `better-sqlite3` — 设置 + 转录记录 |
| 渲染进程 | `src/` | React 18 + TypeScript，Vite 构建 |

### 技术栈

Electron 33 · React 18 · TypeScript · Vite 6 · Tailwind CSS · better-sqlite3
