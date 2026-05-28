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

// Icons
const SearchIcon: React.FC = () => (
  <svg className="w-5 h-5 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
  </svg>
);

const ViewIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const CopyIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 16H6a2 2 0 01-2-2V6a2 2 0 012-2h8a2 2 0 012 2v2m-6 12h8a2 2 0 002-2v-8a2 2 0 00-2-2h-8a2 2 0 00-2 2v8a2 2 0 002 2z" />
  </svg>
);

const DeleteIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
  </svg>
);

const HistoryList: React.FC = () => {
  const { t } = useTranslation();
  const [history, setHistory] = useState<TranscriptionResult[]>([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [selectedResult, setSelectedResult] = useState<TranscriptionResult | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [deleteConfirmId, setDeleteConfirmId] = useState<number | null>(null);

  // Load history on mount and when search changes
  const loadHistory = useCallback(async (): Promise<void> => {
    setIsLoading(true);
    try {
      const results = await window.electronAPI.getHistoryList(searchQuery);
      setHistory(results);
    } catch (error) {
      console.error('Failed to load history:', error);
    } finally {
      setIsLoading(false);
    }
  }, [searchQuery]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  // Handle search input change
  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>): void => {
    setSearchQuery(e.target.value);
  };

  // Handle view result
  const handleView = (result: TranscriptionResult): void => {
    setSelectedResult(result);
    setShowModal(true);
  };

  // Handle copy text
  const handleCopy = async (result: TranscriptionResult): Promise<void> => {
    if (result.text) {
      try {
        await navigator.clipboard.writeText(result.text);
        setCopiedId(result.id);
        setTimeout(() => setCopiedId(null), 2000);
      } catch (error) {
        console.error('Failed to copy:', error);
      }
    }
  };

  // Handle delete
  const handleDelete = async (id: number): Promise<void> => {
    try {
      const success = await window.electronAPI.deleteHistoryItem(id);
      if (success) {
        setHistory(history.filter(item => item.id !== id));
        setDeleteConfirmId(null);
      }
    } catch (error) {
      console.error('Failed to delete:', error);
    }
  };

  // Format date
  const formatDate = (dateString: string): string => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  // Truncate text
  const truncateText = (text: string, maxLength: number = 50): string => {
    if (!text) return '-';
    return text.length > maxLength ? text.slice(0, maxLength) + '...' : text;
  };

  return (
    <div className="p-8 h-full overflow-auto scrollbar-thin">
      <div className="max-w-5xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-100">{t('historyTitle')}</h2>
          <p className="text-gray-400 mt-2">{t('historyDescription')}</p>
        </div>
        
        {/* Search Bar */}
        <div className="mb-6">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-4 flex items-center">
              <SearchIcon />
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={handleSearchChange}
              placeholder={t('historySearchPlaceholder')}
              className="input-field pl-12"
            />
          </div>
        </div>
        
        {/* Loading State */}
        {isLoading && (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent"></div>
          </div>
        )}
        
        {/* Empty State */}
        {!isLoading && history.length === 0 && (
          <div className="card text-center py-12">
            <p className="text-gray-400">
              {searchQuery ? t('historyEmptySearch') : t('historyEmpty')}
            </p>
          </div>
        )}
        
        {/* History Table */}
        {!isLoading && history.length > 0 && (
          <div className="card overflow-hidden">
            <div className="table-container scrollbar-thin">
              <table className="w-full">
                <thead className="bg-dark-bg sticky top-0">
                  <tr>
                    <th className="table-header text-center w-32">{t('historyTableActions')}</th>
                    <th className="table-header">{t('historyTableFilename')}</th>
                    <th className="table-header">{t('historyTablePreview')}</th>
                    <th className="table-header">{t('historyTableStatus')}</th>
                    <th className="table-header text-right">{t('historyTableDate')}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-dark-border">
                  {history.map((item) => (
                    <tr key={item.id} className="hover:bg-dark-bg/50 transition-colors">
                      <td className="table-cell text-center">
                        <div className="flex items-center justify-center gap-1">
                          <button
                            onClick={() => handleView(item)}
                            className="p-2 rounded-lg hover:bg-dark-border transition-colors text-gray-400 hover:text-gray-100"
                            title={t('historyView')}
                          >
                            <ViewIcon />
                          </button>
                          {item.status === 'completed' && (
                            <button
                              onClick={() => handleCopy(item)}
                              className="p-2 rounded-lg hover:bg-dark-border transition-colors text-gray-400 hover:text-gray-100"
                              title={t('historyCopy')}
                            >
                              {copiedId === item.id ? (
                                <span className="text-xs text-green-400">{t('resultCopied')}</span>
                              ) : (
                                <CopyIcon />
                              )}
                            </button>
                          )}
                          {deleteConfirmId === item.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleDelete(item.id)}
                                className="px-2 py-1 bg-red-500 text-white rounded text-xs"
                              >
                                {t('historyConfirm')}
                              </button>
                              <button
                                onClick={() => setDeleteConfirmId(null)}
                                className="px-2 py-1 bg-dark-border text-gray-300 rounded text-xs"
                              >
                                {t('historyCancel')}
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setDeleteConfirmId(item.id)}
                              className="p-2 rounded-lg hover:bg-red-500/20 transition-colors text-gray-400 hover:text-red-400"
                              title={t('historyDelete')}
                            >
                              <DeleteIcon />
                            </button>
                          )}
                        </div>
                      </td>
                      <td className="table-cell font-medium break-words max-w-[200px]">{item.filename}</td>
                      <td className="table-cell max-w-xs">
                        <span className={item.status === 'failed' ? 'text-red-400' : 'text-gray-300'}>
                          {item.status === 'failed' ? truncateText(item.error || 'Failed', 50) : truncateText(item.text, 50)}
                        </span>
                      </td>
                      <td className="table-cell">
                        <span className={`inline-flex px-2 py-1 rounded-full text-xs font-medium ${
                          item.status === 'completed' 
                            ? 'bg-green-500/20 text-green-400' 
                            : 'bg-red-500/20 text-red-400'
                        }`}>
                          {item.status === 'completed' ? t('historyStatusCompleted') : t('historyStatusFailed')}
                        </span>
                      </td>
                      <td className="table-cell text-gray-400 text-right whitespace-nowrap">{formatDate(item.created_at)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
        
        {/* Result Modal */}
        {showModal && selectedResult && (
          <ResultView
            result={selectedResult}
            onClose={() => setShowModal(false)}
          />
        )}
      </div>
    </div>
  );
};

export default HistoryList;