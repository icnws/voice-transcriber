export type Language = 'en' | 'zh';

export interface TranslationKeys {
  // App
  appTitle: string;
  appSubtitle: string;
  loading: string;
  version: string;

  // Navigation
  navHome: string;
  navHistory: string;
  navSettings: string;
  navAbout: string;

  // About
  aboutTitle: string;
  aboutDescription: string;
  aboutFeaturesTitle: string;
  aboutFeatureEngine: string;
  aboutFeatureEngineDesc: string;
  aboutFeatureHistory: string;
  aboutFeatureHistoryDesc: string;
  aboutFeatureI18n: string;
  aboutFeatureI18nDesc: string;
  aboutFeatureDrag: string;
  aboutFeatureDragDesc: string;
  aboutTechStack: string;
  aboutTechStackDesc: string;
  aboutVersion: string;
  aboutLicense: string;
  aboutLicenseText: string;
  aboutFollowUs: string;
  aboutOfficialAccount: string;
  aboutOfficialAccountDesc: string;
  aboutPersonalWechat: string;
  aboutPersonalWechatDesc: string;

  // Upload Area
  uploadTitle: string;
  uploadDescription: string;
  uploadDropText: string;
  uploadSupportedFormats: string;
  uploadClickToChange: string;
  uploadInvalidFileType: string;
  uploadFailedSelect: string;
  uploadStartButton: string;
  uploadStarting: string;
  uploadEngine: string;
  uploadLanguage: string;
  uploadTranscriptionOptions: string;

  // Progress
  progressUploading: string;
  progressProcessing: string;
  progressCompleted: string;

  // Result Preview
  resultTitle: string;
  resultCopy: string;
  resultCopied: string;
  resultViewFull: string;
  resultNewTranscription: string;
  resultViewHistory: string;

  // History
  historyTitle: string;
  historyDescription: string;
  historySearchPlaceholder: string;
  historyEmpty: string;
  historyEmptySearch: string;
  historyTableDate: string;
  historyTableFilename: string;
  historyTableModel: string;
  historyTablePreview: string;
  historyTableStatus: string;
  historyTableActions: string;
  historyView: string;
  historyCopy: string;
  historyDelete: string;
  historyConfirm: string;
  historyCancel: string;
  historyStatusCompleted: string;
  historyStatusFailed: string;

  // Result Modal
  modalTranscriptionComplete: string;
  modalTranscriptionFailed: string;
  modalSegmentsInfo: string;
  modalPlainText: string;
  modalWithSpeakers: string;
  modalErrorLabel: string;
  modalUnknownError: string;
  modalCopyToClipboard: string;
  modalExportTxt: string;
  modalExportMd: string;
  modalExportFormat: string;
  modalFormatMarkdown: string;
  modalFormatText: string;
  modalClose: string;
  modalFilePath: string;
  modalModelUsed: string;
  modalDuration: string;
  modalLanguage: string;
  modalSeconds: string;
  modalSpeaker: string;

  // Settings
  settingsTitle: string;
  settingsDescription: string;
  settingsEngineTitle: string;
  settingsEngineSiliconFlow: string;
  settingsEngineSiliconFlowDesc: string;
  settingsEngineTingwu: string;
  settingsEngineTingwuDesc: string;
  settingsApiBaseUrl: string;
  settingsApiKey: string;
  settingsModel: string;
  settingsLanguage: string;
  settingsLanguageAuto: string;
  settingsLanguageChinese: string;
  settingsLanguageEnglish: string;
  settingsLanguageJapanese: string;
  settingsLanguageKorean: string;
  settingsLanguageFrench: string;
  settingsLanguageGerman: string;
  settingsLanguageSpanish: string;
  settingsLanguageRussian: string;
  settingsLanguagePortuguese: string;
  settingsLanguageItalian: string;
  settingsAccessKeyId: string;
  settingsAccessKeySecret: string;
  settingsAppKey: string;
  settingsOssBucket: string;
  settingsOssBucketDesc: string;
  settingsOssRegion: string;
  settingsDiarization: string;
  settingsSpeakerCount: string;
  settingsSpeakerCountAuto: string;
  settingsSpeakerCount2: string;
  settingsSpeakerCount3: string;
  settingsSpeakerCount4: string;
  settingsSpeakerCount5: string;
  settingsSaveButton: string;
  settingsSaving: string;
  settingsSavedSuccess: string;
  settingsFailedLoad: string;
  settingsFailedSave: string;
  settingsHelpTitle: string;
  settingsHelpSiliconFlow: string;
  settingsHelpTingwu: string;

  // Language Switcher
  langSwitcherTitle: string;
  langEnglish: string;
  langChinese: string;
}

