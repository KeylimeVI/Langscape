import { Notice, setIcon } from "obsidian";
import type { LexurgyEnvironment } from "../lexurgy/locator";
import { LexurgyError, type LexurgyApplyResult } from "../lexurgy/server";
import { cleanLexurgyMessage } from "../lexurgy/protocol";
import { openJavaDownload } from "../lexurgy/java";
import { LEXURGY_RELEASES_URL, getLexurgySetupHint } from "../lexurgy/setup";
import type { LexurgyOutline } from "./outline";
import { createDocsLinkButton } from "../utils/docs";
import { t } from "../i18n";

export interface TestPanelOptions {
  getSource: () => string;
  getOutline: () => LexurgyOutline;
  run: (
    changes: string,
    words: string[],
    options: { startAt?: string; stopBefore?: string; traceWords?: string[] }
  ) => Promise<LexurgyApplyResult>;
  getEnvironment: () => Promise<LexurgyEnvironment>;
  onOpenSettings: () => void;
  onOpenDocs: () => Promise<void>;
  onWordsChange: (words: string) => void;
  initialWords: string;
  traceDefault: boolean;
}

const MAX_WORDS = 2_000;
const MAX_TRACED_WORDS = 80;

export class SoundChangeTestPanel {
  private readonly root: HTMLElement;
  private readonly wordsEl: HTMLTextAreaElement;
  private readonly fromEl: HTMLSelectElement;
  private readonly stopEl: HTMLSelectElement;
  private readonly traceEl: HTMLInputElement;
  private readonly runButton: HTMLButtonElement;
  private readonly compileEl: HTMLElement;
  private readonly statusEl: HTMLElement;
  private readonly errorEl: HTMLElement;
  private readonly resultsEl: HTMLElement;
  private readonly traceOutEl: HTMLElement;
  private readonly setupEl: HTMLElement;
  private lastResult: LexurgyApplyResult | null = null;
  private lastWords: string[] = [];
  private lastTraceWords = new Set<string>();
  private busy = false;
  private dirty = false;

