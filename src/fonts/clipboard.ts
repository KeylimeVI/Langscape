import type { FontRecord } from "./css";

export interface FontLookup {
  find(name: string): FontRecord | undefined;
  get?(id: string): FontRecord | undefined;
}

interface Segment {
  text: string;
  font?: FontRecord;
}

const BLOCK_TAGS = new Set([
  "ADDRESS",
  "ARTICLE",
  "ASIDE",
  "BLOCKQUOTE",
  "DD",
  "DIV",
  "DL",
  "DT",
  "FIGCAPTION",
  "FIGURE",
  "FOOTER",
  "H1",
  "H2",
  "H3",
  "H4",
  "H5",
  "H6",
  "HEADER",
  "LI",
  "MAIN",
  "NAV",
  "OL",
  "P",
  "PRE",
  "SECTION",
  "TABLE",
  "TBODY",
  "TD",
  "TFOOT",
  "TH",
  "THEAD",
  "TR",
  "UL",
]);

const SKIP_SELECTOR = [
  "script",
  "style",
  ".cm-widgetBuffer",
  ".cm-announced",
  ".table-row-drag-handle",
  ".table-col-drag-handle",
  ".langscape-table-covered",
  ".langscape-font-live-preview",
  ".langscape-font-empty-placeholder",
  '.langscape-tree-label[data-editing="true"]',
].join(",");

/** Find the font record that applies to a DOM node. */
export function fontRecordForElement(
  element: Element | null,
  fonts: FontLookup
): FontRecord | undefined {
  for (let node = element; node; node = node.parentElement) {
    const win = node.ownerDocument.defaultView;
    if (win && node.instanceOf(win.HTMLElement)) {
      if (node.hidden || node.style.display === "none" || node.style.visibility === "hidden") {
        return undefined;
      }
    }
    const classes = [...node.classList];
    const fontClass = classes.find((value) => value.startsWith("langscape-font-"));
    if (fontClass) {
      const id = fontClass.slice("langscape-font-".length);
      const record =
        fonts.get?.(id) ?? fonts.find(node.getAttribute("data-langscape-font") ?? "");
      if (record) return record;
    }
    if (classes.includes("langscape-font") || classes.includes("langscape-note-font")) {
      const record = fonts.find(node.getAttribute("data-langscape-font") ?? "");
      if (record) return record;
    }
  }
  return undefined;
}

function endsWithNewline(segments: Segment[]): boolean {
  const last = segments[segments.length - 1];
  return Boolean(last && last.text.endsWith("\n"));
}

function formatWithFont(text: string, record: FontRecord): string {
  const rawName = record.nickname?.trim() || record.displayName.trim();
  const name = rawName
    .replace(/\s+/g, "-")
    .replace(/[{}|'":\r\n]/g, "");
  if (!name || !text) return text;

  const lead = /^\s*/.exec(text)?.[0] ?? "";
  const trail = /\s*$/.exec(text)?.[0] ?? "";
  const core = text.slice(lead.length, text.length - trail.length);
  if (!core) return text;
  const wrapped = core
    .split("}")
    .map((part) => (part ? `{${name}: ${part}}` : ""))
    .join("}");
  return `${lead}${wrapped}${trail}`;
}

function coalesceSegments(segments: Segment[]): Segment[] {
  const merged: Segment[] = [];
  for (const segment of segments) {
    if (!segment.text) continue;
    const prev = merged[merged.length - 1];
    if (prev && prev.font?.id === segment.font?.id) {
      prev.text += segment.text;
    } else {
      merged.push({ ...segment });
    }
  }
  return merged;
}

/**
 * Build the Markdown that should be copied for the current selection. Font
 * text is wrapped in its inline font syntax so pasting it restores the font;
 * non-font text is left alone. Returns null when the selection has no font.
 */
export function fontMarkupForSelection(
  selection: Selection | null,
  fonts: FontLookup
): string | null {
  if (!selection || selection.isCollapsed || selection.rangeCount === 0) {
    return null;
  }
  const selectedText = selection.toString();
  // Source mode already contains the font syntax (or the user deliberately
  // selected the markup). Do not wrap it a second time.
  if (/\{\s*[^{}:\n]+\s*:/.test(selectedText) || selectedText.includes("'''")) {
    return null;
  }

  const range = selection.getRangeAt(0);
  const segments: Segment[] = [];
  let sawFont = false;
  let afterBr = false;

  const pushText = (text: string, font?: FontRecord): void => {
    if (!text) return;
    if (font) sawFont = true;
    segments.push({ text, font });
  };

  const walk = (node: Node, inherited?: FontRecord): void => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (!range.intersectsNode(node)) return;
      const data = node.nodeValue ?? "";
      const start = node === range.startContainer ? Math.max(0, range.startOffset) : 0;
      const end =
        node === range.endContainer ? Math.min(data.length, range.endOffset) : data.length;
      if (end <= start) return;
      let slice = data.slice(start, end);
      if (afterBr) {
        slice = slice.replace(/^\r?\n/, "");
        afterBr = false;
        if (!slice) return;
      }
      const parent = (node as Text).parentElement;
      // Note-level fonts apply to code too; copying code should stay code.
      if (parent?.closest("code, pre, textarea")) {
        pushText(slice);
        return;
      }
      const font = fontRecordForElement(parent, fonts) ?? inherited;
      pushText(slice, font);
      return;
    }
    if (node.nodeType !== Node.ELEMENT_NODE) return;
    const element = node as Element;
    if (element.matches(SKIP_SELECTOR)) return;
    const win = element.ownerDocument.defaultView;
    if (
      win && element.instanceOf(win.HTMLElement) &&
      (element.hidden || element.style.display === "none" || element.style.visibility === "hidden")
    ) {
      return;
    }
    if (!range.intersectsNode(element)) return;
    const inCode = Boolean(element.closest("code, pre, textarea"));
    const font = inCode ? undefined : (fontRecordForElement(element, fonts) ?? inherited);
    if (element.tagName === "BR") {
      segments.push({ text: "\n", font });
      afterBr = true;
      return;
    }
    afterBr = false;
    const block = BLOCK_TAGS.has(element.tagName);
    if (block && !endsWithNewline(segments)) segments.push({ text: "\n", font });
    for (const child of element.childNodes) walk(child, font);
    if (block && !endsWithNewline(segments)) segments.push({ text: "\n", font });
  };

  walk(range.commonAncestorContainer);
  if (!sawFont) return null;

  const result = coalesceSegments(segments)
    .map((segment) => (segment.font ? formatWithFont(segment.text, segment.font) : segment.text))
    .join("")
    .replace(/^\n+|\n+$/g, "");
  return result || null;
}

/** Copying font-rendered text puts the inline font markup on the clipboard. */
export function installFontClipboard(fonts: FontLookup, doc: Document = document): () => void {
  const onCopy = (event: ClipboardEvent): void => {
    const text = fontMarkupForSelection(doc.getSelection(), fonts);
    if (!text) return;
    const clipboard = event.clipboardData;
    if (!clipboard) return;
    clipboard.clearData?.();
    clipboard.setData("text/plain", text);
    event.preventDefault();
  };
  doc.addEventListener("copy", onCopy, true);
  return () => doc.removeEventListener("copy", onCopy, true);
}
