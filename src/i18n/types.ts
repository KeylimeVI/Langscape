import type { en } from "./locales/en";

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
export type TranslationCatalog = Record<TranslationKey, string>;
export type TranslationParams = Record<string, string | number>;
