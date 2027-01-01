import { editorLivePreviewField, Menu, setIcon, type App } from "obsidian";
import { redo, undo } from "@codemirror/commands";
import {
  EditorState,
  StateEffect,
  StateField,
  type Extension,
  type Transaction,
} from "@codemirror/state";
import {
  Decoration,
  EditorView,
  WidgetType,
  type DecorationSet,
} from "@codemirror/view";
import {
  GLOSS_COMMANDS,
  appendGlossRow,
  deleteGlossRow,
  extractGlossLineFont,
  glossRows,
  reorderGlossRows,
  updateGlossRowValue,
  wrapGlossLineFont,
  type GlossKind,
  type GlossRow,
} from "../../hosting/runner/gloss/index.mjs";
import type { FontRecord } from "../fonts/css";
import type { FontManager } from "../fonts/manager";
import { t, type TranslationKey } from "../i18n";
import { formatFontMenuTitle } from "../ui/menus";
import { confirmAction } from "../ui/modals";
import { isLingGlossActive } from "./coexistence";
import { findGlossFences, type GlossFence } from "./fences";
import { renderGlossIntoElement } from "./render";

/** Force gloss widgets to re-render after asynchronous font loading. */
export const refreshGlossViews = StateEffect.define<null>();

export interface ActiveGlossInputTarget {
  input: HTMLInputElement | HTMLTextAreaElement;
  view: EditorView;
  supportsFont: boolean;
  getFontName: () => string | null;
  setFont: (font: FontRecord | null) => void;
  commitValue: (nextValue: string) => void;
}

interface PendingFocusRequest {
  fenceFrom: number;
  rowIndex: number;
  caret?: number;
}

interface VisibleGlossRow {
  row: GlossRow;
  actualIndex: number;
}

interface MountedRow {
  rowEl: HTMLElement;
  input: HTMLInputElement | HTMLTextAreaElement;
  handle: HTMLButtonElement;
  fontPill: HTMLButtonElement;
  actualIndex: number;
  kind: GlossRow["kind"];
  command: string;
  star: boolean;
  multiline: boolean;
  fontName: string | null;
}

const FONT_SUPPORTED_COMMANDS = new Set([
  "gla",
  "glb",
  "glc",
  "ex",
  "ft",
  "lbl",
  "src",
  "num",
]);

function supportsLineFont(row: Pick<GlossRow, "kind" | "command">): boolean {
  return row.kind === "command" && FONT_SUPPORTED_COMMANDS.has(row.command);
}

function decodeRowFont(
  row: GlossRow,
  manager: FontManager
): { fontName: string | null; displayValue: string } {
  if (!supportsLineFont(row)) {
    return { fontName: null, displayValue: row.value };
  }
  const extracted = extractGlossLineFont(row.value, (name) => Boolean(manager.find(name)));
  if (!extracted) {
    return { fontName: null, displayValue: row.value };
  }
  return { fontName: extracted.font, displayValue: extracted.content };
}

const activeGlossInputs = new WeakMap<Document, ActiveGlossInputTarget>();
const pendingFocusByView = new WeakMap<EditorView, PendingFocusRequest>();
const controllersByDom = new WeakMap<HTMLElement, GlossViewController | GlossEditController>();

function isSourceMode(state: EditorState): boolean {
  if (!editorLivePreviewField) return false;
  return state.field(editorLivePreviewField, false) === false;
}

function hasGlossRefresh(tr: Transaction): boolean {
  return tr.effects.some((effect) => effect.is(refreshGlossViews));
}

function isFenceSelected(state: EditorState, fence: GlossFence): boolean {
  return state.selection.ranges.some(
    (range) => range.from > fence.from && range.to < fence.to
  );
}

function safeSetIcon(el: HTMLElement, icon: string, fallbackText: string): void {
  try {
    if (typeof setIcon === "function") {
      setIcon(el, icon);
      if (el.childNodes.length > 0) return;
    }
  } catch {
    // Fallback below when running outside Obsidian's full icon registry.
  }
  el.textContent = fallbackText;
}

function commandLabel(command: string): string {
  const key = `gloss.cmd.${command}` as TranslationKey;
  const translated = t(key);
  return translated === key ? `\\${command}` : translated;
}

function rowPlaceholder(row: GlossRow): string {
  const key = (
    row.kind === "command"
      ? `gloss.placeholder.${row.command}`
      : row.kind === "comment"
        ? "gloss.placeholder.comment"
        : "gloss.placeholder.raw"
  ) as TranslationKey;
  const translated = t(key);
  return translated === key ? t("gloss.placeholder.raw") : translated;
}

function visibleRowsFor(source: string): VisibleGlossRow[] {
  const all = glossRows(source);
  const visible: VisibleGlossRow[] = [];
  for (let i = 0; i < all.length; i += 1) {
    if (all[i].kind !== "blank") {
      visible.push({ row: all[i], actualIndex: i });
    }
  }
  return visible;
}

function hasGlossText(source: string, manager: FontManager): boolean {
  return glossRows(source).some(
    (row) => row.kind !== "blank" && decodeRowFont(row, manager).displayValue.trim().length > 0
  );
}

function deleteGlossFence(view: EditorView, fence: GlossFence): void {
  const doc = view.state.doc;
  let from = Math.max(0, Math.min(fence.from, doc.length));
  let to = Math.max(from, Math.min(fence.to, doc.length));
  if (to < doc.length && doc.sliceString(to, to + 1) === "\n") {
    to += 1;
    if (
      from >= 2 &&
      doc.sliceString(from - 2, from) === "\n\n" &&
      to < doc.length &&
      doc.sliceString(to, to + 1) === "\n"
    ) {
      to += 1;
    }
  } else if (from > 0 && doc.sliceString(from - 1, from) === "\n") {
    from -= 1;
  }
  view.dispatch({
    changes: { from, to, insert: "" },
    selection: { anchor: from },
    scrollIntoView: true,
  });
  view.focus();
}

