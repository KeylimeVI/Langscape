import { getLanguage, moment } from "obsidian";
import { ar } from "./locales/ar";
import { bn } from "./locales/bn";
import { cs } from "./locales/cs";
import { da } from "./locales/da";
import { de } from "./locales/de";
import { el } from "./locales/el";
import { en, lashEn } from "./locales/en";
import { es } from "./locales/es";
import { fa } from "./locales/fa";
import { fi } from "./locales/fi";
import { fr } from "./locales/fr";
import { he } from "./locales/he";
import { hi } from "./locales/hi";
import { hu } from "./locales/hu";
import { id } from "./locales/id";
import { it } from "./locales/it";
import { ja } from "./locales/ja";
import { ko } from "./locales/ko";
import { ms } from "./locales/ms";
import { nl } from "./locales/nl";
import { no } from "./locales/no";
import { pl } from "./locales/pl";
import { pt } from "./locales/pt";
import { ptBR } from "./locales/pt-BR";
import { ro } from "./locales/ro";
import { ru } from "./locales/ru";
import { sv } from "./locales/sv";
import { th } from "./locales/th";
import { tr } from "./locales/tr";
import { uk } from "./locales/uk";
import { vi } from "./locales/vi";
import { zh } from "./locales/zh";
import { zhTW } from "./locales/zh-TW";
import {
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationCatalog,
  type TranslationKey,
  type TranslationParams,
} from "./types";

export {
  SUPPORTED_LOCALES,
  type SupportedLocale,
  type TranslationCatalog,
  type TranslationKey,
  type TranslationParams,
};

const catalogs: Record<SupportedLocale, TranslationCatalog> = {
  en,
  zh,
  "zh-TW": zhTW,
  es,
  fr,
  de,
  ja,
  ko,
  "pt-BR": ptBR,
  pt,
  ru,
  it,
  ar,
  hi,
  nl,
  pl,
  tr,
  vi,
  id,
  uk,
  th,
  sv,
  cs,
  he,
  bn,
  da,
  fi,
  no,
  hu,
  ro,
  el,
  fa,
  ms,
};

const supportedByLower = new Map<string, SupportedLocale>(
  SUPPORTED_LOCALES.map((locale) => [locale.toLowerCase(), locale])
);

const localeAliases = new Map<string, SupportedLocale>([
  // Simplified Chinese variants
  ["zh-cn", "zh"],
  ["zh-sg", "zh"],
  ["zh-hans", "zh"],
  ["cmn", "zh"],
  // Traditional Chinese variants
  ["zh-hk", "zh-TW"],
  ["zh-mo", "zh-TW"],
  ["zh-hant", "zh-TW"],
  // Portuguese (Portugal)
  ["pt-pt", "pt"],
  // Obsidian-specific & Nordic/macrolanguage codes
  ["cz", "cs"],
  ["nb", "no"],
  ["nn", "no"],
  ["pes", "fa"],
  ["prs", "fa"],
  ["zsm", "ms"],
  // Legacy ISO 639-1 codes
  ["in", "id"],
  ["iw", "he"],
]);

let localeOverride: SupportedLocale | null = null;

/**
 * Normalize an Obsidian or BCP 47 language code to one of Langscape's supported
 * locales, falling back to English (`"en"`).
 */
export function resolveLocale(raw: string | null | undefined): SupportedLocale {
  if (!raw) return "en";
  const normalized = raw.trim().replace(/_/g, "-").toLowerCase();
  if (!normalized) return "en";

  // Prefer the full code, then the language and its first subtag (region or
  // script), then the base language. Later tags may be extensions, not regions.
  const [base, subtag] = normalized.split("-");
  const match = (code: string) => supportedByLower.get(code) ?? localeAliases.get(code);
  return match(normalized) ?? (subtag ? match(`${base}-${subtag}`) : undefined) ?? match(base) ?? "en";
}

/** Read Obsidian's currently configured app language code without caching across changes. */
export function getObsidianLanguageCode(): string {
  try {
    if (typeof getLanguage === "function") {
      const lang = getLanguage();
      if (typeof lang === "string" && lang.trim()) return lang.trim();
    }
  } catch {
    // Fall through to localStorage / moment / document fallbacks.
  }
  try {
    const stored = globalThis.localStorage?.getItem("language");
    if (typeof stored === "string" && stored.trim()) return stored.trim();
  } catch {
    // Storage may be unavailable in restricted contexts.
  }
  try {
    if (typeof moment?.locale === "function") {
      const current = moment.locale();
      if (typeof current === "string" && current.trim()) return current.trim();
    }
  } catch {
    // Fall through.
  }
  try {
    if (typeof document !== "undefined") {
      const docLang = document.documentElement?.lang;
      if (typeof docLang === "string" && docLang.trim()) return docLang.trim();
    }
  } catch {
    // Fall through.
  }
  return "en";
}

export function getActiveLocale(): SupportedLocale {
  return localeOverride ?? resolveLocale(getObsidianLanguageCode());
}

/** Override the active locale in tests. Pass `null` to follow Obsidian again. */
export function setLocaleForTesting(locale: SupportedLocale | null): void {
  localeOverride = locale;
}

const resolvedCatalogs = new Map<SupportedLocale, Required<TranslationCatalog>>();

export function getCatalog(locale: SupportedLocale): Required<TranslationCatalog> {
  const catalog = catalogs[locale];
  if (!catalog || catalog === en) return en;
  let resolved = resolvedCatalogs.get(locale);
  if (!resolved) {
    resolved = { ...lashEn, ...catalog };
    resolvedCatalogs.set(locale, resolved);
  }
  return resolved;
}

function interpolate(template: string, params?: TranslationParams): string {
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, key: string) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  );
}

/** Translate a key for an explicit locale (falls back to English if missing). */
export function tForLocale(
  locale: SupportedLocale,
  key: TranslationKey,
  params?: TranslationParams
): string {
  const catalog = catalogs[locale] ?? en;
  const template = catalog[key] || en[key];
  return interpolate(template, params);
}

/** Translate a key using Obsidian's currently selected language. */
export function t(key: TranslationKey, params?: TranslationParams): string {
  return tForLocale(getActiveLocale(), key, params);
}
