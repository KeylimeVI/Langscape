import { setIcon } from "obsidian";
import { t } from "../i18n";
import { pickPath, type PathOption } from "../ui/path-picker";
import type { LashCompletionData } from "./autocomplete";
import { tokenizeLashLine, type LashTokenTag } from "./language";
import {
  createEmptyPipeline,
  createEmptyPropertyFlow,
  getAvailableBindingsForPipeline,
  getDeclaredBindingsBefore,
  getInnerSaveDestinationOptions,
  getInnerTransformStepOptions,
  getNextPropertyStepOptions,
  getNextStepOptions,
  getSaveDestinationOptions,
  getTransformStepOptions,
  getVirtualPropertiesBefore,
  nextVisualId,
  VISUAL_TEMPLATES,
  visualToLash,
  type NextPropertyActionId,
  type NextStepActionId,
  type VisualCompileResult,
  type VisualDestination,
  type VisualMiniExpr,
  type VisualMiniStage,
  type VisualPipeline,
  type VisualPropertyDestination,
  type VisualPropertyFlow,
  type VisualScript,
  type VisualSource,
  type VisualStep,
} from "./visual-model";

export interface LashVisualBuilderOptions {
  parent: HTMLElement;
  getCompletionData: () => Promise<LashCompletionData> | LashCompletionData;
  onChange: (result: VisualCompileResult, script: VisualScript) => void;
  onSwitchToCode: () => void;
  onPreview?: () => void;
}

const MAX_UNDO_HISTORY = 100;

const TOKEN_CLASS: Record<LashTokenTag, string> = {
  comment: "langscape-syntax-comment",
  string: "langscape-syntax-string",
  operator: "langscape-syntax-operator",
  punctuation: "langscape-syntax-punctuation",
  keyword: "langscape-syntax-keyword",
  variable: "langscape-syntax-capture",
  property: "langscape-syntax-featureName",
  stage: "langscape-syntax-ruleName",
  path: "langscape-syntax-elementName",
};

function renderHighlightedLash(container: HTMLElement, code: string): void {
  container.empty();
  const lines = code.split("\n");
  lines.forEach((line, idx) => {
    if (idx > 0) container.append("\n");
    const tokens = tokenizeLashLine(line);
    let pos = 0;
    for (const token of tokens) {
      if (token.from > pos) container.append(line.slice(pos, token.from));
      container.createSpan({ cls: TOKEN_CLASS[token.tag], text: line.slice(token.from, token.to) });
      pos = token.to;
    }
    if (pos < line.length) container.append(line.slice(pos));
  });
}

function deepClonePipeline(pipeline: VisualPipeline): VisualPipeline {
  const copy = JSON.parse(JSON.stringify(pipeline)) as VisualPipeline;
  copy.id = nextVisualId("p");
  for (const step of copy.steps) {
    step.id = nextVisualId("s");
    if (step.kind === "update-properties") {
      for (const f of step.flows) {
        f.id = nextVisualId("pf");
        for (const st of f.stages) st.id = nextVisualId("ms");
      }
    }
  }
  for (const src of copy.sources) {
    if (src.kind === "new-note") {
      for (const f of src.flows) {
        f.id = nextVisualId("pf");
        for (const st of f.stages) st.id = nextVisualId("ms");
      }
    }
  }
  return copy;
}

function isPipelineEmpty(pipeline: VisualPipeline): boolean {
  return pipeline.sources.length === 0 && pipeline.steps.length === 0;
}

function isFreshBlankScript(script: VisualScript): boolean {
  return script.pipelines.length === 1 && isPipelineEmpty(script.pipelines[0]);
}

function nextArgumentIndex(sources: readonly VisualSource[]): number {
  const used = new Set<number>();
  for (const src of sources) {
    if (src.kind === "arg") used.add(src.index);
  }
  let idx = 1;
  while (used.has(idx)) idx++;
  return idx;
}

export class LashVisualBuilder {
  private readonly root: HTMLElement;
  private script: VisualScript = { pipelines: [createEmptyPipeline()] };
  private parseError: { line?: number; message: string } | null = null;
  private readOnly = false;
  private vaultData: LashCompletionData | null = null;
  private footerElements = new Map<string, HTMLElement>();
  private openCodeIds = new Set<string>();

  // Block selection & sub-pickers
  private selectedPipelineId: string | null = null;
  private addingSourceFor: string | null = null;
  private addingStepFor: string | null = null;
  private addingDestFor: string | null = null;
  private addingInnerStageFor: string | null = null;
  private addingInnerDestFor: string | null = null;

