import {
  applyFontDirectionAttribute,
  fontDirection,
  fontFamilyValue,
  normalizeFontDirection,
  type FontDirection,
  type FontRecord,
} from "./fonts/css";
import type { CustomFontConfig } from "./fonts/manager";
import {
  Menu,
  Notice,
  PluginSettingTab,
  TFile,
  normalizePath,
  setIcon,
  type SettingDefinitionItem,
} from "obsidian";
import type { LexurgyService } from "./lexurgy/service";
import type LangscapePlugin from "./main";
import { DEFAULT_SETTINGS } from "./settings";
import { JAVA_DOWNLOAD_URL } from "./lexurgy/java";
import { LEXURGY_RELEASES_URL, getLexurgySetupHint } from "./lexurgy/setup";
import { renderPublishPanel, type PublishPanelController } from "./quartz/publish-editor";
import { confirmAction, promptText } from "./ui/modals";
import { createDocsLinkButton } from "./utils/docs";
import { t } from "./i18n";

export class LangscapeSettingTab extends PluginSettingTab {
  plugin: LangscapePlugin;
  private fontChangeUnsub: (() => void) | null = null;
  private fontListContainer: HTMLElement | null = null;
  private lexurgyStatusEl: HTMLElement | null = null;
  private publishPanel: PublishPanelController | null = null;

