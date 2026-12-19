import { crc32 } from 'node:zlib';
import { parse } from 'yaml';

export const INPUT_LIMIT = 10_000_000;
export const OUTPUT_LIMIT = 20 * 1024 * 1024;
export const FILE_LIMIT = 750;
export const MEDIA = /\.(?:png|jpe?g|gif|webp|avif|bmp|mp3|wav|webm|ogg|m4a|flac|3gp)$/i;
export const VIEW = /\.(?:base|phonstats|lash|lsc)$/i;
export const FONT = /\.(?:ttf|ttc|otf|woff2?)$/i;
export const THEME_BG = /^langscape-theme\/bg\.(?:png|jpe?g|webp|avif|gif)$/i;
export const THEME_BG_LIMIT = 4_000_000;
export const CUSTOM_CSS_LIMIT = 16_384;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export class InvalidExport extends Error {}
function requireValid(ok) {
  if (!ok) throw new InvalidExport();
}

export function validBaseUrl(value) {
  if (!value || value.length > 512 || !/^[a-z0-9.-]+(?::[0-9]{1,5})?(?:\/[a-z0-9_-]+)*$/i.test(value)) return false;
  try {
    const url = new URL(`https://${value}`);
    return url.port !== '0' && url.hostname.split('.').every(label =>
      /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/i.test(label));
  } catch { return false; }
}

export function validTitle(value) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= 80 && !/[\x00-\x1f\x7f]/.test(value);
}

export function validPlan(value) {
  return value === 'free' || value === 'paid';
}

export function validHexColor(value) {
  return typeof value === 'string' && /^#[0-9a-f]{6}$/i.test(value);
}