  // Undo / redo history
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private lastSnapshot = "";
  private inlineGroupActive = false;
  private inlineGroupTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(private readonly options: LashVisualBuilderOptions) {
    this.root = options.parent.createDiv({ cls: "langscape-lash-visual-scroll" });
    this.root.tabIndex = -1;
    this.lastSnapshot = JSON.stringify(this.script);
    this.selectedPipelineId = this.script.pipelines[0]?.id ?? null;

    this.root.addEventListener("click", () => {
      if (this.selectedPipelineId !== null) {
        this.selectPipeline(null);
      }
    });

    this.root.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        this.options.onPreview?.();
        return;
      }
      if (event.key === "Escape" && this.selectedPipelineId !== null) {
        if (this.root.ownerDocument.querySelector(".langscape-path-popover")) return;
        event.preventDefault();
        this.selectPipeline(null);
      }
    });
    void this.loadVaultData();
  }

  async loadVaultData(): Promise<LashCompletionData> {
    const data = await this.options.getCompletionData();
    this.vaultData = data;
    return data;
  }

  isReadOnly(): boolean {
    return this.readOnly;
  }

  setScript(script: VisualScript, resetHistory = false): void {
    this.endInlineGroup();
    this.parseError = null;
    const normalized: VisualScript = script.pipelines.length
      ? script
      : { pipelines: [createEmptyPipeline()] };
    const snap = JSON.stringify(normalized);
    if (resetHistory || !this.lastSnapshot) {
      this.undoStack.length = 0;
      this.redoStack.length = 0;
      this.openCodeIds.clear();
    } else if (snap !== this.lastSnapshot) {
      this.pushUndoSnapshot(this.lastSnapshot);
    }
    this.script = normalized;
    this.lastSnapshot = snap;
    this.clearSubPickers();
    this.selectedPipelineId = isFreshBlankScript(this.script)
      ? this.script.pipelines[0].id
      : null;
    this.render();
  }

  setParseError(error: { line?: number; message: string } | null): void {
    this.parseError = error;
    this.render();
  }

  setReadOnly(readOnly: boolean): void {
    if (this.readOnly === readOnly) return;
    this.readOnly = readOnly;
    this.root.classList.toggle("is-readonly", readOnly);
    this.render();
  }

  selectPipeline(id: string | null): void {
    if (this.selectedPipelineId === id) return;
    this.selectedPipelineId = id;
    this.clearSubPickers();
    this.render();
  }

  addPipeline(): void {
    if (this.readOnly || this.parseError) return;
    const created = createEmptyPipeline();
    this.script.pipelines.push(created);
    this.selectedPipelineId = created.id;
    this.clearSubPickers();
    this.commitStructuralChange();
  }

  undo(): boolean {
    if (this.readOnly || this.parseError || !this.undoStack.length) return false;
    this.endInlineGroup();
    const prev = this.undoStack.pop()!;
    this.redoStack.push(this.lastSnapshot);
    this.applyHistorySnapshot(prev);
    return true;
  }

  redo(): boolean {
    if (this.readOnly || this.parseError || !this.redoStack.length) return false;
    this.endInlineGroup();
    const next = this.redoStack.pop()!;
    this.undoStack.push(this.lastSnapshot);
    this.applyHistorySnapshot(next);
    return true;
  }

  refresh(): void {
    void this.loadVaultData().then(() => {
      if (!this.parseError) this.render();
    });
  }

  destroy(): void {
    this.endInlineGroup();
    this.root.remove();
  }

  private pushUndoSnapshot(snapshot: string): void {
    this.undoStack.push(snapshot);
    if (this.undoStack.length > MAX_UNDO_HISTORY) {
      this.undoStack.shift();
    }
    this.redoStack.length = 0;
  }

  private endInlineGroup(): void {
    if (this.inlineGroupTimer !== null) {
      clearTimeout(this.inlineGroupTimer);
      this.inlineGroupTimer = null;
    }
    this.inlineGroupActive = false;
  }

  private clearSubPickers(): void {
    this.addingSourceFor = null;
    this.addingStepFor = null;
    this.addingDestFor = null;
    this.addingInnerStageFor = null;
    this.addingInnerDestFor = null;
  }

  private applyHistorySnapshot(snapshot: string): void {
    this.script = JSON.parse(snapshot) as VisualScript;
    this.lastSnapshot = snapshot;
    this.clearSubPickers();
    if (
      this.selectedPipelineId &&
      !this.script.pipelines.some((p) => p.id === this.selectedPipelineId)
    ) {
      this.selectedPipelineId = isFreshBlankScript(this.script)
        ? this.script.pipelines[0].id
        : null;
    }
    const compiled = visualToLash(this.script);
    this.render();
    this.options.onChange(compiled, this.script);
  }

  private commitStructuralChange(): void {
    this.endInlineGroup();
    const next = JSON.stringify(this.script);
    if (next !== this.lastSnapshot) {
      this.pushUndoSnapshot(this.lastSnapshot);
      this.lastSnapshot = next;
    }
    const compiled = visualToLash(this.script);
    this.render();
    this.options.onChange(compiled, this.script);
  }

  private commitInlineChange(): void {
    const next = JSON.stringify(this.script);
    if (next !== this.lastSnapshot) {
      if (!this.inlineGroupActive) {
        this.pushUndoSnapshot(this.lastSnapshot);
        this.inlineGroupActive = true;
      }
      this.lastSnapshot = next;
      if (this.inlineGroupTimer !== null) clearTimeout(this.inlineGroupTimer);
      this.inlineGroupTimer = setTimeout(() => {
        this.inlineGroupTimer = null;
        this.inlineGroupActive = false;
      }, 800);
    }
    const compiled = visualToLash(this.script);
    this.script.pipelines.forEach((pipeline, index) => {
      const el = this.footerElements.get(pipeline.id);
      if (el) this.updatePipelineFooter(pipeline.id, el, compiled.pipelineSources[index]);
    });
    this.options.onChange(compiled, this.script);
  }

  private updatePipelineFooter(
    pipelineId: string,
    footer: HTMLElement,
    compiled: { code: string; incomplete: string | null } | undefined
  ): void {
    if (!compiled || (!compiled.incomplete && !compiled.code.trim())) {
      footer.empty();
      footer.hidden = true;
      delete footer.dataset.state;
      return;
    }
    footer.hidden = false;
    if (compiled.incomplete) {
      footer.empty();
      footer.dataset.state = "incomplete";
      footer.createSpan({ cls: "langscape-v-footer-hint", text: compiled.incomplete });
      return;
    }
    const trimmed = compiled.code.trim();
    const existingCode =
      footer.dataset.state === "valid"
        ? footer.querySelector<HTMLElement>(".langscape-v-code-preview")
        : null;
    if (existingCode) {
      renderHighlightedLash(existingCode, trimmed);
      return;
    }
    footer.empty();
    footer.dataset.state = "valid";
    const details = footer.createEl("details", { cls: "langscape-v-code-dropdown" });
    details.open = this.openCodeIds.has(pipelineId);
    details.addEventListener("click", (event) => event.stopPropagation());
    details.addEventListener("toggle", () => {
      if (details.open) this.openCodeIds.add(pipelineId);
      else this.openCodeIds.delete(pipelineId);
    });
    const summary = details.createEl("summary", { cls: "langscape-v-code-summary" });
    setIcon(
      summary.createSpan({ cls: "langscape-v-code-icon", attr: { "aria-hidden": "true" } }),
      "code-2"
    );
    summary.createSpan({ text: t("lash.visual.showCode") });
    const codeBox = details.createEl("pre", { cls: "langscape-v-code-box" });
    const codeEl = codeBox.createEl("code", { cls: "langscape-v-code-preview" });
    renderHighlightedLash(codeEl, trimmed);
  }

  private render(): void {
    const doc = this.root.ownerDocument;
    const active = doc.activeElement;
    const hadFocusInside = !!active && this.root.contains(active);

    this.root.empty();
    this.footerElements.clear();

    if (this.parseError) {
      this.renderParseError();
      return;
    }

    const compiled = visualToLash(this.script);
    const list = this.root.createDiv({ cls: "langscape-v-pipeline-list" });
    const multi = this.script.pipelines.length > 1;
    const isFreshBlank = isFreshBlankScript(this.script);

    this.script.pipelines.forEach((pipeline, index) => {
      if (index > 0) {
        const divider = list.createDiv({ cls: "langscape-v-seq-divider" });
        const badge = divider.createSpan({ cls: "langscape-v-seq-badge" });
        setIcon(badge.createSpan({ attr: { "aria-hidden": "true" } }), "arrow-down");
        badge.createSpan({ text: t("lash.visual.thenConnector") });
      }
      this.renderPipelineCard(list, pipeline, index, multi, compiled.pipelineSources[index]);
    });

    if (isFreshBlank) {
      this.renderTemplates(list);
    } else {
      const addBar = this.root.createDiv({ cls: "langscape-v-add-pipeline-row" });
      const addBtn = addBar.createEl("button", {
        cls: "langscape-v-add-pipeline-btn",
        attr: { type: "button" },
      });
      addBtn.disabled = this.readOnly;
      setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
      addBtn.createSpan({ text: t("lash.visual.addPipeline") });
      addBtn.addEventListener("click", (event) => {
        event.stopPropagation();
        this.addPipeline();
      });
    }

    if (hadFocusInside && !this.root.contains(doc.activeElement)) {
      this.root.focus({ preventScroll: true });
    }
  }

  private renderParseError(): void {
    const card = this.root.createDiv({ cls: "langscape-v-error-card" });
    const header = card.createDiv({ cls: "langscape-v-error-header" });
    setIcon(header.createSpan({ attr: { "aria-hidden": "true" } }), "alert-triangle");
    header.createEl("h3", { text: t("lash.visual.parseErrorTitle") });
    const lineText = this.parseError?.line
      ? `Line ${this.parseError.line}: ${this.parseError.message}`
      : this.parseError?.message ?? "";
    card.createEl("p", { cls: "langscape-v-error-msg", text: lineText });
    const btn = card.createEl("button", {
      cls: "mod-cta",
      text: t("lash.visual.parseErrorAction"),
      attr: { type: "button" },
    });
    btn.addEventListener("click", () => this.options.onSwitchToCode());
  }

  private renderTemplates(parent: HTMLElement): void {
    const section = parent.createDiv({ cls: "langscape-v-templates" });
    section.createDiv({ cls: "langscape-v-templates-title", text: t("lash.visual.templatesTitle") });
    const grid = section.createDiv({ cls: "langscape-v-templates-grid" });
    for (const tpl of VISUAL_TEMPLATES) {
      const btn = grid.createEl("button", {
        cls: "langscape-v-template-card",
        attr: { type: "button" },
      });
      btn.disabled = this.readOnly;
      const top = btn.createDiv({ cls: "langscape-v-template-top" });
      setIcon(
        top.createSpan({ cls: "langscape-v-template-icon", attr: { "aria-hidden": "true" } }),
        tpl.icon
      );
      top.createSpan({ cls: "langscape-v-template-name", text: t(tpl.titleKey) });
      btn.createDiv({ cls: "langscape-v-template-desc", text: t(tpl.descKey) });
      btn.addEventListener("click", async (event) => {
        event.stopPropagation();
        const data = await this.loadVaultData();
        const folder = data.folders[0] ?? "Protowords";
        const lscFile = data.lscFiles[0] ?? "";
        const property = data.allProperties[0] ?? "proto";
        this.script = tpl.create({ folder, lscFile, property });
        this.selectedPipelineId = this.script.pipelines[0]?.id ?? null;
        this.commitStructuralChange();
      });
    }
  }

  // --------------------------------------------------------------------------
  // Outer Pipeline Card: Selection-Gated Left-to-Right Flow + Scratch C-Block
  // --------------------------------------------------------------------------

  private renderPipelineCard(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    index: number,
    multi: boolean,
    compiled: { code: string; incomplete: string | null } | undefined
  ): void {
    const isSelected = !this.readOnly && this.selectedPipelineId === pipeline.id;
    const card = parent.createDiv({
      cls: `langscape-v-pipeline${isSelected ? " is-selected" : ""}`,
    });
    card.dataset.pipelineIndex = String(index);
    card.setAttribute("aria-selected", String(isSelected));
    if (!isSelected && !this.readOnly) {
      card.tabIndex = 0;
      card.setAttribute("title", t("lash.visual.clickToEdit"));
    }

    card.addEventListener("click", (event) => {
      event.stopPropagation();
      if (!isSelected && !this.readOnly) {
        this.selectPipeline(pipeline.id);
      }
    });
    card.addEventListener("keydown", (event) => {
      if (!isSelected && !this.readOnly && (event.key === "Enter" || event.key === " ")) {
        event.preventDefault();
        event.stopPropagation();
        this.selectPipeline(pipeline.id);
      }
    });

    const priorBindings = getDeclaredBindingsBefore(this.script, index);
    const hasContent = !isPipelineEmpty(pipeline);

    const showControls = isSelected && (multi || hasContent);
    if (multi || showControls) {
      const header = card.createDiv({ cls: "langscape-v-pipeline-header" });
      if (multi) {
        header.createSpan({
          cls: "langscape-v-pipeline-badge",
          text: t("lash.visual.pipelineLabel", { index: index + 1 }),
        });
      }
      if (showControls) {
        const controls = header.createDiv({ cls: "langscape-v-pipeline-controls" });
        if (multi) {
          this.makeIconBtn(controls, "arrow-up", t("lash.visual.moveUp"), index === 0, () => {
            const list = this.script.pipelines;
            [list[index - 1], list[index]] = [list[index], list[index - 1]];
            this.commitStructuralChange();
          });
          this.makeIconBtn(
            controls,
            "arrow-down",
            t("lash.visual.moveDown"),
            index === this.script.pipelines.length - 1,
            () => {
              const list = this.script.pipelines;
              [list[index], list[index + 1]] = [list[index + 1], list[index]];
              this.commitStructuralChange();
            }
          );
        }
        if (hasContent) {
          this.makeIconBtn(controls, "copy", t("lash.visual.duplicate"), false, () => {
            const clone = deepClonePipeline(pipeline);
            this.script.pipelines.splice(index + 1, 0, clone);
            this.selectedPipelineId = clone.id;
            this.commitStructuralChange();
          });
        }
        this.makeIconBtn(controls, "trash-2", t("lash.visual.remove"), false, () => {
          if (this.script.pipelines.length > 1) {
            this.script.pipelines.splice(index, 1);
            this.selectedPipelineId = null;
          } else {
            const fresh = createEmptyPipeline();
            this.script.pipelines[0] = fresh;
            this.selectedPipelineId = fresh.id;
          }
          this.commitStructuralChange();
        });
      }
    }

    const body = card.createDiv({ cls: "langscape-v-pipeline-body" });

    if (!hasContent) {
      if (isSelected) {
        this.renderSourcePicker(body, pipeline, false);
      } else {
        body.createDiv({ cls: "langscape-v-unselected-empty", text: t("lash.visual.clickToEdit") });
      }
    } else {
      this.renderOuterFlow(body, pipeline, index, priorBindings, isSelected);
    }

    const footer = card.createDiv({ cls: "langscape-v-pipeline-footer" });
    this.footerElements.set(pipeline.id, footer);
    if (hasContent) {
      this.updatePipelineFooter(pipeline.id, footer, compiled);
    } else {
      footer.hidden = true;
    }
  }

  private renderOuterFlow(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    // Special case: single `new-note` constructor from Code mode renders as a C-block directly
    if (pipeline.sources.length === 1 && pipeline.sources[0].kind === "new-note") {
      const source = pipeline.sources[0];
      const cblock = parent.createDiv({ cls: "langscape-c-block" });
      const topJaw = cblock.createDiv({ cls: "langscape-c-top langscape-f-row" });
      const chip = topJaw.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });
      setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "file-plus");
      chip.createSpan({ text: t("lash.visual.source.newNote") });
      if (editable) {
        this.addChipRemove(chip, () => {
          pipeline.sources = [];
          pipeline.steps = [];
          pipeline.destinations = [];
          this.commitStructuralChange();
        });
      }
      this.renderCBlockMouth(cblock, source.flows, pipeline, pipelineIndex, false, editable);
      const bottomJaw = cblock.createDiv({ cls: "langscape-c-bottom langscape-f-row" });
      this.renderStepListAndTail(bottomJaw, pipeline, pipelineIndex, 0, priorBindings, editable);
      this.renderAddStepInlinePanel(cblock, pipeline, priorBindings, editable);
      return;
    }

    const cIndex = pipeline.steps.findIndex((s) => s.kind === "update-properties");
    if (cIndex < 0) {
      const row = parent.createDiv({ cls: "langscape-f-row" });
      this.renderSourcesCluster(row, pipeline, pipelineIndex, priorBindings, editable);
      this.renderStepListAndTail(row, pipeline, pipelineIndex, 0, priorBindings, editable);
      this.renderAddSourceInlinePanel(parent, pipeline, editable);
      this.renderAddStepInlinePanel(parent, pipeline, priorBindings, editable);
      return;
    }

    // Scratch-style C-block
    const cStep = pipeline.steps[cIndex] as Extract<VisualStep, { kind: "update-properties" }>;
    const cblock = parent.createDiv({ cls: "langscape-c-block" });

    const topJaw = cblock.createDiv({ cls: "langscape-c-top langscape-f-row" });
    this.renderSourcesCluster(topJaw, pipeline, pipelineIndex, priorBindings, editable);
    for (let i = 0; i < cIndex; i++) {
      if (pipeline.sources.length > 0 || i > 0) this.renderArrow(topJaw);
      this.renderOuterStepChip(topJaw, pipeline, pipelineIndex, pipeline.steps[i], i, priorBindings, editable);
    }
    if (pipeline.sources.length > 0 || cIndex > 0) this.renderArrow(topJaw);
    const scopeChip = topJaw.createDiv({ cls: "langscape-f-chip langscape-f-chip-action langscape-c-label" });
    setIcon(
      scopeChip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }),
      "sliders-horizontal"
    );
    scopeChip.createSpan({ text: t("lash.visual.step.updateProperties") });
    if (editable) {
      this.addChipRemove(scopeChip, () => {
        pipeline.steps.splice(cIndex, 1);
        if (pipeline.sources.length === 0 && pipeline.steps.length === 0) {
          pipeline.destinations = [];
        }
        this.commitStructuralChange();
      });
    }

    this.renderAddSourceInlinePanel(cblock, pipeline, editable);
    this.renderCBlockMouth(cblock, cStep.flows, pipeline, pipelineIndex, true, editable);

    const bottomJaw = cblock.createDiv({ cls: "langscape-c-bottom langscape-f-row" });
    this.renderStepListAndTail(bottomJaw, pipeline, pipelineIndex, cIndex + 1, priorBindings, editable);
    this.renderAddStepInlinePanel(cblock, pipeline, priorBindings, editable);
  }

  private renderSourcesCluster(
    container: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    if (pipeline.sources.length === 0 && !editable) return;
    const cluster = container.createDiv({ cls: "langscape-f-cluster langscape-f-sources-cluster" });
    pipeline.sources.forEach((source, srcIdx) => {
      if (srcIdx > 0) {
        cluster.createSpan({ cls: "langscape-f-cluster-sep", text: "+" });
      }
      this.renderSourceChip(cluster, pipeline, source, srcIdx, pipelineIndex, priorBindings, editable);
    });
    if (editable) {
      const addSrcBtn = cluster.createEl("button", {
        cls: `langscape-f-add-more-btn langscape-f-add-input-btn${this.addingSourceFor === pipeline.id ? " is-active" : ""}`,
        attr: {
          type: "button",
          "data-add-source": "true",
          "aria-label": t("lash.visual.addInput"),
          title: t("lash.visual.addInput"),
        },
      });
      setIcon(addSrcBtn, "plus");
      addSrcBtn.addEventListener("click", () => {
        const next = this.addingSourceFor === pipeline.id ? null : pipeline.id;
        this.clearSubPickers();
        this.addingSourceFor = next;
        this.render();
      });
    }
  }

  private renderAddSourceInlinePanel(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    editable: boolean
  ): void {
    if (!editable || this.addingSourceFor !== pipeline.id) return;
    const panel = parent.createDiv({ cls: "langscape-f-add-panel" });
    this.renderSourcePicker(panel, pipeline, true);
  }

  private renderAddStepInlinePanel(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    if (!editable || this.addingStepFor !== pipeline.id) return;
    const actionOpts = getTransformStepOptions(pipeline);
    if (!actionOpts.length) return;
    const panel = parent.createDiv({ cls: "langscape-f-add-panel" });
    panel.createDiv({ cls: "langscape-v-picker-prompt", text: t("lash.visual.addAction") });
    const grid = panel.createDiv({ cls: "langscape-v-choice-grid" });
    for (const opt of actionOpts) {
      const btn = grid.createEl("button", {
        cls: "langscape-f-option-btn langscape-f-opt-action",
        attr: { type: "button", "data-next-action": opt.id },
      });
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
      btn.createSpan({ text: t(opt.labelKey) });
      btn.addEventListener("click", () => {
        this.addingStepFor = null;
        this.applyOuterNextStep(pipeline, opt.id, priorBindings);
      });
    }
  }

  private renderStepListAndTail(
    container: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    fromStepIdx: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    const hasLeading = pipeline.sources.length > 0 || fromStepIdx > 0;
    const tailCount = pipeline.steps.length - fromStepIdx;

    for (let i = fromStepIdx; i < pipeline.steps.length; i++) {
      const step = pipeline.steps[i];
      if (hasLeading || i > fromStepIdx) {
        this.renderArrow(container);
      }
      if (step.kind === "update-properties") {
        const nested = container.createDiv({ cls: "langscape-c-block langscape-c-nested" });
        const top = nested.createDiv({ cls: "langscape-c-top langscape-f-row" });
        const chip = top.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "sliders-horizontal");
        chip.createSpan({ text: t("lash.visual.step.updateProperties") });
        if (editable) {
          this.addChipRemove(chip, () => {
            pipeline.steps.splice(i, 1);
            if (pipeline.sources.length === 0 && pipeline.steps.length === 0) {
              pipeline.destinations = [];
            }
            this.commitStructuralChange();
          });
        }
        this.renderCBlockMouth(nested, step.flows, pipeline, pipelineIndex, true, editable);
        continue;
      }
      this.renderOuterStepChip(container, pipeline, pipelineIndex, step, i, priorBindings, editable);
    }

    // Actions `+` button whenever Save destinations already exist so users can keep adding functions
    if (editable && pipeline.destinations.length > 0) {
      const actionOpts = getTransformStepOptions(pipeline);
      if (actionOpts.length > 0) {
        if (tailCount === 0 && hasLeading) {
          this.renderArrow(container);
        }
        const addStepBtn = container.createEl("button", {
          cls: `langscape-f-add-more-btn langscape-f-add-action-btn${this.addingStepFor === pipeline.id ? " is-active" : ""}`,
          attr: {
            type: "button",
            "data-add-step": "true",
            "aria-label": t("lash.visual.addAction"),
            title: t("lash.visual.addAction"),
          },
        });
        setIcon(addStepBtn, "plus");
        addStepBtn.addEventListener("click", () => {
          const next = this.addingStepFor === pipeline.id ? null : pipeline.id;
          this.clearSubPickers();
          this.addingStepFor = next;
          this.render();
        });
      }
    }

    if (pipeline.destinations.length > 0) {
      this.renderArrow(container);
      const destCluster = container.createDiv({ cls: "langscape-f-cluster langscape-f-dests-cluster" });
      pipeline.destinations.forEach((dest, destIdx) => {
        if (destIdx > 0) {
          destCluster.createSpan({ cls: "langscape-f-cluster-sep", text: "+" });
        }
        this.renderDestinationChip(
          destCluster,
          pipeline,
          pipelineIndex,
          dest,
          destIdx,
          priorBindings,
          editable
        );
      });
      if (editable) {
        const moreOpts = getSaveDestinationOptions(pipeline, priorBindings);
        if (moreOpts.length > 0) {
          const addDestBtn = destCluster.createEl("button", {
            cls: `langscape-f-add-more-btn langscape-f-add-dest-btn${this.addingDestFor === pipeline.id ? " is-active" : ""}`,
            attr: {
              type: "button",
              "data-add-dest": "true",
              "aria-label": t("lash.visual.addSave"),
              title: t("lash.visual.addSave"),
            },
          });
          setIcon(addDestBtn, "plus");
          addDestBtn.addEventListener("click", () => {
            const next = this.addingDestFor === pipeline.id ? null : pipeline.id;
            this.clearSubPickers();
            this.addingDestFor = next;
            this.render();
          });
        }
        if (this.addingDestFor === pipeline.id && moreOpts.length > 0) {
          const group = container.createDiv({ cls: "langscape-f-next-group langscape-f-add-dest-choices" });
          for (const opt of moreOpts) {
            const btn = group.createEl("button", {
              cls: "langscape-f-option-btn langscape-f-opt-dest",
              attr: { type: "button", "data-next-action": opt.id },
            });
            setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
            btn.createSpan({ text: t(opt.labelKey) });
            btn.addEventListener("click", () => {
              this.addingDestFor = null;
              this.applyOuterNextStep(pipeline, opt.id, priorBindings);
            });
          }
        }
      }
    } else if (editable) {
      this.renderArrow(container);
      this.renderOuterNextChoices(container, pipeline, priorBindings);
    }
  }

  // --------------------------------------------------------------------------
  // Recursive C-Block Mouth: Left-to-Right Property Flows
  // --------------------------------------------------------------------------

  private renderCBlockMouth(
    cblock: HTMLElement,
    flows: VisualPropertyFlow[],
    pipeline: VisualPipeline,
    pipelineIndex: number,
    hasBase: boolean,
    editable: boolean
  ): void {
    const mouth = cblock.createDiv({ cls: "langscape-c-mouth" });

    flows.forEach((flow, flowIdx) => {
      const rowWrap = mouth.createDiv({
        cls: `langscape-c-inner-row${editable ? "" : " is-readonly-row"}`,
      });
      const flowRow = rowWrap.createDiv({ cls: "langscape-f-row" });

      if (!flow.source) {
        if (editable) {
          this.renderInnerSourcePicker(flowRow, flow, hasBase);
        } else {
          flowRow.createSpan({
            cls: "langscape-v-unselected-empty",
            text: t("lash.visual.chooseSourceProperty"),
          });
        }
      } else {
        this.renderInnerSourceChip(flowRow, flow, pipeline, pipelineIndex, editable);

        flow.stages.forEach((stage, stageIdx) => {
          this.renderArrow(flowRow);
          this.renderInnerStageChip(flowRow, flow, stage, stageIdx, pipelineIndex, editable);
        });

        if (flow.destinations.length > 0) {
          if (editable) {
            const innerActionOpts = getInnerTransformStepOptions(flow);
            if (innerActionOpts.length > 0) {
              if (flow.stages.length === 0) this.renderArrow(flowRow);
              const addStageBtn = flowRow.createEl("button", {
                cls: `langscape-f-add-more-btn langscape-f-add-action-btn${this.addingInnerStageFor === flow.id ? " is-active" : ""}`,
                attr: {
                  type: "button",
                  "data-add-inner-stage": "true",
                  "aria-label": t("lash.visual.addAction"),
                  title: t("lash.visual.addAction"),
                },
              });
              setIcon(addStageBtn, "plus");
              addStageBtn.addEventListener("click", () => {
                const next = this.addingInnerStageFor === flow.id ? null : flow.id;
                this.clearSubPickers();
                this.addingInnerStageFor = next;
                this.render();
              });
            }
          }

          this.renderArrow(flowRow);
          const destCluster = flowRow.createDiv({ cls: "langscape-f-cluster" });
          flow.destinations.forEach((dest, destIdx) => {
            if (destIdx > 0) {
              destCluster.createSpan({ cls: "langscape-f-cluster-sep", text: "+" });
            }
            this.renderInnerDestinationChip(
              destCluster,
              flow,
              dest,
              destIdx,
              pipeline,
              pipelineIndex,
              editable
            );
          });
          if (editable) {
            const moreInner = getInnerSaveDestinationOptions(flow);
            if (moreInner.length > 0) {
              const addBtn = destCluster.createEl("button", {
                cls: `langscape-f-add-more-btn langscape-f-add-dest-btn${this.addingInnerDestFor === flow.id ? " is-active" : ""}`,
                attr: {
                  type: "button",
                  "data-add-inner-dest": "true",
                  "aria-label": t("lash.visual.addSave"),
                  title: t("lash.visual.addSave"),
                },
              });
              setIcon(addBtn, "plus");
              addBtn.addEventListener("click", () => {
                const next = this.addingInnerDestFor === flow.id ? null : flow.id;
                this.clearSubPickers();
                this.addingInnerDestFor = next;
                this.render();
              });
            }
            if (this.addingInnerStageFor === flow.id) {
              const group = flowRow.createDiv({ cls: "langscape-f-next-group" });
              for (const opt of getInnerTransformStepOptions(flow)) {
                const btn = group.createEl("button", {
                  cls: "langscape-f-option-btn langscape-f-opt-action",
                  attr: { type: "button", "data-inner-next": opt.id },
                });
                setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
                btn.createSpan({ text: t(opt.labelKey) });
                btn.addEventListener("click", () => {
                  this.addingInnerStageFor = null;
                  this.applyInnerNextStep(flow, opt.id);
                });
              }
            }
            if (this.addingInnerDestFor === flow.id && moreInner.length > 0) {
              const group = flowRow.createDiv({ cls: "langscape-f-next-group" });
              for (const opt of moreInner) {
                const btn = group.createEl("button", {
                  cls: "langscape-f-option-btn langscape-f-opt-dest",
                  attr: { type: "button", "data-inner-next": opt.id },
                });
                setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
                btn.createSpan({ text: t(opt.labelKey) });
                btn.addEventListener("click", () => {
                  this.addingInnerDestFor = null;
                  this.applyInnerNextStep(flow, opt.id);
                });
              }
            }
          }
        } else if (editable) {
          this.renderArrow(flowRow);
          this.renderInnerNextChoices(flowRow, flow);
        }
      }

      if (editable) {
        const rmWrap = rowWrap.createDiv({ cls: "langscape-c-inner-remove" });
        this.makeIconBtn(rmWrap, "x", t("lash.visual.remove"), flows.length <= 1, () => {
          flows.splice(flowIdx, 1);
          this.commitStructuralChange();
        });
      }
    });

    if (editable) {
      const addBtn = mouth.createEl("button", {
        cls: "langscape-v-inline-add-btn",
        attr: { type: "button" },
      });
      setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
      addBtn.createSpan({ text: t("lash.visual.addProperty") });
      addBtn.addEventListener("click", () => {
        flows.push(createEmptyPropertyFlow());
        this.commitStructuralChange();
      });
    }
  }

  private renderInnerSourcePicker(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    hasBase: boolean
  ): void {
    const group = parent.createDiv({ cls: "langscape-f-inline-picker" });
    const choices: Array<{ id: string; icon: string; label: string; onClick: () => void }> = [];
    if (hasBase) {
      choices.push({
        id: "base-property",
        icon: "tag",
        label: t("lash.visual.source.property"),
        onClick: () => {
          flow.source = { kind: "base-property", property: "" };
          this.commitStructuralChange();
        },
      });
    }
    choices.push(
      {
        id: "text",
        icon: "type",
        label: t("lash.visual.source.text"),
        onClick: () => {
          flow.source = { kind: "text", value: "" };
          this.commitStructuralChange();
        },
      },
      {
        id: "arg",
        icon: "variable",
        label: t("lash.visual.source.arg"),
        onClick: () => {
          flow.source = { kind: "arg", index: 1 };
          this.commitStructuralChange();
        },
      }
    );

    for (const c of choices) {
      const btn = group.createEl("button", {
        cls: "langscape-f-option-btn langscape-f-opt-input",
        attr: { type: "button", "data-inner-source": c.id },
      });
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), c.icon);
      btn.createSpan({ text: c.label });
      btn.addEventListener("click", c.onClick);
    }
  }

  private renderInnerSourceChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    editable: boolean
  ): void {
    const source = flow.source!;
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });

    switch (source.kind) {
      case "base-property":
        this.makePropertyPill(
          chip,
          source.property,
          t("lash.visual.chooseSourceProperty"),
          pipeline,
          pipelineIndex,
          editable,
          (chosen) => {
            source.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "text":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "type");
        this.makeTextField(chip, source.value, '"value"', editable, false, (val) => {
          source.value = val;
          this.commitInlineChange();
        });
        break;
      case "arg":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "variable");
        this.renderArgPicker(chip, source.index, editable, (idx) => {
          source.index = idx;
          this.commitStructuralChange();
        });
        break;
      case "file-property":
        this.makeNotePill(chip, source.target, false, editable, (chosen) => {
          source.target = chosen;
          this.commitStructuralChange();
        });
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        this.makePropertyPill(
          chip,
          source.property,
          t("lash.visual.chooseSourceProperty"),
          pipeline,
          pipelineIndex,
          editable,
          (chosen) => {
            source.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lash-call":
        this.makeLashPill(chip, source.script, editable, (chosen) => {
          source.script = chosen;
          this.commitStructuralChange();
        });
        break;
      case "raw":
        this.makeTextField(chip, source.code, "expression", editable, true, (val) => {
          source.code = val;
          this.commitInlineChange();
        });
        break;
    }

    if (editable) {
      this.addChipRemove(chip, () => {
        flow.source = null;
        flow.stages = [];
        flow.destinations = [];
        this.commitStructuralChange();
      });
    }
  }

  private renderInnerStageChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    stage: VisualMiniStage,
    stageIdx: number,
    pipelineIndex: number,
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });

    switch (stage.kind) {
      case "lsc":
        this.makeLscPill(chip, stage.file, editable, (chosen) => {
          stage.file = chosen;
          this.commitStructuralChange();
        });
        break;
      case "lexer":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "book-open");
        this.makeFolderPill(chip, stage.folder, false, editable, (chosen) => {
          stage.folder = chosen;
          this.commitStructuralChange();
        });
        this.makePropertyPillForFolder(
          chip,
          stage.keyProperty,
          "gloss",
          stage.folder,
          pipelineIndex,
          editable,
          (chosen) => {
            stage.keyProperty = chosen;
            this.commitStructuralChange();
          }
        );
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: "→" });
        this.makePropertyPillForFolder(
          chip,
          stage.valueProperty,
          "word",
          stage.folder,
          pipelineIndex,
          editable,
          (chosen) => {
            stage.valueProperty = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lash":
        this.makeLashPill(chip, stage.script, editable, (chosen) => {
          stage.script = chosen;
          this.commitStructuralChange();
        });
        break;
      case "print":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "printer");
        chip.createSpan({ text: t("lash.visual.step.print") });
        break;
      case "raw":
        this.makeTextField(chip, stage.code, "stage", editable, true, (val) => {
          stage.code = val;
          this.commitInlineChange();
        });
        break;
    }

    if (editable) {
      this.addChipRemove(chip, () => {
        flow.stages.splice(stageIdx, 1);
        if (flow.stages.length === 0) {
          flow.destinations = flow.destinations.filter((d) => d.kind !== "same");
        }
        this.commitStructuralChange();
      });
    }
  }

  private renderInnerNextChoices(parent: HTMLElement, flow: VisualPropertyFlow): void {
    const options = getNextPropertyStepOptions(flow);
    if (!options.length) return;
    const group = parent.createDiv({ cls: "langscape-f-next-group" });
    let addedSep = false;
    for (const opt of options) {
      if (opt.category === "save" && !addedSep) {
        group.createSpan({ cls: "langscape-f-next-sep", attr: { "aria-hidden": "true" } });
        addedSep = true;
      }
      const btn = group.createEl("button", {
        cls: `langscape-f-option-btn ${opt.category === "save" ? "langscape-f-opt-dest" : "langscape-f-opt-action"}`,
        attr: { type: "button", "data-inner-next": opt.id },
      });
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
      btn.createSpan({ text: t(opt.labelKey) });
      btn.addEventListener("click", () => this.applyInnerNextStep(flow, opt.id));
    }
  }

  private applyInnerNextStep(flow: VisualPropertyFlow, action: NextPropertyActionId): void {
    switch (action) {
      case "lsc":
        flow.stages.push({
          id: nextVisualId("ms"),
          kind: "lsc",
          file: this.vaultData?.lscFiles.length === 1 ? this.vaultData.lscFiles[0] : "",
        });
        break;
      case "lexer":
        flow.stages.push({
          id: nextVisualId("ms"),
          kind: "lexer",
          folder: this.vaultData?.folders[0] ?? "",
          keyProperty: "gloss",
          valueProperty: "word",
        });
        break;
      case "lash":
        flow.stages.push({
          id: nextVisualId("ms"),
          kind: "lash",
          script: this.vaultData?.lashFiles?.length === 1 ? this.vaultData.lashFiles[0] : "",
        });
        break;
      case "dest-property":
        flow.destinations.push({ kind: "property", property: "" });
        break;
      case "dest-same":
        flow.destinations.push({ kind: "same" });
        break;
    }
    this.commitStructuralChange();
  }

  private renderInnerDestinationChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    dest: VisualPropertyDestination,
    destIdx: number,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-dest" });
    if (dest.kind === "same") {
      setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "refresh-cw");
      chip.createSpan({ text: t("lash.visual.dest.sameProperty") });
    } else {
      this.makePropertyPill(
        chip,
        dest.property,
        t("lash.visual.chooseTargetProperty"),
        pipeline,
        pipelineIndex,
        editable,
        (chosen) => {
          dest.property = chosen;
          this.commitStructuralChange();
        }
      );
    }
    if (editable) {
      this.addChipRemove(chip, () => {
        flow.destinations.splice(destIdx, 1);
        this.commitStructuralChange();
      });
    }
  }

  // --------------------------------------------------------------------------
  // Outer Source Picker & Outer Chips (Blue Input -> Purple Action -> Green Dest)
  // --------------------------------------------------------------------------

  private renderSourcePicker(parent: HTMLElement, pipeline: VisualPipeline, appending: boolean): void {
    const box = parent.createDiv({ cls: "langscape-v-picker-box langscape-v-source-picker" });
    box.createDiv({
      cls: "langscape-v-picker-prompt",
      text: appending ? t("lash.visual.addInputPrompt") : t("lash.visual.startPrompt"),
    });
    const grid = box.createDiv({ cls: "langscape-v-choice-grid" });

    const pushSource = (src: VisualSource) => {
      pipeline.sources.push(src);
      this.addingSourceFor = null;
      this.commitStructuralChange();
    };

    const choices: Array<{ id: string; icon: string; label: string; onClick: () => void }> = [
      {
        id: "folder-notes",
        icon: "folder",
        label: t("lash.visual.source.folder"),
        onClick: () => pushSource({ kind: "folder-notes", folder: "", binding: "*" }),
      },
      {
        id: "file",
        icon: "file-text",
        label: t("lash.visual.source.file"),
        onClick: () => pushSource({ kind: "file", path: "" }),
      },
      {
        id: "property",
        icon: "tag",
        label: t("lash.visual.source.property"),
        onClick: () =>
          pushSource({
            kind: "property",
            targetKind: "folder",
            target: "",
            binding: "*",
            property: "",
          }),
      },
      {
        id: "arg",
        icon: "variable",
        label: t("lash.visual.source.arg"),
        onClick: () => pushSource({ kind: "arg", index: nextArgumentIndex(pipeline.sources) }),
      },
    ];

    for (const choice of choices) {
      const btn = grid.createEl("button", {
        cls: "langscape-f-option-btn langscape-f-opt-input",
        attr: { type: "button", "data-source-kind": choice.id },
      });
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), choice.icon);
      btn.createSpan({ text: choice.label });
      btn.addEventListener("click", choice.onClick);
    }

    // On a fresh blank block, allow starting directly with a zero-argument Script (.lash) action!
    if (!appending) {
      grid.createSpan({ cls: "langscape-f-next-sep", attr: { "aria-hidden": "true" } });
      const scriptBtn = grid.createEl("button", {
        cls: "langscape-f-option-btn langscape-f-opt-action",
        attr: { type: "button", "data-start-action": "lash" },
      });
      setIcon(
        scriptBtn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }),
        "terminal"
      );
      scriptBtn.createSpan({ text: t("lash.visual.step.lash") });
      scriptBtn.addEventListener("click", () => {
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lash",
          script: this.vaultData?.lashFiles?.length === 1 ? this.vaultData.lashFiles[0] : "",
          args: [],
        });
        this.addingSourceFor = null;
        this.commitStructuralChange();
      });
    }
  }

  private renderSourceChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    source: VisualSource,
    srcIdx: number,
    pipelineIndex: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });

    switch (source.kind) {
      case "folder-notes":
        this.makeFolderPill(chip, source.folder, false, editable, (chosen) => {
          source.folder = chosen;
          this.commitStructuralChange();
        });
        break;
      case "file":
        this.makeNotePill(chip, source.path, false, editable, (chosen) => {
          source.path = chosen;
          this.commitStructuralChange();
        });
        break;
      case "property":
        this.renderTargetSelector(
          chip,
          source.targetKind,
          source.target,
          source.binding,
          priorBindings,
          false,
          editable,
          (next) => {
            source.targetKind = next.targetKind;
            source.target = next.target;
            source.binding = next.binding;
            this.commitStructuralChange();
          }
        );
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        this.makePropertyPill(
          chip,
          source.property,
          t("lash.visual.chooseProperty"),
          pipeline,
          pipelineIndex,
          editable,
          (chosen) => {
            source.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "binding":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "link");
        chip.createSpan({ cls: "langscape-v-static-chip", text: source.name });
        break;
      case "new-note":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "file-plus");
        chip.createSpan({ text: t("lash.visual.source.newNote") });
        break;
      case "text":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "type");
        this.makeTextField(chip, source.value, '"hello"', editable, false, (val) => {
          source.value = val;
          this.commitInlineChange();
        });
        break;
      case "arg":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "variable");
        this.renderArgPicker(chip, source.index, editable, (idx) => {
          source.index = idx;
          this.commitStructuralChange();
        });
        break;
      case "lash-call":
        this.makeLashPill(chip, source.script, editable, (chosen) => {
          source.script = chosen;
          this.commitStructuralChange();
        });
        if (source.args.length) this.renderInlineCallArgs(chip, source.args, editable);
        break;
      case "raw":
        this.makeTextField(chip, source.code, "input", editable, true, (val) => {
          source.code = val;
          this.commitInlineChange();
        });
        break;
    }

    if (editable) {
      this.addChipRemove(chip, () => {
        if (pipeline.sources.length > 1) {
          pipeline.sources.splice(srcIdx, 1);
        } else {
          pipeline.sources = [];
          pipeline.steps = [];
          pipeline.destinations = [];
        }
        this.commitStructuralChange();
      });
    }
  }

  private renderOuterStepChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    step: VisualStep,
    stepIdx: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });

    switch (step.kind) {
      case "select-property":
        this.makePropertyPill(
          chip,
          step.property,
          t("lash.visual.chooseProperty"),
          pipeline,
          pipelineIndex,
          editable,
          (chosen) => {
            step.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lsc":
        this.makeLscPill(chip, step.file, editable, (chosen) => {
          step.file = chosen;
          this.commitStructuralChange();
        });
        break;
      case "lexer":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "book-open");
        this.makeFolderPill(chip, step.folder, false, editable, (chosen) => {
          step.folder = chosen;
          this.commitStructuralChange();
        });
        this.makePropertyPillForFolder(
          chip,
          step.keyProperty,
          "gloss",
          step.folder,
          pipelineIndex,
          editable,
          (chosen) => {
            step.keyProperty = chosen;
            this.commitStructuralChange();
          }
        );
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: "→" });
        this.makePropertyPillForFolder(
          chip,
          step.valueProperty,
          "word",
          step.folder,
          pipelineIndex,
          editable,
          (chosen) => {
            step.valueProperty = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lash":
        this.makeLashPill(chip, step.script, editable, (chosen) => {
          step.script = chosen;
          this.commitStructuralChange();
        });
        if (step.args.length) this.renderInlineCallArgs(chip, step.args, editable);
        break;
      case "merge-note":
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: "+" });
        if (step.targetKind === "raw") {
          this.makeTextField(chip, step.target, "Other/note.md", editable, true, (val) => {
            step.target = val;
            this.commitInlineChange();
          });
        } else {
          this.renderTargetSelector(
            chip,
            step.targetKind,
            step.target,
            step.binding,
            priorBindings,
            false,
            editable,
            (next) => {
              step.targetKind = next.targetKind;
              step.target = next.target;
              step.binding = next.binding;
              this.commitStructuralChange();
            }
          );
        }
        break;
      case "print":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "printer");
        chip.createSpan({ text: t("lash.visual.step.print") });
        break;
      case "raw-stage":
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: step.op });
        this.makeTextField(chip, step.code, "stage", editable, true, (val) => {
          step.code = val;
          this.commitInlineChange();
        });
        break;
    }

    if (editable) {
      this.addChipRemove(chip, () => {
        pipeline.steps.splice(stepIdx, 1);
        if (pipeline.sources.length === 0 && pipeline.steps.length === 0) {
          pipeline.destinations = [];
        }
        this.commitStructuralChange();
      });
    }
  }

  private renderOuterNextChoices(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    priorBindings: readonly string[]
  ): void {
    const options = getNextStepOptions(pipeline, priorBindings);
    if (!options.length) return;
    const group = parent.createDiv({ cls: "langscape-f-next-group langscape-v-next-picker" });
    let addedSep = false;
    for (const opt of options) {
      if (opt.category === "save" && !addedSep) {
        group.createSpan({ cls: "langscape-f-next-sep", attr: { "aria-hidden": "true" } });
        addedSep = true;
      }
      const btn = group.createEl("button", {
        cls: `langscape-f-option-btn ${opt.category === "save" ? "langscape-f-opt-dest" : "langscape-f-opt-action"}`,
        attr: { type: "button", "data-next-action": opt.id },
      });
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), opt.icon);
      btn.createSpan({ text: t(opt.labelKey) });
      btn.addEventListener("click", () => this.applyOuterNextStep(pipeline, opt.id, priorBindings));
    }
  }

  private applyOuterNextStep(
    pipeline: VisualPipeline,
    action: NextStepActionId,
    priorBindings: readonly string[]
  ): void {
    const bindings = getAvailableBindingsForPipeline(pipeline, priorBindings);
    const defaultBinding = bindings[0] ?? "*";

    switch (action) {
      case "select-property":
        pipeline.steps.push({ id: nextVisualId("s"), kind: "select-property", property: "" });
        break;
      case "update-properties":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "update-properties",
          mode: "pipe",
          flows: [createEmptyPropertyFlow()],
        });
        break;
      case "merge-note":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "merge-note",
          targetKind: "file",
          target: "",
          binding: "*",
        });
        break;
      case "lsc":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lsc",
          file: this.vaultData?.lscFiles.length === 1 ? this.vaultData.lscFiles[0] : "",
        });
        break;
      case "lexer":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lexer",
          folder: this.vaultData?.folders[0] ?? "",
          keyProperty: "gloss",
          valueProperty: "word",
        });
        break;
      case "lash":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lash",
          script: this.vaultData?.lashFiles?.length === 1 ? this.vaultData.lashFiles[0] : "",
          args: [],
        });
        break;
      case "print":
      case "dest-print":
        pipeline.destinations.push({ kind: "print" });
        break;
      case "dest-in-place":
        pipeline.destinations.push({ kind: "in-place" });
        break;
      case "dest-folder":
        pipeline.destinations.push({
          kind: "folder-notes",
          folder: "",
          binding: defaultBinding,
        });
        break;
      case "dest-file":
        pipeline.destinations.push({ kind: "file", path: "" });
        break;
      case "dest-property":
        pipeline.destinations.push({
          kind: "property",
          targetKind: bindings.length ? "folder" : "file",
          target: "",
          binding: defaultBinding,
          property: "",
        });
        break;
    }
    this.commitStructuralChange();
  }

  private renderDestinationChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    dest: VisualDestination,
    destIdx: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-dest" });

    switch (dest.kind) {
      case "in-place":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "refresh-cw");
        chip.createSpan({ text: t("lash.visual.updateInPlaceLabel") });
        break;
      case "print":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "printer");
        chip.createSpan({ text: t("lash.visual.dest.print") });
        break;
      case "folder-notes":
        this.makeFolderPill(chip, dest.folder, true, editable, (chosen) => {
          dest.folder = chosen;
          this.commitStructuralChange();
        });
        break;
      case "file":
        this.makeNotePill(chip, dest.path, true, editable, (chosen) => {
          dest.path = chosen;
          this.commitStructuralChange();
        });
        break;
      case "property":
        this.renderTargetSelector(
          chip,
          dest.targetKind,
          dest.target,
          dest.binding,
          priorBindings,
          true,
          editable,
          (next) => {
            dest.targetKind = next.targetKind;
            dest.target = next.target;
            dest.binding = next.binding;
            this.commitStructuralChange();
          }
        );
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        this.makePropertyPill(
          chip,
          dest.property,
          t("lash.visual.chooseTargetProperty"),
          pipeline,
          pipelineIndex,
          editable,
          (chosen) => {
            dest.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "raw":
        this.makeTextField(chip, dest.code, "Out/note.md", editable, true, (val) => {
          dest.code = val;
          this.commitInlineChange();
        });
        break;
    }

    if (editable) {
      this.addChipRemove(chip, () => {
        pipeline.destinations.splice(destIdx, 1);
        this.commitStructuralChange();
      });
    }
  }

  private renderInlineCallArgs(
    parent: HTMLElement,
    args: VisualMiniExpr[],
    editable: boolean
  ): void {
    if (args.length) {
      parent.createSpan({ cls: "langscape-f-paren", text: "(" });
      args.forEach((arg, idx) => {
        if (idx > 0) parent.createSpan({ cls: "langscape-f-paren", text: "," });
        if (arg.source.kind === "text") {
          const src = arg.source;
          this.makeTextField(parent, src.value, "arg", editable, false, (val) => {
            src.value = val;
            this.commitInlineChange();
          });
        } else if (arg.source.kind === "arg") {
          const src = arg.source;
          this.renderArgPicker(parent, src.index, editable, (i) => {
            src.index = i;
            this.commitStructuralChange();
          });
        } else if (arg.source.kind === "raw") {
          const src = arg.source;
          this.makeTextField(parent, src.code, "arg", editable, true, (val) => {
            src.code = val;
            this.commitInlineChange();
          });
        } else {
          parent.createSpan({ cls: "langscape-v-static-chip", text: "…" });
        }
        if (editable) {
          const rmArg = parent.createEl("button", {
            cls: "langscape-v-chip-remove",
            attr: { type: "button", "aria-label": t("lash.visual.remove") },
          });
          setIcon(rmArg, "x");
          rmArg.addEventListener("click", () => {
            args.splice(idx, 1);
            this.commitStructuralChange();
          });
        }
      });
      parent.createSpan({ cls: "langscape-f-paren", text: ")" });
    }
  }

  // --------------------------------------------------------------------------
  // Shared Compact Controls (Interactive when selected, clean static when unselected)
  // --------------------------------------------------------------------------

  private renderArrow(parent: HTMLElement): void {
    const span = parent.createSpan({ cls: "langscape-f-arrow", attr: { "aria-hidden": "true" } });
    setIcon(span, "arrow-right");
  }

  private addChipRemove(chip: HTMLElement, onRemove: () => void): void {
    const btn = chip.createEl("button", {
      cls: "langscape-v-chip-remove",
      attr: { type: "button", "aria-label": t("lash.visual.remove"), title: t("lash.visual.remove") },
    });
    btn.disabled = this.readOnly;
    setIcon(btn, "x");
    btn.addEventListener("click", onRemove);
  }

  private renderTargetSelector(
    parent: HTMLElement,
    targetKind: "folder" | "file" | "binding",
    target: string,
    binding: string,
    priorBindings: readonly string[],
    allowCustomDest: boolean,
    editable: boolean,
    onUpdate: (next: { targetKind: "folder" | "file" | "binding"; target: string; binding: string }) => void
  ): void {
    if (targetKind === "binding") {
      parent.createSpan({ cls: "langscape-v-static-chip", text: target });
      return;
    }
    if (editable) {
      const kindSelect = parent.createEl("select", { cls: "langscape-v-select langscape-f-kind-select" });
      const folderOpt = kindSelect.createEl("option", {
        text: t("lash.visual.source.folder"),
        attr: { value: "folder" },
      });
      const fileOpt = kindSelect.createEl("option", {
        text: t("lash.visual.source.file"),
        attr: { value: "file" },
      });
      if (targetKind === "folder") folderOpt.selected = true;
      else fileOpt.selected = true;

      kindSelect.addEventListener("change", () => {
        const nextKind = kindSelect.value as "folder" | "file";
        onUpdate({ targetKind: nextKind, target: "", binding: priorBindings[0] ?? "*" });
      });
    }

    if (targetKind === "folder") {
      this.makeFolderPill(parent, target, allowCustomDest, editable, (chosen) => {
        onUpdate({ targetKind: "folder", target: chosen, binding });
      });
    } else {
      this.makeNotePill(parent, target, allowCustomDest, editable, (chosen) => {
        onUpdate({ targetKind: "file", target: chosen, binding });
      });
    }
  }

  private renderArgPicker(
    parent: HTMLElement,
    currentIndex: number,
    editable: boolean,
    onChange: (index: number) => void
  ): void {
    if (!editable) {
      parent.createSpan({ cls: "langscape-v-static-chip", text: `$${currentIndex}` });
      return;
    }
    const argCount = Math.max(currentIndex, this.vaultData?.args?.length ?? 0, 3);
    const select = parent.createEl("select", { cls: "langscape-v-select" });
    for (let i = 1; i <= argCount; i++) {
      const preview = this.vaultData?.args?.[i - 1];
      const label = preview !== undefined ? `$${i} (${preview.slice(0, 18)})` : `$${i}`;
      const opt = select.createEl("option", { text: label, attr: { value: String(i) } });
      if (i === currentIndex) opt.selected = true;
    }
    select.addEventListener("change", () => onChange(Number(select.value) || 1));
  }

  private makeStaticPill(
    parent: HTMLElement,
    cls: string,
    icon: string,
    text: string,
    isEmpty: boolean
  ): HTMLElement {
    const span = parent.createSpan({
      cls: `langscape-v-pill langscape-v-pill-static ${cls}${isEmpty ? " is-empty" : ""}`,
    });
    setIcon(span.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), icon);
    span.createSpan({ cls: "langscape-v-pill-text", text });
    return span;
  }

  private makeFolderPill(
    parent: HTMLElement,
    current: string,
    allowCustom: boolean,
    editable: boolean,
    onPick: (folder: string) => void
  ): HTMLElement {
    const isRoot = current === "/";
    const isEmpty = !current.trim();
    const label = isEmpty ? t("lash.visual.chooseFolder") : isRoot ? t("lash.visual.vaultRoot") : current;
    if (!editable) {
      return this.makeStaticPill(parent, "langscape-v-pill-folder", "folder", label, isEmpty);
    }
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-folder${isEmpty ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "folder");
    btn.createSpan({ cls: "langscape-v-pill-text", text: label });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options: PathOption[] = [
        { path: "/", kind: "folder", icon: "folder", detail: t("lash.visual.vaultRoot") },
        ...data.folders.map((folder): PathOption => ({ path: folder, kind: "folder", icon: "folder" })),
      ];
      const chosen = await pickPath(
        {
          title: t("lash.visual.chooseFolder"),
          placeholder: t("lash.visual.chooseFolder"),
          options,
          allowCustom,
          initialValue: isEmpty || isRoot ? "" : current,
        },
        btn
      );
      if (chosen !== null) {
        const trimmed = chosen.trim();
        onPick(trimmed === "/" ? "/" : trimmed.replace(/^\/+|\/+$/g, ""));
      }
    });
    return btn;
  }

  private makeNotePill(
    parent: HTMLElement,
    current: string,
    allowCustom: boolean,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    const label = current || (allowCustom ? t("lash.visual.chooseFile") : t("lash.visual.chooseNote"));
    if (!editable) {
      return this.makeStaticPill(parent, "", "file-text", label, !current);
    }
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "file-text");
    btn.createSpan({ cls: "langscape-v-pill-text", text: label });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options: PathOption[] = data.mdFiles.map((file) => ({
        path: file,
        kind: "file",
        icon: "file-text",
      }));
      const chosen = await pickPath(
        {
          title: t("lash.visual.chooseNote"),
          placeholder: t("lash.visual.chooseNote"),
          options,
          allowCustom: true,
          initialValue: current,
        },
        btn
      );
      if (chosen !== null) {
        const cleaned = chosen.trim();
        onPick(allowCustom && cleaned && !/\.md$/i.test(cleaned) ? `${cleaned}.md` : cleaned);
      }
    });
    return btn;
  }

  private makeLscPill(
    parent: HTMLElement,
    current: string,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    const label = current || t("lash.visual.chooseLsc");
    if (!editable) {
      return this.makeStaticPill(parent, "langscape-v-pill-stage", "file-code", label, !current);
    }
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-stage${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "file-code");
    btn.createSpan({ cls: "langscape-v-pill-text", text: label });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options: PathOption[] = data.lscFiles.map((file) => ({
        path: file,
        kind: "file",
        icon: "file-code",
      }));
      const chosen = await pickPath(
        {
          title: t("lash.visual.chooseLsc"),
          placeholder: t("lash.visual.chooseLsc"),
          options,
          allowCustom: true,
          initialValue: current,
        },
        btn
      );
      if (chosen !== null) onPick(chosen.trim());
    });
    return btn;
  }

  private makeLashPill(
    parent: HTMLElement,
    current: string,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    const label = current || t("lash.visual.chooseLash");
    if (!editable) {
      return this.makeStaticPill(parent, "langscape-v-pill-stage", "terminal", label, !current);
    }
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-stage${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "terminal");
    btn.createSpan({ cls: "langscape-v-pill-text", text: label });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options: PathOption[] = (data.lashFiles ?? []).map((file) => ({
        path: file,
        kind: "file",
        icon: "terminal",
      }));
      const chosen = await pickPath(
        {
          title: t("lash.visual.chooseLash"),
          placeholder: t("lash.visual.chooseLash"),
          options,
          allowCustom: true,
          initialValue: current,
        },
        btn
      );
      if (chosen !== null) onPick(chosen.trim());
    });
    return btn;
  }

  private collectPropertyOptions(
    data: LashCompletionData,
    hints: ReadonlyArray<{ folder?: string; file?: string }>,
    pipelineIndex: number
  ): PathOption[] {
    const localProps = new Set<string>();
    for (const hint of hints) {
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
    }
    const virtualProps = getVirtualPropertiesBefore(this.script, pipelineIndex);
    const seen = new Set<string>();
    const options: PathOption[] = [];
    const push = (prop: string, detail?: string) => {
      if (!prop || seen.has(prop)) return;
      seen.add(prop);
      options.push({ path: prop, kind: "file", icon: "tag", detail });
    };
    for (const p of [...localProps].sort((a, b) => a.localeCompare(b))) push(p, "note");
    for (const p of virtualProps) push(p, "earlier step");
    for (const p of data.allProperties) push(p, "vault");
    return options;
  }

  private makePropertyPill(
    parent: HTMLElement,
    current: string,
    placeholder: string,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    editable: boolean,
    onPick: (prop: string) => void
  ): HTMLElement {
    const hints: Array<{ folder?: string; file?: string }> = [];
    for (const src of pipeline.sources) {
      if (src.kind === "folder-notes") hints.push({ folder: src.folder });
      else if (src.kind === "file") hints.push({ file: src.path });
      else if (src.kind === "property" && src.targetKind === "folder") hints.push({ folder: src.target });
      else if (src.kind === "property" && src.targetKind === "file") hints.push({ file: src.target });
    }
    return this.makePropertyPillFromHints(parent, current, placeholder, hints, pipelineIndex, editable, onPick);
  }

  private makePropertyPillForFolder(
    parent: HTMLElement,
    current: string,
    placeholder: string,
    folder: string,
    pipelineIndex: number,
    editable: boolean,
    onPick: (prop: string) => void
  ): HTMLElement {
    return this.makePropertyPillFromHints(
      parent,
      current,
      placeholder,
      [{ folder }],
      pipelineIndex,
      editable,
      onPick
    );
  }

  private makePropertyPillFromHints(
    parent: HTMLElement,
    current: string,
    placeholder: string,
    hints: ReadonlyArray<{ folder?: string; file?: string }>,
    pipelineIndex: number,
    editable: boolean,
    onPick: (prop: string) => void
  ): HTMLElement {
    const label = current || placeholder;
    if (!editable) {
      return this.makeStaticPill(parent, "langscape-v-pill-prop", "tag", label, !current);
    }
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-prop${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "tag");
    btn.createSpan({ cls: "langscape-v-pill-text", text: label });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options = this.collectPropertyOptions(data, hints, pipelineIndex);
      const chosen = await pickPath(
        {
          title: placeholder,
          placeholder,
          options,
          allowCustom: true,
          initialValue: current,
        },
        btn
      );
      if (chosen !== null) onPick(chosen.trim());
    });
    return btn;
  }

  private makeTextField(
    parent: HTMLElement,
    value: string,
    placeholder: string,
    editable: boolean,
    monospace: boolean,
    onInput: (value: string) => void
  ): HTMLElement {
    if (!editable) {
      return parent.createSpan({
        cls: `langscape-v-static-text${monospace ? " is-mono" : ""}`,
        text: value ? (monospace ? value : JSON.stringify(value)) : placeholder,
      });
    }
    const input = parent.createEl("input", {
      cls: `langscape-v-input${monospace ? " is-mono" : ""}`,
      attr: { type: "text", placeholder, spellcheck: "false" },
    });
    input.value = value;
    input.addEventListener("input", () => onInput(input.value));
    input.addEventListener("blur", () => this.endInlineGroup());
    return input;
  }

  private makeIconBtn(
    parent: HTMLElement,
    icon: string,
    label: string,
    disabled: boolean,
    onClick: () => void
  ): HTMLButtonElement {
    const btn = parent.createEl("button", {
      cls: "langscape-v-icon-btn",
      attr: { type: "button", "aria-label": label, title: label },
    });
    btn.disabled = this.readOnly || disabled;
    setIcon(btn, icon);
    btn.addEventListener("click", onClick);
    return btn;
  }
}
