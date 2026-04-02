export const Config = {
  API_BASE_URL: process.env.EXPO_PUBLIC_API_URL || 'https://api.dentalclinic.example.com/v1',
  WS_BASE_URL: process.env.EXPO_PUBLIC_WS_URL || 'wss://ws.dentalclinic.example.com',
  BITRIX_WEBHOOK_URL: process.env.EXPO_PUBLIC_BITRIX_URL || 'https://dentalclinic.bitrix24.ru/rest/1/webhook_token',

  OTP_LENGTH: 4,
  OTP_RESEND_TIMEOUT: 60,

  TOKEN_REFRESH_THRESHOLD: 300,

  MAX_FILE_SIZE: 10 * 1024 * 1024,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/png', 'image/webp'],
  ALLOWED_FILE_TYPES: ['application/pdf', 'image/jpeg', 'image/png'],

  DEFAULT_LANGUAGE: 'ru' as const,
  SUPPORTED_LANGUAGES: ['ru', 'en', 'zh-Hans', 'zh-Hant', 'ar'] as const,

  APPOINTMENT_WIZARD_STEPS: 5,
  APPOINTMENT_CANCEL_HOURS: 24,

  DEPOSIT_MIN_TOPUP: 500,
  DEPOSIT_MAX_TOPUP: 100000,
  DEFAULT_CURRENCY: 'RUB',

  CHAT_PAGE_SIZE: 50,
  CHAT_MAX_MESSAGE_LENGTH: 2000,

  NOTIFICATION_CHANNEL_ID: 'dental-clinic-notifications',
  NOTIFICATION_CHANNEL_NAME: 'DentalClinic',

  PAGINATION_DEFAULT_LIMIT: 20,

  COUNTRY_CODE_DEFAULT: '+7',

  APP_VERSION: '1.0.0',
  APP_BUILD: '1',
} as const;
