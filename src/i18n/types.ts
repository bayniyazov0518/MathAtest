export type AppLanguage = 'kaa' | 'uz' | 'ru';

export const LANGUAGE_META: Record<AppLanguage, { short: string; label: string }> = {
  kaa: { short: 'QAA', label: 'Qaraqalpaqsha' },
  uz: { short: 'O‘Z', label: 'O‘zbekcha' },
  ru: { short: 'РУ', label: 'Русский' },
};

export const SUPPORTED_LANGUAGES: AppLanguage[] = ['kaa', 'uz', 'ru'];
