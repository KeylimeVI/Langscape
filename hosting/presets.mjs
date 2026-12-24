// Zero-dependency preset summary list shared by the Cloudflare Worker API.
// Must stay in sync with hosting/runner/themes/registry.mjs.
export const THEME_PRESET_SUMMARIES = [
  {
    id: 'vellum-codex',
    name: 'Vellum Codex',
    tagline: 'Warm parchment, rubric crimson accents, and archival serif headings.',
    swatches: ['#f6f0e1', '#2c221a', '#9b2c2c'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'atlas-cartography',
    name: 'Atlas Cartography',
    tagline: 'Ivory fieldwork chart paper, coordinate graticules, and verdigris-copper accents.',
    swatches: ['#f7f5ed', '#132230', '#116672'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'botanical-herbarium',
    name: 'Botanical Herbarium',
    tagline: 'Sage-linen journal sheets framed by real mossy forest flora and botanical serifs.',
    swatches: ['#f3f6ef', '#17261b', '#286442'],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: 'desert-astrolabe',
    name: 'Desert Astrolabe',
    tagline: 'Warm sandstone and obsidian night-sky codex with dunes and brass glow accents.',
    swatches: ['#f8f0e2', '#22180f', '#8c5712'],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    tagline: 'Cool mist monograph, frosted fjord sidebars, glacial blue accents, and crisp focus motion.',
    swatches: ['#f4f7fa', '#111c29', '#1a5f91'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'celestial-observatory',
    name: 'Celestial Observatory',
    tagline: 'Starlight indigo, astrolabe gold, and a real Hubble Carina Nebula backdrop.',
    swatches: ['#f4f5fb', '#141a33', '#334ea8'],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: 'kyoto-ink',
    name: 'Kyoto Ink',
    tagline: 'Warm washi rice-paper, deep sumi charcoal, vermilion hanko-seal accents, and brush-stroke links.',
    swatches: ['#f7f4ec', '#161411', '#c23b22'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'solarpunk-atelier',
    name: 'Solarpunk Atelier',
    tagline: 'Sunlit botanical greenhouse gradients, frosted translucent glass, and spring-eased motion.',
    swatches: ['#f1faf4', '#0f261e', '#177856'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'linguist-terminal',
    name: 'Linguist’s Terminal',
    tagline: 'Precision phonology workbench with IBM Plex Mono, dot-grid backdrop, and phosphor focus glow.',
    swatches: ['#f4f7f9', '#0d1820', '#0b6e78'],
    hasBackground: false,
    hasAnimation: true,
  },
  {
    id: 'terracotta-folio',
    name: 'Terracotta Folio',
    tagline: 'Sun-baked linen, burnt sienna & cobalt accents, framed by real Mediterranean limestone.',
    swatches: ['#f7f0e4', '#1f140f', '#b54724'],
    hasBackground: true,
    hasAnimation: true,
  },
  {
    id: 'atreides',
    name: 'Atreides',
    tagline: 'Charcoal slate, deep House Atreides pine-teal, burnished champagne-gold foil, and imperial charter hairlines.',
    swatches: ['#050607', '#1a3129', '#c4b08b'],
    hasBackground: false,
    hasAnimation: true,
  },
];

const PRESET_IDS = new Set(THEME_PRESET_SUMMARIES.map(p => p.id));

function normalizeBackgroundImage(raw) {
  if (typeof raw !== 'string') return '';
  const trimmed = raw.trim().replace(/\\/g, '/').replace(/^\/+/, '');
  if (!trimmed || trimmed.length > 256 || /[\x00-\x1f\x7f?#<>:"|*]/.test(trimmed)) return '';
  if (trimmed.split('/').some(seg => !seg || seg === '.' || seg === '..')) return '';
  if (!/\.(?:png|jpe?g|webp|avif|gif)$/i.test(trimmed)) return '';
  return trimmed;
}

export function normalizeStoredTheme(raw) {
  let obj = raw;
  if (typeof raw === 'string') {
    try { obj = JSON.parse(raw); } catch { obj = null; }
  }
  if (!obj || typeof obj !== 'object' || Array.isArray(obj)) {
    return { preset: '', accentColor: '', backgroundColor: '', backgroundImage: '', customCss: '', hideWatermark: false, defaultMode: '' };
  }
  const preset = typeof obj.preset === 'string' && PRESET_IDS.has(obj.preset) ? obj.preset : '';
  const accentColor = typeof obj.accentColor === 'string' && /^#[0-9a-f]{6}$/i.test(obj.accentColor) ? obj.accentColor : '';
  const backgroundColor = typeof obj.backgroundColor === 'string' && /^#[0-9a-f]{6}$/i.test(obj.backgroundColor) ? obj.backgroundColor : '';
  const backgroundImage = normalizeBackgroundImage(obj.backgroundImage);
  const customCss = typeof obj.customCss === 'string' && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(obj.customCss)
    ? obj.customCss.slice(0, 16_384)
    : '';
  const hideWatermark = obj.hideWatermark === true;
  const defaultMode = obj.defaultMode === 'light' || obj.defaultMode === 'dark' ? obj.defaultMode : '';
  return { preset, accentColor, backgroundColor, backgroundImage, customCss, hideWatermark, defaultMode };
}

export function filterThemeForPlan(raw, plan = 'free') {
  const normalized = normalizeStoredTheme(raw);
  if (plan === 'paid') return normalized;
  return {
    preset: '',
    accentColor: normalized.accentColor,
    backgroundColor: normalized.backgroundColor,
    backgroundImage: '',
    customCss: '',
    hideWatermark: false,
    defaultMode: normalized.defaultMode,
  };
}

export function hasPaidOnlyThemeOptions(raw) {
  const normalized = normalizeStoredTheme(raw);
  return Boolean(
    normalized.preset ||
    normalized.backgroundImage ||
    normalized.customCss.trim() ||
    normalized.hideWatermark,
  );
}