  constructor(plugin: LangscapePlugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const lexurgy = this.plugin.lexurgy;
    const lexurgySetupHint = getLexurgySetupHint();
    const items: SettingDefinitionItem[] = [
      {
        name: "Langscape",
        searchable: false,
        render: (setting) => {
          this.containerEl.addClass("langscape-settings");
          setting.settingEl.addClass("langscape-settings-header");
          setting.settingEl.parentElement?.addClass("langscape-settings-header-items");
          setting.settingEl.closest(".setting-group")?.addClass("langscape-settings-header-group");
          setting.infoEl.empty();
          setting.controlEl.detach();
          const titleRow = setting.infoEl.createDiv({ cls: "langscape-settings-title-row" });
          titleRow.createSpan({ cls: "langscape-settings-title", text: "Langscape" });
          titleRow.createSpan({
            cls: "langscape-settings-version",
            text: `v${this.plugin.manifest.version}`,
          });
          createDocsLinkButton(titleRow, {
            section: "root",
            label: t("docs.button"),
            ariaLabel: t("docs.openLangscape"),
            cls: "langscape-settings-docs-link",
          });
        },
      },
      {
        type: "group",
        heading: t("settings.fonts.heading"),
        items: [
          {
            name: t("settings.fonts.vaultFontsName"),
            desc: t("settings.fonts.vaultFontsDesc"),
            aliases: ["fonts", "rescan", "writing system", "nickname", "direction", "rtl", "vertical"],
            render: (setting) => {
              this.containerEl.addClass("langscape-settings");
              // Obsidian 1.15+ renders Settings in its own window/Document, which does not
              // fire workspace "window-open". Attach it so FontFaces render in previews.
              this.plugin.fontManager.attachDocument(setting.settingEl.ownerDocument);
              setting.addButton((button) =>
                button.setButtonText(t("settings.fonts.rescan")).onClick(async () => {
                  await this.rescanFonts();
                })
              );
            },
          },
          {
            name: t("settings.fonts.discoveredName"),
            searchable: false,
            render: (setting) => {
              this.containerEl.addClass("langscape-settings");
              setting.settingEl.addClass("langscape-setting-block-row");
              setting.infoEl.detach();
              setting.controlEl.detach();
              this.plugin.fontManager.attachDocument(setting.settingEl.ownerDocument);
              const host = setting.settingEl.createDiv({ cls: "langscape-font-settings-host" });
              this.fontListContainer = host;
              this.renderFontList(host);
              this.unsubscribeFonts();
              const unsub = this.plugin.fontManager.onChange(() => {
                if (!host.isConnected) {
                  unsub();
                  return;
                }
                this.plugin.fontManager.attachDocument(host.ownerDocument);
                this.renderFontList(host);
              });
              this.fontChangeUnsub = unsub;
              return () => {
                unsub();
                if (this.fontChangeUnsub === unsub) this.fontChangeUnsub = null;
                if (this.fontListContainer === host) this.fontListContainer = null;
              };
            },
          },
        ],
      },
      {
        type: "group",
        heading: t("settings.publish.heading"),
        items: [
          {
            name: t("settings.publish.name"),
            desc: t("settings.publish.desc"),
            aliases: ["publish", "site", "quartz", "hosting", "theme", "slug", "pro"],
            render: (setting) => {
              this.containerEl.addClass("langscape-settings");
              setting.settingEl.addClass("langscape-setting-block-row");
              setting.infoEl.detach();
              setting.controlEl.detach();
              this.publishPanel?.dispose();
              const host = setting.settingEl.createDiv({ cls: "langscape-publish-settings-host" });
              const controller = renderPublishPanel(
                host,
                this.plugin.app,
                () => this.plugin.fontManager.list(),
                this.plugin.settings.treeAlignment,
                { localPreview: this.plugin.localPreview },
              );
              this.publishPanel = controller;
              return () => {
                controller.dispose();
                if (this.publishPanel === controller) this.publishPanel = null;
              };
            },
          },
        ],
      },
      {
        type: "group",
        heading: t("settings.audio.heading"),
        items: [
          {
            name: t("settings.audio.folderName"),
            desc: t("settings.audio.folderDesc"),
            aliases: ["audio", "recording", "microphone", "folder", "attachments"],
            control: {
              type: "text",
              key: "audioFolder",
              placeholder: DEFAULT_SETTINGS.audioFolder,
            },
          },
        ],
      },
    ];

    if (lexurgy) {
      items.push({
        type: "group",
        heading: t("settings.lexurgy.heading"),
        items: [
          {
            name: t("settings.lexurgy.statusName"),
            desc: lexurgySetupHint,
            aliases: ["lexurgy", "java", "sound changes", "test"],
            render: (setting) => {
              setting.settingEl.addClass("langscape-setting-block-row");
              setting.infoEl.detach();
              setting.controlEl.detach();
              const body = setting.settingEl.createDiv({ cls: "langscape-lexurgy-setting-block" });
              const status = body.createDiv({ cls: "langscape-lexurgy-setting-status" });
              status.createDiv({ cls: "langscape-muted", text: t("common.checking") });
              this.lexurgyStatusEl = status;
              void this.refreshLexurgyStatus(lexurgy, status);

              body.createEl("p", { cls: "langscape-muted", text: lexurgySetupHint });
              const footer = body.createDiv({ cls: "langscape-lexurgy-setting-actions" });
              footer.createEl("a", {
                text: t("settings.lexurgy.openReleases"),
                href: LEXURGY_RELEASES_URL,
                attr: { target: "_blank", rel: "noopener noreferrer" },
              });
              const testButton = footer.createEl("button", { text: t("settings.lexurgy.testButton") });
              testButton.addEventListener("click", () => {
                void this.testLexurgy(lexurgy, status);
              });
              return () => {
                if (this.lexurgyStatusEl === status) this.lexurgyStatusEl = null;
              };
            },
          },
          {
            name: t("settings.lexurgy.javaPathName"),
            desc: t("settings.lexurgy.javaPathDesc"),
            aliases: ["jre", "jdk", "java_home"],
            control: {
              type: "text",
              key: "javaPath",
              placeholder: "/usr/bin/java",
            },
          },
          {
            name: t("settings.lexurgy.lexurgyPathName"),
            desc: t("settings.lexurgy.lexurgyPathDesc"),
            aliases: ["cli", "jar", "sound change"],
            control: {
              type: "text",
              key: "lexurgyPath",
              placeholder: "/home/you/lexurgy",
            },
          },
          {
            name: t("settings.lexurgy.thirdPartyName"),
            desc: t("settings.lexurgy.thirdPartyDesc"),
            searchable: false,
          },
        ],
      });
    } else {
      items.push({
        name: t("settings.lexurgy.heading"),
        desc: t("settings.lexurgy.desktopOnly"),
        searchable: false,
      });
    }

    return items;
  }

