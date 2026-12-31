import { setIcon, TextFileView, type EventRef, type TAbstractFile, type WorkspaceLeaf } from "obsidian";
import { decorateFontSpans } from "../fonts/reading-view";
import { t } from "../i18n";
import type { LexurgyService } from "../lexurgy/service";
import type LangscapePlugin from "../main";
import { DEFAULT_SETTINGS } from "../settings";
import { createDocsLinkButton } from "../utils/docs";
import { describeError } from "../utils/errors";
import { listVaultFiles, listVaultFolders } from "../utils/vault";
import type { LashCompletionData, LashFontChoice } from "./autocomplete";
import { checkLashSyntax, LashEditor, type LashSyntaxCheck } from "./editor";
import { previewLash, type LashPreview, type LashWrite } from "./vault";
import { readLscRuleNames } from "./rules";
import { clearSharedVisualClipboard, LashVisualBuilder } from "./visual-builder";
import { copyTextToClipboard } from "./visual-controls";
import { lashToVisual, type VisualCompileResult, type VisualScript } from "./visual-model";

export const LASH_VIEW_TYPE = "langscape-lash";
export const NEW_LASH_TEMPLATE = '"Lash is ready." > print\n';

export type LashEditorMode = "code" | "visual";
type DetailsMode = "pending" | "applied" | "undone";

interface LashWorkbenchDom {
  errorBar: HTMLElement;
  editorHost: HTMLElement;
  visualHost: HTMLElement;
  modeVisualBtn: HTMLButtonElement;
  modeCodeBtn: HTMLButtonElement;
  syntaxBadge: HTMLElement;
  args: HTMLTextAreaElement;
  preview: HTMLButtonElement;
  apply: HTMLButtonElement;
  undo: HTMLButtonElement;
  status: HTMLElement;
  details: HTMLElement;
}

export class LashView extends TextFileView {
  private source = "";
  private mode: LashEditorMode;
  private dom: LashWorkbenchDom | null = null;
  private editor: LashEditor | null = null;
  private visual: LashVisualBuilder | null = null;
  private visualIncomplete: string | null = null;
  private readonly vaultEvents: EventRef[] = [];
  private scriptCheck: object | null = null;
  private revision = 0;
  private busy: "preview" | "apply" | "undo" | null = null;
  private plan: LashPreview | null = null;
  private readonly undoStack: LashPreview[] = [];
  private status: { state: string; text: string } | null = null;
  private lastSyntax: LashSyntaxCheck = { valid: true, empty: true };
  private completionCache: Omit<LashCompletionData, "args" | "fonts"> | null = null;

  constructor(
    leaf: WorkspaceLeaf,
    private readonly lexurgy: LexurgyService,
    private readonly plugin?: LangscapePlugin
  ) {
    super(leaf);
    this.navigation = true;
    this.mode = plugin?.settings.lashEditorMode ?? DEFAULT_SETTINGS.lashEditorMode;
  }

  getViewType(): string { return LASH_VIEW_TYPE; }
  getDisplayText(): string { return this.file?.basename ?? t("lash.title"); }
  getIcon(): string { return "terminal"; }
  getViewData(): string { return this.editor?.getDoc() ?? this.source; }
  getMode(): LashEditorMode { return this.mode; }

  toggleMode(): void {
    this.setMode(this.mode === "visual" ? "code" : "visual");
  }

  setMode(mode: LashEditorMode, persist = true): void {
    if (this.mode === mode && this.dom) {
      if (mode === "visual") this.syncVisualFromSource();
      return;
    }
    this.mode = mode;
    if (persist && this.plugin && this.plugin.settings.lashEditorMode !== mode) {
      this.plugin.settings.lashEditorMode = mode;
      void this.plugin.saveSettings();
    }
    if (mode === "code") {
      this.visual?.cancelGhostOrSelection();
      this.visualIncomplete = null;
      this.editor?.setDoc(this.source);
    }
    this.applyModeVisibility();
    if (mode === "visual") {
      this.syncVisualFromSource();
    } else {
      this.handleSyntax(checkLashSyntax(this.source));
      this.editor?.requestValidation();
    }
    this.renderStatus();
  }

