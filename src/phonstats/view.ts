import { Notice, setIcon, TextFileView, type WorkspaceLeaf } from "obsidian";
import { t } from "../i18n";
import type { LashCompletionData } from "../lash/autocomplete";
import {
  addChipRemove,
  copyTextToClipboard,
  makeAddMoreBtn,
  makeOptionBtn,
  makePickerPill,
} from "../lash/visual-controls";
import type { PathOption } from "../ui/path-picker";
import { describeError } from "../utils/errors";
import { listVaultFiles, listVaultFolders } from "../utils/vault";
import {
  analyzeWords,
  formatReportCsv,
  formatReportMarkdown,
  type PhonemeRow,
  type PhonemeStatsReport,
} from "./analyze";
import { collectCorpus } from "./corpus";
import type { LexurgyPhonology } from "./lexurgy";
import {
  formatPhonemeList,
  nextPhonInputId,
  parsePhonemeList,
  readPhonemeStatsDoc,
  serializePhonemeStatsDoc,
  type PhonemeStatsDoc,
  type PhonStatsInput,
  type PhonStatsInputKind,
} from "./model";

export const PHONEME_STATS_VIEW_TYPE = "langscape-phoneme-stats";
export const PHONEME_STATS_EXTENSION = "phonstats";

type StatsTab = "phonemes" | "bigrams" | "lengths";
type SortKey = "count" | "phoneme" | "words" | "initial" | "medial" | "final";
type CategoryFilter = "all" | "vowel" | "consonant";

export class PhonemeStatsView extends TextFileView {
  private isOpen = false;
  private revision = 0;
  private computeToken = 0;
  private source = "";
  private doc: PhonemeStatsDoc | null = null;
  private parseError: string | null = null;

  private addingInput = false;
  private activeTab: StatsTab = "phonemes";
  private sortBy: SortKey = "count";
  private sortDesc = true;
  private filterQuery = "";
  private categoryFilter: CategoryFilter = "all";

  private report: PhonemeStatsReport | null = null;
  private corpusWarnings: string[] = [];
  private lexurgyPhonology: LexurgyPhonology | null = null;
  private vaultCache: LashCompletionData | null = null;

  private resultsHost: HTMLElement | null = null;
  private phonologyHintHost: HTMLElement | null = null;
  private lexurgySummaryHost: HTMLElement | null = null;
  private debounceTimer: number | null = null;
  private vaultRefreshTimer: number | null = null;

  constructor(leaf: WorkspaceLeaf) {
    super(leaf);
    this.navigation = true;
  }

  getViewType(): string {
    return PHONEME_STATS_VIEW_TYPE;
  }

  getDisplayText(): string {
    return this.file?.basename ?? t("phonstats.title");
  }

  getIcon(): string {
    return "bar-chart-2";
  }

  async onOpen(): Promise<void> {
    this.isOpen = true;
    this.contentEl.addClass("langscape-phonstats-view");

    const scheduleVaultRefresh = (path?: string, oldPath?: string) => {
      this.vaultCache = null;
      if (path && this.file && path === this.file.path) {
        const titleEl = this.contentEl.querySelector<HTMLElement>(".langscape-ps-title-wrap h2");
        if (titleEl) titleEl.textContent = this.getDisplayText();
        return;
      }
      const relevant =
        (!path && !oldPath) ||
        (!!path && /\.(md|lsc)$/i.test(path)) ||
        (!!oldPath && /\.(md|lsc)$/i.test(oldPath));
      if (!relevant) return;
      if (this.vaultRefreshTimer !== null) window.clearTimeout(this.vaultRefreshTimer);
      this.vaultRefreshTimer = window.setTimeout(() => {
        this.vaultRefreshTimer = null;
        if (this.isOpen && this.doc) void this.recompute();
      }, 350);
    };

    if (typeof this.app.vault?.on === "function") {
      this.registerEvent(this.app.vault.on("create", (f) => scheduleVaultRefresh(f.path)));
      this.registerEvent(this.app.vault.on("modify", (f) => scheduleVaultRefresh(f.path)));
      this.registerEvent(this.app.vault.on("delete", (f) => scheduleVaultRefresh(f.path)));
      this.registerEvent(
        this.app.vault.on("rename", (f, oldPath) => scheduleVaultRefresh(f.path, oldPath))
      );
    }

    this.render();
    if (this.doc) void this.recompute();
  }

  async onClose(): Promise<void> {
    this.isOpen = false;
    this.revision++;
    this.computeToken++;
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (this.vaultRefreshTimer !== null) {
      window.clearTimeout(this.vaultRefreshTimer);
      this.vaultRefreshTimer = null;
    }
    this.resultsHost = null;
    this.phonologyHintHost = null;
    this.lexurgySummaryHost = null;
    this.vaultCache = null;
    this.contentEl.empty();
  }

  getViewData(): string {
    return this.source;
  }

  setViewData(data: string, clear: boolean): void {
    if (!clear && data === this.source && (this.doc || this.parseError !== null)) return;
    this.source = data;
    this.revision++;
    this.parseError = null;
    this.doc = null;
    this.addingInput = false;
    try {
      this.doc = readPhonemeStatsDoc(data);
    } catch (error) {
      this.parseError = describeError(error);
    }
    if (this.isOpen) {
      this.render();
      if (this.doc) void this.recompute();
    }
  }

  clear(): void {
    this.source = "";
    this.revision++;
    this.doc = null;
    this.parseError = null;
    this.report = null;
    this.corpusWarnings = [];
    this.lexurgyPhonology = null;
    if (this.isOpen) this.render();
  }

