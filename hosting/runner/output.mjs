import { readFile, readdir, stat } from 'node:fs/promises';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse, parseFragment, serializeOuter } from 'parse5';
import { zipSync } from 'fflate';
import { FILE_LIMIT, FONT, MEDIA, OUTPUT_LIMIT, validPath } from './input.mjs';
import { buildThemeCss } from './themes/css-sanitize.mjs';
import { getThemePreset } from './themes/registry.mjs';

export class SiteTooLarge extends Error {}
const stylesheet = /^(?:(?:index|component)|static\/resource-style)-[a-f0-9]+\.css$/;
const LANGSCAPE_HOME_URL = 'https://keylimevi.github.io/Langscape/';
const THEME_ASSETS_DIR = fileURLToPath(new URL('./themes/assets', import.meta.url));
const THEME_ASSET_NAME = /^[a-z0-9][a-z0-9._-]{1,80}\.(?:woff2|woff|ttf|otf|webp|png|jpe?g|avif|gif|svg)$/i;
const HOSTED_CSS = Buffer.from([
  '.page > #quartz-body .sidebar{padding-top:1.5rem}',
  '.page > #quartz-body .sidebar.right{padding-top:3.75rem!important}',
  '.page > #quartz-body .page-header{margin-top:1.5rem}',
  '.page > #quartz-body .page-header .article-title{margin-top:0.4rem}',
  '.langscape-brand{display:flex;flex-direction:column;gap:0.2rem}',
  '.langscape-brand .page-title{margin:0}',
  '.langscape-watermark{display:inline-flex;align-items:center;width:fit-content;font-size:0.74rem;line-height:1.25;letter-spacing:0.01em;color:var(--gray);opacity:0.82;text-decoration:none;background:none!important;padding:0;transition:color 0.16s ease,opacity 0.16s ease}',
  '.langscape-watermark:hover{color:var(--secondary);opacity:1;text-decoration:underline}',
  '.page > button.darkmode{position:fixed;top:1rem;right:1.25rem;z-index:40;width:2.25rem;height:2.25rem;border-radius:999px;background:var(--light);border:1px solid var(--lightgray);box-shadow:0 2px 8px rgba(0,0,0,0.08);display:flex;align-items:center;justify-content:center;flex:0 0 auto;transition:border-color 0.2s ease,transform 0.2s ease,box-shadow 0.2s ease,background-color 0.2s ease}',
  '.page > button.darkmode:hover{border-color:var(--secondary);transform:translateY(-1px);box-shadow:0 4px 12px rgba(0,0,0,0.14)}',
  '.page > button.darkmode svg{position:static;width:18px;height:18px;top:auto}',
  '@media all and (max-width:800px){.page > #quartz-body .sidebar.left{padding-top:0.75rem;padding-right:3.5rem!important;box-sizing:border-box}.page > #quartz-body .sidebar.right{padding-top:0!important}.page > #quartz-body .page-header{margin-top:0}.page > button.darkmode{top:0.75rem;right:0.75rem}}',
].join('') + '\n');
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

function injectWatermark(body) {
  const found = findNodeWithParent(body, node => node.tagName === 'h2' && hasClass(node, 'page-title'));
  if (!found) return;
  const wrapper = parseFragment(
    `<div class="langscape-brand"><a class="langscape-watermark" href="${LANGSCAPE_HOME_URL}" target="_blank" rel="noopener noreferrer">Made with Langscape</a></div>`,
  ).childNodes[0];
  wrapper.childNodes.unshift(found.node);
  found.parent.childNodes[found.index] = wrapper;
}