function availableAddCommands(kind: GlossKind, rows: readonly VisibleGlossRow[]): string[] {
  const existing = new Set(
    rows.filter((entry) => entry.row.kind === "command").map((entry) => entry.row.command)
  );
  const repeatable = new Set(["set", "gl"]);
  return GLOSS_COMMANDS.filter(
    (spec) => spec.modes.includes(kind) && (repeatable.has(spec.command) || !existing.has(spec.command))
  ).map((spec) => spec.command);
}

/** Return the currently focused gloss line textbox, if any. */
export function getActiveGlossInput(doc: Document = document): ActiveGlossInputTarget | null {
  const active = activeGlossInputs.get(doc);
  if (!active || !active.input.isConnected) return null;
  if (doc.activeElement === active.input) return active;
  return null;
}

/** Apply a vault font as the line-level font for the active gloss line textbox. */
export function insertFontRecordIntoGlossInput(
  target: ActiveGlossInputTarget,
  font: FontRecord
): void {
  target.setFont(font);
}

function replaceFenceBody(
  view: EditorView,
  fence: GlossFence,
  nextBody: string,
  selectionAnchor?: number
): void {
  const from = fence.bodyFrom;
  const to = fence.bodyTo;
  const insert = fence.emptyBody && nextBody.length > 0 ? `${nextBody}\n` : nextBody;
  const anchor = Math.max(
    fence.from + 1,
    Math.min(selectionAnchor ?? from, from + insert.length)
  );
  view.dispatch({
    changes: { from, to, insert },
    selection: { anchor },
  });
}

function exitFence(view: EditorView, fence: GlossFence, direction: "above" | "below"): void {
  const docLen = view.state.doc.length;
  if (direction === "above") {
    const target = Math.max(0, fence.from);
    view.dispatch({ selection: { anchor: target }, scrollIntoView: true });
    view.focus();
    return;
  }
  if (fence.to < docLen) {
    const target = Math.min(docLen, fence.to + 1);
    view.dispatch({ selection: { anchor: target }, scrollIntoView: true });
    view.focus();
    return;
  }
  view.dispatch({
    changes: { from: fence.to, to: fence.to, insert: "\n" },
    selection: { anchor: fence.to + 1 },
    scrollIntoView: true,
  });
  view.focus();
}

function resizeTextarea(textarea: HTMLTextAreaElement): void {
  const lines = textarea.value.split("\n").length;
  textarea.rows = Math.max(2, Math.min(lines, 10));
}

class GlossViewController {
  readonly mode = "view" as const;
  fence: GlossFence;
  private fontVersion: number;

  constructor(
    readonly dom: HTMLElement,
    private view: EditorView,
    private readonly manager: FontManager,
    fence: GlossFence,
    fontVersion: number
  ) {
    this.fence = fence;
    this.fontVersion = fontVersion;
    this.render();
    this.dom.addEventListener("click", (event) => {
      const selected = this.dom.ownerDocument.defaultView?.getSelection()?.toString() ?? "";
      if (selected.length > 0) return;
      event.preventDefault();
      event.stopPropagation();
      const targetPos = Math.min(
        this.fence.bodyFrom,
        Math.max(this.fence.from + 1, this.fence.to - 1)
      );
      pendingFocusByView.set(this.view, {
        fenceFrom: this.fence.from,
        rowIndex: 0,
      });
      this.view.dispatch({ selection: { anchor: targetPos } });
    });
  }

  sync(fence: GlossFence, fontVersion: number, view: EditorView): void {
    const changed =
      this.fence.source !== fence.source ||
      this.fence.kind !== fence.kind ||
      this.fontVersion !== fontVersion;
    this.fence = fence;
    this.fontVersion = fontVersion;
    this.view = view;
    if (changed) this.render();
  }

  private render(): void {
    renderGlossIntoElement(
      this.dom,
      this.fence.source,
      this.fence.kind,
      this.manager,
      { emptyText: t("gloss.emptyPlaceholder") }
    );
  }
}

class GlossEditController {
  readonly mode = "edit" as const;
  fence: GlossFence;
  private fontVersion: number;
  private readonly previewEl: HTMLElement;
  private readonly deleteBtnEl: HTMLButtonElement;
  private readonly rowsEl: HTMLElement;
  private readonly addWrapEl: HTMLElement;
  private readonly addBtnEl: HTMLButtonElement;
  private readonly addMenuEl: HTMLElement;
  private mountedRows: MountedRow[] = [];
  private dragCleanup: (() => void) | null = null;
  private addMenuOpen = false;
  private addMenuPinned = false;
  private addMenuCloseTimer: ReturnType<typeof setTimeout> | null = null;
  private readonly onDocPointerDown: (event: PointerEvent) => void;
  private readonly onWinScrollOrResize: (event: Event) => void;

