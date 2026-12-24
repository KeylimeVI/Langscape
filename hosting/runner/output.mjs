import { open, readFile, readdir, rm, stat } from 'node:fs/promises';
import { join, relative, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { crc32 } from 'node:zlib';
import { parse, parseFragment, serializeOuter } from 'parse5';
import { zipSync } from 'fflate';
import { slugifyFilePath } from './.engine/node_modules/@quartz-community/utils/dist/path.js';
import { createHomepageRedirect } from './homepage.mjs';
import { limitsForPlan, validPath } from './input.mjs';
import { buildThemeCss } from './themes/css-sanitize.mjs';
import { getThemePreset } from './themes/registry.mjs';
import { GLOSS_CSS } from './gloss/index.mjs';
import { createGlossRenderer, loadGlossFontCatalog, renderGlossBlocks } from './gloss-page.mjs';

export class SiteTooLarge extends Error {}
// ZIP entries and URLs use `/` even if Node reports native Windows paths.
const sitePath = (root, entry) => relative(root, join(entry.parentPath, entry.name)).split(sep).join('/');
const stylesheet = /^(?:(?:index|component)|static\/resource-style)-[a-f0-9]+\.css$/;
const ENGINE_SCRIPT = /^(?:(?:prescript|postscript)-[a-f0-9]+\.js|static\/scripts\/script-\d+-[a-f0-9]+\.js|static\/resource-(?:before|after)-[a-f0-9]+\.js)$/;
const RESERVED_OUTPUT = new Set(['static/fetch-data.js', 'static/hosted.css', 'static/theme.css']);
const LANGSCAPE_HOME_URL = 'https://keylimevi.github.io/Langscape/';
const THEME_ASSETS_DIR = fileURLToPath(new URL('./themes/assets', import.meta.url));
const THEME_ASSET_NAME = /^[a-z0-9][a-z0-9._-]{1,80}\.(?:woff2|woff|ttf|otf|webp|png|jpe?g|avif|gif|svg)$/i;
const STREAM_CHUNK_SIZE = 1024 * 1024;
const HOSTED_CSS = Buffer.from([
  '.page{max-width:1340px}',
  '.page > #quartz-body{grid-template-columns:320px minmax(0,1fr);grid-template-rows:auto auto auto;grid-template-areas:"grid-sidebar-left grid-header" "grid-sidebar-left grid-center" "grid-sidebar-left grid-footer";column-gap:1.5rem;padding-right:4rem}',
  '@media all and (min-width:801px) and (max-width:1200px){.page > #quartz-body{grid-template-columns:320px minmax(0,1fr);grid-template-rows:auto auto auto;grid-template-areas:"grid-sidebar-left grid-header" "grid-sidebar-left grid-center" "grid-sidebar-left grid-footer";padding:0 4rem 0 1rem}}',
  '.page > #quartz-body .sidebar{padding-top:1.5rem}',
  '.page > #quartz-body .sidebar.right{display:none!important}',
  '.page > #quartz-body .page-header{margin-top:1.5rem}',
  '.page > #quartz-body .page-header .article-title{margin-top:0.4rem}',
  '.page table{border-collapse:collapse;border:1px solid var(--gray)}',
  '.page table th,.page table td{border:1px solid var(--gray);padding:0.4rem 0.65rem}',
  '.page table thead th{border-bottom:2px solid var(--darkgray)}',
  '.langscape-brand{display:flex;flex-direction:column;gap:0.2rem}',
  '.langscape-brand .page-title{margin:0}',
  '.langscape-watermark{display:inline-flex;align-items:center;width:fit-content;font-size:0.74rem;line-height:1.25;letter-spacing:0.01em;color:var(--gray);opacity:0.82;text-decoration:none;background:none!important;padding:0;transition:color 0.16s ease,opacity 0.16s ease}',
  '.langscape-watermark:hover{color:var(--secondary);opacity:1;text-decoration:underline}',
  '.page > button.darkmode{position:fixed;top:1rem;right:1.25rem;z-index:40;width:2.25rem;height:2.25rem;border-radius:999px;background:var(--light);border:1px solid var(--lightgray);box-shadow:0 2px 8px rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:center;flex:0 0 auto;transition:border-color 0.2s ease,transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}',
  '.page > button.darkmode:hover{border-color:var(--secondary);transform:translateY(-1px);box-shadow:0 4px 12px rgba(0,0,0,0.14)}',
  '.page > button.darkmode svg{position:static;width:18px;height:18px;top:auto}',
  '@media all and (min-width:801px){.page > #quartz-body .sidebar.left .flex-component{width:100%}.page > #quartz-body .sidebar.left .flex-component > div:has(> .search){flex:1 1 auto;min-width:0}.page > #quartz-body .sidebar.left .search{width:100%;max-width:none}}',
  '@media all and (max-width:800px){.page > #quartz-body{grid-template-columns:minmax(0,1fr);grid-template-rows:auto auto auto auto;grid-template-areas:"grid-sidebar-left" "grid-header" "grid-center" "grid-footer";padding:0 1rem}.page > #quartz-body .sidebar.left{padding-top:0.75rem;padding-right:3.5rem!important;box-sizing:border-box}.page > #quartz-body .page-header{margin-top:0}.page > button.darkmode{top:0.75rem;right:0.75rem}}',
].join('') + '\n' + GLOSS_CSS);
const elements = new Set(('div span main article header section nav footer aside details summary ' +
  'h1 h2 h3 h4 h5 h6 a abbr b bdi bdo blockquote br cite code dd del dfn dl dt em figcaption ' +
  'figure hr i ins kbd li mark ol p pre q rp rt ruby s samp small strong sub sup time u ul var wbr ' +
  'table thead tbody tfoot tr td th caption col colgroup img audio video source ' +
  'button input label select option template').split(' '));
const attributes = new Set(('class id title dir lang role alt controls preload width height colspan rowspan ' +
  'scope align start open datetime loading type name value checked disabled hidden placeholder ' +
  'autocomplete spellcheck tabindex for selected').split(' '));
const svgElements = new Set(['svg', 'g', 'path', 'circle', 'ellipse', 'rect', 'line', 'polyline', 'polygon']);
const svgAttributes = new Set(('class viewBox width height fill stroke stroke-width stroke-linecap ' +
  'stroke-linejoin stroke-dasharray d x y x1 y1 x2 y2 cx cy r rx ry points transform opacity ' +
  'role focusable xmlns').split(' '));
const SAFE_INPUT_TYPES = new Set(['text', 'search', 'checkbox']);
const BLOCKED_DATA_ATTRS = new Set(['data-data-fns']);

// Resolve against the virtual *site* root, not the service origin. Keep internal
// links within the supplied mount even for root-relative and ../ links.
function link(value, page, prefix, anchor) {
  if (!value || /[\x00-\x1f\\]/.test(value) || value.trim() !== value || value.startsWith('//')) return;
  if (value.startsWith('#')) return anchor ? value : undefined;
  if (/^[a-z][a-z\d+.-]*:/i.test(value)) {
    return anchor && /^(https?:\/\/|mailto:)/i.test(value) ? value : undefined;
  }
  const url = new URL(value, `https://site.invalid/${page}`);
  if (url.origin !== 'https://site.invalid' || /%(?:2f|5c|25)/i.test(url.pathname)) return;
  return `${prefix}${url.pathname}${url.search}${url.hash}`;
}

// Sanitize the FINAL rendered DOM (including transclusions). Never pass through
// authored scripts, event attributes, styles, forms, base URLs or active SVG.
function cleanSvgChildren(parent) {
  parent.childNodes = parent.childNodes.filter(node => {
    if (node.nodeName === '#text') return false;
    const tag = node.tagName;
    if (!svgElements.has(tag)) return false;
    node.attrs = node.attrs.filter(attr =>
      !attr.namespace && (svgAttributes.has(attr.name) || attr.name.startsWith('aria-')),
    );
    cleanSvgChildren(node);
    return true;
  });
}

function cleanChildren(parent, page, prefix) {
  parent.childNodes = parent.childNodes.filter(node => {
    if (node.nodeName === '#text') return true;
    const tag = node.tagName;
    if (tag === 'svg') {
      const isTreeEdges = node.attrs.some(a => a.name === 'class' && a.value === 'langscape-tree-edges');
      if (isTreeEdges) {
        node.attrs = [{ name: 'class', value: 'langscape-tree-edges' }];
        node.childNodes = [];
        return true;
      }
      node.attrs = node.attrs.filter(attr =>
        !attr.namespace && (svgAttributes.has(attr.name) || attr.name.startsWith('aria-')),
      );
      cleanSvgChildren(node);
      return true;
    }
    if (!elements.has(tag) || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return false;
    node.attrs = node.attrs.filter(attr => {
      if (attr.namespace) return false;
      if (attr.name === 'href' && tag === 'a' || attr.name === 'src' && ['img', 'audio', 'video', 'source'].includes(tag)) {
        attr.value = link(attr.value, page, prefix, tag === 'a');
        return Boolean(attr.value);
      }
      if (tag === 'input' && attr.name === 'type') {
        return SAFE_INPUT_TYPES.has(attr.value.toLowerCase());
      }
      if (BLOCKED_DATA_ATTRS.has(attr.name)) return false;
      return attributes.has(attr.name) || /^(?:aria-[a-z0-9-]+|data-[a-z0-9-]+)$/.test(attr.name);
    });
    if (tag === 'input' && !node.attrs.some(a => a.name === 'type')) {
      node.attrs.push({ name: 'type', value: 'text' });
    }
    if (tag === 'template' && node.content) {
      cleanChildren(node.content, page, prefix);
    }
    cleanChildren(node, page, prefix);
    return true;
  });
}

function hasClass(node, token) {
  const cls = node?.attrs?.find(a => a.name === 'class')?.value ?? '';
  return cls.split(/\s+/).includes(token);
}

function findNodeWithParent(root, predicate) {
  for (let i = 0; i < (root.childNodes?.length ?? 0); i++) {
    const child = root.childNodes[i];
    if (predicate(child)) return { parent: root, node: child, index: i };
    const found = findNodeWithParent(child, predicate);
    if (found) return found;
  }
  return null;
}

function hoistDarkmodeButton(body) {
  const found = findNodeWithParent(body, node => node.tagName === 'button' && hasClass(node, 'darkmode'));
  if (!found) return;
  found.parent.childNodes.splice(found.index, 1);
  const pageContainer = findNodeWithParent(body, node => node.tagName === 'div' && hasClass(node, 'page'))?.node ?? body;
  pageContainer.childNodes.push(found.node);
}

function removeRightSidebar(body) {
  while (true) {
    const found = findNodeWithParent(body, node =>
      Boolean(node.tagName) && hasClass(node, 'sidebar') && hasClass(node, 'right'));
    if (!found) break;
    found.parent.childNodes.splice(found.index, 1);
  }
}

function injectWatermark(body) {
  const found = findNodeWithParent(body, node => node.tagName === 'h2' && hasClass(node, 'page-title'));
  if (!found) return;
  const wrapper = parseFragment(
    `<div class="langscape-brand"><a class="langscape-watermark" href="${LANGSCAPE_HOME_URL}" target="_blank" rel="noopener noreferrer">Made with Langscape</a></div>`,
  ).childNodes[0];
  wrapper.childNodes.unshift(found.node);
  found.parent.childNodes[found.index] = wrapper;
}

let defaultGlossRenderer = null;
function glossRenderer() {
  defaultGlossRenderer ??= createGlossRenderer(loadGlossFontCatalog());
  return defaultGlossRenderer;
}

export function cleanPage(html, page, prefix, styles, scripts, { showWatermark = true, renderGloss } = {}) {
  const doc = parse(html);
  const root = doc.childNodes.find(node => node.tagName === 'html');
  const head = root.childNodes.find(node => node.tagName === 'head');
  const body = root.childNodes.find(node => node.tagName === 'body');
  const title = head.childNodes.find(node => node.tagName === 'title');
  root.attrs = [{ name: 'lang', value: 'en' }];
  head.attrs = [];
  body.attrs = body.attrs.filter(a => ['data-slug', 'data-basepath'].includes(a.name));
  // Replace trusted gloss fences (including nested and transcluded blocks)
  // before the final sanitizer runs on the whole rendered DOM.
  renderGlossBlocks(body, renderGloss ?? glossRenderer());
  cleanChildren(body, page, prefix);
  hoistDarkmodeButton(body);
  removeRightSidebar(body);
  if (showWatermark) injectWatermark(body);
  // Both prefix and filenames come from narrow allowlists, never authored HTML.
  head.childNodes = parseFragment('<meta charset="utf-8" data-persist="true"><meta name="viewport" content="width=device-width,initial-scale=1" data-persist="true">' +
    styles.map(file => `<link rel="stylesheet" href="${prefix}/${file}" data-persist="true">`).join('') +
    scripts.prescripts.map(file => `<script src="${prefix}/${file}" data-persist="true"></script>`).join('') +
    scripts.beforeResources.map(file => `<script src="${prefix}/${file}" data-persist="true"></script>`).join('') +
    `<script src="${prefix}/static/fetch-data.js" data-persist="true"></script>` +
    scripts.afterResources.map(file => `<script defer src="${prefix}/${file}" data-persist="true"></script>`).join('') +
    scripts.postscripts.map(file => `<script type="module" src="${prefix}/${file}" data-persist="true"></script>`).join('')).childNodes;
  if (title) {
    title.attrs = [];
    head.childNodes.push(title);
  }
  return '<!doctype html>' + serializeOuter(root);
}

async function loadTrustedEngineScripts() {
  const enginePublic = fileURLToPath(new URL('./.engine/public', import.meta.url));
  const entries = await readdir(enginePublic, { recursive: true, withFileTypes: true });
  const map = Object.create(null);
  const prescripts = [];
  const postscripts = [];
  const beforeResources = [];
  const afterResources = [];
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const abs = join(entry.parentPath, entry.name);
    const rel = sitePath(enginePublic, entry);
    if (!ENGINE_SCRIPT.test(rel)) continue;
    map[rel] = await readFile(abs);
    if (rel.startsWith('prescript-')) prescripts.push(rel);
    else if (rel.startsWith('postscript-')) postscripts.push(rel);
    else if (rel.startsWith('static/resource-before-')) beforeResources.push(rel);
    else if (rel.startsWith('static/resource-after-')) afterResources.push(rel);
  }
  prescripts.sort();
  postscripts.sort();
  beforeResources.sort();
  afterResources.sort();
  if (!postscripts.length || !afterResources.length) {
    throw new Error('Missing precompiled engine scripts');
  }
  return { files: map, prescripts, postscripts, beforeResources, afterResources };
}

const VIEW_FILE = /\.(?:base|phonstats|lash|lsc)$/i;

async function homepageSlug(homepage) {
  const entries = await readdir('content', { recursive: true, withFileTypes: true });
  const counts = new Map();
  let targetSlug = null;
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const markdown = entry.name.toLowerCase().endsWith('.md');
    if (!markdown && !VIEW_FILE.test(entry.name)) continue;
    const path = sitePath('content', entry);
    const slug = markdown ? slugifyFilePath(path, true) : slugifyFilePath(path);
    if (path === homepage) targetSlug = slug;
    if (slug) counts.set(slug, (counts.get(slug) ?? 0) + 1);
  }
  return targetSlug && counts.get(targetSlug) === 1 ? targetSlug : null;
}

