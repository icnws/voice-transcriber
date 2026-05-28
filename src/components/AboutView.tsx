import React from 'react';
import { useTranslation } from '../i18n';
import logo from '../assets/logo.png';
import mpQrcode from '../assets/mp_qrcode.jpg';
import wxQrcode from '../assets/wx_qrcode.png';

const AboutView: React.FC = () => {
  const { t } = useTranslation();

  const features = [
    { title: t('aboutFeatureEngine'), desc: t('aboutFeatureEngineDesc') },
    { title: t('aboutFeatureHistory'), desc: t('aboutFeatureHistoryDesc') },
    { title: t('aboutFeatureI18n'), desc: t('aboutFeatureI18nDesc') },
    { title: t('aboutFeatureDrag'), desc: t('aboutFeatureDragDesc') },
  ];

  return (
    <div className="p-8 h-full overflow-auto scrollbar-thin">
      <div className="max-w-3xl mx-auto">
        {/* Header */}
        <div className="mb-8 text-center">
          <img src={logo} alt="Voice Transcriber" className="w-16 h-16 mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-gray-100">{t('aboutTitle')}</h2>
          <p className="text-gray-400 mt-2">{t('aboutDescription')}</p>
        </div>

        {/* Features */}
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-4">{t('aboutFeaturesTitle')}</h3>
          <div className="grid grid-cols-2 gap-4">
            {features.map((feature, index) => (
              <div key={index} className="bg-dark-bg rounded-lg p-4">
                <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center mb-3">
                  <span className="text-accent font-bold text-sm">{index + 1}</span>
                </div>
                <h4 className="text-sm font-semibold text-gray-200 mb-1">{feature.title}</h4>
                <p className="text-xs text-gray-500">{feature.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tech Stack */}
        <div className="card mb-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-2">{t('aboutTechStack')}</h3>
          <p className="text-sm text-gray-400">{t('aboutTechStackDesc')}</p>
        </div>

        {/* Version & License */}
        <div className="flex gap-4">
          <div className="card flex-1">
            <h3 className="text-sm font-semibold text-gray-400 mb-1">{t('aboutVersion')}</h3>
            <p className="text-xl font-bold text-accent">{t('version')}</p>
          </div>
          <div className="card flex-1">
            <h3 className="text-sm font-semibold text-gray-400 mb-1">{t('aboutLicense')}</h3>
            <p className="text-xl font-bold text-gray-200">{t('aboutLicenseText')}</p>
          </div>
        </div>

        {/* Follow Us - QR Codes */}
        <div className="card mt-6">
          <h3 className="text-lg font-semibold text-gray-100 mb-6 text-center">{t('aboutFollowUs')}</h3>
          <div className="flex justify-center gap-12">
            {/* Official Account */}
            <div className="flex flex-col items-center">
              <div className="w-40 h-40 rounded-xl overflow-hidden bg-white p-2 shadow-lg shadow-accent/10 mb-3">
                <img src={mpQrcode} alt={t('aboutOfficialAccount')} className="w-full h-full object-contain" />
              </div>
              <p className="text-sm font-semibold text-gray-200 mb-1">{t('aboutOfficialAccount')}</p>
              <p className="text-xs text-gray-500 text-center max-w-[160px]">{t('aboutOfficialAccountDesc')}</p>
            </div>
            {/* Personal WeChat */}
            <div className="flex flex-col items-center">
              <div className="w-40 h-40 rounded-xl overflow-hidden bg-white p-2 shadow-lg shadow-accent/10 mb-3">
                <img src={wxQrcode} alt={t('aboutPersonalWechat')} className="w-full h-full object-contain" />
              </div>
              <p className="text-sm font-semibold text-gray-200 mb-1">{t('aboutPersonalWechat')}</p>
              <p className="text-xs text-gray-500 text-center max-w-[160px]">{t('aboutPersonalWechatDesc')}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AboutView;
