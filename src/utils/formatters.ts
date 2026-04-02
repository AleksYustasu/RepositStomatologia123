import i18next from 'i18next';

type CurrencyCode = 'RUB' | 'USD' | 'CNY' | 'EUR';

const currencySymbols: Record<CurrencyCode, string> = {
  RUB: '\u20BD',
  USD: '$',
  CNY: '\u00A5',
  EUR: '\u20AC',
};

const currencyLocales: Record<string, string> = {
  ru: 'ru-RU',
  en: 'en-US',
  'zh-Hans': 'zh-CN',
  'zh-Hant': 'zh-TW',
  ar: 'ar-SA',
};

export const Formatters = {
  formatDate(dateString: string, format: 'short' | 'long' | 'full' = 'short'): string {
    const date = new Date(dateString);
    const lang = i18next.language || 'ru';
    const locale = currencyLocales[lang] || 'ru-RU';

    const options: Intl.DateTimeFormatOptions = {};

    switch (format) {
      case 'short':
        options.day = 'numeric';
        options.month = 'short';
        break;
      case 'long':
        options.day = 'numeric';
        options.month = 'long';
        options.year = 'numeric';
        break;
      case 'full':
        options.weekday = 'long';
        options.day = 'numeric';
        options.month = 'long';
        options.year = 'numeric';
        break;
    }

    try {
      return new Intl.DateTimeFormat(locale, options).format(date);
    } catch {
      return date.toLocaleDateString();
    }
  },

  formatTime(dateString: string): string {
    const date = new Date(dateString);
    const lang = i18next.language || 'ru';
    const locale = currencyLocales[lang] || 'ru-RU';

    try {
      return new Intl.DateTimeFormat(locale, {
        hour: '2-digit',
        minute: '2-digit',
      }).format(date);
    } catch {
      return `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    }
  },

  formatDateTime(dateString: string): string {
    return `${Formatters.formatDate(dateString, 'long')}, ${Formatters.formatTime(dateString)}`;
  },

  formatRelativeDate(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const diffMs = date.getTime() - now.getTime();
    const diffDays = Math.ceil(diffMs / (1000 * 60 * 60 * 24));
    const lang = i18next.language || 'ru';
    const locale = currencyLocales[lang] || 'ru-RU';

    try {
      const rtf = new Intl.RelativeTimeFormat(locale, { numeric: 'auto' });

      if (Math.abs(diffDays) === 0) {
        return rtf.format(0, 'day');
      } else if (Math.abs(diffDays) < 7) {
        return rtf.format(diffDays, 'day');
      } else if (Math.abs(diffDays) < 30) {
        return rtf.format(Math.ceil(diffDays / 7), 'week');
      } else {
        return Formatters.formatDate(dateString, 'long');
      }
    } catch {
      return Formatters.formatDate(dateString, 'long');
    }
  },

  formatCurrency(amount: number, currency: CurrencyCode = 'RUB'): string {
    const lang = i18next.language || 'ru';
    const locale = currencyLocales[lang] || 'ru-RU';

    try {
      return new Intl.NumberFormat(locale, {
        style: 'currency',
        currency,
        minimumFractionDigits: 0,
        maximumFractionDigits: 2,
      }).format(amount);
    } catch {
      const symbol = currencySymbols[currency] || currency;
      return `${amount.toLocaleString()} ${symbol}`;
    }
  },

  formatCurrencyShort(amount: number, currency: CurrencyCode = 'RUB'): string {
    const symbol = currencySymbols[currency] || currency;

    if (amount >= 1000000) {
      return `${(amount / 1000000).toFixed(1)}M ${symbol}`;
    }
    if (amount >= 1000) {
      return `${(amount / 1000).toFixed(amount % 1000 === 0 ? 0 : 1)}K ${symbol}`;
    }
    return `${amount} ${symbol}`;
  },

  formatPhone(phone: string): string {
    const cleaned = phone.replace(/\D/g, '');
    if (cleaned.length === 11 && cleaned.startsWith('7')) {
      return `+7 (${cleaned.slice(1, 4)}) ${cleaned.slice(4, 7)}-${cleaned.slice(7, 9)}-${cleaned.slice(9, 11)}`;
    }
    if (cleaned.length === 10) {
      return `+7 (${cleaned.slice(0, 3)}) ${cleaned.slice(3, 6)}-${cleaned.slice(6, 8)}-${cleaned.slice(8, 10)}`;
    }
    return phone;
  },

  formatRating(rating: number): string {
    return rating.toFixed(1);
  },

  formatExperience(years: number, lang?: string): string {
    const language = lang || i18next.language || 'ru';

    if (language === 'ru') {
      const lastDigit = years % 10;
      const lastTwoDigits = years % 100;
      let suffix = 'лет';
      if (lastTwoDigits >= 11 && lastTwoDigits <= 19) {
        suffix = 'лет';
      } else if (lastDigit === 1) {
        suffix = 'год';
      } else if (lastDigit >= 2 && lastDigit <= 4) {
        suffix = 'года';
      }
      return `${years} ${suffix}`;
    }

    if (language === 'en') {
      return years === 1 ? '1 year' : `${years} years`;
    }

    if (language === 'zh-Hans' || language === 'zh-Hant') {
      return `${years}\u5E74`;
    }

    if (language === 'ar') {
      if (years === 1) return '\u0633\u0646\u0629 \u0648\u0627\u062D\u062F\u0629';
      if (years === 2) return '\u0633\u0646\u062A\u0627\u0646';
      if (years >= 3 && years <= 10) return `${years} \u0633\u0646\u0648\u0627\u062A`;
      return `${years} \u0633\u0646\u0629`;
    }

    return `${years}`;
  },

  formatDuration(minutes: number): string {
    const lang = i18next.language || 'ru';
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;

    if (lang === 'ru') {
      if (hours === 0) return `${mins} \u043C\u0438\u043D`;
      if (mins === 0) return `${hours} \u0447`;
      return `${hours} \u0447 ${mins} \u043C\u0438\u043D`;
    }

    if (hours === 0) return `${mins} min`;
    if (mins === 0) return `${hours} hr`;
    return `${hours} hr ${mins} min`;
  },

  formatFileSize(bytes: number): string {
    if (bytes < 1024) return `${bytes} B`;
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  },

  formatMessageTime(dateString: string): string {
    const date = new Date(dateString);
    const now = new Date();
    const isToday =
      date.getDate() === now.getDate() &&
      date.getMonth() === now.getMonth() &&
      date.getFullYear() === now.getFullYear();

    if (isToday) {
      return Formatters.formatTime(dateString);
    }

    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    const isYesterday =
      date.getDate() === yesterday.getDate() &&
      date.getMonth() === yesterday.getMonth() &&
      date.getFullYear() === yesterday.getFullYear();

    if (isYesterday) {
      return i18next.t('common.yesterday', { defaultValue: 'Yesterday' });
    }

    return Formatters.formatDate(dateString, 'short');
  },
};

export default Formatters;
