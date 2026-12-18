// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { Menu } from "obsidian";
import { setMockLanguage } from "../mocks/obsidian";
import {
  SUPPORTED_LOCALES,
  getActiveLocale,
  getCatalog,
  getObsidianLanguageCode,
  resolveLocale,
  setLocaleForTesting,
  t,
  tForLocale,
  type SupportedLocale,
  type TranslationKey,
} from "../../src/i18n";
import { en } from "../../src/i18n/locales/en";
import { addLangscapeFileMenu, addLangscapeNoteMenu } from "../../src/ui/menus";
import { readRecipe } from "../../src/recipes/model";
import { mergeDirectionally, parseTableAt } from "../../src/tables/model";
import { parseSyntaxTreeLine } from "../../src/trees/model";
import { renderSyntaxTree } from "../../src/trees/render";
import { LangscapeSettingTab } from "../../src/settings-ui";
import { DEFAULT_SETTINGS } from "../../src/settings";

function extractPlaceholders(value: string): string[] {
  return [...value.matchAll(/\{([a-zA-Z0-9_]+)\}/g)].map((match) => match[1]).sort();
}

afterEach(() => {
  setLocaleForTesting(null);
  setMockLanguage(null);
  globalThis.localStorage?.removeItem("language");
});

describe("i18n locale resolution", () => {
  it("resolves every supported locale code directly regardless of case or separators", () => {
    for (const locale of SUPPORTED_LOCALES) {
      expect(resolveLocale(locale)).toBe(locale);
      expect(resolveLocale(locale.toLowerCase())).toBe(locale);
      expect(resolveLocale(locale.toUpperCase())).toBe(locale);
      expect(resolveLocale(locale.replace("-", "_"))).toBe(locale);
    }
  });

  it("maps Obsidian language codes, regional tags, scripts, and legacy aliases", () => {
    const cases: Array<[string | null | undefined, SupportedLocale]> = [
      ["en", "en"],
      ["en-GB", "en"],
      ["en-US", "en"],
      ["zh", "zh"],
      ["zh-CN", "zh"],
      ["zh_CN", "zh"],
      ["zh-SG", "zh"],
      ["zh-Hans", "zh"],
      ["zh-Hans-CN", "zh"],
      ["zh-TW", "zh-TW"],
      ["zh_TW", "zh-TW"],
      ["zh-HK", "zh-TW"],
      ["zh-MO", "zh-TW"],
      ["zh-Hant", "zh-TW"],
      ["zh-Hant-TW", "zh-TW"],
      ["zh-Hant-HK", "zh-TW"],
      ["zh-x-tw", "zh"],
      ["pt-BR", "pt-BR"],
      ["pt_BR", "pt-BR"],
      ["pt-BR-x-custom", "pt-BR"],
      ["pt", "pt"],
      ["pt-PT", "pt"],
      ["pt-AO", "pt"],
      ["es-MX", "es"],
      ["es-419", "es"],
      ["fr-CA", "fr"],
      ["de-AT", "de"],
      ["de-CH", "de"],
      ["ar-EG", "ar"],
      ["ar-SA", "ar"],
      ["fa-IR", "fa"],
      ["he-IL", "he"],
      ["iw", "he"],
      ["in", "id"],
      ["id-ID", "id"],
      ["ms-MY", "ms"],
      ["cz", "cs"],
      ["cs-CZ", "cs"],
      ["nb", "no"],
      ["nb-NO", "no"],
      ["nn", "no"],
      ["nn-NO", "no"],
      ["no-NO", "no"],
      ["da-DK", "da"],
      ["fi-FI", "fi"],
      ["sv-SE", "sv"],
      ["hu-HU", "hu"],
      ["ro-RO", "ro"],
      ["el-GR", "el"],
      ["nl-BE", "nl"],
      ["hi-IN", "hi"],
      ["bn-BD", "bn"],
      ["uk-UA", "uk"],
      ["vi-VN", "vi"],
      ["th-TH", "th"],
      ["tr-TR", "tr"],
      ["pl-PL", "pl"],
      ["ru-RU", "ru"],
      ["it-CH", "it"],
      ["ja-JP", "ja"],
      ["ko-KR", "ko"],
      ["", "en"],
      ["   ", "en"],
      [null, "en"],
      [undefined, "en"],
      ["eo", "en"],
      ["tlh", "en"],
      ["constructor", "en"],
      ["constructor-US", "en"],
    ];

    for (const [input, expected] of cases) {
      expect(resolveLocale(input), `resolveLocale(${String(input)})`).toBe(expected);
    }
  });
});