  private commit(doc: PhonemeStatsDoc, opts: { rerender?: boolean; debounceMs?: number } = {}): void {
    this.doc = doc;
    this.source = serializePhonemeStatsDoc(doc);
    this.requestSave();
    if (opts.rerender !== false) {
      this.render();
    }
    if (this.debounceTimer !== null) {
      window.clearTimeout(this.debounceTimer);
      this.debounceTimer = null;
    }
    if (opts.debounceMs && opts.debounceMs > 0) {
      this.debounceTimer = window.setTimeout(() => {
        this.debounceTimer = null;
        void this.recompute();
      }, opts.debounceMs);
    } else {
      void this.recompute();
    }
  }

  private async loadVaultData(): Promise<LashCompletionData> {
    if (this.vaultCache) return this.vaultCache;
    const { vault, metadataCache } = this.app;
    if (!vault || typeof vault.getRoot !== "function") {
      return {
        mdFiles: [],
        lscFiles: [],
        lashFiles: [],
        folders: [],
        propertiesByFile: new Map(),
        allProperties: [],
      };
    }
    try {
      const [files, folders] = await Promise.all([
        listVaultFiles(vault, (f) => /^(md|lsc)$/i.test(f.extension)),
        listVaultFolders(vault),
      ]);
      const mdFiles: string[] = [];
      const lscFiles: string[] = [];
      const propertiesByFile = new Map<string, string[]>();
      const allProps = new Set<string>();
      for (const file of files) {
        if (/^lsc$/i.test(file.extension)) {
          lscFiles.push(file.path);
          continue;
        }
        mdFiles.push(file.path);
        const frontmatter = metadataCache?.getFileCache?.(file)?.frontmatter;
        if (frontmatter && typeof frontmatter === "object") {
          const keys = Object.keys(frontmatter)
            .filter((key) => key !== "position")
            .sort((a, b) => a.localeCompare(b));
          if (keys.length) {
            propertiesByFile.set(file.path, keys);
            for (const key of keys) allProps.add(key);
          }
        }
      }
      this.vaultCache = {
        mdFiles,
        lscFiles,
        lashFiles: [],
        folders: folders.map((f) => f.path).filter((path) => path && path !== "/"),
        propertiesByFile,
        allProperties: [...allProps].sort((a, b) => a.localeCompare(b)),
      };
      return this.vaultCache;
    } catch {
      return {
        mdFiles: [],
        lscFiles: [],
        lashFiles: [],
        folders: [],
        propertiesByFile: new Map(),
        allProperties: [],
      };
    }
  }

  private folderOptions(data: LashCompletionData): PathOption[] {
    return [
      { path: "/", kind: "folder", icon: "folder", detail: t("lash.visual.vaultRoot") },
      ...data.folders.map((folder): PathOption => ({ path: folder, kind: "folder", icon: "folder" })),
    ];
  }

  private propertyOptions(
    data: LashCompletionData,
    hint: { folder?: string; file?: string }
  ): PathOption[] {
    const localProps = new Set<string>();
    if (hint.file) {
      for (const p of data.propertiesByFile.get(hint.file) ?? []) localProps.add(p);
    } else if (hint.folder) {
      const prefix = hint.folder === "/" ? "" : `${hint.folder}/`;
      for (const [path, props] of data.propertiesByFile.entries()) {
        if (path.startsWith(prefix) && !path.slice(prefix.length).includes("/")) {
          for (const p of props) localProps.add(p);
        }
      }
    }
    const seen = new Set<string>();
    const options: PathOption[] = [];
    const push = (prop: string, detail: string) => {
      if (!prop || seen.has(prop)) return;
      seen.add(prop);
      options.push({ path: prop, kind: "file", icon: "tag", detail });
    };
    for (const p of [...localProps].sort((a, b) => a.localeCompare(b))) push(p, "note");
    for (const p of data.allProperties) push(p, "vault");
    return options;
  }

  async recompute(): Promise<void> {
    const doc = this.doc;
    if (!doc) return;
    const token = ++this.computeToken;
    try {
      const corpus = await collectCorpus(this.app, doc);
      if (token !== this.computeToken || !this.isOpen) return;

      this.corpusWarnings = corpus.warnings;
      this.lexurgyPhonology = corpus.lexurgyPhonology;

      const phonemes =
        doc.phonology.mode === "lexurgy"
          ? corpus.lexurgyPhonology?.symbols ?? []
          : doc.phonology.customPhonemes;

      this.report = analyzeWords(corpus.words, {
        inventoryMode: doc.phonology.mode,
        phonemes,
        diacritics:
          doc.phonology.mode === "lexurgy" ? corpus.lexurgyPhonology?.diacritics : undefined,
        categories:
          doc.phonology.mode === "lexurgy" ? corpus.lexurgyPhonology?.categories : undefined,
        caseSensitive: doc.phonology.caseSensitive,
      });

      this.renderLexurgySummary();
      this.renderResults();
    } catch (error) {
      if (token !== this.computeToken || !this.isOpen) return;
      this.corpusWarnings = [describeError(error)];
      this.report = null;
      this.renderResults();
    }
  }