  getControlValue(key: string): unknown {
    if (key === "audioFolder") return this.plugin.settings.audioFolder;
    if (key === "javaPath") return this.plugin.settings.javaPath;
    if (key === "lexurgyPath") return this.plugin.settings.lexurgyPath;
    return undefined;
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
    if (key === "audioFolder") {
      const raw = typeof value === "string" ? value.trim() : "";
      const cleaned = raw.replace(/^\/+|\/+$/g, "");
      this.plugin.settings.audioFolder = cleaned ? normalizePath(cleaned) : "";
      await this.plugin.saveSettings();
      return;
    }
    if (key !== "javaPath" && key !== "lexurgyPath") return;
    const trimmed = typeof value === "string" ? value.trim() : "";
    if (key === "javaPath") this.plugin.settings.javaPath = trimmed;
    else this.plugin.settings.lexurgyPath = trimmed;
    await this.plugin.saveSettings();
    const lexurgy = this.plugin.lexurgy;
    if (lexurgy) {
      await lexurgy.restart();
      if (this.lexurgyStatusEl?.isConnected) {
        void this.refreshLexurgyStatus(lexurgy, this.lexurgyStatusEl, true);
      }
    }
  }

  hide(): void {
    this.unsubscribeFonts();
    this.publishPanel?.dispose();
    this.publishPanel = null;
    this.fontListContainer = null;
    this.lexurgyStatusEl = null;
  }

  private unsubscribeFonts(): void {
    this.fontChangeUnsub?.();
    this.fontChangeUnsub = null;
  }

  private async rescanFonts(): Promise<void> {
    await this.plugin.refreshFonts();
    const count = this.plugin.fontManager.list().length;
    new Notice(
      count === 1
        ? t("settings.fonts.loadedOne")
        : t("settings.fonts.loadedMany", { count })
    );
    if (this.fontListContainer?.isConnected) {
      this.plugin.fontManager.attachDocument(this.fontListContainer.ownerDocument);
      this.renderFontList(this.fontListContainer);
    }
  }

  private async testLexurgy(lexurgy: LexurgyService, status: HTMLElement): Promise<void> {
    try {
      const result = await lexurgy.testConnection();
      new Notice(t("settings.lexurgy.testSuccess", { version: result.version }));
      await this.refreshLexurgyStatus(lexurgy, status, true);
    } catch (error) {
      new Notice(
        t("settings.lexurgy.testFailed", {
          error: error instanceof Error ? error.message : String(error),
        })
      );
    }
  }

  private renderFontList(host: HTMLElement): void {
    host.empty();
    const fonts = this.plugin.fontManager.list();
    if (fonts.length === 0) {
      host.createEl("p", {
        cls: "langscape-empty",
        text: t("settings.fonts.empty"),
      });
      return;
    }

    const list = host.createDiv({ cls: "langscape-font-settings-list" });
    for (const font of fonts) {
      const row = list.createDiv({ cls: "langscape-font-setting" });
      const head = row.createDiv({ cls: "langscape-font-setting-head" });
      const info = head.createDiv({ cls: "langscape-font-setting-info" });
      const titleRow = info.createDiv({ cls: "langscape-font-setting-title-row" });
      titleRow.createSpan({ cls: "langscape-font-setting-name", text: font.displayName });
      const code = font.nickname?.trim() || font.displayName.replace(/\s+/g, "-");
      titleRow.createSpan({
        cls: "langscape-font-setting-nickname",
        text: `{${code}: text}`,
      });
      info.createDiv({
        cls: "langscape-font-setting-source",
        text:
          font.source === "vault"
            ? font.path ?? t("settings.fonts.sourceVault")
            : font.url ?? t("settings.fonts.sourceWeb"),
      });
      if (font.loadStatus === "error" && font.loadError) {
        info.createDiv({
          cls: "langscape-font-setting-error",
          text: t("settings.fonts.loadError", { error: font.loadError }),
        });
      }
      const actions = head.createDiv({ cls: "langscape-font-setting-actions" });
      const directionSelect = actions.createEl("select", {
        cls: "dropdown langscape-font-direction-select",
        attr: {
          "aria-label": t("settings.fonts.directionAria", { name: font.displayName }),
        },
      });
      const directionOptions: Array<[FontDirection, string]> = [
        ["ltr", t("settings.fonts.directionLtr")],
        ["rtl", t("settings.fonts.directionRtl")],
        ["rtl-native", t("settings.fonts.directionRtlNative")],
        ["vertical-rl", t("settings.fonts.directionVerticalRl")],
        ["vertical-lr", t("settings.fonts.directionVerticalLr")],
      ];
      for (const [value, label] of directionOptions) {
        directionSelect.createEl("option", { value, text: label });
      }
      directionSelect.value = fontDirection(font);
      directionSelect.addEventListener("change", () => {
        void this.updateFontDirection(font, normalizeFontDirection(directionSelect.value));
      });

      const nickname = actions.createEl("button", {
        cls: "clickable-icon",
        attr: { "aria-label": t("settings.fonts.setNicknameAria") },
      });
      setIcon(nickname, "pencil");
      nickname.addEventListener("click", () => {
        void this.editFontNickname(font);
      });

      const more = actions.createEl("button", {
        cls: "clickable-icon langscape-font-more",
        attr: {
          "aria-label": t("settings.fonts.moreOptionsAria", { name: font.displayName }),
        },
      });
      setIcon(more, "more-horizontal");
      more.addEventListener("click", (event) => {
        this.openFontOptionsMenu(font, more, event);
      });

      const customId = font.customId ?? font.id;
      const custom = this.plugin.settings.customFonts.find((entry) => entry.id === customId);
      const isVaultFont = font.source === "vault" && Boolean(font.path);
      if (isVaultFont || custom) {
        const remove = actions.createEl("button", {
          cls: "clickable-icon langscape-font-delete",
          attr: {
            "aria-label": isVaultFont
              ? t("settings.fonts.deleteFontAria")
              : t("settings.fonts.removeFontAria"),
          },
        });
        setIcon(remove, "trash-2");
        remove.addEventListener("click", () => {
          void this.deleteFont(font, isVaultFont, custom);
        });
      }

      const preview = row.createDiv({
        cls: `langscape-font-setting-preview ${font.className}`,
      });
      preview.setCssProps({ "--langscape-font-family": fontFamilyValue(font) });
      applyFontDirectionAttribute(preview, font);
      preview.setText(this.plugin.fontManager.sampleFor(font));
    }
  }

