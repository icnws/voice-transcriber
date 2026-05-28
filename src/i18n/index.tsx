import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { translations, Language, TranslationKeys } from './translations';

interface I18nContextType {
  language: Language;
  setLanguage: (lang: Language) => void;
  t: (key: keyof TranslationKeys, params?: Record<string, string | number>) => string;
}

const I18nContext = createContext<I18nContextType | undefined>(undefined);

const LANGUAGE_STORAGE_KEY = 'voice-transcriber-language';

export const I18nProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('en');

  // Load language from storage on mount
  useEffect(() => {
    const loadLanguage = async (): Promise<void> => {
      try {
        // Try to get from electron settings first
        const settings = await window.electronAPI.getSettings();
        if (settings.ui_language && (settings.ui_language === 'en' || settings.ui_language === 'zh')) {
          setLanguageState(settings.ui_language as Language);
        } else {
          // Fallback to localStorage
          const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
          if (stored && (stored === 'en' || stored === 'zh')) {
            setLanguageState(stored as Language);
          }
        }
      } catch {
        // Fallback to localStorage if electron API fails
        const stored = localStorage.getItem(LANGUAGE_STORAGE_KEY);
        if (stored && (stored === 'en' || stored === 'zh')) {
          setLanguageState(stored as Language);
        }
      }
    };

    loadLanguage();
  }, []);

  // Save language when changed
  const setLanguage = useCallback(async (lang: Language): Promise<void> => {
    setLanguageState(lang);
    localStorage.setItem(LANGUAGE_STORAGE_KEY, lang);
    
    // Also save to electron settings if available
    try {
      const settings = await window.electronAPI.getSettings();
      await window.electronAPI.saveSettings({ ...settings, ui_language: lang });
    } catch {
      // Ignore if electron API fails
    }
  }, []);

  // Translation function with parameter interpolation
  const t = useCallback((key: keyof TranslationKeys, params?: Record<string, string | number>): string => {
    let text = translations[language][key] || key;
    
    // Replace parameters like {count}, {speakers}
    if (params) {
      Object.entries(params).forEach(([paramKey, paramValue]) => {
        text = text.replace(`{${paramKey}}`, String(paramValue));
      });
    }
    
    return text;
  }, [language]);

  return (
    <I18nContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </I18nContext.Provider>
  );
};

export const useTranslation = (): I18nContextType => {
  const context = useContext(I18nContext);
  if (!context) {
    throw new Error('useTranslation must be used within an I18nProvider');
  }
  return context;
};

export { translations };
export type { TranslationKeys };