  private render(): void {
    this.contentEl.empty();
    this.resultsHost = null;
    this.phonologyHintHost = null;
    this.lexurgySummaryHost = null;
    if (!this.doc && this.parseError === null) return;

    const shell = this.contentEl.createDiv({ cls: "langscape-ps-shell" });
    const header = shell.createEl("header", { cls: "langscape-ps-header" });
    const titleWrap = header.createDiv({ cls: "langscape-ps-title-wrap" });
    setIcon(
      titleWrap.createSpan({ cls: "langscape-ps-icon", attr: { "aria-hidden": "true" } }),
      this.getIcon()
    );
    const heading = titleWrap.createDiv();
    heading.createEl("h2", { text: this.getDisplayText() });
    heading.createEl("p", { text: t("phonstats.subtitle") });

    if (!this.doc) {
      this.renderRecovery(shell);
      return;
    }

    const refreshBtn = header.createEl("button", {
      cls: "langscape-ps-btn",
      attr: { type: "button" },
    });
    setIcon(refreshBtn.createSpan({ attr: { "aria-hidden": "true" } }), "refresh-cw");
    refreshBtn.createSpan({ text: t("phonstats.refresh") });
    refreshBtn.addEventListener("click", () => {
      this.vaultCache = null;
      void this.recompute();
    });

    const configGrid = shell.createDiv({ cls: "langscape-ps-config" });
    this.renderInputsCard(configGrid, this.doc);
    this.renderPhonologyCard(configGrid, this.doc);

    this.resultsHost = shell.createDiv({ cls: "langscape-ps-results" });
    this.renderResults();
  }

  private renderRecovery(shell: HTMLElement): void {
    const recovery = shell.createDiv({ cls: "langscape-ps-card langscape-ps-recovery" });
    recovery.createEl("h3", { text: t("phonstats.recoveryTitle") });
    recovery.createEl("p", { text: t("phonstats.recoveryDesc") });
    const textarea = recovery.createEl("textarea", {
      cls: "langscape-recipe-source",
      attr: { rows: "9", spellcheck: "false" },
    });
    textarea.value = this.source;
    const errorEl = recovery.createDiv({ cls: "langscape-error", text: this.parseError ?? "" });
    const applyBtn = recovery.createEl("button", {
      cls: "mod-cta",
      text: t("phonstats.recoveryApply"),
      attr: { type: "button" },
    });
    applyBtn.addEventListener("click", () => {
      try {
        const parsed = readPhonemeStatsDoc(textarea.value);
        this.parseError = null;
        this.commit(parsed);
      } catch (err) {
        errorEl.textContent = describeError(err);
      }
    });
  }

  private renderInputsCard(parent: HTMLElement, doc: PhonemeStatsDoc): void {
    const card = parent.createEl("section", { cls: "langscape-ps-card" });
    const heading = card.createDiv({ cls: "langscape-ps-card-head" });
    heading.createEl("h3", { text: t("phonstats.inputsHeading") });

    if (doc.inputs.length === 0) {
      card.createEl("p", { cls: "langscape-ps-hint", text: t("phonstats.inputsEmptyHint") });
      this.renderInputOptions(card);
      return;
    }

    const chipsRow = card.createDiv({ cls: "langscape-ps-chips" });
    for (const input of doc.inputs) {
      this.renderInputChip(chipsRow, input);
    }
    makeAddMoreBtn(
      chipsRow,
      "langscape-f-opt-input",
      "data-ps-add-input",
      t("phonstats.addInput"),
      this.addingInput,
      () => {
        this.addingInput = !this.addingInput;
        this.render();
      }
    );

    if (this.addingInput) {
      const panel = card.createDiv({ cls: "langscape-f-add-panel" });
      this.renderInputOptions(panel);
    }
  }

  private renderInputOptions(parent: HTMLElement): void {
    const row = parent.createDiv({ cls: "langscape-ps-option-row" });
    const addKind = (kind: PhonStatsInputKind) => {
      if (!this.doc) return;
      const next = this.createBlankInput(kind);
      this.addingInput = false;
      this.commit({ ...this.doc, inputs: [...this.doc.inputs, next] });
    };
    makeOptionBtn(
      row,
      "langscape-f-opt-input",
      "folders",
      t("phonstats.input.folderProperty"),
      "data-ps-input-kind",
      "folder-property",
      () => addKind("folder-property")
    );
    makeOptionBtn(
      row,
      "langscape-f-opt-input",
      "folder",
      t("phonstats.input.folderTitles"),
      "data-ps-input-kind",
      "folder-titles",
      () => addKind("folder-titles")
    );
    makeOptionBtn(
      row,
      "langscape-f-opt-input",
      "tag",
      t("phonstats.input.noteProperty"),
      "data-ps-input-kind",
      "note-property",
      () => addKind("note-property")
    );
    makeOptionBtn(
      row,
      "langscape-f-opt-input",
      "file-text",
      t("phonstats.input.noteBody"),
      "data-ps-input-kind",
      "note-body",
      () => addKind("note-body")
    );
    makeOptionBtn(
      row,
      "langscape-f-opt-input",
      "type",
      t("phonstats.input.text"),
      "data-ps-input-kind",
      "text",
      () => addKind("text")
    );
  }

  private createBlankInput(kind: PhonStatsInputKind): PhonStatsInput {
    const id = nextPhonInputId();
    switch (kind) {
      case "folder-property":
        return { id, kind, folder: "", property: "" };
      case "folder-titles":
        return { id, kind, folder: "" };
      case "note-property":
        return { id, kind, file: "", property: "" };
      case "note-body":
        return { id, kind, file: "" };
      case "text":
        return { id, kind, value: "" };
    }
  }

