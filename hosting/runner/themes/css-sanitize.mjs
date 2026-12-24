// Sanitize paid-tier custom CSS and assemble static/theme.css for hosted sites.
// Served under strict CSP (style-src 'self'; img-src 'self' data:; font-src 'self' data:).
// User custom CSS is stripped of comments, external/@import directives, url()/image-set(),
// legacy script bindings, and escape-obfuscated attempts to reintroduce them.

import { OBSIDIAN_DEFAULT_CSS } from './obsidian-default.mjs';

export const CUSTOM_CSS_LIMIT = 16_384;

const FORBIDDEN_DECODED = /(?:@import|@charset|@namespace|url\s*\(|image-set\s*\(|expression\s*\(|javascript\s*:|vbscript\s*:|behavior\s*:|-moz-binding|<\/style)/i;

function decodeCssEscapes(css) {
  return css
    .replace(/\\([0-9a-fA-F]{1,6})[ \t\r\n\f]?/g, (_, hex) => {
      const code = Number.parseInt(hex, 16);
      if (!Number.isFinite(code) || code <= 0 || code > 0x10ffff) return '';
      return String.fromCodePoint(code);
    })
    .replace(/\\([^\n\r\f0-9a-fA-F])/g, '$1');
}

function stripForbiddenAtRules(css) {
  let out = '';
  let i = 0;
  const n = css.length;
  while (i < n) {
    if (css[i] === '@') {
      const slice = css.slice(i);
      const match = /^@(?:import|charset|namespace)\b/i.exec(slice);
      if (match) {
        let j = i + match[0].length;
        let quote = '';
        while (j < n) {
          const ch = css[j];
          if (quote) {
            if (ch === '\\') { j += 2; continue; }
            if (ch === quote) quote = '';
          } else {
            if (ch === '"' || ch === "'") quote = ch;
            else if (ch === ';') { j++; break; }
            else if (ch === '{' || ch === '}') break;
          }
          j++;
        }
        i = j;
        continue;
      }
    }
    out += css[i++];
  }
  return out;
}

function stripFunctionCall(css, fnName) {
  const re = new RegExp(`\\b${fnName}\\s*\\(`, 'ig');
  let out = '';
  let last = 0;
  let match;
  while ((match = re.exec(css)) !== null) {
    out += css.slice(last, match.index);
    let i = re.lastIndex;
    let depth = 1;
    let quote = '';
    while (i < css.length && depth > 0) {
      const ch = css[i];
      if (quote) {
        if (ch === '\\') { i += 2; continue; }
        if (ch === quote) quote = '';
      } else {
        if (ch === '"' || ch === "'") quote = ch;
        else if (ch === '(') depth++;
        else if (ch === ')') depth--;
      }
      i++;
    }
    out += 'none';
    last = i;
    re.lastIndex = i;
  }
  return out + css.slice(last);
}

export function sanitizeCustomCss(raw) {
  if (typeof raw !== 'string') return '';
  if (raw.length > CUSTOM_CSS_LIMIT) return '';
  // Normalize newlines; reject NUL and non-whitespace control characters.
  const normalized = raw.replace(/\r\n?/g, '\n').replace(/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/g, '');
  if (!normalized.trim()) return '';

  // Remove CSS block comments and HTML comment markers first.
  let cleaned = normalized
    .replace(/\/\*[\s\S]*?(?:\*\/|$)/g, '')
    .replace(/<!--|-->/g, '')
    .replace(/<\/style/gi, '');

  // Remove @import / @charset / @namespace directives.
  cleaned = stripForbiddenAtRules(cleaned);

  // Neutralize url(...) / image-set(...) / expression(...) calls.
  cleaned = stripFunctionCall(cleaned, 'url');
  cleaned = stripFunctionCall(cleaned, 'image-set');
  cleaned = stripFunctionCall(cleaned, 'expression');

  // Remove any remaining lines/declarations mentioning legacy script vectors.
  cleaned = cleaned
    .replace(/(?:behavior|-moz-binding)\s*:[^;{}]*;?/gi, '')
    .replace(/(?:javascript|vbscript)\s*:[^;{}]*;?/gi, '');

  // Defense-in-depth: decode CSS backslash escapes and verify no obfuscated forbidden tokens remain.
  const decoded = decodeCssEscapes(cleaned);
  if (FORBIDDEN_DECODED.test(decoded)) {
    // Drop lines containing backslash-obfuscated forbidden constructs.
    const safeLines = cleaned.split('\n').filter(line => !FORBIDDEN_DECODED.test(decodeCssEscapes(line)));
    cleaned = safeLines.join('\n');
    if (FORBIDDEN_DECODED.test(decodeCssEscapes(cleaned))) return '';
  }

  return cleaned.trim();
}

function parseHex(hex) {
  const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex ?? '');
  if (!m) return null;
  return [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)];
}

function toHex(r, g, b) {
  const clamp = v => Math.max(0, Math.min(255, Math.round(v)));
  return '#' + [r, g, b].map(v => clamp(v).toString(16).padStart(2, '0')).join('');
}

function mixRgb(a, b, ratio) {
  return [
    a[0] + (b[0] - a[0]) * ratio,
    a[1] + (b[1] - a[1]) * ratio,
    a[2] + (b[2] - a[2]) * ratio,
  ];
}

function luminance([r, g, b]) {
  const lin = c => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * lin(r) + 0.7152 * lin(g) + 0.0722 * lin(b);
}

function buildAccentOverrides(accentColor) {
  const rgb = parseHex(accentColor);
  if (!rgb) return '';
  const lum = luminance(rgb);
  const lightSecondary = accentColor;
  const lightTertiary = toHex(...mixRgb(rgb, lum > 0.45 ? [0, 0, 0] : [255, 255, 255], 0.22));
  const lightHighlight = `rgba(${rgb[0]}, ${rgb[1]}, ${rgb[2]}, 0.14)`;

  // Keep dark-mode accent legible if the user selected a very dark hue.
  const darkRgb = lum < 0.2 ? mixRgb(rgb, [255, 255, 255], 0.42) : rgb;
  const darkSecondary = toHex(...darkRgb);
  const darkTertiary = toHex(...mixRgb(darkRgb, [255, 255, 255], 0.22));
  const darkHighlight = `rgba(${Math.round(darkRgb[0])}, ${Math.round(darkRgb[1])}, ${Math.round(darkRgb[2])}, 0.22)`;

  return [
    `:root { --secondary: ${lightSecondary}; --tertiary: ${lightTertiary}; --highlight: ${lightHighlight}; }`,
    `:root[saved-theme="dark"] { --secondary: ${darkSecondary}; --tertiary: ${darkTertiary}; --highlight: ${darkHighlight}; }`,
  ].join('\n');
}

function buildBackgroundColorOverrides(backgroundColor) {
  const rgb = parseHex(backgroundColor);
  if (!rgb) return '';
  const lum = luminance(rgb);
  const isDark = lum < 0.28;
  const lightBorder = toHex(...mixRgb(rgb, isDark ? [255, 255, 255] : [0, 0, 0], 0.14));
  const sidebarBg = toHex(...mixRgb(rgb, isDark ? [255, 255, 255] : [0, 0, 0], 0.04));
  const surfaceAlt = toHex(...mixRgb(rgb, isDark ? [255, 255, 255] : [0, 0, 0], 0.03));

  const rules = [
    `:root { --light: ${backgroundColor}; --lightgray: ${lightBorder}; --obs-sidebar-bg: ${sidebarBg}; --obs-surface-alt: ${surfaceAlt}; --obs-border: ${lightBorder};${isDark ? ' --dark: #f0f0f0; --darkgray: #dadada; --gray: #999999;' : ''} }`,
    `html, body { background-color: var(--light); background-image: none; }`,
  ];
  if (isDark) {
    rules.push(`:root[saved-theme="dark"] { --light: ${backgroundColor}; --lightgray: ${lightBorder}; --obs-sidebar-bg: ${sidebarBg}; --obs-surface-alt: ${surfaceAlt}; --obs-border: ${lightBorder}; }`);
  } else {
    const darkBg = toHex(...mixRgb([30, 30, 30], rgb, 0.12));
    const darkBorder = toHex(...mixRgb([54, 54, 54], rgb, 0.1));
    const darkSidebar = toHex(...mixRgb([38, 38, 38], rgb, 0.12));
    const darkSurface = toHex(...mixRgb([36, 36, 36], rgb, 0.1));
    rules.push(`:root[saved-theme="dark"] { --light: ${darkBg}; --lightgray: ${darkBorder}; --obs-sidebar-bg: ${darkSidebar}; --obs-surface-alt: ${darkSurface}; --obs-border: ${darkBorder}; }`);
  }
  return rules.join('\n');
}

function buildBackgroundImageOverrides(bgFilename) {
  if (!bgFilename || !/^theme-bg\.(?:png|jpe?g|webp|avif|gif)$/i.test(bgFilename)) return '';
  return [
    `body {`,
    `  background-image: url("./${bgFilename}");`,
    `  background-size: cover;`,
    `  background-position: center center;`,
    `  background-attachment: fixed;`,
    `  background-repeat: no-repeat;`,
    `}`,
    `.page > #quartz-body .center,`,
    `.page > #quartz-body .sidebar.left,`,
    `.page > #quartz-body .sidebar.right {`,
    `  background: color-mix(in srgb, var(--light) 88%, transparent);`,
    `  backdrop-filter: blur(8px);`,
    `  -webkit-backdrop-filter: blur(8px);`,
    `  border-radius: 12px;`,
    `}`,
    `.page > #quartz-body .center {`,
    `  padding: 1.25rem 1.75rem 2rem;`,
    `  margin-top: 0.75rem;`,
    `  box-shadow: 0 4px 24px rgba(0, 0, 0, 0.08);`,
    `}`,
  ].join('\n');
}

export function buildThemeCss(theme, preset, bgFilename = '') {
  const parts = [];
  if (preset?.css) {
    parts.push(`/* Langscape theme preset: ${preset.id} */\n${preset.css}`);
  } else {
    parts.push(OBSIDIAN_DEFAULT_CSS.trim());
  }
  if (theme?.accentColor) {
    const accentCss = buildAccentOverrides(theme.accentColor);
    if (accentCss) parts.push(`/* Custom accent color */\n${accentCss}`);
  }
  if (bgFilename) {
    const bgImgCss = buildBackgroundImageOverrides(bgFilename);
    if (bgImgCss) parts.push(`/* Custom background image */\n${bgImgCss}`);
  } else if (theme?.backgroundColor) {
    const bgColorCss = buildBackgroundColorOverrides(theme.backgroundColor);
    if (bgColorCss) parts.push(`/* Custom background color */\n${bgColorCss}`);
  }
  if (theme?.customCss) {
    const safeCss = sanitizeCustomCss(theme.customCss);
    if (safeCss) parts.push(`/* Custom CSS */\n${safeCss}`);
  }
  return parts.length ? `${parts.join('\n\n')}\n` : '';
}
