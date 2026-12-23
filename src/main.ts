import {
  Editor,
  MarkdownView,
  Notice,
  Platform,
  Plugin,
  TFolder,
  normalizePath,
} from "obsidian";
import { createStarterVault } from "./demo";
import { installFontClipboard } from "./fonts/clipboard";
import { isFontFile, type FontRecord } from "./fonts/css";
import { findFontSpans, formatFontSpan } from "./fonts/spans";
import { FontManager } from "./fonts/manager";
import { FontDomDecorator } from "./fonts/dom";
import { FontPickerModal } from "./fonts/modal";
import {
  createFontLivePreviewExtension,
  createFontPostProcessor,
  createNoteFontExtension,
  refreshFontViews,
} from "./fonts/render";
import type { LexurgyService } from "./lexurgy/service";
import { DEFAULT_SETTINGS, mergeSettings, type LangscapeSettings } from "./settings";
import { LangscapeSettingTab } from "./settings-ui";
import {
  addTableMenuItems,
  hasTableAtCursor,
  mergeTableCells,
  splitTableCell,
} from "./tables/actions";
import {
  createMergedTableExtension,
  installTableMenuPatch,
} from "./tables/live-preview";
import { createMergedTablePostProcessor } from "./tables/postprocess";
import {
  createSyntaxTreeExtension,
  refreshSyntaxTrees,
} from "./trees/editor";
import type { TreeAlignmentPreference } from "./trees/render";
import { createSyntaxTreePostProcessor } from "./trees/postprocess";
import {
  createGlossLivePreviewExtension,
  getActiveGlossInput,
  insertFontRecordIntoGlossInput,
  refreshGlossViews,
} from "./gloss/editor";
import { createGlossPostProcessor } from "./gloss/render";
import { addLangscapeFileMenu, addLangscapeNoteMenu, isEditorInTableCell } from "./ui/menus";
import { AddPropertyModal } from "./ui/property-modal";
import { insertGloss, isEditorInCode } from "./ui/insert-gloss";
import { QuartzExportModal } from "./quartz/modal";
import { PublishModal } from "./quartz/publish-modal";
import { LocalPreview } from "./quartz/local-preview";
import { handlePublishAuthProtocol } from "./quartz/auth-bridge";
import { insertAudioEmbed } from "./audio/media";
import { AudioRecorderModal } from "./audio/recorder-modal";
import { AudioFilePickerModal } from "./audio/select-modal";
import { createEmptyPhonemeStatsDoc, serializePhonemeStatsDoc } from "./phonstats/model";
import {
  PHONEME_STATS_EXTENSION,
  PHONEME_STATS_VIEW_TYPE,
  PhonemeStatsView,
} from "./phonstats/view";
import { describeError } from "./utils/errors";
import { t } from "./i18n";

export default class LangscapePlugin extends Plugin {
  settings: LangscapeSettings = { ...DEFAULT_SETTINGS };
  fontManager!: FontManager;
  private fontDomDecorator: FontDomDecorator | null = null;
  private readonly clipboardCleanups = new Map<Document, () => void>();
  lexurgy?: LexurgyService;
  readonly localPreview = Platform.isDesktopApp ? new LocalPreview() : undefined;
  private testWordsSaveTimer: number | null = null;
  private fontRefreshTimer: number | null = null;

