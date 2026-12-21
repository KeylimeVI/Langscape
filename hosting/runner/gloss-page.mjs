import { parseFragment } from 'parse5';
import {
  findFontSpans,
  fontElementProperties,
  loadFontCatalog,
  parseFontSpanSegments,
} from './.engine/.quartz/plugins/langscape-quartz/dist/index.js';
import { renderGloss } from './gloss/index.mjs';

// The hosted renderer keeps syntax highlighting disabled, so fenced `gloss`
// and `ngloss` blocks reach us as plain `<pre><code class="language-...">`.
// Only those nodes are postprocessed; every other fence stays literal code.
const HTML_NAMESPACE = 'http://www.w3.org/1999/xhtml';
const GLOSS_LANGUAGE = /^language-(ngloss|gloss)$/;

function escapeText(value) {
  return value.replace(/[&<>]/g, (character) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[character]);
}

function escapeAttribute(value) {
  return escapeText(value).replace(/"/g, '&quot;');
}

// Same catalog, font-face CSS and emitted font files as ordinary note text:
// the Quartz plugin already wrote them in its external resources during the
// build, and these classes pick up the same generated `--langscape-font-family`
// rules. The catalog is only needed here to resolve font markup in gloss lines.
export function loadGlossFontCatalog() {
  return loadFontCatalog('content', { settingsPath: 'langscape.json', fontDirs: [], fonts: [] });
}

function renderFontSpan(record, text) {
  const properties = fontElementProperties(record, false, text.includes('\n'));
  const attributes = [];
  for (const [key, value] of Object.entries(properties)) {
    // Hosted pages use a strict style-src CSP and the sanitizer drops style
    // attributes; the generated font class already sets --langscape-font-family.
    if (key === 'style') continue;
    const name = key === 'className' ? 'class'
      : key === 'spellCheck' ? 'spellcheck'
        : key.replace(/[A-Z]/g, (letter) => `-${letter.toLowerCase()}`);
    const serialized = Array.isArray(value) ? value.join(' ') : String(value);
    attributes.push(`${name}="${escapeAttribute(serialized)}"`);
  }
  return `<span ${attributes.join(' ')}>${escapeText(text)}</span>`;
}

// Escape caller-visible gloss text and expand Langscape font markup with the
// pinned plugin's parser and attribution properties. Unknown nicknames remain
// literal, matching regular note text.
function createGlossInline(fontCatalog) {
  const resolve = (name) => Boolean(fontCatalog?.find(name));
  return (text) => {
    if (!fontCatalog) return escapeText(text);
    return parseFontSpanSegments(text, resolve).map((segment) => {
      if (segment.type !== 'span') return escapeText(segment.text);
      const record = fontCatalog.find(segment.name);
      return record ? renderFontSpan(record, segment.text) : escapeText(segment.text);
    }).join('');
  };
}

function createGlossFontSpans(fontCatalog) {
  const resolve = (name) => Boolean(fontCatalog?.find(name));
  return (line) => {
    if (!fontCatalog) return [];
    return findFontSpans(line, { resolve }).map((span) => ({ from: span.start, to: span.end }));
  };
}

export function createGlossRenderer(fontCatalog) {
  const options = {
    inline: createGlossInline(fontCatalog),
    fontSpans: createGlossFontSpans(fontCatalog),
  };
  return (source, kind) => renderGloss(source, kind, options);
}

function languageKind(node) {
  if (node?.tagName !== 'code' || node.namespaceURI !== HTML_NAMESPACE) return null;
  const classes = node.attrs?.find((attribute) => attribute.name === 'class')?.value ?? '';
  for (const token of classes.split(/\s+/)) {
    const match = GLOSS_LANGUAGE.exec(token);
    if (match) return match[1];
  }
  return null;
}

function textContent(node) {
  if (node.nodeName === '#text') return node.value;
  return (node.childNodes ?? []).map(textContent).join('');
}

// Walk the final rendered DOM (including nested blocks and transclusions) and
// replace gloss code blocks with the shared renderer's trusted HTML. The page
// sanitizer runs afterwards, so no authored markup reaches the output active.
export function renderGlossBlocks(parent, render) {
  const children = parent.childNodes;
  if (!children) return;
  for (let index = 0; index < children.length; index++) {
    const node = children[index];
    if (node.tagName === 'pre' && node.namespaceURI === HTML_NAMESPACE) {
      const code = (node.childNodes ?? []).find((child) => languageKind(child));
      const kind = code && languageKind(code);
      if (kind) {
        let rendered = null;
        try {
          rendered = render(textContent(code), kind);
        } catch {
          rendered = null;
        }
        const html = typeof rendered === 'string' ? rendered : rendered?.html;
        if (html) {
          const fragment = parseFragment(html);
          children.splice(index, 1, ...fragment.childNodes);
          index += fragment.childNodes.length - 1;
          continue;
        }
      }
    }
    renderGlossBlocks(node, render);
  }
}