describe("Obsidian language tracking", () => {
  it("follows Obsidian's active language dynamically without caching", () => {
    setMockLanguage("en");
    expect(getObsidianLanguageCode()).toBe("en");
    expect(getActiveLocale()).toBe("en");
    expect(t("menus.syntaxTree")).toBe("Syntax tree");

    setMockLanguage("ja");
    expect(getObsidianLanguageCode()).toBe("ja");
    expect(getActiveLocale()).toBe("ja");
    expect(t("menus.syntaxTree")).toBe(getCatalog("ja")["menus.syntaxTree"]);
    expect(t("menus.syntaxTree")).not.toBe("Syntax tree");

    setMockLanguage("zh-TW");
    expect(getActiveLocale()).toBe("zh-TW");
    expect(t("commands.insertSyntaxTree")).toBe(getCatalog("zh-TW")["commands.insertSyntaxTree"]);

    setMockLanguage("es-MX");
    expect(getActiveLocale()).toBe("es");
    expect(t("common.cancel")).toBe(getCatalog("es")["common.cancel"]);

    setMockLanguage("ar");
    expect(getActiveLocale()).toBe("ar");
    expect(t("recipe.title")).toBe(getCatalog("ar")["recipe.title"]);

    setMockLanguage("pt-BR");
    expect(getActiveLocale()).toBe("pt-BR");
    expect(t("menus.newLexurgyFile")).toBe(getCatalog("pt-BR")["menus.newLexurgyFile"]);

    setMockLanguage("en-GB");
    expect(getActiveLocale()).toBe("en");
    expect(t("menus.syntaxTree")).toBe("Syntax tree");
  });

  it("reads localStorage language when getLanguage falls back to storage", () => {
    setMockLanguage(null);
    globalThis.localStorage.setItem("language", "de");
    expect(getActiveLocale()).toBe("de");
    expect(t("common.settings")).toBe(getCatalog("de")["common.settings"]);
  });

  it("supports interpolation and preserves literal syntax tokens", () => {
    expect(tForLocale("en", "notices.loadedFontsMany", { count: 4 })).toBe(
      "Langscape loaded 4 fonts."
    );
    expect(tForLocale("en", "settings.fonts.vaultFontsDesc")).toContain("{nickname: text}");
    expect(tForLocale("en", "soundchange.errorStatusLine")).toBe("Error · line {line}");
  });
});