async function prepareSiteAssets(baseUrl, { plan = 'free', theme = null, bgFile = null, homepage = null } = {}) {
  const limits = limitsForPlan(plan);
  const prefix = new URL(`https://${baseUrl}`).pathname.replace(/\/$/, '');
  const isPaid = plan === 'paid';
  const activeTheme = isPaid && theme ? theme : null;
  const activeBgFile = isPaid && bgFile ? bgFile : null;
  const showWatermark = !(isPaid && activeTheme?.hideWatermark === true);
  const memoryFiles = Object.create(null);

  // Copy ONLY trusted executable scripts compiled during the offline image build.
  const scripts = await loadTrustedEngineScripts();
  let size = 0;
  let count = 0;
  const addMemory = (name, buf) => {
    count++;
    size += buf.length;
    if (size > limits.outputLimit || count > limits.fileLimit) throw new SiteTooLarge();
    memoryFiles[name] = buf;
  };

  for (const [name, data] of Object.entries(scripts.files)) {
    addMemory(name, data);
  }
  addMemory('static/fetch-data.js', Buffer.from(
    `window.fetchData=fetch(${JSON.stringify(`${prefix}/static/contentIndex.json`)}).then(r=>r.ok?r.json():{}).catch(()=>({}));var fetchData=window.fetchData;\n`,
  ));
  addMemory('static/hosted.css', HOSTED_CSS);

  let hasThemeStylesheet = false;
  if (activeTheme) {
    const preset = activeTheme.preset ? getThemePreset(activeTheme.preset) : null;
    for (const assetName of preset?.assets ?? []) {
      if (!THEME_ASSET_NAME.test(assetName)) throw new Error('Invalid theme asset name');
      addMemory(`static/theme-assets/${assetName}`, await readFile(join(THEME_ASSETS_DIR, assetName)));
    }
    if (activeBgFile) {
      addMemory(`static/${activeBgFile.filename}`, Buffer.from(activeBgFile.bytes));
    }
    const themeCss = buildThemeCss(activeTheme, preset, activeBgFile?.filename ?? '');
    if (themeCss) {
      addMemory('static/theme.css', Buffer.from(themeCss, 'utf8'));
      hasThemeStylesheet = true;
    }
  }

  const styles = [];
  const pages = [];
  const diskFiles = [];
  let hasIndexHtml = false;
  const emitted = await readdir('public', { recursive: true, withFileTypes: true });
  for (const entry of emitted) {
    if (entry.isDirectory()) continue;
    const file = sitePath('public', entry);
    if (!entry.isFile() || !validPath(file)) throw new Error('Unexpected output path');
    if (stylesheet.test(file)) {
      styles.push(file);
      addMemory(file, await readFile(`public/${file}`));
    } else if (file.endsWith('.html')) {
      if (file === 'index.html') hasIndexHtml = true;
      pages.push(file);
      count++;
      if (count > limits.fileLimit) throw new SiteTooLarge();
    } else if (file === 'static/contentIndex.json') {
      const raw = await readFile(`public/${file}`, 'utf8');
      addMemory(file, Buffer.from(JSON.stringify(JSON.parse(raw))));
    } else if (ENGINE_SCRIPT.test(file) || RESERVED_OUTPUT.has(file) || file.startsWith('static/theme-assets/')) {
      // These files are supplied by the trusted engine / theme, not the upload.
      continue;
    } else {
      const diskPath = `public/${file}`;
      const fileSize = (await stat(diskPath)).size;
      count++;
      size += fileSize;
      if (size > limits.outputLimit || count > limits.fileLimit) throw new SiteTooLarge();
      diskFiles.push({ zipPath: file, diskPath, size: fileSize });
    }
  }
  if (!hasIndexHtml || !styles.length) throw new Error('Incomplete output');
  // The landing redirect replaces only the root index entry and only when the
  // requested note is an emitted page backed by a sanitized Markdown source.
  let homepageRedirect = null;
  if (homepage) {
    const slug = await homepageSlug(homepage);
    if (slug) homepageRedirect = createHomepageRedirect(homepage, prefix, [`${slug}.html`]);
  }
  // Preserve the Quartz cascade: base, components, then plugin styles, then hosted & paid theme overrides.
  styles.sort((a, b) => Number(b.startsWith('index-')) - Number(a.startsWith('index-')) || a.localeCompare(b));
  styles.push('static/hosted.css');
  if (hasThemeStylesheet) styles.push('static/theme.css');

  const renderGloss = createGlossRenderer(loadGlossFontCatalog());
  return { prefix, showWatermark, limits, scripts, styles, memoryFiles, pages, diskFiles, initialSize: size, homepageRedirect, renderGloss };
}

