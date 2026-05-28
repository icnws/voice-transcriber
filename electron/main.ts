import { app, BrowserWindow, ipcMain, dialog } from 'electron';
import path from 'path';
import fs from 'fs';
import crypto from 'crypto';
import https from 'https';
import http from 'http';
import { URL } from 'url';
import {
  initDatabase,
  closeDatabase,
  getAllSettings,
  saveAllSettings,
  createTranscription,
  getAllTranscriptions,
  searchTranscriptions,
  getTranscription,
  deleteTranscription,
  CreateTranscriptionParams,
  Transcription,
} from './db';

// Global reference to prevent garbage collection
let mainWindow: BrowserWindow | null = null;

// Debug logger that prints to both terminal and DevTools
function logDebug(msg: string): void {
  console.log(`[Tingwu] ${msg}`);
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.executeJavaScript(`console.log('[Tingwu] ${msg.replace(/'/g, "\\'")}')`).catch(() => {});
  }
}

// Check if running in development
const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;

/**
 * Create the main application window
 */
function createWindow(): void {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    backgroundColor: '#1a1a2e',
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: false,
    },
    title: 'Voice Transcriber',
    show: false,
  });

  // Load the app
  if (isDev) {
    const distPath = path.join(__dirname, '../../dist/index.html');
    if (fs.existsSync(distPath)) {
      mainWindow.loadFile(distPath);
    } else {
      mainWindow.loadURL('http://localhost:3000');
    }
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow?.show();
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

/**
 * Validate file extension
 */
function isValidAudioFile(filePath: string): boolean {
  const ext = path.extname(filePath).toLowerCase();
  return ext === '.mp3' || ext === '.m4a';
}

// ==================== HTTP Helpers ====================

function httpRequest(
  url: string,
  options: { method: string; headers?: Record<string, string>; body?: string | Buffer; timeout?: number }
): Promise<{ status: number; headers: Record<string, string>; body: string }> {
  return new Promise((resolve, reject) => {
    const parsedUrl = new URL(url);
    const lib = parsedUrl.protocol === 'https:' ? https : http;

    const reqOptions = {
      hostname: parsedUrl.hostname,
      port: parsedUrl.port || (parsedUrl.protocol === 'https:' ? 443 : 80),
      path: parsedUrl.pathname + parsedUrl.search, // Include query string
      method: options.method,
      headers: options.headers,
      timeout: options.timeout || 60000,
    };

    const req = lib.request(reqOptions, (res) => {
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => {
        const headers: Record<string, string> = {};
        for (const [key, value] of Object.entries(res.headers)) {
          if (typeof value === 'string') headers[key] = value;
        }
        resolve({ status: res.statusCode || 0, headers, body: Buffer.concat(chunks).toString('utf-8') });
      });
    });

    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });

    if (options.body) req.write(options.body);
    req.end();
  });
}

// ==================== OSS Upload ====================

async function uploadToOSS(
  filePath: string,
  config: { accessKeyId: string; accessKeySecret: string; bucket: string; region: string }
): Promise<string> {
  const fileBuffer = fs.readFileSync(filePath);
  const filename = `voice-transcriber/${Date.now()}_${path.basename(filePath)}`;
  const ossHost = `${config.bucket}.oss-${config.region}.aliyuncs.com`;
  const ossUrl = `https://${ossHost}/${filename}`;

  const date = new Date().toUTCString();
  const contentType = path.extname(filePath).toLowerCase() === '.m4a' ? 'audio/mp4' : 'audio/mpeg';

  const stringToSign = `PUT\n\n${contentType}\n${date}\n/${config.bucket}/${filename}`;
  const signature = crypto.createHmac('sha1', config.accessKeySecret).update(stringToSign).digest('base64');

  const response = await httpRequest(ossUrl, {
    method: 'PUT',
    body: fileBuffer,
    headers: {
      Authorization: `OSS ${config.accessKeyId}:${signature}`,
      'Content-Type': contentType,
      Date: date,
    },
  });

  if (response.status !== 200) {
    throw new Error(`OSS upload failed (${response.status}): ${response.body}`);
  }

  return ossUrl;
}

// ==================== Tingwu API (ROA V3 Signature) ====================

