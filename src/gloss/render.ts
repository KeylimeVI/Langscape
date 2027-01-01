import type { App } from "obsidian";
import { html as parse5Html, parseFragment, type DefaultTreeAdapterTypes } from "parse5";
import {
  renderGloss,
  type GlossKind,
  type GlossRenderOptions,
} from "../../hosting/runner/gloss/index.mjs";
import {
  fontDirectionAttributes,
  fontFamilyAttribute,
  fontHeaderBoldAttributes,
  type FontRecord,
} from "../fonts/css";
import type { FontManager } from "../fonts/manager";
import { isLingGlossActive } from "./coexistence";

function escapeHtml(value: string): string {
  return value.replace(/[&<>"']/g, (ch) => {
    switch (ch) {
      case "&": return "&amp;";
      case "<": return "&lt;";
      case ">": return "&gt;";
      case '"': return "&quot;";
      case "'": return "&#39;";
      default: return ch;
    }
  });
}

function renderObsidianFontSpan(record: FontRecord, text: string): string {
  const attrs: Record<string, string> = {
    class: `langscape-font ${record.className}`,
    style: fontFamilyAttribute(record),
    "data-langscape-font": record.displayName,
    spellcheck: "false",
    ...fontDirectionAttributes(record),
    ...fontHeaderBoldAttributes(record),
  };
  const serialized = Object.entries(attrs)
    .map(([key, value]) => `${key}="${escapeHtml(value)}"`)
    .join(" ");
  return `<span ${serialized}>${escapeHtml(text)}</span>`;
}

export function createObsidianGlossOptions(manager: FontManager): GlossRenderOptions {
  return {
    resolveFont: (name: string) => Boolean(manager.find(name)),
    renderFont: (fontName: string, text: string) => {
      const record = manager.find(fontName);
      return record ? renderObsidianFontSpan(record, text) : escapeHtml(text);
    },
  };
}

type ParsedNode = DefaultTreeAdapterTypes.Node;

const GLOSS_TAGS = ["div", "span"] as const;
type GlossTag = (typeof GLOSS_TAGS)[number];
const glossTagSet = new Set<string>(GLOSS_TAGS);

function isGlossTag(tag: string): tag is GlossTag {
  return glossTagSet.has(tag);
}

function isAllowedGlossAttr(name: string): boolean {
  return (
    name === "class" ||
    name === "style" ||
    name === "dir" ||
    name === "spellcheck" ||
    name === "title" ||
    name.startsWith("data-") ||
    name.startsWith("aria-")
  );
}

function appendParsedGlossNode(
  node: ParsedNode,
  parent: DocumentFragment | HTMLElement
): void {
  if ("value" in node && node.nodeName === "#text") {
    parent.appendText(node.value);
    return;
  }
  if (
    !("tagName" in node) ||
    node.namespaceURI !== parse5Html.NS.HTML ||
    !isGlossTag(node.tagName)
  ) {
    return;
  }
  const attrs: Record<string, string> = {};
  for (const attr of node.attrs) {
    if (isAllowedGlossAttr(attr.name)) {
      attrs[attr.name] = attr.value;
    }
  }
  const el = parent.createEl(node.tagName, { attr: attrs });
  for (const child of node.childNodes) {
    appendParsedGlossNode(child, el);
  }
}

export function renderGlossIntoElement(
  target: HTMLElement,
  source: string,
  kind: GlossKind,
  manager: FontManager,
  options?: { emptyText?: string }
): { errors: string[] } {
  const doc = target.ownerDocument;
  manager.attachDocument?.(doc);
  const { html, errors } = renderGloss(source, kind, createObsidianGlossOptions(manager));
  const parsed = parseFragment(html);
  const fragment = createFragment();
  for (const child of parsed.childNodes) {
    appendParsedGlossNode(child, fragment);
  }
  if (fragment.ownerDocument !== doc) {
    doc.adoptNode(fragment);
  }
  target.replaceChildren(fragment);
  if (options?.emptyText) {
    const emptyEl = target.querySelector<HTMLElement>(".ling-gloss-empty");
    if (emptyEl) emptyEl.textContent = options.emptyText;
  }
  return { errors };
}

/**
 * Generic Markdown postprocessor for Reading view and embeds. Matches raw
 * `pre > code.language-gloss` / `language-ngloss` blocks instead of registering
 * competing language code-block processors, and dynamically yields whenever the
 * community `ling-gloss` plugin is active.
 */
export function createGlossPostProcessor(app: App, manager: FontManager) {
  return (el: HTMLElement): void => {
    if (isLingGlossActive(app)) return;
    const codeNodes = [
      ...el.querySelectorAll<HTMLElement>("pre > code.language-gloss, pre > code.language-ngloss"),
    ];
    for (const code of codeNodes) {
      const pre = code.parentElement;
      if (!pre || pre.tagName !== "PRE") continue;
      const kind: GlossKind = code.classList.contains("language-ngloss") ? "ngloss" : "gloss";
      const source = (code.textContent ?? "").replace(/\r?\n$/, "");
      const doc = pre.ownerDocument;
      const host = createDiv({ cls: "langscape-gloss-rendered" });
      if (host.ownerDocument !== doc) doc.adoptNode(host);
      renderGlossIntoElement(host, source, kind, manager);
      pre.replaceWith(host);
    }
  };
}
