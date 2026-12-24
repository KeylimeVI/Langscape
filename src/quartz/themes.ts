export type SitePlan = "free" | "paid";

export interface ThemePresetSummary {
  id: string;
  name: string;
  tagline: string;
  swatches: [string, string, string];
  hasBackground?: boolean;
  hasAnimation?: boolean;
}

export type DefaultColorMode = "" | "light" | "dark";

export interface SiteTheme {
  preset: string;
  accentColor: string;
  backgroundColor: string;
  backgroundImage: string;
  customCss: string;
  hideWatermark: boolean;
  defaultMode: DefaultColorMode;
}

export const CUSTOM_CSS_LIMIT = 16_384;
export const THEME_BG_LIMIT = 4_000_000;

export const EMPTY_THEME: SiteTheme = {
  preset: "",
  accentColor: "",
  backgroundColor: "",
  backgroundImage: "",
  customCss: "",
  hideWatermark: false,
  defaultMode: "",
};

export const DEFAULT_THEME_PRESETS: ThemePresetSummary[] = [
  {
    id: "vellum-codex",
    name: "Vellum Codex",
    tagline: "Warm parchment, rubric crimson accents, and archival serif headings.",
    swatches: ["#f6f0e1", "#2c221a", "#9b2c2c"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "atlas-cartography",
    name: "Atlas Cartography",
    tagline: "Ivory fieldwork chart paper, coordinate graticules, and verdigris-copper accents.",
    swatches: ["#f7f5ed", "#132230", "#116672"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "botanical-herbarium",
    name: "Botanical Herbarium",
    tagline: "Sage-linen journal sheets framed by real mossy forest flora and botanical serifs.",
    swatches: ["#f3f6ef", "#17261b", "#286442"],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: "desert-astrolabe",
    name: "Desert Astrolabe",
    tagline: "Warm sandstone and obsidian night-sky codex with dunes and brass glow accents.",
    swatches: ["#f8f0e2", "#22180f", "#8c5712"],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: "nordic-slate",
    name: "Nordic Slate",
    tagline: "Cool mist monograph, frosted fjord sidebars, glacial blue accents, and crisp focus motion.",
    swatches: ["#f4f7fa", "#111c29", "#1a5f91"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "celestial-observatory",
    name: "Celestial Observatory",
    tagline: "Starlight indigo, astrolabe gold, and a real Hubble Carina Nebula backdrop.",
    swatches: ["#f4f5fb", "#141a33", "#334ea8"],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: "kyoto-ink",
    name: "Kyoto Ink",
    tagline: "Warm washi rice-paper, deep sumi charcoal, vermilion hanko-seal accents, and brush-stroke links.",
    swatches: ["#f7f4ec", "#161411", "#c23b22"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "solarpunk-atelier",
    name: "Solarpunk Atelier",
    tagline: "Sunlit botanical greenhouse gradients, frosted translucent glass, and spring-eased motion.",
    swatches: ["#f1faf4", "#0f261e", "#177856"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "linguist-terminal",
    name: "Linguist’s Terminal",
    tagline: "Precision phonology workbench with IBM Plex Mono, dot-grid backdrop, and phosphor focus glow.",
    swatches: ["#f4f7f9", "#0d1820", "#0b6e78"],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: "terracotta-folio",
    name: "Terracotta Folio",
    tagline: "Sun-baked linen, burnt sienna & cobalt accents, framed by real Mediterranean limestone.",
    swatches: ["#f7f0e4", "#1f140f", "#b54724"],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: "atreides",
    name: "Atreides",
    tagline: "Charcoal slate, deep House Atreides pine-teal, burnished champagne-gold foil, and imperial charter hairlines.",
    swatches: ["#050607", "#1a3129", "#c4b08b"],
    hasBackground: false,
    hasAnimation: true,
  },
];

export function isValidHexColor(value: string): boolean {
  return /^#[0-9a-f]{6}$/i.test(value);
}

export function normalizeTheme(raw: unknown): SiteTheme {
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) return { ...EMPTY_THEME };
  const input = raw as Record<string, unknown>;
  const preset = typeof input.preset === "string" && /^[a-z][a-z0-9-]{1,40}$/.test(input.preset) ? input.preset : "";
  const accentColor = typeof input.accentColor === "string" && isValidHexColor(input.accentColor) ? input.accentColor : "";
  const backgroundColor = typeof input.backgroundColor === "string" && isValidHexColor(input.backgroundColor) ? input.backgroundColor : "";
  const backgroundImage = typeof input.backgroundImage === "string" ? input.backgroundImage : "";
  const customCss = typeof input.customCss === "string" ? input.customCss.slice(0, CUSTOM_CSS_LIMIT) : "";
  const hideWatermark = input.hideWatermark === true;
  const defaultMode: DefaultColorMode = input.defaultMode === "light" || input.defaultMode === "dark" ? input.defaultMode : "";
  return { preset, accentColor, backgroundColor, backgroundImage, customCss, hideWatermark, defaultMode };
}

export function hasCustomTheme(theme: SiteTheme): boolean {
  return Boolean(
    theme.preset ||
    theme.accentColor ||
    theme.backgroundColor ||
    theme.backgroundImage ||
    theme.customCss.trim() ||
    theme.hideWatermark ||
    theme.defaultMode
  );
}
