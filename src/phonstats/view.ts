import { Menu, Notice, setIcon, TextFileView, type WorkspaceLeaf } from "obsidian";
import { t } from "../i18n";
import type { LashCompletionData } from "../lash/autocomplete";
import { copyTextToClipboard, makePickerPill } from "../lash/visual-controls";
import type { PathOption } from "../ui/path-picker";
import { createDocsLinkButton } from "../utils/docs";
import { describeError } from "../utils/errors";
import { listVaultFiles, listVaultFolders } from "../utils/vault";
import {
  analyzeWords,
  formatReportCsv,
  formatReportMarkdown,
  getGroupPaletteColor,
  UNGROUPED_COLOR,
  type PhonemeRow,
  type PhonemeStatsReport,
} from "./analyze";
import { collectCorpus } from "./corpus";
import { suggestDefaultLexurgySelectors, type LexurgyPhonology } from "./lexurgy";
import {
  collectCustomPhonemes,
  formatPhonemeList,
  nextPhonGroupId,
  nextPhonInputId,
  parsePhonemeList,
  readPhonemeStatsDoc,
  serializePhonemeStatsDoc,
  type PhonemeGroup,
  type PhonemeStatsDoc,
  type PhonStatsInput,
  type PhonStatsInputKind,
} from "./model";

export const PHONEME_STATS_VIEW_TYPE = "langscape-phoneme-stats";
export const PHONEME_STATS_EXTENSION = "phonstats";

type ChartView = "phonemes" | "bigrams" | "lengths";
type ChartMetric = "all" | "words" | "initial" | "medial" | "final";

interface ChartBarDatum {
  label: string;
  pct: number;
  count: number;
  color: string;
  groupLabel?: string;
  tooltipLines: string[];
}

const DEFAULT_BAR_COLOR = "var(--langscape-ps-bar-default, #7ea8c9)";
const GROUP_ALL = "__all__";

function computeYAxisScale(maxPct: number): { max: number; ticks: number[] } {
  const safeMax = Math.max(maxPct, 1);
  const steps = [1, 2, 5, 10, 20, 25];
  let step = steps[steps.length - 1];
  for (const candidate of steps) {
    const count = Math.ceil(safeMax / candidate);
    if (count >= 4 && count <= 8) {
      step = candidate;
      break;
    }
    if (count < 4) {
      step = candidate;
      break;
    }
  }
  const max = Math.max(step, Math.ceil(safeMax / step) * step);
  const ticks: number[] = [];
  for (let v = 0; v <= max; v += step) {
    ticks.push(v);
  }
  return { max, ticks };
}

export class PhonemeStatsView extends TextFileView {
  private isOpen = false;
  private computeToken = 0;
  private source = "";
  private doc: PhonemeStatsDoc | null = null;
  private parseError: string | null = null;

  private chartView: ChartView = "phonemes";
  private metric: ChartMetric = "all";
  private showTable = false;
  private groupFilter: string = GROUP_ALL;

  private report: PhonemeStatsReport | null = null;
  private corpusWarnings: string[] = [];
  private lexurgyPhonology: LexurgyPhonology | null = null;
  private vaultCache: LashCompletionData | null = null;

