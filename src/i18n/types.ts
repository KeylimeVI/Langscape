import type { en, lashEn } from "./locales/en";

export const SUPPORTED_LOCALES = [
  "en",
  "zh",
  "zh-TW",
  "es",
  "fr",
  "de",
  "ja",
  "ko",
  "pt-BR",
  "pt",
  "ru",
  "it",
  "ar",
  "hi",
  "nl",
  "pl",
  "tr",
  "vi",
  "id",
  "uk",
  "th",
  "sv",
  "cs",
  "he",
  "bn",
  "da",
  "fi",
  "no",
  "hu",
  "ro",
  "el",
  "fa",
  "ms",
] as const;

export type SupportedLocale = (typeof SUPPORTED_LOCALES)[number];
export type TranslationKey = keyof typeof en;
type LashTranslationKey = keyof typeof lashEn;
export type TranslationCatalog = Record<Exclude<TranslationKey, LashTranslationKey>, string> &
  Partial<Record<LashTranslationKey, string>>;
export type TranslationParams = Record<string, string | number>;