export function cleanPage(html, page, prefix, styles, scripts, { showWatermark = true } = {}) {
  const doc = parse(html);
  const root = doc.childNodes.find(node => node.tagName === 'html');
  const head = root.childNodes.find(node => node.tagName === 'head');
  const body = root.childNodes.find(node => node.tagName === 'body');
  const title = head.childNodes.find(node => node.tagName === 'title');
  root.attrs = [{ name: 'lang', value: 'en' }];
  head.attrs = [];
  body.attrs = body.attrs.filter(a => ['data-slug', 'data-basepath'].includes(a.name));
  cleanChildren(body, page, prefix);
  hoistDarkmodeButton(body);
  if (showWatermark) injectWatermark(body);
  // Both prefix and filenames come from narrow allowlists, never authored HTML.
  head.childNodes = parseFragment('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    styles.map(file => `<link rel="stylesheet" href="${prefix}/${file}">`).join('') +
    scripts.prescripts.map(file => `<script src="${prefix}/${file}"></script>`).join('') +
    scripts.beforeResources.map(file => `<script src="${prefix}/${file}"></script>`).join('') +
    `<script src="${prefix}/static/fetch-data.js"></script>` +
    scripts.afterResources.map(file => `<script defer src="${prefix}/${file}"></script>`).join('') +
    scripts.postscripts.map(file => `<script type="module" src="${prefix}/${file}"></script>`).join('')).childNodes;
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
  const allowed = /^(?:(?:prescript|postscript)-[a-f0-9]+\.js|static\/scripts\/script-\d+-[a-f0-9]+\.js|static\/resource-(?:before|after)-[a-f0-9]+\.js)$/;
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const abs = join(entry.parentPath, entry.name);
    const rel = relative(enginePublic, abs).replace(/\\/g, '/');
    if (!allowed.test(rel)) continue;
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

export async function siteZip(baseUrl, { plan = 'free', theme = null, bgFile = null } = {}) {
  const prefix = new URL(`https://${baseUrl}`).pathname.replace(/\/$/, '');
  const isPaid = plan === 'paid';
  const activeTheme = isPaid && theme ? theme : null;
  const activeBgFile = isPaid && bgFile ? bgFile : null;
  const showWatermark = !(isPaid && activeTheme?.hideWatermark === true);
  const files = Object.create(null);
  // Copy ONLY trusted executable scripts compiled during the offline image build.
  const scripts = await loadTrustedEngineScripts();
  let size = 0;
  for (const [name, data] of Object.entries(scripts.files)) {
    files[name] = data;
    size += data.length;
  }
  const fetchDataJs = Buffer.from(
    `window.fetchData=fetch(${JSON.stringify(`${prefix}/static/contentIndex.json`)}).then(r=>r.ok?r.json():{}).catch(()=>({}));var fetchData=window.fetchData;\n`,
  );
  files['static/fetch-data.js'] = fetchDataJs;
  size += fetchDataJs.length;
  files['static/hosted.css'] = HOSTED_CSS;
  size += HOSTED_CSS.length;

  let hasThemeStylesheet = false;
  if (activeTheme) {
    const preset = activeTheme.preset ? getThemePreset(activeTheme.preset) : null;
    for (const assetName of preset?.assets ?? []) {
      if (!THEME_ASSET_NAME.test(assetName)) throw new Error('Invalid theme asset name');
      const assetData = await readFile(join(THEME_ASSETS_DIR, assetName));
      size += assetData.length;
      if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
      files[`static/theme-assets/${assetName}`] = assetData;
    }
    if (activeBgFile) {
      size += activeBgFile.bytes.length;
      if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
      files[`static/${activeBgFile.filename}`] = activeBgFile.bytes;
    }
    const themeCss = buildThemeCss(activeTheme, preset, activeBgFile?.filename ?? '');
    if (themeCss) {
      const themeBuf = Buffer.from(themeCss, 'utf8');
      size += themeBuf.length;
      if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
      files['static/theme.css'] = themeBuf;
      hasThemeStylesheet = true;
    }
  }

  const styles = [];
  const pages = [];
  const emitted = await readdir('public', { recursive: true, withFileTypes: true });
  for (const entry of emitted) {
    if (entry.isDirectory()) continue;
    const file = `${entry.parentPath}/${entry.name}`.slice('public/'.length);
    if (!entry.isFile() || !validPath(file)) throw new Error('Unexpected output path');
    if (stylesheet.test(file)) styles.push(file);
    else if (file.endsWith('.html')) pages.push(file);
    else if (file === 'static/contentIndex.json') {
      const raw = await readFile(`public/${file}`, 'utf8');
      const normalized = Buffer.from(JSON.stringify(JSON.parse(raw)));
      size += normalized.length;
      if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
      files[file] = normalized;
      continue;
    }
    else if (!MEDIA.test(file) && !(file.startsWith('static/plugins/langscape/fonts/') && FONT.test(file))) continue;
    const path = `public/${file}`;
    size += (await stat(path)).size;
    if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
    files[file] = await readFile(path);
  }
  if (!files['index.html'] || !styles.length) throw new Error('Incomplete output');
  // Preserve the Quartz cascade: base, components, then plugin styles, then hosted & paid theme overrides.
  styles.sort((a, b) => Number(b.startsWith('index-')) - Number(a.startsWith('index-')) || a.localeCompare(b));
  styles.push('static/hosted.css');
  if (hasThemeStylesheet) styles.push('static/theme.css');
  for (const page of pages) {
    size -= files[page].length;
    files[page] = Buffer.from(cleanPage(files[page].toString('utf8'), page, prefix, styles, scripts, { showWatermark }));
    size += files[page].length;
    if (size > OUTPUT_LIMIT) throw new SiteTooLarge();
  }
  const zip = zipSync({ ...files }, { level: 0 });
  if (zip.length > OUTPUT_LIMIT) throw new SiteTooLarge();
  return zip;
}