  constructor(
    readonly dom: HTMLElement,
    private view: EditorView,
    private readonly app: App | undefined,
    private readonly manager: FontManager,
    fence: GlossFence,
    fontVersion: number
  ) {
    this.fence = fence;
    this.fontVersion = fontVersion;
    const doc = dom.ownerDocument;
    const win = doc.defaultView;

    const headerEl = doc.createElement("div");
    headerEl.className = "langscape-gloss-editor-header";
    dom.appendChild(headerEl);

    this.previewEl = doc.createElement("div");
    this.previewEl.className = "langscape-gloss-editor-preview";
    headerEl.appendChild(this.previewEl);

    this.deleteBtnEl = doc.createElement("button");
    this.deleteBtnEl.type = "button";
    this.deleteBtnEl.className = "langscape-gloss-delete-btn";
    this.deleteBtnEl.setAttribute("aria-label", t("gloss.deleteGloss"));
    this.deleteBtnEl.setAttribute("data-tooltip-position", "top");
    safeSetIcon(this.deleteBtnEl, "trash-2", "×");
    this.deleteBtnEl.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    this.deleteBtnEl.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      void this.deleteGloss();
    });
    headerEl.appendChild(this.deleteBtnEl);

    this.rowsEl = doc.createElement("div");
    this.rowsEl.className = "langscape-gloss-editor-rows";
    dom.appendChild(this.rowsEl);

    const footerEl = doc.createElement("div");
    footerEl.className = "langscape-gloss-editor-footer";
    dom.appendChild(footerEl);

    this.addWrapEl = doc.createElement("div");
    this.addWrapEl.className = "langscape-gloss-add-wrap";
    footerEl.appendChild(this.addWrapEl);

    this.addBtnEl = doc.createElement("button");
    this.addBtnEl.type = "button";
    this.addBtnEl.className = "langscape-gloss-add-btn";
    this.addBtnEl.setAttribute("aria-label", t("gloss.addLine"));
    this.addBtnEl.setAttribute("data-tooltip-position", "top");
    this.addBtnEl.setAttribute("aria-haspopup", "menu");
    this.addBtnEl.setAttribute("aria-expanded", "false");
    safeSetIcon(this.addBtnEl, "plus", "+");
    this.addBtnEl.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
    });
    this.addBtnEl.addEventListener("mouseenter", () => {
      this.cancelAddMenuClose();
      this.setAddMenuOpen(true);
    });
    this.addBtnEl.addEventListener("mouseleave", () => {
      if (!this.addMenuPinned) {
        this.scheduleAddMenuClose();
      }
    });
    this.addBtnEl.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      if (this.addMenuOpen && this.addMenuPinned) {
        this.setAddMenuOpen(false);
      } else {
        this.addMenuPinned = true;
        this.setAddMenuOpen(true);
      }
    });
    this.addBtnEl.addEventListener("keydown", (event) => {
      const kb = event as KeyboardEvent;
      if (kb.key === "ArrowDown" || kb.key === "Enter" || kb.key === " ") {
        kb.preventDefault();
        kb.stopPropagation();
        this.addMenuPinned = true;
        this.setAddMenuOpen(true);
        const first = this.addMenuEl.querySelector<HTMLButtonElement>(".langscape-gloss-add-option");
        first?.focus();
      } else if (kb.key === "Escape") {
        kb.preventDefault();
        kb.stopPropagation();
        this.setAddMenuOpen(false);
      }
    });
    this.addWrapEl.appendChild(this.addBtnEl);

    this.addMenuEl = doc.createElement("div");
    this.addMenuEl.className = "langscape-gloss-add-menu";
    this.addMenuEl.setAttribute("role", "menu");
    this.addMenuEl.addEventListener("mouseenter", () => {
      this.cancelAddMenuClose();
    });
    this.addMenuEl.addEventListener("mouseleave", () => {
      if (!this.addMenuPinned) {
        this.scheduleAddMenuClose();
      }
    });
    this.addMenuEl.addEventListener("keydown", (event) => {
      if ((event as KeyboardEvent).key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        this.setAddMenuOpen(false);
        this.addBtnEl.focus();
      }
    });

    this.onDocPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (!this.addWrapEl.contains(target) && !this.addMenuEl.contains(target)) {
        this.setAddMenuOpen(false);
      }
    };
    this.onWinScrollOrResize = (event: Event) => {
      if (!this.addMenuOpen) return;
      if (event.type === "scroll" && this.addMenuEl.contains(event.target as Node | null)) {
        return;
      }
      this.setAddMenuOpen(false);
    };
    doc.addEventListener("pointerdown", this.onDocPointerDown, true);
    win?.addEventListener("scroll", this.onWinScrollOrResize, true);
    win?.addEventListener("resize", this.onWinScrollOrResize);

    this.renderPreview();
    this.rebuildRows();
    this.rebuildAddMenu();
    this.applyInitialFocus();
  }

  destroy(): void {
    this.dragCleanup?.();
    this.dragCleanup = null;
    this.cancelAddMenuClose();
    this.addMenuEl.remove();
    const doc = this.dom.ownerDocument;
    const win = doc.defaultView;
    doc.removeEventListener("pointerdown", this.onDocPointerDown, true);
    win?.removeEventListener("scroll", this.onWinScrollOrResize, true);
    win?.removeEventListener("resize", this.onWinScrollOrResize);
  }

  sync(fence: GlossFence, fontVersion: number, view: EditorView): void {
    const sourceChanged = this.fence.source !== fence.source || this.fence.kind !== fence.kind;
    const fontChanged = this.fontVersion !== fontVersion;
    this.fence = fence;
    this.fontVersion = fontVersion;
    this.view = view;

    if (sourceChanged || fontChanged) {
      this.renderPreview();
      this.syncRows();
    }
    if (sourceChanged) {
      this.rebuildAddMenu();
    }
    this.applyPendingFocus();
  }

  private cancelAddMenuClose(): void {
    if (this.addMenuCloseTimer !== null) {
      clearTimeout(this.addMenuCloseTimer);
      this.addMenuCloseTimer = null;
    }
  }

  private scheduleAddMenuClose(): void {
    this.cancelAddMenuClose();
    this.addMenuCloseTimer = setTimeout(() => {
      this.addMenuCloseTimer = null;
      this.setAddMenuOpen(false);
    }, 180);
  }

  private setAddMenuOpen(open: boolean): void {
    this.cancelAddMenuClose();
    this.addMenuOpen = open;
    if (!open) {
      this.addMenuPinned = false;
      this.addWrapEl.classList.remove("is-open");
      this.addMenuEl.classList.remove("is-open");
      this.addBtnEl.setAttribute("aria-expanded", "false");
      if (this.addMenuEl.isConnected) {
        this.addMenuEl.remove();
      }
      return;
    }

    const doc = this.dom.ownerDocument;
    if (!this.addMenuEl.isConnected) {
      doc.body.appendChild(this.addMenuEl);
    }
    this.addWrapEl.classList.add("is-open");
    this.addMenuEl.classList.add("is-open");
    this.addBtnEl.setAttribute("aria-expanded", "true");
    this.positionAddMenu();
  }

  private positionAddMenu(): void {
    const win = this.dom.ownerDocument.defaultView;
    const btnRect = this.addBtnEl.getBoundingClientRect();
    const menuRect = this.addMenuEl.getBoundingClientRect();
    const vw = win?.innerWidth || 1024;
    const vh = win?.innerHeight || 768;
    const gap = 6;
    const menuWidth = menuRect.width || 180;
    const menuHeight = menuRect.height || 200;

    const spaceBelow = vh - btnRect.bottom - gap;
    const spaceAbove = btnRect.top - gap;
    let top: number;
    if (spaceBelow >= menuHeight || spaceBelow >= spaceAbove) {
      top = btnRect.bottom + gap;
    } else {
      top = Math.max(8, btnRect.top - gap - menuHeight);
    }
    const left = Math.max(8, Math.min(btnRect.left, vw - menuWidth - 8));

    this.addMenuEl.style.top = `${Math.round(top)}px`;
    this.addMenuEl.style.left = `${Math.round(left)}px`;
  }

  private async deleteGloss(): Promise<void> {
    this.setAddMenuOpen(false);
    if (hasGlossText(this.fence.source, this.manager)) {
      let confirmed = false;
      if (this.app) {
        confirmed = await confirmAction(this.app, {
          title: t("gloss.deleteConfirmTitle"),
          body: t("gloss.deleteConfirmBody"),
          confirmText: t("gloss.deleteConfirmAction"),
          warning: true,
        });
      } else {
        confirmed =
          this.dom.ownerDocument.defaultView?.confirm?.(t("gloss.deleteConfirmBody")) ?? true;
      }
      if (!confirmed || !this.dom.isConnected) return;
    }
    deleteGlossFence(this.view, this.fence);
  }

  private renderPreview(): void {
    renderGlossIntoElement(
      this.previewEl,
      this.fence.source,
      this.fence.kind,
      this.manager,
      { emptyText: t("gloss.emptyPlaceholder") }
    );
  }

  private updateRowFontPill(mounted: MountedRow): void {
    const pill = mounted.fontPill;
    if (!mounted.fontName) {
      pill.hidden = true;
      pill.replaceChildren();
      delete pill.dataset.font;
      pill.removeAttribute("aria-label");
      return;
    }
    const record = this.manager.find(mounted.fontName);
    const label = record?.nickname || record?.displayName || mounted.fontName;
    const doc = pill.ownerDocument;
    pill.hidden = false;
    pill.dataset.font = mounted.fontName;
    pill.setAttribute("aria-label", t("gloss.removeFontTooltip", { font: label }));
    pill.setAttribute("data-tooltip-position", "top");
    const nameSpan = doc.createElement("span");
    nameSpan.className = "langscape-gloss-font-pill-name";
    nameSpan.textContent = label;
    const clearSpan = doc.createElement("span");
    clearSpan.className = "langscape-gloss-font-pill-clear";
    clearSpan.setAttribute("aria-hidden", "true");
    clearSpan.textContent = "×";
    pill.replaceChildren(nameSpan, clearSpan);
  }

  private syncRows(): void {
    const visible = visibleRowsFor(this.fence.source);
    const decodedList = visible.map((entry) => decodeRowFont(entry.row, this.manager));
    const compatible =
      visible.length === this.mountedRows.length &&
      visible.every((entry, idx) => {
        const mounted = this.mountedRows[idx];
        const decoded = decodedList[idx];
        return (
          mounted.kind === entry.row.kind &&
          mounted.command === entry.row.command &&
          mounted.star === entry.row.star &&
          mounted.multiline === decoded.displayValue.includes("\n")
        );
      });

    if (compatible) {
      for (let i = 0; i < visible.length; i += 1) {
        const entry = visible[i];
        const decoded = decodedList[i];
        const mounted = this.mountedRows[i];
        mounted.actualIndex = entry.actualIndex;
        if (mounted.fontName !== decoded.fontName) {
          mounted.fontName = decoded.fontName;
          this.updateRowFontPill(mounted);
        }
        if (mounted.input.value !== decoded.displayValue) {
          mounted.input.value = decoded.displayValue;
          if (mounted.input instanceof HTMLTextAreaElement) {
            resizeTextarea(mounted.input);
          }
        }
      }
      return;
    }

    const doc = this.dom.ownerDocument;
    let focusedVisibleIndex = -1;
    let caret: number | undefined;
    for (let i = 0; i < this.mountedRows.length; i += 1) {
      if (doc.activeElement === this.mountedRows[i].input) {
        focusedVisibleIndex = i;
        caret = this.mountedRows[i].input.selectionStart ?? undefined;
        break;
      }
    }

    this.rebuildRows();

    const pending = pendingFocusByView.get(this.view);
    if (pending && pending.fenceFrom === this.fence.from) {
      this.applyPendingFocus();
    } else if (focusedVisibleIndex >= 0 && this.mountedRows.length > 0) {
      const clamped = Math.min(focusedVisibleIndex, this.mountedRows.length - 1);
      this.focusRow(clamped, caret);
    }
  }

  private rebuildRows(): void {
    const doc = this.dom.ownerDocument;
    const visible = visibleRowsFor(this.fence.source);
    this.rowsEl.replaceChildren();
    this.mountedRows = [];

    visible.forEach((entry, visibleIndex) => {
      const { row } = entry;
      const rowEl = doc.createElement("div");
      rowEl.className = "langscape-gloss-row";
      rowEl.dataset.rowIndex = String(visibleIndex);
      if (row.kind === "command") {
        rowEl.dataset.command = row.command;
      } else {
        rowEl.dataset.rowKind = row.kind;
      }

      const handle = doc.createElement("button");
      handle.type = "button";
      handle.className = "langscape-gloss-drag-handle";
      handle.setAttribute("aria-label", t("gloss.dragRow"));
      handle.title = t("gloss.dragRow");
      safeSetIcon(handle, "grip-vertical", "⋮⋮");
      rowEl.appendChild(handle);

      const badge = doc.createElement("span");
      badge.className = "langscape-gloss-row-badge";
      if (row.kind === "command") {
        const codeName = `\\${row.command}${row.star ? "*" : ""}`;
        badge.textContent = row.star ? `${commandLabel(row.command)}*` : commandLabel(row.command);
        badge.setAttribute("aria-label", codeName);
        badge.setAttribute("data-tooltip-position", "top");
        badge.dataset.command = row.command;
      } else if (row.kind === "comment") {
        badge.textContent = t("gloss.rowComment");
        badge.setAttribute("aria-label", "#");
        badge.setAttribute("data-tooltip-position", "top");
      } else {
        badge.textContent = t("gloss.rowRaw");
      }
      rowEl.appendChild(badge);

      const decoded = decodeRowFont(row, this.manager);
      const multiline = decoded.displayValue.includes("\n");
      const input: HTMLInputElement | HTMLTextAreaElement = multiline
        ? doc.createElement("textarea")
        : doc.createElement("input");
      if (input instanceof HTMLInputElement) {
        input.type = "text";
      }
      input.className = "langscape-gloss-row-input";
      input.value = decoded.displayValue;
      input.placeholder = rowPlaceholder(row);
      input.setAttribute(
        "aria-label",
        row.kind === "command" ? commandLabel(row.command) : rowPlaceholder(row)
      );
      input.setAttribute("spellcheck", "false");
      if (input instanceof HTMLTextAreaElement) {
        resizeTextarea(input);
      }
      rowEl.appendChild(input);

      const fontPill = doc.createElement("button");
      fontPill.type = "button";
      fontPill.className = "langscape-gloss-font-pill";
      rowEl.appendChild(fontPill);

      const removeBtn = doc.createElement("button");
      removeBtn.type = "button";
      removeBtn.className = "langscape-gloss-row-remove";
      removeBtn.setAttribute("aria-label", t("gloss.removeRow"));
      removeBtn.title = t("gloss.removeRow");
      safeSetIcon(removeBtn, "x", "×");
      rowEl.appendChild(removeBtn);

      const mounted: MountedRow = {
        rowEl,
        input,
        handle,
        fontPill,
        actualIndex: entry.actualIndex,
        kind: row.kind,
        command: row.command,
        star: row.star,
        multiline,
        fontName: decoded.fontName,
      };
      this.updateRowFontPill(mounted);
      this.mountedRows.push(mounted);
      this.rowsEl.appendChild(rowEl);

      const commitValue = (nextDisplayValue: string) => {
        const storedValue = mounted.fontName
          ? wrapGlossLineFont(mounted.fontName, nextDisplayValue)
          : nextDisplayValue;
        const updated = updateGlossRowValue(this.fence.source, mounted.actualIndex, storedValue);
        if (!updated) return;
        const from = this.fence.bodyFrom + updated.from;
        const to = this.fence.bodyFrom + updated.to;
        const caretOffset = Math.min(
          from + updated.insert.length,
          from + (input.selectionStart ?? updated.insert.length)
        );
        this.view.dispatch({
          changes: { from, to, insert: updated.insert },
          selection: { anchor: Math.max(this.fence.from + 1, caretOffset) },
        });
      };

      const setFont = (font: FontRecord | null) => {
        if (!supportsLineFont(mounted)) return;
        const nextFontName = font ? (font.nickname || font.displayName) : null;
        if (mounted.fontName === nextFontName) {
          input.focus();
          return;
        }
        mounted.fontName = nextFontName;
        this.updateRowFontPill(mounted);
        commitValue(input.value);
        input.focus();
      };

      const target: ActiveGlossInputTarget = {
        input,
        view: this.view,
        supportsFont: supportsLineFont(mounted),
        getFontName: () => mounted.fontName,
        setFont,
        commitValue,
      };

      fontPill.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      fontPill.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        setFont(null);
      });

      input.addEventListener("focus", () => {
        activeGlossInputs.set(doc, target);
      });

      input.addEventListener("input", () => {
        if (input instanceof HTMLTextAreaElement) {
          resizeTextarea(input);
        }
        commitValue(input.value);
      });

      input.addEventListener("keydown", (event) => {
        this.handleInputKeyDown(event as KeyboardEvent, mounted);
      });

      input.addEventListener("contextmenu", (event) => {
        this.handleInputContextMenu(event as MouseEvent, target);
      });

      removeBtn.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      removeBtn.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        const currentVisibleIdx = this.mountedRows.indexOf(mounted);
        const nextBody = deleteGlossRow(this.fence.source, mounted.actualIndex);
        pendingFocusByView.set(this.view, {
          fenceFrom: this.fence.from,
          rowIndex: Math.max(0, currentVisibleIdx - 1),
        });
        replaceFenceBody(this.view, this.fence, nextBody);
      });

      handle.addEventListener("pointerdown", (event) => {
        this.startRowDrag(event as PointerEvent, mounted);
      });
      handle.addEventListener("keydown", (event) => {
        const kb = event as KeyboardEvent;
        if (kb.key === "ArrowUp") {
          kb.preventDefault();
          kb.stopPropagation();
          this.moveMountedRow(mounted, -1, true);
        } else if (kb.key === "ArrowDown") {
          kb.preventDefault();
          kb.stopPropagation();
          this.moveMountedRow(mounted, 1, true);
        }
      });
    });
  }

  private rebuildAddMenu(): void {
    const doc = this.dom.ownerDocument;
    const visible = visibleRowsFor(this.fence.source);
    const commands = availableAddCommands(this.fence.kind, visible);
    this.addMenuEl.replaceChildren();

    for (const command of commands) {
      const option = doc.createElement("button");
      option.type = "button";
      option.className = "langscape-gloss-add-option";
      option.setAttribute("role", "menuitem");
      option.setAttribute("aria-label", `\\${command}`);
      option.setAttribute("data-tooltip-position", "right");
      option.dataset.command = command;

      const labelSpan = doc.createElement("span");
      labelSpan.className = "langscape-gloss-add-label";
      labelSpan.textContent = commandLabel(command);

      option.append(labelSpan);
      option.addEventListener("mousedown", (event) => {
        event.preventDefault();
        event.stopPropagation();
      });
      option.addEventListener("click", (event) => {
        event.preventDefault();
        event.stopPropagation();
        this.addRow(command);
      });
      this.addMenuEl.appendChild(option);
    }
  }

  private addRow(command: string): void {
    this.setAddMenuOpen(false);
    const appended = appendGlossRow(this.fence.source, command, "");
    const nextVisible = visibleRowsFor(appended.text);
    const targetVisibleIndex = Math.max(0, nextVisible.length - 1);
    pendingFocusByView.set(this.view, {
      fenceFrom: this.fence.from,
      rowIndex: targetVisibleIndex,
      caret: 0,
    });
    replaceFenceBody(this.view, this.fence, appended.text);
  }

  private moveMountedRow(mounted: MountedRow, delta: -1 | 1, focusHandle = false): void {
    const fromVisible = this.mountedRows.indexOf(mounted);
    if (fromVisible < 0) return;
    const toVisible = fromVisible + delta;
    if (toVisible < 0 || toVisible >= this.mountedRows.length) return;
    const targetMounted = this.mountedRows[toVisible];
    const nextBody = reorderGlossRows(
      this.fence.source,
      mounted.actualIndex,
      targetMounted.actualIndex,
      this.fence.kind
    );
    if (nextBody === this.fence.source) return;
    pendingFocusByView.set(this.view, {
      fenceFrom: this.fence.from,
      rowIndex: toVisible,
    });
    replaceFenceBody(this.view, this.fence, nextBody);
    if (focusHandle) {
      queueMicrotask(() => {
        this.mountedRows[toVisible]?.handle.focus();
      });
    }
  }

  private startRowDrag(event: PointerEvent, mounted: MountedRow): void {
    if (event.button !== 0) return;
    const fromVisible = this.mountedRows.indexOf(mounted);
    if (fromVisible < 0 || this.mountedRows.length < 2) return;

    event.preventDefault();
    event.stopPropagation();
    const doc = this.dom.ownerDocument;
    const startY = event.clientY;
    let targetVisible = fromVisible;
    let dragging = false;

    const clearIndicators = () => {
      for (const item of this.mountedRows) {
        item.rowEl.classList.remove("is-dragging", "is-drop-before", "is-drop-after");
      }
    };

    const updateDropTarget = (clientY: number) => {
      clearIndicators();
      mounted.rowEl.classList.add("is-dragging");
      let computed = fromVisible;
      for (let i = 0; i < fromVisible; i += 1) {
        const rect = this.mountedRows[i].rowEl.getBoundingClientRect();
        if (clientY < rect.top + rect.height / 2) {
          computed = i;
          break;
        }
      }
      if (computed === fromVisible) {
        for (let i = this.mountedRows.length - 1; i > fromVisible; i -= 1) {
          const rect = this.mountedRows[i].rowEl.getBoundingClientRect();
          if (clientY > rect.top + rect.height / 2) {
            computed = i;
            break;
          }
        }
      }
      targetVisible = computed;
      if (targetVisible !== fromVisible) {
        const indicatorRow = this.mountedRows[targetVisible].rowEl;
        indicatorRow.classList.add(
          targetVisible < fromVisible ? "is-drop-before" : "is-drop-after"
        );
      }
    };

    const finish = (commit: boolean) => {
      this.dragCleanup?.();
      this.dragCleanup = null;
      clearIndicators();
      if (!commit || !dragging || targetVisible === fromVisible) return;
      const targetMounted = this.mountedRows[targetVisible];
      if (!targetMounted) return;
      const nextBody = reorderGlossRows(
        this.fence.source,
        mounted.actualIndex,
        targetMounted.actualIndex,
        this.fence.kind
      );
      if (nextBody === this.fence.source) return;
      pendingFocusByView.set(this.view, {
        fenceFrom: this.fence.from,
        rowIndex: targetVisible,
      });
      replaceFenceBody(this.view, this.fence, nextBody);
    };

    const onMove = (moveEvent: PointerEvent) => {
      if (!dragging && Math.abs(moveEvent.clientY - startY) < 3) return;
      dragging = true;
      updateDropTarget(moveEvent.clientY);
    };
    const onUp = () => finish(true);
    const onCancel = () => finish(false);
    const onKeyDown = (keyEvent: KeyboardEvent) => {
      if (keyEvent.key === "Escape") {
        keyEvent.preventDefault();
        finish(false);
      }
    };

    try {
      mounted.handle.setPointerCapture?.(event.pointerId);
    } catch {
      // Synthetic pointer events in tests may not support capture.
    }
    doc.addEventListener("pointermove", onMove, true);
    doc.addEventListener("pointerup", onUp, true);
    doc.addEventListener("pointercancel", onCancel, true);
    doc.addEventListener("keydown", onKeyDown, true);
    this.dragCleanup = () => {
      doc.removeEventListener("pointermove", onMove, true);
      doc.removeEventListener("pointerup", onUp, true);
      doc.removeEventListener("pointercancel", onCancel, true);
      doc.removeEventListener("keydown", onKeyDown, true);
      try {
        mounted.handle.releasePointerCapture?.(event.pointerId);
      } catch {
        // Ignore release errors.
      }
    };
  }

  private handleInputKeyDown(event: KeyboardEvent, mounted: MountedRow): void {
    const idx = this.mountedRows.indexOf(mounted);
    const mod = event.metaKey || event.ctrlKey;

    if (mod && !event.altKey) {
      const lower = event.key.toLowerCase();
      if (lower === "z" && !event.shiftKey) {
        event.preventDefault();
        event.stopPropagation();
        undo(this.view);
        return;
      }
      if ((lower === "z" && event.shiftKey) || (lower === "y" && !event.metaKey)) {
        event.preventDefault();
        event.stopPropagation();
        redo(this.view);
        return;
      }
    }

    if (event.altKey && !mod && event.key === "ArrowUp") {
      event.preventDefault();
      event.stopPropagation();
      this.moveMountedRow(mounted, -1);
      return;
    }
    if (event.altKey && !mod && event.key === "ArrowDown") {
      event.preventDefault();
      event.stopPropagation();
      this.moveMountedRow(mounted, 1);
      return;
    }

    if (event.key === "Escape") {
      event.preventDefault();
      event.stopPropagation();
      this.setAddMenuOpen(false);
      exitFence(this.view, this.fence, "below");
      return;
    }

    if (!mounted.multiline && event.key === "Enter" && !event.shiftKey && !mod) {
      event.preventDefault();
      event.stopPropagation();
      if (idx + 1 < this.mountedRows.length) {
        this.focusRow(idx + 1);
      } else {
        exitFence(this.view, this.fence, "below");
      }
      return;
    }

    if (event.key === "ArrowUp" && !event.altKey && !mod && !event.shiftKey) {
      const atTopLine =
        !mounted.multiline ||
        !mounted.input.value.slice(0, mounted.input.selectionStart ?? 0).includes("\n");
      if (atTopLine) {
        event.preventDefault();
        event.stopPropagation();
        if (idx > 0) {
          this.focusRow(idx - 1);
        } else {
          exitFence(this.view, this.fence, "above");
        }
      }
      return;
    }

    if (event.key === "ArrowDown" && !event.altKey && !mod && !event.shiftKey) {
      const atBottomLine =
        !mounted.multiline ||
        !mounted.input.value.slice(mounted.input.selectionEnd ?? 0).includes("\n");
      if (atBottomLine) {
        event.preventDefault();
        event.stopPropagation();
        if (idx + 1 < this.mountedRows.length) {
          this.focusRow(idx + 1);
        } else {
          exitFence(this.view, this.fence, "below");
        }
      }
    }
  }

  private handleInputContextMenu(
    event: MouseEvent,
    target: ActiveGlossInputTarget
  ): void {
    if (!target.supportsFont) return;
    const fonts = this.manager.list();
    const activeFontName = target.getFontName();
    if (fonts.length === 0 && !activeFontName) return;
    event.preventDefault();
    event.stopPropagation();

    const doc = target.input.ownerDocument;
    const menu = new Menu();
    const { input } = target;
    const start = input.selectionStart ?? 0;
    const end = input.selectionEnd ?? 0;
    const hasSelection = end > start;

    menu.addItem((item) => {
      item
        .setTitle(t("gloss.contextCut"))
        .setIcon("scissors")
        .setSection("edit")
        .setDisabled(!hasSelection)
        .onClick(() => {
          const selected = input.value.slice(start, end);
          void doc.defaultView?.navigator?.clipboard?.writeText(selected).catch(() => {});
          const next = input.value.slice(0, start) + input.value.slice(end);
          input.value = next;
          target.commitValue(next);
          input.focus();
          try {
            input.setSelectionRange(start, start);
          } catch {
            // Ignore selection errors.
          }
        });
    });

    menu.addItem((item) => {
      item
        .setTitle(t("gloss.contextCopy"))
        .setIcon("copy")
        .setSection("edit")
        .setDisabled(!hasSelection)
        .onClick(() => {
          const selected = input.value.slice(start, end);
          void doc.defaultView?.navigator?.clipboard?.writeText(selected).catch(() => {});
          input.focus();
        });
    });

    menu.addItem((item) => {
      item
        .setTitle(t("gloss.contextPaste"))
        .setIcon("clipboard")
        .setSection("edit")
        .onClick(() => {
          void doc.defaultView?.navigator?.clipboard
            ?.readText()
            .then((text) => {
              if (!text) return;
              const next = input.value.slice(0, start) + text + input.value.slice(end);
              input.value = next;
              target.commitValue(next);
              const pos = start + text.length;
              input.focus();
              try {
                input.setSelectionRange(pos, pos);
              } catch {
                // Ignore selection errors.
              }
            })
            .catch(() => {});
        });
    });

    if (activeFontName) {
      menu.addItem((item) => {
        item
          .setTitle(t("gloss.removeFont"))
          .setIcon("x")
          .setSection("fonts")
          .onClick(() => target.setFont(null));
      });
    }

    const activeRecord = activeFontName ? this.manager.find(activeFontName) : undefined;
    for (const font of fonts) {
      menu.addItem((item) => {
        item
          .setTitle(formatFontMenuTitle(font))
          .setIcon("type")
          .setSection("fonts")
          .setChecked(Boolean(activeRecord && activeRecord.id === font.id))
          .onClick(() => insertFontRecordIntoGlossInput(target, font));
      });
    }

    menu.showAtMouseEvent(event);
  }

  private focusRow(visibleIndex: number, caret?: number): void {
    const target = this.mountedRows[visibleIndex];
    if (!target) return;
    target.input.focus();
    const pos =
      caret !== undefined
        ? Math.max(0, Math.min(caret, target.input.value.length))
        : target.input.value.length;
    try {
      target.input.setSelectionRange(pos, pos);
    } catch {
      // Ignore selection errors in test environments.
    }
  }

  private applyPendingFocus(): boolean {
    const pending = pendingFocusByView.get(this.view);
    if (!pending || pending.fenceFrom !== this.fence.from) return false;
    pendingFocusByView.delete(this.view);
    if (this.mountedRows.length === 0) return true;
    const clamped = Math.max(0, Math.min(pending.rowIndex, this.mountedRows.length - 1));
    queueMicrotask(() => {
      if (!this.dom.isConnected) return;
      this.focusRow(clamped, pending.caret);
    });
    return true;
  }

  private applyInitialFocus(): void {
    if (this.applyPendingFocus()) return;
    const head = this.view.state.selection.main.head;
    if (head < this.fence.bodyFrom || head > this.fence.bodyTo) return;
    const relOffset = head - this.fence.bodyFrom;
    const allRows = glossRows(this.fence.source);
    let targetVisible = 0;
    let caret: number | undefined;
    let visibleIdx = 0;
    for (const row of allRows) {
      if (row.kind === "blank") continue;
      if (relOffset >= row.from && relOffset <= row.to) {
        targetVisible = visibleIdx;
        caret = Math.max(0, relOffset - row.valueFrom);
        break;
      }
      visibleIdx += 1;
    }
    queueMicrotask(() => {
      if (!this.dom.isConnected) return;
      const doc = this.dom.ownerDocument;
      if (!this.view.hasFocus && !this.view.dom.contains(doc.activeElement)) return;
      this.focusRow(targetVisible, caret);
    });
  }
}

