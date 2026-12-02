import { fontFamilyValue, type FontRecord } from "./fonts/css";
import type { CustomFontConfig } from "./fonts/manager";
import {
  Notice,
  PluginSettingTab,
  Setting,
  TFile,
  setIcon,
  type SettingDefinitionItem,
} from "obsidian";
import type { LexurgyService } from "./lexurgy/service";
import type LangscapePlugin from "./main";
import { JAVA_DOWNLOAD_URL } from "./lexurgy/java";
import { LEXURGY_RELEASES_URL, getLexurgySetupHint } from "./lexurgy/setup";
import { confirmAction, promptText } from "./ui/modals";
import { t } from "./i18n";

export class LangscapeSettingTab extends PluginSettingTab {
  plugin: LangscapePlugin;
  private fontChangeUnsub: (() => void) | null = null;
  private fontListContainer: HTMLElement | null = null;
  private lexurgyStatusEl: HTMLElement | null = null;

  constructor(plugin: LangscapePlugin) {
    super(plugin.app, plugin);
    this.plugin = plugin;
  }

  getSettingDefinitions(): SettingDefinitionItem[] {
    const lexurgy = this.plugin.lexurgy;
    const lexurgySetupHint = getLexurgySetupHint();
    const items: SettingDefinitionItem[] = [
      {
        type: "group",
        heading: t("settings.fonts.heading"),
        items: [
          {
            name: t("settings.fonts.vaultFontsName"),
            desc: t("settings.fonts.vaultFontsDesc"),
            aliases: ["fonts", "rescan", "writing system", "nickname"],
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

    items.push({
      name: `Langscape ${this.plugin.manifest.version}`,
      searchable: false,
    });

    return items;
  }

  getControlValue(key: string): unknown {
    if (key === "javaPath") return this.plugin.settings.javaPath;
    if (key === "lexurgyPath") return this.plugin.settings.lexurgyPath;
    return undefined;
  }

  async setControlValue(key: string, value: unknown): Promise<void> {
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

  display(): void {
    const { containerEl } = this;
    this.unsubscribeFonts();
    containerEl.empty();
    containerEl.addClass("langscape-settings");

    // Obsidian 1.15+ renders Settings in its own window/Document, which does not
    // fire workspace "window-open". Attach it so FontFaces render in previews.
    this.plugin.fontManager.attachDocument(containerEl.ownerDocument);

    this.renderFonts();
    this.fontChangeUnsub = this.plugin.fontManager.onChange(() => {
      if (!this.fontListContainer?.isConnected) {
        this.unsubscribeFonts();
        return;
      }
      this.plugin.fontManager.attachDocument(this.fontListContainer.ownerDocument);
      this.renderFontList(this.fontListContainer);
    });
    if (this.plugin.lexurgy) this.renderLexurgy(this.plugin.lexurgy);
    else this.containerEl.createEl("p", {
      cls: "langscape-muted",
      text: t("settings.lexurgy.desktopOnly"),
    });
    this.renderAbout();
  }

  hide(): void {
    this.unsubscribeFonts();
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

  private renderFonts(): void {
    const { containerEl } = this;
    const heading = new Setting(containerEl).setName(t("settings.fonts.heading")).setHeading();
    heading.addButton((button) =>
      button.setButtonText(t("settings.fonts.rescan")).onClick(async () => {
        await this.rescanFonts();
      })
    );
    containerEl.createEl("p", {
      cls: "langscape-muted",
      text: t("settings.fonts.vaultFontsDesc"),
    });

    this.fontListContainer = containerEl.createDiv({ cls: "langscape-font-settings-host" });
    this.renderFontList(this.fontListContainer);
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
      const preview = row.createDiv({
        cls: `langscape-font-setting-preview ${font.className}`,
      });
      preview.setCssProps({ "--langscape-font-family": fontFamilyValue(font) });
      preview.setText(this.plugin.fontManager.sampleFor(font));
      const info = row.createDiv({ cls: "langscape-font-setting-info" });
      info.createDiv({ cls: "langscape-font-setting-name", text: font.displayName });
      const code = font.nickname?.trim() || font.displayName.replace(/\s+/g, "-");
      info.createDiv({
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
      const actions = row.createDiv({ cls: "langscape-font-setting-actions" });
      const nickname = actions.createEl("button", {
        cls: "clickable-icon",
        attr: { "aria-label": t("settings.fonts.setNicknameAria") },
      });
      setIcon(nickname, "pencil");
      nickname.addEventListener("click", () => {
        void this.editFontNickname(font);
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
          await this.app.fileManager.trashFile(file);
        }
        delete this.plugin.settings.fontNicknames[font.path];
        delete this.plugin.settings.fontAliases[font.path];
        this.plugin.settings.customFonts = this.plugin.settings.customFonts.filter(
          (entry) => entry.path !== font.path && entry.id !== custom?.id
        );
      } else if (custom) {
        this.plugin.settings.customFonts = this.plugin.settings.customFonts.filter(
          (entry) => entry.id !== custom.id
        );
        delete this.plugin.settings.fontNicknames[custom.id];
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

  private renderLexurgy(lexurgy: LexurgyService): void {
    const { containerEl } = this;
    new Setting(containerEl).setName(t("settings.lexurgy.heading")).setHeading();
    const status = containerEl.createDiv({ cls: "langscape-lexurgy-setting-status" });
    status.createDiv({ cls: "langscape-muted", text: t("common.checking") });
    this.lexurgyStatusEl = status;
    void this.refreshLexurgyStatus(lexurgy, status);

    containerEl.createEl("p", { cls: "langscape-muted", text: getLexurgySetupHint() });
    containerEl.createEl("a", {
      text: t("settings.lexurgy.openReleases"),
      href: LEXURGY_RELEASES_URL,
      attr: { target: "_blank", rel: "noopener noreferrer" },
    });
    new Setting(containerEl)
      .addButton((button) =>
        button.setButtonText(t("settings.lexurgy.testButton")).onClick(async () => {
          await this.testLexurgy(lexurgy, status);
        })
      );

    const advanced = containerEl.createEl("details", { cls: "langscape-settings-details" });
    advanced.createEl("summary", { text: t("common.advanced") });
    const body = advanced.createDiv({ cls: "langscape-settings-details-body" });

    new Setting(body)
      .setName(t("settings.lexurgy.javaPathName"))
      .setDesc(t("settings.lexurgy.javaPathDesc"))
      .addText((text) =>
        text
          .setPlaceholder("/usr/bin/java")
          .setValue(this.plugin.settings.javaPath)
          .onChange(async (value) => {
            await this.setControlValue("javaPath", value);
          })
      );

    new Setting(body)
      .setName(t("settings.lexurgy.lexurgyPathName"))
      .setDesc(t("settings.lexurgy.lexurgyPathDesc"))
      .addText((text) =>
        text
          .setPlaceholder("/home/you/lexurgy")
          .setValue(this.plugin.settings.lexurgyPath)
          .onChange(async (value) => {
            await this.setControlValue("lexurgyPath", value);
          })
      );

    body.createEl("p", {
      cls: "langscape-muted",
      text: t("settings.lexurgy.thirdPartyDesc"),
    });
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

  private renderAbout(): void {
    this.containerEl.createEl("p", {
      cls: "langscape-muted langscape-version",
      text: `Langscape ${this.plugin.manifest.version}`,
    });
  }
}