function sha256Hex(data: string): string {
  return crypto.createHash('sha256').update(data).digest('hex');
}

function hmacSha256Hex(key: string, data: string): string {
  return crypto.createHmac('sha256', key).update(data).digest('hex');
}

function buildROASignature(
  method: string,
  path: string,
  queryString: string,
  body: string,
  headers: Record<string, string>,
  accessKeySecret: string
): string {
  // 1. Canonical Headers (sorted by key, lowercase)
  // Must include all headers that are sent and required by the API
  const headerKeys = Object.keys(headers).filter(k => 
    ['host', 'x-acs-action', 'x-acs-date', 'x-acs-signature-nonce', 'x-acs-version', 'x-acs-accesskey-id', 'content-type'].includes(k.toLowerCase())
  ).sort();
  
  const canonicalHeaders = headerKeys
    .map(k => `${k.toLowerCase()}:${headers[k].trim()}`)
    .join('\n') + '\n';
  
  const signedHeaders = headerKeys.map(k => k.toLowerCase()).join(';');

  // 2. Hashed Request Body
  const hashedBody = body ? sha256Hex(body) : sha256Hex('');

  // 3. Canonical Request
  const canonicalRequest = [
    method,
    path,
    queryString, // Canonical Query String
    canonicalHeaders,
    signedHeaders,
    hashedBody,
  ].join('\n');

  // 4. Hashed Canonical Request
  const hashedCanonicalRequest = sha256Hex(canonicalRequest);

  // 5. String To Sign
  const stringToSign = `ACS3-HMAC-SHA256\n${hashedCanonicalRequest}`;

  // 6. Signature
  const signature = hmacSha256Hex(accessKeySecret, stringToSign);

  // 7. Authorization Header
  return `ACS3-HMAC-SHA256 Credential=${headers['x-acs-accesskey-id']}, SignedHeaders=${signedHeaders}, Signature=${signature}`;
}

async function createTingwuTask(
  fileUrl: string,
  config: {
    accessKeyId: string;
    accessKeySecret: string;
    appKey: string;
    language: string;
    diarizationEnabled: boolean;
    diarizationSpeakerCount: number;
  }
): Promise<string> {
  const now = new Date();
  const timestamp = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const nonce = crypto.randomUUID();

  // Build the request body (JSON keys must be PascalCase for ROA)
  const bodyObj = {
    AppKey: config.appKey,
    Input: {
      SourceLanguage: config.language === 'auto' ? 'cn' : config.language,
      FileUrl: fileUrl,
      TaskKey: `task_${Date.now()}`,
    },
    Parameters: {
      Transcription: {
        DiarizationEnabled: config.diarizationEnabled,
        ...(config.diarizationEnabled && {
          Diarization: { SpeakerCount: config.diarizationSpeakerCount },
        }),
      },
    },
  };
  const body = JSON.stringify(bodyObj);

  // Headers for signing
  const signHeaders: Record<string, string> = {
    'host': 'tingwu.cn-beijing.aliyuncs.com',
    'x-acs-action': 'CreateTask',
    'x-acs-version': '2023-09-30',
    'x-acs-date': timestamp,
    'x-acs-signature-nonce': nonce,
    'x-acs-accesskey-id': config.accessKeyId,
    'content-type': 'application/json',
  };

  const queryString = 'type=offline';
  const path = '/openapi/tingwu/v2/tasks';
  const url = `https://tingwu.cn-beijing.aliyuncs.com${path}?${queryString}`;

  const authHeader = buildROASignature(
    'PUT',
    path,
    queryString,
    body,
    signHeaders,
    config.accessKeySecret
  );

  logDebug(`Auth Header (first 50): ${authHeader.slice(0, 50)}...`);
  logDebug(`Request Body: ${body.slice(0, 100)}...`);

  const response = await httpRequest(url, {
    method: 'PUT',
    body,
    headers: {
      ...signHeaders,
      Authorization: authHeader,
    },
  });

  if (response.status !== 200) {
    throw new Error(`CreateTask failed (${response.status}): ${response.body}`);
  }

  const data = JSON.parse(response.body);
  if (data.Code !== '0' && data.Code !== 0) {
    throw new Error(`CreateTask error: ${data.Message || response.body}`);
  }

  return data.Data.TaskId;
}

