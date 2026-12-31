import { setIcon } from "obsidian";

export const LANGSCAPE_DOCS_BASE_URL = "https://keylimevi.github.io/Langscape/docs/";

export type LangscapeDocSection = "root" | "lash" | "lexurgy" | "phoneme-stats";

export function langscapeDocsUrl(section: LangscapeDocSection = "root"): string {
  return section === "root"
    ? LANGSCAPE_DOCS_BASE_URL
    : `${LANGSCAPE_DOCS_BASE_URL}#${section}`;
}

export interface DocsLinkButtonOptions {
  section?: LangscapeDocSection;
  label: string;
  ariaLabel: string;
  icon?: string;
  cls?: string;
}

export function createDocsLinkButton(
  parent: HTMLElement,
  options: DocsLinkButtonOptions
): HTMLAnchorElement {
  const section = options.section ?? "root";
  const href = langscapeDocsUrl(section);
  const link = parent.createEl("a", {
    cls: options.cls ? `langscape-docs-link ${options.cls}` : "langscape-docs-link",
    href,
    attr: {
      target: "_blank",
      rel: "noopener noreferrer",
      "aria-label": options.ariaLabel,
      title: options.ariaLabel,
      "data-langscape-docs": section,
    },
  });
  setIcon(link.createSpan({ cls: "langscape-docs-link-icon", attr: { "aria-hidden": "true" } }), options.icon ?? "book-open");
  link.createSpan({ text: options.label });
  return link;
}
