import React, { useState, useEffect } from 'react';
import { useTranslation } from './i18n';
import UploadArea from './components/UploadArea';
import HistoryList from './components/HistoryList';
import Settings from './components/Settings';
import AboutView from './components/AboutView';
import logo from './assets/logo.png';

// Navigation pages
type Page = 'home' | 'history' | 'settings' | 'about';

// Icon components
const HomeIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
  </svg>
);

const HistoryIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const SettingsIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
  </svg>
);

const AboutIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);

const GlobeIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 12a9 9 0 01-9 9m9-9a9 9 0 00-9-9m9 9H3m9 9a9 9 0 01-9-9m9 9c1.657 0 3-4.03 3-9s-1.343-9-3-9m0 18c-1.657 0-3-4.03-3-9s1.343-9 3-9m-9 9a9 9 0 019-9" />
  </svg>
);

// Main App Content (inside I18nProvider)
const AppContent: React.FC = () => {
  const { t, language, setLanguage } = useTranslation();
  const [currentPage, setCurrentPage] = useState<Page>('home');
  const [isInitialized, setIsInitialized] = useState(false);

  // Check if settings are configured on startup
  useEffect(() => {
    const checkSettings = async (): Promise<void> => {
      try {
        const settings = await window.electronAPI.getSettings();
        if (!settings.api_key) {
          // Redirect to settings if API key is not configured
          setCurrentPage('settings');
        }
        setIsInitialized(true);
      } catch (error) {
        console.error('Failed to load settings:', error);
        setIsInitialized(true);
      }
    };
    
    checkSettings();
  }, []);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent): void => {
      // Ctrl/Cmd + O: Open file dialog (when on home page)
      if ((e.ctrlKey || e.metaKey) && e.key === 'o') {
        e.preventDefault();
        if (currentPage === 'home') {
          window.dispatchEvent(new CustomEvent('open-file-dialog'));
        }
      }
      
      // Esc: Close modal
      if (e.key === 'Escape') {
        window.dispatchEvent(new CustomEvent('close-modal'));
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [currentPage]);

  if (!isInitialized) {
    return (
      <div className="flex items-center justify-center h-screen bg-dark-bg">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-accent mx-auto mb-4"></div>
          <p className="text-gray-400">{t('loading')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-dark-bg">
      {/* Sidebar */}
      <aside className="w-64 bg-dark-surface border-r border-dark-border flex flex-col">
        {/* Logo */}
        <div className="p-6 border-b border-dark-border">
          <div className="flex items-center gap-3">
            <img src={logo} alt="Voice Transcriber" className="w-8 h-8" />
            <div>
              <h1 className="text-lg font-bold text-gray-100">{t('appTitle')}</h1>
              <p className="text-xs text-gray-500">{t('appSubtitle')}</p>
            </div>
          </div>
        </div>
        
        {/* Navigation */}
        <nav className="flex-1 p-4">
          <ul className="space-y-2">
            <li>
              <button
                onClick={() => setCurrentPage('home')}
                className={`sidebar-item w-full ${currentPage === 'home' ? 'active' : ''}`}
              >
                <HomeIcon />
                <span>{t('navHome')}</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('history')}
                className={`sidebar-item w-full ${currentPage === 'history' ? 'active' : ''}`}
              >
                <HistoryIcon />
                <span>{t('navHistory')}</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('settings')}
                className={`sidebar-item w-full ${currentPage === 'settings' ? 'active' : ''}`}
              >
                <SettingsIcon />
                <span>{t('navSettings')}</span>
              </button>
            </li>
            <li>
              <button
                onClick={() => setCurrentPage('about')}
                className={`sidebar-item w-full ${currentPage === 'about' ? 'active' : ''}`}
              >
                <AboutIcon />
                <span>{t('navAbout')}</span>
              </button>
            </li>
          </ul>
        </nav>
        
        {/* Language Switcher */}
        <div className="p-4 border-t border-dark-border">
          <div className="flex items-center gap-2 mb-2">
            <GlobeIcon />
            <span className="text-xs text-gray-500">{t('langSwitcherTitle')}</span>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setLanguage('en')}
              className={`lang-switcher flex-1 text-xs ${language === 'en' ? 'active' : ''}`}
            >
              {t('langEnglish')}
            </button>
            <button
              onClick={() => setLanguage('zh')}
              className={`lang-switcher flex-1 text-xs ${language === 'zh' ? 'active' : ''}`}
            >
              {t('langChinese')}
            </button>
          </div>
        </div>
        
        {/* Footer */}
        <div className="p-4 border-t border-dark-border">
          <p className="text-xs text-gray-500">{t('version')}</p>
        </div>
      </aside>
      
      {/* Main Content */}
      <main className="flex-1 overflow-auto scrollbar-thin">
        {currentPage === 'home' && <UploadArea onNavigate={setCurrentPage} />}
        {currentPage === 'history' && <HistoryList />}
        {currentPage === 'settings' && <Settings onSave={() => setCurrentPage('home')} />}
        {currentPage === 'about' && <AboutView />}
      </main>
    </div>
  );
};

const App: React.FC = () => {
  return <AppContent />;
};

export default App;