async function getTingwuTaskInfo(
  taskId: string,
  config: { accessKeyId: string; accessKeySecret: string; appKey: string }
): Promise<{ status: string; transcriptionUrl?: string }> {
  const now = new Date();
  const timestamp = now.toISOString().replace(/\.\d{3}Z$/, 'Z');
  const nonce = crypto.randomUUID();

  const signHeaders: Record<string, string> = {
    'host': 'tingwu.cn-beijing.aliyuncs.com',
    'x-acs-action': 'GetTaskInfo',
    'x-acs-version': '2023-09-30',
    'x-acs-date': timestamp,
    'x-acs-signature-nonce': nonce,
    'x-acs-accesskey-id': config.accessKeyId,
    'content-type': 'application/json',
  };

  const path = `/openapi/tingwu/v2/tasks/${taskId}`;
  const queryString = ''; // No query params for GetTaskInfo usually, or taskId is in path
  const url = `https://tingwu.cn-beijing.aliyuncs.com${path}`;

  const authHeader = buildROASignature(
    'GET',
    path,
    queryString,
    '',
    signHeaders,
    config.accessKeySecret
  );

  const response = await httpRequest(url, {
    method: 'GET',
    headers: {
      ...signHeaders,
      Authorization: authHeader,
    },
  });

  if (response.status !== 200) {
    throw new Error(`GetTaskInfo failed (${response.status}): ${response.body}`);
  }

  const data = JSON.parse(response.body);
  if (data.Code !== '0' && data.Code !== 0) {
    throw new Error(`GetTaskInfo error: ${data.Message || response.body}`);
  }

  return { status: data.Data.TaskStatus, transcriptionUrl: data.Data.Result?.Transcription };
}

async function downloadJson(url: string): Promise<any> {
  const response = await httpRequest(url, { method: 'GET', headers: { Date: new Date().toUTCString() } });
  if (response.status !== 200) throw new Error(`Download failed (${response.status})`);
  return JSON.parse(response.body);
}

// ==================== Transcription Engines ====================

interface TranscriptionSegment {
  speaker: string;
  start: number;
  end: number;
  text: string;
}

interface TranscriptionResult {
  text: string;
  segments: TranscriptionSegment[];
  duration: number | null;
  language: string;
}

async function callSiliconFlowAPI(filePath: string, language: string): Promise<TranscriptionResult> {
  const settings = getAllSettings();

  if (!settings.api_key) {
    throw new Error('API key is not configured. Please set your API key in Settings.');
  }

  let baseUrl = settings.api_base_url?.trim().replace(/\/$/, '');
  if (!baseUrl) {
    throw new Error('API Base URL is not configured.');
  }

  const url = `${baseUrl}/audio/transcriptions`;

  const FormData = (await import('form-data')).default;
  const form = new FormData();
  
  const ext = path.extname(filePath).toLowerCase();
  const contentType = ext === '.m4a' ? 'audio/mp4' : 'audio/mpeg';
  const filename = path.basename(filePath);
  
  // Get file size to set Content-Length explicitly
  const stats = fs.statSync(filePath);
  form.append('file', fs.createReadStream(filePath), { filename, contentType, knownLength: stats.size });
  form.append('model', settings.model || 'FunAudioLLM/SenseVoiceSmall');
  form.append('response_format', 'text');

  if (language && language !== 'auto') {
    form.append('language', language);
  }

  mainWindow?.webContents.send('transcription:progress', { status: 'uploading', progress: 10, message: 'Uploading audio file...' });

  console.log(`[SiliconFlow] POST ${url}`);

  return new Promise((resolve, reject) => {
    // form.submit(url, callback) returns the request object
    const req = form.submit(url, (err: Error | null, res: http.IncomingMessage) => {
      if (err) return reject(err);
      
      const chunks: Buffer[] = [];
      res.on('data', (chunk: Buffer) => chunks.push(chunk));
      res.on('end', () => {
        const body = Buffer.concat(chunks).toString('utf-8');
        if (res.statusCode && res.statusCode >= 200 && res.statusCode < 300) {
          mainWindow?.webContents.send('transcription:progress', { status: 'completed', progress: 100, message: 'Transcription complete!' });
          resolve({ text: body, segments: [], duration: null, language });
        } else {
          reject(new Error(`API Error (${res.statusCode}): ${body}`));
        }
      });
    });
    
    // Set Authorization header on the request object returned by submit
    req.setHeader('Authorization', `Bearer ${settings.api_key}`);
  });
}

