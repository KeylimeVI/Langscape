import type { MarkdownPostProcessorContext } from "obsidian";
import {
  applyFontDirectionAttribute,
  applyFontHeaderBoldAttribute,
  fontDirection,
  fontFamilyAttribute,
  fontFamilyValue,
  type FontRecord,
} from "./css";
import type { FontManager } from "./manager";
import {
  findFontSpans,
  formatFontSpan,
  isEscaped,
  parseFontSpanSegments,
  type FontSpan,
} from "./spans";

export interface FontDecorateOptions {
  /** Bases metadata cells are contenteditable even when not actively edited. */
  includeEditable?: boolean;
}

const SKIP_ELEMENT_SELECTOR = "code, pre, script, style, textarea, .langscape-font";

const BLOCK_ELEMENT_TAGS = new Set([
  "P",
  "DIV",
  "BLOCKQUOTE",
  "LI",
  "TD",
  "TH",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "FIGCAPTION",
]);

interface InlineTextPiece {
  kind: "text";
  node: Text;
  start: number;
  end: number;
}

interface InlineBrPiece {
  kind: "br";
  node: HTMLElement;
  start: number;
  end: number;
}

type InlinePiece = InlineTextPiece | InlineBrPiece;

interface UnclosedFontOpener {
  name: string;
  record: FontRecord;
  start: number;
  contentStart: number;
  closeToken: "}" | "'''";
}

function hasFontMarkup(text: string): boolean {
  return (
    text.includes("{font:") ||
    /\{\s*[^{}:\n]+\s*:/.test(text) ||
    text.includes("'''") ||
    text.includes("\\'''")
  );
}

function isEditable(element: HTMLElement): boolean {
  const editable = element.closest<HTMLElement>(
    '[contenteditable], input, textarea, [role="textbox"]'
  );
  if (!editable) return false;
  const win = editable.ownerDocument.defaultView;
  if (
    win &&
    (editable.instanceOf(win.HTMLInputElement) || editable.instanceOf(win.HTMLTextAreaElement))
  ) {
    return true;
  }
  return editable.getAttribute("contenteditable") !== "false";
}

function createElementInDoc<K extends keyof HTMLElementTagNameMap>(
  doc: Document,
  tag: K
): HTMLElementTagNameMap[K] {
  const el = createEl(tag);
  if (el.ownerDocument !== doc) doc.adoptNode(el);
  return el;
}

function shouldSkipElement(el: Element, options: FontDecorateOptions): boolean {
  if (el.closest(SKIP_ELEMENT_SELECTOR)) return true;
  if (!options.includeEditable && el.instanceOf(HTMLElement) && isEditable(el)) return true;
  return false;
}

function applyFontElementAttrs(
  el: HTMLElement,
  record: FontRecord,
  isBlock: boolean,
  isMultiline: boolean
): void {
  el.classList.add("langscape-font", record.className);
  if (isBlock) el.classList.add("langscape-font-block");
  if (isMultiline) el.classList.add("langscape-font-multiline");
  el.setAttribute("style", fontFamilyAttribute(record));
  el.setAttribute("spellcheck", "false");
  el.dataset.langscapeFont = record.displayName;
  applyFontDirectionAttribute(el, record);
  applyFontHeaderBoldAttribute(el, record);
}

function collectInlinePieces(
  container: Element,
  options: FontDecorateOptions
): { pieces: InlinePiece[]; text: string } {
  const pieces: InlinePiece[] = [];
  let text = "";

  const walk = (node: Node): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      const value = node.nodeValue ?? "";
      if (!value) return;
      const start = text.length;
      text += value;
      pieces.push({ kind: "text", node: node as Text, start, end: text.length });
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const el = node as HTMLElement;
    if (shouldSkipElement(el, options)) {
      text += "\uFFFC";
      return;
    }
    if (el.tagName === "BR") {
      const start = text.length;
      text += "\n";
      pieces.push({ kind: "br", node: el, start, end: start + 1 });
      return;
    }
    for (const child of [...el.childNodes]) {
      walk(child);
    }
  };

  for (const child of [...container.childNodes]) {
    walk(child);
  }
  return { pieces, text };
}