  constructor(
    parent: HTMLElement,
    private readonly options: TestPanelOptions
  ) {
    this.root = parent.createDiv({ cls: "langscape-test-panel" });

    const header = this.root.createDiv({ cls: "langscape-test-header" });
    const title = header.createDiv({ cls: "langscape-test-title" });
    title.createSpan({ text: t("soundchange.testBench") });
    this.compileEl = title.createSpan({
      cls: "langscape-validation-status is-unknown",
      text: t("soundchange.notChecked"),
    });
    this.statusEl = title.createSpan({ cls: "langscape-lexurgy-status is-unknown", text: "Lexurgy" });
    const actions = header.createDiv({ cls: "langscape-test-header-actions" });
    this.runButton = actions.createEl("button", {
      cls: "mod-cta langscape-run-button",
      attr: { "aria-label": t("soundchange.runAria") },
    });
    setIcon(this.runButton, "play");
    this.runButton.createSpan({ text: t("soundchange.run") });
    this.runButton.addEventListener("click", () => void this.run());

    const docsButton = actions.createEl("button", {
      cls: "langscape-docs-button",
      attr: { "aria-label": t("soundchange.docsAria") },
    });
    setIcon(docsButton, "book-open");
    docsButton.createSpan({ text: t("soundchange.docs") });
    docsButton.addEventListener("click", () => {
      void this.options.onOpenDocs().catch(() => new Notice(t("soundchange.openDocsFailed")));
    });

    createDocsLinkButton(actions, {
      section: "lexurgy",
      label: t("docs.guideButton"),
      ariaLabel: t("docs.openLexurgy"),
      icon: "help-circle",
    });

    this.setupEl = this.root.createDiv({ cls: "langscape-setup-banner is-hidden" });

    const wordsSetting = this.root.createDiv({ cls: "langscape-panel-field" });
    wordsSetting.createEl("label", { text: t("soundchange.words"), cls: "langscape-field-label" });
    this.wordsEl = wordsSetting.createEl("textarea", {
      cls: "langscape-words-input",
      attr: {
        rows: "4",
        spellcheck: "false",
        placeholder: "apa\neke\npataka",
      },
    });
    this.wordsEl.value = options.initialWords;
    this.wordsEl.addEventListener("input", () => {
      this.dirty = true;
      this.options.onWordsChange(this.wordsEl.value);
    });
    this.wordsEl.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        void this.run();
      }
    });

    const rangeRow = this.root.createDiv({ cls: "langscape-range-row" });
    this.fromEl = this.selectField(rangeRow, t("soundchange.fromRule"), t("soundchange.allRules"));
    this.stopEl = this.selectField(rangeRow, t("soundchange.stopBefore"), t("soundchange.endOfFile"));

    const optionsRow = this.root.createDiv({ cls: "langscape-options-row" });
    const traceLabel = optionsRow.createEl("label", { cls: "langscape-checkbox-label" });
    this.traceEl = traceLabel.createEl("input", { type: "checkbox" });
    this.traceEl.checked = options.traceDefault;
    traceLabel.createSpan({ text: t("soundchange.traceAppliedRules") });
    this.traceEl.addEventListener("change", () => {
      if (this.lastResult) {
        this.renderResults(this.lastResult, this.lastWords);
      }
    });

    this.errorEl = this.root.createDiv({ cls: "langscape-error is-hidden" });
    this.resultsEl = this.root.createDiv({ cls: "langscape-results" });
    this.traceOutEl = this.root.createDiv({ cls: "langscape-trace is-hidden" });
  }

  get words(): string {
    return this.wordsEl.value;
  }

  setCompileStatus(
    kind: "unknown" | "checking" | "valid" | "error",
    text: string,
    title?: string
  ): void {
    this.compileEl.className = `langscape-validation-status is-${kind}`;
    this.compileEl.setText(text);
    this.compileEl.title = title ?? "";
  }

  setWords(words: string, force = false): void {
    if (!force && this.dirty) return;
    this.wordsEl.value = words;
    this.dirty = false;
  }

  refreshOutline(outline: LexurgyOutline): void {
    this.fillRuleSelect(this.fromEl, outline, t("soundchange.allRules"));
    this.fillRuleSelect(this.stopEl, outline, t("soundchange.endOfFile"));
  }

  async refreshEnvironment(): Promise<LexurgyEnvironment> {
    this.statusEl.className = "langscape-lexurgy-status is-checking";
    this.statusEl.textContent = t("soundchange.checkingLexurgy");
    try {
      const env = await this.options.getEnvironment();
      if (env.installation) {
        this.statusEl.className = "langscape-lexurgy-status is-ready";
        this.statusEl.textContent = env.installation.version
          ? t("soundchange.lexurgyReadyVersion", { version: env.installation.version })
          : t("soundchange.lexurgyReady");
        this.statusEl.title = env.installation.label;
        this.setupEl.addClass("is-hidden");
      } else {
        this.statusEl.className = "langscape-lexurgy-status is-missing";
        this.statusEl.textContent = t("soundchange.lexurgyNotFound");
        this.statusEl.title = env.error ?? "";
        this.renderSetup(env);
      }
      return env;
    } catch (error) {
      this.statusEl.className = "langscape-lexurgy-status is-missing";
      this.statusEl.textContent = t("soundchange.lexurgyUnavailable");
      this.setupEl.removeClass("is-hidden");
      this.setupEl.empty();
      this.setupEl.createDiv({
        text: error instanceof Error ? error.message : String(error),
      });
      return { notes: [], error: String(error) };
    }
  }

  async run(): Promise<void> {
    if (this.busy) return;
    const words = parseWords(this.wordsEl.value);
    if (words.length === 0) {
      this.showError(t("soundchange.enterWordError"));
      return;
    }
    if (words.length > MAX_WORDS) {
      this.showError(
        t("soundchange.tooManyWordsError", { count: words.length, max: MAX_WORDS })
      );
      return;
    }
    const changes = this.options.getSource();
    if (!changes.trim()) {
      this.showError(t("soundchange.emptyFileError"));
      return;
    }

    const traced = this.traceEl.checked ? words.slice(0, MAX_TRACED_WORDS) : [];
    this.setBusy(true);
    this.hideError();
    try {
      const result = await this.options.run(changes, words, {
        startAt: this.fromEl.value || undefined,
        stopBefore: this.stopEl.value || undefined,
        traceWords: traced,
      });
      this.lastResult = result;
      this.lastWords = words;
      this.lastTraceWords.clear();
      if (traced.length) this.lastTraceWords.add(words[0]);
      this.renderResults(result, words);
    } catch (error) {
      const message =
        error instanceof LexurgyError
          ? cleanLexurgyMessage(error.message)
          : error instanceof Error
            ? error.message
            : String(error);
      this.showError(message, error instanceof LexurgyError ? error.line : undefined);
      this.resultsEl.empty();
      this.traceOutEl.empty();
      this.lastResult = null;
      if (
        (error instanceof LexurgyError && error.environmentError) ||
        /java|install|not found|not installed/i.test(message)
      ) {
        void this.refreshEnvironment();
      }
    } finally {
      this.setBusy(false);
    }
  }

  private setBusy(busy: boolean): void {
    this.busy = busy;
    this.runButton.disabled = busy;
    this.runButton.toggleClass("is-loading", busy);
    const label = this.runButton.querySelector("span");
    if (label) label.setText(busy ? t("soundchange.running") : t("soundchange.run"));
  }

  private renderSetup(env: LexurgyEnvironment): void {
    this.setupEl.removeClass("is-hidden");
    this.setupEl.empty();
    this.setupEl.createDiv({ cls: "langscape-setup-title", text: t("soundchange.lexurgyRequired") });
    this.setupEl.createDiv({
      cls: "langscape-setup-text",
      text: env.error ?? getLexurgySetupHint(),
    });
    const row = this.setupEl.createDiv({ cls: "langscape-setup-actions" });
    if (!env.java) {
      const java = row.createEl("button", { cls: "mod-cta", text: t("settings.lexurgy.getJava") });
      java.addEventListener("click", () => openJavaDownload());
    }
    row.createEl("a", {
      text: t("settings.lexurgy.openReleases"),
      href: LEXURGY_RELEASES_URL,
      attr: { target: "_blank", rel: "noopener noreferrer" },
    });
    const settings = row.createEl("button", { text: t("common.settings") });
    settings.addEventListener("click", () => this.options.onOpenSettings());
    const link = row.createEl("a", {
      text: t("soundchange.whatIsLexurgy"),
      href: "https://www.lexurgy.com/sc",
    });
    link.setAttr("target", "_blank");
    link.setAttr("rel", "noopener");
  }

  private selectedTraceWords(): string[] {
    return this.lastWords.filter((word) => this.lastTraceWords.has(word));
  }

  private renderResults(result: LexurgyApplyResult, inputs: string[]): void {
    this.lastResult = result;
    this.lastWords = inputs;
    this.resultsEl.empty();
    this.traceOutEl.empty();

    const traceEnabled = this.traceEl.checked && result.traceLines.length > 0;
    for (const word of [...this.lastTraceWords]) {
      if (!inputs.includes(word)) this.lastTraceWords.delete(word);
    }
    if (traceEnabled && this.selectedTraceWords().length === 0) {
      const first = inputs.find((word) => traceStagesForWord(result.traceLines, word));
      if (first) this.lastTraceWords.add(first);
    }

    const table = this.resultsEl.createEl("table", { cls: "langscape-results-table" });
    const head = table.createTHead().insertRow();
    head.createEl("th", { text: "#" });
    head.createEl("th", { text: t("soundchange.tableInput") });
    head.createEl("th", { text: t("soundchange.tableOutput") });
    if (traceEnabled) head.createEl("th", { text: t("soundchange.tableTrace") });
    const body = table.createTBody();

    const syncSelection = (): void => {
      body.querySelectorAll<HTMLInputElement>(".langscape-trace-check").forEach((box, index) => {
        box.checked = this.lastTraceWords.has(inputs[index]);
      });
      body.querySelectorAll("tr").forEach((row, index) => {
        row.toggleClass("is-selected", this.lastTraceWords.has(inputs[index]));
      });
    };

    result.words.forEach((output, index) => {
      const row = body.insertRow();
      if (output !== inputs[index]) row.addClass("is-changed");
      row.insertCell().textContent = String(index + 1);
      row.insertCell().textContent = inputs[index];
      row.insertCell().textContent = output;
      if (traceEnabled) {
        const traceCell = row.insertCell();
        traceCell.addClass("langscape-trace-cell");
        const box = traceCell.createEl("input", {
          type: "checkbox",
          cls: "langscape-trace-check",
          attr: { "aria-label": t("soundchange.showTraceForAria", { word: inputs[index] }) },
        });
        box.checked = this.lastTraceWords.has(inputs[index]);
        box.addEventListener("click", (event) => event.stopPropagation());
        box.addEventListener("change", () => {
          if (box.checked) this.lastTraceWords.add(inputs[index]);
          else this.lastTraceWords.delete(inputs[index]);
          syncSelection();
          this.renderTrace(this.selectedTraceWords());
        });
        row.addClass("is-clickable");
        row.addEventListener("click", () => {
          if (this.lastTraceWords.has(inputs[index])) this.lastTraceWords.delete(inputs[index]);
          else this.lastTraceWords.add(inputs[index]);
          syncSelection();
          this.renderTrace(this.selectedTraceWords());
        });
        if (this.lastTraceWords.has(inputs[index])) row.addClass("is-selected");
      }
    });

    this.renderTrace(this.traceEl.checked ? this.selectedTraceWords() : []);
  }

  private renderTrace(words: string[]): void {
    this.traceOutEl.empty();
    if (!this.traceEl.checked) {
      this.traceOutEl.addClass("is-hidden");
      return;
    }
    this.traceOutEl.removeClass("is-hidden");
    const result = this.lastResult;
    if (!result) {
      this.traceOutEl.addClass("is-hidden");
      return;
    }
    if (!result.traceLines.length) {
      this.traceOutEl.createDiv({
        cls: "langscape-muted",
        text: t("soundchange.noTraceCollected"),
      });
      return;
    }
    if (words.length === 0) {
      this.traceOutEl.addClass("is-hidden");
      return;
    }

    const traces = words.map((word) => ({
      word,
      trace: traceStagesForWord(result.traceLines, word),
    }));
    if (!traces.some((entry) => entry.trace && entry.trace.stages.length > 0)) {
      this.traceOutEl.createDiv({
        cls: "langscape-muted",
        text: t("soundchange.noRulesChanged"),
      });
      return;
    }

    const rules: string[] = [];
    for (const entry of traces) {
      for (const stage of entry.trace?.stages ?? []) {
        if (!rules.includes(stage.rule)) rules.push(stage.rule);
      }
    }

    const card = this.traceOutEl.createDiv({ cls: "langscape-trace-card" });
    const header = card.createDiv({ cls: "langscape-trace-head" });
    header.createSpan({ cls: "langscape-trace-title", text: t("soundchange.tableTrace") });
    const nav = header.createDiv({ cls: "langscape-trace-nav" });
    const scrollLeft = nav.createEl("button", {
      cls: "langscape-trace-nav-button",
      attr: { "aria-label": t("soundchange.scrollTraceLeft"), type: "button" },
    });
    setIcon(scrollLeft, "chevron-left");
    const scrollRight = nav.createEl("button", {
      cls: "langscape-trace-nav-button",
      attr: { "aria-label": t("soundchange.scrollTraceRight"), type: "button" },
    });
    setIcon(scrollRight, "chevron-right");

    const scroll = card.createDiv({
      cls: "langscape-trace-scroll",
      attr: {
        tabindex: "0",
        "aria-label": t("soundchange.traceTableAria"),
        title: t("soundchange.traceTableTitle"),
      },
    });
    const table = scroll.createEl("table", { cls: "langscape-trace-table" });
    const head = table.createTHead().insertRow();
    head.createEl("th", { text: t("soundchange.tableIteration") });
    for (const { word } of traces) {
      head.createEl("th", { text: word, cls: "langscape-trace-word" });
    }

    const body = table.createTBody();
    const inputRow = body.insertRow();
    inputRow.addClass("is-input");
    inputRow.insertCell().textContent = t("soundchange.tableInput");
    const current = traces.map((entry) => entry.trace?.input || entry.word);
    current.forEach((value) => {
      inputRow.insertCell().textContent = value;
    });

    for (const rule of rules) {
      const row = body.insertRow();
      row.insertCell().textContent = rule;
      traces.forEach((entry, index) => {
        const stage = entry.trace?.stages.find((candidate) => candidate.rule === rule);
        if (stage) current[index] = stage.form;
        row.insertCell().textContent = current[index];
      });
    }

    const updateScrollButtons = (): void => {
      const max = scroll.scrollWidth - scroll.clientWidth;
      scrollLeft.disabled = max <= 1 || scroll.scrollLeft <= 0;
      scrollRight.disabled = max <= 1 || scroll.scrollLeft >= max - 1;
      nav.toggleClass("is-hidden", max <= 1);
      scroll.toggleClass("has-overflow", max > 1);
    };
    const scrollStep = (): number => Math.max(120, Math.round(scroll.clientWidth * 0.7));
    scrollLeft.addEventListener("click", () => {
      scroll.scrollBy({ left: -scrollStep(), behavior: "smooth" });
    });
    scrollRight.addEventListener("click", () => {
      scroll.scrollBy({ left: scrollStep(), behavior: "smooth" });
    });
    scroll.addEventListener("scroll", updateScrollButtons, { passive: true });
    scroll.addEventListener(
      "wheel",
      (event) => {
        if (scroll.scrollWidth <= scroll.clientWidth) return;
        if (!event.shiftKey && Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
        const delta = event.deltaX || event.deltaY;
        if (!delta) return;
        event.preventDefault();
        scroll.scrollLeft += delta;
      },
      { passive: false }
    );
    (scroll.ownerDocument.defaultView ?? window).requestAnimationFrame(updateScrollButtons);
  }

  private showError(message: string, line?: number): void {
    this.errorEl.removeClass("is-hidden");
    this.errorEl.setText(line ? t("soundchange.lineError", { line, message }) : message);
  }

  private hideError(): void {
    this.errorEl.addClass("is-hidden");
    this.errorEl.empty();
  }

  private selectField(parent: HTMLElement, label: string, first: string): HTMLSelectElement {
    const wrapper = parent.createDiv({ cls: "langscape-select-field" });
    wrapper.createEl("label", { text: label, cls: "langscape-field-label" });
    const select = wrapper.createEl("select", { cls: "dropdown" });
    addOption(select, "", first);
    return select;
  }

  private fillRuleSelect(select: HTMLSelectElement, outline: LexurgyOutline, first: string): void {
    const previous = select.value;
    select.empty();
    addOption(select, "", first);
    for (const rule of outline.rules) {
      addOption(select, rule.name, rule.name);
    }
    if ([...select.options].some((option) => option.value === previous)) {
      select.value = previous;
    }
  }
}

