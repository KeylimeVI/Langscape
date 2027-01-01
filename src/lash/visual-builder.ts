import { setIcon } from "obsidian";
import { t } from "../i18n";
import type { PathOption } from "../ui/path-picker";
import type { LashCompletionData } from "./autocomplete";
import {
  applyDropToScript,
  applyMoveToScript,
  buildClipboardFromSelection,
  canDropOnTarget,
  canMoveToTarget,
  deleteSelectedFromScript,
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
  copyTextToClipboard,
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
  lashToVisual,
  nextVisualId,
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
  /** Read the named rules to offer for a .lsc stage; throws when the file cannot be read. */
  readLscRules?: (path: string) => Promise<readonly string[]>;
  onChange: (result: VisualCompileResult, script: VisualScript) => void;
  onSwitchToCode: () => void;
  onPreview?: () => void;
}

const MAX_UNDO_HISTORY = 100;
const DRAG_THRESHOLD = 6;
const DROP_MAGNET_RADIUS = 44;

let sharedVisualClipboard: VisualClipboardPayload | null = null;
let sharedCopiedLashText: string | null = null;

export function clearSharedVisualClipboard(): void {
  sharedVisualClipboard = null;
  sharedCopiedLashText = null;
}

const INTERACTIVE_CONTROL_SELECTOR = [
  "input",
  "textarea",
  "select",
  "summary",
  ".langscape-v-code-dropdown",
  ".langscape-v-chip-remove",
  ".langscape-v-icon-btn",
  ".langscape-v-rule-btn",
  ".langscape-f-add-more-btn",
  ".langscape-f-option-btn",
  ".langscape-v-inline-add-btn",
  ".langscape-v-add-pipeline-btn",
  ".langscape-v-selection-actions",
  ".langscape-path-popover",
].join(", ");

interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

interface SelectableEntry {
  el: HTMLElement;
  level: "chip" | "row" | "pipeline";
}

function distanceToRect(px: number, py: number, rect: RectBox): number {
  const dx = px < rect.left ? rect.left - px : px > rect.right ? px - rect.right : 0;
  const dy = py < rect.top ? rect.top - py : py > rect.bottom ? py - rect.bottom : 0;
  return Math.hypot(dx, dy);
}

function rectsIntersect(a: RectBox, b: RectBox): boolean {
  return a.left <= b.right && a.right >= b.left && a.top <= b.bottom && a.bottom >= b.top;
}

function rectContains(outer: RectBox, inner: RectBox): boolean {
  return (
    inner.left >= outer.left &&
    inner.right <= outer.right &&
    inner.top >= outer.top &&
    inner.bottom <= outer.bottom
  );
}

export class LashVisualBuilder {
  private readonly root: HTMLElement;
  private script: VisualScript = { pipelines: [createEmptyPipeline()] };
  private parseError: { line?: number; message: string } | null = null;
  private readOnly = false;
  private vaultData: LashCompletionData | null = null;
  private footerElements = new Map<string, HTMLElement>();
  private openCodeIds = new Set<string>();
  private rulePopover: { el: HTMLElement; anchor: HTMLElement; close: () => void } | null = null;

  // Block focus & sub-pickers
  private selectedPipelineId: string | null = null;
  private addingSourceFor: string | null = null;
  private addingStepFor: string | null = null;
  private addingDestFor: string | null = null;
  private addingInnerStageFor: string | null = null;
  private addingInnerDestFor: string | null = null;

  // Right-click & cursor marquee selection, floating cursor actions, drag-and-drop, & copy ghost
  private selectedElements = new Set<string>();
  private elementNodes = new Map<string, SelectableEntry>();
  private selectionActionsEl: HTMLElement | null = null;
  private selectionAnchor: { x: number; y: number } | null = null;
  private marqueeState: {
    startX: number;
    startY: number;
    active: boolean;
    boxEl: HTMLElement | null;
  } | null = null;
  private clipboard: VisualClipboardPayload | null = null;
  private ghostEl: HTMLElement | null = null;
  private bottomActionsBar: HTMLElement | null = null;
  private dropSlots = new Map<string, { el: HTMLElement; target: VisualDropTarget }>();
  private activeDropId: string | null = null;
  private dropIdCounter = 0;
  private lastPointerX = 120;
  private lastPointerY = 120;
  private suppressNextClick = false;
  private suppressNextClickTimer: number | null = null;
  private dragState: {
    startX: number;
    startY: number;
    active: boolean;
    sourceKeys: Set<string>;
    payload: VisualClipboardPayload;
  } | null = null;

