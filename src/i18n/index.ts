import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { getLocales } from 'expo-localization';
import AppStorage from '@/utils/storage';
import { Config } from '@/constants/config';

import ruTranslation from '@/locales/ru/translation.json';
import enTranslation from '@/locales/en/translation.json';
import zhHansTranslation from '@/locales/zh-Hans/translation.json';
import zhHantTranslation from '@/locales/zh-Hant/translation.json';
import arTranslation from '@/locales/ar/translation.json';

const resources = {
  ru: { translation: ruTranslation },
  en: { translation: enTranslation },
  'zh-Hans': { translation: zhHansTranslation },
  'zh-Hant': { translation: zhHantTranslation },
  ar: { translation: arTranslation },
};

function detectLanguage(): string {
  const savedLanguage = AppStorage.getLanguage();
  if (savedLanguage && Config.SUPPORTED_LANGUAGES.includes(savedLanguage as typeof Config.SUPPORTED_LANGUAGES[number])) {
    return savedLanguage;
  }

  try {
    const locales = getLocales();
    if (locales && locales.length > 0) {
      const deviceLocale = locales[0];
      const languageCode = deviceLocale.languageCode || '';
      const scriptCode = deviceLocale.textDirection === 'rtl' ? '' : '';

      if (languageCode === 'zh') {
        const regionCode = deviceLocale.regionCode || '';
        if (['TW', 'HK', 'MO'].includes(regionCode)) {
          return 'zh-Hant';
        }
        return 'zh-Hans';
      }

      if (languageCode === 'ar') {
        return 'ar';
      }

      if (Config.SUPPORTED_LANGUAGES.includes(languageCode as typeof Config.SUPPORTED_LANGUAGES[number])) {
        return languageCode;
      }
    }
  } catch {
    // Fall through to default
  }

  return Config.DEFAULT_LANGUAGE;
}

i18n.use(initReactI18next).init({
  resources,
  lng: detectLanguage(),
  fallbackLng: Config.DEFAULT_LANGUAGE,
  compatibilityJSON: 'v4',
  interpolation: {
    escapeValue: false,
  },
  react: {
    useSuspense: false,
  },
});

export const changeLanguage = async (lang: string): Promise<void> => {
  await i18n.changeLanguage(lang);
  AppStorage.setLanguage(lang);
};

export const isRTL = (): boolean => {
  return i18n.language === 'ar';
};

export const getTextAlign = (): 'left' | 'right' => {
  return isRTL() ? 'right' : 'left';
};

export const getFlexDirection = (): 'row' | 'row-reverse' => {
  return isRTL() ? 'row-reverse' : 'row';
};

export default i18n;