function deleteVirtualRange(pieces: InlinePiece[], from: number, to: number): void {
  if (to <= from) return;
  for (let i = pieces.length - 1; i >= 0; i--) {
    const piece = pieces[i];
    const overlapStart = Math.max(from, piece.start);
    const overlapEnd = Math.min(to, piece.end);
    if (overlapEnd <= overlapStart) continue;
    if (piece.kind === "br") {
      piece.node.remove();
    } else {
      const localStart = overlapStart - piece.start;
      const localEnd = overlapEnd - piece.start;
      const value = piece.node.nodeValue ?? "";
      piece.node.nodeValue = value.slice(0, localStart) + value.slice(localEnd);
    }
  }
}

function locateDomBoundary(
  pieces: InlinePiece[],
  offset: number,
  edge: "start" | "end"
): { container: Node; offset: number } | null {
  if (edge === "start") {
    for (const piece of pieces) {
      if (offset < piece.start) {
        if (piece.kind === "text" && piece.node.isConnected) {
          return { container: piece.node, offset: 0 };
        }
        if (piece.kind === "br" && piece.node.parentNode) {
          const idx = [...piece.node.parentNode.childNodes].indexOf(piece.node);
          if (idx >= 0) return { container: piece.node.parentNode, offset: idx };
        }
      }
      if (offset >= piece.start && offset < piece.end) {
        if (piece.kind === "text") {
          return { container: piece.node, offset: offset - piece.start };
        }
        if (piece.node.parentNode) {
          const idx = [...piece.node.parentNode.childNodes].indexOf(piece.node);
          if (idx >= 0) return { container: piece.node.parentNode, offset: idx };
        }
      }
    }
    return null;
  }

  for (let i = pieces.length - 1; i >= 0; i--) {
    const piece = pieces[i];
    if (offset > piece.end) {
      if (piece.kind === "text" && piece.node.isConnected) {
        return { container: piece.node, offset: piece.node.nodeValue?.length ?? 0 };
      }
      if (piece.kind === "br" && piece.node.parentNode) {
        const idx = [...piece.node.parentNode.childNodes].indexOf(piece.node);
        if (idx >= 0) return { container: piece.node.parentNode, offset: idx + 1 };
      }
    }
    if (offset > piece.start && offset <= piece.end) {
      if (piece.kind === "text") {
        return { container: piece.node, offset: offset - piece.start };
      }
      if (piece.node.parentNode) {
        const idx = [...piece.node.parentNode.childNodes].indexOf(piece.node);
        if (idx >= 0) return { container: piece.node.parentNode, offset: idx + 1 };
      }
    }
  }
  return null;
}