export async function siteZip(baseUrl, opts = {}) {
  const { prefix, showWatermark, limits, scripts, styles, memoryFiles, pages, diskFiles, initialSize, homepageRedirect, renderGloss } =
    await prepareSiteAssets(baseUrl, opts);
  const files = Object.assign(Object.create(null), memoryFiles);
  let size = initialSize;
  for (const item of diskFiles) {
    files[item.zipPath] = await readFile(item.diskPath);
  }
  for (const page of pages) {
    const raw = await readFile(`public/${page}`, 'utf8');
    const cleaned = page === 'index.html' && homepageRedirect
      ? homepageRedirect
      : Buffer.from(cleanPage(raw, page, prefix, styles, scripts, { showWatermark, renderGloss }));
    size += cleaned.length;
    if (size > limits.outputLimit) throw new SiteTooLarge();
    files[page] = cleaned;
  }
  const zip = zipSync({ ...files }, { level: 0 });
  if (zip.length > limits.outputLimit) throw new SiteTooLarge();
  return zip;
}

async function writeAll(fh, buf, position) {
  let written = 0;
  while (written < buf.length) {
    const { bytesWritten } = await fh.write(buf, written, buf.length - written, position + written);
    written += bytesWritten;
  }
}

function buildLocalHeader(nameBuf, flags, crc, size) {
  const hdr = Buffer.alloc(30);
  hdr.writeUInt32LE(0x04034b50, 0);
  hdr.writeUInt16LE(20, 4);
  hdr.writeUInt16LE(flags, 6);
  hdr.writeUInt16LE(0, 8);
  hdr.writeUInt32LE(crc >>> 0, 14);
  hdr.writeUInt32LE(size, 18);
  hdr.writeUInt32LE(size, 22);
  hdr.writeUInt16LE(nameBuf.length, 26);
  return hdr;
}