  setViewData(data: string, clear: boolean): void {
    if (!clear && this.source === data) return;
    this.source = data;
    this.visualIncomplete = null;
    if (this.editor) {
      this.editor.setDoc(data);
    }
    if (clear) {
      if (this.dom) this.dom.args.value = "";
      this.scriptCheck = null;
      this.undoStack.length = 0;
    }
    this.invalidate();
    if (this.mode === "visual") {
      this.syncVisualFromSource(clear);
    }
    this.handleSyntax(checkLashSyntax(data));
    this.editor?.requestValidation();
  }

  clear(): void { this.setViewData("", true); }

  async onOpen(): Promise<void> {
    this.contentEl.addClass("langscape-lash-view");
    this.render();
    this.contentEl.addEventListener("keydown", this.onVisualKeyDown);
    this.contentEl.ownerDocument.addEventListener("keydown", this.onVisualKeyDown);
    this.contentEl.addEventListener("paste", this.onVisualPaste);
    this.contentEl.ownerDocument.addEventListener("paste", this.onVisualPaste);
    this.contentEl.addEventListener("copy", this.onInnerCopy);
    const { vault } = this.app;
    this.vaultEvents.push(
      vault.on("create", () => {
        this.completionCache = null;
        this.onVaultChange();
      }),
      vault.on("delete", () => {
        this.completionCache = null;
        this.onVaultChange();
      }),
      vault.on("rename", () => {
        this.completionCache = null;
        this.onVaultChange();
      }),
      vault.on("modify", (file) => {
        this.completionCache = null;
        void this.onVaultModify(file);
      })
    );
  }

  async onClose(): Promise<void> {
    this.contentEl.removeEventListener("keydown", this.onVisualKeyDown);
    this.contentEl.ownerDocument.removeEventListener("keydown", this.onVisualKeyDown);
    this.contentEl.removeEventListener("paste", this.onVisualPaste);
    this.contentEl.ownerDocument.removeEventListener("paste", this.onVisualPaste);
    this.contentEl.removeEventListener("copy", this.onInnerCopy);
    for (const event of this.vaultEvents.splice(0)) this.app.vault.offref(event);
    this.editor?.destroy();
    this.editor = null;
    this.visual?.destroy();
    this.visual = null;
    this.visualIncomplete = null;
    this.dom = null;
    this.scriptCheck = null;
    this.completionCache = null;
    this.undoStack.length = 0;
    this.invalidate();
    this.status = null;
    this.contentEl.empty();
  }

  private onVaultChange(): void {
    // The runtime does not expose dependencies; any vault change might affect a preview.
    // During Apply or Undo the runtime checks its own plan; our own writes emit these events too.
    if (this.plan || this.busy === "preview") this.invalidate();
  }

  private async onVaultModify(file: TAbstractFile): Promise<void> {
    if (!this.plan && this.busy !== "preview") return;
    const script = this.file;
    if (!script || file !== script) {
      this.onVaultChange();
      return;
    }

    // Our debounced editor save also emits modify. Only invalidate if the
    // on-disk script differs; block Apply while checking it.
    const check = {};
    this.scriptCheck = check;
    this.renderStatus();
    let unchanged = false;
    try {
      unchanged = (await this.app.vault.read(script)) === this.source;
    } catch {
      // If the file can't be checked, the preview is no longer safe to apply.
    }
    if (this.scriptCheck !== check) return;
    this.scriptCheck = null;
    if (this.file === script && !unchanged) this.onVaultChange();
    this.renderStatus();
  }

  private invalidate(): void {
    const hadPreview = this.plan !== null || this.busy === "preview";
    this.revision++;
    this.plan = null;
    this.status = hadPreview ? { state: "stale", text: t("lash.stale") } : null;
    this.renderDetails(null);
    this.renderStatus();
  }