function findUnclosedFontOpener(
  text: string,
  manager: FontManager,
  expectedName?: string
): UnclosedFontOpener | null {
  const resolve = (name: string) => Boolean(manager.find(name));
  const complete = findFontSpans(text, { resolve });
  let cursor = complete.length > 0 ? complete[complete.length - 1].end : 0;

  while (cursor < text.length) {
    const brace = text.indexOf("{", cursor);
    const triple = text.indexOf("'''", cursor);
    if (brace < 0 && triple < 0) return null;

    if (brace >= 0 && (triple < 0 || brace < triple)) {
      if (!isEscaped(text, brace)) {
        if (text.startsWith("{font:", brace)) {
          const pipe = text.indexOf("|", brace + "{font:".length);
          if (pipe > 0 && text.indexOf("}", pipe + 1) < 0) {
            const name = text.slice(brace + "{font:".length, pipe).trim();
            if (name && !/[{}|\r\n]/.test(name)) {
              const record = manager.find(name);
              if (record && (!expectedName || manager.find(expectedName)?.id === record.id)) {
                return {
                  name,
                  record,
                  start: brace,
                  contentStart: pipe + 1,
                  closeToken: "}",
                };
              }
            }
          }
        } else {
          const colon = text.indexOf(":", brace + 1);
          if (colon > 0 && text.indexOf("}", colon + 1) < 0) {
            const name = text.slice(brace + 1, colon).trim();
            if (name && !/[{}|\r\n"']/.test(name)) {
              const record = manager.find(name);
              if (record && (!expectedName || manager.find(expectedName)?.id === record.id)) {
                let contentStart = colon + 1;
                while (
                  contentStart < text.length &&
                  (text[contentStart] === " " || text[contentStart] === "\t")
                ) {
                  contentStart++;
                }
                if (contentStart < text.length && text[contentStart] === "\r") contentStart++;
                if (contentStart < text.length && text[contentStart] === "\n") contentStart++;
                return {
                  name,
                  record,
                  start: brace,
                  contentStart,
                  closeToken: "}",
                };
              }
            }
          }
        }
      }
      cursor = brace + 1;
    } else {
      if (!isEscaped(text, triple)) {
        const after = text.slice(triple + 3);
        if (!after.includes("'''")) {
          const sep = after.search(/\s/);
          const name = (sep > 0 ? after.slice(0, sep) : after).trim();
          if (name && !/[{}|\r\n']/.test(name)) {
            const record = manager.find(name);
            if (record && (!expectedName || manager.find(expectedName)?.id === record.id)) {
              let offset = sep > 0 ? sep : after.length;
              while (offset < after.length && (after[offset] === " " || after[offset] === "\t")) {
                offset++;
              }
              if (offset < after.length && after[offset] === "\r") offset++;
              if (offset < after.length && after[offset] === "\n") offset++;
              return {
                name,
                record,
                start: triple,
                contentStart: triple + 3 + offset,
                closeToken: "'''",
              };
            }
          }
        }
      }
      cursor = triple + 3;
    }
  }

  return null;
}

function wrapDomRangeInFontSpan(
  doc: Document,
  pieces: InlinePiece[],
  from: number,
  to: number,
  record: FontRecord,
  isBlock: boolean,
  isMultiline: boolean
): HTMLElement | null {
  const startBoundary = locateDomBoundary(pieces, from, "start");
  const endBoundary = locateDomBoundary(pieces, to, "end");
  if (!startBoundary || !endBoundary) return null;

  const range = doc.createRange();
  try {
    range.setStart(startBoundary.container, startBoundary.offset);
    range.setEnd(endBoundary.container, endBoundary.offset);
  } catch {
    return null;
  }

  const extracted = range.extractContents();
  const span = createElementInDoc(doc, "span");
  applyFontElementAttrs(span, record, isBlock, isMultiline);
  span.appendChild(extracted);
  range.insertNode(span);
  return span;
}

function decorateInlineBlocks(
  root: HTMLElement,
  manager: FontManager,
  doc: Document,
  options: FontDecorateOptions
): void {
  const candidates: HTMLElement[] = [];
  const visit = (el: HTMLElement): void => {
    if (shouldSkipElement(el, options)) return;
    let hasBlockChild = false;
    for (const child of el.children) {
      if (BLOCK_ELEMENT_TAGS.has(child.tagName)) {
        hasBlockChild = true;
        visit(child as HTMLElement);
      }
    }
    if (!hasBlockChild && el.childNodes.length > 1) {
      candidates.push(el);
    }
  };
  visit(root);

  const resolve = (name: string) => Boolean(manager.find(name));
  for (const container of candidates) {
    if (shouldSkipElement(container, options)) continue;
    const raw = container.textContent ?? "";
    if (!hasFontMarkup(raw)) continue;

    // Loop right-to-left re-collecting pieces after each mutation so offsets stay exact.
    for (let guard = 0; guard < 200; guard++) {
      const { pieces, text } = collectInlinePieces(container, options);
      if (pieces.length <= 1) break;
      const spans = findFontSpans(text, { resolve }).filter((span) => {
        const startPiece = pieces.find((p) => span.start >= p.start && span.start < p.end);
        const endPiece = pieces.find((p) => span.end > p.start && span.end <= p.end);
        return Boolean(startPiece && endPiece && startPiece !== endPiece);
      });
      if (spans.length === 0) break;
      const span = spans[spans.length - 1];
      const record = manager.find(span.name);
      if (!record) break;

      const isStandalone =
        text.slice(0, span.start).trim().length === 0 &&
        text.slice(span.end).trim().length === 0;
      const isMultiline = span.content.includes("\n");
      const isBlock = isStandalone && (isMultiline || fontDirection(record) !== "ltr");
      const hasBr = pieces.some(
        (piece) =>
          piece.kind === "br" && piece.start >= span.contentStart && piece.end <= span.contentEnd
      );

      // Delete closing delimiter, then wrap content, then delete opening delimiter.
      const beforeCloseLen = span.contentEnd;
      deleteVirtualRange(pieces, span.contentEnd, span.end);
      const afterClose = collectInlinePieces(container, options);
      const wrapped = wrapDomRangeInFontSpan(
        doc,
        afterClose.pieces,
        span.contentStart,
        beforeCloseLen,
        record,
        isBlock,
        isMultiline && !hasBr
      );
      if (!wrapped) break;
      const afterWrap = collectInlinePieces(container, options);
      deleteVirtualRange(afterWrap.pieces, span.start, span.contentStart);
    }
  }
}

function isBlockEmpty(el: Element): boolean {
  if (el.querySelector("img, svg, canvas, video, audio, iframe, hr, input")) return false;
  return (el.textContent ?? "").trim().length === 0;
}

function decorateMultiBlockSpans(
  root: HTMLElement,
  manager: FontManager,
  doc: Document,
  options: FontDecorateOptions
): void {
  const containers: HTMLElement[] = [];
  const collectContainers = (el: HTMLElement): void => {
    if (shouldSkipElement(el, options)) return;
    if (el.children.length >= 2) containers.push(el);
    for (const child of [...el.children]) {
      if (child.instanceOf(HTMLElement)) collectContainers(child);
    }
  };
  collectContainers(root);

  for (const container of containers) {
    if (!container.isConnected && container !== root) continue;
    if (shouldSkipElement(container, options)) continue;

    let i = 0;
    while (i < container.children.length) {
      const startChild = container.children[i] as HTMLElement;
      if (!startChild || shouldSkipElement(startChild, options)) {
        i++;
        continue;
      }
      const startCollected = collectInlinePieces(startChild, options);
      const opener = findUnclosedFontOpener(startCollected.text, manager);
      if (!opener) {
        i++;
        continue;
      }

      let closeChildIndex = -1;
      let closeOffset = -1;
      for (let j = i + 1; j < container.children.length; j++) {
        const candidate = container.children[j] as HTMLElement;
        if (shouldSkipElement(candidate, options)) continue;
        const collected = collectInlinePieces(candidate, options);
        const idx = collected.text.indexOf(opener.closeToken);
        if (idx >= 0) {
          closeChildIndex = j;
          closeOffset = idx;
          break;
        }
      }

      if (closeChildIndex < 0) {
        i++;
        continue;
      }

      const wrapper = createElementInDoc(doc, "div");
      applyFontElementAttrs(wrapper, opener.record, true, false);
      const closeChild = container.children[closeChildIndex] as HTMLElement;
      const middleChildren: HTMLElement[] = [];
      for (let k = i + 1; k < closeChildIndex; k++) {
        middleChildren.push(container.children[k] as HTMLElement);
      }

      // Insert wrapper right before startChild (or after it if startChild keeps prefix text).
      const hasPrefix = startCollected.text.slice(0, opener.start).trim().length > 0;
      deleteVirtualRange(startCollected.pieces, opener.start, opener.contentStart);
      container.insertBefore(wrapper, hasPrefix ? startChild.nextSibling : startChild);

      if (hasPrefix) {
        const afterOpen = collectInlinePieces(startChild, options);
        const boundary = locateDomBoundary(afterOpen.pieces, opener.start, "start");
        const tailEl = createElementInDoc(doc, startChild.tagName.toLowerCase() as keyof HTMLElementTagNameMap);
        if (boundary) {
          const range = doc.createRange();
          range.setStart(boundary.container, boundary.offset);
          range.setEnd(startChild, startChild.childNodes.length);
          tailEl.appendChild(range.extractContents());
        }
        if (!isBlockEmpty(tailEl)) wrapper.appendChild(tailEl);
      } else {
        if (isBlockEmpty(startChild)) {
          startChild.remove();
        } else {
          wrapper.appendChild(startChild);
        }
      }

      for (const mid of middleChildren) {
        wrapper.appendChild(mid);
      }

      const closeCollected = collectInlinePieces(closeChild, options);
      const closeEnd = closeOffset + opener.closeToken.length;
      const hasSuffix = closeCollected.text.slice(closeEnd).trim().length > 0;
      deleteVirtualRange(closeCollected.pieces, closeOffset, closeEnd);

      if (hasSuffix) {
        const afterClose = collectInlinePieces(closeChild, options);
        const boundary = locateDomBoundary(afterClose.pieces, closeOffset, "end");
        const headEl = createElementInDoc(doc, closeChild.tagName.toLowerCase() as keyof HTMLElementTagNameMap);
        if (boundary) {
          const range = doc.createRange();
          range.setStart(closeChild, 0);
          range.setEnd(boundary.container, boundary.offset);
          headEl.appendChild(range.extractContents());
        }
        if (!isBlockEmpty(headEl)) wrapper.appendChild(headEl);
      } else if (isBlockEmpty(closeChild)) {
        closeChild.remove();
      } else {
        wrapper.appendChild(closeChild);
      }

      i = [...container.children].indexOf(wrapper) + 1;
    }
  }
}

export function decorateFontSpans(
  root: HTMLElement,
  manager: FontManager,
  doc: Document = root.ownerDocument,
  options: FontDecorateOptions = {}
): void {
  manager.attachDocument?.(doc);

  // 1. Multi-paragraph blocks inside the same container (e.g. blockquotes or multi-<p> fragments).
  decorateMultiBlockSpans(root, manager, doc, options);

  // 2. Multi-node inline spans within a block (e.g. `<br>` line breaks or nested inline markup).
  decorateInlineBlocks(root, manager, doc, options);

  // 3. Single-text-node spans and escaped openers.
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest(SKIP_ELEMENT_SELECTOR)) {
        return NodeFilter.FILTER_REJECT;
      }
      if (!options.includeEditable && isEditable(parent)) {
        return NodeFilter.FILTER_REJECT;
      }
      return hasFontMarkup(node.nodeValue ?? "")
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const text = node.nodeValue ?? "";
    if (!hasFontMarkup(text)) continue;
    const segments = parseFontSpanSegments(text, (name) => Boolean(manager.find(name)));
    if (segments.length === 1 && segments[0].type === "text") {
      if (segments[0].text !== text) node.nodeValue = segments[0].text;
      continue;
    }
    const parentBlock = node.parentElement;
    const onlyTextInParent =
      Boolean(parentBlock) &&
      BLOCK_ELEMENT_TAGS.has(parentBlock!.tagName) &&
      parentBlock!.childNodes.length === 1;
    const fragment = createFragment();
    for (const segment of segments) {
      if (segment.type === "text") {
        fragment.appendText(segment.text);
        continue;
      }
      const record = segment.name ? manager.find(segment.name) : undefined;
      if (!record) {
        fragment.appendText(formatFontSpan(segment.name ?? "", segment.text));
        continue;
      }
      const isMultiline = segment.text.includes("\n");
      const isStandalone =
        onlyTextInParent &&
        segments.every((seg) => seg === segment || (seg.type === "text" && !seg.text.trim()));
      const isBlock = isStandalone && (isMultiline || fontDirection(record) !== "ltr");
      const span = fragment.createSpan({
        cls: `langscape-font ${record.className}`,
        text: segment.text,
        attr: {
          style: fontFamilyAttribute(record),
          spellcheck: "false",
        },
      });
      if (isBlock) span.classList.add("langscape-font-block");
      if (isMultiline) span.classList.add("langscape-font-multiline");
      span.dataset.langscapeFont = record.displayName;
      applyFontDirectionAttribute(span, record);
      applyFontHeaderBoldAttribute(span, record);
    }
    node.replaceWith(fragment);
  }
}