function addOption(select: HTMLSelectElement, value: string, label: string): void {
  select.createEl("option", { value, text: label });
}

export function parseWords(text: string): string[] {
  return text
    .split(/\r?\n/)
    .map((word) => word.trim())
    .filter((word) => word.length > 0);
}

/**
 * Lexurgy emits one `Tracing a, b, c` header followed by every applied rule
 * for every traced word. Split that back out so clicking a result row shows
 * the history for that word.
 */
export interface TraceStage {
  rule: string;
  form: string;
}

export interface WordTrace {
  input: string;
  stages: TraceStage[];
}

/** Turn Lexurgy's applied-rule lines into a vertical list of iterations. */
export function traceStagesForWord(lines: string[], word: string): WordTrace | null {
  const applied = lines.filter(
    (line) => /^Applied\b/.test(line) && line.includes(`to ${word}:`)
  );
  const stages: TraceStage[] = [];
  let input: string | undefined;
  for (const line of applied) {
    const match = /^Applied\s+(.+?)\s+to\s+(.+?):\s*(.*?)\s*->\s*(.*)$/.exec(line);
    if (!match) continue;
    input ??= match[3].trim();
    stages.push({ rule: match[1].trim(), form: match[4].trim() });
  }
  if (stages.length === 0) return null;
  return { input: input ?? word, stages };
}

export function traceLinesForWord(lines: string[], word?: string): string[] {
  const applied = lines.filter((line) => /^Applied\b/i.test(line));
  if (!word) return lines;
  const matching = applied.filter((line) => line.includes(`to ${word}:`));
  if (matching.length > 0) return [`Tracing ${word}`, ...matching];
  const header = lines.find((line) => /^Tracing\b/i.test(line));
  return header ? [header, ...applied] : applied;
}

export function groupTraceLines(lines: string[]): Map<string, string[]> {
  const groups = new Map<string, string[]>();
  const header = lines.find((line) => /^Tracing\b/i.test(line));
  const words = header
    ? header.replace(/^Tracing\s+/i, "").split(/,\s*/).map((word) => word.trim()).filter(Boolean)
    : [];
  for (const word of words) groups.set(word, traceLinesForWord(lines, word));
  return groups;
}