  private resultsHost: HTMLElement | null = null;
  private lexurgyControlsHost: HTMLElement | null = null;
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
      if (path && this.file && path === this.file.path) return;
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
    this.lexurgyControlsHost = null;
    this.vaultCache = null;
    this.contentEl.empty();
  }

  getViewData(): string {
    return this.source;
  }

  setViewData(data: string, clear: boolean): void {
    if (!clear && data === this.source && (this.doc || this.parseError !== null)) return;
    this.source = data;
    this.parseError = null;
    this.doc = null;
    this.groupFilter = GROUP_ALL;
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
    this.doc = null;
    this.parseError = null;
    this.report = null;
    this.corpusWarnings = [];
    this.lexurgyPhonology = null;
    if (this.isOpen) this.render();
  }

  private commit(
    doc: PhonemeStatsDoc,
    opts: { rerender?: boolean; debounceMs?: number } = {}
  ): void {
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

  private effectiveLexurgySelectors(doc: PhonemeStatsDoc, phon: LexurgyPhonology | null): string[] {
    if (!phon) return [];
    if (doc.phonology.lexurgySelectorsCustomized || doc.phonology.lexurgySelectors.length > 0) {
      return doc.phonology.lexurgySelectors;
    }
    return suggestDefaultLexurgySelectors(phon);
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
          : collectCustomPhonemes(doc.phonology.groups);

      const lexurgySelectors =
        doc.phonology.mode === "lexurgy"
          ? this.effectiveLexurgySelectors(doc, corpus.lexurgyPhonology)
          : [];

      this.report = analyzeWords(corpus.words, {
        inventoryMode: doc.phonology.mode,
        phonemes,
        customGroups: doc.phonology.mode === "custom" ? doc.phonology.groups : undefined,
        lexurgy: doc.phonology.mode === "lexurgy" ? corpus.lexurgyPhonology : null,
        lexurgySelectors,
        caseSensitive: doc.phonology.caseSensitive,
      });

      this.renderLexurgyControls();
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
    this.lexurgyControlsHost = null;
    if (!this.doc && this.parseError === null) return;

    const shell = this.contentEl.createDiv({ cls: "langscape-ps-shell" });
    const docsRow = shell.createDiv({ cls: "langscape-ps-docs-row" });
    createDocsLinkButton(docsRow, {
      section: "phoneme-stats",
      label: t("docs.button"),
      ariaLabel: t("docs.openPhonstats"),
    });

    if (!this.doc) {
      this.renderRecovery(shell);
      return;
    }

    const configGrid = shell.createDiv({ cls: "langscape-ps-config" });
    this.renderInputsCard(configGrid, this.doc);
    this.renderPhonologyCard(configGrid, this.doc);

    this.resultsHost = shell.createDiv({ cls: "langscape-ps-results" });
    this.renderResults();
  }

  /** Build the native Obsidian three-dots menu containing views, extra metrics, table toggle, and exports. */
  buildOptionsMenu(): Menu {
    const menu = new Menu();

    const addViewItem = (view: ChartView, label: string, icon: string) => {
      menu.addItem((item) => {
        item
          .setTitle(label)
          .setIcon(icon)
          .setChecked(this.chartView === view)
          .onClick(() => {
            this.chartView = view;
            this.renderResults();
          });
      });
    };
    addViewItem("phonemes", t("phonstats.tab.phonemes"), "bar-chart-2");
    addViewItem("bigrams", t("phonstats.tab.bigrams"), "git-commit-horizontal");
    addViewItem("lengths", t("phonstats.tab.lengths"), "ruler");

    menu.addSeparator();

    const addMetricItem = (metric: ChartMetric, label: string) => {
      menu.addItem((item) => {
        item
          .setTitle(label)
          .setChecked(this.chartView === "phonemes" && this.metric === metric)
          .onClick(() => {
            this.chartView = "phonemes";
            this.metric = metric;
            this.renderResults();
          });
      });
    };
    addMetricItem("all", t("phonstats.metric.all"));
    addMetricItem("words", t("phonstats.metric.words"));
    addMetricItem("initial", t("phonstats.metric.initial"));
    addMetricItem("medial", t("phonstats.metric.medial"));
    addMetricItem("final", t("phonstats.metric.final"));

    menu.addSeparator();

    menu.addItem((item) => {
      item
        .setTitle(t("phonstats.menu.showTable"))
        .setIcon("table")
        .setChecked(this.showTable)
        .onClick(() => {
          this.showTable = !this.showTable;
          this.renderResults();
        });
    });

    menu.addSeparator();

    menu.addItem((item) => {
      item
        .setTitle(t("phonstats.refresh"))
        .setIcon("refresh-cw")
        .onClick(() => {
          this.vaultCache = null;
          void this.recompute();
        });
    });

    if (this.report && this.report.phonemes.length > 0) {
      const report = this.report;
      menu.addItem((item) => {
        item
          .setTitle(t("phonstats.copyMarkdown"))
          .setIcon("copy")
          .onClick(async () => {
            if (await copyTextToClipboard(formatReportMarkdown(report), this.contentEl.ownerDocument)) {
              new Notice(t("phonstats.copiedMarkdown"));
            }
          });
      });
      menu.addItem((item) => {
        item
          .setTitle(t("phonstats.copyCsv"))
          .setIcon("download")
          .onClick(async () => {
            if (await copyTextToClipboard(formatReportCsv(report), this.contentEl.ownerDocument)) {
              new Notice(t("phonstats.copiedCsv"));
            }
          });
      });
    }

    return menu;
  }

  private openOptionsMenu(event: MouseEvent, anchor: HTMLElement): void {
    const menu = this.buildOptionsMenu();
    const rect = anchor.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      menu.showAtPosition({ x: rect.right, y: rect.bottom + 4 });
    } else {
      menu.showAtMouseEvent(event);
    }
  }

  private renderRecovery(shell: HTMLElement): void {
    const recovery = shell.createDiv({ cls: "langscape-ps-card langscape-ps-recovery" });
    recovery.createEl("h3", { text: t("phonstats.recoveryTitle") });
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

    const addBtn = heading.createEl("button", {
      cls: "langscape-ps-mini-btn",
      attr: { type: "button", "data-ps-add-input": "true" },
    });
    setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
    addBtn.createSpan({ text: t("phonstats.addInput") });
    addBtn.addEventListener("click", () => {
      if (!this.doc) return;
      this.commit({
        ...this.doc,
        inputs: [...this.doc.inputs, this.createBlankInput("text")],
      });
    });

    if (doc.inputs.length === 0) {
      const emptyBtn = card.createEl("button", {
        cls: "langscape-ps-btn",
        text: t("phonstats.addInput"),
        attr: { type: "button", "data-ps-add-empty-input": "true" },
      });
      emptyBtn.addEventListener("click", () => {
        if (!this.doc) return;
        this.commit({
          ...this.doc,
          inputs: [this.createBlankInput("text")],
        });
      });
      return;
    }

    const list = card.createDiv({ cls: "langscape-ps-input-list" });
    for (const input of doc.inputs) {
      this.renderInputRow(list, input, doc.inputs.length > 1);
    }
  }

  private createBlankInput(kind: PhonStatsInputKind, id = nextPhonInputId()): PhonStatsInput {
    switch (kind) {
      case "text":
        return { id, kind, value: "" };
      case "folder-property":
        return { id, kind, folder: "", property: "" };
      case "folder-titles":
        return { id, kind, folder: "" };
      case "note-property":
        return { id, kind, file: "", property: "" };
      case "note-body":
        return { id, kind, file: "" };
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

  private renderInputRow(parent: HTMLElement, input: PhonStatsInput, canRemove: boolean): void {
    const row = parent.createDiv({ cls: "langscape-ps-input-row" });
    row.dataset.inputKind = input.kind;

    const top = row.createDiv({ cls: "langscape-ps-input-top" });
    const select = top.createEl("select", {
      cls: "dropdown langscape-ps-select",
      attr: { "data-ps-input-kind": input.id, "aria-label": t("phonstats.inputsHeading") },
    });
    const kinds: Array<[PhonStatsInputKind, string]> = [
      ["text", t("phonstats.input.text")],
      ["folder-property", t("phonstats.input.folderProperty")],
      ["folder-titles", t("phonstats.input.folderTitles")],
      ["note-property", t("phonstats.input.noteProperty")],
      ["note-body", t("phonstats.input.noteBody")],
    ];
    for (const [kind, label] of kinds) {
      const opt = select.createEl("option", { value: kind, text: label });
      if (kind === input.kind) opt.selected = true;
    }
    select.addEventListener("change", () => {
      const nextKind = select.value as PhonStatsInputKind;
      this.updateInput(input.id, () => this.createBlankInput(nextKind, input.id));
    });

    if (input.kind !== "text") {
      const controls = top.createDiv({ cls: "langscape-ps-input-pickers" });
      this.renderVaultInputControls(controls, input);
    }

    if (canRemove) {
      const rm = top.createEl("button", {
        cls: "clickable-icon langscape-ps-remove-btn",
        attr: { type: "button", "aria-label": t("phonstats.remove") },
      });
      setIcon(rm, "x");
      rm.addEventListener("click", () => this.removeInput(input.id));
    }

    if (input.kind === "text") {
      const area = row.createEl("textarea", {
        cls: "langscape-ps-word-input",
        attr: {
          rows: "4",
          placeholder: t("phonstats.input.textPlaceholder"),
          spellcheck: "false",
        },
      });
      area.value = input.value;
      area.addEventListener("input", () => {
        this.updateInput(
          input.id,
          (cur) => (cur.kind === "text" ? { ...cur, value: area.value } : cur),
          { rerender: false, debounceMs: 120 }
        );
      });
    }
  }

  private renderVaultInputControls(
    parent: HTMLElement,
    input: Exclude<PhonStatsInput, { kind: "text" }>
  ): void {
    switch (input.kind) {
      case "folder-property": {
        makePickerPill({
          parent,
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
        parent.createSpan({ cls: "langscape-v-colon", text: ":" });
        makePickerPill({
          parent,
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
          parent,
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
        break;
      }
      case "note-property": {
        makePickerPill({
          parent,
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
        parent.createSpan({ cls: "langscape-v-colon", text: ":" });
        makePickerPill({
          parent,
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
          parent,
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
        break;
      }
    }
  }

  private updateGroup(
    groupId: string,
    updater: (group: PhonemeGroup) => PhonemeGroup,
    opts?: { rerender?: boolean; debounceMs?: number }
  ): void {
    if (!this.doc) return;
    this.commit(
      {
        ...this.doc,
        phonology: {
          ...this.doc.phonology,
          groups: this.doc.phonology.groups.map((g) => (g.id === groupId ? updater(g) : g)),
        },
      },
      opts
    );
  }

  private renderPhonologyCard(parent: HTMLElement, doc: PhonemeStatsDoc): void {
    const card = parent.createEl("section", { cls: "langscape-ps-card" });
    const head = card.createDiv({ cls: "langscape-ps-card-head" });
    head.createEl("h3", { text: t("phonstats.phonologyHeading") });

    const headRight = head.createDiv({ cls: "langscape-ps-head-right" });
    const modeBar = headRight.createDiv({
      cls: "langscape-lash-mode langscape-ps-mode",
      attr: { role: "tablist", "aria-label": t("phonstats.modeAria") },
    });
    const addModeBtn = (mode: "custom" | "lexurgy", label: string) => {
      const active = doc.phonology.mode === mode;
      const btn = modeBar.createEl("button", {
        cls: `langscape-lash-mode-btn${active ? " is-active" : ""}`,
        text: label,
        attr: {
          type: "button",
          role: "tab",
          "aria-selected": String(active),
          "data-ps-mode": mode,
        },
      });
      btn.addEventListener("click", () => {
        if (!this.doc || this.doc.phonology.mode === mode) return;
        this.groupFilter = GROUP_ALL;
        this.commit({
          ...this.doc,
          phonology: { ...this.doc.phonology, mode },
        });
      });
    };
    addModeBtn("custom", t("phonstats.modeCustom"));
    addModeBtn("lexurgy", t("phonstats.modeLexurgy"));

    const caseLabel = headRight.createEl("label", {
      cls: "langscape-ps-case-toggle",
      attr: { title: t("phonstats.caseSensitive") },
    });
    const caseBox = caseLabel.createEl("input", { type: "checkbox" });
    caseBox.checked = doc.phonology.caseSensitive;
    caseLabel.createSpan({ text: "Aa" });
    caseBox.addEventListener("change", () => {
      if (!this.doc) return;
      this.commit({
        ...this.doc,
        phonology: { ...this.doc.phonology, caseSensitive: caseBox.checked },
      });
    });

    if (doc.phonology.mode === "custom") {
      const list = card.createDiv({ cls: "langscape-ps-group-list" });
      doc.phonology.groups.forEach((group, index) => {
        const row = list.createDiv({ cls: "langscape-ps-group-row" });
        const color = getGroupPaletteColor(index);

        const toggle = row.createEl("button", {
          cls: `langscape-ps-swatch-toggle${group.active ? " is-active" : ""}`,
          attr: {
            type: "button",
            "aria-pressed": String(group.active),
            "data-ps-group-toggle": group.id,
            title: t("phonstats.groupToggleTitle"),
          },
        });
        toggle.style.setProperty("--ps-swatch", color);
        toggle.addEventListener("click", () => {
          this.updateGroup(group.id, (cur) => ({ ...cur, active: !cur.active }));
        });

        const nameInput = row.createEl("input", {
          cls: "langscape-ps-group-name",
          attr: {
            type: "text",
            placeholder: t("phonstats.groupNamePlaceholder"),
            spellcheck: "false",
            "data-ps-group-name": group.id,
          },
        });
        nameInput.value = group.name;
        nameInput.addEventListener("input", () => {
          this.updateGroup(
            group.id,
            (cur) => ({ ...cur, name: nameInput.value.trim() || cur.name }),
            { rerender: false, debounceMs: 120 }
          );
        });

        const lowerName = group.name.toLowerCase();
        const placeholder = lowerName.includes("vowel")
          ? "a, e, i, o, u…"
          : lowerName.includes("cons")
            ? "p, t, k, ch, sh…"
            : t("phonstats.groupPhonemesPlaceholder");

        const phonInput = row.createEl("input", {
          cls: "langscape-ps-group-phonemes",
          attr: {
            type: "text",
            placeholder,
            spellcheck: "false",
            "data-ps-group-phonemes": group.id,
          },
        });
        phonInput.value = formatPhonemeList(group.phonemes);
        phonInput.addEventListener("input", () => {
          const parsed = parsePhonemeList(phonInput.value);
          this.updateGroup(
            group.id,
            (cur) => ({ ...cur, phonemes: parsed }),
            { rerender: false, debounceMs: 120 }
          );
        });

        const rm = row.createEl("button", {
          cls: "clickable-icon langscape-ps-remove-btn",
          attr: {
            type: "button",
            "aria-label": t("phonstats.remove"),
            "data-ps-group-remove": group.id,
          },
        });
        setIcon(rm, "x");
        rm.addEventListener("click", () => {
          if (!this.doc) return;
          if (this.groupFilter === group.id) this.groupFilter = GROUP_ALL;
          this.commit({
            ...this.doc,
            phonology: {
              ...this.doc.phonology,
              groups: this.doc.phonology.groups.filter((g) => g.id !== group.id),
            },
          });
        });
      });

      const addGroupBtn = card.createEl("button", {
        cls: "langscape-ps-mini-btn langscape-ps-add-group-btn",
        attr: { type: "button", "data-ps-add-group": "true" },
      });
      setIcon(addGroupBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
      addGroupBtn.createSpan({ text: t("phonstats.addGroup") });
      addGroupBtn.addEventListener("click", () => {
        if (!this.doc) return;
        const nextNum = this.doc.phonology.groups.length + 1;
        this.commit({
          ...this.doc,
          phonology: {
            ...this.doc.phonology,
            groups: [
              ...this.doc.phonology.groups,
              {
                id: nextPhonGroupId(),
                name: `Group ${nextNum}`,
                phonemes: [],
                active: true,
              },
            ],
          },
        });
      });
    } else {
      const pickerRow = card.createDiv({ cls: "langscape-ps-lsc-row" });
      makePickerPill({
        parent: pickerRow,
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
          this.groupFilter = GROUP_ALL;
          this.commit({
            ...this.doc,
            phonology: {
              ...this.doc.phonology,
              lexurgyFile: chosen,
              lexurgySelectors: [],
              lexurgySelectorsCustomized: false,
            },
          });
        },
      });
      if (doc.phonology.lexurgyFile) {
        const rm = pickerRow.createEl("button", {
          cls: "clickable-icon langscape-ps-remove-btn",
          attr: { type: "button", "aria-label": t("phonstats.remove"), "data-ps-lsc-clear": "true" },
        });
        setIcon(rm, "x");
        rm.addEventListener("click", () => {
          if (!this.doc) return;
          this.groupFilter = GROUP_ALL;
          this.commit({
            ...this.doc,
            phonology: {
              ...this.doc.phonology,
              lexurgyFile: "",
              lexurgySelectors: [],
              lexurgySelectorsCustomized: false,
            },
          });
        });
      }
      this.lexurgyControlsHost = card.createDiv({ cls: "langscape-ps-lsc-controls" });
      this.renderLexurgyControls();
    }
  }

  private renderLexurgyControls(): void {
    const host = this.lexurgyControlsHost;
    if (!host || !this.doc || this.doc.phonology.mode !== "lexurgy") return;
    host.empty();
    if (!this.doc.phonology.lexurgyFile) return;

    const phon = this.lexurgyPhonology;
    if (!phon) return;

    const active = new Set(this.effectiveLexurgySelectors(this.doc, phon));
    const toggleSelector = (selKey: string) => {
      if (!this.doc) return;
      const current = new Set(this.effectiveLexurgySelectors(this.doc, phon));
      if (current.has(selKey)) current.delete(selKey);
      else current.add(selKey);
      this.groupFilter = GROUP_ALL;
      this.commit({
        ...this.doc,
        phonology: {
          ...this.doc.phonology,
          lexurgySelectors: [...current],
          lexurgySelectorsCustomized: true,
        },
      });
    };

    const renderGroup = (
      label: string,
      entries: Array<{ key: string; name: string }>
    ) => {
      if (entries.length === 0) return;
      const row = host.createDiv({ cls: "langscape-ps-selector-row" });
      row.createSpan({ cls: "langscape-ps-selector-label", text: label });
      const pills = row.createDiv({ cls: "langscape-ps-pill-list" });
      for (const entry of entries) {
        const isSelected = active.has(entry.key);
        const btn = pills.createEl("button", {
          cls: `langscape-ps-sel-chip${isSelected ? " is-active" : ""}`,
          text: entry.name,
          attr: {
            type: "button",
            "aria-pressed": String(isSelected),
            "data-ps-lsc-sel": entry.key,
          },
        });
        btn.addEventListener("click", () => toggleSelector(entry.key));
      }
    };

    renderGroup(
      t("phonstats.lexurgyFeatures"),
      phon.features.map((f) => ({ key: `feature:${f.name}`, name: f.name }))
    );
    renderGroup(
      t("phonstats.lexurgyClasses"),
      [...phon.classes.keys()].map((name) => ({ key: `class:${name}`, name: `@${name}` }))
    );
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

    if (this.doc.phonology.mode === "lexurgy" && !this.doc.phonology.lexurgyFile.trim()) {
      host.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.lexurgyPickHint") });
      return;
    }

    const report = this.report;
    if (!report) return;

    if (report.totalWords === 0) {
      host.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoWords") });
      if (report.unmatched.length > 0) {
        this.renderUnmatchedRow(host, report);
      }
      return;
    }

    // Reset stale group filter if the filtered group no longer exists.
    if (
      this.groupFilter !== GROUP_ALL &&
      !report.legend.some((entry) => entry.key === this.groupFilter)
    ) {
      this.groupFilter = GROUP_ALL;
    }

    // 1. Single compact summary panel
    this.renderSummaryPanel(host, report);

    // 2. Main bar chart card (Image 1 style)
    this.renderChartCard(host, report);

    // 3. Optional extra stats table (only when enabled in the 3-dots menu)
    if (this.showTable && this.chartView === "phonemes") {
      this.renderDetailsTable(host, report);
    }

    // 4. Compact unused / unmatched strips if present
    if (this.chartView === "phonemes") {
      if (report.unusedPhonemes.length > 0) {
        this.renderUnusedRow(host, report);
      }
      if (report.unmatched.length > 0) {
        this.renderUnmatchedRow(host, report);
      }
    }
  }

  private renderSummaryPanel(host: HTMLElement, report: PhonemeStatsReport): void {
    const panel = host.createDiv({ cls: "langscape-ps-summary-panel" });
    const addItem = (label: string, value: string) => {
      const item = panel.createDiv({ cls: "langscape-ps-summary-item" });
      item.createSpan({ cls: "langscape-ps-summary-value", text: value });
      item.createSpan({ cls: "langscape-ps-summary-label", text: label });
    };
    addItem(t("phonstats.stat.words"), String(report.totalWords));
    addItem(t("phonstats.stat.tokens"), String(report.totalTokens));
    addItem(t("phonstats.stat.uniquePhonemes"), String(report.uniquePhonemes));
    addItem(t("phonstats.stat.avgLength"), report.averageWordLength.toFixed(2));
  }

  private buildChartBars(report: PhonemeStatsReport): ChartBarDatum[] {
    if (this.chartView === "bigrams") {
      return report.bigrams.slice(0, 32).map((row) => ({
        label: row.pair.replace(/\s*→\s*/, "→"),
        pct: row.share * 100,
        count: row.count,
        color: DEFAULT_BAR_COLOR,
        tooltipLines: [`${row.count} (${(row.share * 100).toFixed(1)}%)`],
      }));
    }

    if (this.chartView === "lengths") {
      return report.lengths.map((bucket) => ({
        label: String(bucket.length),
        pct: bucket.share * 100,
        count: bucket.words,
        color: DEFAULT_BAR_COLOR,
        tooltipLines: [
          `${bucket.length === 1 ? t("phonstats.lengthLabelOne") : t("phonstats.lengthLabel", { count: bucket.length })}`,
          `${bucket.words} ${t("phonstats.stat.words").toLowerCase()} (${(bucket.share * 100).toFixed(1)}%)`,
        ],
      }));
    }

    // Phonemes chart
    const isFiltered = this.groupFilter !== GROUP_ALL;
    const rows = isFiltered
      ? report.phonemes.filter((row) => row.groupKey === this.groupFilter)
      : report.phonemes;

    const getMetricValue = (row: PhonemeRow): number => {
      switch (this.metric) {
        case "words":
          return row.wordCount;
        case "initial":
          return row.initial;
        case "medial":
          return row.medial;
        case "final":
          return row.final;
        default:
          return row.count;
      }
    };

    const activeRows =
      this.metric === "all" || this.metric === "words"
        ? rows
        : rows.filter((r) => getMetricValue(r) > 0);

    const denom =
      this.metric === "words"
        ? Math.max(report.totalWords, 1)
        : Math.max(
            activeRows.reduce((sum, r) => sum + getMetricValue(r), 0),
            1
          );

    const filteredLegendLabel = isFiltered
      ? report.legend.find((e) => e.key === this.groupFilter)?.label
      : undefined;

    return [...activeRows]
      .sort((a, b) => getMetricValue(b) - getMetricValue(a) || a.phoneme.localeCompare(b.phoneme))
      .map((row) => {
        const count = getMetricValue(row);
        const pct = (count / denom) * 100;
        const primaryLine =
          this.metric === "words"
            ? `${row.wordCount} / ${report.totalWords} (${pct.toFixed(1)}%)`
            : isFiltered && filteredLegendLabel && this.metric === "all"
              ? `${count} (${pct.toFixed(1)}% ${filteredLegendLabel} · ${(row.share * 100).toFixed(1)}% total)`
              : `${count} (${pct.toFixed(1)}%)`;

        const tooltipLines = [
          primaryLine,
          `${t("phonstats.col.words")}: ${row.wordCount} (${(row.wordShare * 100).toFixed(0)}%)`,
          `${t("phonstats.col.initial")} ${row.initial} · ${t("phonstats.col.medial")} ${row.medial} · ${t("phonstats.col.final")} ${row.final}`,
        ];

        return {
          label: row.phoneme,
          pct,
          count,
          color: row.color ?? DEFAULT_BAR_COLOR,
          groupLabel: row.groupLabel,
          tooltipLines,
        };
      });
  }

  private renderChartCard(host: HTMLElement, report: PhonemeStatsReport): void {
    const card = host.createEl("section", { cls: "langscape-ps-card langscape-ps-chart-card" });

    // Top bar: optional group filter + color legend on left, active badge + ... menu on right.
    const topBar = card.createDiv({ cls: "langscape-ps-chart-bar" });

    if (this.chartView === "phonemes" && report.legend.length > 0) {
      const filterSelect = topBar.createEl("select", {
        cls: "dropdown langscape-ps-select langscape-ps-group-filter",
        attr: {
          "data-ps-group-filter": "true",
          "aria-label": t("phonstats.groupFilterAria"),
        },
      });
      const allOpt = filterSelect.createEl("option", {
        value: GROUP_ALL,
        text: t("phonstats.allPhonemes"),
      });
      if (this.groupFilter === GROUP_ALL) allOpt.selected = true;
      for (const entry of report.legend) {
        const opt = filterSelect.createEl("option", {
          value: entry.key,
          text: entry.label,
        });
        if (this.groupFilter === entry.key) opt.selected = true;
      }
      filterSelect.addEventListener("change", () => {
        this.groupFilter = filterSelect.value;
        this.renderResults();
      });

      const legendEl = topBar.createDiv({ cls: "langscape-ps-legend" });
      for (const entry of report.legend) {
        const active = this.groupFilter === entry.key;
        const item = legendEl.createEl("button", {
          cls: `langscape-ps-legend-item${active ? " is-selected" : ""}`,
          attr: {
            type: "button",
            "data-ps-legend": entry.key,
          },
        });
        const dot = item.createSpan({ cls: "langscape-ps-legend-dot" });
        dot.style.background = entry.color;
        item.createSpan({ text: entry.label });
        item.addEventListener("click", () => {
          this.groupFilter = this.groupFilter === entry.key ? GROUP_ALL : entry.key;
          this.renderResults();
        });
      }
    }

    const actions = topBar.createDiv({ cls: "langscape-ps-chart-actions" });
    if (this.chartView !== "phonemes" || this.metric !== "all") {
      const metricLabels: Record<ChartMetric, string> = {
        all: t("phonstats.metric.all"),
        words: t("phonstats.metric.words"),
        initial: t("phonstats.metric.initial"),
        medial: t("phonstats.metric.medial"),
        final: t("phonstats.metric.final"),
      };
      const badgeLabel =
        this.chartView === "bigrams"
          ? t("phonstats.tab.bigrams")
          : this.chartView === "lengths"
            ? t("phonstats.tab.lengths")
            : metricLabels[this.metric];
      const badge = actions.createEl("button", {
        cls: "langscape-ps-mode-badge",
        attr: { type: "button", "data-ps-reset-view": "true" },
      });
      badge.createSpan({ text: badgeLabel });
      setIcon(badge.createSpan({ cls: "langscape-ps-badge-x", attr: { "aria-hidden": "true" } }), "x");
      badge.addEventListener("click", () => {
        this.chartView = "phonemes";
        this.metric = "all";
        this.renderResults();
      });
    }

    const menuBtn = actions.createEl("button", {
      cls: "clickable-icon langscape-ps-menu-btn",
      attr: {
        type: "button",
        "aria-label": t("phonstats.menuAria"),
        "data-ps-menu": "true",
      },
    });
    setIcon(menuBtn, "more-horizontal");
    menuBtn.addEventListener("click", (event) => this.openOptionsMenu(event, menuBtn));

    const bars = this.buildChartBars(report);
    if (bars.length === 0) {
      card.createDiv({ cls: "langscape-ps-empty", text: t("phonstats.emptyNoMatches") });
      return;
    }

    const maxPct = Math.max(...bars.map((b) => b.pct), 1);
    const { max: yMax, ticks } = computeYAxisScale(maxPct);

    const chartWrap = card.createDiv({ cls: "langscape-ps-chart" });
    const yAxis = chartWrap.createDiv({ cls: "langscape-ps-yaxis" });
    for (const tick of ticks) {
      const lbl = yAxis.createSpan({
        cls: "langscape-ps-ytick",
        text: `${tick}%`,
      });
      lbl.style.bottom = `${(tick / yMax) * 100}%`;
    }

    const plotScroll = chartWrap.createDiv({ cls: "langscape-ps-plot-scroll" });
    const plot = plotScroll.createDiv({ cls: "langscape-ps-plot" });

    // Subtle horizontal gridlines matching Y-axis ticks
    const gridLayer = plot.createDiv({ cls: "langscape-ps-grid", attr: { "aria-hidden": "true" } });
    for (const tick of ticks) {
      if (tick === 0) continue;
      const line = gridLayer.createDiv({ cls: "langscape-ps-gridline" });
      line.style.bottom = `${(tick / yMax) * 100}%`;
    }

    const barsRow = plot.createDiv({ cls: "langscape-ps-bars" });
    const tooltip = card.createDiv({ cls: "langscape-ps-tooltip is-hidden" });

    const showTooltip = (colEl: HTMLElement, datum: ChartBarDatum) => {
      tooltip.empty();
      tooltip.removeClass("is-hidden");

      const head = tooltip.createDiv({ cls: "langscape-ps-tooltip-head" });
      head.createSpan({ cls: "langscape-ps-phoneme-token", text: datum.label });
      if (datum.groupLabel) {
        const tag = head.createSpan({ cls: "langscape-ps-tooltip-group", text: datum.groupLabel });
        tag.style.setProperty("--ps-swatch", datum.color === UNGROUPED_COLOR ? "#7c8ea6" : datum.color);
      }
      for (const line of datum.tooltipLines) {
        tooltip.createDiv({ cls: "langscape-ps-tooltip-line", text: line });
      }

      const cardRect = card.getBoundingClientRect();
      const colRect = colEl.getBoundingClientRect();
      const barRect = colEl.querySelector(".langscape-ps-bar-rect")?.getBoundingClientRect() ?? colRect;
      const tipRect = tooltip.getBoundingClientRect();
      const centerX = colRect.left - cardRect.left + colRect.width / 2;
      const clampedX = Math.max(
        8,
        Math.min(centerX - tipRect.width / 2, Math.max(8, cardRect.width - tipRect.width - 8))
      );
      const topY = Math.max(4, barRect.top - cardRect.top - tipRect.height - 8);
      tooltip.style.left = `${Math.round(clampedX)}px`;
      tooltip.style.top = `${Math.round(topY)}px`;
    };

    const hideTooltip = () => {
      tooltip.addClass("is-hidden");
    };

    // Translate mouse-wheel scrolling over the graph into sideways scrolling.
    chartWrap.addEventListener(
      "wheel",
      (event) => {
        const maxScroll = plotScroll.scrollWidth - plotScroll.clientWidth;
        if (maxScroll <= 0) return;
        const rawDelta =
          Math.abs(event.deltaY) >= Math.abs(event.deltaX) ? event.deltaY : event.deltaX;
        if (rawDelta === 0) return;
        const scale =
          event.deltaMode === 1 ? 32 : event.deltaMode === 2 ? plotScroll.clientWidth : 1;
        const next = Math.max(0, Math.min(maxScroll, plotScroll.scrollLeft + rawDelta * scale));
        if (next !== plotScroll.scrollLeft) {
          event.preventDefault();
          plotScroll.scrollLeft = next;
        }
      },
      { passive: false }
    );
    plotScroll.addEventListener("scroll", hideTooltip, { passive: true });

    for (const datum of bars) {
      const col = barsRow.createEl("button", {
        cls: "langscape-ps-bar-col",
        attr: {
          type: "button",
          "data-ps-bar": datum.label,
          "aria-label": `${datum.label}: ${datum.pct.toFixed(1)}% (${datum.count})`,
        },
      });
      const track = col.createDiv({ cls: "langscape-ps-bar-track-v" });
      const rect = track.createDiv({ cls: "langscape-ps-bar-rect" });
      const heightPct = Math.max(1.5, (datum.pct / yMax) * 100);
      rect.style.height = `${heightPct.toFixed(2)}%`;
      rect.style.setProperty("--ps-bar-color", datum.color);

      col.createSpan({ cls: "langscape-ps-bar-label", text: datum.label });

      col.addEventListener("mouseenter", () => showTooltip(col, datum));
      col.addEventListener("focus", () => showTooltip(col, datum));
      col.addEventListener("mouseleave", hideTooltip);
      col.addEventListener("blur", hideTooltip);
    }
  }

  private renderDetailsTable(host: HTMLElement, report: PhonemeStatsReport): void {
    const rows =
      this.groupFilter === GROUP_ALL
        ? report.phonemes
        : report.phonemes.filter((r) => r.groupKey === this.groupFilter);
    if (rows.length === 0) return;

    const card = host.createEl("section", { cls: "langscape-ps-card langscape-ps-table-card" });
    const wrap = card.createDiv({ cls: "langscape-ps-table-wrap" });
    const table = wrap.createEl("table", { cls: "langscape-ps-table" });
    const headRow = table.createEl("thead").createEl("tr");
    headRow.createEl("th", { text: t("phonstats.col.phoneme") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.count") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.share") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.words") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.initial") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.medial") });
    headRow.createEl("th", { cls: "is-num", text: t("phonstats.col.final") });

    const tbody = table.createEl("tbody");
    for (const row of rows) {
      const tr = tbody.createEl("tr");
      const cell = tr.createEl("td", { cls: "langscape-ps-phoneme-cell" });
      if (row.color) {
        const dot = cell.createSpan({ cls: "langscape-ps-legend-dot" });
        dot.style.background = row.color;
      }
      cell.createSpan({ cls: "langscape-ps-phoneme-token", text: row.phoneme });
      tr.createEl("td", { cls: "is-num", text: String(row.count) });
      tr.createEl("td", { cls: "is-num", text: `${(row.share * 100).toFixed(1)}%` });
      tr.createEl("td", {
        cls: "is-num",
        text: `${row.wordCount} (${(row.wordShare * 100).toFixed(0)}%)`,
      });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.initial) });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.medial) });
      tr.createEl("td", { cls: "is-num is-muted", text: String(row.final) });
    }
  }

  private renderUnusedRow(host: HTMLElement, report: PhonemeStatsReport): void {
    const card = host.createEl("section", { cls: "langscape-ps-card langscape-ps-subcard" });
    card.createEl("h4", {
      text: t("phonstats.unusedHeading", { count: report.unusedPhonemes.length }),
    });
    const list = card.createDiv({ cls: "langscape-ps-pill-list" });
    for (const sym of report.unusedPhonemes) {
      list.createSpan({ cls: "langscape-ps-phoneme-pill is-muted", text: sym });
    }
  }

  private renderUnmatchedRow(host: HTMLElement, report: PhonemeStatsReport): void {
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
          const groups = this.doc.phonology.groups.length
            ? this.doc.phonology.groups.map((g, idx) =>
                idx === 0
                  ? { ...g, phonemes: parsePhonemeList([...g.phonemes, entry.text].join(" ")) }
                  : g
              )
            : [{ id: nextPhonGroupId(), name: "Phonemes", phonemes: [entry.text], active: true }];
          this.commit({
            ...this.doc,
            phonology: { ...this.doc.phonology, groups },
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
