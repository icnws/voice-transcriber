import Database from 'better-sqlite3';
import { app } from 'electron';
import path from 'path';
import fs from 'fs';

// Types for database entities
export interface Transcription {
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

// Database instance
let db: Database.Database | null = null;

/**
 * Initialize the database and create tables if they don't exist
 */
export function initDatabase(): Database.Database {
  const userDataPath = app.getPath('userData');
  const dbPath = path.join(userDataPath, 'voice-transcriber.db');
  
  // Ensure the directory exists
  if (!fs.existsSync(userDataPath)) {
    fs.mkdirSync(userDataPath, { recursive: true });
  }
  
  db = new Database(dbPath);
  
  // Create transcriptions table
  db.exec(`
    CREATE TABLE IF NOT EXISTS transcriptions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      filename TEXT NOT NULL,
      filepath TEXT NOT NULL,
      text TEXT NOT NULL,
      model TEXT NOT NULL,
      language TEXT,
      duration REAL,
      status TEXT NOT NULL DEFAULT 'completed',
      error TEXT,
      segments TEXT,
      created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    )
  `);

  // Migration: add segments column if it doesn't exist (for existing databases)
  try {
    db.exec('ALTER TABLE transcriptions ADD COLUMN segments TEXT');
  } catch {
    // Column already exists, ignore error
  }
  
  // Create settings table
  db.exec(`
    CREATE TABLE IF NOT EXISTS settings (
      key TEXT PRIMARY KEY,
      value TEXT NOT NULL
    )
  `);
  
  // Initialize default settings if they don't exist
  const defaultSettings: Record<string, string> = {
    api_base_url: 'https://api.siliconflow.cn/v1',
    api_key: '',
    model: 'FunAudioLLM/SenseVoiceSmall',
    language: 'auto',
    engine_type: 'siliconflow',
    access_key_id: '',
    access_key_secret: '',
    app_key: '',
    oss_bucket: '',
    oss_region: 'cn-beijing',
    diarization_enabled: 'true',
    diarization_speaker_count: '0',
    ui_language: 'en',
  };
  
  for (const [key, value] of Object.entries(defaultSettings)) {
    const stmt = db.prepare('INSERT OR IGNORE INTO settings (key, value) VALUES (?, ?)');
    stmt.run(key, value);
  }
  
  return db;
}

/**
 * Get the database instance
 */
export function getDatabase(): Database.Database {
  if (!db) {
    return initDatabase();
  }
  return db;
}

/**
 * Close the database connection
 */
export function closeDatabase(): void {
  if (db) {
    db.close();
    db = null;
  }
}

// Settings operations
export function getSetting(key: string): string | null {
  const database = getDatabase();
  const stmt = database.prepare('SELECT value FROM settings WHERE key = ?');
  const row = stmt.get(key) as { value: string } | undefined;
  return row ? row.value : null;
}

export function setSetting(key: string, value: string): void {
  const database = getDatabase();
  const stmt = database.prepare('INSERT OR REPLACE INTO settings (key, value) VALUES (?, ?)');
  stmt.run(key, value);
}

export function getAllSettings(): Settings {
  return {
    api_base_url: getSetting('api_base_url') || 'https://api.siliconflow.cn/v1',
    api_key: getSetting('api_key') || '',
    model: getSetting('model') || 'FunAudioLLM/SenseVoiceSmall',
    language: getSetting('language') || 'auto',
    engine_type: getSetting('engine_type') || 'siliconflow',
    access_key_id: getSetting('access_key_id') || '',
    access_key_secret: getSetting('access_key_secret') || '',
    app_key: getSetting('app_key') || '',
    oss_bucket: getSetting('oss_bucket') || '',
    oss_region: getSetting('oss_region') || 'cn-beijing',
    diarization_enabled: getSetting('diarization_enabled') || 'true',
    diarization_speaker_count: getSetting('diarization_speaker_count') || '0',
    ui_language: getSetting('ui_language') || 'en',
  };
}

export function saveAllSettings(settings: Partial<Settings>): void {
  for (const [key, value] of Object.entries(settings)) {
    if (value !== undefined) {
      setSetting(key, value);
    }
  }
}

// Transcription operations
export interface CreateTranscriptionParams {
  filename: string;
  filepath: string;
  text: string;
  model: string;
  language?: string | null;
  duration?: number | null;
  status: 'completed' | 'failed';
  error?: string | null;
  segments?: string | null;
}

export function createTranscription(params: CreateTranscriptionParams): Transcription {
  const database = getDatabase();
  const stmt = database.prepare(`
    INSERT INTO transcriptions (filename, filepath, text, model, language, duration, status, error, segments)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);
  const result = stmt.run(
    params.filename,
    params.filepath,
    params.text,
    params.model,
    params.language || null,
    params.duration ?? null,
    params.status,
    params.error || null,
    params.segments || null
  );
  
  return getTranscription(result.lastInsertRowid as number)!;
}

export function getTranscription(id: number): Transcription | null {
  const database = getDatabase();
  const stmt = database.prepare('SELECT * FROM transcriptions WHERE id = ?');
  const row = stmt.get(id) as Transcription | undefined;
  return row ?? null;
}

export function getAllTranscriptions(): Transcription[] {
  const database = getDatabase();
  const stmt = database.prepare('SELECT * FROM transcriptions ORDER BY created_at DESC');
  return stmt.all() as Transcription[];
}

export function searchTranscriptions(query: string): Transcription[] {
  const database = getDatabase();
  const stmt = database.prepare(`
    SELECT * FROM transcriptions 
    WHERE filename LIKE ? OR text LIKE ? 
    ORDER BY created_at DESC
  `);
  const searchPattern = `%${query}%`;
  return stmt.all(searchPattern, searchPattern) as Transcription[];
}

export function deleteTranscription(id: number): boolean {
  const database = getDatabase();
  const stmt = database.prepare('DELETE FROM transcriptions WHERE id = ?');
  const result = stmt.run(id);
  return result.changes > 0;
}