  private render(): void {
    const root = this.contentEl;
    root.empty();

    const errorBar = root.createDiv({ cls: "langscape-error-bar is-hidden" });
    errorBar.hidden = true;
    errorBar.addEventListener("click", () => {
      if (this.lastSyntax.line) this.editor?.scrollToLine(this.lastSyntax.line);
    });

    const main = root.createDiv({ cls: "langscape-lash-main" });
    const editorPane = main.createDiv({ cls: "langscape-lash-editor-pane" });

    const modeBar = editorPane.createDiv({ cls: "langscape-lash-mode-bar" });
    const modeSwitch = modeBar.createDiv({
      cls: "langscape-lash-mode-switch",
      attr: { role: "group", "aria-label": t("lash.modeAria") },
    });
    const modeVisualBtn = modeSwitch.createEl("button", {
      cls: "langscape-lash-mode-btn",
      attr: { type: "button", "data-mode": "visual" },
    });
    setIcon(modeVisualBtn.createSpan({ attr: { "aria-hidden": "true" } }), "workflow");
    modeVisualBtn.createSpan({ text: t("lash.modeVisual") });

    const modeCodeBtn = modeSwitch.createEl("button", {
      cls: "langscape-lash-mode-btn",
      attr: { type: "button", "data-mode": "code" },
    });
    setIcon(modeCodeBtn.createSpan({ attr: { "aria-hidden": "true" } }), "code-2");
    modeCodeBtn.createSpan({ text: t("lash.modeCode") });

    createDocsLinkButton(modeBar, {
      section: "lash",
      label: t("docs.button"),
      ariaLabel: t("docs.openLash"),
    });

    const editorHost = editorPane.createDiv({ cls: "langscape-lash-editor" });
    const visualHost = editorPane.createDiv({ cls: "langscape-lash-visual is-hidden" });
    visualHost.hidden = true;

    const resizer = main.createDiv({
      cls: "langscape-lash-resizer",
      attr: {
        role: "separator",
        "aria-orientation": "vertical",
        "aria-label": t("lash.resizerAria"),
        tabindex: "0",
        title: t("lash.resizerTitle"),
      },
    });

    const side = main.createDiv({ cls: "langscape-lash-side" });
    this.setupSideResize(main, resizer, side);

    const workbench = side.createDiv({ cls: "langscape-lash-workbench" });
    const header = workbench.createEl("header", { cls: "langscape-lash-workbench-header" });
    const titleGroup = header.createDiv({ cls: "langscape-lash-workbench-title" });
    setIcon(
      titleGroup.createSpan({ cls: "langscape-lash-workbench-icon", attr: { "aria-hidden": "true" } }),
      this.getIcon()
    );
    titleGroup.createSpan({ text: t("lash.workbench") });
    const syntaxBadge = header.createSpan({
      cls: "langscape-validation-status",
      text: t("lash.syntaxValid"),
    });

    const actions = workbench.createDiv({ cls: "langscape-lash-actions" });
    const preview = actions.createEl("button", {
      text: t("lash.preview"),
      cls: "mod-cta langscape-lash-preview",
      attr: { type: "button", title: `${t("lash.preview")} (Ctrl/Cmd+Enter)` },
    });
    const apply = actions.createEl("button", {
      text: t("lash.apply"),
      cls: "langscape-lash-apply",
      attr: { type: "button" },
    });
    const undo = actions.createEl("button", {
      text: t("lash.undo"),
      cls: "langscape-lash-undo",
      attr: { type: "button" },
    });

    const status = workbench.createDiv({
      cls: "langscape-lash-status",
      attr: { role: "status", "aria-live": "polite" },
    });

    const argsSection = workbench.createDiv({ cls: "langscape-lash-section langscape-lash-args-section" });
    const argsField = argsSection.createEl("label");
    argsField.createSpan({ text: t("lash.args") });
    const args = argsField.createEl("textarea", {
      cls: "langscape-lash-args",
      attr: { rows: "3", spellcheck: "false", title: t("lash.argsHint") },
    });

    const details = workbench.createDiv({ cls: "langscape-lash-section langscape-lash-details" });

    this.dom = {
      errorBar,
      editorHost,
      visualHost,
      modeVisualBtn,
      modeCodeBtn,
      syntaxBadge,
      args,
      preview,
      apply,
      undo,
      status,
      details,
    };

    this.editor?.destroy();
    this.editor = new LashEditor({
      parent: editorHost,
      doc: this.source,
      onChange: (doc) => {
        if (doc === this.source) return;
        this.source = doc;
        this.invalidate();
        this.requestSave();
      },
      onValidation: (result) => this.handleSyntax(result),
      onSave: () => {
        void this.save();
        this.editor?.requestValidation();
      },
      onPreview: () => {
        void this.preview();
      },
      getCompletionData: () => this.getCompletionData(),
    });

    this.visual?.destroy();
    this.visual = new LashVisualBuilder({
      parent: visualHost,
      getCompletionData: () => this.getCompletionData(),
      readLscRules: (path) => readLscRuleNames(this.app, path),
      onChange: (compiled, script) => this.handleVisualChange(compiled, script),
      onSwitchToCode: () => this.setMode("code"),
      onPreview: () => {
        void this.preview();
      },
    });

    modeVisualBtn.addEventListener("click", () => this.setMode("visual"));
    modeCodeBtn.addEventListener("click", () => this.setMode("code"));
    args.addEventListener("input", () => { if (this.dom?.args === args) this.invalidate(); });
    preview.addEventListener("click", () => { if (this.dom?.preview === preview) void this.preview(); });
    apply.addEventListener("click", () => { if (this.dom?.apply === apply) void this.apply(); });
    undo.addEventListener("click", () => { if (this.dom?.undo === undo) void this.undo(); });

    this.applyModeVisibility();
    if (this.mode === "visual") {
      this.syncVisualFromSource(true);
    }
    this.handleSyntax(checkLashSyntax(this.source));
    this.renderDetails(null);
    this.renderStatus();
  }

