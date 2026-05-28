// Type declarations for the Electron API exposed via contextBridge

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
      getPathForFile: (file: File) => string;
    };
  }
}

export {};