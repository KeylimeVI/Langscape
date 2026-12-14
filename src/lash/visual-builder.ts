import { setIcon } from "obsidian";
import { t } from "../i18n";
import type { PathOption } from "../ui/path-picker";
import type { LashCompletionData } from "./autocomplete";
import {
  applyDropToScript,
  buildClipboardFromSelection,
  canDropOnTarget,
  innerDestSelectKey,
  innerFlowSelectKey,
  innerSourceSelectKey,
  innerStageSelectKey,
  outerDestSelectKey,
  outerSourceSelectKey,
  outerStepSelectKey,
  pipelineSelectKey,
  renderGhostPreview,
  type VisualClipboardPayload,
  type VisualDropTarget,
} from "./visual-clipboard";
import {
  addChipRemove as appendChipRemove,
  collectPipelinePropertyHints,
  collectPropertyOptions,
  deepClonePipeline,
  isFreshBlankScript,
  isPipelineEmpty,
  makeAddMoreBtn as createAddMoreBtn,
  makeIconBtn as createIconBtn,
  makeOptionBtn as createOptionBtn,
  makePickerPill as createPickerPill,
  makeTextField as createTextField,
  nextArgumentIndex,
  renderArgPicker as createArgPicker,
  renderArrow as createArrow,
  renderHighlightedLash,
  type PropertyHint,
} from "./visual-controls";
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
const MARQUEE_DRAG_THRESHOLD = 6;
const DROP_MAGNET_RADIUS = 44;

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