  private readonly onVisualKeyDown = (event: KeyboardEvent): void => {
    if (event.defaultPrevented || this.mode !== "visual" || !this.visual || !this.dom) return;
    if (this.visual.isReadOnly() || event.altKey) return;

    const target = event.target instanceof HTMLElement ? event.target : null;
    if (
      target?.closest(".langscape-lash-args") ||
      target?.closest(".cm-editor") ||
      target?.closest(".langscape-path-popover")
    ) {
      return;
    }

    const insideView = !!target && this.contentEl.contains(target);
    if (!insideView) {
      if (!this.contentEl.isConnected) return;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      const activeView = this.app.workspace?.getActiveViewOfType?.(LashView);
      if (activeView && activeView !== this) return;
    }

    if (event.key === "Escape" && !event.ctrlKey && !event.metaKey) {
      if (this.visual.cancelGhostOrSelection()) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }

    if (
      (event.key === "Delete" || event.key === "Backspace") &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.shiftKey &&
      this.visual.hasElementSelection()
    ) {
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      if (this.visual.deleteSelection()) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }

    const mod = event.ctrlKey || event.metaKey;
    if (!mod) return;
    const key = event.key.toLowerCase();

    if (key === "c" && !event.shiftKey && this.visual.hasElementSelection()) {
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      if (this.visual.copySelection()) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }

    if (key === "v" && !event.shiftKey && this.visual.hasCopiedPayload()) {
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement ||
        target?.isContentEditable
      ) {
        return;
      }
      if (this.visual.paste()) {
        event.preventDefault();
        event.stopPropagation();
      }
      return;
    }

    const isUndo = key === "z" && !event.shiftKey;
    const isRedo =
      (key === "z" && event.shiftKey) ||
      (key === "y" && event.ctrlKey && !event.metaKey && !event.shiftKey);
    if (!isUndo && !isRedo) return;

    const handled = isUndo ? this.visual.undo() : this.visual.redo();
    if (handled) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  private readonly onVisualPaste = (event: ClipboardEvent): void => {
    if (event.defaultPrevented || this.mode !== "visual" || !this.visual || !this.dom) return;
    if (this.visual.isReadOnly()) return;

    const target = event.target instanceof HTMLElement ? event.target : null;
    if (
      target instanceof HTMLInputElement ||
      target instanceof HTMLTextAreaElement ||
      target?.isContentEditable ||
      target?.closest(".langscape-lash-args") ||
      target?.closest(".cm-editor") ||
      target?.closest(".langscape-path-popover")
    ) {
      return;
    }

    const insideView = !!target && this.contentEl.contains(target);
    if (!insideView) {
      if (!this.contentEl.isConnected) return;
      const activeView = this.app.workspace?.getActiveViewOfType?.(LashView);
      if (activeView && activeView !== this) return;
    }

    const text = event.clipboardData?.getData("text/plain") ?? "";
    if (this.visual.paste(text)) {
      event.preventDefault();
      event.stopPropagation();
    }
  };

