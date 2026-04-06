export const locales = ['en', 'si', 'ta', 'ar', 'de', 'fr', 'ja', 'zh', 'ru'] as const;
export type AppLocale = (typeof locales)[number];
export const defaultLocale: AppLocale = 'en';
