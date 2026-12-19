import { readFile, readdir, stat } from 'node:fs/promises';
import { parse, parseFragment, serializeOuter } from 'parse5';
import { zipSync } from 'fflate';
import { FILE_LIMIT, FONT, MEDIA, OUTPUT_LIMIT, validPath } from './input.mjs';

export class SiteTooLarge extends Error {}
const stylesheet = /^(?:(?:index|component)|static\/resource-style)-[a-f0-9]+\.css$/;
const elements = new Set(('div span main article header section nav footer aside details summary ' +
  'h1 h2 h3 h4 h5 h6 a abbr b bdi bdo blockquote br cite code dd del dfn dl dt em figcaption ' +
  'figure hr i ins kbd li mark ol p pre q rp rt ruby s samp small strong sub sup time u ul var wbr ' +
  'table thead tbody tfoot tr td th caption col colgroup img audio video source').split(' '));
const attributes = new Set(('class id title dir lang role alt controls preload width height colspan rowspan ' +
  'scope align start open datetime loading').split(' '));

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
// authored scripts, event attributes, styles, forms, base URLs or arbitrary SVG.
function cleanChildren(parent, page, prefix) {
  parent.childNodes = parent.childNodes.filter(node => {
    if (node.nodeName === '#text') return true;
    const tag = node.tagName;
    if (tag === 'svg' && node.attrs.some(a => a.name === 'class' && a.value === 'langscape-tree-edges')) {
      node.attrs = [{ name: 'class', value: 'langscape-tree-edges' }];
      node.childNodes = [];
      return true;
    }
    if (!elements.has(tag) || node.namespaceURI !== 'http://www.w3.org/1999/xhtml') return false;
    node.attrs = node.attrs.filter(attr => {
      if (attr.namespace) return false;
      if (attr.name === 'href' && tag === 'a' || attr.name === 'src' && ['img', 'audio', 'video', 'source'].includes(tag)) {
        attr.value = link(attr.value, page, prefix, tag === 'a');
        return Boolean(attr.value);
      }
      return attributes.has(attr.name) || /^(?:aria-|data-langscape-|data-quartz-)/.test(attr.name);
    });
    cleanChildren(node, page, prefix);
    return true;
  });
}

export function cleanPage(html, page, prefix, styles) {
  const doc = parse(html);
  const root = doc.childNodes.find(node => node.tagName === 'html');
  const head = root.childNodes.find(node => node.tagName === 'head');
  const body = root.childNodes.find(node => node.tagName === 'body');
  const title = head.childNodes.find(node => node.tagName === 'title');
  root.attrs = [{ name: 'lang', value: 'en' }];
  head.attrs = [];
  body.attrs = body.attrs.filter(a => ['data-slug', 'data-basepath'].includes(a.name));
  cleanChildren(body, page, prefix);
  // Both prefix and filenames come from narrow allowlists, never authored HTML.
  head.childNodes = parseFragment('<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">' +
    styles.map(file => `<link rel="stylesheet" href="${prefix}/${file}">`).join('') +
    `<script defer src="${prefix}/static/tree.js"></script>`).childNodes;
  if (title) {
    title.attrs = [];
    head.childNodes.push(title);
  }
  return '<!doctype html>' + serializeOuter(root);
}

export async function siteZip(baseUrl) {
  const prefix = new URL(`https://${baseUrl}`).pathname.replace(/\/$/, '');
  const files = Object.create(null);
  // Only executable asset: tree layout from the known-good image fixture.
  const tree = await readFile(new URL('./.engine/public/static/resource-after-7d864288.js', import.meta.url));
  files['static/tree.js'] = tree;
  let size = tree.length;
  const styles = [];
  const pages = [];
  const emitted = await readdir('public', { recursive: true, withFileTypes: true });
  for (const entry of emitted) {
    if (entry.isDirectory()) continue;
    const file = `${entry.parentPath}/${entry.name}`.slice('public/'.length);
    if (!entry.isFile() || !validPath(file)) throw new Error('Unexpected output path');
    if (stylesheet.test(file)) styles.push(file);
    else if (file.endsWith('.html')) pages.push(file);
    else if (!MEDIA.test(file) && !(file.startsWith('static/plugins/langscape/fonts/') && FONT.test(file))) continue;
    const path = `public/${file}`;
    size += (await stat(path)).size;
    if (size > OUTPUT_LIMIT || Object.keys(files).length >= FILE_LIMIT) throw new SiteTooLarge();
    files[file] = await readFile(path);
  }
  if (!files['index.html'] || !styles.length) throw new Error('Incomplete output');
  // Preserve the Quartz cascade: base, components, then plugin styles.
  styles.sort((a, b) => Number(b.startsWith('index-')) - Number(a.startsWith('index-')) || a.localeCompare(b));
  for (const page of pages) {
    size -= files[page].length;
    files[page] = Buffer.from(cleanPage(files[page].toString('utf8'), page, prefix, styles));
    size += files[page].length;
    if (size > OUTPUT_LIMIT) throw new SiteTooLarge();
  }
  const zip = zipSync({ ...files }, { level: 0 });
  if (zip.length > OUTPUT_LIMIT) throw new SiteTooLarge();
  return zip;
}
