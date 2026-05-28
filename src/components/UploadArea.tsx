import React, { useState, useEffect, useCallback } from 'react';
import ResultView from './ResultView';
import { useTranslation } from '../i18n';

// Types
interface TranscriptionResult {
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

interface TranscriptionProgress {
  status: 'uploading' | 'processing' | 'completed';
  progress: number;
  message: string;
}

interface UploadAreaProps {
  onNavigate: (page: 'home' | 'history' | 'settings') => void;
}

// Icons
const UploadIcon: React.FC = () => (
  <svg className="w-16 h-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
  </svg>
);

const FileIcon: React.FC = () => (
  <svg className="w-8 h-8 text-accent" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19V6l12-3v13M9 19c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zm12-3c0 1.105-1.343 2-3 2s-3-.895-3-2 1.343-2 3-2 3 .895 3 2zM9 10l12-3" />
  </svg>
);

const CopyIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const UploadArea: React.FC<UploadAreaProps> = ({ onNavigate }) => {
  const { t } = useTranslation();
  const [selectedFile, setSelectedFile] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string>('');
  const [selectedEngine, setSelectedEngine] = useState<string>('siliconflow');
  const [selectedLanguage, setSelectedLanguage] = useState<string>('auto');
  const [isDragging, setIsDragging] = useState(false);
  const [isTranscribing, setIsTranscribing] = useState(false);
  const [progress, setProgress] = useState<TranscriptionProgress | null>(null);
  const [result, setResult] = useState<TranscriptionResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [showResultModal, setShowResultModal] = useState(false);
  const [copied, setCopied] = useState(false);

  // Load engine and language preferences from settings on mount
  useEffect(() => {
    const loadPreferences = async (): Promise<void> => {
      try {
        const settings = await window.electronAPI.getSettings();
        setSelectedEngine(settings.engine_type || 'siliconflow');
        setSelectedLanguage(settings.language || 'auto');
      } catch (err) {
        console.error('Failed to load preferences:', err);
      }
    };
    loadPreferences();
  }, []);

  // Engine options
  const engineOptions = [
    { value: 'siliconflow', label: t('settingsEngineSiliconFlow') },
    { value: 'tingwu', label: t('settingsEngineTingwu') },
  ];

  // Language options
  const languageOptions = [
    { value: 'auto', label: t('settingsLanguageAuto') },
    { value: 'zh', label: t('settingsLanguageChinese') },
    { value: 'en', label: t('settingsLanguageEnglish') },
    { value: 'ja', label: t('settingsLanguageJapanese') },
    { value: 'ko', label: t('settingsLanguageKorean') },
    { value: 'fr', label: t('settingsLanguageFrench') },
    { value: 'de', label: t('settingsLanguageGerman') },
    { value: 'es', label: t('settingsLanguageSpanish') },
    { value: 'ru', label: t('settingsLanguageRussian') },
    { value: 'pt', label: t('settingsLanguagePortuguese') },
    { value: 'it', label: t('settingsLanguageItalian') },
  ];
  // Clean up IPC listeners on unmount
  useEffect(() => {
    const unsubscribeProgress = window.electronAPI.onTranscriptionProgress((p: TranscriptionProgress) => {
      setProgress(p);
    });
    
    const unsubscribeComplete = window.electronAPI.onTranscriptionComplete((r: TranscriptionResult) => {
      setResult(r);
      setIsTranscribing(false);
      setProgress(null);
      if (r.status === 'completed') {
        setShowResultModal(true);
      }
    });
    
    const unsubscribeError = window.electronAPI.onTranscriptionError((e: string) => {
      setError(e);
      setIsTranscribing(false);
      setProgress(null);
    });
    
    return () => {
      unsubscribeProgress();
      unsubscribeComplete();
      unsubscribeError();
    };
  }, []);

  // Listen for global keyboard shortcut event
  useEffect(() => {
    const handleOpenFileDialog = (): void => {
      if (!isTranscribing && !result) {
        handleSelectFile();
      }
    };
    window.addEventListener('open-file-dialog', handleOpenFileDialog);
    return () => window.removeEventListener('open-file-dialog', handleOpenFileDialog);
  }, [isTranscribing, result]);

  const isSupportedAudioFile = (filename: string): boolean => {
    const ext = filename.toLowerCase().split('.').pop();
    return ext === 'mp3' || ext === 'm4a';
  };

  const selectAudioFile = useCallback((filePath: string): void => {
    setSelectedFile(filePath);
    setFileName(filePath.split(/[/\\]/).pop() || filePath);
    setError(null);
    setResult(null);
  }, []);

  const selectNativeFile = useCallback((file: File): void => {
    if (!isSupportedAudioFile(file.name)) {
      setError(t('uploadInvalidFileType'));
      return;
    }

    const filePath = window.electronAPI.getPathForFile(file);
    if (filePath) {
      selectAudioFile(filePath);
    } else {
      setError(t('uploadFailedSelect'));
    }
  }, [selectAudioFile, t]);

  // Handle file selection via keyboard shortcut fallback
  const handleSelectFile = useCallback(async (): Promise<void> => {
    try {
      const filePath = await window.electronAPI.selectFile();
      if (filePath) {
        selectAudioFile(filePath);
      }
    } catch (err) {
      setError(t('uploadFailedSelect'));
    }
  }, [selectAudioFile, t]);

  const handleNativeFileChange = useCallback((e: React.ChangeEvent<HTMLInputElement>): void => {
    const file = e.target.files?.[0];
    if (file) {
      selectNativeFile(file);
    }
    e.target.value = '';
    setIsDragging(false);
  }, [selectNativeFile]);

  const handleNativeDragEnter = useCallback((e: React.DragEvent<HTMLInputElement>): void => {
    e.dataTransfer.dropEffect = 'copy';
    setIsDragging(true);
  }, []);

  const handleNativeDragOver = useCallback((e: React.DragEvent<HTMLInputElement>): void => {
    e.dataTransfer.dropEffect = 'copy';
    setIsDragging(true);
  }, []);

  const handleNativeDragLeave = useCallback((): void => {
    setIsDragging(false);
  }, []);

  useEffect(() => {
    const preventFileNavigation = (event: DragEvent): void => {
      const target = event.target;
      if (target instanceof HTMLInputElement && target.type === 'file') return;

      event.preventDefault();
    };

    window.addEventListener('dragover', preventFileNavigation);
    window.addEventListener('drop', preventFileNavigation);

    return () => {
      window.removeEventListener('dragover', preventFileNavigation);
      window.removeEventListener('drop', preventFileNavigation);
    };
  }, []);

  // Start transcription
  const handleTranscribe = async (): Promise<void> => {
    if (!selectedFile) return;
    
    setIsTranscribing(true);
    setError(null);
    setResult(null);
    setProgress({ status: 'uploading', progress: 0, message: t('uploadStarting') });
    
    try {
      await window.electronAPI.startTranscription(selectedFile, {
        language: selectedLanguage,
        engine: selectedEngine,
      });
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Transcription failed';
      setError(errorMessage);
      setIsTranscribing(false);
      setProgress(null);
    }
  };

  // Copy text to clipboard
  const handleCopy = async (): Promise<void> => {
    if (result?.text) {
      try {
        await navigator.clipboard.writeText(result.text);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy:', err);
      }
    }
  };

  // Reset state - keep engine and language preferences
  const handleReset = (): void => {
    setSelectedFile(null);
    setFileName('');
    setResult(null);
    setError(null);
    setProgress(null);
    setShowResultModal(false);
  };

  // Get progress message based on status
  const getProgressMessage = (status: string): string => {
    if (progress?.message) return progress.message;

    switch (status) {
      case 'uploading':
        return t('progressUploading');
      case 'processing':
        return t('progressProcessing');
      case 'completed':
        return t('progressCompleted');
      default:
        return '';
    }
  };

  return (
    <div className="relative p-8 h-full overflow-auto scrollbar-thin">
      {isDragging && (
        <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/60 backdrop-blur-sm pointer-events-none">
          <div className="rounded-2xl border-2 border-dashed border-accent bg-dark-surface/95 px-12 py-10 text-center shadow-2xl shadow-accent/20">
            <UploadIcon />
            <p className="mt-4 text-xl font-semibold text-gray-100">{t('uploadDropText')}</p>
            <p className="mt-2 text-sm text-gray-400">{t('uploadSupportedFormats')}</p>
          </div>
        </div>
      )}
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-100">{t('uploadTitle')}</h2>
          <p className="text-gray-400 mt-2">{t('uploadDescription')}</p>
        </div>
        
        {/* Upload Zone */}
        <label className={`drop-zone relative block ${isDragging ? 'active' : ''}`}>
          <input
            type="file"
            accept=".mp3,.m4a,audio/mpeg,audio/mp4"
            className="absolute inset-0 h-full w-full cursor-pointer opacity-0"
            onChange={handleNativeFileChange}
            onDragEnter={handleNativeDragEnter}
            onDragOver={handleNativeDragOver}
            onDragLeave={handleNativeDragLeave}
            onDrop={() => setIsDragging(false)}
          />
          {!selectedFile ? (
            <div className="pointer-events-none flex flex-col items-center">
              <UploadIcon />
              <p className="mt-4 text-lg text-gray-300">{t('uploadDropText')}</p>
              <p className="mt-2 text-sm text-gray-500">{t('uploadSupportedFormats')}</p>
            </div>
          ) : (
            <div className="pointer-events-none flex flex-col items-center">
              <FileIcon />
              <p className="mt-4 text-lg text-gray-100 font-medium">{fileName}</p>
              <p className="mt-2 text-sm text-gray-500">{t('uploadClickToChange')}</p>
            </div>
          )}
        </label>
        
        {/* Transcription Options */}
        <div className="mt-6 card">
          <h3 className="text-sm font-semibold text-gray-300 mb-3">{t('uploadTranscriptionOptions')}</h3>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1">{t('uploadEngine')}</label>
              <select
                value={selectedEngine}
                onChange={(e) => setSelectedEngine(e.target.value)}
                className="input-field text-sm py-1.5"
              >
                {engineOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs text-gray-500 mb-1">{t('uploadLanguage')}</label>
              <select
                value={selectedLanguage}
                onChange={(e) => setSelectedLanguage(e.target.value)}
                className="input-field text-sm py-1.5"
              >
                {languageOptions.map(opt => (
                  <option key={opt.value} value={opt.value}>{opt.label}</option>
                ))}
              </select>
            </div>
          </div>
        </div>
        
        {/* Error Message */}
        {error && (
          <div className="mt-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}
        
        {/* Progress */}
        {isTranscribing && progress && (
          <div className="mt-6 card">
            <div className="flex items-center justify-between mb-3">
              <span className="text-gray-300">{getProgressMessage(progress.status)}</span>
              <span className="text-accent font-medium">{progress.progress}%</span>
            </div>
            <div className="progress-bar">
              <div 
                className="progress-bar-fill" 
                style={{ width: `${progress.progress}%` }}
              />
            </div>
          </div>
        )}
        
        {/* Result Preview */}
        {result && result.status === 'completed' && !showResultModal && (
          <div className="mt-6 card">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-gray-100">{t('resultTitle')}</h3>
              <div className="flex gap-2">
                <button
                  onClick={handleCopy}
                  className="btn-secondary flex items-center gap-2"
                >
                  <CopyIcon />
                  {copied ? t('resultCopied') : t('resultCopy')}
                </button>
                <button
                  onClick={() => setShowResultModal(true)}
                  className="btn-primary"
                >
                  {t('resultViewFull')}
                </button>
              </div>
            </div>
            <div className="bg-dark-bg rounded-lg p-4 max-h-32 overflow-auto scrollbar-thin">
              <p className="text-gray-300 whitespace-pre-wrap">
                {result.text.length > 200 ? result.text.slice(0, 200) + '...' : result.text}
              </p>
            </div>
            <div className="mt-4 flex justify-between">
              <button onClick={handleReset} className="btn-secondary">
                {t('resultNewTranscription')}
              </button>
              <button onClick={() => onNavigate('history')} className="btn-secondary">
                {t('resultViewHistory')}
              </button>
            </div>
          </div>
        )}
        
        {/* Transcribe Button */}
        {selectedFile && !isTranscribing && !result && (
          <div className="mt-6 flex justify-center">
            <button
              onClick={handleTranscribe}
              className="btn-primary px-8 py-3 text-lg"
            >
              {t('uploadStartButton')}
            </button>
          </div>
        )}
        
        {/* Result Modal */}
        {showResultModal && result && (
          <ResultView
            result={result}
            onClose={() => setShowResultModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default UploadArea;