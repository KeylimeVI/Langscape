import { applyFontDirectionAttribute, fontDirection, fontFamilyValue } from "./css";
import { App, Modal, Setting } from "obsidian";
import type { FontRecord } from "./css";
import type { FontManager } from "./manager";
import { formatFontSpan } from "./spans";
import { t } from "../i18n";

export interface FontPickerOptions {
  manager: FontManager;
  initialText?: string;
  onChoose: (markup: string, record: FontRecord) => void;
}

export class FontPickerModal extends Modal {
  private query = "";
  private listEl: HTMLElement | null = null;

  constructor(
    app: App,
    private readonly options: FontPickerOptions
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    this.options.manager.attachDocument?.(contentEl.ownerDocument);
    contentEl.addClass("langscape-font-picker");
    contentEl.createEl("h2", { text: t("fonts.picker.title") });
    contentEl.createEl("p", {
      cls: "langscape-muted",
      text: t("fonts.picker.desc"),
    });

    new Setting(contentEl)
      .setName(t("common.search"))
      .addText((text) =>
        text.setPlaceholder(t("fonts.picker.filterPlaceholder")).onChange((value) => {
          this.query = value.toLowerCase().trim();
          this.renderList();
        })
      );

    this.listEl = contentEl.createDiv({ cls: "langscape-font-list" });
    this.renderList();
  }

  onClose(): void {
    this.contentEl.empty();
  }

  private renderList(): void {
    const list = this.listEl;
    if (!list) return;
    list.empty();
    const fonts = this.options.manager
      .list()
      .filter((font) => {
        if (!this.query) return true;
        return (
          font.displayName.toLowerCase().includes(this.query) ||
          font.family.toLowerCase().includes(this.query)
        );
      });

    if (fonts.length === 0) {
      list.createDiv({
        cls: "langscape-empty",
        text: this.options.manager.list().length
          ? t("fonts.picker.noMatches")
          : t("fonts.picker.empty"),
      });
      return;
    }

    for (const font of fonts) {
      const row = list.createDiv({ cls: "langscape-font-row" });
      const preview = row.createDiv({ cls: `langscape-font-preview ${font.className}` });
      preview.setCssProps({ "--langscape-font-family": fontFamilyValue(font) });
      applyFontDirectionAttribute(preview, font);
      preview.textContent = this.options.manager.sampleFor(font);
      const meta = row.createDiv({ cls: "langscape-font-meta" });
      const header = meta.createDiv({ cls: "langscape-font-name-row" });
      header.createDiv({ cls: "langscape-font-name", text: font.displayName });
      const dir = fontDirection(font);
      if (dir !== "ltr") {
        header.createSpan({
          cls: "langscape-font-direction-badge",
          text:
            dir === "rtl"
              ? t("fonts.directionBadge.rtl")
              : dir === "rtl-native"
                ? t("fonts.directionBadge.rtlNative")
                : dir === "vertical-rl"
                  ? t("fonts.directionBadge.verticalRl")
                  : t("fonts.directionBadge.verticalLr"),
        });
      }
      if (font.nickname) {
        meta.createDiv({
          cls: "langscape-font-nickname",
          text: `{${font.nickname}: …}`,
        });
      }
      meta.createDiv({
        cls: "langscape-font-source",
        text:
          font.source === "vault"
            ? font.path ?? t("fonts.picker.vaultFont")
            : font.url ?? t("fonts.picker.webFont"),
      });
      if (font.loadStatus === "error" && font.loadError) {
        meta.createDiv({
          cls: "langscape-font-setting-error",
          text: t("settings.fonts.loadError", { error: font.loadError }),
        });
      }
      const button = row.createEl("button", {
        cls: "mod-cta",
        text: t("common.insert"),
      });
      button.addEventListener("click", () => this.choose(font));
      row.addEventListener("dblclick", () => this.choose(font));
    }
  }

  private choose(font: FontRecord): void {
    const content = this.options.initialText?.trim() ?? "";
    this.options.onChoose(formatFontSpan(font.nickname || font.displayName, content), font);
    this.close();
  }
}