  // Undo / redo history
  private undoStack: string[] = [];
  private redoStack: string[] = [];
  private lastSnapshot = "";
  private inlineGroupActive = false;
  private inlineGroupTimer: number | null = null;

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
    return this.clipboard !== null || !!this.dragState?.active;
  }

  hasCopiedPayload(): boolean {
    return sharedVisualClipboard !== null;
  }

  hasCopiedPipeline(): boolean {
    return sharedVisualClipboard?.kind === "pipelines" && sharedVisualClipboard.items.length > 0;
  }

  copySelection(): boolean {
    if (this.readOnly || this.parseError || !this.selectedElements.size) return false;
    const payload = buildClipboardFromSelection(this.script, this.selectedElements);
    if (!payload) return false;
    this.storeSharedClipboard(payload);
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearSubPickers();
    this.enterGhostMode(payload);
    return true;
  }

  paste(pastedText?: string): boolean {
    if (this.readOnly || this.parseError) return false;
    const trimmedText = pastedText?.trim() ?? "";

    const parseTextPipelines = (code: string): VisualPipeline[] | null => {
      if (!code) return null;
      try {
        const parsed = lashToVisual(code);
        const nonEmpty = parsed.pipelines.filter((p) => !isPipelineEmpty(p));
        return nonEmpty.length > 0 ? nonEmpty.map(deepClonePipeline) : null;
      } catch {
        return null;
      }
    };

    let incomingPipelines: VisualPipeline[] | null = null;
    if (trimmedText && trimmedText !== sharedCopiedLashText) {
      incomingPipelines = parseTextPipelines(trimmedText);
    }
    if (
      !incomingPipelines &&
      sharedVisualClipboard?.kind === "pipelines" &&
      sharedVisualClipboard.items.length > 0
    ) {
      incomingPipelines = sharedVisualClipboard.items.map(deepClonePipeline);
    }
    if (!incomingPipelines && trimmedText) {
      incomingPipelines = parseTextPipelines(trimmedText);
    }

    if (incomingPipelines && incomingPipelines.length > 0) {
      this.clearSuppressNextClick();
      this.clearMarquee();
      this.clearDragOnly();
      this.clearGhostOnly();
      this.selectedElements.clear();
      this.selectionAnchor = null;
      this.removeSelectionActions();
      this.clearSubPickers();

      if (isFreshBlankScript(this.script)) {
        this.script.pipelines = incomingPipelines;
      } else {
        const selectedIdx = this.selectedPipelineId
          ? this.script.pipelines.findIndex((p) => p.id === this.selectedPipelineId)
          : -1;
        if (selectedIdx >= 0) {
          this.script.pipelines.splice(selectedIdx + 1, 0, ...incomingPipelines);
        } else {
          this.script.pipelines.push(...incomingPipelines);
        }
      }
      this.selectedPipelineId = incomingPipelines[0].id;
      this.commitStructuralChange();
      return true;
    }

    if (sharedVisualClipboard && sharedVisualClipboard.kind !== "pipelines") {
      this.selectedElements.clear();
      this.selectionAnchor = null;
      this.removeSelectionActions();
      this.clearMarquee();
      this.clearDragOnly();
      this.clearSubPickers();
      this.enterGhostMode(sharedVisualClipboard);
      return true;
    }

    return false;
  }

  deleteSelection(): boolean {
    if (this.readOnly || this.parseError || !this.selectedElements.size) return false;
    const keys = new Set(this.selectedElements);
    const changed = deleteSelectedFromScript(this.script, keys);
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
    this.clearMarquee();
    this.clearDragOnly();
    if (!changed) {
      this.syncSelectionVisuals();
      return false;
    }
    if (
      this.selectedPipelineId &&
      !this.script.pipelines.some((p) => p.id === this.selectedPipelineId)
    ) {
      this.selectedPipelineId = isFreshBlankScript(this.script)
        ? this.script.pipelines[0].id
        : null;
    }
    this.clearSubPickers();
    this.commitStructuralChange();
    return true;
  }

  cancelGhost(): boolean {
    if (this.marqueeState?.active) {
      this.clearMarquee();
      this.syncSelectionVisuals();
      return true;
    }
    if (this.dragState?.active) {
      this.clearDragOnly();
      this.render();
      return true;
    }
    if (!this.clipboard) return false;
    this.clearGhostOnly();
    this.render();
    return true;
  }

  clearElementSelection(): boolean {
    if (!this.selectedElements.size) return false;
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.syncSelectionVisuals();
    return true;
  }

  cancelGhostOrSelection(): boolean {
    if (this.cancelGhost()) return true;
    return this.clearElementSelection();
  }

  setScript(script: VisualScript, resetHistory = false): void {
    this.endInlineGroup();
    this.clearSuppressNextClick();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearGhostOnly();
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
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
    this.clearSuppressNextClick();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearGhostOnly();
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
    this.parseError = error;
    this.render();
  }

  setReadOnly(readOnly: boolean): void {
    if (this.readOnly === readOnly) return;
    this.readOnly = readOnly;
    if (readOnly) {
      this.clearSuppressNextClick();
      this.clearMarquee();
      this.clearDragOnly();
      this.clearGhostOnly();
      this.selectedElements.clear();
      this.selectionAnchor = null;
      this.removeSelectionActions();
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
    this.clearSuppressNextClick();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearGhostOnly();
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
    const prev = this.undoStack.pop()!;
    this.redoStack.push(this.lastSnapshot);
    this.applyHistorySnapshot(prev);
    return true;
  }

  redo(): boolean {
    if (this.readOnly || this.parseError || !this.redoStack.length) return false;
    this.endInlineGroup();
    this.clearSuppressNextClick();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearGhostOnly();
    this.selectedElements.clear();
    this.selectionAnchor = null;
    this.removeSelectionActions();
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
    this.clearSuppressNextClick();
    this.clearMarquee();
    this.clearDragOnly();
    this.clearGhostOnly();
    this.closeRulePopover();
    this.removeSelectionActions();
    this.root.removeEventListener("mousemove", this.onCanvasMouseMove);
    this.root.removeEventListener("mousedown", this.onCanvasMouseDown);
    this.root.removeEventListener("contextmenu", this.onCanvasContextMenu);
    this.root.removeEventListener("click", this.onCanvasClickCapture, true);
    this.root.remove();
  }

  private clearSuppressNextClick(): void {
    this.suppressNextClick = false;
    if (this.suppressNextClickTimer !== null) {
      window.clearTimeout(this.suppressNextClickTimer);
      this.suppressNextClickTimer = null;
    }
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
      window.clearTimeout(this.inlineGroupTimer);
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
      if (this.inlineGroupTimer !== null) window.clearTimeout(this.inlineGroupTimer);
      this.inlineGroupTimer = window.setTimeout(() => {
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
  // Right-Click Selection, Floating Cursor Actions, Drag-and-Drop, & Ghost
  // --------------------------------------------------------------------------

  private storeSharedClipboard(payload: VisualClipboardPayload): void {
    sharedVisualClipboard = payload;
    if (payload.kind === "pipelines" && payload.items.length > 0) {
      const compiled = visualToLash({ pipelines: payload.items }).source.trim();
      sharedCopiedLashText = compiled || null;
      if (compiled) {
        void copyTextToClipboard(compiled, this.root.ownerDocument);
      }
    } else {
      sharedCopiedLashText = null;
    }
  }

  private copyPipelineBlock(pipeline: VisualPipeline, buttonEl: HTMLButtonElement): void {
    if (this.readOnly || this.parseError || isPipelineEmpty(pipeline)) return;
    const payload: VisualClipboardPayload = {
      kind: "pipelines",
      items: [deepClonePipeline(pipeline)],
    };
    this.storeSharedClipboard(payload);
    this.syncPasteStepButton();
    buttonEl.classList.add("is-copied");
    setIcon(buttonEl, "check");
    window.setTimeout(() => {
      if (!buttonEl.isConnected) return;
      buttonEl.classList.remove("is-copied");
      setIcon(buttonEl, "copy");
    }, 1200);
  }

  private syncPasteStepButton(): void {
    if (!this.bottomActionsBar || !this.root.contains(this.bottomActionsBar)) return;
    const existing = this.bottomActionsBar.querySelector<HTMLButtonElement>(
      '[data-action="paste-pipeline"]'
    );
    const canPaste = !this.readOnly && !this.parseError && this.hasCopiedPipeline();
    if (!canPaste) {
      existing?.remove();
      return;
    }
    if (existing) return;
    const pasteBtn = this.bottomActionsBar.createEl("button", {
      cls: "langscape-v-add-pipeline-btn langscape-v-paste-pipeline-btn",
      attr: { type: "button", "data-action": "paste-pipeline" },
    });
    setIcon(pasteBtn.createSpan({ attr: { "aria-hidden": "true" } }), "clipboard-paste");
    pasteBtn.createSpan({ text: t("lash.visual.pastePipeline") });
    pasteBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      this.paste();
    });
  }

  private getActivePayload(): VisualClipboardPayload | null {
    if (this.dragState?.active) return this.dragState.payload;
    return this.clipboard;
  }

  private canAcceptDropTarget(target: VisualDropTarget): boolean {
    if (this.readOnly || this.parseError) return false;
    if (this.dragState?.active) {
      return canMoveToTarget(this.script, this.dragState.sourceKeys, this.dragState.payload, target);
    }
    if (this.clipboard) {
      return canDropOnTarget(this.clipboard, target, this.script);
    }
    return false;
  }

  private isEmptyPipelineKey(key: string): boolean {
    if (!key.startsWith("p:")) return false;
    const pipeline = this.script.pipelines.find((p) => p.id === key.slice(2));
    return !!pipeline && isPipelineEmpty(pipeline);
  }

  private closeOpenPathPickers(): void {
    const doc = this.root.ownerDocument;
    for (const popover of [...doc.querySelectorAll<HTMLElement>(".langscape-path-popover")]) {
      const search = popover.querySelector<HTMLInputElement>(".langscape-path-search");
      if (search) {
        search.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
      } else {
        popover.remove();
      }
    }
  }

  private anchorFromEventOrElement(event: MouseEvent, el: HTMLElement): { x: number; y: number } {
    if (event.clientX !== 0 || event.clientY !== 0) {
      return { x: event.clientX, y: event.clientY };
    }
    return this.anchorFromElement(el);
  }

  private anchorFromElement(el: HTMLElement): { x: number; y: number } {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 || rect.height > 0) {
      return { x: rect.right, y: rect.top };
    }
    return { x: this.lastPointerX, y: this.lastPointerY };
  }

  private readonly onCanvasMouseMove = (event: MouseEvent): void => {
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
  };

  private readonly onCanvasContextMenu = (event: MouseEvent): void => {
    if (this.clipboard || this.dragState?.active) {
      event.preventDefault();
      this.cancelGhost();
      return;
    }
    if (this.readOnly || this.parseError) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target || target.closest(INTERACTIVE_CONTROL_SELECTOR)) return;

    const selectable = target.closest<HTMLElement>("[data-selectable-key]");
    const key = selectable?.dataset.selectableKey;
    if (!selectable || !key) {
      if (this.selectedElements.size > 0) {
        this.clearElementSelection();
      }
      return;
    }
    if (selectable.dataset.selectLevel === "pipeline" && this.isEmptyPipelineKey(key)) {
      return;
    }

    event.preventDefault();
    event.stopPropagation();
    this.closeOpenPathPickers();
    this.selectSingleElement(key, this.anchorFromEventOrElement(event, selectable));
  };

  private readonly onCanvasClickCapture = (event: MouseEvent): void => {
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (this.suppressNextClick) {
      this.clearSuppressNextClick();
      event.preventDefault();
      event.stopPropagation();
      return;
    }
    if (this.clipboard) {
      const directSlot = target?.closest<HTMLElement>("[data-drop-id]");
      const dropId = directSlot?.dataset.dropId ?? this.activeDropId;
      event.preventDefault();
      event.stopPropagation();
      if (dropId) {
        this.commitDrop(dropId, event.shiftKey);
      } else {
        this.cancelGhost();
      }
      return;
    }
  };

  private readonly onCanvasMouseDown = (event: MouseEvent): void => {
    this.clearSuppressNextClick();
    if (event.button !== 0 || this.readOnly || this.parseError || this.clipboard) return;
    const target = event.target instanceof HTMLElement ? event.target : null;
    if (!target || target.closest(INTERACTIVE_CONTROL_SELECTOR)) return;

    // 1. Dragging the grabable section header top bar reorders the section
    const headerHandle = target.closest<HTMLElement>("[data-drag-pipeline-key]");
    const pipelineDragKey = headerHandle?.dataset.dragPipelineKey;
    if (pipelineDragKey) {
      if (this.script.pipelines.length <= 1 && this.isEmptyPipelineKey(pipelineDragKey)) return;
      const sourceKeys = new Set([pipelineDragKey]);
      const payload = buildClipboardFromSelection(this.script, sourceKeys);
      if (!payload) return;
      this.startPendingDrag(event, sourceKeys, payload);
      return;
    }

    // 2. Dragging a pipeline element chip or C-block row moves that element (or active cursor-selected group)
    const selectable = target.closest<HTMLElement>("[data-selectable-key]");
    const dragKey = selectable?.dataset.selectableKey;
    const dragLevel = selectable?.dataset.selectLevel;
    if (dragKey && (dragLevel === "chip" || dragLevel === "row")) {
      const sourceKeys = this.selectedElements.has(dragKey)
        ? new Set(this.selectedElements)
        : new Set([dragKey]);
      const payload = buildClipboardFromSelection(this.script, sourceKeys);
      if (!payload) return;
      this.startPendingDrag(event, sourceKeys, payload);
      return;
    }

    // 3. Dragging on empty canvas or empty space inside a section starts cursor marquee selection
    this.clearMarquee();
    this.marqueeState = {
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      boxEl: null,
    };
    const win = this.root.ownerDocument.defaultView ?? window;
    win.addEventListener("mousemove", this.onMarqueeMouseMove);
    win.addEventListener("mouseup", this.onMarqueeMouseUp);
  };

  private startPendingDrag(
    event: MouseEvent,
    sourceKeys: Set<string>,
    payload: VisualClipboardPayload
  ): void {
    this.clearDragOnly();
    this.dragState = {
      startX: event.clientX,
      startY: event.clientY,
      active: false,
      sourceKeys,
      payload,
    };
    const win = this.root.ownerDocument.defaultView ?? window;
    win.addEventListener("mousemove", this.onDragMouseMove);
    win.addEventListener("mouseup", this.onDragMouseUp);
  }

  private readonly onMarqueeMouseMove = (event: MouseEvent): void => {
    const state = this.marqueeState;
    if (!state) return;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    if (!state.active) {
      if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < DRAG_THRESHOLD) {
        return;
      }
      state.active = true;
      this.closeOpenPathPickers();
      this.removeSelectionActions();
      const doc = this.root.ownerDocument;
      doc.body.classList.add("langscape-v-selecting");
      state.boxEl = doc.body.createDiv({ cls: "langscape-v-marquee" });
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
    this.updateMarqueeSelection({ left, top, right, bottom });
  };

  private readonly onMarqueeMouseUp = (event: MouseEvent): void => {
    const wasActive = !!this.marqueeState?.active;
    this.clearMarquee();
    if (!wasActive) return;
    this.clearSuppressNextClick();
    this.suppressNextClick = true;
    this.suppressNextClickTimer = window.setTimeout(() => {
      this.suppressNextClick = false;
      this.suppressNextClickTimer = null;
    }, 0);
    if (this.selectedElements.size > 0) {
      this.selectionAnchor = { x: event.clientX, y: event.clientY };
    } else {
      this.selectionAnchor = null;
    }
    this.syncSelectionVisuals();
  };

  private clearMarquee(): void {
    const doc = this.root.ownerDocument;
    const win = doc.defaultView ?? window;
    win.removeEventListener("mousemove", this.onMarqueeMouseMove);
    win.removeEventListener("mouseup", this.onMarqueeMouseUp);
    doc.body.classList.remove("langscape-v-selecting");
    if (this.marqueeState?.boxEl) {
      this.marqueeState.boxEl.remove();
    }
    this.marqueeState = null;
  }

  private updateMarqueeSelection(marquee: RectBox): void {
    const hitChips = new Set<string>();
    const hitPipelines = new Set<string>();

    for (const [key, entry] of this.elementNodes.entries()) {
      const rect = entry.el.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) continue;
      if (entry.level === "chip") {
        if (rectsIntersect(marquee, rect)) {
          hitChips.add(key);
        }
      } else if (entry.level === "pipeline" && !this.isEmptyPipelineKey(key)) {
        if (rectContains(marquee, rect)) {
          hitPipelines.add(key);
        }
      }
    }

    const combined = new Set<string>();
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
      if (
        key.startsWith("if:") ||
        key.startsWith("is:") ||
        key.startsWith("ist:") ||
        key.startsWith("id:")
      ) {
        if (selectedCBlockPrefixes.some((prefix) => key.includes(prefix))) {
          combined.delete(key);
        }
      }
    }

    this.selectedElements = combined;
    this.syncSelectionVisuals();
  }

  private readonly onDragMouseMove = (event: MouseEvent): void => {
    const state = this.dragState;
    if (!state) return;
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    if (!state.active) {
      if (Math.hypot(event.clientX - state.startX, event.clientY - state.startY) < DRAG_THRESHOLD) {
        return;
      }
      state.active = true;
      this.closeOpenPathPickers();
      this.removeSelectionActions();
      this.clearSubPickers();

      const doc = this.root.ownerDocument;
      doc.body.classList.add("langscape-v-dragging");
      this.root.classList.add("is-dragging-element");

      const ghost = doc.body.createDiv({ cls: "langscape-v-ghost" });
      renderGhostPreview(ghost, state.payload, "move");
      this.ghostEl = ghost;
      this.positionGhost(event.clientX, event.clientY);

      const win = doc.defaultView ?? window;
      win.addEventListener("contextmenu", this.onGhostGlobalContextMenu);
      this.render();
    }

    this.positionGhost(event.clientX, event.clientY);
    this.updateActiveDropFromEvent(event);
  };

  private readonly onDragMouseUp = (event: MouseEvent): void => {
    const state = this.dragState;
    if (!state) return;
    if (!state.active) {
      this.clearDragOnly();
      return;
    }

    const target = event.target instanceof HTMLElement ? event.target : null;
    const directSlot = target?.closest<HTMLElement>("[data-drop-id]");
    const dropId = directSlot?.dataset.dropId ?? this.activeDropId;
    const slot = dropId ? this.dropSlots.get(dropId) : undefined;
    const { sourceKeys, payload } = state;

    this.clearDragOnly();
    this.clearSuppressNextClick();
    this.suppressNextClick = true;
    this.suppressNextClickTimer = window.setTimeout(() => {
      this.suppressNextClick = false;
      this.suppressNextClickTimer = null;
    }, 0);

    if (slot) {
      const result = applyMoveToScript(this.script, sourceKeys, payload, slot.target);
      if (result) {
        this.selectedElements.clear();
        this.selectionAnchor = null;
        if (result.targetPipelineId) {
          this.selectedPipelineId = result.targetPipelineId;
        }
        this.commitStructuralChange();
        return;
      }
    }
    this.render();
  };

  private clearDragOnly(): void {
    const doc = this.root.ownerDocument;
    const win = doc.defaultView ?? window;
    win.removeEventListener("mousemove", this.onDragMouseMove);
    win.removeEventListener("mouseup", this.onDragMouseUp);
    if (!this.clipboard) {
      win.removeEventListener("contextmenu", this.onGhostGlobalContextMenu);
    }
    doc.body.classList.remove("langscape-v-dragging");
    this.root.classList.remove("is-dragging-element");
    if (this.dragState?.active && this.ghostEl) {
      this.ghostEl.remove();
      this.ghostEl = null;
    }
    this.dragState = null;
    if (!this.clipboard) {
      this.activeDropId = null;
    }
  }

  private selectSingleElement(key: string, anchor?: { x: number; y: number }): void {
    if (this.selectedElements.size === 1 && this.selectedElements.has(key)) {
      this.selectedElements.clear();
      this.selectionAnchor = null;
    } else {
      this.selectedElements = new Set([key]);
      this.selectionAnchor = anchor ?? null;
    }
    this.syncSelectionVisuals();
  }

  private syncSelectionVisuals(): void {
    const selecting =
      !this.readOnly &&
      !this.parseError &&
      !this.getActivePayload() &&
      this.selectedElements.size > 0;

    for (const [key, entry] of this.elementNodes.entries()) {
      const isSelected = selecting && this.selectedElements.has(key);
      entry.el.classList.toggle("is-element-selected", isSelected);
    }

    this.updateSelectionActions();
  }

  private removeSelectionActions(): void {
    if (this.selectionActionsEl) {
      this.selectionActionsEl.remove();
      this.selectionActionsEl = null;
    }
  }

  private updateSelectionActions(): void {
    this.removeSelectionActions();
    if (
      this.readOnly ||
      this.parseError ||
      this.getActivePayload() ||
      this.marqueeState?.active ||
      this.selectedElements.size === 0
    ) {
      return;
    }

    const doc = this.root.ownerDocument;
    const cluster = doc.body.createDiv({
      cls: "langscape-v-selection-actions",
      attr: { role: "toolbar" },
    });
    cluster.addEventListener("mousedown", (event) => event.stopPropagation());
    cluster.addEventListener("click", (event) => event.stopPropagation());
    cluster.addEventListener("contextmenu", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });

    const copyLabel = t("lash.visual.copySelected");
    const copyBtn = cluster.createEl("button", {
      cls: "langscape-v-fab langscape-v-fab-copy",
      attr: {
        type: "button",
        "data-action": "copy-selection",
        "aria-label": copyLabel,
        title: copyLabel,
      },
    });
    setIcon(
      copyBtn.createSpan({ cls: "langscape-v-fab-icon", attr: { "aria-hidden": "true" } }),
      "copy"
    );
    copyBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (event.clientX || event.clientY) {
        this.lastPointerX = event.clientX;
        this.lastPointerY = event.clientY;
      } else if (this.selectionAnchor) {
        this.lastPointerX = this.selectionAnchor.x;
        this.lastPointerY = this.selectionAnchor.y;
      }
      this.copySelection();
    });

    const deleteLabel = t("lash.visual.deleteSelected");
    const deleteBtn = cluster.createEl("button", {
      cls: "langscape-v-fab langscape-v-fab-delete",
      attr: {
        type: "button",
        "data-action": "delete-selection",
        "aria-label": deleteLabel,
        title: deleteLabel,
      },
    });
    setIcon(
      deleteBtn.createSpan({ cls: "langscape-v-fab-icon", attr: { "aria-hidden": "true" } }),
      "trash-2"
    );
    deleteBtn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      this.deleteSelection();
    });

    this.selectionActionsEl = cluster;
    this.positionSelectionActions();
  }

  private positionSelectionActions(): void {
    if (!this.selectionActionsEl) return;
    const win = this.root.ownerDocument.defaultView ?? window;
    const anchor = this.selectionAnchor ?? { x: this.lastPointerX, y: this.lastPointerY };
    const maxX = Math.max(8, (win.innerWidth || 1200) - 80);
    const maxY = Math.max(8, (win.innerHeight || 800) - 44);
    const x = Math.min(Math.max(8, anchor.x + 12), maxX);
    const y = Math.min(Math.max(8, anchor.y - 14), maxY);
    this.selectionActionsEl.style.transform = `translate3d(${Math.round(x)}px, ${Math.round(y)}px, 0)`;
  }

  private markSelectable(
    el: HTMLElement,
    key: string,
    level: "chip" | "row" | "pipeline"
  ): void {
    el.dataset.selectableKey = key;
    el.dataset.selectLevel = level;
    this.elementNodes.set(key, { el, level });
    el.classList.toggle("is-element-selected", this.selectedElements.has(key));
    el.classList.toggle(
      "is-being-dragged",
      !!this.dragState?.active && this.dragState.sourceKeys.has(key)
    );
    if (!this.readOnly && (level === "chip" || level === "row")) {
      el.classList.add("is-draggable");
    }
  }

  private enterGhostMode(payload: VisualClipboardPayload): void {
    this.clearGhostOnly();
    this.suppressNextClick = false;
    this.clipboard = payload;
    this.root.classList.add("is-placing-ghost");

    const doc = this.root.ownerDocument;
    const ghost = doc.body.createDiv({ cls: "langscape-v-ghost" });
    renderGhostPreview(ghost, payload, "copy");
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
    if (!this.dragState?.active) {
      win.removeEventListener("contextmenu", this.onGhostGlobalContextMenu);
    }
    if (this.clipboard && this.ghostEl) {
      this.ghostEl.remove();
      this.ghostEl = null;
    }
    this.clipboard = null;
    if (!this.dragState?.active) {
      this.activeDropId = null;
    }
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

  private updateActiveDropFromEvent(event: MouseEvent): void {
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
  }

  private readonly onGhostMouseMove = (event: MouseEvent): void => {
    this.lastPointerX = event.clientX;
    this.lastPointerY = event.clientY;
    this.positionGhost(event.clientX, event.clientY);
    this.updateActiveDropFromEvent(event);
  };

  private readonly onGhostGlobalContextMenu = (event: MouseEvent): void => {
    if (!this.clipboard && !this.dragState?.active) return;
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
    if (!this.canAcceptDropTarget(target)) return false;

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
      if (!this.clipboard) return;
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
    this.closeRulePopover();
    const doc = this.root.ownerDocument;
    const active = doc.activeElement;
    const hadFocusInside = !!active && this.root.contains(active);

    this.root.empty();
    this.footerElements.clear();
    this.elementNodes.clear();
    this.bottomActionsBar = null;
    this.dropSlots.clear();
    this.activeDropId = null;
    this.dropIdCounter = 0;

    if (this.parseError) {
      this.removeSelectionActions();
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
      const pasteBar = this.root.createDiv({ cls: "langscape-v-add-pipeline-row" });
      this.bottomActionsBar = pasteBar;
      this.syncPasteStepButton();
    } else {
      const addBar = this.root.createDiv({ cls: "langscape-v-add-pipeline-row" });
      this.bottomActionsBar = addBar;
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
      this.syncPasteStepButton();
    }

    // Prune stale element selection keys after structural changes
    for (const key of [...this.selectedElements]) {
      if (!this.elementNodes.has(key)) this.selectedElements.delete(key);
    }
    if (this.selectedElements.size === 0) {
      this.selectionAnchor = null;
    }
    this.syncSelectionVisuals();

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

  // --------------------------------------------------------------------------
  // Outer Pipeline Card: Selection-Gated Vertical Flow + Scratch C-Block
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
      const dragHandle = header.createDiv({ cls: "langscape-v-pipeline-drag-handle" });
      const canDragSection = !this.readOnly && (multi || hasContent);
      if (canDragSection) {
        dragHandle.dataset.dragPipelineKey = pipelineSelectKey(pipeline.id);
        dragHandle.classList.add("is-draggable");
        dragHandle.setAttribute("title", t("lash.visual.dragSection"));
        setIcon(
          dragHandle.createSpan({ cls: "langscape-v-drag-grip", attr: { "aria-hidden": "true" } }),
          "grip-horizontal"
        );
      }
      if (multi) {
        dragHandle.createSpan({
          cls: "langscape-v-pipeline-badge",
          text: t("lash.visual.pipelineLabel", { index: index + 1 }),
        });
      }
      if (showControls) {
        const controls = header.createDiv({ cls: "langscape-v-pipeline-controls" });
        if (hasContent) {
          const copyBtn = this.makeIconBtn(controls, "copy", t("lash.visual.copyPipeline"), false, () => {
            this.copyPipelineBlock(pipeline, copyBtn);
          });
          copyBtn.dataset.action = "copy-pipeline";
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
      if (this.getActivePayload()) {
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
      } else if (!this.getActivePayload()) {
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
      return;
    }

    const cIndex = pipeline.steps.findIndex((s) => s.kind === "update-properties");
    if (cIndex < 0) {
      const row = parent.createDiv({ cls: "langscape-f-row" });
      this.renderSourcesCluster(row, pipeline, pipelineIndex, priorBindings, editable);
      this.renderAddSourceInlinePanel(row, pipeline, editable);
      this.renderStepListAndTail(row, pipeline, pipelineIndex, 0, priorBindings, editable);
      return;
    }

    // Scratch-style C-block
    const cStep = pipeline.steps[cIndex] as Extract<VisualStep, { kind: "update-properties" }>;
    const cblock = parent.createDiv({ cls: "langscape-c-block" });

    const topJaw = cblock.createDiv({ cls: "langscape-c-top langscape-f-row" });
    this.renderSourcesCluster(topJaw, pipeline, pipelineIndex, priorBindings, editable);
    this.renderAddSourceInlinePanel(topJaw, pipeline, editable);
    if (pipeline.sources.length > 0 && this.getActivePayload()) {
      this.renderDropSlot(
        topJaw,
        { kind: "outer-steps", pipelineId: pipeline.id, index: 0 },
        "horizontal",
        "action"
      );
    }
    for (let i = 0; i < cIndex; i++) {
      if (pipeline.sources.length > 0 || i > 0) this.renderArrow(topJaw);
      this.renderOuterStepChip(topJaw, pipeline, pipelineIndex, pipeline.steps[i], i, priorBindings, editable);
      this.renderDropSlot(
        topJaw,
        { kind: "outer-steps", pipelineId: pipeline.id, index: i + 1 },
        "horizontal",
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

    this.renderCBlockMouth(cblock, cStep.flows, pipeline, pipelineIndex, cIndex, true, editable);

    const bottomJaw = cblock.createDiv({ cls: "langscape-c-bottom langscape-f-row" });
    this.renderStepListAndTail(bottomJaw, pipeline, pipelineIndex, cIndex + 1, priorBindings, editable);
  }

  private renderSourcesCluster(
    container: HTMLElement,
    pipeline: VisualPipeline,
    pipelineIndex: number,
    priorBindings: readonly string[],
    editable: boolean
  ): void {
    const canDropSource = this.canAcceptDropTarget({
      kind: "outer-sources",
      pipelineId: pipeline.id,
      index: 0,
    });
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
    const actionOpts = editable && pipeline.destinations.length > 0 ? getTransformStepOptions(pipeline) : [];
    const showAddActionBtn = actionOpts.length > 0;

    if (this.canAcceptDropTarget({ kind: "outer-steps", pipelineId: pipeline.id, index: fromStepIdx })) {
      if (hasLeading && tailCount === 0) this.renderArrow(container);
      this.renderDropSlot(
        container,
        { kind: "outer-steps", pipelineId: pipeline.id, index: fromStepIdx },
        "horizontal",
        "action"
      );
    }

    for (let i = fromStepIdx; i < pipeline.steps.length; i++) {
      const step = pipeline.steps[i];
      const isLastTailStep = i === pipeline.steps.length - 1;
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
          "horizontal",
          "action"
        );
        continue;
      }
      if (isLastTailStep && showAddActionBtn) {
        const stageRow = container.createDiv({ cls: "langscape-f-stage-row" });
        this.renderOuterStepChip(stageRow, pipeline, pipelineIndex, step, i, priorBindings, editable);
        this.makeAddMoreBtn(
          stageRow,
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
      } else {
        this.renderOuterStepChip(container, pipeline, pipelineIndex, step, i, priorBindings, editable);
      }
      this.renderDropSlot(
        container,
        { kind: "outer-steps", pipelineId: pipeline.id, index: i + 1 },
        "horizontal",
        "action"
      );
    }

    // Actions `+` button when there are no tail steps yet (or the last step was a nested C-block)
    const lastTailWasNestedCBlock =
      tailCount > 0 && pipeline.steps[pipeline.steps.length - 1]?.kind === "update-properties";
    if (showAddActionBtn && (tailCount === 0 || lastTailWasNestedCBlock)) {
      if (hasLeading) {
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
    this.renderAddStepInlinePanel(container, pipeline, priorBindings, editable);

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
    } else if (this.canAcceptDropTarget({ kind: "outer-dests", pipelineId: pipeline.id, index: 0 })) {
      this.renderArrow(container);
      this.renderDropSlot(
        container,
        { kind: "outer-dests", pipelineId: pipeline.id, index: 0 },
        "horizontal",
        "dest",
        t("lash.visual.dropHere")
      );
    } else if (editable) {
      this.renderArrow(container);
      this.renderOuterNextChoices(container, pipeline, priorBindings);
    }
  }

  // --------------------------------------------------------------------------
  // Recursive C-Block Mouth: Vertical Property Flows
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
          "horizontal",
          "input"
        );

        if (this.canAcceptDropTarget({ kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 })) {
          if (flow.stages.length === 0) this.renderArrow(flowRow);
          this.renderDropSlot(
            flowRow,
            { kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 },
            "horizontal",
            "action"
          );
        }

        const innerActionOpts =
          editable && flow.destinations.length > 0 ? getInnerTransformStepOptions(flow) : [];
        const showInnerAddStage = innerActionOpts.length > 0;

        flow.stages.forEach((stage, stageIdx) => {
          this.renderArrow(flowRow);
          const isLastStage = stageIdx === flow.stages.length - 1;
          if (isLastStage && showInnerAddStage) {
            const stageRow = flowRow.createDiv({ cls: "langscape-f-stage-row" });
            this.renderInnerStageChip(stageRow, flow, stage, stageIdx, pipeline.id, pipelineIndex, stepIndex, editable);
            this.makeAddMoreBtn(
              stageRow,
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
          } else {
            this.renderInnerStageChip(flowRow, flow, stage, stageIdx, pipeline.id, pipelineIndex, stepIndex, editable);
          }
          this.renderDropSlot(
            flowRow,
            { kind: "inner-stages", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: stageIdx + 1 },
            "horizontal",
            "action"
          );
        });

        if (flow.destinations.length > 0) {
          if (showInnerAddStage && flow.stages.length === 0) {
            this.renderArrow(flowRow);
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
          if (editable && this.addingInnerStageFor === flow.id && showInnerAddStage) {
            const group = flowRow.createDiv({ cls: "langscape-f-next-group" });
            for (const opt of innerActionOpts) {
              this.makeOptionBtn(group, "langscape-f-opt-action", opt.icon, t(opt.labelKey), "data-inner-next", opt.id, () => {
                this.addingInnerStageFor = null;
                this.applyInnerNextStep(flow, opt.id);
              });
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
        } else if (this.canAcceptDropTarget({ kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 })) {
          this.renderArrow(flowRow);
          this.renderDropSlot(
            flowRow,
            { kind: "inner-dests", pipelineId: pipeline.id, stepIndex, flowId: flow.id, index: 0 },
            "horizontal",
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
        this.makeIconBtn(rmWrap, "trash-2", t("lash.visual.remove"), flows.length <= 1, () => {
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
        this.renderLscRuleControl(chip, stage.file, stage, editable);
        break;
      case "font":
        this.renderFontChipBody(chip, stage.name, editable, (name) => {
          stage.name = name;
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
      case "font":
        flow.stages.push({ id: nextVisualId("ms"), kind: "font", name: "" });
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
        this.renderLscRuleControl(chip, step.file, step, editable);
        break;
      case "font":
        this.renderFontChipBody(chip, step.name, editable, (name) => {
          step.name = name;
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
      case "font":
        pipeline.steps.push({ id: nextVisualId("s"), kind: "font", name: "" });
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

  private renderFontChipBody(
    chip: HTMLElement,
    name: string,
    editable: boolean,
    onChange: (name: string) => void
  ): void {
    this.makePickerPill({
      parent: chip,
      cls: "langscape-v-pill-font",
      icon: "type",
      label: name || t("lash.visual.chooseFont"),
      isEmpty: !name,
      editable,
      title: t("lash.visual.chooseFont"),
      placeholder: t("lash.visual.chooseFont"),
      allowCustom: false,
      initialValue: "",
      getOptions: (data) =>
        (data.fonts ?? []).map((font): PathOption => ({
          path: font.name,
          label: font.label,
          detail: font.name !== font.label ? font.name : undefined,
          kind: "file",
          icon: "type",
        })),
      onPick: (chosen) => onChange(chosen.trim()),
    });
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

  /**
   * Per-stage rule selection. Unchecked rules are stored as extra arguments on
   * the .lsc stage in the script; the .lsc file itself is never changed.
   */
  private renderLscRuleControl(
    parent: HTMLElement,
    file: string,
    stage: { disabledRules?: string[] },
    editable: boolean
  ): void {
    const count = stage.disabledRules?.length ?? 0;
    if (!editable) {
      if (count > 0) {
        parent.createSpan({
          cls: "langscape-v-rule-count",
          text: t("lash.visual.ignoreRulesCount", { count }),
        });
      }
      return;
    }
    const ruleBtn = parent.createEl("button", {
      cls: "langscape-v-rule-btn",
      attr: {
        type: "button",
        title: t("lash.visual.ignoreRules"),
        "aria-label": t("lash.visual.ignoreRules"),
        "aria-haspopup": "dialog",
        "aria-expanded": "false",
      },
    });
    setIcon(
      ruleBtn.createSpan({ cls: "langscape-v-rule-btn-icon", attr: { "aria-hidden": "true" } }),
      "list-checks"
    );
    const countSpan = ruleBtn.createSpan({ cls: "langscape-v-rule-count" });
    const updateCount = () => {
      const total = stage.disabledRules?.length ?? 0;
      countSpan.textContent = total ? ` (${total})` : "";
    };
    updateCount();
    ruleBtn.addEventListener("click", (event) => {
      event.stopPropagation();
      if (this.rulePopover?.anchor === ruleBtn) {
        this.closeRulePopover();
        return;
      }
      this.openLscRulePicker(ruleBtn, file, stage, updateCount);
    });
  }

  private closeRulePopover(): void {
    const popover = this.rulePopover;
    if (!popover) return;
    this.rulePopover = null;
    popover.close();
  }

  private openLscRulePicker(
    anchor: HTMLElement,
    file: string,
    stage: { disabledRules?: string[] },
    updateChipCount: () => void
  ): void {
    this.closeRulePopover();
    const doc = anchor.ownerDocument;
    const win = doc.defaultView ?? window;
    const title = t("lash.visual.ignoreRulesTitle", { file });
    const el = doc.body.createDiv({
      cls: "langscape-path-popover langscape-lash-rules-popover",
      attr: { role: "dialog", "aria-label": title, tabindex: "-1" },
    });
    el.createDiv({
      cls: "langscape-lash-rules-title",
      text: title,
    });
    const body = el.createDiv({ cls: "langscape-path-results langscape-lash-rules-body" });
    body.createDiv({ cls: "langscape-path-empty", text: t("lash.visual.rulesLoading") });

    let closed = false;
    const position = () => {
      if (closed) return;
      const width = 300;
      const margin = 10;
      const rawRect = anchor.getBoundingClientRect();
      const rect = rawRect && rawRect.width > 0 && rawRect.height > 0 ? rawRect : undefined;
      const viewportWidth = win.innerWidth;
      const viewportHeight = win.innerHeight;
      let left = rect ? rect.left : (viewportWidth - width) / 2;
      left = Math.max(margin, Math.min(left, viewportWidth - width - margin));
      const height = Math.min(el.offsetHeight || 300, 380);
      let top = rect ? rect.bottom + 6 : (viewportHeight - height) / 2;
      if (rect && top + height > viewportHeight - margin) {
        top = Math.max(margin, rect.top - height - 6);
      }
      el.style.left = `${Math.round(left)}px`;
      el.style.top = `${Math.round(top)}px`;
    };
    const onOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (el.contains(target) || anchor.contains(target)) return;
      close();
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      close();
      anchor.focus();
    };
    const onResize = () => position();
    const close = () => {
      if (closed) return;
      closed = true;
      doc.removeEventListener("mousedown", onOutside, true);
      doc.removeEventListener("keydown", onKeyDown, true);
      win.removeEventListener("resize", onResize);
      el.remove();
      anchor.setAttribute("aria-expanded", "false");
      if (this.rulePopover?.el === el) this.rulePopover = null;
    };
    this.rulePopover = { el, anchor, close };
    anchor.setAttribute("aria-expanded", "true");
    position();
    el.focus();
    doc.addEventListener("mousedown", onOutside, true);
    doc.addEventListener("keydown", onKeyDown, true);
    win.addEventListener("resize", onResize);

    const setRules = (rules: string[]) => {
      const sorted = [...new Set(rules)].sort((a, b) => a.localeCompare(b));
      stage.disabledRules = sorted.length ? sorted : undefined;
      updateChipCount();
      // Inline commit avoids re-rendering the builder (and closing this popover).
      this.commitInlineChange();
    };

    const renderError = (error: unknown) => {
      body.empty();
      body.createDiv({
        cls: "langscape-lash-rules-error",
        text: error instanceof Error ? error.message : String(error),
      });
      const saved = stage.disabledRules ?? [];
      if (saved.length) {
        body.createDiv({
          cls: "langscape-lash-rules-saved",
          text: t("lash.visual.savedIgnoredRules", { rules: saved.join(", ") }),
        });
        const clear = body.createEl("button", {
          cls: "langscape-lash-rules-clear",
          text: t("lash.visual.clearIgnoredRules"),
          attr: { type: "button" },
        });
        clear.addEventListener("click", () => {
          setRules([]);
          renderError(error);
        });
      }
      position();
    };

    const renderRules = (rules: readonly string[]) => {
      body.empty();
      if (rules.length) {
        body.createDiv({
          cls: "langscape-lash-rules-hint",
          text: t("lash.visual.ignoreRulesHint"),
        });
        const list = body.createDiv({
          cls: "langscape-recipe-rule-list langscape-lash-rules-list",
        });
        for (const name of rules) {
          const label = list.createEl("label", { cls: "langscape-recipe-rule" });
          const checkbox = label.createEl("input", {
            type: "checkbox",
            attr: { "data-rule": name },
          });
          label.createSpan({ text: name });
          checkbox.checked = !(stage.disabledRules ?? []).includes(name);
          checkbox.addEventListener("change", () => {
            const disabled = new Set(stage.disabledRules ?? []);
            if (checkbox.checked) disabled.delete(name);
            else disabled.add(name);
            setRules([...disabled]);
          });
        }
      } else {
        body.createDiv({
          cls: "langscape-lash-rules-hint",
          text: t("lash.visual.noNamedRules"),
        });
      }
      const unmatched = (stage.disabledRules ?? []).filter((name) => !rules.includes(name));
      if (unmatched.length) {
        body.createDiv({
          cls: "langscape-lash-rules-missing",
          text: t("lash.visual.savedRulesMissing", { rules: unmatched.join(", ") }),
        });
        const clear = body.createEl("button", {
          cls: "langscape-lash-rules-clear",
          text: t("lash.visual.clearMissingRules"),
          attr: { type: "button" },
        });
        clear.addEventListener("click", () => {
          const known = new Set(rules);
          setRules((stage.disabledRules ?? []).filter((name) => known.has(name)));
          renderRules(rules);
        });
      }
      position();
    };

    const readRules = this.options.readLscRules;
    if (!readRules) {
      renderError(new Error(t("lash.visual.lscNotFound")));
      return;
    }
    void readRules(file).then(
      (rules) => {
        if (!closed) renderRules(rules);
      },
      (error) => {
        if (!closed) renderError(error);
      }
    );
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