  async onload(): Promise<void> {
    await this.loadSettings();
    this.fontManager = new FontManager(this.app, () => this.settings);
    this.attachFontDocument(document);
    this.registerEvent(
      this.app.workspace.on("window-open", (_workspace, win) =>
        this.attachFontDocument(win.document)
      )
    );
    this.registerEvent(
      this.app.workspace.on("window-close", (_workspace, win) =>
        this.detachFontDocument(win.document)
      )
    );
    this.app.workspace.onLayoutReady(() => {
      this.app.workspace.iterateAllLeaves((leaf) =>
        this.attachFontDocument(leaf.view.containerEl.ownerDocument)
      );
    });
    this.fontDomDecorator = new FontDomDecorator(this.app, this.fontManager);

    this.registerView(PHONEME_STATS_VIEW_TYPE, (leaf) => new PhonemeStatsView(leaf));
    this.registerExtensions([PHONEME_STATS_EXTENSION], PHONEME_STATS_VIEW_TYPE);

    if (Platform.isDesktopApp) {
      const { registerDesktopFeatures } = await import("./desktop");
      this.lexurgy = registerDesktopFeatures(this);
    } else {
      this.registerEvent(
        this.app.workspace.on("file-menu", (menu, file, source) => {
          if (source !== "file-explorer-context-menu" || !(file instanceof TFolder)) return;
          addLangscapeFileMenu(menu, {
            onNewPhonemeStats: () => void this.createPhonemeStatsFile(file),
          });
        })
      );
    }
    this.addSettingTab(new LangscapeSettingTab(this));

    const treeAlignment: TreeAlignmentPreference = {
      get: () => this.settings.treeAlignment,
      set: (value) => {
        this.settings.treeAlignment = value;
        void this.saveSettings();
      },
    };
    // Trees and glosses must be processed before fonts: labels and gloss lines
    // can contain font spans, and their renderers apply fonts internally.
    this.registerMarkdownPostProcessor(createSyntaxTreePostProcessor(this.fontManager, treeAlignment));
    this.registerMarkdownPostProcessor(createGlossPostProcessor(this.app, this.fontManager));
    this.registerMarkdownPostProcessor(createMergedTablePostProcessor(this.app));
    this.registerMarkdownPostProcessor(createFontPostProcessor(this.fontManager));
    this.registerEditorExtension(createSyntaxTreeExtension(this.fontManager, this.app, treeAlignment));
    this.registerEditorExtension(createGlossLivePreviewExtension(this.fontManager, this.app));
    this.registerEditorExtension(createMergedTableExtension(this.fontManager));
    this.register(installTableMenuPatch());
    this.registerEditorExtension(createFontLivePreviewExtension(this.fontManager));
    this.registerEditorExtension(createNoteFontExtension(this.fontManager));

    await this.fontManager.refresh();
    this.refreshTreeViews();
    this.fontDomDecorator.start();
    this.register(() => this.fontDomDecorator?.stop());
    this.registerFontEvents();
    this.addCommands();
    this.registerObsidianProtocolHandler?.("langscape-auth", (params) => {
      void handlePublishAuthProtocol(this.app, params);
    });
    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor) => {
        if (!this.app.workspace.getActiveViewOfType(MarkdownView)) return;
        addLangscapeNoteMenu(menu, {
          fonts: this.fontManager.list(),
          inTableCell: isEditorInTableCell(editor),
          inCodeBlock: isEditorInCode(editor),
          onInsertSyntaxTree: () => this.insertSyntaxTree(editor),
          onInsertGloss: () => insertGloss(editor),
          onRecordAudio: () => this.openAudioRecorder(editor),
          onSelectAudioFile: () => this.openAudioFilePicker(editor),
          onAddProperty: () => this.addNoteProperty(),
          onInsertFont: (font) => this.insertFontSpanForRecord(editor, font),
        });
      })
    );

    this.registerEvent(
      this.app.workspace.on("editor-menu", (menu, editor) => {
        if (!this.app.workspace.getActiveViewOfType(MarkdownView)) return;
        addTableMenuItems(menu, editor);
      })
    );
  }

  onunload(): void {
    this.localPreview?.stop();
    if (this.testWordsSaveTimer) window.clearTimeout(this.testWordsSaveTimer);
    if (this.fontRefreshTimer) window.clearTimeout(this.fontRefreshTimer);
    for (const cleanup of this.clipboardCleanups.values()) cleanup();
    this.clipboardCleanups.clear();
    this.fontManager?.unload();
  }

  private attachFontDocument(doc: Document): void {
    this.fontManager.attachDocument(doc);
    if (!this.clipboardCleanups.has(doc)) {
      this.clipboardCleanups.set(doc, installFontClipboard(this.fontManager, doc));
    }
  }

  private detachFontDocument(doc: Document): void {
    this.clipboardCleanups.get(doc)?.();
    this.clipboardCleanups.delete(doc);
    this.fontManager.detachDocument(doc);
  }

  async loadSettings(): Promise<void> {
    const raw = (await this.loadData()) as unknown;
    this.settings = mergeSettings(raw);
  }

  async saveSettings(): Promise<void> {
    await this.saveData(this.settings);
  }

  getTestWords(path: string): string {
    return this.settings.testWords[path] ?? "";
  }

  setTestWords(path: string, words: string): void {
    this.settings.testWords[path] = words;
    if (this.testWordsSaveTimer) window.clearTimeout(this.testWordsSaveTimer);
    this.testWordsSaveTimer = window.setTimeout(() => {
      this.testWordsSaveTimer = null;
      void this.saveSettings();
    }, 800);
  }

  async refreshFonts(): Promise<void> {
    await this.fontManager.refresh();
    this.refreshTreeViews();
    this.fontDomDecorator?.scan();
  }

  /** Rebuild font decorations, tree widgets, and Reading-view panes after fonts finish loading. */
  private refreshTreeViews(): void {
    for (const leaf of this.app.workspace.getLeavesOfType("markdown")) {
      const view = leaf.view as MarkdownView;
      const editor = view.editor as unknown as {
        cm?: {
          dispatch: (spec: unknown) => void;
        };
      };
      try {
        const cm = editor?.cm;
        if (cm) {
          cm.dispatch({
            effects: [
              refreshSyntaxTrees.of(null),
              refreshGlossViews.of(null),
              refreshFontViews.of(null),
            ],
          });
        }
        view.previewMode?.rerender(true);
      } catch {
        // The leaf may be closing while fonts finish loading.
      }
    }
  }

  openSettings(): void {
    const setting = (this.app as unknown as {
      setting?: { open?: () => void; openTabById?: (id: string) => void };
    }).setting;
    setting?.open?.();
    setting?.openTabById?.(this.manifest.id);
  }

  async insertFontSpan(): Promise<void> {
    const activeGlossInput = getActiveGlossInput();
    if (activeGlossInput) {
      if (this.fontManager.list().length === 0) {
        new Notice(t("notices.noFontsLoaded"));
        this.openSettings();
        return;
      }
      const { input } = activeGlossInput;
      const start = input.selectionStart ?? input.value.length;
      const end = input.selectionEnd ?? input.value.length;
      new FontPickerModal(this.app, {
        manager: this.fontManager,
        initialText: input.value.slice(start, end),
        onChoose: (_markup, record) => {
          insertFontRecordIntoGlossInput(activeGlossInput, record);
        },
      }).open();
      return;
    }
    const basesEditor = this.fontDomDecorator?.getActiveBasesEditor() ?? null;
    const view = basesEditor ? null : this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view && !basesEditor) {
      new Notice(t("notices.openMarkdownForFont"));
      return;
    }
    if (this.fontManager.list().length === 0) {
      new Notice(t("notices.noFontsLoaded"));
      this.openSettings();
      return;
    }
    if (basesEditor) {
      const selectedText = basesEditor.ownerDocument.getSelection()?.toString() ?? "";
      new FontPickerModal(this.app, {
        manager: this.fontManager,
        initialText: selectedText,
        onChoose: (_markup, record) => {
          this.fontDomDecorator?.insertFontIntoBasesEditor(basesEditor, record, selectedText);
        },
      }).open();
      return;
    }
    const editor = view!.editor;
    const selection = editor.getSelection();
    const hadSelection = selection.trim().length > 0;
    new FontPickerModal(this.app, {
      manager: this.fontManager,
      initialText: selection,
      onChoose: (markup) => {
        this.applyFontSpanMarkup(editor, markup, hadSelection);
      },
    }).open();
  }

  insertFontSpanForRecord(editor: Editor, font: FontRecord): void {
    const activeGlossInput = getActiveGlossInput();
    if (activeGlossInput) {
      insertFontRecordIntoGlossInput(activeGlossInput, font);
      return;
    }
    const selection = editor.getSelection();
    const hadSelection = selection.trim().length > 0;
    const content = hadSelection ? selection.trim() : "";
    const markup = formatFontSpan(font.nickname || font.displayName, content);
    this.applyFontSpanMarkup(editor, markup, hadSelection);
  }

  private applyFontSpanMarkup(editor: Editor, markup: string, hadSelection: boolean): void {
    const from = editor.getCursor("from");
    editor.replaceSelection(markup);
    const baseOffset = editor.posToOffset(from);
    const span = findFontSpans(markup, { includeEmpty: true })[0];
    if (!hadSelection && span) {
      if (span.contentEnd > span.contentStart) {
        editor.setSelection(
          editor.offsetToPos(baseOffset + span.contentStart),
          editor.offsetToPos(baseOffset + span.contentEnd)
        );
      } else {
        editor.setCursor(editor.offsetToPos(baseOffset + span.contentStart));
      }
    } else if (hadSelection) {
      editor.setCursor(editor.offsetToPos(baseOffset + markup.length));
    } else {
      const contentOffset = span?.contentStart ?? 0;
      editor.setCursor(editor.offsetToPos(baseOffset + contentOffset));
    }
    editor.focus();
  }

  insertSyntaxTree(editor?: Editor): void {
    const target = editor ?? this.app.workspace.getActiveViewOfType(MarkdownView)?.editor;
    if (!target) {
      new Notice(t("notices.openMarkdownForTree"));
      return;
    }
    const template = '{tree: ""}';
    const cursor = target.getCursor();
    const currentLine = target.getLine(cursor.line);
    target.replaceSelection(currentLine.trim() ? `\n${template}` : template);
    target.focus();
  }

  openAudioRecorder(editor?: Editor): void {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    const target = editor ?? view?.editor;
    if (!target) {
      new Notice(t("notices.openMarkdownForAudio"));
      return;
    }
    const sourcePath = view?.file?.path ?? this.app.workspace.getActiveFile?.()?.path ?? "";
    new AudioRecorderModal(this.app, {
      sourcePath,
      audioFolder: this.settings.audioFolder,
      onInserted: (file) => {
        insertAudioEmbed(this.app, target, file, sourcePath);
      },
    }).open();
  }

  openAudioFilePicker(editor?: Editor): void {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    const target = editor ?? view?.editor;
    if (!target) {
      new Notice(t("notices.openMarkdownForAudio"));
      return;
    }
    const sourcePath = view?.file?.path ?? this.app.workspace.getActiveFile?.()?.path ?? "";
    new AudioFilePickerModal(this.app, {
      sourcePath,
      audioFolder: this.settings.audioFolder,
      onSelect: (file) => {
        insertAudioEmbed(this.app, target, file, sourcePath);
      },
    }).open();
  }

  addNoteProperty(): void {
    const view = this.app.workspace.getActiveViewOfType(MarkdownView);
    if (!view?.file) {
      new Notice(t("propertyModal.noActiveNote"));
      return;
    }
    const commands = (
      this.app as unknown as {
        commands?: { executeCommandById?: (id: string) => boolean };
      }
    ).commands;
    if (commands?.executeCommandById?.("markdown:add-metadata-property")) {
      return;
    }
    const metadataEditor = (
      view as unknown as { metadataEditor?: { addProperty?: () => void } }
    ).metadataEditor;
    if (typeof metadataEditor?.addProperty === "function") {
      metadataEditor.addProperty();
      return;
    }
    new AddPropertyModal(this.app, view.file).open();
  }

  async createStarterVault(): Promise<void> {
    await createStarterVault(this.app);
  }

  async createPhonemeStatsFile(folder = this.app.workspace.getActiveFile()?.parent): Promise<void> {
    const { vault, workspace } = this.app;
    const name = t("phonstats.defaultFileName");
    const base = normalizePath(folder && !folder.isRoot() ? `${folder.path}/${name}` : name);
    let path = `${base}.${PHONEME_STATS_EXTENSION}`;
    let index = 2;
    while (vault.getAbstractFileByPath(path)) path = `${base} ${index++}.${PHONEME_STATS_EXTENSION}`;
    try {
      const file = await vault.create(
        path,
        serializePhonemeStatsDoc(createEmptyPhonemeStatsDoc())
      );
      await workspace.getLeaf("tab").openFile(file);
    } catch (error) {
      new Notice(
        t("notices.createFileFailed", {
          extension: PHONEME_STATS_EXTENSION,
          error: describeError(error),
        })
      );
    }
  }

  private registerFontEvents(): void {
    const refresh = () => {
      if (this.fontRefreshTimer) window.clearTimeout(this.fontRefreshTimer);
      this.fontRefreshTimer = window.setTimeout(() => {
        this.fontRefreshTimer = null;
        void this.refreshFonts();
      }, 400);
    };
    this.registerEvent(
      this.app.vault.on("create", (file) => {
        if (isFontFile(file.path)) refresh();
      })
    );
    this.registerEvent(
      this.app.vault.on("modify", (file) => {
        if (isFontFile(file.path)) refresh();
      })
    );
    this.registerEvent(
      this.app.vault.on("delete", (file) => {
        if (isFontFile(file.path)) refresh();
      })
    );
    this.registerEvent(
      this.app.vault.on("rename", (file, oldPath) => {
        if (isFontFile(file.path) || isFontFile(oldPath)) refresh();
      })
    );
  }

  private addCommands(): void {
    this.addCommand({
      id: "insert-font-span",
      name: t("commands.insertFontSpan"),
      checkCallback: (checking) => {
        if (
          !getActiveGlossInput() &&
          !this.app.workspace.getActiveViewOfType(MarkdownView) &&
          !this.fontDomDecorator?.getActiveBasesEditor()
        ) {
          return false;
        }
        if (checking) return true;
        void this.insertFontSpan();
        return true;
      },
    });

    this.addCommand({
      id: "insert-syntax-tree",
      name: t("commands.insertSyntaxTree"),
      checkCallback: (checking) => {
        if (!this.app.workspace.getActiveViewOfType(MarkdownView)) return false;
        if (checking) return true;
        this.insertSyntaxTree();
        return true;
      },
    });

    this.addCommand({
      id: "insert-gloss",
      name: t("commands.insertGloss"),
      editorCheckCallback: (checking, editor) => {
        if (isEditorInTableCell(editor) || isEditorInCode(editor)) return false;
        if (!checking) insertGloss(editor);
        return true;
      },
    });

    this.addCommand({
      id: "record-audio",
      name: t("commands.recordAudio"),
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view || view.getMode?.() === "preview") return false;
        if (checking) return true;
        this.openAudioRecorder(view.editor);
        return true;
      },
    });

    this.addCommand({
      id: "select-audio-file",
      name: t("commands.selectAudioFile"),
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view || view.getMode?.() === "preview") return false;
        if (checking) return true;
        this.openAudioFilePicker(view.editor);
        return true;
      },
    });

    this.addCommand({
      id: "merge-table-cells",
      name: t("commands.mergeTableCells"),
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view || view.getMode() === "preview" || !hasTableAtCursor(view.editor)) {
          return false;
        }
        if (checking) return true;
        mergeTableCells(view.editor);
        return true;
      },
    });

    this.addCommand({
      id: "split-table-cell",
      name: t("commands.splitTableCell"),
      checkCallback: (checking) => {
        const view = this.app.workspace.getActiveViewOfType(MarkdownView);
        if (!view || view.getMode() === "preview" || !hasTableAtCursor(view.editor)) {
          return false;
        }
        if (checking) return true;
        splitTableCell(view.editor);
        return true;
      },
    });

    this.addCommand({
      id: "rescan-fonts",
      name: t("commands.rescanFonts"),
      callback: async () => {
        await this.refreshFonts();
        const count = this.fontManager.list().length;
        new Notice(
          count === 1
            ? t("notices.loadedFontsOne")
            : t("notices.loadedFontsMany", { count })
        );
      },
    });

    this.addCommand({
      id: "export-for-quartz",
      name: t("quartz.command"),
      callback: () => new QuartzExportModal(this.app, this.fontManager.list(), this.settings.treeAlignment).open(),
    });

    this.addCommand({
      id: "publish-with-langscape",
      name: t("publish.command"),
      callback: () => new PublishModal(this.app, this.fontManager.list(), this.settings.treeAlignment, this.localPreview).open(),
    });

    this.addCommand({
      id: "create-starter-vault",
      name: t("commands.createStarterVault"),
      callback: () =>
        void this.createStarterVault().catch((error: unknown) => {
          new Notice(
            t("notices.createStarterVaultFailed", {
              error: error instanceof Error ? error.message : String(error),
            })
          );
        }),
    });

    this.addCommand({
      id: "create-phoneme-stats",
      name: t("phonstats.createCommand"),
      callback: () => void this.createPhonemeStatsFile(),
    });

    this.addCommand({
      id: "open-settings",
      name: t("commands.openSettings"),
      callback: () => this.openSettings(),
    });
  }

}
