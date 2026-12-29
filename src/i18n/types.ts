export type AppLanguage = 'kaa' | 'uz' | 'ru';

export const LANGUAGE_META: Record<AppLanguage, { short: string; label: string }> = {
  kaa: { short: 'KAA', label: 'Qaraqalpaqsha' },
  uz: { short: 'UZ', label: 'O‘zbekcha' },
  ru: { short: 'RU', label: 'Русский' },
};

export const SUPPORTED_LANGUAGES: AppLanguage[] = ['kaa', 'uz', 'ru'];