describe("translation catalog integrity", () => {
  const englishKeys = Object.keys(en) as TranslationKey[];

  it("has complete, non-empty catalogs with matching placeholders for every supported locale", () => {
    expect(SUPPORTED_LOCALES.length).toBeGreaterThanOrEqual(25);

    for (const locale of SUPPORTED_LOCALES) {
      const catalog = getCatalog(locale);
      const localeKeys = Object.keys(catalog);

      expect(localeKeys.length, `${locale} key count`).toBe(englishKeys.length);

      if (locale !== "en") {
        expect(catalog, `${locale} must not reuse English catalog object`).not.toBe(en);
      }

      for (const key of englishKeys) {
        const value = catalog[key];
        expect(typeof value, `${locale}.${key} type`).toBe("string");
        expect(value.trim().length, `${locale}.${key} non-empty`).toBeGreaterThan(0);
        expect(
          extractPlaceholders(value),
          `${locale}.${key} placeholders must match English`
        ).toEqual(extractPlaceholders(en[key]));
      }
    }
  });

  it("genuinely localizes core strings in every non-English locale and distinguishes regional variants", () => {
    const sentinelKeys: TranslationKey[] = [
      "commands.insertSyntaxTree",
      "menus.newRecipe",
      "settings.fonts.empty",
      "recipe.subtitle",
      "soundchange.enterWordError",
      "demo.noticeDesktop",
    ];

    for (const locale of SUPPORTED_LOCALES) {
      if (locale === "en") continue;
      const catalog = getCatalog(locale);
      for (const key of sentinelKeys) {
        expect(catalog[key], `${locale}.${key} should be translated`).not.toBe(en[key]);
      }
    }

    // Simplified vs Traditional Chinese should be distinct.
    expect(getCatalog("zh")["common.save"]).not.toBe(getCatalog("zh-TW")["common.save"]);
    expect(getCatalog("zh")["settings.fonts.heading"]).not.toBe(
      getCatalog("zh-TW")["settings.fonts.heading"]
    );

    // Brazilian vs European Portuguese should be distinct.
    expect(getCatalog("pt-BR")["common.save"]).not.toBe(getCatalog("pt")["common.save"]);
    expect(getCatalog("pt-BR")["menus.newLexurgyFile"]).not.toBe(
      getCatalog("pt")["menus.newLexurgyFile"]
    );

    // Indonesian vs Malay should be distinct.
    expect(getCatalog("id")["common.settings"]).not.toBe(getCatalog("ms")["common.settings"]);
  });
});

describe("localized plugin UI surfaces", () => {
  it("localizes context menus, settings definitions, syntax trees, tables, and recipe errors", () => {
    setMockLanguage("fr");

    const noteMenu = new Menu();
    (noteMenu as any).sections = ["selection.insert.basic", "insert"];
    addLangscapeNoteMenu(noteMenu, {
      fonts: [],
      onInsertSyntaxTree: vi.fn(),
      onInsertFont: vi.fn(),
    });
    expect((noteMenu as any).items[0].title).toBe(getCatalog("fr")["menus.syntaxTree"]);

    const fileMenu = new Menu();
    addLangscapeFileMenu(fileMenu, {
      onNewLexurgyFile: vi.fn(),
      onNewLashFile: vi.fn(),
      onNewPhonemeStats: vi.fn(),
    });
    expect((fileMenu as any).items[0].submenu.items.map((item: any) => item.title)).toEqual([
      getCatalog("fr")["menus.newLexurgyFile"],
      en["lash.newScript"],
      en["phonstats.newFile"],
    ]);

    const settingTab = new LangscapeSettingTab({
      app: {},
      manifest: { version: "1.0.5" },
      settings: { ...DEFAULT_SETTINGS },
      fontManager: { list: () => [], attachDocument: () => {}, onChange: () => () => {} },
    } as any);
    const definitions = settingTab.getSettingDefinitions();
    const fontsGroup = definitions.find((item: any) => item.type === "group");
    expect((fontsGroup as any)?.heading).toBe(getCatalog("fr")["settings.fonts.heading"]);

    const tree = parseSyntaxTreeLine("{tree: S(NP, VP)}");
    expect(tree).not.toBeNull();
    const block = renderSyntaxTree(
      tree!,
      { find: () => undefined, sampleFor: () => "" } as any,
      document,
      { onChange: () => {} }
    );
    const addBtn = block.querySelector<HTMLButtonElement>(".langscape-tree-add");
    expect(addBtn?.getAttribute("aria-label")).toBe(getCatalog("fr")["tree.addChildNode"]);

    expect(() => readRecipe("[]")).toThrow(getCatalog("fr")["recipe.error.expectedObject"]);

    const table = parseTableAt(["| A | B |", "| --- | --- |", "| 1 | 2 |"], 0);
    expect(table).not.toBeNull();
    const mergeErr = mergeDirectionally(table!, 1, 0, "left");
    expect(mergeErr.ok).toBe(false);
    if (!mergeErr.ok) {
      expect(mergeErr.reason).toBe(getCatalog("fr")["table.error.noCellLeft"]);
    }
  });
});
