import React, { useState, useEffect } from 'react';
import { useTranslation } from '../i18n';

// Types
interface SettingsData {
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

interface SettingsProps {
  onSave?: () => void;
}

// Icons
const SaveIcon: React.FC = () => (
  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
  </svg>
);

const EyeIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
  </svg>
);

const EyeOffIcon: React.FC = () => (
  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.006.1a3 3 0 102.727 2.727m-2.727-2.727L21 21m-3.029-9.029a9.97 9.97 0 00-1.563-3.029M12 5c-4.478 0-8.268 2.943-9.543 7a9.97 9.97 0 001.563 3.029" />
  </svg>
);

const Settings: React.FC<SettingsProps> = ({ onSave }) => {
  const { t } = useTranslation();
  const [settings, setSettings] = useState<SettingsData>({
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
  });
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [showApiKey, setShowApiKey] = useState(false);
  const [showSecret, setShowSecret] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'siliconflow' | 'tingwu'>('siliconflow');

  // Language options for transcription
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

  // Speaker count options
  const speakerCountOptions = [
    { value: '0', label: t('settingsSpeakerCountAuto') },
    { value: '2', label: t('settingsSpeakerCount2') },
    { value: '3', label: t('settingsSpeakerCount3') },
    { value: '4', label: t('settingsSpeakerCount4') },
    { value: '5', label: t('settingsSpeakerCount5') },
  ];

  // Load settings on mount
  useEffect(() => {
    const loadSettings = async (): Promise<void> => {
      try {
        const loadedSettings = await window.electronAPI.getSettings();
        setSettings(loadedSettings);
        if (loadedSettings.engine_type === 'tingwu') {
          setActiveTab('tingwu');
        }
      } catch (err) {
        console.error('Failed to load settings:', err);
        setError(t('settingsFailedLoad'));
      } finally {
        setIsLoading(false);
      }
    };

    loadSettings();
  }, [t]);

  // Handle input change
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>): void => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
    setSaveSuccess(false);
  };

  // Handle tab switch - also sets the engine type
  const handleTabSwitch = (tab: 'siliconflow' | 'tingwu'): void => {
    setActiveTab(tab);
    setSettings(prev => ({ ...prev, engine_type: tab }));
    setSaveSuccess(false);
  };

  // Handle save
  const handleSave = async (): Promise<void> => {
    setIsSaving(true);
    setError(null);

    try {
      await window.electronAPI.saveSettings(settings);
      setSaveSuccess(true);
      setTimeout(() => {
        setSaveSuccess(false);
        if (onSave) {
          onSave();
        }
      }, 1500);
    } catch (err) {
      console.error('Failed to save settings:', err);
      setError(t('settingsFailedSave'));
    } finally {
      setIsSaving(false);
    }
  };

  // Validation
  const isSiliconFlowValid = settings.engine_type === 'siliconflow' && settings.api_key.trim().length > 0;
  const isTingwuValid =
    settings.engine_type === 'tingwu' &&
    settings.access_key_id.trim().length > 0 &&
    settings.access_key_secret.trim().length > 0 &&
    settings.app_key.trim().length > 0 &&
    settings.oss_bucket.trim().length > 0;
  const isValid = settings.engine_type === 'siliconflow' ? isSiliconFlowValid : isTingwuValid;

  if (isLoading) {
    return (
      <div className="p-8 h-full overflow-auto scrollbar-thin">
        <div className="max-w-2xl mx-auto">
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-accent"></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-8 h-full overflow-auto scrollbar-thin">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-100">{t('settingsTitle')}</h2>
          <p className="text-gray-400 mt-2">{t('settingsDescription')}</p>
        </div>

        {/* Help Section - Getting Started */}
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">{t('settingsHelpTitle')}</h3>
          <div className="space-y-3 text-sm text-gray-400">
            <p>
              <span className="text-accent font-medium">{t('settingsEngineSiliconFlow')}:</span> {t('settingsHelpSiliconFlow')}
            </p>
            <p>
              <span className="text-accent font-medium">{t('settingsEngineTingwu')}:</span> {t('settingsHelpTingwu')}
            </p>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex gap-4 mb-6 border-b border-dark-border">
          <button
            onClick={() => handleTabSwitch('siliconflow')}
            className={`pb-3 px-2 text-sm font-medium transition-colors ${
              activeTab === 'siliconflow'
                ? 'text-accent border-b-2 border-accent'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {t('settingsEngineSiliconFlow')}
          </button>
          <button
            onClick={() => handleTabSwitch('tingwu')}
            className={`pb-3 px-2 text-sm font-medium transition-colors ${
              activeTab === 'tingwu'
                ? 'text-accent border-b-2 border-accent'
                : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            {t('settingsEngineTingwu')}
          </button>
        </div>

        {/* SiliconFlow Settings */}
        {activeTab === 'siliconflow' && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">{t('settingsEngineSiliconFlow')}</h3>
            {/* API Base URL */}
            <div className="mb-6">
              <label htmlFor="api_base_url" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsApiBaseUrl')}
              </label>
              <input
                type="text"
                id="api_base_url"
                name="api_base_url"
                value={settings.api_base_url}
                onChange={handleChange}
                placeholder="https://api.siliconflow.cn/v1"
                className="input-field"
              />
            </div>

            {/* API Key */}
            <div className="mb-6">
              <label htmlFor="api_key" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsApiKey')}
              </label>
              <div className="relative">
                <input
                  type={showApiKey ? 'text' : 'password'}
                  id="api_key"
                  name="api_key"
                  value={settings.api_key}
                  onChange={handleChange}
                  placeholder="sk-..."
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowApiKey(!showApiKey)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-300"
                >
                  {showApiKey ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* Model */}
            <div className="mb-6">
              <label htmlFor="model" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsModel')}
              </label>
              <input
                type="text"
                id="model"
                name="model"
                value={settings.model}
                onChange={handleChange}
                placeholder="FunAudioLLM/SenseVoiceSmall"
                className="input-field"
              />
              <p className="mt-2 text-xs text-gray-500">
                {t('settingsModel')}
              </p>
            </div>

            {/* Language */}
            <div className="mb-0">
              <label htmlFor="language" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsLanguage')}
              </label>
              <select
                id="language"
                name="language"
                value={settings.language}
                onChange={handleChange}
                className="input-field"
              >
                {languageOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
        </div>
        )}

        {/* Tingwu Settings */}
        {activeTab === 'tingwu' && (
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">{t('settingsEngineTingwu')}</h3>
            {/* AccessKey ID */}
            <div className="mb-6">
              <label htmlFor="access_key_id" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsAccessKeyId')}
              </label>
              <input
                type="text"
                id="access_key_id"
                name="access_key_id"
                value={settings.access_key_id}
                onChange={handleChange}
                placeholder="LTAI..."
                className="input-field"
              />
            </div>

            {/* AccessKey Secret */}
            <div className="mb-6">
              <label htmlFor="access_key_secret" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsAccessKeySecret')}
              </label>
              <div className="relative">
                <input
                  type={showSecret ? 'text' : 'password'}
                  id="access_key_secret"
                  name="access_key_secret"
                  value={settings.access_key_secret}
                  onChange={handleChange}
                  placeholder="Your AccessKey Secret"
                  className="input-field pr-12"
                />
                <button
                  type="button"
                  onClick={() => setShowSecret(!showSecret)}
                  className="absolute inset-y-0 right-0 pr-4 flex items-center text-gray-400 hover:text-gray-300"
                >
                  {showSecret ? <EyeOffIcon /> : <EyeIcon />}
                </button>
              </div>
            </div>

            {/* AppKey */}
            <div className="mb-6">
              <label htmlFor="app_key" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsAppKey')}
              </label>
              <input
                type="text"
                id="app_key"
                name="app_key"
                value={settings.app_key}
                onChange={handleChange}
                placeholder="Your Tingwu AppKey"
                className="input-field"
              />
            </div>

            {/* OSS Bucket */}
            <div className="mb-6">
              <label htmlFor="oss_bucket" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsOssBucket')}
              </label>
              <input
                type="text"
                id="oss_bucket"
                name="oss_bucket"
                value={settings.oss_bucket}
                onChange={handleChange}
                placeholder="your-bucket-name"
                className="input-field"
              />
              <p className="mt-2 text-xs text-gray-500">
                {t('settingsOssBucketDesc')}
              </p>
            </div>

            {/* OSS Region */}
            <div className="mb-6">
              <label htmlFor="oss_region" className="block text-sm font-medium text-gray-300 mb-2">
                {t('settingsOssRegion')}
              </label>
              <input
                type="text"
                id="oss_region"
                name="oss_region"
                value={settings.oss_region}
                onChange={handleChange}
                placeholder="cn-beijing"
                className="input-field"
              />
            </div>

            {/* Diarization */}
            <div className="mb-6">
              <div className="flex items-center justify-between">
                <label htmlFor="diarization_enabled" className="text-sm font-medium text-gray-300">
                  {t('settingsDiarization')}
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setSettings(prev => ({
                      ...prev,
                      diarization_enabled: prev.diarization_enabled === 'true' ? 'false' : 'true',
                    }))
                  }
                  className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${
                    settings.diarization_enabled === 'true' ? 'bg-accent' : 'bg-dark-border'
                  }`}
                >
                  <span
                    className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
                      settings.diarization_enabled === 'true' ? 'translate-x-6' : 'translate-x-1'
                    }`}
                  />
                </button>
              </div>
            </div>

            {/* Speaker Count */}
            {settings.diarization_enabled === 'true' && (
              <div className="mb-0">
                <label htmlFor="diarization_speaker_count" className="block text-sm font-medium text-gray-300 mb-2">
                  {t('settingsSpeakerCount')}
                </label>
                <select
                  id="diarization_speaker_count"
                  name="diarization_speaker_count"
                  value={settings.diarization_speaker_count}
                  onChange={handleChange}
                  className="input-field"
                >
                  {speakerCountOptions.map(option => (
                    <option key={option.value} value={option.value}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>
            )}
        </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="mb-4 p-4 bg-red-500/10 border border-red-500/30 rounded-lg">
            <p className="text-red-400">{error}</p>
          </div>
        )}

        {/* Success Message */}
        {saveSuccess && (
          <div className="mb-4 p-4 bg-green-500/10 border border-green-500/30 rounded-lg">
            <p className="text-green-400">{t('settingsSavedSuccess')}</p>
          </div>
        )}

        {/* Save Button */}
        <div className="flex justify-end">
          <button
            onClick={handleSave}
            disabled={isSaving || !isValid}
            className="btn-primary flex items-center gap-2"
          >
            {isSaving ? (
              <>
                <div className="animate-spin rounded-full h-4 w-4 border-t-1 border-b-1 border-white"></div>
                {t('settingsSaving')}
              </>
            ) : (
              <>
                <SaveIcon />
                {t('settingsSaveButton')}
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;