class GlossBlockWidget extends WidgetType {
  constructor(
    private readonly fence: GlossFence,
    private readonly selected: boolean,
    private readonly manager: FontManager,
    private readonly app: App | undefined,
    private readonly fontVersion: number
  ) {
    super();
  }

  eq(other: GlossBlockWidget): boolean {
    return (
      other.selected === this.selected &&
      other.fence.kind === this.fence.kind &&
      other.fence.from === this.fence.from &&
      other.fence.to === this.fence.to &&
      other.fence.source === this.fence.source &&
      other.fontVersion === this.fontVersion
    );
  }

  updateDOM(dom: HTMLElement, view: EditorView): boolean {
    const controller = controllersByDom.get(dom);
    if (!controller) return false;
    const expectedMode = this.selected ? "edit" : "view";
    if (controller.mode !== expectedMode || controller.fence.kind !== this.fence.kind) {
      return false;
    }
    controller.sync(this.fence, this.fontVersion, view);
    return true;
  }

  toDOM(view: EditorView): HTMLElement {
    const doc = view.dom.ownerDocument;
    const dom = doc.createElement("div");
    dom.dataset.langscapeGlossKind = this.fence.kind;
    if (this.selected) {
      dom.className = "langscape-gloss-widget langscape-gloss-editor";
      dom.dataset.langscapeGlossMode = "edit";
      const controller = new GlossEditController(
        dom,
        view,
        this.app,
        this.manager,
        this.fence,
        this.fontVersion
      );
      controllersByDom.set(dom, controller);
    } else {
      dom.className = "langscape-gloss-widget langscape-gloss-view";
      dom.dataset.langscapeGlossMode = "view";
      const controller = new GlossViewController(
        dom,
        view,
        this.manager,
        this.fence,
        this.fontVersion
      );
      controllersByDom.set(dom, controller);
    }
    return dom;
  }