export const translations: Record<Language, TranslationKeys> = {
  en: {
    // App
    appTitle: '韦恩语音转录',
    appSubtitle: '韦恩语音',
    loading: 'Loading...',
    version: 'v1.0.0',

    // Navigation
    navHome: 'Home',
    navHistory: 'History',
    navSettings: 'Model Settings',
    navAbout: 'About',

    // About
    aboutTitle: 'About Voice Transcriber',
    aboutDescription: 'A desktop AI-powered voice-to-text application supporting multiple transcription engines.',
    aboutFeaturesTitle: 'Features',
    aboutFeatureEngine: 'Dual Transcription Engines',
    aboutFeatureEngineDesc: 'SiliconFlow for fast transcription, Alibaba Tingwu for speaker diarization and timestamps.',
    aboutFeatureHistory: 'Transcription History',
    aboutFeatureHistoryDesc: 'Search, view, copy, and manage all past transcriptions with SQLite persistence.',
    aboutFeatureI18n: 'Bilingual Interface',
    aboutFeatureI18nDesc: 'Full English and Chinese support, switchable from the sidebar.',
    aboutFeatureDrag: 'Drag & Drop',
    aboutFeatureDragDesc: 'Simply drag .mp3 or .m4a files into the app to get started.',
    aboutTechStack: 'Tech Stack',
    aboutTechStackDesc: 'Electron 33 · React 18 · TypeScript · Vite 6 · Tailwind CSS · better-sqlite3',
    aboutVersion: 'Version',
    aboutLicense: 'License',
    aboutLicenseText: 'MIT',

    // Follow Us
    aboutFollowUs: 'Follow Us',
    aboutOfficialAccount: 'Official Account',
    aboutOfficialAccountDesc: 'Scan to follow for AI tips & updates',
    aboutPersonalWechat: 'Personal WeChat',
    aboutPersonalWechatDesc: 'Scan to connect for collaboration & feedback',

    // Upload Area
    uploadTitle: 'Transcribe Audio',
    uploadDescription: 'Upload an audio file to convert it to text using AI',
    uploadDropText: 'Drop audio file here or click to browse',
    uploadSupportedFormats: 'Supports .mp3 and .m4a files',
    uploadClickToChange: 'Click to change file',
    uploadInvalidFileType: 'Invalid file type. Only .mp3 and .m4a files are supported.',
    uploadFailedSelect: 'Failed to select file',
    uploadStartButton: 'Start Transcription',
    uploadStarting: 'Starting...',
    uploadEngine: 'Engine',
    uploadLanguage: 'Language',
    uploadTranscriptionOptions: 'Transcription Options',

    // Progress
    progressUploading: 'Uploading',
    progressProcessing: 'Processing',
    progressCompleted: 'Completed',

    // Result Preview
    resultTitle: 'Transcription Result',
    resultCopy: 'Copy',
    resultCopied: 'Copied!',
    resultViewFull: 'View Full',
    resultNewTranscription: 'New Transcription',
    resultViewHistory: 'View History',

    // History
    historyTitle: 'Transcription History',
    historyDescription: 'View and manage your past transcriptions',
    historySearchPlaceholder: 'Search by filename or text content...',
    historyEmpty: 'No transcriptions yet. Start by transcribing an audio file.',
    historyEmptySearch: 'No results found for your search.',
    historyTableDate: 'Date',
    historyTableFilename: 'Filename',
    historyTableModel: 'Model',
    historyTablePreview: 'Text Preview',
    historyTableStatus: 'Status',
    historyTableActions: 'Actions',
    historyView: 'View',
    historyCopy: 'Copy',
    historyDelete: 'Delete',
    historyConfirm: 'Confirm',
    historyCancel: 'Cancel',
    historyStatusCompleted: 'completed',
    historyStatusFailed: 'failed',

    // Result Modal
    modalTranscriptionComplete: 'Transcription Complete',
    modalTranscriptionFailed: 'Transcription Failed',
    modalSegmentsInfo: '{count} segments • {speakers} speakers',
    modalPlainText: 'Plain Text',
    modalWithSpeakers: 'With Speakers & Timestamps',
    modalErrorLabel: 'Error:',
    modalUnknownError: 'Unknown error occurred',
    modalCopyToClipboard: 'Copy to Clipboard',
    modalExportTxt: 'Export as .txt',
    modalExportMd: 'Export as .md',
    modalExportFormat: 'Format',
    modalFormatMarkdown: 'Markdown',
    modalFormatText: 'Plain Text',
    modalClose: 'Close',
    modalFilePath: 'File Path:',
    modalModelUsed: 'Model Used:',
    modalDuration: 'Duration:',
    modalLanguage: 'Language:',
    modalSeconds: 'seconds',
    modalSpeaker: 'Speaker',

    // Settings
    settingsTitle: 'Settings',
    settingsDescription: 'Configure your transcription engine and API settings',
    settingsEngineTitle: 'Transcription Engine',
    settingsEngineSiliconFlow: 'SiliconFlow',
    settingsEngineSiliconFlowDesc: 'Fast, simple API. No speaker diarization.',
    settingsEngineTingwu: '通义听悟',
    settingsEngineTingwuDesc: 'Speaker diarization, timestamps, roles.',
    settingsApiBaseUrl: 'API Base URL',
    settingsApiKey: 'API Key',
    settingsModel: 'Model',
    settingsLanguage: 'Language',
    settingsLanguageAuto: 'Auto Detect',
    settingsLanguageChinese: 'Chinese',
    settingsLanguageEnglish: 'English',
    settingsLanguageJapanese: 'Japanese',
    settingsLanguageKorean: 'Korean',
    settingsLanguageFrench: 'French',
    settingsLanguageGerman: 'German',
    settingsLanguageSpanish: 'Spanish',
    settingsLanguageRussian: 'Russian',
    settingsLanguagePortuguese: 'Portuguese',
    settingsLanguageItalian: 'Italian',
    settingsAccessKeyId: 'AccessKey ID',
    settingsAccessKeySecret: 'AccessKey Secret',
    settingsAppKey: 'AppKey',
    settingsOssBucket: 'OSS Bucket',
    settingsOssBucketDesc: 'Your Alibaba Cloud OSS bucket for uploading audio files',
    settingsOssRegion: 'OSS Region',
    settingsDiarization: 'Speaker Diarization',
    settingsSpeakerCount: 'Speaker Count (0 = auto detect)',
    settingsSpeakerCountAuto: 'Auto Detect',
    settingsSpeakerCount2: '2 Speakers',
    settingsSpeakerCount3: '3 Speakers',
    settingsSpeakerCount4: '4 Speakers',
    settingsSpeakerCount5: '5+ Speakers',
    settingsSaveButton: 'Save Settings',
    settingsSaving: 'Saving...',
    settingsSavedSuccess: 'Settings saved successfully!',
    settingsFailedLoad: 'Failed to load settings',
    settingsFailedSave: 'Failed to save settings',
    settingsHelpTitle: 'Getting Started',
    settingsHelpSiliconFlow: 'SiliconFlow: Fast transcription via API. No speaker separation.',
    settingsHelpTingwu: '通义听悟: Premium service with speaker diarization, timestamps, and role labels. Requires Alibaba Cloud AccessKey + OSS bucket.',

    // Language Switcher
    langSwitcherTitle: 'Language',
    langEnglish: 'English',
    langChinese: '中文',
  },
  zh: {
    // App
    appTitle: '韦恩语音转录',
    appSubtitle: '韦恩语音',
    loading: '加载中...',
    version: 'v1.0.0',

    // Navigation
    navHome: '首页',
    navHistory: '历史',
    navSettings: '模型设置',
    navAbout: '关于',

    // About
    aboutTitle: '关于韦恩语音转录',
    aboutDescription: '一款桌面端 AI 语音转文字应用，支持多种转录引擎。',
    aboutFeaturesTitle: '功能特性',
    aboutFeatureEngine: '双引擎支持',
    aboutFeatureEngineDesc: 'SiliconFlow 快速转录，通义听悟支持说话人分离和时间戳。',
    aboutFeatureHistory: '转录历史',
    aboutFeatureHistoryDesc: '搜索、查看、复制和管理所有历史记录，SQLite 持久化存储。',
    aboutFeatureI18n: '双语界面',
    aboutFeatureI18nDesc: '完整中英文支持，侧边栏一键切换。',
    aboutFeatureDrag: '拖拽上传',
    aboutFeatureDragDesc: '将 .mp3 或 .m4a 文件拖入应用即可开始转录。',
    aboutTechStack: '技术栈',
    aboutTechStackDesc: 'Electron 33 · React 18 · TypeScript · Vite 6 · Tailwind CSS · better-sqlite3',
    aboutVersion: '版本',
    aboutLicense: '许可证',
    aboutLicenseText: 'MIT',

    // 关注我们
    aboutFollowUs: '关注我们',
    aboutOfficialAccount: '公众号',
    aboutOfficialAccountDesc: '扫码关注，获取 AI 技巧与最新动态',
    aboutPersonalWechat: '个人微信',
    aboutPersonalWechatDesc: '扫码添加，欢迎交流合作与反馈',

    // Upload Area
    uploadTitle: '转录音频',
    uploadDescription: '上传音频文件，使用 AI 将其转换为文字',
    uploadDropText: '拖放音频文件到此处或点击选择',
    uploadSupportedFormats: '支持 .mp3 和 .m4a 文件',
    uploadClickToChange: '点击更换文件',
    uploadInvalidFileType: '文件类型无效。仅支持 .mp3 和 .m4a 文件。',
    uploadFailedSelect: '选择文件失败',
    uploadStartButton: '开始转录',
    uploadStarting: '正在开始...',
    uploadEngine: '引擎',
    uploadLanguage: '语言',
    uploadTranscriptionOptions: '转录选项',

    // Progress
    progressUploading: '上传中',
    progressProcessing: '处理中',
    progressCompleted: '已完成',

    // Result Preview
    resultTitle: '转录结果',
    resultCopy: '复制',
    resultCopied: '已复制!',
    resultViewFull: '查看完整',
    resultNewTranscription: '新建转录',
    resultViewHistory: '查看历史',

    // History
    historyTitle: '转录历史',
    historyDescription: '查看和管理您的历史转录记录',
    historySearchPlaceholder: '按文件名或文本内容搜索...',
    historyEmpty: '暂无转录记录。请先转录一个音频文件。',
    historyEmptySearch: '未找到匹配的搜索结果。',
    historyTableDate: '日期',
    historyTableFilename: '文件名',
    historyTableModel: '模型',
    historyTablePreview: '文本预览',
    historyTableStatus: '状态',
    historyTableActions: '操作',
    historyView: '查看',
    historyCopy: '复制',
    historyDelete: '删除',
    historyConfirm: '确认',
    historyCancel: '取消',
    historyStatusCompleted: '已完成',
    historyStatusFailed: '失败',

    // Result Modal
    modalTranscriptionComplete: '转录完成',
    modalTranscriptionFailed: '转录失败',
    modalSegmentsInfo: '{count} 个片段 • {speakers} 位说话人',
    modalPlainText: '纯文本',
    modalWithSpeakers: '带说话人和时间戳',
    modalErrorLabel: '错误：',
    modalUnknownError: '发生未知错误',
    modalCopyToClipboard: '复制到剪贴板',
    modalExportTxt: '导出为 .txt',
    modalExportMd: '导出为 .md',
    modalExportFormat: '格式',
    modalFormatMarkdown: 'Markdown',
    modalFormatText: '纯文本',
    modalClose: '关闭',
    modalFilePath: '文件路径：',
    modalModelUsed: '使用模型：',
    modalDuration: '时长：',
    modalLanguage: '语言：',
    modalSeconds: '秒',
    modalSpeaker: '说话人',

    // Settings
    settingsTitle: '设置',
    settingsDescription: '配置转录引擎和 API 设置',
    settingsEngineTitle: '转录引擎',
    settingsEngineSiliconFlow: 'SiliconFlow',
    settingsEngineSiliconFlowDesc: '快速、简单的 API。无说话人分离。',
    settingsEngineTingwu: '通义听悟',
    settingsEngineTingwuDesc: '说话人分离、时间戳、角色标签。',
    settingsApiBaseUrl: 'API 基础地址',
    settingsApiKey: 'API 密钥',
    settingsModel: '模型',
    settingsLanguage: '语言',
    settingsLanguageAuto: '自动检测',
    settingsLanguageChinese: '中文',
    settingsLanguageEnglish: '英文',
    settingsLanguageJapanese: '日语',
    settingsLanguageKorean: '韩语',
    settingsLanguageFrench: '法语',
    settingsLanguageGerman: '德语',
    settingsLanguageSpanish: '西班牙语',
    settingsLanguageRussian: '俄语',
    settingsLanguagePortuguese: '葡萄牙语',
    settingsLanguageItalian: '意大利语',
    settingsAccessKeyId: 'AccessKey ID',
    settingsAccessKeySecret: 'AccessKey Secret',
    settingsAppKey: 'AppKey',
    settingsOssBucket: 'OSS 存储桶',
    settingsOssBucketDesc: '您的阿里云 OSS 存储桶，用于上传音频文件',
    settingsOssRegion: 'OSS 区域',
    settingsDiarization: '说话人分离',
    settingsSpeakerCount: '说话人数量（0 = 自动检测）',
    settingsSpeakerCountAuto: '自动检测',
    settingsSpeakerCount2: '2 位说话人',
    settingsSpeakerCount3: '3 位说话人',
    settingsSpeakerCount4: '4 位说话人',
    settingsSpeakerCount5: '5+ 位说话人',
    settingsSaveButton: '保存设置',
    settingsSaving: '保存中...',
    settingsSavedSuccess: '设置保存成功！',
    settingsFailedLoad: '加载设置失败',
    settingsFailedSave: '保存设置失败',
    settingsHelpTitle: '入门指南',
    settingsHelpSiliconFlow: 'SiliconFlow：通过 API 快速转录。无说话人分离功能。',
    settingsHelpTingwu: '通义听悟：高级服务，支持说话人分离、时间戳和角色标签。需要阿里云 AccessKey + OSS 存储桶。',

    // Language Switcher
    langSwitcherTitle: '语言',
    langEnglish: 'English',
    langChinese: '中文',
  },
};