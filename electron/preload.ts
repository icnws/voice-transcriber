import { contextBridge, ipcRenderer, webUtils } from 'electron';

// Types for IPC communication
export interface TranscriptionResult {
  id: number;
  filename: string;
  filepath: string;
  text: string;
  model: string;
  language: string | null;
  duration: number | null;
  status: 'completed' | 'failed';
  error: string | null;
  segments: string | null;
  created_at: string;
}

export interface Settings {
  api_base_url: string;
  api_key: string;
  model: string;
  language: string;
  engine_type: string;
  access_key_id: string;
  access_key_secret: string;
  app_key: string;
  oss_bucket: string;
  oss_region: string;
  diarization_enabled: string;
  diarization_speaker_count: string;
  ui_language?: string;
}

export interface TranscriptionProgress {
  status: 'uploading' | 'processing' | 'completed';
  progress: number;
  message: string;
}

// Expose protected methods to renderer process
contextBridge.exposeInMainWorld('electronAPI', {
  // Transcription operations
  startTranscription: (filePath: string, options?: { language?: string, engine?: string }): Promise<TranscriptionResult> => 
    ipcRenderer.invoke('transcription:start', { filePath, options }),
  
  onTranscriptionProgress: (callback: (progress: TranscriptionProgress) => void): () => void => {
    const handler = (_event: Electron.IpcRendererEvent, progress: TranscriptionProgress): void => callback(progress);
    ipcRenderer.on('transcription:progress', handler);
    return () => ipcRenderer.removeListener('transcription:progress', handler);
  },
  
  onTranscriptionComplete: (callback: (result: TranscriptionResult) => void): () => void => {
    const handler = (_event: Electron.IpcRendererEvent, result: TranscriptionResult): void => callback(result);
    ipcRenderer.on('transcription:complete', handler);
    return () => ipcRenderer.removeListener('transcription:complete', handler);
  },
  
  onTranscriptionError: (callback: (error: string) => void): () => void => {
    const handler = (_event: Electron.IpcRendererEvent, error: string): void => callback(error);
    ipcRenderer.on('transcription:error', handler);
    return () => ipcRenderer.removeListener('transcription:error', handler);
  },
  
  // Settings operations
  getSettings: (): Promise<Settings> => 
    ipcRenderer.invoke('settings:get'),
  
  saveSettings: (settings: Partial<Settings>): Promise<void> => 
    ipcRenderer.invoke('settings:save', settings),
  
  // History operations
  getHistoryList: (searchQuery?: string): Promise<TranscriptionResult[]> => 
    ipcRenderer.invoke('history:list', searchQuery),
  
  getHistoryItem: (id: number): Promise<TranscriptionResult | null> => 
    ipcRenderer.invoke('history:get', id),
  
  deleteHistoryItem: (id: number): Promise<boolean> => 
    ipcRenderer.invoke('history:delete', id),
  
  // File operations
  selectFile: (): Promise<string | null> =>
    ipcRenderer.invoke('file:select'),

  getPathForFile: (file: Parameters<typeof webUtils.getPathForFile>[0]): string =>
    webUtils.getPathForFile(file),
});

// Type declaration for the exposed API
declare global {
  interface Window {
    electronAPI: {
      startTranscription: (filePath: string, options?: { language?: string, engine?: string }) => Promise<TranscriptionResult>;
      onTranscriptionProgress: (callback: (progress: TranscriptionProgress) => void) => () => void;
      onTranscriptionComplete: (callback: (result: TranscriptionResult) => void) => () => void;
      onTranscriptionError: (callback: (error: string) => void) => () => void;
      getSettings: () => Promise<Settings>;
      saveSettings: (settings: Partial<Settings>) => Promise<void>;
      getHistoryList: (searchQuery?: string) => Promise<TranscriptionResult[]>;
      getHistoryItem: (id: number) => Promise<TranscriptionResult | null>;
      deleteHistoryItem: (id: number) => Promise<boolean>;
      selectFile: () => Promise<string | null>;
      getPathForFile: (file: Parameters<typeof webUtils.getPathForFile>[0]) => string;
    };
  }
}