  destroy(dom: HTMLElement): void {
    const controller = controllersByDom.get(dom);
    if (controller && controller.mode === "edit") {
      controller.destroy();
    }
    controllersByDom.delete(dom);
  }

  ignoreEvent(event: Event): boolean {
    if (this.selected) return true;
    return event.type !== "copy";
  }
}

export function createGlossLivePreviewExtension(
  manager: FontManager,
  app?: App
): Extension {
  const buildDecorations = (state: EditorState): DecorationSet => {
    if (isSourceMode(state) || isLingGlossActive(app)) return Decoration.none;
    const fences = findGlossFences(state.doc.toString());
    if (fences.length === 0) return Decoration.none;
    const ranges = fences.map((fence) =>
      Decoration.replace({
        widget: new GlossBlockWidget(
          fence,
          isFenceSelected(state, fence),
          manager,
          app,
          manager.version
        ),
        block: true,
      }).range(fence.from, fence.to)
    );
    return Decoration.set(ranges, true);
  };

  return StateField.define<DecorationSet>({
    create(state) {
      return buildDecorations(state);
    },
    update(value, tr) {
      if (
        !tr.docChanged &&
        !tr.selection &&
        !hasGlossRefresh(tr) &&
        isSourceMode(tr.startState) === isSourceMode(tr.state)
      ) {
        return value;
      }
      return buildDecorations(tr.state);
    },
    provide: (field) => EditorView.decorations.from(field),
  });
}