function rectsIntersect(a: RectBox, b: RectBox): boolean {
  return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

function rectContains(outer: RectBox, inner: RectBox): boolean {
  return (
    outer.left <= inner.left &&
    outer.right >= inner.right &&
    outer.top <= inner.top &&
    outer.bottom >= inner.bottom
  );
}

function distanceToRect(px: number, py: number, rect: RectBox): number {
  const dx = px < rect.left ? rect.left - px : px > rect.right ? px - rect.right : 0;
  const dy = py < rect.top ? rect.top - py : py > rect.bottom ? py - rect.bottom : 0;
  return Math.hypot(dx, dy);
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

  // Element multi-selection, marquee drag, floating ghost, & drop placement
  private selectedElements = new Set<string>();
  private elementNodes = new Map<string, HTMLElement>();
  private selectionBar: HTMLElement | null = null;
  private clipboard: VisualClipboardPayload | null = null;
  private ghostEl: HTMLElement | null = null;
  private dropSlots = new Map<string, { el: HTMLElement; target: VisualDropTarget }>();
  private activeDropId: string | null = null;
  private dropIdCounter = 0;
  private lastPointerX = 120;
  private lastPointerY = 120;
  private suppressNextClick = false;
  private marqueeState: {
    startX: number;
    startY: number;
    active: boolean;
    additive: boolean;
    baseSelection: Set<string>;
    boxEl: HTMLElement | null;
  } | null = null;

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

    this.root.addEventListener("mousemove", this.onCanvasMouseMove);
    this.root.addEventListener("mousedown", this.onCanvasMouseDown);
    this.root.addEventListener("contextmenu", this.onCanvasContextMenu);
    this.root.addEventListener("click", this.onCanvasClickCapture, true);

    this.root.addEventListener("click", () => {
      if (this.selectedElements.size > 0) {
        this.clearElementSelection();
      }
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
      if (event.key === "Escape") {
        if (this.root.ownerDocument.querySelector(".langscape-path-popover")) return;
        if (this.cancelGhostOrSelection()) {
          event.preventDefault();
          return;
        }
        if (this.selectedPipelineId !== null) {
          event.preventDefault();
          this.selectPipeline(null);
        }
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

  hasElementSelection(): boolean {
    return this.selectedElements.size > 0;
  }

  isPlacingGhost(): boolean {
    return this.clipboard !== null;
  }

  copySelection(): boolean {
    if (this.readOnly || this.parseError || !this.selectedElements.size) return false;
    const payload = buildClipboardFromSelection(this.script, this.selectedElements);
    if (!payload) return false;
    this.selectedElements.clear();
    this.clearMarquee();
    this.clearSubPickers();
    this.enterGhostMode(payload);
    return true;
  }

  cancelGhost(): boolean {
    if (!this.clipboard) return false;
    this.clearGhostOnly();
    this.render();
    return true;
  }

  clearElementSelection(): boolean {
    if (!this.selectedElements.size) return false;
    this.selectedElements.clear();
    this.syncSelectionVisuals();
    return true;
  }

  cancelGhostOrSelection(): boolean {
    if (this.cancelGhost()) return true;
    return this.clearElementSelection();
  }

  setScript(script: VisualScript, resetHistory = false): void {
    this.endInlineGroup();
    this.clearMarquee();
    this.clearGhostOnly();
    this.selectedElements.clear();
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
    this.clearMarquee();
    this.clearGhostOnly();
    this.selectedElements.clear();
    this.parseError = error;
    this.render();
  }

  setReadOnly(readOnly: boolean): void {
    if (this.readOnly === readOnly) return;
    this.readOnly = readOnly;
    if (readOnly) {
      this.clearMarquee();
      this.clearGhostOnly();
      this.selectedElements.clear();
    }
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
    this.clearGhostOnly();
    this.selectedElements.clear();
    const prev = this.undoStack.pop()!;
    this.redoStack.push(this.lastSnapshot);
    this.applyHistorySnapshot(prev);
    return true;
  }

  redo(): boolean {
    if (this.readOnly || this.parseError || !this.redoStack.length) return false;
    this.endInlineGroup();
    this.clearGhostOnly();
    this.selectedElements.clear();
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
    this.clearMarquee();
    this.clearGhostOnly();
    this.root.removeEventListener("mousemove", this.onCanvasMouseMove);
    this.root.removeEventListener("mousedown", this.onCanvasMouseDown);
    this.root.removeEventListener("contextmenu", this.onCanvasContextMenu);
    this.root.removeEventListener("click", this.onCanvasClickCapture, true);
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

  // --------------------------------------------------------------------------
  // Element Selection (Right-Click & Marquee Drag), Copy Ghost & Drop Placement
  // --------------------------------------------------------------------------

  private readonly onCanvasMouseMove = (event: MouseEvent): void => {
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  };

  private readonly onCanvasContextMenu = (event: MouseEvent): void => {
    if (this.clipboard) {
      event.preventDefault();
      this.cancelGhost();
    }
  };

  private readonly onCanvasClickCapture = (event: MouseEvent): void => {
    if (this.suppressNextClick) {
      this.suppressNextClick = false;
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (!this.clipboard) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    const directSlot = target?.closest<HTMLElement>("[data-drop-id]");
    const dropId = directSlot?.dataset.dropId ?? this.activeDropId;
    event.preventDefault();
    event.stopPropagation();
    if (dropId) {
      this.commitDrop(dropId, event.shiftKey);
    } else {
      this.cancelGhost();
    }
  };

  private readonly onCanvasMouseDown = (event: MouseEvent): void => {
    if (event.button !== 0 || this.readOnly || this.parseError || this.clipboard) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (
      target?.closest(
        "input, textarea, select, summary, .langscape-v-selection-bar, .langscape-path-popover, .langscape-v-code-dropdown"
      )
    ) {
      return;
    }
    this.clearMarquee();
    this.marqueeState = {
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      additive: event.shiftKey || event.ctrlKey || event.metaKey,
      baseSelection: new Set(this.selectedElements),
      boxEl: null,
    };
    const win = this.root.ownerDocument.defaultView ?? window;
    win.addEventListener("mousemove", this.onMarqueeMouseMove);
    win.addEventListener("mouseup", this.onMarqueeMouseUp);
  };

  private readonly onMarqueeMouseMove = (event: MouseEvent): void => {
    const state = this.marqueeState;
    if (!state) return;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    if (!state.active) {
      if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < MARQUEE_DRAG_THRESHOLD) {
        return;
      }
      state.active = true;
      const doc = this.root.ownerDocument;
      doc.body.classList.add("langscape-v-selecting");
      const box = doc.body.createDiv({ cls: "langscape-v-marquee" });
      state.boxEl = box;
    }

    const left = Math.min(state.startX, event.clientX);
    const top = Math.min(state.startY, event.clientY);
    const right = Math.max(state.startX, event.clientX);
    const bottom = Math.max(state.startY, event.clientY);
    if (state.boxEl) {
      state.boxEl.style.left = `${left}px`;
      state.boxEl.style.top = `${top}px`;
      state.boxEl.style.width = `${right - left}px`;
      state.boxEl.style.height = `${bottom - top}px`;
    }
    this.updateMarqueeSelection({ left, top, right, bottom }, state.additive, state.baseSelection);
  };

  private readonly onMarqueeMouseUp = (): void => {
    const wasActive = !!this.marqueeState?.active;
    this.clearMarquee();
    if (wasActive) {
      this.suppressNextClick = true;
      setTimeout(() => {
        this.suppressNextClick = false;
      }, 0);
    }
  };

  private clearMarquee(): void {
    const win = this.root.ownerDocument.defaultView ?? window;
    win.removeEventListener("mousemove", this.onMarqueeMouseMove);
    win.removeEventListener("mouseup", this.onMarqueeMouseUp);
    this.root.ownerDocument.body.classList.remove("langscape-v-selecting");
    if (this.marqueeState?.boxEl) {
      this.marqueeState.boxEl.remove();
    }
    this.marqueeState = null;
  }

  private updateMarqueeSelection(
    marquee: RectBox,
    additive: boolean,
    baseSelection: ReadonlySet<string>
  ): void {
    const hitChips = new Set<string>();
    const hitPipelines = new Set<string>();
    const pipelinesWithHitChips = new Set<string>();

    for (const [key, el] of this.elementNodes.entries()) {
      const level = el.dataset.selectLevel;
      const rect = el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (level === "chip") {
        if (rectsIntersect(marquee, rect)) {
          hitChips.add(key);
          const pid = key.split(":")[1];
          if (pid) pipelinesWithHitChips.add(pid);
        }
      } else if (level === "pipeline") {
        if (rectContains(marquee, rect)) {
          hitPipelines.add(key);
        }
      }
    }

    // If a pipeline card has no chips hit, check if it's empty & intersected
    for (const [key, el] of this.elementNodes.entries()) {
      if (el.dataset.selectLevel !== "pipeline") continue;
      const pid = key.split(":")[1];
      if (!pid || pipelinesWithHitChips.has(pid) || hitPipelines.has(key)) continue;
      const pipeline = this.script.pipelines.find((p) => p.id === pid);
      if (pipeline && isPipelineEmpty(pipeline)) {
        const rect = el.getBoundingClientRect();
        if ((rect.width > 0 || rect.height > 0) && rectsIntersect(marquee, rect)) {
          hitPipelines.add(key);
        }
      }
    }

    const combined = new Set<string>(additive ? baseSelection : []);
    for (const key of hitPipelines) combined.add(key);
    for (const key of hitChips) combined.add(key);

    // Deduplicate ancestor + descendant selections
    const selectedPipelineIds = new Set<string>();
    const selectedCBlockPrefixes: string[] = [];
    for (const key of combined) {
      if (key.startsWith("p:")) selectedPipelineIds.add(key.slice(2));
      if (key.startsWith("ost:")) {
        const [, pid, stepIdx] = key.split(":");
        selectedCBlockPrefixes.push(`:${pid}:${stepIdx}:`);
      }
    }
    for (const key of [...combined]) {
      if (!key.startsWith("p:")) {
        const pid = key.split(":")[1];
        if (pid && selectedPipelineIds.has(pid)) {
          combined.delete(key);
          continue;
        }
      }
      if (key.startsWith("if:") || key.startsWith("is:") || key.startsWith("ist:") || key.startsWith("id:")) {
        if (selectedCBlockPrefixes.some((prefix) => key.includes(prefix))) {
          combined.delete(key);
        }
      }
    }

    this.selectedElements = combined;
    this.syncSelectionVisuals();
  }

  private toggleElementSelection(key: string): void {
    if (this.selectedElements.has(key)) {
      this.selectedElements.delete(key);
    } else {
      this.selectedElements.add(key);
    }
    this.syncSelectionVisuals();
  }

  private syncSelectionVisuals(): void {
    for (const [key, el] of this.elementNodes.entries()) {
      el.classList.toggle("is-element-selected", this.selectedElements.has(key));
    }
    this.updateSelectionBar();
  }

  private updateSelectionBar(): void {
    if (this.selectionBar) {
      this.selectionBar.remove();
      this.selectionBar = null;
    }
    if (this.readOnly || this.parseError || this.clipboard || this.selectedElements.size === 0) {
      return;
    }
    const bar = this.root.createDiv({ cls: "langscape-v-selection-bar" });
    bar.addEventListener("click", (event) => event.stopPropagation());
    bar.createSpan({
      cls: "langscape-v-selection-count",
      text: t("lash.visual.selectedCount", { count: this.selectedElements.size }),
    });
    const copyBtn = bar.createEl("button", {
      cls: "mod-cta langscape-v-selection-copy",
      attr: { type: "button", "data-action": "copy-selection" },
    });
    setIcon(copyBtn.createSpan({ attr: { "aria-hidden": "true" } }), "copy");
    copyBtn.createSpan({ text: t("lash.visual.copySelected") });
    copyBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      this.copySelection();
    });
    const clearBtn = bar.createEl("button", {
      cls: "langscape-v-selection-clear",
      attr: {
        type: "button",
        "data-action": "clear-selection",
        "aria-label": t("lash.visual.clearSelection"),
        title: t("lash.visual.clearSelection"),
      },
    });
    setIcon(clearBtn, "x");
    clearBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      this.clearElementSelection();
    });
    this.selectionBar = bar;
  }

  private markSelectable(
    el: HTMLElement,
    key: string,
    level: "chip" | "row" | "pipeline"
  ): void {
    el.dataset.selectableKey = key;
    el.dataset.selectLevel = level;
    this.elementNodes.set(key, el);
    el.classList.toggle("is-element-selected", this.selectedElements.has(key));
    el.addEventListener("contextmenu", (event) => {
      if (this.readOnly || this.parseError) return;
      event.preventDefault();
      event.stopPropagation();
      if (this.clipboard) {
        this.cancelGhost();
        return;
      }
      this.toggleElementSelection(key);
    });
  }

  private enterGhostMode(payload: VisualClipboardPayload): void {
    this.clearGhostOnly();
    this.suppressNextClick = false;
    this.clipboard = payload;
    this.root.classList.add("is-placing-ghost");

    const doc = this.root.ownerDocument;
    const ghost = doc.body.createDiv({ cls: "langscape-v-ghost" });
    renderGhostPreview(ghost, payload);
    this.ghostEl = ghost;
    this.positionGhost(this.lastPointerX, this.lastPointerY);

    const win = doc.defaultView ?? window;
    win.addEventListener("mousemove", this.onGhostMouseMove);
    win.addEventListener("contextmenu", this.onGhostGlobalContextMenu);
    this.render();
  }

  private clearGhostOnly(): void {
    const doc = this.root.ownerDocument;
    const win = doc.defaultView ?? window;
    win.removeEventListener("mousemove", this.onGhostMouseMove);
    win.removeEventListener("contextmenu", this.onGhostGlobalContextMenu);
    if (this.ghostEl) {
      this.ghostEl.remove();
      this.ghostEl = null;
    }
    this.clipboard = null;
    this.activeDropId = null;
    this.root.classList.remove("is-placing-ghost");
  }

  private positionGhost(clientX: number, clientY: number): void {
    if (!this.ghostEl) return;
    const win = this.root.ownerDocument.defaultView ?? window;
    const maxX = Math.max(16, (win.innerWidth || 1200) - 240);
    const maxY = Math.max(16, (win.innerHeight || 800) - 72);
    const x = Math.min(Math.max(8, clientX + 14), maxX);
    const y = Math.min(Math.max(8, clientY + 14), maxY);
    this.ghostEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
  }

  private readonly onGhostMouseMove = (event: MouseEvent): void => {
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.positionGhost(event.clientX, event.clientY);

    const target = event.target instanceof HTMLElement ? event.target : null;
    const directSlot = target?.closest<HTMLElement>("[data-drop-id]");
    if (directSlot?.dataset.dropId && this.dropSlots.has(directSlot.dataset.dropId)) {
      this.setActiveDropId(directSlot.dataset.dropId);
      return;
    }

    // Magnetic nearest-drop-slot lookup
    let bestId: string | null = null;
    let bestScore = DROP_MAGNET_RADIUS;
    for (const [id, entry] of this.dropSlots.entries()) {
      const rect = entry.el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      const dist = distanceToRect(event.clientX, event.clientY, rect);
      // Slight preference for in-section slots over outer pipeline-list bars when overlapping
      const bias = entry.target.kind === "pipeline-list" ? 8 : 0;
      const score = dist + bias;
      if (dist <= DROP_MAGNET_RADIUS && score < bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    this.setActiveDropId(bestId);
  };

  private readonly onGhostGlobalContextMenu = (event: MouseEvent): void => {
    if (!this.clipboard) return;
    event.preventDefault();
    this.cancelGhost();
  };

  private setActiveDropId(nextId: string | null): void {
    if (this.activeDropId === nextId) return;
    if (this.activeDropId) {
      this.dropSlots.get(this.activeDropId)?.el.classList.remove("is-active");
    }
    this.activeDropId = nextId;
    if (nextId) {
      this.dropSlots.get(nextId)?.el.classList.add("is-active");
    }
  }

  private renderDropSlot(
    parent: HTMLElement,
    target: VisualDropTarget,
    orientation: "vertical" | "horizontal" | "card",
    role: "input" | "action" | "dest" | "block",
    label?: string
  ): boolean {
    if (!this.clipboard || this.readOnly) return false;
    if (!canDropOnTarget(this.clipboard, target, this.script)) return false;

    const dropId = `drop-${++this.dropIdCounter}`;
    const el = parent.createDiv({
      cls: `langscape-v-drop-slot is-${orientation} is-role-${role}`,
      attr: {
        "data-drop-id": dropId,
        "data-drop-kind": target.kind,
      },
    });
    if (orientation === "vertical") {
      el.createSpan({ cls: "langscape-v-drop-bar" });
    } else {
      el.createSpan({ cls: "langscape-v-drop-line" });
    }
    if (label) {
      el.createSpan({ cls: "langscape-v-drop-label", text: label });
    }
    el.addEventListener("mouseenter", () => {
      this.setActiveDropId(dropId);
    });
    el.addEventListener("mouseleave", () => {
      if (this.activeDropId === dropId) this.setActiveDropId(null);
    });
    el.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.commitDrop(dropId, event.shiftKey);
    });

    this.dropSlots.set(dropId, { el, target });
    return true;
  }

  private commitDrop(dropId: string, keepGhost: boolean): void {
    const slot = this.dropSlots.get(dropId);
    if (!slot || !this.clipboard) return;
    const result = applyDropToScript(this.script, this.clipboard, slot.target);
    if (!result) return;
    if (result.targetPipelineId) {
      this.selectedPipelineId = result.targetPipelineId;
    }
    if (!keepGhost) {
      this.clearGhostOnly();
    } else {
      this.activeDropId = null;
    }
    this.commitStructuralChange();
  }

  private render(): void {
    const doc = this.root.ownerDocument;
    const active = doc.activeElement;
    const hadFocusInside = !!active && this.root.contains(active);

    this.root.empty();
    this.footerElements.clear();
    this.elementNodes.clear();
    this.dropSlots.clear();
    this.activeDropId = null;
    this.dropIdCounter = 0;
    this.selectionBar = null;

    if (this.parseError) {
      this.renderParseError();
      return;
    }

    const compiled = visualToLash(this.script);
    const list = this.root.createDiv({ cls: "langscape-v-pipeline-list" });
    const multi = this.script.pipelines.length > 1;
    const isFreshBlank = isFreshBlankScript(this.script);

    this.renderDropSlot(
      list,
      { kind: "pipeline-list", index: 0 },
      "horizontal",
      "block",
      t("lash.visual.dropNewStep")
    );

    this.script.pipelines.forEach((pipeline, index) => {
      if (index > 0) {
        const divider = list.createDiv({ cls: "langscape-v-seq-divider" });
        const badge = divider.createSpan({ cls: "langscape-v-seq-badge" });
        setIcon(badge.createSpan({ attr: { "aria-hidden": "true" } }), "arrow-down");
        badge.createSpan({ text: t("lash.visual.thenConnector") });
      }
      this.renderPipelineCard(list, pipeline, index, multi, compiled.pipelineSources[index]);
      this.renderDropSlot(
        list,
        { kind: "pipeline-list", index: index + 1 },
        "horizontal",
        "block",
        t("lash.visual.dropNewStep")
      );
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

    // Prune stale element selection keys after structural changes
    for (const key of [...this.selectedElements]) {
      if (!this.elementNodes.has(key)) this.selectedElements.delete(key);
    }
    this.updateSelectionBar();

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
    this.markSelectable(card, pipelineSelectKey(pipeline.id), "pipeline");
    if (!isSelected && !this.readOnly) {
      card.tabIndex = 0;
      card.setAttribute("title", t("lash.visual.clickToEdit"));
    }

    card.addEventListener("click", (event) => {
      event.stopPropagation();
      if (this.selectedElements.size > 0) {
        this.clearElementSelection();
      }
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
      if (this.clipboard) {
        this.renderDropSlot(
          body,
          { kind: "outer-sources", pipelineId: pipeline.id, index: 0 },
          "card",
          "input",
          t("lash.visual.dropHere")
        );
        this.renderDropSlot(
          body,
          { kind: "outer-steps", pipelineId: pipeline.id, index: 0 },
          "card",
          "action",
          t("lash.visual.dropHere")
        );
        this.renderDropSlot(
          body,
          { kind: "pipeline-merge", pipelineId: pipeline.id },
          "card",
          "block",
          t("lash.visual.dropIntoStep")
        );
      }
      if (isSelected) {
        this.renderSourcePicker(body, pipeline, false);
      } else if (!this.clipboard) {
        body.createDiv({ cls: "langscape-v-unselected-empty", text: t("lash.visual.clickToEdit") });
      }
    } else {
      this.renderDropSlot(
        body,
        { kind: "pipeline-merge", pipelineId: pipeline.id },
        "card",
        "block",
        t("lash.visual.dropIntoStep")
      );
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
      this.markSelectable(chip, outerSourceSelectKey(pipeline.id, 0), "chip");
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
      this.renderCBlockMouth(cblock, source.flows, pipeline, pipelineIndex, -1, false, editable);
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
    if (pipeline.sources.length > 0 && this.clipboard) {
      this.renderDropSlot(
        topJaw,
        { kind: "outer-steps", pipelineId: pipeline.id, index: 0 },
        "vertical",
        "action"
      );
    }
    for (let i = 0; i < cIndex; i++) {
      if (pipeline.sources.length > 0 || i > 0) this.renderArrow(topJaw);
      this.renderOuterStepChip(topJaw, pipeline, pipelineIndex, pipeline.steps[i], i, priorBindings, editable);
      this.renderDropSlot(
        topJaw,
        { kind: "outer-steps", pipelineId: pipeline.id, index: i + 1 },
        "vertical",
        "action"
      );
    }
    if (pipeline.sources.length > 0 || cIndex > 0) this.renderArrow(topJaw);
    const scopeChip = topJaw.createDiv({ cls: "langscape-f-chip langscape-f-chip-action langscape-c-label" });
    this.markSelectable(scopeChip, outerStepSelectKey(pipeline.id, cIndex), "chip");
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
    this.renderCBlockMouth(cblock, cStep.flows, pipeline, pipelineIndex, cIndex, true, editable);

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
    const canDropSource =
      !!this.clipboard &&
      canDropOnTarget(this.clipboard, { kind: "outer-sources", pipelineId: pipeline.id, index: 0 }, this.script);
    if (pipeline.sources.length === 0 && !editable && !canDropSource) return;
    const cluster = container.createDiv({ cls: "langscape-f-cluster langscape-f-sources-cluster" });
    this.renderDropSlot(
      cluster,
      { kind: "outer-sources", pipelineId: pipeline.id, index: 0 },
      "vertical",
      "input"
    );
    pipeline.sources.forEach((source, srcIdx) => {
      if (srcIdx > 0) {
        cluster.createSpan({ cls: "langscape-f-cluster-sep", text: "+" });
      }
      this.renderSourceChip(cluster, pipeline, source, srcIdx, pipelineIndex, priorBindings, editable);
      this.renderDropSlot(
        cluster,
        { kind: "outer-sources", pipelineId: pipeline.id, index: srcIdx + 1 },
        "vertical",
        "input"
      );
    });
    if (editable) {
      this.makeAddMoreBtn(
        cluster,
        "langscape-f-add-input-btn",
        "data-add-source",
        t("lash.visual.addInput"),
        this.addingSourceFor === pipeline.id,
        () => {
          const next = this.addingSourceFor === pipeline.id ? null : pipeline.id;
          this.clearSubPickers();
          this.addingSourceFor = next;
          this.render();
        }
      );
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
      this.makeOptionBtn(grid, "langscape-f-opt-action", opt.icon, t(opt.labelKey), "data-next-action", opt.id, () => {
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

    if (this.clipboard) {
      const canDropStepHere = canDropOnTarget(
        this.clipboard,
        { kind: "outer-steps", pipelineId: pipeline.id, index: fromStepIdx },
        this.script
      );
      if (canDropStepHere) {
        if (hasLeading && tailCount === 0) this.renderArrow(container);
        this.renderDropSlot(
          container,
          { kind: "outer-steps", pipelineId: pipeline.id, index: fromStepIdx },
          "vertical",
          "action"
        );
      }
    }

    for (let i = fromStepIdx; i < pipeline.steps.length; i++) {
      const step = pipeline.steps[i];
      if (hasLeading || i > fromStepIdx) {
        this.renderArrow(container);
      }
      if (step.kind === "update-properties") {
        const nested = container.createDiv({ cls: "langscape-c-block langscape-c-nested" });
        const top = nested.createDiv({ cls: "langscape-c-top langscape-f-row" });
        const chip = top.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
        this.markSelectable(chip, outerStepSelectKey(pipeline.id, i), "chip");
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
        this.renderCBlockMouth(nested, step.flows, pipeline, pipelineIndex, i, true, editable);
        this.renderDropSlot(
          container,
          { kind: "outer-steps", pipelineId: pipeline.id, index: i + 1 },
          "vertical",
          "action"
        );
        continue;
      }
      this.renderOuterStepChip(container, pipeline, pipelineIndex, step, i, priorBindings, editable);
      this.renderDropSlot(
        container,
        { kind: "outer-steps", pipelineId: pipeline.id, index: i + 1 },
        "vertical",
        "action"
      );
    }

    // Actions `+` button whenever Save destinations already exist so users can keep adding functions
    if (editable && pipeline.destinations.length > 0) {
      const actionOpts = getTransformStepOptions(pipeline);
      if (actionOpts.length > 0) {
        if (tailCount === 0 && hasLeading) {
          this.renderArrow(container);
        }
        this.makeAddMoreBtn(
          container,
          "langscape-f-add-action-btn",
          "data-add-step",
          t("lash.visual.addAction"),
          this.addingStepFor === pipeline.id,
          () => {
            const next = this.addingStepFor === pipeline.id ? null : pipeline.id;
            this.clearSubPickers();
            this.addingStepFor = next;
            this.render();
          }
        );
      }
    }

    if (pipeline.destinations.length > 0) {
      this.renderArrow(container);
      const destCluster = container.createDiv({ cls: "langscape-f-cluster langscape-f-dests-cluster" });
      this.renderDropSlot(
        destCluster,
        { kind: "outer-dests", pipelineId: pipeline.id, index: 0 },
        "vertical",
        "dest"
      );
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
        this.renderDropSlot(
          destCluster,
          { kind: "outer-dests", pipelineId: pipeline.id, index: destIdx + 1 },
          "vertical",
          "dest"
        );
      });
      if (editable) {
        const moreOpts = getSaveDestinationOptions(pipeline, priorBindings);
        if (moreOpts.length > 0) {
          this.makeAddMoreBtn(
            destCluster,
            "langscape-f-add-dest-btn",
            "data-add-dest",
            t("lash.visual.addSave"),
            this.addingDestFor === pipeline.id,
            () => {
              const next = this.addingDestFor === pipeline.id ? null : pipeline.id;
              this.clearSubPickers();
              this.addingDestFor = next;
              this.render();
            }
          );
        }
        if (this.addingDestFor === pipeline.id && moreOpts.length > 0) {
          const group = container.createDiv({ cls: "langscape-f-next-group langscape-f-add-dest-choices" });
          for (const opt of moreOpts) {
            this.makeOptionBtn(group, "langscape-f-opt-dest", opt.icon, t(opt.labelKey), "data-next-action", opt.id, () => {
              this.addingDestFor = null;
              this.applyOuterNextStep(pipeline, opt.id, priorBindings);
            });
          }
        }
      }
    } else if (this.clipboard && canDropOnTarget(this.clipboard, { kind: "outer-dests", pipelineId: pipeline.id, index: 0 }, this.script)) {
      this.renderArrow(container);
      this.renderDropSlot(
        container,
        { kind: "outer-dests", pipelineId: pipeline.id, index: 0 },
        "vertical",
        "dest",
        t("lash.visual.dropHere")
      );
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
    stepIndex: number,
    hasBase: boolean,
    editable: boolean
  ): void {
    const mouth = cblock.createDiv({ cls: "langscape-c-mouth" });

    this.renderDropSlot(
      mouth,
      { kind: "inner-flows", pipelineId: pipeline.id, stepIndex, index: 0 },
      "horizontal",
      "action",
      t("lash.visual.dropHere")
    );

    flows.forEach((flow, flowIdx) => {
      const rowWrap = mouth.createDiv({
        cls: `langscape-c-inner-row${editable ? "" : " is-readonly-row"}`,
      });
      this.markSelectable(rowWrap, innerFlowSelectKey(pipeline.id, stepIndex, flow.id), "row");
      const flowRow = rowWrap.createDiv({ cls: "langscape-f-row" });

      if (!flow.source) {
        const showedDrop = this.renderDropSlot(
          flowRow,
          { kind: "inner-source", pipelineId: pipeline.id, stepIndex, flowId: flow.id },
          "card",
          "input",
          t("lash.visual.dropHere")
        );
        if (editable) {
          this.renderInnerSourcePicker(flowRow, flow, hasBase);
        } else if (!showedDrop) {
          flowRow.createSpan({
            cls: "langscape-v-unselected-empty",
            text: t("lash.visual.chooseSourceProperty"),
          });
        }
      } else {
        this.renderInnerSourceChip(flowRow, flow, pipeline, pipelineIndex, stepIndex, editable);
        this.renderDropSlot(
          flowRow,
          { kind: "inner-source", pipelineId: pipeline.id, stepIndex, flowId: flow.id },
          "vertical",
          "input"
        );

        if (this.clipboard && canDropOnTarget(this.clipboard, { kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 }, this.script)) {
          if (flow.stages.length === 0) this.renderArrow(flowRow);
          this.renderDropSlot(
            flowRow,
            { kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 },
            "vertical",
            "action"
          );
        }

        flow.stages.forEach((stage, stageIdx) => {
          this.renderArrow(flowRow);
          this.renderInnerStageChip(flowRow, flow, stage, stageIdx, pipeline.id, pipelineIndex, stepIndex, editable);
          this.renderDropSlot(
            flowRow,
            { kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: stageIdx + 1 },
            "vertical",
            "action"
          );
        });

        if (flow.destinations.length > 0) {
          if (editable) {
            const innerActionOpts = getInnerTransformStepOptions(flow);
            if (innerActionOpts.length > 0) {
              if (flow.stages.length === 0) this.renderArrow(flowRow);
              this.makeAddMoreBtn(
                flowRow,
                "langscape-f-add-action-btn",
                "data-add-inner-stage",
                t("lash.visual.addAction"),
                this.addingInnerStageFor === flow.id,
                () => {
                  const next = this.addingInnerStageFor === flow.id ? null : flow.id;
                  this.clearSubPickers();
                  this.addingInnerStageFor = next;
                  this.render();
                }
              );
            }
          }

          this.renderArrow(flowRow);
          const destCluster = flowRow.createDiv({ cls: "langscape-f-cluster" });
          this.renderDropSlot(
            destCluster,
            { kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 },
            "vertical",
            "dest"
          );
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
              stepIndex,
              editable
            );
            this.renderDropSlot(
              destCluster,
              { kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: destIdx + 1 },
              "vertical",
              "dest"
            );
          });
          if (editable) {
            const moreInner = getInnerSaveDestinationOptions(flow);
            if (moreInner.length > 0) {
              this.makeAddMoreBtn(
                destCluster,
                "langscape-f-add-dest-btn",
                "data-add-inner-dest",
                t("lash.visual.addSave"),
                this.addingInnerDestFor === flow.id,
                () => {
                  const next = this.addingInnerDestFor === flow.id ? null : flow.id;
                  this.clearSubPickers();
                  this.addingInnerDestFor = next;
                  this.render();
                }
              );
            }
            if (this.addingInnerStageFor === flow.id) {
              const group = flowRow.createDiv({ cls: "langscape-f-next-group" });
              for (const opt of getInnerTransformStepOptions(flow)) {
                this.makeOptionBtn(group, "langscape-f-opt-action", opt.icon, t(opt.labelKey), "data-inner-next", opt.id, () => {
                  this.addingInnerStageFor = null;
                  this.applyInnerNextStep(flow, opt.id);
                });
              }
            }
            if (this.addingInnerDestFor === flow.id && moreInner.length > 0) {
              const group = flowRow.createDiv({ cls: "langscape-f-next-group" });
              for (const opt of moreInner) {
                this.makeOptionBtn(group, "langscape-f-opt-dest", opt.icon, t(opt.labelKey), "data-inner-next", opt.id, () => {
                  this.addingInnerDestFor = null;
                  this.applyInnerNextStep(flow, opt.id);
                });
              }
            }
          }
        } else if (this.clipboard && canDropOnTarget(this.clipboard, { kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 }, this.script)) {
          this.renderArrow(flowRow);
          this.renderDropSlot(
            flowRow,
            { kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 },
            "vertical",
            "dest",
            t("lash.visual.dropHere")
          );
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

      this.renderDropSlot(
        mouth,
        { kind: "inner-flows", pipelineId: pipeline.id, stepIndex, index: flowIdx + 1 },
        "horizontal",
        "action",
        t("lash.visual.dropHere")
      );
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
      this.makeOptionBtn(group, "langscape-f-opt-input", c.icon, c.label, "data-inner-source", c.id, c.onClick);
    }
  }

  private renderInnerSourceChip(
    parent: HTMLElement,
    flow: VisualPropertyFlow,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    stepIndex: number,
    editable: boolean
  ): void {
    const source = flow.source!;
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-input" });
    this.markSelectable(chip, innerSourceSelectKey(pipeline.id, stepIndex, flow.id), "chip");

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
    pipelineId: string,
    pipelineIndex: number,
    stepIndex: number,
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-action" });
    this.markSelectable(chip, innerStageSelectKey(pipelineId, stepIndex, flow.id, stageIdx), "chip");

    switch (stage.kind) {
      case "lsc":
        this.makeLscPill(chip, stage.file, editable, (chosen) => {
          stage.file = chosen;
          this.commitStructuralChange();
        });
        break;
      case "lexer":
        this.renderLexerChipBody(chip, stage, pipelineIndex, editable);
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
      this.makeOptionBtn(
        group,
        opt.category === "save" ? "langscape-f-opt-dest" : "langscape-f-opt-action",
        opt.icon,
        t(opt.labelKey),
        "data-inner-next",
        opt.id,
        () => this.applyInnerNextStep(flow, opt.id)
      );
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
      case "lexer": {
        const defaultFolder = this.vaultData?.folders[0] ?? "";
        flow.stages.push({
          id: nextVisualId("ms"),
          kind: "lexer",
          folder: defaultFolder,
          keyProperty: "gloss",
          valueFolder: defaultFolder,
          valueProperty: "word",
        });
        break;
      }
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
    stepIndex: number,
    editable: boolean
  ): void {
    const chip = parent.createDiv({ cls: "langscape-f-chip langscape-f-chip-dest" });
    this.markSelectable(chip, innerDestSelectKey(pipeline.id, stepIndex, flow.id, destIdx), "chip");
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
      this.makeOptionBtn(grid, "langscape-f-opt-input", choice.icon, choice.label, "data-source-kind", choice.id, choice.onClick);
    }

    // On a fresh blank block, allow starting directly with a zero-argument Script (.lash) action!
    if (!appending) {
      grid.createSpan({ cls: "langscape-f-next-sep", attr: { "aria-hidden": "true" } });
      this.makeOptionBtn(grid, "langscape-f-opt-action", "terminal", t("lash.visual.step.lash"), "data-start-action", "lash", () => {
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
    this.markSelectable(chip, outerSourceSelectKey(pipeline.id, srcIdx), "chip");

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
    this.markSelectable(chip, outerStepSelectKey(pipeline.id, stepIdx), "chip");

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
        this.renderLexerChipBody(chip, step, pipelineIndex, editable);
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
      this.makeOptionBtn(
        group,
        opt.category === "save" ? "langscape-f-opt-dest" : "langscape-f-opt-action",
        opt.icon,
        t(opt.labelKey),
        "data-next-action",
        opt.id,
        () => this.applyOuterNextStep(pipeline, opt.id, priorBindings)
      );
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
      case "lsc":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lsc",
          file: this.vaultData?.lscFiles.length === 1 ? this.vaultData.lscFiles[0] : "",
        });
        break;
      case "lexer": {
        const defaultFolder = this.vaultData?.folders[0] ?? "";
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lexer",
          folder: defaultFolder,
          keyProperty: "gloss",
          valueFolder: defaultFolder,
          valueProperty: "word",
        });
        break;
      }
      case "lash":
        pipeline.steps.push({
          id: nextVisualId("s"),
          kind: "lash",
          script: this.vaultData?.lashFiles?.length === 1 ? this.vaultData.lashFiles[0] : "",
          args: [],
        });
        break;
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
    this.markSelectable(chip, outerDestSelectKey(pipeline.id, destIdx), "chip");

    switch (dest.kind) {
      case "in-place":
        setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "refresh-cw");
        chip.createSpan({ text: t("lash.visual.dest.inPlace") });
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
          this.addChipRemove(parent, () => {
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
    createArrow(parent);
  }

  private makeAddMoreBtn(
    parent: HTMLElement,
    cls: string,
    dataAttr: string,
    label: string,
    active: boolean,
    onToggle: () => void
  ): HTMLButtonElement {
    return createAddMoreBtn(parent, cls, dataAttr, label, active, onToggle);
  }

  private makeOptionBtn(
    parent: HTMLElement,
    variantCls: string,
    icon: string,
    label: string,
    dataAttr: string,
    dataValue: string,
    onClick: () => void
  ): HTMLButtonElement {
    return createOptionBtn(parent, variantCls, icon, label, dataAttr, dataValue, onClick);
  }

  private renderLexerChipBody(
    chip: HTMLElement,
    lexer: { folder: string; keyProperty: string; valueFolder?: string; valueProperty: string },
    pipelineIndex: number,
    editable: boolean
  ): void {
    const outFolder = lexer.valueFolder ?? lexer.folder;
    setIcon(chip.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }), "book-open");
    const inFolderPill = this.makeFolderPill(chip, lexer.folder, false, editable, (chosen) => {
      lexer.folder = chosen;
      lexer.valueFolder = chosen;
      this.commitStructuralChange();
    });
    inFolderPill.dataset.lexerFolder = "input";
    chip.createSpan({ cls: "langscape-v-colon", text: ":" });
    this.makePropertyPillForFolder(chip, lexer.keyProperty, "gloss", lexer.folder, pipelineIndex, editable, (chosen) => {
      lexer.keyProperty = chosen;
      this.commitStructuralChange();
    });
    chip.createSpan({ cls: "langscape-f-mini-arrow", text: "→" });
    const outFolderPill = this.makeFolderPill(chip, outFolder, false, editable, (chosen) => {
      lexer.valueFolder = chosen;
      this.commitStructuralChange();
    });
    outFolderPill.dataset.lexerFolder = "output";
    chip.createSpan({ cls: "langscape-v-colon", text: ":" });
    this.makePropertyPillForFolder(chip, lexer.valueProperty, "word", outFolder, pipelineIndex, editable, (chosen) => {
      lexer.valueProperty = chosen;
      this.commitStructuralChange();
    });
  }

  private addChipRemove(chip: HTMLElement, onRemove: () => void): void {
    appendChipRemove(chip, this.readOnly, onRemove);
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
    createArgPicker(parent, currentIndex, this.vaultData?.args, editable, onChange);
  }

  private makePickerPill(opts: {
    parent: HTMLElement;
    cls: string;
    icon: string;
    label: string;
    isEmpty: boolean;
    editable: boolean;
    title: string;
    placeholder: string;
    allowCustom: boolean;
    initialValue: string;
    getOptions: (data: LashCompletionData) => PathOption[];
    onPick: (chosen: string) => void;
  }): HTMLElement {
    return createPickerPill({
      ...opts,
      loadVaultData: () => this.loadVaultData(),
    });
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
    return this.makePickerPill({
      parent,
      cls: "langscape-v-pill-folder",
      icon: "folder",
      label,
      isEmpty,
      editable,
      title: t("lash.visual.chooseFolder"),
      placeholder: t("lash.visual.chooseFolder"),
      allowCustom,
      initialValue: allowCustom && !isEmpty && !isRoot ? current : "",
      getOptions: (data) => [
        { path: "/", kind: "folder", icon: "folder", detail: t("lash.visual.vaultRoot") },
        ...data.folders.map((folder): PathOption => ({ path: folder, kind: "folder", icon: "folder" })),
      ],
      onPick: (chosen) => {
        const trimmed = chosen.trim();
        onPick(trimmed === "/" ? "/" : trimmed.replace(/^\/+|\/+$/g, ""));
      },
    });
  }

  private makeNotePill(
    parent: HTMLElement,
    current: string,
    allowCustom: boolean,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    return this.makePickerPill({
      parent,
      cls: "",
      icon: "file-text",
      label: current || (allowCustom ? t("lash.visual.chooseFile") : t("lash.visual.chooseNote")),
      isEmpty: !current,
      editable,
      title: t("lash.visual.chooseNote"),
      placeholder: t("lash.visual.chooseNote"),
      allowCustom: true,
      initialValue: current,
      getOptions: (data) =>
        data.mdFiles.map((file): PathOption => ({ path: file, kind: "file", icon: "file-text" })),
      onPick: (chosen) => {
        const cleaned = chosen.trim();
        onPick(allowCustom && cleaned && !/\.md$/i.test(cleaned) ? `${cleaned}.md` : cleaned);
      },
    });
  }

  private makeLscPill(
    parent: HTMLElement,
    current: string,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    return this.makePickerPill({
      parent,
      cls: "langscape-v-pill-stage",
      icon: "file-code",
      label: current || t("lash.visual.chooseLsc"),
      isEmpty: !current,
      editable,
      title: t("lash.visual.chooseLsc"),
      placeholder: t("lash.visual.chooseLsc"),
      allowCustom: true,
      initialValue: current,
      getOptions: (data) =>
        data.lscFiles.map((file): PathOption => ({ path: file, kind: "file", icon: "file-code" })),
      onPick: (chosen) => onPick(chosen.trim()),
    });
  }

  private makeLashPill(
    parent: HTMLElement,
    current: string,
    editable: boolean,
    onPick: (path: string) => void
  ): HTMLElement {
    return this.makePickerPill({
      parent,
      cls: "langscape-v-pill-stage",
      icon: "terminal",
      label: current || t("lash.visual.chooseLash"),
      isEmpty: !current,
      editable,
      title: t("lash.visual.chooseLash"),
      placeholder: t("lash.visual.chooseLash"),
      allowCustom: true,
      initialValue: current,
      getOptions: (data) =>
        (data.lashFiles ?? []).map((file): PathOption => ({ path: file, kind: "file", icon: "terminal" })),
      onPick: (chosen) => onPick(chosen.trim()),
    });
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
    return this.makePropertyPillFromHints(
      parent,
      current,
      placeholder,
      collectPipelinePropertyHints(pipeline),
      pipelineIndex,
      editable,
      onPick
    );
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
    hints: readonly PropertyHint[],
    pipelineIndex: number,
    editable: boolean,
    onPick: (prop: string) => void
  ): HTMLElement {
    return this.makePickerPill({
      parent,
      cls: "langscape-v-pill-prop",
      icon: "tag",
      label: current || placeholder,
      isEmpty: !current,
      editable,
      title: placeholder,
      placeholder,
      allowCustom: true,
      initialValue: current,
      getOptions: (data) => collectPropertyOptions(data, this.script, hints, pipelineIndex),
      onPick: (chosen) => onPick(chosen.trim()),
    });
  }

  private makeTextField(
    parent: HTMLElement,
    value: string,
    placeholder: string,
    editable: boolean,
    monospace: boolean,
    onInput: (value: string) => void
  ): HTMLElement {
    return createTextField(parent, value, placeholder, editable, monospace, onInput, () => {
      this.endInlineGroup();
    });
  }

  private makeIconBtn(
    parent: HTMLElement,
    icon: string,
    label: string,
    disabled: boolean,
    onClick: () => void
  ): HTMLButtonElement {
    return createIconBtn(parent, icon, label, this.readOnly || disabled, onClick);
  }
}
