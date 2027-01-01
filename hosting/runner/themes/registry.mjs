import { PRESETS_A } from './batch-a.mjs';
import { PRESETS_B } from './batch-b.mjs';
import { ATREIDES_PRESET } from './atreides.mjs';

export const THEME_PRESETS = [...PRESETS_A, ...PRESETS_B, ATREIDES_PRESET];

export const THEME_PRESET_MAP = new Map(THEME_PRESETS.map(preset => [preset.id, preset]));

export const THEME_PRESET_SUMMARIES = THEME_PRESETS.map(({ id, name, tagline, swatches, assets, css }) => ({
  id,
  name,
  tagline,
  swatches,
  hasBackground: assets.some(file => /\.(?:webp|png|jpe?g|avif)$/i.test(file)),
  hasAnimation: /@keyframes\b/.test(css),
}));

export function getThemePreset(id) {
  return typeof id === 'string' ? THEME_PRESET_MAP.get(id) ?? null : null;
}
