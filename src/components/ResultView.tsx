import React, { useState } from 'react';
import { useTranslation } from '../i18n';

// Types
interface TranscriptionSegment {
  speaker: string;
  start: number;
  end: number;
  text: string;
}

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

interface ResultViewProps {
  result: TranscriptionResult;
  onClose: () => void;
}

// Icons
const CloseIcon: React.FC = () => (
  <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
  </svg>
);

const CopyIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const DownloadIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
  </svg>
);

// Speaker color mapping
const speakerColors: Record<string, string> = {
  '1': 'text-blue-400',
  '2': 'text-green-400',
  '3': 'text-yellow-400',
  '4': 'text-purple-400',
  '5': 'text-pink-400',
  'Unknown': 'text-gray-400',
};

function getSpeakerColor(speaker: string): string {
  return speakerColors[speaker] || 'text-accent';
}

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function parseSegments(rawSegments: string | null): TranscriptionSegment[] {
  if (!rawSegments) return [];

  try {
    const parsed: unknown = JSON.parse(rawSegments);
    return Array.isArray(parsed) ? parsed as TranscriptionSegment[] : [];
  } catch {
    return [];
  }
}

const ResultView: React.FC<ResultViewProps> = ({ result, onClose }) => {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);
  const [viewMode, setViewMode] = useState<'plain' | 'segments'>('plain');
  const [exportFormat, setExportFormat] = useState<'markdown' | 'txt'>('markdown');

  // Parse segments
  const segments = parseSegments(result.segments);
  const hasSegments = segments.length > 0;

  // Format date
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  // Copy text to clipboard
  const handleCopy = async (): Promise<void> => {
    if (result.text) {
      try {
        let textToCopy = result.text;
        if (viewMode === 'segments' && hasSegments) {
          textToCopy = segments.map(s => `[${formatTime(s.start)}] ${t('modalSpeaker')} ${s.speaker}: ${s.text}`).join('\n\n');
        }
        await navigator.clipboard.writeText(textToCopy);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }
  };

  // Export as text file or markdown
  const handleExport = (): void => {
    if (result.text) {
      let content = result.text;
      if (viewMode === 'segments' && hasSegments) {
        content = segments.map(s => `[${formatTime(s.start)}] ${t('modalSpeaker')} ${s.speaker}: ${s.text}`).join('\n\n');
      }

      if (exportFormat === 'markdown') {
        const lines: string[] = [];
        lines.push(`# ${result.filename.replace(/\.[^/.]+$/, '')}`);
        lines.push('');
        lines.push(`**Date:** ${formatDate(result.created_at)}`);
        lines.push(`**Model:** ${result.model}`);
        lines.push(`**Language:** ${result.language || 'Auto'}`);
        if (result.duration !== null) {
          lines.push(`**Duration:** ${result.duration.toFixed(1)} ${t('modalSeconds')}`);
        }
        lines.push('');
        lines.push('---');
        lines.push('');
        lines.push(content);
        content = lines.join('\n');
      }

      const isMd = exportFormat === 'markdown';
      const blob = new Blob([content], { type: isMd ? 'text/markdown' : 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${result.filename.replace(/\.[^/.]+$/, '')}_transcription.${isMd ? 'md' : 'txt'}`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }
  };

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-content" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div className="min-w-0 flex-1">
            <h3 className="text-xl font-bold text-gray-100 truncate">{result.filename}</h3>
            <p className="text-sm text-gray-400 mt-1">
              {formatDate(result.created_at)} • {result.model}
              {result.language && ` • ${result.language}`}
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-dark-border transition-colors text-gray-400 hover:text-gray-100 flex-shrink-0"
          >
            <CloseIcon />
          </button>
        </div>

        {/* Status Badge */}
        <div className="mb-4 flex flex-wrap gap-2">
          <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium ${
            result.status === 'completed'
              ? 'bg-green-500/20 text-green-400'
              : 'bg-red-500/20 text-red-400'
          }`}>
            {result.status === 'completed' ? t('modalTranscriptionComplete') : t('modalTranscriptionFailed')}
          </span>
          {hasSegments && (
            <span className="inline-flex px-3 py-1 rounded-full text-sm font-medium bg-blue-500/20 text-blue-400">
              {t('modalSegmentsInfo', { count: segments.length, speakers: new Set(segments.map(s => s.speaker)).size })}
            </span>
          )}
        </div>

        {/* View Mode Toggle */}
        {hasSegments && (
          <div className="flex gap-2 mb-4">
            <button
              onClick={() => setViewMode('plain')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'plain' ? 'bg-accent text-white' : 'bg-dark-surface text-gray-400'
              }`}
            >
              {t('modalPlainText')}
            </button>
            <button
              onClick={() => setViewMode('segments')}
              className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                viewMode === 'segments' ? 'bg-accent text-white' : 'bg-dark-surface text-gray-400'
              }`}
            >
              {t('modalWithSpeakers')}
            </button>
          </div>
        )}

        {/* Content - Scrollable Body */}
        <div className="modal-body">
          {result.status === 'failed' ? (
            <div className="bg-red-500/10 border border-red-500/30 rounded-lg p-4 mb-6">
              <p className="text-red-400 font-medium">{t('modalErrorLabel')}</p>
              <p className="text-red-300 mt-2">{result.error || t('modalUnknownError')}</p>
            </div>
          ) : viewMode === 'segments' && hasSegments ? (
            <div className="bg-dark-bg rounded-lg p-4 mb-6 space-y-3">
              {segments.map((segment, index) => (
                <div key={index} className="flex gap-3">
                  <div className="flex-shrink-0 w-20 text-xs text-gray-500 pt-0.5">
                    {formatTime(segment.start)}
                  </div>
                  <div className="flex-shrink-0 w-20">
                    <span className={`text-xs font-bold ${getSpeakerColor(segment.speaker)}`}>
                      {t('modalSpeaker')} {segment.speaker}
                    </span>
                  </div>
                  <p className="text-gray-100 leading-relaxed">{segment.text}</p>
                </div>
              ))}
            </div>
          ) : (
            <div className="bg-dark-bg rounded-lg p-4 mb-6">
              <p className="text-gray-100 whitespace-pre-wrap leading-relaxed">{result.text}</p>
            </div>
          )}
        </div>

        {/* Actions */}
        <div className="flex items-center justify-between pt-4 border-t border-dark-border flex-shrink-0">
          <div className="flex items-center gap-2">
            {result.status === 'completed' && (
              <>
                <button
                  onClick={handleCopy}
                  className="btn-secondary flex items-center gap-2"
                >
                  <CopyIcon />
                  {copied ? t('resultCopied') : t('modalCopyToClipboard')}
                </button>
                <select
                  value={exportFormat}
                  onChange={(e) => setExportFormat(e.target.value as 'markdown' | 'txt')}
                  className="bg-dark-surface border border-dark-border rounded-lg px-2 py-1.5 text-sm text-gray-300 focus:outline-none focus:border-accent"
                >
                  <option value="markdown">{t('modalFormatMarkdown')}</option>
                  <option value="txt">{t('modalFormatText')}</option>
                </select>
                <button
                  onClick={handleExport}
                  className="btn-secondary flex items-center gap-2"
                >
                  <DownloadIcon />
                  {exportFormat === 'markdown' ? t('modalExportMd') : t('modalExportTxt')}
                </button>
              </>
            )}
          </div>
          <button onClick={onClose} className="btn-primary">
            {t('modalClose')}
          </button>
        </div>

        {/* Metadata */}
        {result.status === 'completed' && (
          <div className="mt-4 pt-4 border-t border-dark-border flex-shrink-0">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="min-w-0">
                <span className="text-gray-500">{t('modalFilePath')}</span>
                <p className="text-gray-300 truncate">{result.filepath}</p>
              </div>
              <div>
                <span className="text-gray-500">{t('modalModelUsed')}</span>
                <p className="text-gray-300">{result.model}</p>
              </div>
              {result.duration !== null && (
                <div>
                  <span className="text-gray-500">{t('modalDuration')}</span>
                  <p className="text-gray-300">{result.duration.toFixed(1)} {t('modalSeconds')}</p>
                </div>
              )}
              {result.language && (
                <div>
                  <span className="text-gray-500">{t('modalLanguage')}</span>
                  <p className="text-gray-300">{result.language}</p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ResultView;