  private async editFontNickname(font: FontRecord): Promise<void> {
    const value = await promptText(this.app, {
      title: t("settings.fonts.nicknameModalTitle"),
      description: t("settings.fonts.nicknameModalDesc"),
      value: font.nickname ?? "",
      placeholder: "tengwar",
      cta: t("common.save"),
    });
    if (value === null) return;
    const clean = value.trim();
    if (clean && !/^[\p{L}\p{N}_-]+$/u.test(clean)) {
      new Notice(t("settings.fonts.nicknameInvalid"));
      return;
    }
    const key = font.path ?? font.customId ?? font.id;
    if (
      clean &&
      Object.entries(this.plugin.settings.fontNicknames).some(
        ([path, existing]) =>
          path !== key && existing.trim().toLowerCase() === clean.toLowerCase()
      )
    ) {
      new Notice(t("settings.fonts.nicknameInUse"));
      return;
    }
    if (clean) this.plugin.settings.fontNicknames[key] = clean;
    else delete this.plugin.settings.fontNicknames[key];
    await this.plugin.saveSettings();
    await this.plugin.refreshFonts();
    if (this.fontListContainer?.isConnected) this.renderFontList(this.fontListContainer);
  }

  private async updateFontDirection(font: FontRecord, direction: FontDirection): Promise<void> {
    const key = font.path ?? font.customId ?? font.id;
    if (!this.plugin.settings.fontDirections) {
      this.plugin.settings.fontDirections = {};
    }
    if (direction === "ltr") {
      delete this.plugin.settings.fontDirections[key];
    } else {
      this.plugin.settings.fontDirections[key] = direction;
    }
    await this.plugin.saveSettings();
    await this.plugin.refreshFonts();
    if (this.fontListContainer?.isConnected) this.renderFontList(this.fontListContainer);
  }

  private openFontOptionsMenu(font: FontRecord, anchorEl: HTMLElement, event: MouseEvent): void {
    const menu = new Menu();
    menu.addItem((item) => {
      item
        .setTitle(t("settings.fonts.disableHeaderBold"))
        .setChecked(Boolean(font.disableHeaderBold))
        .onClick(() => {
          void this.toggleFontHeaderBold(font);
        });
    });
    if (event.clientX === 0 && event.clientY === 0) {
      const rect = anchorEl.getBoundingClientRect();
      menu.showAtPosition({ x: rect.left, y: rect.bottom }, anchorEl.ownerDocument);
    } else {
      menu.showAtMouseEvent(event);
    }
  }

