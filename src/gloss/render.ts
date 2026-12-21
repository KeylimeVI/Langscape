import type { App } from "obsidian";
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
  const template = doc.createElement("template");
  template.innerHTML = html;
  target.replaceChildren(template.content);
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
      const host = doc.createElement("div");
      host.className = "langscape-gloss-rendered";
      renderGlossIntoElement(host, source, kind, manager);
      pre.replaceWith(host);
    }
  };
}