  private updateInput(
    id: string,
    updater: (input: PhonStatsInput) => PhonStatsInput,
    opts?: { rerender?: boolean; debounceMs?: number }
  ): void {
    if (!this.doc) return;
    this.commit(
      {
        ...this.doc,
        inputs: this.doc.inputs.map((item) => (item.id === id ? updater(item) : item)),
      },
      opts
    );
  }

  private removeInput(id: string): void {
    if (!this.doc) return;
    this.commit({
      ...this.doc,
      inputs: this.doc.inputs.filter((item) => item.id !== id),
    });
  }

  private renderInputChip(parent: HTMLElement, input: PhonStatsInput): void {
    const chip = parent.createDiv({
      cls: `langscape-f-chip langscape-f-chip-input langscape-ps-input-chip${input.kind === "text" ? " is-wide" : ""}`,
    });
    chip.dataset.inputKind = input.kind;

    switch (input.kind) {
      case "folder-property": {
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-folder",
          icon: "folder",
          label: input.folder || t("lash.visual.chooseFolder"),
          isEmpty: !input.folder,
          editable: true,
          title: t("lash.visual.chooseFolder"),
          placeholder: t("lash.visual.chooseFolder"),
          allowCustom: true,
          initialValue: "",
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) => this.folderOptions(data),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "folder-property" ? { ...cur, folder: chosen } : cur
            );
          },
        });
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-prop",
          icon: "tag",
          label: input.property || t("lash.visual.chooseProperty"),
          isEmpty: !input.property,
          editable: true,
          title: t("lash.visual.chooseProperty"),
          placeholder: t("lash.visual.chooseProperty"),
          allowCustom: true,
          initialValue: input.property,
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) => this.propertyOptions(data, { folder: input.folder }),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "folder-property" ? { ...cur, property: chosen.trim() } : cur
            );
          },
        });
        break;
      }
      case "folder-titles": {
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-folder",
          icon: "folder",
          label: input.folder || t("lash.visual.chooseFolder"),
          isEmpty: !input.folder,
          editable: true,
          title: t("lash.visual.chooseFolder"),
          placeholder: t("lash.visual.chooseFolder"),
          allowCustom: true,
          initialValue: "",
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) => this.folderOptions(data),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "folder-titles" ? { ...cur, folder: chosen } : cur
            );
          },
        });
        chip.createSpan({ cls: "langscape-ps-chip-tag", text: t("phonstats.input.titlesTag") });
        break;
      }
      case "note-property": {
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-file",
          icon: "file-text",
          label: input.file || t("lash.visual.chooseNote"),
          isEmpty: !input.file,
          editable: true,
          title: t("lash.visual.chooseNote"),
          placeholder: t("lash.visual.chooseNote"),
          allowCustom: false,
          initialValue: "",
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) =>
            data.mdFiles.map((path): PathOption => ({ path, kind: "file", icon: "file-text" })),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "note-property" ? { ...cur, file: chosen } : cur
            );
          },
        });
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-prop",
          icon: "tag",
          label: input.property || t("lash.visual.chooseProperty"),
          isEmpty: !input.property,
          editable: true,
          title: t("lash.visual.chooseProperty"),
          placeholder: t("lash.visual.chooseProperty"),
          allowCustom: true,
          initialValue: input.property,
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) => this.propertyOptions(data, { file: input.file }),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "note-property" ? { ...cur, property: chosen.trim() } : cur
            );
          },
        });
        break;
      }
      case "note-body": {
        makePickerPill({
          parent: chip,
          cls: "langscape-v-pill-file",
          icon: "file-text",
          label: input.file || t("lash.visual.chooseNote"),
          isEmpty: !input.file,
          editable: true,
          title: t("lash.visual.chooseNote"),
          placeholder: t("lash.visual.chooseNote"),
          allowCustom: false,
          initialValue: "",
          loadVaultData: () => this.loadVaultData(),
          getOptions: (data) =>
            data.mdFiles.map((path): PathOption => ({ path, kind: "file", icon: "file-text" })),
          onPick: (chosen) => {
            this.updateInput(input.id, (cur) =>
              cur.kind === "note-body" ? { ...cur, file: chosen } : cur
            );
          },
        });
        chip.createSpan({ cls: "langscape-ps-chip-tag", text: t("phonstats.input.bodyTag") });
        break;
      }
      case "text": {
        const icon = chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } });
        setIcon(icon, "type");
        const field = chip.createEl("input", {
          cls: "langscape-ps-text-input",
          attr: {
            type: "text",
            placeholder: t("phonstats.input.textPlaceholder"),
            spellcheck: "false",
          },
        });
        field.value = input.value;
        field.addEventListener("input", () => {
          this.updateInput(
            input.id,
            (cur) => (cur.kind === "text" ? { ...cur, value: field.value } : cur),
            { rerender: false, debounceMs: 120 }
          );
        });
        break;
      }
    }

    addChipRemove(chip, false, () => this.removeInput(input.id));
  }

  private renderPhonologyCard(parent: HTMLElement, doc: PhonemeStatsDoc): void {
    const card = parent.createEl("section", { cls: "langscape-ps-card" });
    const head = card.createDiv({ cls: "langscape-ps-card-head" });
    head.createEl("h3", { text: t("phonstats.phonologyHeading") });

    const caseLabel = head.createEl("label", { cls: "langscape-ps-case-toggle" });
    const caseBox = caseLabel.createEl("input", { type: "checkbox" });
    caseBox.checked = doc.phonology.caseSensitive;
    caseLabel.createSpan({ text: t("phonstats.caseSensitive") });
    caseBox.addEventListener("change", () => {
      if (!this.doc) return;
      this.commit({
        ...this.doc,
        phonology: { ...this.doc.phonology, caseSensitive: caseBox.checked },
      });
    });

    const modeBar = card.createDiv({
      cls: "langscape-lash-mode langscape-ps-mode",
      attr: { role: "tablist", "aria-label": t("phonstats.modeAria") },
    });
    const addModeBtn = (mode: "custom" | "lexurgy", icon: string, label: string) => {
      const active = doc.phonology.mode === mode;
      const btn = modeBar.createEl("button", {
        cls: `langscape-lash-mode-btn${active ? " is-active" : ""}`,
        attr: {
          type: "button",
          role: "tab",
          "aria-selected": String(active),
          "data-ps-mode": mode,
        },
      });
      setIcon(btn.createSpan({ attr: { "aria-hidden": "true" } }), icon);
      btn.createSpan({ text: label });
      btn.addEventListener("click", () => {
        if (!this.doc || this.doc.phonology.mode === mode) return;
        this.categoryFilter = "all";
        this.commit({
          ...this.doc,
          phonology: { ...this.doc.phonology, mode },
        });
      });
    };
    addModeBtn("custom", "list", t("phonstats.modeCustom"));
    addModeBtn("lexurgy", "file-code", t("phonstats.modeLexurgy"));

    if (doc.phonology.mode === "custom") {
      const area = card.createEl("textarea", {
        cls: "langscape-ps-phoneme-input",
        attr: {
          rows: "2",
          placeholder: t("phonstats.customPlaceholder"),
          spellcheck: "false",
        },
      });
      area.value = formatPhonemeList(doc.phonology.customPhonemes);
      this.phonologyHintHost = card.createDiv({ cls: "langscape-ps-hint" });
      this.renderCustomPhonologyHint();

      area.addEventListener("input", () => {
        if (!this.doc) return;
        const parsed = parsePhonemeList(area.value);
        this.commit(
          {
            ...this.doc,
            phonology: { ...this.doc.phonology, customPhonemes: parsed },
          },
          { rerender: false, debounceMs: 120 }
        );
        this.renderCustomPhonologyHint();
      });
    } else {
      const pickerRow = card.createDiv({ cls: "langscape-ps-lsc-row" });
      const chip = pickerRow.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
      makePickerPill({
        parent: chip,
        cls: "langscape-v-pill-lsc",
        icon: "file-code",
        label: doc.phonology.lexurgyFile || t("lash.visual.chooseLsc"),
        isEmpty: !doc.phonology.lexurgyFile,
        editable: true,
        title: t("lash.visual.chooseLsc"),
        placeholder: t("lash.visual.chooseLsc"),
        allowCustom: false,
        initialValue: "",
        loadVaultData: () => this.loadVaultData(),
        getOptions: (data) =>
          data.lscFiles.map((path): PathOption => ({ path, kind: "file", icon: "file-code" })),
        onPick: (chosen) => {
          if (!this.doc) return;
          this.commit({
            ...this.doc,
            phonology: { ...this.doc.phonology, lexurgyFile: chosen },
          });
        },
      });
      if (doc.phonology.lexurgyFile) {
        addChipRemove(chip, false, () => {
          if (!this.doc) return;
          this.commit({
            ...this.doc,
            phonology: { ...this.doc.phonology, lexurgyFile: "" },
          });
        });
      }
      this.lexurgySummaryHost = card.createDiv({ cls: "langscape-ps-lsc-summary" });
      this.renderLexurgySummary();
    }
  }

  private renderCustomPhonologyHint(): void {
    const host = this.phonologyHintHost;
    if (!host || !this.doc) return;
    const count = this.doc.phonology.customPhonemes.length;
    host.textContent =
      count === 0
        ? t("phonstats.customAutoHint")
        : t("phonstats.customCount", { count });
  }

  private renderLexurgySummary(): void {
    const host = this.lexurgySummaryHost;
    if (!host || !this.doc || this.doc.phonology.mode !== "lexurgy") return;
    host.empty();
    if (!this.doc.phonology.lexurgyFile) {
      host.createDiv({ cls: "langscape-ps-hint", text: t("phonstats.lexurgyPickHint") });
      return;
    }
    const phon = this.lexurgyPhonology;
    if (!phon) return;
    let summary = t("phonstats.lexurgySummary", { symbols: phon.symbols.length });
    if (phon.diacritics.length > 0) {
      summary += t("phonstats.lexurgyDiacritics", { count: phon.diacritics.length });
    }
    if (phon.classes.size > 0) {
      summary += t("phonstats.lexurgyClasses", { count: phon.classes.size });
    }
    host.createDiv({ cls: "langscape-ps-hint", text: summary });
    if (phon.symbols.length > 0) {
      const pills = host.createDiv({ cls: "langscape-ps-pill-list" });
      for (const sym of phon.symbols.slice(0, 60)) {
        pills.createSpan({ cls: "langscape-ps-phoneme-pill", text: sym });
      }
      if (phon.symbols.length > 60) {
        pills.createSpan({
          cls: "langscape-ps-phoneme-pill is-muted",
          text: `+${phon.symbols.length - 60}`,
        });
      }
    }
  }

  private renderResults(): void {
    const host = this.resultsHost;
    if (!host || !this.doc) return;
    host.empty();

    if (this.corpusWarnings.length > 0) {
      const warnBox = host.createDiv({ cls: "langscape-ps-warnings" });
      for (const warning of this.corpusWarnings) {
        warnBox.createDiv({ cls: "langscape-ps-warning-line", text: warning });
      }
    }

    if (this.doc.inputs.length === 0) {
      host.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoInputs") });
      return;
    }

    if (this.doc.phonology.mode === "lexurgy" && !this.doc.phonology.lexurgyFile.trim()) {
      host.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.lexurgyPickHint") });
      return;
    }

    const report = this.report;
    if (!report) return;

    if (report.totalWords === 0) {
      host.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoWords") });
      if (report.unmatched.length > 0) {
        this.renderUnmatchedSection(host, report);
      }
      return;
    }

    // 1. Summary strip
    const summary = host.createDiv({ cls: "langscape-ps-summary" });
    const addStat = (label: string, value: string, sub?: string) => {
      const card = summary.createDiv({ cls: "langscape-ps-stat" });
      card.createDiv({ cls: "langscape-ps-stat-label", text: label });
      card.createDiv({ cls: "langscape-ps-stat-value", text: value });
      if (sub) card.createDiv({ cls: "langscape-ps-stat-sub", text: sub });
    };
    addStat(
      t("phonstats.stat.words"),
      String(report.totalWords),
      report.uniqueWords !== report.totalWords
        ? t("phonstats.stat.uniqueWords", { count: report.uniqueWords })
        : undefined
    );
    addStat(t("phonstats.stat.tokens"), String(report.totalTokens));
    addStat(
      t("phonstats.stat.uniquePhonemes"),
      String(report.uniquePhonemes),
      report.inventoryMode === "auto"
        ? t("phonstats.stat.autoMode")
        : t("phonstats.stat.inventoryOf", { total: report.inventorySize })
    );
    addStat(
      t("phonstats.stat.avgLength"),
      report.averageWordLength.toFixed(2),
      t("phonstats.stat.avgLengthUnit")
    );

    // 2. Results card with tabs, filters, and export actions
    const resultsCard = host.createEl("section", { cls: "langscape-ps-card langscape-ps-table-card" });
    const toolbar = resultsCard.createDiv({ cls: "langscape-ps-toolbar" });

    const tabs = toolbar.createDiv({ cls: "langscape-ps-tabs", attr: { role: "tablist" } });
    const addTab = (tab: StatsTab, label: string, badge?: number) => {
      const active = this.activeTab === tab;
      const btn = tabs.createEl("button", {
        cls: `langscape-ps-tab${active ? " is-active" : ""}`,
        attr: { type: "button", role: "tab", "aria-selected": String(active), "data-ps-tab": tab },
      });
      btn.createSpan({ text: label });
      if (badge !== undefined) {
        btn.createSpan({ cls: "langscape-ps-tab-count", text: String(badge) });
      }
      btn.addEventListener("click", () => {
        if (this.activeTab === tab) return;
        this.activeTab = tab;
        this.renderResults();
      });
    };
    addTab("phonemes", t("phonstats.tab.phonemes"), report.phonemes.length);
    addTab("bigrams", t("phonstats.tab.bigrams"), report.bigrams.length);
    addTab("lengths", t("phonstats.tab.lengths"));

    const rightControls = toolbar.createDiv({ cls: "langscape-ps-toolbar-right" });

    const hasCategories = report.phonemes.some(
      (row) => row.category === "vowel" || row.category === "consonant"
    );
    if (!hasCategories) {
      this.categoryFilter = "all";
    }
    if (this.activeTab === "phonemes" && hasCategories) {
      const catGroup = rightControls.createDiv({ cls: "langscape-ps-cat-group" });
      const cats: Array<[CategoryFilter, string]> = [
        ["all", t("phonstats.filter.all")],
        ["vowel", t("phonstats.filter.vowels")],
        ["consonant", t("phonstats.filter.consonants")],
      ];
      for (const [cat, label] of cats) {
        const btn = catGroup.createEl("button", {
          cls: `langscape-ps-cat-btn${this.categoryFilter === cat ? " is-active" : ""}`,
          text: label,
          attr: { type: "button", "data-ps-cat": cat },
        });
        btn.addEventListener("click", () => {
          this.categoryFilter = cat;
          this.renderResults();
        });
      }
    }

    if (this.activeTab === "phonemes" || this.activeTab === "bigrams") {
      const search = rightControls.createEl("input", {
        cls: "langscape-ps-search",
        attr: {
          type: "search",
          placeholder: t("phonstats.searchPlaceholder"),
          spellcheck: "false",
        },
      });
      search.value = this.filterQuery;
      search.addEventListener("input", () => {
        this.filterQuery = search.value;
        this.renderActiveTabBody(tabBody, report);
      });
    }

    const copyMd = rightControls.createEl("button", {
      cls: "langscape-ps-btn",
      attr: { type: "button", "data-ps-copy": "markdown", title: t("phonstats.copyMarkdown") },
    });
    setIcon(copyMd.createSpan({ attr: { "aria-hidden": "true" } }), "copy");
    copyMd.createSpan({ text: t("phonstats.copyMarkdown") });
    copyMd.addEventListener("click", async () => {
      if (await copyTextToClipboard(formatReportMarkdown(report), this.contentEl.ownerDocument)) {
        new Notice(t("phonstats.copiedMarkdown"));
      }
    });

    const copyCsv = rightControls.createEl("button", {
      cls: "langscape-ps-btn",
      attr: { type: "button", "data-ps-copy": "csv", title: t("phonstats.copyCsv") },
    });
    setIcon(copyCsv.createSpan({ attr: { "aria-hidden": "true" } }), "download");
    copyCsv.createSpan({ text: t("phonstats.copyCsv") });
    copyCsv.addEventListener("click", async () => {
      if (await copyTextToClipboard(formatReportCsv(report), this.contentEl.ownerDocument)) {
        new Notice(t("phonstats.copiedCsv"));
      }
    });

    const tabBody = resultsCard.createDiv({ cls: "langscape-ps-tab-body" });
    this.renderActiveTabBody(tabBody, report);

    if (this.activeTab === "phonemes") {
      if (report.unusedPhonemes.length > 0) {
        this.renderUnusedSection(host, report);
      }
      if (report.unmatched.length > 0) {
        this.renderUnmatchedSection(host, report);
      }
    }
  }

  private renderActiveTabBody(container: HTMLElement, report: PhonemeStatsReport): void {
    container.empty();
    if (this.activeTab === "phonemes") {
      this.renderPhonemesTable(container, report);
    } else if (this.activeTab === "bigrams") {
      this.renderBigramsTable(container, report);
    } else {
      this.renderLengthsTable(container, report);
    }
  }

  private sortPhonemes(rows: readonly PhonemeRow[]): PhonemeRow[] {
    const dir = this.sortDesc ? -1 : 1;
    return [...rows].sort((a, b) => {
      let cmp = 0;
      switch (this.sortBy) {
        case "phoneme":
          cmp = a.phoneme.localeCompare(b.phoneme);
          break;
        case "count":
          cmp = a.count - b.count;
          break;
        case "words":
          cmp = a.wordCount - b.wordCount;
          break;
        case "initial":
          cmp = a.initial - b.initial;
          break;
        case "medial":
          cmp = a.medial - b.medial;
          break;
        case "final":
          cmp = a.final - b.final;
          break;
      }
      return cmp !== 0 ? cmp * dir : a.phoneme.localeCompare(b.phoneme);
    });
  }

  private renderPhonemesTable(container: HTMLElement, report: PhonemeStatsReport): void {
    const needle = this.filterQuery.trim().toLocaleLowerCase();
    const filtered = this.sortPhonemes(
      report.phonemes.filter((row) => {
        if (this.categoryFilter !== "all" && row.category !== this.categoryFilter) return false;
        if (needle && !row.phoneme.toLocaleLowerCase().includes(needle)) return false;
        return true;
      })
    );

    if (filtered.length === 0) {
      container.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoMatches") });
      return;
    }

    const maxShare = Math.max(...report.phonemes.map((r) => r.share), 0.0001);
    const wrap = container.createDiv({ cls: "langscape-ps-table-wrap" });
    const table = wrap.createEl("table", { cls: "langscape-ps-table" });
    const thead = table.createEl("thead");
    const headRow = thead.createEl("tr");

    const addHeader = (key: SortKey | null, label: string, alignRight = false) => {
      const th = headRow.createEl("th", { cls: alignRight ? "is-num" : undefined });
      if (!key) {
        th.setText(label);
        return;
      }
      const btn = th.createEl("button", {
        cls: `langscape-ps-sort-btn${this.sortBy === key ? " is-active" : ""}`,
        attr: { type: "button", "data-ps-sort": key },
      });
      btn.createSpan({ text: label });
      if (this.sortBy === key) {
        btn.createSpan({ cls: "langscape-ps-sort-arrow", text: this.sortDesc ? "↓" : "↑" });
      }
      btn.addEventListener("click", () => {
        if (this.sortBy === key) {
          this.sortDesc = !this.sortDesc;
        } else {
          this.sortBy = key;
          this.sortDesc = key !== "phoneme";
        }
        this.renderActiveTabBody(container, report);
      });
    };

    addHeader("phoneme", t("phonstats.col.phoneme"));
    addHeader("count", t("phonstats.col.count"), true);
    addHeader(null, t("phonstats.col.share"));
    addHeader("words", t("phonstats.col.words"), true);
    addHeader("initial", t("phonstats.col.initial"), true);
    addHeader("medial", t("phonstats.col.medial"), true);
    addHeader("final", t("phonstats.col.final"), true);

    const tbody = table.createEl("tbody");
    for (const row of filtered) {
      const tr = tbody.createEl("tr");
      const phonCell = tr.createEl("td", { cls: "langscape-ps-phoneme-cell" });
      phonCell.createSpan({ cls: "langscape-ps-phoneme-token", text: row.phoneme });
      if (row.category) {
        phonCell.createSpan({
          cls: `langscape-ps-cat-pill is-${row.category}`,
          text: row.category === "vowel" ? "V" : "C",
          attr: { title: row.category },
        });
      }
      tr.createEl("td", { cls: "is-num", text: String(row.count) });

      const barCell = tr.createEl("td", { cls: "langscape-ps-bar-cell" });
      const track = barCell.createDiv({ cls: "langscape-ps-bar-track" });
      const fill = track.createDiv({ cls: "langscape-ps-bar-fill" });
      fill.style.width = `${Math.max(2, (row.share / maxShare) * 100).toFixed(1)}%`;
      barCell.createSpan({
        cls: "langscape-ps-bar-pct",
        text: `${(row.share * 100).toFixed(1)}%`,
      });

      tr.createEl("td", {
        cls: "is-num",
        text: `${row.wordCount} (${(row.wordShare * 100).toFixed(0)}%)`,
      });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.initial) });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.medial) });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.final) });
    }
  }

  private renderBigramsTable(container: HTMLElement, report: PhonemeStatsReport): void {
    const needle = this.filterQuery.trim().toLocaleLowerCase();
    const filtered = report.bigrams.filter((row) =>
      needle ? row.pair.toLocaleLowerCase().includes(needle) : true
    );
    if (filtered.length === 0) {
      container.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoMatches") });
      return;
    }

    const shown = filtered.slice(0, 100);
    const maxShare = Math.max(...shown.map((r) => r.share), 0.0001);
    const wrap = container.createDiv({ cls: "langscape-ps-table-wrap" });
    const table = wrap.createEl("table", { cls: "langscape-ps-table" });
    const headRow = table.createEl("thead").createEl("tr");
    headRow.createEl("th", { text: t("phonstats.col.bigram") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.count") });
    headRow.createEl("th", { text: t("phonstats.col.share") });

    const tbody = table.createEl("tbody");
    for (const row of shown) {
      const tr = tbody.createEl("tr");
      tr.createEl("td", { cls: "langscape-ps-phoneme-cell" }).createSpan({
        cls: "langscape-ps-phoneme-token",
        text: row.pair,
      });
      tr.createEl("td", { cls: "is-num", text: String(row.count) });
      const barCell = tr.createEl("td", { cls: "langscape-ps-bar-cell" });
      const track = barCell.createDiv({ cls: "langscape-ps-bar-track" });
      const fill = track.createDiv({ cls: "langscape-ps-bar-fill" });
      fill.style.width = `${Math.max(2, (row.share / maxShare) * 100).toFixed(1)}%`;
      barCell.createSpan({
        cls: "langscape-ps-bar-pct",
        text: `${(row.share * 100).toFixed(1)}%`,
      });
    }
  }

  private renderLengthsTable(container: HTMLElement, report: PhonemeStatsReport): void {
    if (report.lengths.length === 0) {
      container.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoWords") });
      return;
    }
    const maxShare = Math.max(...report.lengths.map((b) => b.share), 0.0001);
    const wrap = container.createDiv({ cls: "langscape-ps-table-wrap" });
    const table = wrap.createEl("table", { cls: "langscape-ps-table" });
    const headRow = table.createEl("thead").createEl("tr");
    headRow.createEl("th", { text: t("phonstats.col.length") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.words") });
    headRow.createEl("th", { text: t("phonstats.col.share") });

    const tbody = table.createEl("tbody");
    for (const bucket of report.lengths) {
      const tr = tbody.createEl("tr");
      tr.createEl("td", {
        text:
          bucket.length === 1
            ? t("phonstats.lengthLabelOne")
            : t("phonstats.lengthLabel", { count: bucket.length }),
      });
      tr.createEl("td", { cls: "is-num", text: String(bucket.words) });
      const barCell = tr.createEl("td", { cls: "langscape-ps-bar-cell" });
      const track = barCell.createDiv({ cls: "langscape-ps-bar-track" });
      const fill = track.createDiv({ cls: "langscape-ps-bar-fill" });
      fill.style.width = `${Math.max(2, (bucket.share / maxShare) * 100).toFixed(1)}%`;
      barCell.createSpan({
        cls: "langscape-ps-bar-pct",
        text: `${(bucket.share * 100).toFixed(1)}%`,
      });
    }
  }

  private renderUnusedSection(host: HTMLElement, report: PhonemeStatsReport): void {
    const card = host.createEl("section", { cls: "langscape-ps-card langscape-ps-subcard" });
    card.createEl("h4", {
      text: t("phonstats.unusedHeading", { count: report.unusedPhonemes.length }),
    });
    const list = card.createDiv({ cls: "langscape-ps-pill-list" });
    for (const sym of report.unusedPhonemes) {
      list.createSpan({ cls: "langscape-ps-phoneme-pill is-muted", text: sym });
    }
  }

  private renderUnmatchedSection(host: HTMLElement, report: PhonemeStatsReport): void {
    const card = host.createEl("section", {
      cls: "langscape-ps-card langscape-ps-subcard is-warning",
    });
    card.createEl("h4", {
      text: t("phonstats.unmatchedHeading", { count: report.unmatched.length }),
    });
    const canQuickAdd = this.doc?.phonology.mode === "custom";
    const list = card.createDiv({ cls: "langscape-ps-pill-list" });
    for (const entry of report.unmatched.slice(0, 40)) {
      if (canQuickAdd) {
        const btn = list.createEl("button", {
          cls: "langscape-ps-phoneme-pill is-unmatched is-clickable",
          attr: {
            type: "button",
            "data-ps-add-unmatched": entry.text,
            title: t("phonstats.unmatchedAddTitle", { text: entry.text }),
          },
        });
        btn.createSpan({ text: `${entry.text} (${entry.count})` });
        setIcon(btn.createSpan({ cls: "langscape-ps-add-icon", attr: { "aria-hidden": "true" } }), "plus");
        btn.addEventListener("click", () => {
          if (!this.doc) return;
          const next = parsePhonemeList([...this.doc.phonology.customPhonemes, entry.text].join(" "));
          this.commit({
            ...this.doc,
            phonology: { ...this.doc.phonology, customPhonemes: next },
          });
        });
      } else {
        list.createSpan({
          cls: "langscape-ps-phoneme-pill is-unmatched",
          text: `${entry.text} (${entry.count})`,
        });
      }
    }
  }
}