/** Apply a note-level font declared in frontmatter. */
export function applyFrontmatterFont(
  el: HTMLElement,
  frontmatter: unknown,
  manager: FontManager
): void {
  if (!frontmatter || typeof frontmatter !== "object") return;
  const fm = frontmatter as Record<string, unknown>;
  const requested = fm["langscape-font"] ?? fm["langscape_font"];
  if (typeof requested !== "string" || !requested.trim()) return;
  const record = manager.find(requested);
  if (!record) return;
  el.classList.add("langscape-note-font", record.className);
  el.setCssProps({ "--langscape-font-family": fontFamilyValue(record) });
  el.dataset.langscapeFont = record.displayName;
  applyFontDirectionAttribute(el, record);
  applyFontHeaderBoldAttribute(el, record);
}

/** Compute character ranges of Markdown fenced code blocks (``` or ~~~). */
function computeMarkdownCodeFences(text: string): Array<{ from: number; to: number }> {
  const ranges: Array<{ from: number; to: number }> = [];
  let fence: { char: string; len: number; from: number } | null = null;
  let offset = 0;

  while (offset <= text.length) {
    const nl = text.indexOf("\n", offset);
    const lineEnd = nl < 0 ? text.length : nl;
    const line = text.slice(offset, lineEnd).replace(/\r$/, "");
    if (!fence) {
      const open = /^\s{0,3}(`{3,}|~{3,})/.exec(line);
      if (open) {
        fence = { char: open[1][0], len: open[1].length, from: offset };
      }
    } else {
      const closeRe = new RegExp(`^\\s{0,3}${fence.char}{${fence.len},}\\s*$`);
      if (closeRe.test(line)) {
        ranges.push({ from: fence.from, to: lineEnd });
        fence = null;
      }
    }
    if (nl < 0) break;
    offset = nl + 1;
  }

  if (fence) {
    ranges.push({ from: fence.from, to: text.length });
  }
  return ranges;
}

function sectionOffsets(
  text: string,
  lineStart: number,
  lineEnd: number
): { from: number; to: number } | null {
  if (lineStart < 0 || lineEnd < lineStart) return null;
  let line = 0;
  let pos = 0;
  let from = -1;
  let to = -1;

  while (pos <= text.length) {
    const nl = text.indexOf("\n", pos);
    const end = nl < 0 ? text.length : nl;
    if (line === lineStart) from = pos;
    if (line === lineEnd) {
      to = end;
      break;
    }
    if (nl < 0) break;
    pos = nl + 1;
    line++;
  }

  if (from < 0) return null;
  return { from, to: to < 0 ? text.length : to };
}

function wrapElementContentsInFontBlock(
  el: HTMLElement,
  record: FontRecord,
  doc: Document
): void {
  if (el.childNodes.length === 0) return;
  if (
    el.children.length === 1 &&
    (el.firstElementChild?.tagName === "PRE" || el.firstElementChild?.tagName === "CODE")
  ) {
    return;
  }
  const wrapper = createElementInDoc(doc, "div");
  applyFontElementAttrs(wrapper, record, true, false);
  while (el.firstChild) {
    wrapper.appendChild(el.firstChild);
  }
  el.appendChild(wrapper);
}

function decorateCrossSectionSpans(
  el: HTMLElement,
  context: MarkdownPostProcessorContext,
  manager: FontManager
): void {
  if (typeof context?.getSectionInfo !== "function") return;
  const info =
    context.getSectionInfo(el) ??
    (el.firstElementChild?.instanceOf(HTMLElement)
      ? context.getSectionInfo(el.firstElementChild)
      : null);
  if (!info || typeof info.text !== "string") return;

  const bounds = sectionOffsets(info.text, info.lineStart, info.lineEnd);
  if (!bounds) return;

  const fences = computeMarkdownCodeFences(info.text);
  const inFence = (offset: number) => fences.some((r) => offset >= r.from && offset <= r.to);
  const spans = findFontSpans(info.text, {
    resolve: (name) => Boolean(manager.find(name)),
    canStart: (offset) => !inFence(offset),
  });
  const crossing = spans.filter(
    (span) =>
      span.end > bounds.from &&
      span.start <= bounds.to &&
      (span.start < bounds.from || span.end > bounds.to)
  );
  if (crossing.length === 0) return;

  const doc = el.ownerDocument;
  const options: FontDecorateOptions = {};

  // Handle closing spans first, then middle spans, then opening spans.
  const closingSpans: FontSpan[] = [];
  const middleSpans: FontSpan[] = [];
  const openingSpans: FontSpan[] = [];
  for (const span of crossing) {
    if (span.start < bounds.from && span.end <= bounds.to) {
      closingSpans.push(span);
    } else if (span.start < bounds.from && span.end > bounds.to) {
      middleSpans.push(span);
    } else {
      openingSpans.push(span);
    }
  }

  for (const span of closingSpans) {
    const record = manager.find(span.name);
    if (!record) continue;
    const closeToken: "}" | "'''" = info.text.slice(span.contentEnd, span.end).includes("'''")
      ? "'''"
      : "}";
    const collected = collectInlinePieces(el, options);
    const closeIdx = collected.text.indexOf(closeToken);
    if (closeIdx < 0) continue;

    const closeEnd = closeIdx + closeToken.length;
    const hasSuffix = collected.text.slice(closeEnd).trim().length > 0;
    deleteVirtualRange(collected.pieces, closeIdx, closeEnd);

    if (hasSuffix) {
      const after = collectInlinePieces(el, options);
      wrapDomRangeInFontSpan(doc, after.pieces, 0, closeIdx, record, false, false);
    } else if (isBlockEmpty(el)) {
      el.empty();
    } else {
      wrapElementContentsInFontBlock(el, record, doc);
    }
  }

  for (const span of middleSpans) {
    const record = manager.find(span.name);
    if (!record) continue;
    wrapElementContentsInFontBlock(el, record, doc);
  }

  for (const span of openingSpans) {
    const record = manager.find(span.name);
    if (!record) continue;
    const collected = collectInlinePieces(el, options);
    const opener = findUnclosedFontOpener(collected.text, manager, span.name);
    if (!opener) continue;

    const hasPrefix = collected.text.slice(0, opener.start).trim().length > 0;
    deleteVirtualRange(collected.pieces, opener.start, opener.contentStart);

    if (hasPrefix) {
      const after = collectInlinePieces(el, options);
      wrapDomRangeInFontSpan(
        doc,
        after.pieces,
        opener.start,
        after.text.length,
        record,
        false,
        after.text.slice(opener.start).includes("\n")
      );
    } else if (isBlockEmpty(el)) {
      el.empty();
    } else {
      wrapElementContentsInFontBlock(el, record, doc);
    }
  }
}

/** Register the post-processor; returns a function for easy testing. */
export function createFontPostProcessor(manager: FontManager) {
  return (el: HTMLElement, context: MarkdownPostProcessorContext): void => {
    manager.attachDocument?.(el.ownerDocument);
    applyFrontmatterFont(el, context.frontmatter, manager);
    decorateCrossSectionSpans(el, context, manager);
    decorateFontSpans(el, manager);
  };
}