  private async toggleFontHeaderBold(font: FontRecord): Promise<void> {
    const key = font.path ?? font.customId ?? font.id;
    if (!this.plugin.settings.fontDisableHeaderBold) {
      this.plugin.settings.fontDisableHeaderBold = {};
    }
    if (font.disableHeaderBold) {
      delete this.plugin.settings.fontDisableHeaderBold[key];
    } else {
      this.plugin.settings.fontDisableHeaderBold[key] = true;
    }
    await this.plugin.saveSettings();
    await this.plugin.refreshFonts();
    if (this.fontListContainer?.isConnected) this.renderFontList(this.fontListContainer);
  }

  private async deleteFont(
    font: FontRecord,
    isVaultFont: boolean,
    custom: CustomFontConfig | undefined
  ): Promise<void> {
    const confirmed = await confirmAction(this.app, {
      title: isVaultFont
        ? t("settings.fonts.deleteConfirmTitle", { name: font.displayName })
        : t("settings.fonts.removeConfirmTitle", { name: font.displayName }),
      body: isVaultFont
        ? t("settings.fonts.deleteConfirmBody", { path: font.path ?? font.displayName })
        : t("settings.fonts.removeConfirmBody"),
      confirmText: isVaultFont ? t("common.delete") : t("common.remove"),
      warning: true,
    });
    if (!confirmed) return;

    try {
      if (isVaultFont && font.path) {
        const file = this.app.vault.getAbstractFileByPath(font.path);
        if (file instanceof TFile) {
          const trashed = await this.app.fileManager.trashFile(file);
          if (trashed === false) {
            throw new Error(`Could not move ${file.path} to trash.`);
          }
        }
        delete this.plugin.settings.fontNicknames[font.path];
        delete this.plugin.settings.fontAliases[font.path];
        delete this.plugin.settings.fontDirections?.[font.path];
        delete this.plugin.settings.fontDisableHeaderBold?.[font.path];
        this.plugin.settings.customFonts = this.plugin.settings.customFonts.filter(
          (entry) => entry.path !== font.path && entry.id !== custom?.id
        );
      } else if (custom) {
        this.plugin.settings.customFonts = this.plugin.settings.customFonts.filter(
          (entry) => entry.id !== custom.id
        );
        delete this.plugin.settings.fontNicknames[custom.id];
        delete this.plugin.settings.fontDirections?.[custom.id];
        delete this.plugin.settings.fontDisableHeaderBold?.[custom.id];
      }
      await this.plugin.saveSettings();
      await this.plugin.refreshFonts();
      new Notice(
        isVaultFont
          ? t("settings.fonts.deletedNotice", { name: font.displayName })
          : t("settings.fonts.removedNotice", { name: font.displayName })
      );
      if (this.fontListContainer?.isConnected) this.renderFontList(this.fontListContainer);
    } catch (error) {
      new Notice(
        t("settings.fonts.deleteFailedNotice", {
          error: error instanceof Error ? error.message : String(error),
        })
      );
    }
  }

  private async refreshLexurgyStatus(lexurgy: LexurgyService, parent: HTMLElement, force = false): Promise<void> {
    try {
      const env = await lexurgy.getEnvironment(force);
      parent.empty();
      const javaRow = parent.createDiv({ cls: "langscape-status-row" });
      javaRow.createSpan({ cls: "langscape-status-label", text: "Java" });
      if (env.java) {
        javaRow.createSpan({ cls: "langscape-ok", text: env.java.version });
      } else {
        javaRow.createSpan({ cls: "langscape-bad", text: t("common.notFound") });
        const java = javaRow.createEl("a", {
          text: t("settings.lexurgy.getJava"),
          href: JAVA_DOWNLOAD_URL,
        });
        java.setAttr("target", "_blank");
      }

      const lexurgyRow = parent.createDiv({ cls: "langscape-status-row" });
      lexurgyRow.createSpan({ cls: "langscape-status-label", text: "Lexurgy" });
      lexurgyRow.createSpan({
        cls: env.installation ? "langscape-ok" : "langscape-bad",
        text: env.installation ? env.installation.label : t("common.notFound"),
      });

      if (env.error) {
        parent.createDiv({ cls: "langscape-muted", text: env.error });
      }
    } catch (error) {
      parent.empty();
      parent.createDiv({
        cls: "langscape-error",
        text: error instanceof Error ? error.message : String(error),
      });
    }
  }
}