async function callTingwuAPI(filePath: string, language: string): Promise<TranscriptionResult> {
  const settings = getAllSettings();

  const accessKeyId = settings.access_key_id?.trim();
  const accessKeySecret = settings.access_key_secret?.trim();
  const appKey = settings.app_key?.trim();
  const ossBucket = settings.oss_bucket?.trim();

  // Strict validation with clear error messages
  if (!accessKeyId) {
    throw new Error('通义听悟 AccessKeyId 为空，请在设置中配置。');
  }
  if (!accessKeySecret) {
    throw new Error('通义听悟 AccessKeySecret 为空，请在设置中配置。');
  }
  if (!appKey) {
    throw new Error('通义听悟 AppKey 为空，请在设置中配置。');
  }
  if (!ossBucket) {
    throw new Error('OSS Bucket 为空，请在设置中配置。');
  }

  console.log(`[Tingwu] Using AccessKeyId: ${accessKeyId.slice(0, 6)}...`);

  const ossConfig = {
    accessKeyId,
    accessKeySecret,
    bucket: ossBucket,
    region: settings.oss_region || 'cn-beijing',
  };

  mainWindow?.webContents.send('transcription:progress', { status: 'uploading', progress: 5, message: 'Uploading to OSS...' });

  const fileUrl = await uploadToOSS(filePath, ossConfig);

  mainWindow?.webContents.send('transcription:progress', { status: 'uploading', progress: 20, message: 'Creating transcription task...' });

  const taskId = await createTingwuTask(fileUrl, {
    accessKeyId,
    accessKeySecret,
    appKey,
    language: language || 'cn',
    diarizationEnabled: settings.diarization_enabled === 'true',
    diarizationSpeakerCount: parseInt(settings.diarization_speaker_count || '0'),
  });

  mainWindow?.webContents.send('transcription:progress', {
    status: 'processing',
    progress: 30,
    message: `Task created: ${taskId.slice(0, 8)}... Waiting for completion...`,
  });

  const tingwuConfig = {
    accessKeyId: settings.access_key_id,
    accessKeySecret: settings.access_key_secret,
    appKey: settings.app_key,
  };

  let transcriptionUrl: string | undefined;
  const maxAttempts = 120;
  let attempts = 0;

  while (attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 5000));
    attempts++;

    const taskInfo = await getTingwuTaskInfo(taskId, tingwuConfig);

    if (taskInfo.status === 'COMPLETED') {
      transcriptionUrl = taskInfo.transcriptionUrl;
      break;
    } else if (taskInfo.status === 'FAILED') {
      throw new Error('Transcription task failed on server.');
    }

    mainWindow?.webContents.send('transcription:progress', {
      status: 'processing',
      progress: 30 + Math.floor((attempts / maxAttempts) * 50),
      message: `Processing... (${attempts * 5}s elapsed)`,
    });
  }

  if (!transcriptionUrl) {
    throw new Error('Transcription timed out after 10 minutes.');
  }

  mainWindow?.webContents.send('transcription:progress', { status: 'processing', progress: 85, message: 'Downloading transcription result...' });

  const result = await downloadJson(transcriptionUrl);

  const segments: TranscriptionSegment[] = [];
  let fullText = '';

  if (result.Transcription?.Paragraphs) {
    for (const paragraph of result.Transcription.Paragraphs) {
      const speakerId = paragraph.SpeakerId || 'Unknown';
      const paragraphText = paragraph.Words?.map((w: any) => w.Text).join('') || '';
      const startMs = paragraph.Words?.[0]?.Start || 0;
      const endMs = paragraph.Words?.[paragraph.Words.length - 1]?.End || 0;

      segments.push({ speaker: speakerId, start: startMs, end: endMs, text: paragraphText });
      fullText += paragraphText;
    }
  }

  const durationMs = result.Transcription?.AudioInfo?.Duration;
  const duration = typeof durationMs === 'number' ? durationMs : null;
  const detectedLanguage = result.Transcription?.AudioInfo?.Language || '';

  mainWindow?.webContents.send('transcription:progress', { status: 'completed', progress: 100, message: 'Transcription complete!' });

  return { text: fullText, segments, duration, language: detectedLanguage };
}