function buildCentralRecord(nameBuf, flags, crc, size, localOffset) {
  const rec = Buffer.alloc(46 + nameBuf.length);
  rec.writeUInt32LE(0x02014b50, 0);
  rec.writeUInt16LE(20, 4);
  rec.writeUInt16LE(20, 6);
  rec.writeUInt16LE(flags, 8);
  rec.writeUInt16LE(0, 10);
  rec.writeUInt32LE(crc >>> 0, 16);
  rec.writeUInt32LE(size, 20);
  rec.writeUInt32LE(size, 24);
  rec.writeUInt16LE(nameBuf.length, 28);
  rec.writeUInt32LE(localOffset, 42);
  nameBuf.copy(rec, 46);
  return rec;
}

export async function writeSiteZipToFile(outPath, baseUrl, opts = {}) {
  const { prefix, showWatermark, limits, scripts, styles, memoryFiles, pages, diskFiles, homepageRedirect, renderGloss } =
    await prepareSiteAssets(baseUrl, opts);
  const fh = await open(outPath, 'wx');
  try {
    let currentOffset = 0;
    let cdSize = 0;
    let entryCount = 0;
    const cdRecords = [];

    const checkLimits = (addedDataBytes, nameLen) => {
      if (entryCount + 1 > limits.fileLimit) throw new SiteTooLarge();
      const projectedTotal = currentOffset + addedDataBytes + cdSize + 46 + nameLen + 22;
      if (projectedTotal > limits.outputLimit) throw new SiteTooLarge();
    };

    const addBufferEntry = async (zipPath, buf) => {
      const nameBuf = Buffer.from(zipPath, 'utf8');
      const flags = nameBuf.length === zipPath.length ? 0 : 0x0800;
      checkLimits(30 + nameBuf.length + buf.length, nameBuf.length);
      const crc = buf.length ? crc32(buf) : 0;
      const localOffset = currentOffset;
      await writeAll(fh, buildLocalHeader(nameBuf, flags, crc, buf.length), currentOffset);
      currentOffset += 30;
      await writeAll(fh, nameBuf, currentOffset);
      currentOffset += nameBuf.length;
      if (buf.length) {
        await writeAll(fh, buf, currentOffset);
        currentOffset += buf.length;
      }
      const cdRec = buildCentralRecord(nameBuf, flags, crc, buf.length, localOffset);
      cdRecords.push(cdRec);
      cdSize += cdRec.length;
      entryCount++;
    };

    const chunkBuf = Buffer.allocUnsafe(STREAM_CHUNK_SIZE);
    const addDiskEntry = async (zipPath, diskPath, expectedSize) => {
      const nameBuf = Buffer.from(zipPath, 'utf8');
      const flags = nameBuf.length === zipPath.length ? 0 : 0x0800;
      checkLimits(30 + nameBuf.length + expectedSize, nameBuf.length);
      const localOffset = currentOffset;
      await writeAll(fh, Buffer.alloc(30), currentOffset);
      currentOffset += 30;
      await writeAll(fh, nameBuf, currentOffset);
      currentOffset += nameBuf.length;

      let crc = 0;
      let actualSize = 0;
      const inFh = await open(diskPath, 'r');
      try {
        for (;;) {
          const { bytesRead } = await inFh.read(chunkBuf, 0, STREAM_CHUNK_SIZE, actualSize);
          if (!bytesRead) break;
          const slice = chunkBuf.subarray(0, bytesRead);
          if (currentOffset + bytesRead + cdSize + 46 + nameBuf.length + 22 > limits.outputLimit) {
            throw new SiteTooLarge();
          }
          crc = crc32(slice, crc);
          await writeAll(fh, slice, currentOffset);
          currentOffset += bytesRead;
          actualSize += bytesRead;
        }
      } finally {
        await inFh.close();
      }
      if (actualSize !== expectedSize) throw new Error('File size changed during packaging');
      await writeAll(fh, buildLocalHeader(nameBuf, flags, crc, actualSize), localOffset);
      const cdRec = buildCentralRecord(nameBuf, flags, crc, actualSize, localOffset);
      cdRecords.push(cdRec);
      cdSize += cdRec.length;
      entryCount++;
    };

    for (const [zipPath, buf] of Object.entries(memoryFiles)) {
      await addBufferEntry(zipPath, buf);
    }
    for (const page of pages) {
      const raw = await readFile(`public/${page}`, 'utf8');
      const cleaned = page === 'index.html' && homepageRedirect
        ? homepageRedirect
        : Buffer.from(cleanPage(raw, page, prefix, styles, scripts, { showWatermark, renderGloss }));
      await addBufferEntry(page, cleaned);
    }
    for (const item of diskFiles) {
      await addDiskEntry(item.zipPath, item.diskPath, item.size);
    }

    const cdOffset = currentOffset;
    for (const rec of cdRecords) {
      await writeAll(fh, rec, currentOffset);
      currentOffset += rec.length;
    }
    const eocd = Buffer.alloc(22);
    eocd.writeUInt32LE(0x06054b50, 0);
    eocd.writeUInt16LE(entryCount, 8);
    eocd.writeUInt16LE(entryCount, 10);
    eocd.writeUInt32LE(cdSize, 12);
    eocd.writeUInt32LE(cdOffset, 16);
    await writeAll(fh, eocd, currentOffset);
  } catch (error) {
    await rm(outPath, { force: true }).catch(() => {});
    throw error;
  } finally {
    await fh.close();
  }
}
