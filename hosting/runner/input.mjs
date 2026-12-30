import { mkdir, open, writeFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { crc32 } from 'node:zlib';
import { parse } from 'yaml';
import { limitsForPlan } from './options.mjs';
import { isExplicitlyExcluded, isPathVisible, normalizeVisibilityList, normalizeVisibilityRule } from './visibility.mjs';

export {
  INPUT_LIMIT, OUTPUT_LIMIT, FILE_LIMIT, PAID_INPUT_LIMIT, PAID_OUTPUT_LIMIT, PAID_FILE_LIMIT,
  limitsForPlan, validBaseUrl, validTitle, validPlan,
} from './options.mjs';
export const MEDIA = /\.(?:png|jpe?g|gif|webp|avif|bmp|mp3|wav|webm|ogg|m4a|flac|3gp)$/i;
export const VIEW = /\.(?:base|phonstats|lash|lsc)$/i;
export const FONT = /\.(?:ttf|ttc|otf|woff2?)$/i;
export const THEME_BG = /^langscape-theme\/bg\.(?:png|jpe?g|webp|avif|gif)$/i;
export const THEME_BG_LIMIT = 4_000_000;
export const CUSTOM_CSS_LIMIT = 16_384;
const STREAM_CHUNK_SIZE = 1024 * 1024;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

export class InvalidExport extends Error {}
function requireValid(ok) {
  if (!ok) throw new InvalidExport();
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

function isAllowedSourcePath(path) {
  return path === 'langscape.json' || path === 'langscape-theme.json' ||
    THEME_BG.test(path) ||
    path.startsWith('content/') ||
    (path.startsWith('langscape-fonts/') && FONT.test(path));
}

// Accept only fflate's level:0 subset. Check BOTH headers, offsets and CRCs;
// never ask an inflater or generic archive extractor to process untrusted data.
function storedEntries(buf, plan = 'free') {
  const limits = limitsForPlan(plan);
  const end = buf.length - 22;
  const u16 = i => buf.readUInt16LE(i);
  const u32 = i => buf.readUInt32LE(i);
  requireValid(buf.length <= limits.inputLimit && end >= 0 && u32(end) === 0x06054b50 &&
    u32(end + 4) === 0 && u16(end + 20) === 0);
  const count = u16(end + 10);
  const start = u32(end + 16);
  requireValid(count <= limits.fileLimit && count === u16(end + 8) && start + u32(end + 12) === end);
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
    requireValid(validPath(path) && !names.has(key) && isAllowedSourcePath(path));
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

function validHomepagePath(value) {
  return typeof value === 'string' && value.length > 0 &&
    value.toLowerCase().endsWith('.md') &&
    validPath(`content/${value}`);
}

function validateConfig(rawBytes, fontPaths) {
  const config = JSON.parse(utf8.decode(rawBytes));
  requireValid(exactKeys(config, ['fonts', 'treeAlignment', 'showProperties', 'homepage']) &&
    ['center', 'left'].includes(config.treeAlignment) &&
    (config.showProperties === undefined || typeof config.showProperties === 'boolean') &&
    (config.homepage === undefined || validHomepagePath(config.homepage)) &&
    Array.isArray(config.fonts));
  const unclaimed = new Set(fontPaths);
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

function settings(files) {
  const fontPaths = [...files.keys()].filter(name => name.startsWith('langscape-fonts/'));
  return validateConfig(files.get('langscape.json'), fontPaths);
}

const BLOCKED_FRONTMATTER = new Set([
  'publish', 'draft', 'private', 'password', 'permalink', 'aliases', 'alias',
  'redirect', 'redirects', 'cssclasses', 'cssclass', 'comments', 'layout',
  'frame', 'slug', 'url', 'canonical', 'encrypted', 'unlisted',
  'quartz-properties', 'quartzproperties',
  'quartz-properties-collapse', 'quartzpropertiescollapse',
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
  const emptyHeader = /^---[ \t]*\n---[ \t]*(?:\n|$)/.exec(text);
  if (emptyHeader) return text.slice(emptyHeader[0].length);
  const header = /^---[ \t]*\n([\s\S]*?)\n---[ \t]*(?:\n|$)/.exec(text);
  if (!header) return text;
  const body = text.slice(header[0].length);
  const frontmatter = header[1];
  if (!frontmatter.trim() || frontmatter.length > 65536) return body;
  let data;
  try {
    data = parse(frontmatter, { maxAliasCount: 0, logLevel: 'error' });
  } catch {
    return body;
  }
  if (!data || typeof data !== 'object' || Array.isArray(data)) return body;
  // Forward safe scalar/list user properties for Obsidian Bases & Phonstats while
  // blocking Quartz control keys (permalinks, aliases, redirects, passwords, cssclasses).
  const safe = {};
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
  return count ? `---\n${JSON.stringify(safe)}\n---\n${body}` : body;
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

function validateThemeConfig(rawBytes, bgPaths) {
  requireValid(rawBytes.byteLength <= 32_768);
  const raw = JSON.parse(utf8.decode(rawBytes));
  requireValid(exactKeys(raw, ['preset', 'accentColor', 'backgroundColor', 'backgroundImage', 'customCss', 'hideWatermark', 'defaultMode']));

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

  const defaultMode = raw.defaultMode === undefined ? '' : raw.defaultMode;
  requireValid(defaultMode === '' || defaultMode === 'light' || defaultMode === 'dark');

  if (backgroundImage) {
    requireValid(bgPaths.length === 1 && bgPaths[0] === backgroundImage);
  } else {
    requireValid(bgPaths.length === 0);
  }
  return { preset, accentColor, backgroundColor, backgroundImage, customCss, hideWatermark, defaultMode };
}

export function validateBuildOverride(raw) {
  requireValid(exactKeys(raw, ['include', 'exclude', 'homepage', 'showProperties', 'theme', 'keepBackground']));
  const override = {};
  for (const key of ['include', 'exclude']) {
    if (raw[key] === undefined) continue;
    const rules = normalizeVisibilityList(raw[key]);
    requireValid(rules !== null);
    override[key] = rules;
  }
  for (const key of ['showProperties', 'keepBackground']) {
    if (raw[key] === undefined) continue;
    requireValid(typeof raw[key] === 'boolean');
    override[key] = raw[key];
  }
  if (raw.homepage !== undefined) {
    requireValid(typeof raw.homepage === 'string' && !/[\p{Cc}\p{Cs}]/u.test(raw.homepage));
    const homepage = raw.homepage.trim().replace(/\\/g, '/').replace(/\/{2,}/g, '/').replace(/^\//, '');
    requireValid(homepage === '' || validHomepagePath(homepage));
    override.homepage = homepage;
  }
  if (raw.theme !== undefined) {
    requireValid(raw.theme && typeof raw.theme === 'object' && !Array.isArray(raw.theme));
    const image = raw.theme.backgroundImage === undefined ? '' : normalizeVisibilityRule(raw.theme.backgroundImage);
    requireValid(image === '' || (typeof image === 'string' && validPath(image) && /\.(?:png|jpe?g|webp|avif|gif)$/i.test(image)));
    // The override names the vault image, but only the validated asset in the
    // original export may be used as a background. Validate the other fields now.
    const candidate = Buffer.from(JSON.stringify({ ...raw.theme, backgroundImage: '' }));
    override.theme = { ...validateThemeConfig(candidate, []), backgroundImage: image };
  }
  return override;
}

function parseTheme(files) {
  const bgFiles = [...files.keys()].filter(name => THEME_BG.test(name));
  requireValid(bgFiles.length <= 1);
  if (!files.has('langscape-theme.json')) {
    requireValid(bgFiles.length === 0);
    return { theme: null, bgFile: null };
  }
  const theme = validateThemeConfig(files.get('langscape-theme.json'), bgFiles);
  let bgFile = null;
  if (theme.backgroundImage) {
    const bytes = files.get(theme.backgroundImage);
    requireValid(bytes && bytes.byteLength > 0 && bytes.byteLength <= THEME_BG_LIMIT);
    const ext = theme.backgroundImage.split('.').pop().toLowerCase();
    bgFile = { filename: `theme-bg.${ext}`, bytes };
    files.delete(theme.backgroundImage);
  }
  files.delete('langscape-theme.json');
  return { theme, bgFile };
}

export function parseExport(buf, plan = 'free') {
  try {
    const files = storedEntries(buf, plan);
    const config = settings(files);
    const { theme, bgFile } = parseTheme(files);
    for (const [path, data] of files) {
      if (path.endsWith('.md')) files.set(path, publishedNote(data));
      else if (VIEW.test(path)) files.set(path, validateViewFile(path, data));
    }
    return { files, config, theme, bgFile };
  } catch { throw new InvalidExport(); }
}

async function readExact(fh, offset, length) {
  const buf = Buffer.allocUnsafe(length);
  let read = 0;
  while (read < length) {
    const { bytesRead } = await fh.read(buf, read, length - read, offset + read);
    requireValid(bytesRead > 0);
    read += bytesRead;
  }
  return buf;
}

async function writeAll(fh, buf, position) {
  let written = 0;
  while (written < buf.length) {
    const { bytesWritten } = await fh.write(buf, written, buf.length - written, position + written);
    written += bytesWritten;
  }
}

function homePage(notes, views, quotedTitle = '"Home"') {
  // Match the plugin's generated index format, including Markdown escaping and
  // per-segment URL encoding for paths with spaces or non-ASCII characters.
  const links = [...notes, ...views].map(path => {
    const label = path.replace(/\.md$/i, '').replace(/[\\`*_\[\]<>!&]/g, '\\$&');
    const href = path.split('/').map(encodeURIComponent).join('/');
    return `- [${label}](<${href}>)`;
  });
  return `---\ntitle: ${quotedTitle}\n---\n\n${links.join('\n')}\n`;
}

export async function extractExportFromFile(zipPath, destDir, plan = 'free', override = null) {
  const limits = limitsForPlan(plan);
  const fh = await open(zipPath, 'r');
  try {
    if (override !== null) override = validateBuildOverride(override);
    const filtering = override?.include !== undefined || override?.exclude !== undefined;
    const { size: totalSize } = await fh.stat();
    const end = totalSize - 22;
    requireValid(totalSize <= limits.inputLimit && end >= 0);

    const eocd = await readExact(fh, end, 22);
    requireValid(eocd.readUInt32LE(0) === 0x06054b50 && eocd.readUInt32LE(4) === 0 && eocd.readUInt16LE(20) === 0);
    const count = eocd.readUInt16LE(10);
    const cdSize = eocd.readUInt32LE(12);
    const cdStart = eocd.readUInt32LE(16);
    requireValid(count > 0 && count <= limits.fileLimit && count === eocd.readUInt16LE(8) &&
      cdStart + cdSize === end && cdSize <= limits.fileLimit * 1024);

    const cd = await readExact(fh, cdStart, cdSize);
    const entries = [];
    const names = new Set();
    const fontPaths = [];
    const bgEntries = [];
    let configEntry = null;
    let themeEntry = null;
    let hasIndexMd = false;
    let local = 0;
    let dir = 0;

    for (let i = 0; i < count; i++) {
      requireValid(dir + 46 <= cdSize && local + 30 <= cdStart && cd.readUInt32LE(dir) === 0x02014b50 &&
        cd.readUInt32LE(dir + 42) === local);
      const size = cd.readUInt32LE(dir + 20);
      const nameLen = cd.readUInt16LE(dir + 28);
      const dataStart = local + 30 + nameLen;
      requireValid(dir + 46 + nameLen <= cdSize && dataStart + size <= cdStart &&
        [0, 0x800].includes(cd.readUInt16LE(dir + 8)) && cd.readUInt16LE(dir + 10) === 0 &&
        size === cd.readUInt32LE(dir + 24) &&
        cd.readUInt32LE(dir + 30) === 0 && cd.readUInt32LE(dir + 34) === 0 && cd.readUInt32LE(dir + 38) === 0);

      const localHdr = await readExact(fh, local, 30 + nameLen);
      const name = cd.subarray(dir + 46, dir + 46 + nameLen);
      requireValid(localHdr.readUInt32LE(0) === 0x04034b50 &&
        cd.subarray(dir + 6, dir + 32).equals(localHdr.subarray(4, 30)) &&
        name.equals(localHdr.subarray(30, 30 + nameLen)));

      const path = utf8.decode(name);
      const key = path.normalize('NFC').toLowerCase();
      requireValid(validPath(path) && !names.has(key) && isAllowedSourcePath(path));
      names.add(key);

      const entry = { path, dataStart, size, expectedCrc: cd.readUInt32LE(dir + 16) };
      if (path === 'content/index.md') hasIndexMd = true;
      if (path === 'langscape.json') configEntry = entry;
      else if (path === 'langscape-theme.json') themeEntry = entry;
      else if (THEME_BG.test(path)) bgEntries.push(entry);
      else entries.push(entry);

      if (path.startsWith('langscape-fonts/')) fontPaths.push(path);

      local = dataStart + size;
      dir += 46 + nameLen;
    }
    requireValid(local === cdStart && dir === cdSize && hasIndexMd && configEntry && bgEntries.length <= 1);

    requireValid(configEntry.size <= 1_000_000);
    const configBytes = await readExact(fh, configEntry.dataStart, configEntry.size);
    requireValid(crc32(configBytes) === configEntry.expectedCrc);
    const config = validateConfig(configBytes, fontPaths);

    let theme = null;
    let bgFile = null;
    if (!themeEntry) {
      requireValid(bgEntries.length === 0);
    } else {
      requireValid(themeEntry.size <= 32_768);
      const themeBytes = await readExact(fh, themeEntry.dataStart, themeEntry.size);
      requireValid(crc32(themeBytes) === themeEntry.expectedCrc);
      theme = validateThemeConfig(themeBytes, bgEntries.map(e => e.path));
      if (theme.backgroundImage) {
        const bgEntry = bgEntries[0];
        requireValid(bgEntry.size > 0 && bgEntry.size <= THEME_BG_LIMIT);
        const bgBytes = await readExact(fh, bgEntry.dataStart, bgEntry.size);
        requireValid(crc32(bgBytes) === bgEntry.expectedCrc);
        const ext = theme.backgroundImage.split('.').pop().toLowerCase();
        bgFile = { filename: `theme-bg.${ext}`, bytes: bgBytes };
      }
    }
    if (override?.theme) {
      const backgroundImage = plan === 'paid' && override.keepBackground && bgFile && override.theme.backgroundImage
        ? `langscape-theme/${bgFile.filename.replace(/^theme-/, '')}`
        : '';
      const candidate = Buffer.from(JSON.stringify({ ...override.theme, backgroundImage }));
      theme = validateThemeConfig(candidate, backgroundImage ? [backgroundImage] : []);
      if (!backgroundImage) bgFile = null;
    } else if (override?.keepBackground === false && bgFile) {
      theme = { ...theme, backgroundImage: '' };
      bgFile = null;
    }

    const sourceNotes = [];
    const sourceViews = [];
    const remainingNotes = [];
    const remainingViews = [];
    for (const entry of entries) {
      const rel = entry.path.startsWith('content/') ? entry.path.slice('content/'.length) : null;
      entry.isNote = override ? /\.md$/i.test(entry.path) : entry.path.endsWith('.md');
      entry.isView = VIEW.test(entry.path);
      // Media in a different folder can still be embedded from a visible note.
      // Preserve those files unless explicitly excluded; other assets need to
      // match the visibility rules like notes and views do.
      entry.keep = !filtering || rel === null || isPathVisible(rel, override.include, override.exclude) ||
        (MEDIA.test(rel) && !isExplicitlyExcluded(rel, override.exclude));
      if (rel !== null && entry.isNote) {
        if (rel !== 'index.md') sourceNotes.push(rel);
        if (entry.keep) remainingNotes.push(rel);
      } else if (rel !== null && entry.isView) {
        sourceViews.push(rel);
        if (entry.keep) remainingViews.push(rel);
      }
    }

    const keepIndex = remainingNotes.includes('index.md');
    if (filtering) requireValid(remainingNotes.length > 0 || remainingViews.length > 0);
    const refreshGeneratedIndex = filtering && keepIndex &&
      (sourceNotes.length + sourceViews.length > remainingNotes.length - 1 + remainingViews.length);
    const chunkBuf = Buffer.allocUnsafe(STREAM_CHUNK_SIZE);
    for (const entry of entries) {
      const { keep } = entry;
      const target = join(destDir, entry.path);
      if (keep && entry.path.includes('/')) await mkdir(dirname(target), { recursive: true });
      // Validate every archive entry, even when it will not be passed to Quartz.
      if (entry.isNote) {
        requireValid(entry.size <= 16 * 1024 * 1024);
        const raw = await readExact(fh, entry.dataStart, entry.size);
        requireValid(crc32(raw) === entry.expectedCrc);
        let cleaned = publishedNote(raw);
        if (entry.path === 'content/index.md' && refreshGeneratedIndex) {
          // A retained plugin-generated index already lists every archived path.
          // Only replace an exact generated index, not an authored homepage.
          const text = utf8.decode(raw);
          const title = /^---\ntitle: ("[^\n]*")\n---\n\n/.exec(text)?.[1];
          if (title && text === homePage(sourceNotes, sourceViews, title)) {
            cleaned = homePage(remainingNotes.filter(path => path !== 'index.md'), remainingViews, title);
          }
        }
        if (keep) await writeFile(target, cleaned, { flag: 'wx' });
      } else if (entry.isView) {
        requireValid(entry.size <= 1_000_000);
        const raw = await readExact(fh, entry.dataStart, entry.size);
        requireValid(crc32(raw) === entry.expectedCrc);
        validateViewFile(entry.path, raw);
        if (keep) await writeFile(target, raw, { flag: 'wx' });
      } else {
        let remaining = entry.size;
        let offset = entry.dataStart;
        let written = 0;
        let crc = 0;
        const out = keep ? await open(target, 'wx') : null;
        try {
          while (remaining > 0) {
            const want = Math.min(remaining, STREAM_CHUNK_SIZE);
            const { bytesRead } = await fh.read(chunkBuf, 0, want, offset);
            requireValid(bytesRead > 0);
            const slice = chunkBuf.subarray(0, bytesRead);
            crc = crc32(slice, crc);
            if (out) await writeAll(out, slice, written);
            offset += bytesRead;
            written += bytesRead;
            remaining -= bytesRead;
          }
          requireValid(crc === entry.expectedCrc);
        } finally {
          await out?.close();
        }
      }
    }

    if (filtering && !keepIndex) {
      await writeFile(join(destDir, 'content', 'index.md'), homePage(remainingNotes, remainingViews), { flag: 'wx' });
    }
    if (override?.showProperties !== undefined) config.showProperties = override.showProperties;
    if (override?.homepage !== undefined) {
      if (remainingNotes.includes(override.homepage)) config.homepage = override.homepage;
      else delete config.homepage;
    }
    await writeFile(join(destDir, 'langscape.json'), override ? JSON.stringify(config) : configBytes, { flag: 'wx' });
    return { config, theme, bgFile };
  } catch {
    throw new InvalidExport();
  } finally {
    await fh.close();
  }
}