// ==================== Main Handler ====================

async function handleTranscriptionStart(filePath: string, options?: { language?: string, engine?: string }): Promise<Transcription> {
  if (!isValidAudioFile(filePath)) {
    throw new Error('Invalid file type. Only .mp3 and .m4a files are supported.');
  }

  if (!fs.existsSync(filePath)) {
    throw new Error('File does not exist.');
  }

  const filename = path.basename(filePath);
  const settings = getAllSettings();
  // Use engine from options (frontend selection) or fallback to settings
  const engine = options?.engine || settings.engine_type || 'siliconflow';

  // Determine model name: Tingwu is fixed to Qwen3-ASR, others use settings
  let modelName = 'Qwen3-ASR';
  if (engine !== 'tingwu') {
    modelName = settings.model || 'FunAudioLLM/SenseVoiceSmall';
  }

  // Determine language: use override if provided, else settings
  let lang = options?.language || settings.language || 'auto';

  try {
    let result: TranscriptionResult;

    if (engine === 'tingwu') {
      result = await callTingwuAPI(filePath, lang);
    } else {
      result = await callSiliconFlowAPI(filePath, lang);
    }

    const transcriptionParams: CreateTranscriptionParams = {
      filename,
      filepath: filePath,
      text: result.text,
      model: modelName,
      language: lang !== 'auto' ? lang : null,
      duration: result.duration !== null ? result.duration / 1000 : null,
      status: 'completed',
      segments: result.segments.length > 0 ? JSON.stringify(result.segments) : null,
    };

    const transcription = createTranscription(transcriptionParams);
    mainWindow?.webContents.send('transcription:complete', transcription);

    return transcription;
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';

    const failedParams: CreateTranscriptionParams = {
      filename,
      filepath: filePath,
      text: '',
      model: modelName,
      language: lang !== 'auto' ? lang : null,
      status: 'failed',
      error: errorMessage,
    };

    createTranscription(failedParams);
    mainWindow?.webContents.send('transcription:error', errorMessage);

    throw error;
  }
}

// ==================== IPC Handlers ====================

ipcMain.handle('transcription:start', async (_event, { filePath, options }: { filePath: string, options?: { language?: string, engine?: string } }): Promise<Transcription> => {
  return handleTranscriptionStart(filePath, options);
});

ipcMain.handle('settings:get', async (): Promise<ReturnType<typeof getAllSettings>> => {
  return getAllSettings();
});

ipcMain.handle('settings:save', async (_event, settings: Record<string, string>): Promise<void> => {
  saveAllSettings(settings);
});

ipcMain.handle('history:list', async (_event, searchQuery?: string): Promise<Transcription[]> => {
  if (searchQuery && searchQuery.trim()) {
    return searchTranscriptions(searchQuery.trim());
  }
  return getAllTranscriptions();
});

ipcMain.handle('history:get', async (_event, id: number): Promise<Transcription | null> => {
  return getTranscription(id);
});

ipcMain.handle('history:delete', async (_event, id: number): Promise<boolean> => {
  return deleteTranscription(id);
});

ipcMain.handle('file:select', async (): Promise<string | null> => {
  if (!mainWindow) return null;

  const result = await dialog.showOpenDialog(mainWindow, {
    title: 'Select Audio File',
    filters: [
      { name: 'Audio Files', extensions: ['mp3', 'm4a'] },
      { name: 'All Files', extensions: ['*'] },
    ],
    properties: ['openFile'],
  });

  if (result.canceled || result.filePaths.length === 0) {
    return null;
  }

  return result.filePaths[0];
});

// ==================== App Lifecycle ====================

app.whenReady().then(() => {
  initDatabase();
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  closeDatabase();
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  closeDatabase();
});
