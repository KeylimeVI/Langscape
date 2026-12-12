import { setIcon } from "obsidian";
import { t } from "../i18n";
import { pickPath, type PathOption } from "../ui/path-picker";
import type { LashCompletionData } from "./autocomplete";
import { tokenizeLashLine, type LashTokenTag } from "./language";
import {
  buildFolderNotePattern,
  createEmptyPipeline,
  createPropertyAssignment,
  getAvailableBindingsForPipeline,
  getDeclaredBindingsBefore,
  getNextStepOptions,
  getPipelineFlowType,
  getVirtualPropertiesBefore,
  nextVisualId,
  normalizeBindingName,
  VISUAL_TEMPLATES,
  visualToLash,
  type FlowType,
  type NextStepActionId,
  type VisualCompileResult,
  type VisualDestination,
  type VisualMiniExpr,
  type VisualMiniSource,
  type VisualMiniStage,
  type VisualPipeline,
  type VisualPropertyAssignment,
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
      for (const a of step.assignments) {
        a.id = nextVisualId("a");
        for (const st of a.expr.stages) st.id = nextVisualId("ms");
      }
    }
  }
  if (copy.source?.kind === "new-note") {
    for (const a of copy.source.assignments) {
      a.id = nextVisualId("a");
      for (const st of a.expr.stages) st.id = nextVisualId("ms");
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
    this.script = script.pipelines.length
      ? script
      : { pipelines: [createEmptyPipeline()] };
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
    if (!compiled) return;
    if (compiled.incomplete) {
      footer.dataset.state = "incomplete";
      const icon = footer.createSpan({ cls: "langscape-v-footer-icon", attr: { "aria-hidden": "true" } });
      setIcon(icon, "info");
      footer.createSpan({ cls: "langscape-v-footer-hint", text: compiled.incomplete });
    } else if (compiled.code) {
      footer.dataset.state = "valid";
      const pre = footer.createEl("code", { cls: "langscape-v-code-preview" });
      renderHighlightedLash(pre, compiled.code);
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
    const showIndex = this.script.pipelines.length > 1;
    const isFreshBlank =
      this.script.pipelines.length === 1 && this.script.pipelines[0].source === null;

    this.script.pipelines.forEach((pipeline, index) => {
      if (index > 0) {
        const divider = list.createDiv({ cls: "langscape-v-seq-divider" });
        const badge = divider.createSpan({ cls: "langscape-v-seq-badge" });
        setIcon(badge.createSpan({ attr: { "aria-hidden": "true" } }), "arrow-down");
        badge.createSpan({ text: t("lash.visual.thenConnector") });
      }
      this.renderPipelineCard(list, pipeline, index, showIndex, compiled.pipelineSources[index]);
    });

    if (isFreshBlank) {
      this.renderTemplates(list);
    }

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
      setIcon(top.createSpan({ cls: "langscape-v-template-icon", attr: { "aria-hidden": "true" } }), tpl.icon);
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

  private renderPipelineCard(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    index: number,
    showIndex: boolean,
    compiled: { code: string; incomplete: string | null } | undefined
  ): void {
    const card = parent.createDiv({ cls: "langscape-v-pipeline" });
    card.dataset.pipelineIndex = String(index);
    const priorBindings = getDeclaredBindingsBefore(this.script, index);

    // Header
    const header = card.createDiv({ cls: "langscape-v-pipeline-header" });
    const titleWrap = header.createDiv({ cls: "langscape-v-pipeline-title" });
    titleWrap.createSpan({
      cls: "langscape-v-pipeline-badge",
      text: t("lash.visual.pipelineLabel", { index: index + 1 }),
    });
    const declaredHere =
      pipeline.source?.kind === "folder-notes" && pipeline.source.binding.startsWith("$")
        ? pipeline.source.binding
        : pipeline.source?.kind === "property" &&
            pipeline.source.targetKind === "folder" &&
            pipeline.source.binding.startsWith("$")
          ? pipeline.source.binding
          : null;
    if (declaredHere) {
      titleWrap.createSpan({ cls: "langscape-v-var-badge", text: declaredHere });
    }

    const controls = header.createDiv({ cls: "langscape-v-pipeline-controls" });
    if (showIndex) {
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
    this.makeIconBtn(controls, "copy", t("lash.visual.duplicate"), !pipeline.source, () => {
      this.script.pipelines.splice(index + 1, 0, deepClonePipeline(pipeline));
      this.commitStructuralChange();
    });
    if (showIndex || pipeline.source) {
      this.makeIconBtn(controls, "trash-2", t("lash.visual.remove"), false, () => {
        if (this.script.pipelines.length > 1) {
          this.script.pipelines.splice(index, 1);
        } else {
          this.script.pipelines[0] = createEmptyPipeline();
        }
        this.commitStructuralChange();
      });
    }

    // Body: progressive chain
    const body = card.createDiv({ cls: "langscape-v-pipeline-body" });

    if (!pipeline.source) {
      this.renderSourcePicker(body, pipeline, priorBindings);
    } else {
      this.renderSourceBlock(body, pipeline, index, priorBindings);

      pipeline.steps.forEach((step, stepIdx) => {
        const flowBefore = getPipelineFlowType(pipeline, stepIdx);
        this.renderFlowConnector(body, flowBefore);
        this.renderStepBlock(body, pipeline, index, step, stepIdx, priorBindings);
      });

      if (pipeline.destination) {
        const isInPlace = pipeline.destination.kind === "in-place";
        this.renderFlowConnector(body, getPipelineFlowType(pipeline), isInPlace ? "><<" : ">>");
        this.renderDestinationBlock(body, pipeline, index, pipeline.destination, priorBindings);
      } else {
        const flow = getPipelineFlowType(pipeline);
        this.renderFlowConnector(body, flow);
        this.renderNextStepPicker(body, pipeline, index, priorBindings);
      }
    }

    // Live Lash preview footer
    const footer = card.createDiv({ cls: "langscape-v-pipeline-footer" });
    this.previewElements.set(pipeline.id, footer);
    this.updatePipelineFooter(footer, compiled);
  }

  private renderFlowConnector(parent: HTMLElement, flow: FlowType, symbol?: string): void {
    const row = parent.createDiv({ cls: "langscape-v-connector" });
    row.createSpan({ cls: "langscape-v-connector-line", attr: { "aria-hidden": "true" } });
    const pill = row.createSpan({
      cls: `langscape-v-type-pill langscape-v-type-${flow}`,
    });
    if (symbol) {
      pill.createSpan({ cls: "langscape-v-connector-op", text: symbol });
    } else {
      const labelKey =
        flow === "note"
          ? "lash.visual.type.note"
          : flow === "text"
            ? "lash.visual.type.text"
            : "lash.visual.type.any";
      pill.setText(t(labelKey));
    }
  }

  // --------------------------------------------------------------------------
  // Step 0: Progressive Source Selector
  // --------------------------------------------------------------------------

  private renderSourcePicker(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    priorBindings: readonly string[]
  ): void {
    const box = parent.createDiv({ cls: "langscape-v-picker-box langscape-v-source-picker" });
    box.createDiv({ cls: "langscape-v-picker-prompt", text: t("lash.visual.startPrompt") });
    const grid = box.createDiv({ cls: "langscape-v-choice-grid" });

    const choices: Array<{
      id: string;
      icon: string;
      label: string;
      badge?: string;
      onClick: () => void;
    }> = [
      {
        id: "folder-notes",
        icon: "folder",
        label: t("lash.visual.source.folder"),
        badge: t("lash.visual.type.note"),
        onClick: () => {
          pipeline.source = {
            kind: "folder-notes",
            folder: "",
            binding: "*",
          };
          this.commitStructuralChange();
        },
      },
      {
        id: "file",
        icon: "file-text",
        label: t("lash.visual.source.file"),
        badge: t("lash.visual.type.note"),
        onClick: () => {
          pipeline.source = { kind: "file", path: "" };
          this.commitStructuralChange();
        },
      },
      {
        id: "property",
        icon: "tag",
        label: t("lash.visual.source.property"),
        badge: t("lash.visual.type.text"),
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
        id: "new-note",
        icon: "file-plus",
        label: t("lash.visual.source.newNote"),
        badge: t("lash.visual.type.note"),
        onClick: () => {
          pipeline.source = {
            kind: "new-note",
            assignments: [createPropertyAssignment("", { kind: "text", value: "" })],
          };
          this.commitStructuralChange();
        },
      },
      {
        id: "text",
        icon: "type",
        label: t("lash.visual.source.text"),
        badge: t("lash.visual.type.text"),
        onClick: () => {
          pipeline.source = { kind: "text", value: "" };
          this.commitStructuralChange();
        },
      },
      {
        id: "arg",
        icon: "variable",
        label: t("lash.visual.source.arg"),
        badge: "$1",
        onClick: () => {
          pipeline.source = { kind: "arg", index: 1 };
          this.commitStructuralChange();
        },
      },
      {
        id: "lash-call",
        icon: "terminal",
        label: t("lash.visual.source.lash"),
        badge: ".lash",
        onClick: () => {
          pipeline.source = {
            kind: "lash-call",
            script: "",
            args: [],
          };
          this.commitStructuralChange();
        },
      },
    ];

    if (priorBindings.length) {
      choices.splice(3, 0, {
        id: "binding",
        icon: "link",
        label: `${t("lash.visual.source.binding")} (${priorBindings[0]})`,
        badge: t("lash.visual.type.note"),
        onClick: () => {
          pipeline.source = { kind: "binding", name: priorBindings[0] };
          this.commitStructuralChange();
        },
      });
    }

    for (const choice of choices) {
      const btn = grid.createEl("button", {
        cls: "langscape-v-choice-btn",
        attr: { type: "button", "data-source-kind": choice.id },
      });
      btn.disabled = this.readOnly;
      setIcon(btn.createSpan({ cls: "langscape-v-choice-icon", attr: { "aria-hidden": "true" } }), choice.icon);
      btn.createSpan({ cls: "langscape-v-choice-label", text: choice.label });
      if (choice.badge) {
        btn.createSpan({ cls: "langscape-v-choice-badge", text: choice.badge });
      }
      btn.addEventListener("click", choice.onClick);
    }
  }

  // --------------------------------------------------------------------------
  // Rendered Source Card
  // --------------------------------------------------------------------------

  private renderSourceBlock(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[]
  ): void {
    const source = pipeline.source!;
    const block = parent.createDiv({ cls: "langscape-v-block langscape-v-block-source" });
    const row = block.createDiv({ cls: "langscape-v-sentence" });
    const iconWrap = row.createSpan({ cls: "langscape-v-block-icon", attr: { "aria-hidden": "true" } });

    const setSourceIcon = (name: string) => setIcon(iconWrap, name);

    switch (source.kind) {
      case "folder-notes": {
        setSourceIcon("folder");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.everyNoteIn") });
        this.makeFolderPill(row, source.folder, false, (chosen) => {
          source.folder = chosen;
          this.commitStructuralChange();
        });
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.asBinding") });
        this.renderBindingControl(row, source.binding, (nextBinding) => {
          const oldBinding = source.binding;
          source.binding = nextBinding;
          if (
            pipeline.destination?.kind === "folder-notes" &&
            pipeline.destination.binding === oldBinding
          ) {
            pipeline.destination.binding = nextBinding;
          }
          this.commitStructuralChange();
        });
        break;
      }
      case "file": {
        setSourceIcon("file-text");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.source.file") });
        this.makeNotePill(row, source.path, false, (chosen) => {
          source.path = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "property": {
        setSourceIcon("tag");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.propertyOf") });
        this.makePropertyPill(row, source.property, pipeline, pipelineIndex, (chosen) => {
          source.property = chosen;
          this.commitStructuralChange();
        });
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.fromTarget") });
        this.renderTargetSelector(
          row,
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
        break;
      }
      case "binding": {
        setSourceIcon("link");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.source.binding") });
        this.makeSelect(
          row,
          priorBindings.includes(source.name) ? priorBindings : [source.name, ...priorBindings],
          source.name,
          (val) => {
            source.name = val;
            this.commitStructuralChange();
          }
        );
        break;
      }
      case "new-note": {
        setSourceIcon("file-plus");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.source.newNote") });
        this.renderAssignmentsEditor(block, source.assignments, pipeline, pipelineIndex, false);
        break;
      }
      case "text": {
        setSourceIcon("type");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.source.text") });
        this.makeTextInput(row, source.value, '"hello"', (val) => {
          source.value = val;
          this.commitInlineChange();
        });
        break;
      }
      case "arg": {
        setSourceIcon("variable");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.source.arg") });
        this.renderArgPicker(row, source.index, (idx) => {
          source.index = idx;
          this.commitStructuralChange();
        });
        break;
      }
      case "lash-call": {
        setSourceIcon("terminal");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.runLash") });
        this.makeLashPill(row, source.script, (chosen) => {
          source.script = chosen;
          this.commitStructuralChange();
        });
        this.renderCallArgsEditor(block, source.args, pipeline, pipelineIndex);
        break;
      }
      case "raw": {
        setSourceIcon("code-2");
        this.makeTextInput(row, source.code, "Lash expression", (val) => {
          source.code = val;
          this.commitInlineChange();
        }, true);
        break;
      }
    }

    const actions = row.createDiv({ cls: "langscape-v-block-actions" });
    const changeBtn = actions.createEl("button", {
      cls: "langscape-v-subtle-btn",
      text: t("lash.visual.change"),
      attr: { type: "button" },
    });
    changeBtn.disabled = this.readOnly;
    changeBtn.addEventListener("click", () => {
      pipeline.source = null;
      pipeline.steps = [];
      pipeline.destination = null;
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Rendered Transform Step Card
  // --------------------------------------------------------------------------

  private renderStepBlock(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    step: VisualStep,
    stepIdx: number,
    priorBindings: readonly string[]
  ): void {
    const block = parent.createDiv({ cls: `langscape-v-block langscape-v-block-step langscape-v-step-${step.kind}` });
    const row = block.createDiv({ cls: "langscape-v-sentence" });
    const iconWrap = row.createSpan({ cls: "langscape-v-block-icon", attr: { "aria-hidden": "true" } });

    switch (step.kind) {
      case "select-property": {
        setIcon(iconWrap, "tag");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.step.selectProperty") });
        this.makePropertyPill(row, step.property, pipeline, pipelineIndex, (chosen) => {
          step.property = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "update-properties": {
        setIcon(iconWrap, "sliders-horizontal");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.step.updateProperties") });
        this.renderAssignmentsEditor(block, step.assignments, pipeline, pipelineIndex, true);
        break;
      }
      case "merge-note": {
        setIcon(iconWrap, "git-merge");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.mergeWith") });
        if (step.targetKind === "raw") {
          this.makeTextInput(row, step.target, "Other/note.md", (val) => {
            step.target = val;
            this.commitInlineChange();
          }, true);
        } else {
          this.renderTargetSelector(
            row,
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
      }
      case "lsc": {
        setIcon(iconWrap, "file-code");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.applyLexurgy") });
        this.makeLscPill(row, step.file, (chosen) => {
          step.file = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "lexer": {
        setIcon(iconWrap, "book-open");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.lookupIn") });
        this.makeFolderPill(row, step.folder, false, (chosen) => {
          step.folder = chosen;
          this.commitStructuralChange();
        });
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.mapKey") });
        this.makePropertyPillForFolder(row, step.keyProperty, step.folder, pipelineIndex, (chosen) => {
          step.keyProperty = chosen;
          this.commitStructuralChange();
        });
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.mapValue") });
        this.makePropertyPillForFolder(row, step.valueProperty, step.folder, pipelineIndex, (chosen) => {
          step.valueProperty = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "lash": {
        setIcon(iconWrap, "terminal");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.pipeToLash") });
        this.makeLashPill(row, step.script, (chosen) => {
          step.script = chosen;
          this.commitStructuralChange();
        });
        this.renderCallArgsEditor(block, step.args, pipeline, pipelineIndex);
        break;
      }
      case "print": {
        setIcon(iconWrap, "eye");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.printPass") });
        break;
      }
      case "raw-stage": {
        setIcon(iconWrap, "code-2");
        row.createSpan({ cls: "langscape-v-word", text: step.op === "+" ? "+" : ">" });
        this.makeTextInput(row, step.code, "stage", (val) => {
          step.code = val;
          this.commitInlineChange();
        }, true);
        break;
      }
    }

    const actions = row.createDiv({ cls: "langscape-v-block-actions" });
    if (step.kind !== "select-property" && pipeline.steps.length > 1) {
      const minIdx = pipeline.steps[0]?.kind === "select-property" ? 1 : 0;
      if (stepIdx > minIdx) {
        this.makeIconBtn(actions, "arrow-up", t("lash.visual.moveUp"), false, () => {
          [pipeline.steps[stepIdx - 1], pipeline.steps[stepIdx]] = [
            pipeline.steps[stepIdx],
            pipeline.steps[stepIdx - 1],
          ];
          this.commitStructuralChange();
        });
      }
      if (stepIdx < pipeline.steps.length - 1) {
        this.makeIconBtn(actions, "arrow-down", t("lash.visual.moveDown"), false, () => {
          [pipeline.steps[stepIdx], pipeline.steps[stepIdx + 1]] = [
            pipeline.steps[stepIdx + 1],
            pipeline.steps[stepIdx],
          ];
          this.commitStructuralChange();
        });
      }
    }
    this.makeIconBtn(actions, "x", t("lash.visual.remove"), false, () => {
      pipeline.steps.splice(stepIdx, 1);
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Progressive "Next step" Picker
  // --------------------------------------------------------------------------

  private renderNextStepPicker(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    _pipelineIndex: number,
    priorBindings: readonly string[]
  ): void {
    const options = getNextStepOptions(pipeline, priorBindings);
    if (!options.length) return;

    const box = parent.createDiv({ cls: "langscape-v-picker-box langscape-v-next-picker" });
    const transforms = options.filter((o) => o.category === "transform");
    const saves = options.filter((o) => o.category === "save");

    const addGroup = (label: string, items: typeof options, groupCls: string) => {
      if (!items.length) return;
      const group = box.createDiv({ cls: `langscape-v-next-group ${groupCls}` });
      group.createSpan({ cls: "langscape-v-next-label", text: label });
      const chips = group.createDiv({ cls: "langscape-v-next-chips" });
      for (const opt of items) {
        const btn = chips.createEl("button", {
          cls: "langscape-v-next-btn",
          attr: { type: "button", "data-next-action": opt.id },
        });
        btn.disabled = this.readOnly;
        setIcon(btn.createSpan({ cls: "langscape-v-choice-icon", attr: { "aria-hidden": "true" } }), opt.icon);
        btn.createSpan({ text: t(opt.labelKey) });
        btn.addEventListener("click", () => this.applyNextStep(pipeline, opt.id, priorBindings));
      }
    };

    addGroup(t("lash.visual.nextTransform"), transforms, "langscape-v-next-transforms");
    addGroup(t("lash.visual.nextSave"), saves, "langscape-v-next-saves");
  }

  private applyNextStep(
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
          assignments: [createPropertyAssignment("", { kind: "base-property", property: "" })],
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

  // --------------------------------------------------------------------------
  // Rendered Terminal Destination Card
  // --------------------------------------------------------------------------

  private renderDestinationBlock(
    parent: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    dest: VisualDestination,
    priorBindings: readonly string[]
  ): void {
    const block = parent.createDiv({ cls: "langscape-v-block langscape-v-block-dest" });
    const row = block.createDiv({ cls: "langscape-v-sentence" });
    const iconWrap = row.createSpan({ cls: "langscape-v-block-icon", attr: { "aria-hidden": "true" } });
    const bindings = getAvailableBindingsForPipeline(pipeline, priorBindings);

    switch (dest.kind) {
      case "in-place": {
        setIcon(iconWrap, "refresh-cw");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.updateInPlaceLabel") });
        break;
      }
      case "folder-notes": {
        setIcon(iconWrap, "folder-output");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.writeFolderNotes") });
        this.makeFolderPill(row, dest.folder, true, (chosen) => {
          dest.folder = chosen;
          this.commitStructuralChange();
        });
        const bindingChoices = bindings.includes(dest.binding)
          ? bindings
          : [dest.binding, ...bindings];
        if (bindingChoices.length > 1) {
          this.makeSelect(row, bindingChoices, dest.binding, (val) => {
            dest.binding = val;
            this.commitStructuralChange();
          });
        } else {
          row.createSpan({
            cls: "langscape-v-static-chip",
            text: `${normalizeBindingName(dest.binding)}.md`,
          });
        }
        break;
      }
      case "file": {
        setIcon(iconWrap, "file-output");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.writeTo") });
        this.makeNotePill(row, dest.path, true, (chosen) => {
          dest.path = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "property": {
        setIcon(iconWrap, "tag");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.writeProperty") });
        this.makePropertyPill(row, dest.property, pipeline, pipelineIndex, (chosen) => {
          dest.property = chosen;
          this.commitStructuralChange();
        });
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.fromTarget") });
        this.renderTargetSelector(
          row,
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
        break;
      }
      case "raw": {
        setIcon(iconWrap, "file-output");
        row.createSpan({ cls: "langscape-v-word", text: t("lash.visual.writeTo") });
        this.makeTextInput(row, dest.code, "Out/$file.md", (val) => {
          dest.code = val;
          this.commitInlineChange();
        }, true);
        break;
      }
    }

    const actions = row.createDiv({ cls: "langscape-v-block-actions" });
    this.makeIconBtn(actions, "x", t("lash.visual.remove"), false, () => {
      pipeline.destination = null;
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Nested Property Constructor Editor ({ :prop << expr })
  // --------------------------------------------------------------------------

  private renderAssignmentsEditor(
    parent: HTMLElement,
    assignments: VisualPropertyAssignment[],
    pipeline: VisualPipeline,
    pipelineIndex: number,
    hasBase: boolean
  ): void {
    const list = parent.createDiv({ cls: "langscape-v-assignments" });

    assignments.forEach((assignment, idx) => {
      const item = list.createDiv({ cls: "langscape-v-assignment-row" });
      item.createSpan({ cls: "langscape-v-word", text: t("lash.visual.setProperty") });
      this.makePropertyPill(item, assignment.property, pipeline, pipelineIndex, (chosen) => {
        assignment.property = chosen;
        this.commitStructuralChange();
      });
      item.createSpan({ cls: "langscape-v-word", text: t("lash.visual.toValue") });
      this.renderMiniExprEditor(item, assignment.expr, pipeline, pipelineIndex, hasBase);

      this.makeIconBtn(item, "x", t("lash.visual.remove"), assignments.length <= 1, () => {
        assignments.splice(idx, 1);
        this.commitStructuralChange();
      });
    });

    const addBtn = list.createEl("button", {
      cls: "langscape-v-inline-add-btn",
      attr: { type: "button" },
    });
    addBtn.disabled = this.readOnly;
    setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
    addBtn.createSpan({ text: t("lash.visual.addProperty") });
    addBtn.addEventListener("click", () => {
      assignments.push(
        createPropertyAssignment(
          "",
          hasBase ? { kind: "base-property", property: "" } : { kind: "text", value: "" }
        )
      );
      this.commitStructuralChange();
    });
  }

  private renderCallArgsEditor(
    parent: HTMLElement,
    args: VisualMiniExpr[],
    pipeline: VisualPipeline,
    pipelineIndex: number
  ): void {
    const wrap = parent.createDiv({ cls: "langscape-v-args-list" });
    args.forEach((arg, idx) => {
      const row = wrap.createDiv({ cls: "langscape-v-arg-row" });
      row.createSpan({ cls: "langscape-v-arg-tag", text: `$${idx + 1}` });
      this.renderMiniExprEditor(row, arg, pipeline, pipelineIndex, false);
      this.makeIconBtn(row, "x", t("lash.visual.remove"), false, () => {
        args.splice(idx, 1);
        this.commitStructuralChange();
      });
    });

    const addBtn = wrap.createEl("button", {
      cls: "langscape-v-inline-add-btn",
      attr: { type: "button" },
    });
    addBtn.disabled = this.readOnly;
    setIcon(addBtn.createSpan({ attr: { "aria-hidden": "true" } }), "plus");
    addBtn.createSpan({ text: t("lash.visual.addArgument") });
    addBtn.addEventListener("click", () => {
      args.push({ source: { kind: "text", value: "" }, stages: [] });
      this.commitStructuralChange();
    });
  }

  private renderMiniExprEditor(
    parent: HTMLElement,
    expr: VisualMiniExpr,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    allowBaseProp: boolean
  ): void {
    const container = parent.createDiv({ cls: "langscape-v-mini-expr" });
    const kindOptions: Array<{ value: VisualMiniSource["kind"]; label: string }> = [];
    if (allowBaseProp) kindOptions.push({ value: "base-property", label: "Property" });
    kindOptions.push(
      { value: "text", label: "Text" },
      { value: "arg", label: "Arg ($1)" },
      { value: "file-property", label: "Note:prop" },
      { value: "lash-call", label: ".lash" }
    );
    if (expr.source.kind === "raw") kindOptions.push({ value: "raw", label: "Lash" });

    const select = container.createEl("select", { cls: "langscape-v-select" });
    select.disabled = this.readOnly;
    for (const opt of kindOptions) {
      const el = select.createEl("option", { text: opt.label, attr: { value: opt.value } });
      if (opt.value === expr.source.kind) el.selected = true;
    }
    select.addEventListener("change", () => {
      const nextKind = select.value as VisualMiniSource["kind"];
      switch (nextKind) {
        case "base-property":
          expr.source = { kind: "base-property", property: "" };
          break;
        case "text":
          expr.source = { kind: "text", value: "" };
          break;
        case "arg":
          expr.source = { kind: "arg", index: 1 };
          break;
        case "file-property":
          expr.source = { kind: "file-property", targetKind: "file", target: "", property: "" };
          break;
        case "lash-call":
          expr.source = { kind: "lash-call", script: "" };
          break;
        case "raw":
          expr.source = { kind: "raw", code: "" };
          break;
      }
      this.commitStructuralChange();
    });

    // Source input control
    switch (expr.source.kind) {
      case "base-property": {
        const src = expr.source;
        this.makePropertyPill(container, src.property, pipeline, pipelineIndex, (chosen) => {
          src.property = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "text": {
        const src = expr.source;
        this.makeTextInput(container, src.value, "value", (val) => {
          src.value = val;
          this.commitInlineChange();
        });
        break;
      }
      case "arg": {
        const src = expr.source;
        this.renderArgPicker(container, src.index, (idx) => {
          src.index = idx;
          this.commitStructuralChange();
        });
        break;
      }
      case "file-property": {
        const src = expr.source;
        this.makeNotePill(container, src.target, false, (chosen) => {
          src.target = chosen;
          this.commitStructuralChange();
        });
        container.createSpan({ cls: "langscape-v-colon", text: ":" });
        this.makePropertyPill(container, src.property, pipeline, pipelineIndex, (chosen) => {
          src.property = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "lash-call": {
        const src = expr.source;
        this.makeLashPill(container, src.script, (chosen) => {
          src.script = chosen;
          this.commitStructuralChange();
        });
        break;
      }
      case "raw": {
        const src = expr.source;
        this.makeTextInput(container, src.code, "expression", (val) => {
          src.code = val;
          this.commitInlineChange();
        }, true);
        break;
      }
    }

    // Mini piped stages
    expr.stages.forEach((stage, stageIdx) => {
      container.createSpan({ cls: "langscape-v-mini-arrow", text: "›" });
      const chip = container.createSpan({ cls: "langscape-v-mini-stage" });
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
        chip.createSpan({ text: "lexer(" });
        this.makeFolderPill(chip, stage.folder, false, (chosen) => {
          stage.folder = chosen;
          this.commitStructuralChange();
        });
        chip.createSpan({ text: ":" });
        this.makePropertyPillForFolder(chip, stage.keyProperty, stage.folder, pipelineIndex, (chosen) => {
          stage.keyProperty = chosen;
          this.commitStructuralChange();
        });
        chip.createSpan({ text: "→" });
        this.makePropertyPillForFolder(chip, stage.valueProperty, stage.folder, pipelineIndex, (chosen) => {
          stage.valueProperty = chosen;
          this.commitStructuralChange();
        });
        chip.createSpan({ text: ")" });
      } else if (stage.kind === "print") {
        chip.createSpan({ cls: "langscape-v-static-chip", text: "print" });
      } else {
        this.makeTextInput(chip, stage.code, "stage", (val) => {
          stage.code = val;
          this.commitInlineChange();
        }, true);
      }
      this.makeIconBtn(chip, "x", t("lash.visual.remove"), false, () => {
        expr.stages.splice(stageIdx, 1);
        this.commitStructuralChange();
      });
    });

    // Progressive "+ Pipe" micro-selector for inline value transforms
    const pipeSelect = container.createEl("select", {
      cls: "langscape-v-mini-add-select",
      attr: { "aria-label": t("lash.visual.addPipe") },
    });
    pipeSelect.disabled = this.readOnly;
    pipeSelect.createEl("option", { text: `+ ${t("lash.visual.addPipe")}`, attr: { value: "" } });
    pipeSelect.createEl("option", { text: t("lash.visual.step.lsc"), attr: { value: "lsc" } });
    pipeSelect.createEl("option", { text: t("lash.visual.step.lash"), attr: { value: "lash" } });
    pipeSelect.createEl("option", { text: t("lash.visual.step.lexer"), attr: { value: "lexer" } });
    pipeSelect.addEventListener("change", () => {
      const kind = pipeSelect.value;
      if (!kind) return;
      let next: VisualMiniStage;
      if (kind === "lsc") {
        next = {
          id: nextVisualId("ms"),
          kind: "lsc",
          file: this.vaultData?.lscFiles.length === 1 ? this.vaultData.lscFiles[0] : "",
        };
      } else if (kind === "lash") {
        next = {
          id: nextVisualId("ms"),
          kind: "lash",
          script: this.vaultData?.lashFiles?.length === 1 ? this.vaultData.lashFiles[0] : "",
        };
      } else {
        next = {
          id: nextVisualId("ms"),
          kind: "lexer",
          folder: this.vaultData?.folders[0] ?? "",
          keyProperty: "gloss",
          valueProperty: "word",
        };
      }
      expr.stages.push(next);
      this.commitStructuralChange();
    });
  }

  // --------------------------------------------------------------------------
  // Shared Interactive Pill & Picker Controls
  // --------------------------------------------------------------------------

  private renderTargetSelector(
    parent: HTMLElement,
    targetKind: "folder" | "file" | "binding",
    target: string,
    binding: string,
    priorBindings: readonly string[],
    allowCustomDest: boolean,
    onUpdate: (next: { targetKind: "folder" | "file" | "binding"; target: string; binding: string }) => void
  ): void {
    const kindSelect = parent.createEl("select", { cls: "langscape-v-select" });
    kindSelect.disabled = this.readOnly;
    const kinds: Array<{ value: "folder" | "file" | "binding"; label: string }> = [
      { value: "folder", label: "Folder" },
      { value: "file", label: "Note" },
    ];
    if (priorBindings.length || targetKind === "binding") {
      kinds.push({ value: "binding", label: "Binding" });
    }
    for (const k of kinds) {
      const opt = kindSelect.createEl("option", { text: k.label, attr: { value: k.value } });
      if (k.value === targetKind) opt.selected = true;
    }
    kindSelect.addEventListener("change", () => {
      const nextKind = kindSelect.value as "folder" | "file" | "binding";
      if (nextKind === "folder") {
        onUpdate({ targetKind: "folder", target: this.vaultData?.folders[0] ?? "", binding: "*" });
      } else if (nextKind === "binding") {
        onUpdate({
          targetKind: "binding",
          target: priorBindings[0] ?? "$file",
          binding: priorBindings[0] ?? "$file",
        });
      } else {
        onUpdate({ targetKind: "file", target: this.vaultData?.mdFiles[0] ?? "", binding: "*" });
      }
    });

    if (targetKind === "folder") {
      this.makeFolderPill(parent, target, allowCustomDest, (chosen) => {
        onUpdate({ targetKind: "folder", target: chosen, binding });
      });
      if (!allowCustomDest) {
        this.renderBindingControl(parent, binding, (nextBinding) => {
          onUpdate({ targetKind: "folder", target, binding: nextBinding });
        });
      }
    } else if (targetKind === "binding") {
      const choices = priorBindings.includes(target) ? priorBindings : [target, ...priorBindings];
      this.makeSelect(parent, choices, target, (val) => {
        onUpdate({ targetKind: "binding", target: val, binding: val });
      });
    } else {
      this.makeNotePill(parent, target, allowCustomDest, (chosen) => {
        onUpdate({ targetKind: "file", target: chosen, binding });
      });
    }
  }

  private renderBindingControl(
    parent: HTMLElement,
    currentBinding: string,
    onChange: (binding: string) => void
  ): void {
    const isNamed = currentBinding.startsWith("$");
    const select = parent.createEl("select", { cls: "langscape-v-select langscape-v-binding-select" });
    select.disabled = this.readOnly;
    const localOpt = select.createEl("option", {
      text: t("lash.visual.bindingLocal"),
      attr: { value: "*" },
    });
    const namedOpt = select.createEl("option", {
      text: t("lash.visual.bindingName"),
      attr: { value: "named" },
    });
    if (isNamed) namedOpt.selected = true;
    else localOpt.selected = true;

    select.addEventListener("change", () => {
      onChange(select.value === "*" ? "*" : isNamed ? currentBinding : "$file");
    });

    if (isNamed) {
      const input = parent.createEl("input", {
        cls: "langscape-v-input langscape-v-binding-input",
        attr: {
          type: "text",
          placeholder: t("lash.visual.bindingPlaceholder"),
          spellcheck: "false",
        },
      });
      input.value = currentBinding;
      input.disabled = this.readOnly;
      input.addEventListener("change", () => {
        onChange(normalizeBindingName(input.value));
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
    return this.makePropertyPillFromHint(parent, current, folderOrFile, pipelineIndex, onPick);
  }

  private makePropertyPillForFolder(
    parent: HTMLElement,
    current: string,
    folder: string,
    pipelineIndex: number,
    onPick: (prop: string) => void
  ): HTMLButtonElement {
    return this.makePropertyPillFromHint(parent, current, { folder }, pipelineIndex, onPick);
  }

  private makePropertyPillFromHint(
    parent: HTMLElement,
    current: string,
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
    btn.createSpan({ cls: "langscape-v-pill-text", text: current || t("lash.visual.chooseProperty") });
    btn.addEventListener("click", async () => {
      const data = await this.loadVaultData();
      const options = this.collectPropertyOptions(data, hint, pipelineIndex);
      const chosen = await pickPath(
        {
          title: t("lash.visual.chooseProperty"),
          placeholder: t("lash.visual.chooseProperty"),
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

  private makeSelect(
    parent: HTMLElement,
    values: readonly string[],
    current: string,
    onChange: (value: string) => void
  ): HTMLSelectElement {
    const select = parent.createEl("select", { cls: "langscape-v-select" });
    select.disabled = this.readOnly;
    for (const val of values) {
      const opt = select.createEl("option", { text: val, attr: { value: val } });
      if (val === current) opt.selected = true;
    }
    select.addEventListener("change", () => onChange(select.value));
    return select;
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

export { buildFolderNotePattern };