  private readonly onInnerCopy = (event: ClipboardEvent): void => {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target) return;
    if (target.closest(".cm-editor") || target.closest(".langscape-lash-details")) {
      clearSharedVisualClipboard();
    }
  };

  private applyModeVisibility(): void {
    if (!this.dom) return;
    const { editorHost, visualHost, modeVisualBtn, modeCodeBtn } = this.dom;
    const isVisual = this.mode === "visual";
    editorHost.classList.toggle("is-hidden", isVisual);
    editorHost.hidden = isVisual;
    visualHost.classList.toggle("is-hidden", !isVisual);
    visualHost.hidden = !isVisual;
    modeVisualBtn.classList.toggle("is-active", isVisual);
    modeVisualBtn.setAttribute("aria-pressed", String(isVisual));
    modeCodeBtn.classList.toggle("is-active", !isVisual);
    modeCodeBtn.setAttribute("aria-pressed", String(!isVisual));
  }

  private syncVisualFromSource(resetHistory = false): void {
    if (!this.visual) return;
    this.visualIncomplete = null;
    if (!this.source.trim()) {
      this.visual.setScript({ pipelines: [] }, resetHistory);
      return;
    }
    try {
      this.visual.setScript(lashToVisual(this.source), resetHistory);
    } catch (error) {
      const raw = describeError(error);
      const match = /^Line (\d+):\s*(.*)$/.exec(raw);
      this.visual.setParseError({
        line: match ? Number(match[1]) : undefined,
        message: match ? match[2] : raw,
      });
    }
  }

  private handleVisualChange(compiled: VisualCompileResult, script: VisualScript): void {
    const isBlankEmpty =
      script.pipelines.length === 1 &&
      script.pipelines[0].sources.length === 0 &&
      script.pipelines[0].steps.length === 0;
    if (isBlankEmpty) {
      this.visualIncomplete = null;
      if (this.source !== "") {
        this.source = "";
        this.editor?.setDoc("");
        this.invalidate();
        this.requestSave();
      }
      this.handleSyntax(checkLashSyntax(this.source));
      this.renderStatus();
      return;
    }
    if (compiled.incomplete.length > 0) {
      this.visualIncomplete = compiled.incomplete[0];
      this.invalidate();
      this.handleSyntax(this.lastSyntax);
      this.renderStatus();
      return;
    }
    this.visualIncomplete = null;
    if (compiled.source !== this.source) {
      this.source = compiled.source;
      this.editor?.setDoc(this.source);
      this.invalidate();
      this.requestSave();
    }
    this.handleSyntax(checkLashSyntax(this.source));
    this.renderStatus();
  }

  private setupSideResize(main: HTMLElement, handle: HTMLElement, side: HTMLElement): void {
    const win = main.ownerDocument.defaultView ?? window;
    const body = main.ownerDocument.body;
    const minSide = 280;
    const minEditor = 320;
    const defaultSide = DEFAULT_SETTINGS.lashPanelWidth;

    const getWidth = (): number => this.plugin?.settings.lashPanelWidth ?? defaultSide;
    const applyWidth = (width: number, save = false): void => {
      const bounded = Math.round(
        Math.max(minSide, Math.min(width, Math.max(minSide, main.clientWidth - minEditor)))
      );
      side.setCssProps({ "--langscape-lash-side-width": `${bounded}px` });
      handle.setAttribute("aria-valuenow", String(bounded));
      if (save && this.plugin && this.plugin.settings.lashPanelWidth !== bounded) {
        this.plugin.settings.lashPanelWidth = bounded;
        void this.plugin.saveSettings();
      }
    };

    if (typeof win.requestAnimationFrame === "function") {
      win.requestAnimationFrame(() => applyWidth(getWidth()));
    } else {
      applyWidth(getWidth());
    }

    handle.addEventListener("pointerdown", (event) => {
      if (event.button !== 0 || main.clientWidth <= 760) return;
      event.preventDefault();
      const startX = event.clientX;
      const startWidth = side.getBoundingClientRect().width;
      const rtl = win.getComputedStyle(main).direction === "rtl";
      const move = (moveEvent: PointerEvent): void => {
        const delta = rtl ? moveEvent.clientX - startX : startX - moveEvent.clientX;
        applyWidth(startWidth + delta);
      };
      const finish = (): void => {
        win.removeEventListener("pointermove", move);
        win.removeEventListener("pointerup", finish);
        win.removeEventListener("pointercancel", finish);
        body.removeClass("langscape-resizing");
        applyWidth(side.getBoundingClientRect().width, true);
      };
      win.addEventListener("pointermove", move);
      win.addEventListener("pointerup", finish);
      win.addEventListener("pointercancel", finish);
      body.addClass("langscape-resizing");
    });

    handle.addEventListener("dblclick", () => {
      applyWidth(defaultSide, true);
    });

    handle.addEventListener("keydown", (event) => {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      const current = side.getBoundingClientRect().width;
      const rtl = win.getComputedStyle(main).direction === "rtl";
      const grow = rtl ? event.key === "ArrowRight" : event.key === "ArrowLeft";
      applyWidth(current + (grow ? 24 : -24), true);
    });
  }

  private handleSyntax(result: LashSyntaxCheck): void {
    this.lastSyntax = result;
    if (!this.dom) return;
    const { syntaxBadge, errorBar } = this.dom;
    syntaxBadge.removeClass("is-valid", "is-error", "is-checking");
    if (this.mode === "visual" && this.visualIncomplete) {
      syntaxBadge.addClass("is-checking");
      syntaxBadge.textContent = t("lash.syntaxIncomplete");
      errorBar.addClass("is-hidden");
      errorBar.hidden = true;
      errorBar.empty();
      return;
    }
    if (result.empty) {
      syntaxBadge.textContent = t("lash.syntaxEmpty");
      errorBar.addClass("is-hidden");
      errorBar.hidden = true;
      errorBar.empty();
      return;
    }
    if (result.valid) {
      syntaxBadge.addClass("is-valid");
      syntaxBadge.textContent = t("lash.syntaxValid");
      errorBar.addClass("is-hidden");
      errorBar.hidden = true;
      errorBar.empty();
      return;
    }
    syntaxBadge.addClass("is-error");
    const line = result.line ?? 1;
    syntaxBadge.textContent = t("lash.syntaxErrorLine", { line });
    errorBar.removeClass("is-hidden");
    errorBar.hidden = false;
    errorBar.empty();
    errorBar.createSpan({ cls: "langscape-error-label", text: t("soundchange.lineLabel", { line }) });
    errorBar.createSpan({ text: result.message ?? "Syntax error." });
    errorBar.setAttr("title", t("soundchange.clickToJumpError"));
  }

  private readArgs(): string[] {
    if (!this.dom?.args.value) return [];
    return this.dom.args.value.replace(/\r?\n$/, "").split(/\r?\n/);
  }

  private async getCompletionData(): Promise<LashCompletionData> {
    const args = this.readArgs();
    const currentPath = this.file?.path;
    const fonts = this.getFontChoices();
    const withCurrent = (cached: Omit<LashCompletionData, "args" | "fonts">): LashCompletionData => ({
      ...cached,
      lashFiles: (cached.lashFiles ?? []).filter((path) => path !== currentPath),
      fonts,
      args,
    });
    if (this.completionCache) {
      return withCurrent(this.completionCache);
    }
    const { vault, metadataCache } = this.app;
    if (!vault || typeof vault.getRoot !== "function") {
      return {
        mdFiles: [],
        lscFiles: [],
        lashFiles: [],
        folders: [],
        fonts,
        propertiesByFile: new Map(),
        allProperties: [],
        args,
      };
    }
    try {
      const [files, folders] = await Promise.all([
        listVaultFiles(vault, (f) => /^(md|lsc|lash)$/i.test(f.extension)),
        listVaultFolders(vault),
      ]);
      const mdFiles: string[] = [];
      const lscFiles: string[] = [];
      const lashFiles: string[] = [];
      const propertiesByFile = new Map<string, string[]>();
      const allProps = new Set<string>();
      for (const file of files) {
        if (/^lsc$/i.test(file.extension)) {
          lscFiles.push(file.path);
          continue;
        }
        if (/^lash$/i.test(file.extension)) {
          lashFiles.push(file.path);
          continue;
        }
        mdFiles.push(file.path);
        const frontmatter = metadataCache?.getFileCache?.(file)?.frontmatter;
        if (frontmatter && typeof frontmatter === "object") {
          const keys = Object.keys(frontmatter).filter((key) => key !== "position").sort((a, b) => a.localeCompare(b));
          if (keys.length) {
            propertiesByFile.set(file.path, keys);
            for (const key of keys) allProps.add(key);
          }
        }
      }
      const folderPaths = folders.map((f) => f.path).filter((path) => path && path !== "/");
      this.completionCache = {
        mdFiles,
        lscFiles,
        lashFiles,
        folders: folderPaths,
        propertiesByFile,
        allProperties: [...allProps].sort((a, b) => a.localeCompare(b)),
      };
      return withCurrent(this.completionCache);
    } catch {
      return {
        mdFiles: [],
        lscFiles: [],
        lashFiles: [],
        folders: [],
        fonts,
        propertiesByFile: new Map(),
        allProperties: [],
        args,
      };
    }
  }

  private getFontChoices(): LashFontChoice[] {
    return (this.plugin?.fontManager?.list?.() ?? []).map((font) => ({
      name: font.nickname?.trim() || font.displayName,
      label: font.displayName,
    }));
  }

  private renderStatus(): void {
    if (!this.dom) return;
    const { args, preview, apply, undo, status } = this.dom;
    const locked = this.busy === "apply" || this.busy === "undo";
    const incomplete = this.mode === "visual" ? this.visualIncomplete : null;
    preview.disabled = !!this.busy || !!this.scriptCheck || !this.source.trim() || !!incomplete;
    apply.disabled = !!this.busy || !!this.scriptCheck || !this.plan?.writes.length || !!incomplete;
    undo.disabled = !!this.busy || !!this.scriptCheck || !this.undoStack.length;
    args.readOnly = locked;
    this.editor?.setReadOnly(locked);
    this.visual?.setReadOnly(locked);
    const message = incomplete
      ? { state: "stale", text: t("lash.visual.incompleteHint", { reason: incomplete }) }
      : this.status;
    if (!this.busy && !message) {
      status.hidden = true;
      status.classList.add("is-hidden");
      status.dataset.state = "idle";
      status.textContent = "";
      return;
    }
    status.hidden = false;
    status.classList.remove("is-hidden");
    status.dataset.state = this.busy ? "running" : message!.state;
    status.textContent =
      this.busy === "preview"
        ? t("lash.previewing")
        : this.busy === "apply"
          ? t("lash.applying")
          : this.busy === "undo"
            ? t("lash.undoing")
            : message!.text;
  }

  private renderDetails(
    data: { writes: readonly LashWrite[]; output: readonly string[] } | null,
    mode: DetailsMode = "pending"
  ): void {
    if (!this.dom) return;
    const { details } = this.dom;
    details.empty();
    details.hidden = !data || !(data.writes.length || data.output.length);
    if (!data) return;
    if (data.writes.length) {
      const headingKey =
        mode === "applied"
          ? "lash.appliedChanges"
          : mode === "undone"
            ? "lash.undoneChanges"
            : "lash.pendingChanges";
      details.createEl("h3", { text: t(headingKey) });
      const writes = details.createEl("ul", { cls: "langscape-lash-writes" });
      data.writes.forEach((write, index) => {
        const entry = writes.createEl("li").createEl("details");
        if (mode === "pending" && index === 0) {
          entry.open = true;
        }
        const summary = entry.createEl("summary");
        const badgeKey =
          mode === "undone"
            ? write.before === null
              ? "lash.removed"
              : "lash.restored"
            : write.before === null
              ? "lash.create"
              : "lash.overwrite";
        summary.createEl("strong", { text: t(badgeKey) });
        summary.append(" ");
        summary.createEl("code", { cls: "langscape-lash-path", text: write.path });
        if (write.before !== null) {
          entry.createEl("h4", { text: t("lash.before") });
          entry.createEl("pre", { text: write.before });
        }
        entry.createEl("h4", { text: t("lash.after") });
        entry.createEl("pre", { text: write.after });
      });
    }
    if (data.output.length) {
      const doc = details.ownerDocument;
      const resultsHeader = details.createDiv({ cls: "langscape-lash-results-header" });
      resultsHeader.createEl("h3", { text: t("lash.results") });

      const copyAllBtn = resultsHeader.createEl("button", {
        cls: "langscape-lash-copy-all-btn",
        attr: {
          type: "button",
          "data-action": "copy-all-results",
          "aria-label": t("lash.copyAll"),
          title: t("lash.copyAll"),
        },
      });
      const copyAllIcon = copyAllBtn.createSpan({
        cls: "langscape-lash-copy-icon",
        attr: { "aria-hidden": "true" },
      });
      setIcon(copyAllIcon, "copy");
      const copyAllLabel = copyAllBtn.createSpan({ text: t("lash.copyAll") });
      let copyAllTimer: ReturnType<typeof setTimeout> | null = null;
      copyAllBtn.addEventListener("click", () => {
        void copyTextToClipboard(data.output.join("\n"), doc).then((ok) => {
          if (!ok) return;
          copyAllBtn.classList.add("is-copied");
          setIcon(copyAllIcon, "check");
          copyAllLabel.textContent = t("lash.copied");
          if (copyAllTimer !== null) clearTimeout(copyAllTimer);
          copyAllTimer = setTimeout(() => {
            copyAllTimer = null;
            if (!copyAllBtn.isConnected) return;
            copyAllBtn.classList.remove("is-copied");
            setIcon(copyAllIcon, "copy");
            copyAllLabel.textContent = t("lash.copyAll");
          }, 1400);
        });
      });

      const outputBox = details.createDiv({ cls: "langscape-lash-output-box" });
      const output = outputBox.createEl("ol", { cls: "langscape-lash-output" });
      data.output.forEach((result, index) => {
        const row = output.createEl("li", { cls: "langscape-lash-output-line" });
        row.createSpan({
          cls: "langscape-lash-output-num",
          text: String(index + 1),
          attr: { "aria-hidden": "true" },
        });
        const resultText = row.createDiv({
          cls: "langscape-lash-output-text",
          text: result,
        });
        const fonts = this.plugin?.fontManager;
        if (fonts && result.includes("{")) decorateFontSpans(resultText, fonts);
        const copyLineBtn = row.createEl("button", {
          cls: "langscape-lash-output-copy",
          attr: {
            type: "button",
            "data-action": "copy-result-line",
            "aria-label": t("lash.copyLine"),
            title: t("lash.copyLine"),
          },
        });
        setIcon(copyLineBtn, "copy");
        let lineTimer: ReturnType<typeof setTimeout> | null = null;
        copyLineBtn.addEventListener("click", (event) => {
          event.stopPropagation();
          void copyTextToClipboard(result, doc).then((ok) => {
            if (!ok) return;
            copyLineBtn.classList.add("is-copied");
            setIcon(copyLineBtn, "check");
            if (lineTimer !== null) clearTimeout(lineTimer);
            lineTimer = setTimeout(() => {
              lineTimer = null;
              if (!copyLineBtn.isConnected) return;
              copyLineBtn.classList.remove("is-copied");
              setIcon(copyLineBtn, "copy");
            }, 1400);
          });
        });
      });
    }
  }

  private async preview(): Promise<void> {
    if (
      !this.dom ||
      this.busy ||
      this.scriptCheck ||
      !this.source.trim() ||
      (this.mode === "visual" && this.visualIncomplete)
    ) {
      return;
    }
    const revision = this.revision;
    const source = this.source;
    const values = this.readArgs();
    this.busy = "preview";
    this.plan = null;
    this.status = null;
    this.renderDetails(null);
    this.renderStatus();
    try {
      const plan = await previewLash(
        this.app,
        source,
        values,
        (changes, words) => this.lexurgy.apply(changes, words),
        this.file?.path
      );
      if (revision !== this.revision) return;
      this.plan = plan;
      this.status = { state: "success", text: t(plan.writes.length ? "lash.review" : "lash.noChanges") };
      this.renderDetails(plan, "pending");
    } catch (error) {
      if (revision === this.revision) {
        this.status = { state: "error", text: t("lash.previewError", { error: describeError(error) }) };
      }
    } finally {
      this.busy = null;
      this.renderStatus();
    }
  }

  private async apply(): Promise<void> {
    const plan = this.plan;
    if (!this.dom || !plan?.writes.length || this.busy || this.scriptCheck) return;
    const revision = this.revision;
    this.plan = null;
    this.busy = "apply";
    this.renderStatus();
    try {
      await plan.commit();
      if (plan.canUndo) this.undoStack.push(plan);
      if (revision !== this.revision) return;
      this.status = { state: "success", text: t("lash.applied") };
      this.renderDetails(plan, "applied");
    } catch (error) {
      if (plan.canUndo) this.undoStack.push(plan);
      if (revision !== this.revision) return;
      this.status = { state: "error", text: t("lash.applyError", { error: describeError(error) }) };
      this.renderDetails(null);
    } finally {
      this.busy = null;
      this.renderStatus();
    }
  }

  private async undo(): Promise<void> {
    const run = this.undoStack[this.undoStack.length - 1];
    if (!this.dom || !run || this.busy || this.scriptCheck) return;
    this.plan = null;
    this.revision++;
    const revision = this.revision;
    this.busy = "undo";
    this.renderStatus();
    try {
      const undone = await run.undo();
      this.undoStack.pop();
      if (revision !== this.revision) return;
      this.status = { state: "success", text: t("lash.undone") };
      this.renderDetails({ writes: undone, output: [] }, "undone");
    } catch (error) {
      if (!run.canUndo) this.undoStack.pop();
      if (revision !== this.revision) return;
      this.status = { state: "error", text: t("lash.undoError", { error: describeError(error) }) };
      this.renderDetails(null);
    } finally {
      this.busy = null;
      this.renderStatus();
    }
  }
}
