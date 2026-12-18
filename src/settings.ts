import type { TreeAlignment } from "./trees/render";
import type { CustomFontConfig } from "./fonts/manager";
import { FONT_DIRECTIONS, type FontDirection } from "./fonts/css";

export interface LangscapeSettings {
  // Fonts
  fontNicknames: Record<string, string>;
  fontAliases: Record<string, string>;
  fontDirections: Record<string, FontDirection>;
  fontDisableHeaderBold: Record<string, boolean>;
  customFonts: CustomFontConfig[];

  // Audio
  audioFolder: string;

  treeAlignment: TreeAlignment;

  // Lexurgy
  javaPath: string;
  lexurgyPath: string;

  // Sound-change test bench
  traceByDefault: boolean;
  lexurgyPanelWidth: number;
  lashPanelWidth: number;
  lashEditorMode: "code" | "visual";
  lashSkipOverwriteWarning: boolean;
  lashConfirmedScripts: string[];
  testWords: Record<string, string>;
}

export const DEFAULT_SETTINGS: LangscapeSettings = {
  fontNicknames: {},
  fontAliases: {},
  fontDirections: {},
  fontDisableHeaderBold: {},
  customFonts: [],

  audioFolder: "Audio",

  treeAlignment: "center",
  javaPath: "",
  lexurgyPath: "",

  traceByDefault: false,
  lexurgyPanelWidth: 390,
  lashPanelWidth: 390,
  lashEditorMode: "code",
  lashSkipOverwriteWarning: false,
  lashConfirmedScripts: [],
  testWords: {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function stringMap(value: unknown): Record<string, string> {
  if (!isRecord(value)) return {};
  const result: Record<string, string> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string") result[key] = entry;
  }
  return result;
}

function fontDirectionMap(value: unknown): Record<string, FontDirection> {
  if (!isRecord(value)) return {};
  const valid = new Set<string>(FONT_DIRECTIONS);
  const result: Record<string, FontDirection> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (typeof entry === "string" && valid.has(entry) && entry !== "ltr") {
      result[key] = entry as FontDirection;
    }
  }
  return result;
}

function booleanTrueMap(value: unknown): Record<string, boolean> {
  if (!isRecord(value)) return {};
  const result: Record<string, boolean> = {};
  for (const [key, entry] of Object.entries(value)) {
    if (entry === true) result[key] = true;
  }
  return result;
}

export function mergeSettings(raw: unknown): LangscapeSettings {
  const loaded = isRecord(raw) ? raw : undefined;
  return {
    ...DEFAULT_SETTINGS,
    audioFolder:
      typeof loaded?.audioFolder === "string"
        ? loaded.audioFolder.trim()
        : DEFAULT_SETTINGS.audioFolder,
    javaPath: typeof loaded?.javaPath === "string" ? loaded.javaPath : DEFAULT_SETTINGS.javaPath,
    lexurgyPath:
      typeof loaded?.lexurgyPath === "string" ? loaded.lexurgyPath : DEFAULT_SETTINGS.lexurgyPath,
    traceByDefault:
      typeof loaded?.traceByDefault === "boolean"
        ? loaded.traceByDefault
        : DEFAULT_SETTINGS.traceByDefault,
    treeAlignment: loaded?.treeAlignment === "left" ? "left" : "center",
    lexurgyPanelWidth:
      typeof loaded?.lexurgyPanelWidth === "number" && Number.isFinite(loaded.lexurgyPanelWidth)
        ? Math.max(280, loaded.lexurgyPanelWidth)
        : DEFAULT_SETTINGS.lexurgyPanelWidth,
    lashPanelWidth:
      typeof loaded?.lashPanelWidth === "number" && Number.isFinite(loaded.lashPanelWidth)
        ? Math.max(280, loaded.lashPanelWidth)
        : DEFAULT_SETTINGS.lashPanelWidth,
    lashEditorMode: loaded?.lashEditorMode === "visual" ? "visual" : "code",
    lashSkipOverwriteWarning:
      typeof loaded?.lashSkipOverwriteWarning === "boolean"
        ? loaded.lashSkipOverwriteWarning
        : DEFAULT_SETTINGS.lashSkipOverwriteWarning,
    lashConfirmedScripts: Array.isArray(loaded?.lashConfirmedScripts)
      ? [
          ...new Set(
            loaded.lashConfirmedScripts.filter(
              (entry): entry is string => typeof entry === "string" && entry.trim().length > 0
            )
          ),
        ]
      : [],
    fontNicknames: { ...DEFAULT_SETTINGS.fontNicknames, ...stringMap(loaded?.fontNicknames) },
    fontAliases: { ...DEFAULT_SETTINGS.fontAliases, ...stringMap(loaded?.fontAliases) },
    fontDirections: {
      ...DEFAULT_SETTINGS.fontDirections,
      ...fontDirectionMap(loaded?.fontDirections),
    },
    fontDisableHeaderBold: {
      ...DEFAULT_SETTINGS.fontDisableHeaderBold,
      ...booleanTrueMap(loaded?.fontDisableHeaderBold),
    },
    testWords: { ...DEFAULT_SETTINGS.testWords, ...stringMap(loaded?.testWords) },
    customFonts: Array.isArray(loaded?.customFonts)
      ? loaded.customFonts
          .filter((font): font is Record<string, unknown> => isRecord(font))
          .map((font, index) => ({
            id: typeof font.id === "string" ? font.id : `font-${index}`,
            name: typeof font.name === "string" ? font.name : "",
            path: typeof font.path === "string" ? font.path : undefined,
            url: typeof font.url === "string" ? font.url : undefined,
            enabled: font.enabled !== false,
            sample: typeof font.sample === "string" ? font.sample : undefined,
          }))
      : [],
  };
}