export function validPath(path) {
  const parts = path.split('/');
  return Buffer.byteLength(path) <= 768 && parts.length <= 32 && !/[\x00-\x1f\x7f\\:?#%<>"|*]/.test(path) &&
    parts.every(part => part.trim() && !part.startsWith('.') && !part.endsWith('.') &&
      !/^(node_modules|__proto__|constructor|prototype)$/i.test(part) && Buffer.byteLength(part) <= 240);
}

// Accept only fflate's level:0 subset. Check BOTH headers, offsets and CRCs;
// never ask an inflater or generic archive extractor to process untrusted data.
function storedEntries(buf) {
  const end = buf.length - 22;
  const u16 = i => buf.readUInt16LE(i);
  const u32 = i => buf.readUInt32LE(i);
  requireValid(buf.length <= INPUT_LIMIT && end >= 0 && u32(end) === 0x06054b50 &&
    u32(end + 4) === 0 && u16(end + 20) === 0);
  const count = u16(end + 10);
  const start = u32(end + 16);
  requireValid(count <= FILE_LIMIT && count === u16(end + 8) && start + u32(end + 12) === end);
  const files = new Map();
  const names = new Set();
  let local = 0;
  let dir = start;
  for (let i = 0; i < count; i++) {
    requireValid(dir + 46 <= end && local + 30 <= start && u32(dir) === 0x02014b50 &&
      u32(local) === 0x04034b50 && u32(dir + 42) === local);
    const size = u32(dir + 20);
    const length = u16(dir + 28);
    const data = local + 30 + length;
    const name = buf.subarray(dir + 46, dir + 46 + length);
    requireValid(dir + 46 + length <= end && data + size <= start &&
      [0, 0x800].includes(u16(dir + 8)) && u16(dir + 10) === 0 && size === u32(dir + 24) &&
      buf.subarray(dir + 6, dir + 32).equals(buf.subarray(local + 4, local + 30)) &&
      u32(dir + 30) === 0 && u32(dir + 34) === 0 && u32(dir + 38) === 0 &&
      name.equals(buf.subarray(local + 30, data)));
    const path = utf8.decode(name);
    const key = path.normalize('NFC').toLowerCase();
    requireValid(validPath(path) && !names.has(key) && (path === 'langscape.json' || path === 'langscape-theme.json' ||
      THEME_BG.test(path) ||
      (path.startsWith('content/') && (path.endsWith('.md') || MEDIA.test(path) || VIEW.test(path))) ||
      (path.startsWith('langscape-fonts/') && FONT.test(path))));
    const bytes = buf.subarray(data, data + size);
    requireValid(crc32(bytes) === u32(dir + 16));
    names.add(key);
    files.set(path, bytes);
    local = data + size;
    dir += 46 + length;
  }
  requireValid(local === start && dir === end && files.has('content/index.md') && files.has('langscape.json'));
  return files;
}

function exactKeys(obj, allowed) {
  return obj && typeof obj === 'object' && !Array.isArray(obj) && Object.keys(obj).every(k => allowed.includes(k));
}

function settings(files) {
  const config = JSON.parse(utf8.decode(files.get('langscape.json')));
  requireValid(exactKeys(config, ['fonts', 'treeAlignment']) && ['center', 'left'].includes(config.treeAlignment) &&
    Array.isArray(config.fonts));
  const unclaimed = new Set([...files.keys()].filter(name => name.startsWith('langscape-fonts/')));
  for (const font of config.fonts) {
    requireValid(exactKeys(font, ['path', 'alias', 'nickname', 'direction', 'disableHeaderBold']) &&
      unclaimed.delete(font.path) && (font.disableHeaderBold === undefined || typeof font.disableHeaderBold === 'boolean') &&
      [undefined, 'ltr', 'rtl', 'rtl-native', 'vertical-rl', 'vertical-lr'].includes(font.direction));
    for (const text of [font.alias, font.nickname]) {
      requireValid(text === undefined || (typeof text === 'string' && text.length <= 256 && !/[\x00-\x1f\\";{}<>]/.test(text)));
    }
  }
  requireValid(!unclaimed.size);
  return config;
}

const BLOCKED_FRONTMATTER = new Set([
  'publish', 'draft', 'private', 'password', 'permalink', 'aliases', 'alias',
  'redirect', 'redirects', 'cssclasses', 'cssclass', 'comments', 'layout',
  'frame', 'slug', 'url', 'canonical', 'encrypted', 'unlisted',
  '__proto__', 'constructor', 'prototype',
]);

function safeFrontmatterScalar(value) {
  if (typeof value === 'string') {
    if (/[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) return undefined;
    return value.slice(0, 512);
  }
  if (typeof value === 'number') return Number.isFinite(value) ? value : undefined;
  if (typeof value === 'boolean') return value;
  if (value instanceof Date && Number.isFinite(value.getTime())) return value.toISOString().slice(0, 10);
  return undefined;
}

function publishedNote(bytes) {
  const text = utf8.decode(bytes).replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  const header = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  requireValid(header && header[1].length <= 65536);
  const data = parse(header[1], { maxAliasCount: 0, logLevel: 'error' });
  requireValid(data?.publish === true && !data.draft && !data.private && !data.password);
  // Forward safe scalar/list user properties for Obsidian Bases & Phonstats while
  // blocking Quartz control keys (permalinks, aliases, redirects, passwords, cssclasses).
  const safe = { publish: true };
  let count = 0;
  for (const [key, raw] of Object.entries(data)) {
    if (count >= 64) break;
    const lower = key.toLowerCase();
    if (BLOCKED_FRONTMATTER.has(lower) || !key || key.length > 64 || /[\x00-\x1f]/.test(key)) continue;
    if (Array.isArray(raw)) {
      const list = raw.slice(0, 32).map(safeFrontmatterScalar).filter(v => v !== undefined);
      safe[key] = list;
      count++;
    } else {
      const scalar = safeFrontmatterScalar(raw);
      if (scalar !== undefined) {
        safe[key] = scalar;
        count++;
      }
    }
  }
  return `---\n${JSON.stringify(safe)}\n---\n${text.slice(header[0].length)}`;
}

function validateViewFile(path, bytes) {
  requireValid(bytes.byteLength <= 1_000_000);
  const text = utf8.decode(bytes);
  if (path.toLowerCase().endsWith('.base')) {
    const parsed = parse(text, { maxAliasCount: 0, logLevel: 'error' });
    requireValid(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
  } else if (path.toLowerCase().endsWith('.phonstats')) {
    const parsed = JSON.parse(text);
    requireValid(parsed && typeof parsed === 'object' && !Array.isArray(parsed));
  }
  return bytes;
}

function parseTheme(files) {
  const bgFiles = [...files.keys()].filter(name => THEME_BG.test(name));
  requireValid(bgFiles.length <= 1);
  if (!files.has('langscape-theme.json')) {
    requireValid(bgFiles.length === 0);
    return { theme: null, bgFile: null };
  }
  const rawBytes = files.get('langscape-theme.json');
  requireValid(rawBytes.byteLength <= 32_768);
  const raw = JSON.parse(utf8.decode(rawBytes));
  requireValid(exactKeys(raw, ['preset', 'accentColor', 'backgroundColor', 'backgroundImage', 'customCss', 'hideWatermark']));

  const preset = raw.preset === undefined ? '' : raw.preset;
  requireValid(typeof preset === 'string' && (preset === '' || /^[a-z][a-z0-9-]{1,40}$/.test(preset)));

  const accentColor = raw.accentColor === undefined ? '' : raw.accentColor;
  requireValid(typeof accentColor === 'string' && (accentColor === '' || validHexColor(accentColor)));

  const backgroundColor = raw.backgroundColor === undefined ? '' : raw.backgroundColor;
  requireValid(typeof backgroundColor === 'string' && (backgroundColor === '' || validHexColor(backgroundColor)));

  const backgroundImage = raw.backgroundImage === undefined ? '' : raw.backgroundImage;
  requireValid(typeof backgroundImage === 'string' && (backgroundImage === '' || THEME_BG.test(backgroundImage)));

  const customCss = raw.customCss === undefined ? '' : raw.customCss;
  requireValid(typeof customCss === 'string' && customCss.length <= CUSTOM_CSS_LIMIT && !/[\x00-\x08\x0b\x0c\x0e-\x1f\x7f]/.test(customCss));

  const hideWatermark = raw.hideWatermark === undefined ? false : raw.hideWatermark;
  requireValid(typeof hideWatermark === 'boolean');

  let bgFile = null;
  if (backgroundImage) {
    requireValid(bgFiles.length === 1 && bgFiles[0] === backgroundImage);
    const bytes = files.get(backgroundImage);
    requireValid(bytes && bytes.byteLength > 0 && bytes.byteLength <= THEME_BG_LIMIT);
    const ext = backgroundImage.split('.').pop().toLowerCase();
    bgFile = { filename: `theme-bg.${ext}`, bytes };
    files.delete(backgroundImage);
  } else {
    requireValid(bgFiles.length === 0);
  }
  files.delete('langscape-theme.json');

  return {
    theme: { preset, accentColor, backgroundColor, backgroundImage, customCss, hideWatermark },
    bgFile,
  };
}

export function parseExport(buf) {
  try {
    const files = storedEntries(buf);
    const config = settings(files);
    const { theme, bgFile } = parseTheme(files);
    for (const [path, data] of files) {
      if (path.endsWith('.md')) files.set(path, publishedNote(data));
      else if (VIEW.test(path)) files.set(path, validateViewFile(path, data));
    }
    return { files, config, theme, bgFile };
  } catch { throw new InvalidExport(); }
}
