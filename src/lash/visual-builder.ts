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
  getNextPropertyStepOptions,
  getNextStepOptions,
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
  type VisualPropertyFlow,
  type VisualScript,
  type VisualStep,
} from "./visual-model";

export interface LashVisualBuilderOptions {
  parent: HTMLElement;
  getCompletionData: () => Promise<LashCompletionData> | LashCompletionData;
  onChange: (result: VisualCompileResult, script: VisualScript) => void;
  onSwitchToCode: () => void;
  onPreview?: () => void;
}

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
  if (copy.source?.kind === "new-note") {
    for (const f of copy.source.flows) {
      f.id = nextVisualId("pf");
      for (const st of f.stages) st.id = nextVisualId("ms");
    }
  }
  return copy;
}

export class LashVisualBuilder {
  private readonly root: HTMLElement;
  private script: VisualScript = { pipelines: [createEmptyPipeline()] };
  private parseError: { line?: number; message: string } | null = null;
  private readOnly = false;
  private vaultData: LashCompletionData | null = null;
  private previewElements = new Map<string, HTMLElement>();

  constructor(private readonly options: LashVisualBuilderOptions) {
    this.root = options.parent.createDiv({ cls: "langscape-lash-visual-scroll" });
    this.root.addEventListener("keydown", (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key === "Enter") {
        event.preventDefault();
        this.options.onPreview?.();
      }
    });
    void this.loadVaultData();
  }

  async loadVaultData(): Promise<LashCompletionData> {
    const data = await this.options.getCompletionData();
    this.vaultData = data;
    return data;
  }

  setScript(script: VisualScript): void {
    this.parseError = null;
    this.script = script.pipelines.length ? script : { pipelines: [createEmptyPipeline()] };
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

  addPipeline(): void {
    if (this.readOnly || this.parseError) return;
    this.script.pipelines.push(createEmptyPipeline());
    this.commitStructuralChange();
  }

  refresh(): void {
    void this.loadVaultData().then(() => {
      if (!this.parseError) this.render();
    });
  }

  destroy(): void {
    this.root.remove();
  }

  private commitStructuralChange(): void {
    const compiled = visualToLash(this.script);
    this.render();
    this.options.onChange(compiled, this.script);
  }

  private commitInlineChange(): void {
    const compiled = visualToLash(this.script);
    this.script.pipelines.forEach((pipeline, index) => {
      const el = this.previewElements.get(pipeline.id);
      if (el) this.updatePipelineFooter(el, compiled.pipelineSources[index]);
    });
    this.options.onChange(compiled, this.script);
  }

  private updatePipelineFooter(
    footer: HTMLElement,
    compiled: { code: string; incomplete: string | null } | undefined
  ): void {
    footer.empty();
    if (!compiled) {
      footer.hidden = true;
      return;
    }
    footer.hidden = false;
    if (compiled.incomplete) {
      footer.dataset.state = "incomplete";
      footer.createSpan({ cls: "langscape-v-footer-hint", text: compiled.incomplete });
    } else if (compiled.code) {
      footer.dataset.state = "valid";
      const codeEl = footer.createEl("code", { cls: "langscape-v-code-preview" });
      renderHighlightedLash(codeEl, compiled.code);
    } else {
      footer.hidden = true;
    }
  }

  private render(): void {
    this.root.empty();
    this.previewElements.clear();

    if (this.parseError) {
      this.renderParseError();
      return;
    }

    const compiled = visualToLash(this.script);
    const list = this.root.createDiv({ cls: "langscape-v-pipeline-list" });
    const multi = this.script.pipelines.length > 1;
    const isFreshBlank =
      this.script.pipelines.length === 1 && this.script.pipelines[0].source === null;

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
      addBtn.addEventListener("click", () => this.addPipeline());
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
      btn.addEventListener("click", async () => {
        const data = await this.loadVaultData();
        const folder = data.folders[0] ?? "Protowords";
        const lscFile = data.lscFiles[0] ?? "";
        const property = data.allProperties[0] ?? "proto";
        this.script = tpl.create({ folder, lscFile, property });
        this.commitStructuralChange();
      });
    }
  }

  // --------------------------------------------------------------------------
  // Outer Pipeline Card: Horizontal Left-to-Right Flow + Scratch C-Block Mouth
  // --------------------------------------------------------------------------

  private renderPipelineCard(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    index: number,
    multi: boolean,
    compiled: { code: string; incomplete: string | null } | undefined
  ): void {
    const card = parent.createDiv({ cls: "langscape-v-pipeline" });
    card.dataset.pipelineIndex = String(index);
    const priorBindings = getDeclaredBindingsBefore(this.script, index);

    if (multi || pipeline.source) {
      const header = card.createDiv({ cls: "langscape-v-pipeline-header" });
      if (multi) {
        header.createSpan({
          cls: "langscape-v-pipeline-badge",
          text: t("lash.visual.pipelineLabel", { index: index + 1 }),
        });
      }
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
      if (pipeline.source) {
        this.makeIconBtn(controls, "copy", t("lash.visual.duplicate"), false, () => {
          this.script.pipelines.splice(index + 1, 0, deepClonePipeline(pipeline));
          this.commitStructuralChange();
        });
      }
      this.makeIconBtn(controls, "trash-2", t("lash.visual.remove"), false, () => {
        if (this.script.pipelines.length > 1) {
          this.script.pipelines.splice(index, 1);
        } else {
          this.script.pipelines[0] = createEmptyPipeline();
        }
        this.commitStructuralChange();
      });
    }

    const body = card.createDiv({ cls: "langscape-v-pipeline-body" });

    if (!pipeline.source) {
      this.renderSourcePicker(body, pipeline);
    } else {
      this.renderOuterFlow(body, pipeline, index, priorBindings);
    }

    const footer = card.createDiv({ cls: "langscape-v-pipeline-footer" });
    this.previewElements.set(pipeline.id, footer);
    if (pipeline.source) {
      this.updatePipelineFooter(footer, compiled);
    } else {
      footer.hidden = true;
    }
  }

  /**
   * Renders an outer pipeline left-to-right.
   * Any `update-properties` step (or `new-note` source) opens a Scratch-style C-block
   * whose mouth holds recursive left-to-right property flows, then closes into the
   * continuing horizontal flow (`→ destination` or `→ next steps`).
   */
  private renderOuterFlow(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[]
  ): void {
    const source = pipeline.source!;

    // Special case: `new-note` constructor from Code mode renders as a C-block directly
    if (source.kind === "new-note") {
      const cblock = parent.createDiv({ cls: "langscape-c-block" });
      const topJaw = cblock.createDiv({ cls: "langscape-c-top langscape-f-row" });
      const chip = topJaw.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });
      setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "file-plus");
      chip.createSpan({ text: t("lash.visual.source.newNote") });
      this.addChipRemove(chip, () => {
        pipeline.source = null;
        pipeline.steps = [];
        pipeline.destination = null;
        this.commitStructuralChange();
      });
      this.renderCBlockMouth(cblock, source.flows, pipeline, pipelineIndex, false);
      const bottomJaw = cblock.createDiv({ cls: "langscape-c-bottom langscape-f-row" });
      this.renderStepListAndTail(bottomJaw, pipeline, pipelineIndex, 0, priorBindings);
      return;
    }

    // Check if there is an `update-properties` C-block step in the chain
    const cIndex = pipeline.steps.findIndex((s) => s.kind === "update-properties");
    if (cIndex < 0) {
      // Pure left-to-right horizontal chain!
      const row = parent.createDiv({ cls: "langscape-f-row" });
      this.renderSourceChip(row, pipeline, pipelineIndex, priorBindings);
      this.renderStepListAndTail(row, pipeline, pipelineIndex, 0, priorBindings);
      return;
    }

    // Scratch-style C-block:
    // Top jaw: Source -> (steps before C-block) -> Edit each note
    // Mouth: recursive left-to-right property flows (with solid left spine)
    // Bottom jaw: -> (steps after C-block) -> Destination or Next-step choices
    const cStep = pipeline.steps[cIndex] as Extract<VisualStep, { kind: "update-properties" }>;
    const cblock = parent.createDiv({ cls: "langscape-c-block" });

    const topJaw = cblock.createDiv({ cls: "langscape-c-top langscape-f-row" });
    this.renderSourceChip(topJaw, pipeline, pipelineIndex, priorBindings);
    for (let i = 0; i < cIndex; i++) {
      this.renderArrow(topJaw);
      this.renderOuterStepChip(topJaw, pipeline, pipelineIndex, pipeline.steps[i], i, priorBindings);
    }
    this.renderArrow(topJaw);
    const scopeChip = topJaw.createDiv({ cls: "langscape-f-chip langscape-f-chip-action langscape-c-label" });
    setIcon(
      scopeChip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }),
      "sliders-horizontal"
    );
    scopeChip.createSpan({ text: t("lash.visual.step.updateProperties") });
    this.addChipRemove(scopeChip, () => {
      pipeline.steps.splice(cIndex, 1);
      this.commitStructuralChange();
    });

    this.renderCBlockMouth(cblock, cStep.flows, pipeline, pipelineIndex, true);

    const bottomJaw = cblock.createDiv({ cls: "langscape-c-bottom langscape-f-row" });
    this.renderStepListAndTail(bottomJaw, pipeline, pipelineIndex, cIndex + 1, priorBindings);
  }

  private renderStepListAndTail(
    container: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    fromStepIdx: number,
    priorBindings: readonly string[]
  ): void {
    for (let i = fromStepIdx; i < pipeline.steps.length; i++) {
      const step = pipeline.steps[i];
      if (step.kind === "update-properties") {
        // Rare: a second C-block in the same pipeline (e.g. from Code mode)
        this.renderArrow(container);
        const nested = container.createDiv({ cls: "langscape-c-block langscape-c-nested" });
        const top = nested.createDiv({ cls: "langscape-c-top langscape-f-row" });
        const chip = top.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "sliders-horizontal");
        chip.createSpan({ text: t("lash.visual.step.updateProperties") });
        this.addChipRemove(chip, () => {
          pipeline.steps.splice(i, 1);
          this.commitStructuralChange();
        });
        this.renderCBlockMouth(nested, step.flows, pipeline, pipelineIndex, true);
        continue;
      }
      this.renderArrow(container);
      this.renderOuterStepChip(container, pipeline, pipelineIndex, step, i, priorBindings);
    }

    if (pipeline.destination) {
      this.renderArrow(container);
      this.renderDestinationChip(container, pipeline, pipelineIndex, pipeline.destination, priorBindings);
    } else {
      this.renderArrow(container);
      this.renderOuterNextChoices(container, pipeline, priorBindings);
    }
  }

  // --------------------------------------------------------------------------
  // Recursive C-Block Mouth: Left-to-Right Property Flows (Same Flow Pattern!)
  // --------------------------------------------------------------------------

  private renderCBlockMouth(
    cblock: HTMLElement,
    flows: VisualPropertyFlow[],
    pipeline: VisualPipeline,
    pipelineIndex: number,
    hasBase: boolean
  ): void {
    const mouth = cblock.createDiv({ cls: "langscape-c-mouth" });

    flows.forEach((flow, flowIdx) => {
      const rowWrap = mouth.createDiv({ cls: "langscape-c-inner-row" });
      const flowRow = rowWrap.createDiv({ cls: "langscape-f-row" });

      if (!flow.source) {
        this.renderInnerSourcePicker(flowRow, flow, hasBase);
      } else {
        this.renderInnerSourceChip(flowRow, flow, pipeline, pipelineIndex);

        flow.stages.forEach((stage, stageIdx) => {
          this.renderArrow(flowRow);
          this.renderInnerStageChip(flowRow, flow, stage, stageIdx, pipelineIndex);
        });

        this.renderArrow(flowRow);
        if (flow.destination) {
          this.renderInnerDestinationChip(flowRow, flow, pipeline, pipelineIndex);
        } else {
          this.renderInnerNextChoices(flowRow, flow);
        }
      }

      const rmWrap = rowWrap.createDiv({ cls: "langscape-c-inner-remove" });
      this.makeIconBtn(rmWrap, "x", t("lash.visual.remove"), flows.length <= 1, () => {
        flows.splice(flowIdx, 1);
        this.commitStructuralChange();
      });
    });

    const addBtn = mouth.createEl("button", {
      cls: "langscape-v-inline-add-btn",
      attr: { type: "button" },
    });
    addBtn.disabled = this.readOnly;
    setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
    addBtn.createSpan({ text: t("lash.visual.addProperty") });
    addBtn.addEventListener("click", () => {
      flows.push(createEmptyPropertyFlow());
      this.commitStructuralChange();
    });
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
      btn.disabled = this.readOnly;
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), c.icon);
      btn.createSpan({ text: c.label });
      btn.addEventListener("click", c.onClick);
    }
  }

  private renderInnerSourceChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    pipeline: VisualPipeline,
    pipelineIndex: number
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
          (chosen) => {
            source.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "text":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "type");
        this.makeTextInput(chip, source.value, '"value"', (val) => {
          source.value = val;
          this.commitInlineChange();
        });
        break;
      case "arg":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "variable");
        this.renderArgPicker(chip, source.index, (idx) => {
          source.index = idx;
          this.commitStructuralChange();
        });
        break;
      case "file-property":
        this.makeNotePill(chip, source.target, false, (chosen) => {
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
          (chosen) => {
            source.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lash-call":
        this.makeLashPill(chip, source.script, (chosen) => {
          source.script = chosen;
          this.commitStructuralChange();
        });
        break;
      case "raw":
        this.makeTextInput(chip, source.code, "expression", (val) => {
          source.code = val;
          this.commitInlineChange();
        }, true);
        break;
    }

    this.addChipRemove(chip, () => {
      flow.source = null;
      flow.stages = [];
      flow.destination = null;
      this.commitStructuralChange();
    });
  }

  private renderInnerStageChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    stage: VisualMiniStage,
    stageIdx: number,
    pipelineIndex: number
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
    if (stage.kind === "lsc") {
      this.makeLscPill(chip, stage.file, (chosen) => {
        stage.file = chosen;
        this.commitStructuralChange();
      });
    } else if (stage.kind === "lash") {
      this.makeLashPill(chip, stage.script, (chosen) => {
        stage.script = chosen;
        this.commitStructuralChange();
      });
    } else if (stage.kind === "lexer") {
      this.makeFolderPill(chip, stage.folder, false, (chosen) => {
        stage.folder = chosen;
        this.commitStructuralChange();
      });
      chip.createSpan({ cls: "langscape-v-colon", text: ":" });
      this.makePropertyPillForFolder(
        chip,
        stage.keyProperty,
        t("lash.visual.chooseProperty"),
        stage.folder,
        pipelineIndex,
        (chosen) => {
          stage.keyProperty = chosen;
          this.commitStructuralChange();
        }
      );
      chip.createSpan({ cls: "langscape-f-mini-arrow", text: "→" });
      this.makePropertyPillForFolder(
        chip,
        stage.valueProperty,
        t("lash.visual.chooseProperty"),
        stage.folder,
        pipelineIndex,
        (chosen) => {
          stage.valueProperty = chosen;
          this.commitStructuralChange();
        }
      );
    } else if (stage.kind === "print") {
      setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "eye");
      chip.createSpan({ text: t("lash.visual.step.print") });
    } else {
      this.makeTextInput(chip, stage.code, "stage", (val) => {
        stage.code = val;
        this.commitInlineChange();
      }, true);
    }

    this.addChipRemove(chip, () => {
      flow.stages.splice(stageIdx, 1);
      if (flow.destination?.kind === "same" && flow.stages.length === 0) {
        flow.destination = null;
      }
      this.commitStructuralChange();
    });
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
      btn.disabled = this.readOnly;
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
        flow.destination = { kind: "property", property: "" };
        break;
      case "dest-same":
        flow.destination = { kind: "same" };
        break;
    }
    this.commitStructuralChange();
  }

  private renderInnerDestinationChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    pipeline: VisualPipeline,
    pipelineIndex: number
  ): void {
    const dest = flow.destination!;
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
        (chosen) => {
          dest.property = chosen;
          this.commitStructuralChange();
        }
      );
    }
    this.addChipRemove(chip, () => {
      flow.destination = null;
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Outer Source Picker & Outer Chips (Blue Input -> Purple Action -> Green Dest)
  // --------------------------------------------------------------------------

  private renderSourcePicker(parent: HTMLElement, pipeline: VisualPipeline): void {
    const box = parent.createDiv({ cls: "langscape-v-picker-box langscape-v-source-picker" });
    box.createDiv({ cls: "langscape-v-picker-prompt", text: t("lash.visual.startPrompt") });
    const grid = box.createDiv({ cls: "langscape-v-choice-grid" });

    const choices: Array<{ id: string; icon: string; label: string; onClick: () => void }> = [
      {
        id: "folder-notes",
        icon: "folder",
        label: t("lash.visual.source.folder"),
        onClick: () => {
          pipeline.source = { kind: "folder-notes", folder: "", binding: "*" };
          this.commitStructuralChange();
        },
      },
      {
        id: "file",
        icon: "file-text",
        label: t("lash.visual.source.file"),
        onClick: () => {
          pipeline.source = { kind: "file", path: "" };
          this.commitStructuralChange();
        },
      },
      {
        id: "property",
        icon: "tag",
        label: t("lash.visual.source.property"),
        onClick: () => {
          pipeline.source = {
            kind: "property",
            targetKind: "folder",
            target: "",
            binding: "*",
            property: "",
          };
          this.commitStructuralChange();
        },
      },
      {
        id: "text",
        icon: "type",
        label: t("lash.visual.source.text"),
        onClick: () => {
          pipeline.source = { kind: "text", value: "" };
          this.commitStructuralChange();
        },
      },
      {
        id: "lash-call",
        icon: "terminal",
        label: t("lash.visual.source.lash"),
        onClick: () => {
          pipeline.source = { kind: "lash-call", script: "", args: [] };
          this.commitStructuralChange();
        },
      },
    ];

    for (const choice of choices) {
      const btn = grid.createEl("button", {
        cls: "langscape-f-option-btn langscape-f-opt-input",
        attr: { type: "button", "data-source-kind": choice.id },
      });
      btn.disabled = this.readOnly;
      setIcon(btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), choice.icon);
      btn.createSpan({ text: choice.label });
      btn.addEventListener("click", choice.onClick);
    }
  }

  private renderSourceChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[]
  ): void {
    const source = pipeline.source!;
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });

    switch (source.kind) {
      case "folder-notes":
        this.makeFolderPill(chip, source.folder, false, (chosen) => {
          source.folder = chosen;
          this.commitStructuralChange();
        });
        break;
      case "file":
        this.makeNotePill(chip, source.path, false, (chosen) => {
          source.path = chosen;
          this.commitStructuralChange();
        });
        break;
      case "property":
        // Left-to-right: Folder/Note : Property
        this.renderTargetSelector(
          chip,
          source.targetKind,
          source.target,
          source.binding,
          priorBindings,
          false,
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
      case "text":
      case "arg": {
        const modeSelect = chip.createEl("select", { cls: "langscape-v-select" });
        modeSelect.disabled = this.readOnly;
        const textOpt = modeSelect.createEl("option", {
          text: t("lash.visual.valueFixedText"),
          attr: { value: "text" },
        });
        const argOpt = modeSelect.createEl("option", {
          text: t("lash.visual.valueScriptInput"),
          attr: { value: "arg" },
        });
        if (source.kind === "arg") argOpt.selected = true;
        else textOpt.selected = true;
        modeSelect.addEventListener("change", () => {
          pipeline.source =
            modeSelect.value === "arg"
              ? { kind: "arg", index: 1 }
              : { kind: "text", value: "" };
          this.commitStructuralChange();
        });
        if (source.kind === "text") {
          this.makeTextInput(chip, source.value, '"hello"', (val) => {
            source.value = val;
            this.commitInlineChange();
          });
        } else {
          this.renderArgPicker(chip, source.index, (idx) => {
            source.index = idx;
            this.commitStructuralChange();
          });
        }
        break;
      }
      case "lash-call":
        this.makeLashPill(chip, source.script, (chosen) => {
          source.script = chosen;
          this.commitStructuralChange();
        });
        if (source.script || source.args.length) {
          this.renderInlineCallArgs(chip, source.args);
        }
        break;
      case "raw":
        this.makeTextInput(chip, source.code, "Lash expression", (val) => {
          source.code = val;
          this.commitInlineChange();
        }, true);
        break;
    }

    this.addChipRemove(chip, () => {
      pipeline.source = null;
      pipeline.steps = [];
      pipeline.destination = null;
      this.commitStructuralChange();
    });
  }

  private renderOuterStepChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    step: VisualStep,
    stepIdx: number,
    priorBindings: readonly string[]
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
          (chosen) => {
            step.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lsc":
        this.makeLscPill(chip, step.file, (chosen) => {
          step.file = chosen;
          this.commitStructuralChange();
        });
        break;
      case "lexer":
        this.makeFolderPill(chip, step.folder, false, (chosen) => {
          step.folder = chosen;
          this.commitStructuralChange();
        });
        chip.createSpan({ cls: "langscape-v-colon", text: ":" });
        this.makePropertyPillForFolder(
          chip,
          step.keyProperty,
          t("lash.visual.chooseProperty"),
          step.folder,
          pipelineIndex,
          (chosen) => {
            step.keyProperty = chosen;
            this.commitStructuralChange();
          }
        );
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: "→" });
        this.makePropertyPillForFolder(
          chip,
          step.valueProperty,
          t("lash.visual.chooseProperty"),
          step.folder,
          pipelineIndex,
          (chosen) => {
            step.valueProperty = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "lash":
        this.makeLashPill(chip, step.script, (chosen) => {
          step.script = chosen;
          this.commitStructuralChange();
        });
        if (step.script || step.args.length) {
          this.renderInlineCallArgs(chip, step.args);
        }
        break;
      case "merge-note":
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: "+" });
        if (step.targetKind === "raw") {
          this.makeTextInput(chip, step.target, "Other/note.md", (val) => {
            step.target = val;
            this.commitInlineChange();
          }, true);
        } else {
          this.renderTargetSelector(
            chip,
            step.targetKind,
            step.target,
            step.binding,
            priorBindings,
            false,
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
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "eye");
        chip.createSpan({ text: t("lash.visual.step.print") });
        break;
      case "raw-stage":
        chip.createSpan({ cls: "langscape-f-mini-arrow", text: step.op });
        this.makeTextInput(chip, step.code, "stage", (val) => {
          step.code = val;
          this.commitInlineChange();
        }, true);
        break;
    }

    this.addChipRemove(chip, () => {
      pipeline.steps.splice(stepIdx, 1);
      this.commitStructuralChange();
    });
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
      btn.disabled = this.readOnly;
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
        pipeline.steps.push({ id: nextVisualId("s"), kind: "print" });
        break;
      case "dest-in-place":
        pipeline.destination = { kind: "in-place" };
        break;
      case "dest-folder":
        pipeline.destination = {
          kind: "folder-notes",
          folder: "",
          binding: defaultBinding,
        };
        break;
      case "dest-file":
        pipeline.destination = { kind: "file", path: "" };
        break;
      case "dest-property":
        pipeline.destination = {
          kind: "property",
          targetKind: bindings.length ? "folder" : "file",
          target: "",
          binding: defaultBinding,
          property: "",
        };
        break;
    }
    this.commitStructuralChange();
  }

  private renderDestinationChip(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    dest: VisualDestination,
    priorBindings: readonly string[]
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-dest" });

    switch (dest.kind) {
      case "in-place":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "refresh-cw");
        chip.createSpan({ text: t("lash.visual.updateInPlaceLabel") });
        break;
      case "folder-notes":
        this.makeFolderPill(chip, dest.folder, true, (chosen) => {
          dest.folder = chosen;
          this.commitStructuralChange();
        });
        break;
      case "file":
        this.makeNotePill(chip, dest.path, true, (chosen) => {
          dest.path = chosen;
          this.commitStructuralChange();
        });
        break;
      case "property":
        // Left-to-right: Folder/Note : Property
        this.renderTargetSelector(
          chip,
          dest.targetKind,
          dest.target,
          dest.binding,
          priorBindings,
          true,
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
          (chosen) => {
            dest.property = chosen;
            this.commitStructuralChange();
          }
        );
        break;
      case "raw":
        this.makeTextInput(chip, dest.code, "Out/note.md", (val) => {
          dest.code = val;
          this.commitInlineChange();
        }, true);
        break;
    }

    this.addChipRemove(chip, () => {
      pipeline.destination = null;
      this.commitStructuralChange();
    });
  }

  private renderInlineCallArgs(parent: HTMLElement, args: VisualMiniExpr[]): void {
    if (args.length) {
      parent.createSpan({ cls: "langscape-f-paren", text: "(" });
      args.forEach((arg, idx) => {
        if (idx > 0) parent.createSpan({ cls: "langscape-f-paren", text: "," });
        if (arg.source.kind === "text") {
          const src = arg.source;
          this.makeTextInput(parent, src.value, "arg", (val) => {
            src.value = val;
            this.commitInlineChange();
          });
        } else if (arg.source.kind === "arg") {
          const src = arg.source;
          this.renderArgPicker(parent, src.index, (i) => {
            src.index = i;
            this.commitStructuralChange();
          });
        } else if (arg.source.kind === "raw") {
          const src = arg.source;
          this.makeTextInput(parent, src.code, "arg", (val) => {
            src.code = val;
            this.commitInlineChange();
          }, true);
        } else {
          parent.createSpan({ cls: "langscape-v-static-chip", text: "…" });
        }
        const rmArg = parent.createEl("button", {
          cls: "langscape-v-chip-remove",
          attr: { type: "button", "aria-label": t("lash.visual.remove") },
        });
        rmArg.disabled = this.readOnly;
        setIcon(rmArg, "x");
        rmArg.addEventListener("click", () => {
          args.splice(idx, 1);
          this.commitStructuralChange();
        });
      });
      parent.createSpan({ cls: "langscape-f-paren", text: ")" });
    }
    const addArg = parent.createEl("button", {
      cls: "langscape-f-add-arg-btn",
      attr: { type: "button", title: t("lash.visual.addArgument"), "aria-label": t("lash.visual.addArgument") },
    });
    addArg.disabled = this.readOnly;
    setIcon(addArg, "plus");
    addArg.addEventListener("click", () => {
      args.push({ source: { kind: "text", value: "" }, stages: [] });
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Shared Helpers & Vault Pickers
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
    onUpdate: (next: { targetKind: "folder" | "file" | "binding"; target: string; binding: string }) => void
  ): void {
    if (targetKind === "binding") {
      parent.createSpan({ cls: "langscape-v-static-chip", text: target });
      return;
    }
    const kindSelect = parent.createEl("select", { cls: "langscape-v-select langscape-f-kind-select" });
    kindSelect.disabled = this.readOnly;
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

    if (targetKind === "folder") {
      this.makeFolderPill(parent, target, allowCustomDest, (chosen) => {
        onUpdate({ targetKind: "folder", target: chosen, binding });
      });
    } else {
      this.makeNotePill(parent, target, allowCustomDest, (chosen) => {
        onUpdate({ targetKind: "file", target: chosen, binding });
      });
    }
  }

  private renderArgPicker(
    parent: HTMLElement,
    currentIndex: number,
    onChange: (index: number) => void
  ): void {
    const argCount = Math.max(currentIndex, this.vaultData?.args?.length ?? 0, 3);
    const select = parent.createEl("select", { cls: "langscape-v-select" });
    select.disabled = this.readOnly;
    for (let i = 1; i <= argCount; i++) {
      const preview = this.vaultData?.args?.[i - 1];
      const label = preview !== undefined ? `$${i} (${preview.slice(0, 18)})` : `$${i}`;
      const opt = select.createEl("option", { text: label, attr: { value: String(i) } });
      if (i === currentIndex) opt.selected = true;
    }
    select.addEventListener("change", () => onChange(Number(select.value) || 1));
  }

  private makeFolderPill(
    parent: HTMLElement,
    current: string,
    allowCustom: boolean,
    onPick: (folder: string) => void
  ): HTMLButtonElement {
    const isRoot = current === "/";
    const isEmpty = !current.trim();
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-folder${isEmpty ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    btn.disabled = this.readOnly;
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "folder");
    btn.createSpan({
      cls: "langscape-v-pill-text",
      text: isEmpty ? t("lash.visual.chooseFolder") : isRoot ? t("lash.visual.vaultRoot") : current,
    });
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
    onPick: (path: string) => void
  ): HTMLButtonElement {
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    btn.disabled = this.readOnly;
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "file-text");
    btn.createSpan({
      cls: "langscape-v-pill-text",
      text: current || (allowCustom ? t("lash.visual.chooseFile") : t("lash.visual.chooseNote")),
    });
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
    onPick: (path: string) => void
  ): HTMLButtonElement {
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-stage${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    btn.disabled = this.readOnly;
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "file-code");
    btn.createSpan({ cls: "langscape-v-pill-text", text: current || t("lash.visual.chooseLsc") });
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
    onPick: (path: string) => void
  ): HTMLButtonElement {
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-stage${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    btn.disabled = this.readOnly;
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "terminal");
    btn.createSpan({ cls: "langscape-v-pill-text", text: current || t("lash.visual.chooseLash") });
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
    folderOrFile: { folder?: string; file?: string },
    pipelineIndex: number
  ): PathOption[] {
    const localProps = new Set<string>();
    if (folderOrFile.file) {
      for (const p of data.propertiesByFile.get(folderOrFile.file) ?? []) localProps.add(p);
    } else if (folderOrFile.folder) {
      const prefix = folderOrFile.folder === "/" ? "" : `${folderOrFile.folder}/`;
      for (const [path, props] of data.propertiesByFile.entries()) {
        if (path.startsWith(prefix) && !path.slice(prefix.length).includes("/")) {
          for (const p of props) localProps.add(p);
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
    onPick: (prop: string) => void
  ): HTMLButtonElement {
    const folderOrFile =
      pipeline.source?.kind === "folder-notes"
        ? { folder: pipeline.source.folder }
        : pipeline.source?.kind === "file"
          ? { file: pipeline.source.path }
          : pipeline.source?.kind === "property" && pipeline.source.targetKind === "folder"
            ? { folder: pipeline.source.target }
            : pipeline.source?.kind === "property" && pipeline.source.targetKind === "file"
              ? { file: pipeline.source.target }
              : {};
    return this.makePropertyPillFromHint(parent, current, placeholder, folderOrFile, pipelineIndex, onPick);
  }

  private makePropertyPillForFolder(
    parent: HTMLElement,
    current: string,
    placeholder: string,
    folder: string,
    pipelineIndex: number,
    onPick: (prop: string) => void
  ): HTMLButtonElement {
    return this.makePropertyPillFromHint(parent, current, placeholder, { folder }, pipelineIndex, onPick);
  }

  private makePropertyPillFromHint(
    parent: HTMLElement,
    current: string,
    placeholder: string,
    hint: { folder?: string; file?: string },
    pipelineIndex: number,
    onPick: (prop: string) => void
  ): HTMLButtonElement {
    const btn = parent.createEl("button", {
      cls: `langscape-v-pill langscape-v-pill-prop${!current ? " is-empty" : ""}`,
      attr: { type: "button" },
    });
    btn.disabled = this.readOnly;
    setIcon(btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }), "tag");
    btn.createSpan({ cls: "langscape-v-pill-text", text: current || placeholder });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options = this.collectPropertyOptions(data, hint, pipelineIndex);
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

  private makeTextInput(
    parent: HTMLElement,
    value: string,
    placeholder: string,
    onInput: (value: string) => void,
    monospace = false
  ): HTMLInputElement {
    const input = parent.createEl("input", {
      cls: `langscape-v-input${monospace ? " is-mono" : ""}`,
      attr: { type: "text", placeholder, spellcheck: "false" },
    });
    input.value = value;
    input.disabled = this.readOnly;
    input.addEventListener("input", () => onInput(input.value));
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
