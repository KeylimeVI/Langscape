import { Menu, Notice } from "obsidian";
import { Transaction, type Extension, type Text } from "@codemirror/state";
import { ViewPlugin, type EditorView, type ViewUpdate } from "@codemirror/view";
import type { FontManager } from "../fonts/manager";
import { decorateFontSpans } from "../fonts/render";
import { t } from "../i18n";
import {
  expandRect,
  findTables,
  hasMarkers,
  isSingleCellSelection,
  mergeDirectionally,
  mergeSelection,
  neighboringRect,
  normalizeRect,
  normalizeRightMarkers,
  parseTableAt,
  plainCellText,
  rectFromCell,
  resolveLayout,
  resolveSelectionHead,
  sameMergeGroup,
  serializeTable,
  splitCellAt,
  type CellCoord,
  type MarkdownTable,
  type MergeDirection,
  type TableCell,
  type TableLayout,
  type TableRect,
} from "./model";
import {
  applyTableLayout,
  cellAt,
  cellEditable,
  cellIsEmpty,
  clearSelection,
  closestVisibleCellInTable,
  domRowTexts,
  isCoveredCell,
  paintSelection,
  resetTableLayout,
} from "./render";

interface TableMeta {
  table: MarkdownTable;
  startLine: number;
}

interface SelectionState {
  anchorR: number;
  anchorC: number;
  focusR: number;
  focusC: number;
}

interface PendingFocus {
  startLine: number;
  r: number;
  c: number;
  expires: number;
}

export interface ObsidianTableCell {
  row: number;
  col: number;
  el: HTMLTableCellElement;
  table?: ObsidianTableWidget;
}

export interface ObsidianSelectionBounds {
  minRow: number;
  maxRow: number;
  minCol: number;
  maxCol: number;
}

export interface ObsidianTableWidget {
  tableEl: HTMLTableElement | null;
  containerEl: HTMLElement;
  rows: ObsidianTableCell[][];
  selectedCells: ObsidianTableCell[];
  selectionAnchor: ObsidianTableCell | null;
  selectionHead: ObsidianTableCell | null;
  getCellAt(row: number, col: number): ObsidianTableCell | null;
  getClosestCell(clientX: number, clientY: number): ObsidianTableCell;
  getSelectionBounds(): ObsidianSelectionBounds | null;
  validateSelectionBounds(bounds: ObsidianSelectionBounds): ObsidianSelectionBounds;
  selectCells(anchor: ObsidianTableCell, head: ObsidianTableCell, isDragging?: boolean): void;
  deselectCells(): void;
  onCellSelectionChange(): void;
  placeCursorInCell?(cell: ObsidianTableCell, position: string): void;
}

const OBSIDIAN_SELECTION_CLASSES = [
  "mod-dragging",
  "is-selected",
  "start",
  "end",
  "top",
  "bottom",
] as const;

const DRAG_IGNORE_SELECTOR =
  ".table-row-drag-handle, .table-col-drag-handle, .table-row-btn, .table-col-btn, .langscape-font-live-preview, .langscape-font-empty-placeholder";

function isObsidianTableWidget(value: unknown): value is ObsidianTableWidget {
  if (!value || typeof value !== "object") return false;
  const candidate = value as Partial<ObsidianTableWidget>;
  return (
    Array.isArray(candidate.rows) &&
    candidate.containerEl instanceof HTMLElement &&
    typeof candidate.getCellAt === "function" &&
    typeof candidate.getClosestCell === "function" &&
    typeof candidate.getSelectionBounds === "function" &&
    typeof candidate.validateSelectionBounds === "function" &&
    typeof candidate.selectCells === "function" &&
    typeof candidate.deselectCells === "function" &&
    typeof candidate.onCellSelectionChange === "function"
  );
}

function findObsidianTableWidget(tableEl: HTMLTableElement): ObsidianTableWidget | null {
  const widgetEl = tableEl.closest<HTMLElement>(".cm-table-widget");
  if (!widgetEl) return null;
  const carrier = widgetEl as HTMLElement & {
    cmTile?: { widget?: unknown };
    cmView?: { widget?: unknown };
  };
  const candidate = carrier.cmTile?.widget ?? carrier.cmView?.widget ?? null;
  if (!isObsidianTableWidget(candidate)) return null;
  if (candidate.tableEl && candidate.tableEl !== tableEl) return null;
  return candidate;
}

/**
 * Geometry-based visible-cell lookup for Obsidian's TableWidget.
 *
 * Obsidian's built-in `getClosestCell` scans column 0 for the row and then
 * breaks out of the row/column loops as soon as distance increases. Hidden
 * covered cells (`display: none`) report `{0, 0, 0, 0}` rects, which causes
 * that loop to abort immediately and snap the selection head to the cell
 * before the first covered cell. Scanning visible cells by bounding-box
 * containment and Euclidean box distance handles arbitrary rowspans, colspans,
 * header-crossing merges, RTL layouts, and out-of-table drag clamping cleanly.
 */
function closestObsidianCell(
  widget: ObsidianTableWidget,
  clientX: number,
  clientY: number
): ObsidianTableCell | null {
  let best: ObsidianTableCell | null = null;
  let bestDistSq = Infinity;
  let bestManhattan = Infinity;

  for (const row of widget.rows) {
    if (!row) continue;
    for (const cell of row) {
      const el = cell?.el;
      if (!el || isCoveredCell(el)) continue;
      const box = el.getBoundingClientRect();
      if (box.width <= 0 || box.height <= 0) continue;
      if (
        clientX >= box.left &&
        clientX <= box.right &&
        clientY >= box.top &&
        clientY <= box.bottom
      ) {
        return cell;
      }
      const dx =
        clientX < box.left ? box.left - clientX : clientX > box.right ? clientX - box.right : 0;
      const dy =
        clientY < box.top ? box.top - clientY : clientY > box.bottom ? clientY - box.bottom : 0;
      const distSq = dx * dx + dy * dy;
      const manhattan = dx + dy;
      if (distSq < bestDistSq || (distSq === bestDistSq && manhattan < bestManhattan)) {
        bestDistSq = distSq;
        bestManhattan = manhattan;
        best = cell;
      }
    }
  }
  return best;
}

function widgetSelectionMatchesDom(
  widget: ObsidianTableWidget,
  bounds: ObsidianSelectionBounds,
  layout: TableLayout
): boolean {
  const expectedCount =
    (bounds.maxRow - bounds.minRow + 1) * (bounds.maxCol - bounds.minCol + 1);
  if (widget.selectedCells.length !== expectedCount) return false;
  for (let u = bounds.minRow; u <= bounds.maxRow; u++) {
    const row = widget.rows[u];
    if (!row) return false;
    for (let f = bounds.minCol; f <= bounds.maxCol; f++) {
      const cell = row[f];
      if (!cell) return false;
      const el = cell.el;
      if (
        !el.classList.contains("is-selected") ||
        !el.classList.contains("langscape-table-selected")
      ) {
        return false;
      }
      const group = layout.byCell[u]?.[f] ?? null;
      const covered = Boolean(
        (group && (u !== group.r || f !== group.c)) || isCoveredCell(el)
      );
      if (covered) continue;
      const r1 = group ? group.r : u;
      const r2 = group ? group.r + group.rowSpan - 1 : u;
      const c1 = group ? group.c : f;
      const c2 = group ? group.c + group.colSpan - 1 : f;
      if (el.classList.contains("start") !== (c1 === bounds.minCol)) return false;
      if (el.classList.contains("end") !== (c2 === bounds.maxCol)) return false;
      if (el.classList.contains("top") !== (r1 === bounds.minRow)) return false;
      if (el.classList.contains("bottom") !== (r2 === bounds.maxRow)) return false;
    }
  }
  return true;
}

function selectionRect(selection: SelectionState, table: MarkdownTable): TableRect {
  return normalizeRect(
    {
      r1: selection.anchorR,
      c1: selection.anchorC,
      r2: selection.focusR,
      c2: selection.focusC,
    },
    table.rows.length,
    table.columns
  );
}

function sameShape(table: MarkdownTable, domRows: string[][]): boolean {
  if (table.rows.length !== domRows.length) return false;
  for (let r = 0; r < domRows.length; r++) {
    if (table.rows[r].length !== domRows[r].length) return false;
    for (let c = 0; c < domRows[r].length; c++) {
      if (plainCellText(table.rows[r][c].text) !== plainCellText(domRows[r][c])) return false;
    }
  }
  return true;
}

function looseShape(table: MarkdownTable, domRows: string[][]): boolean {
  if (table.rows.length !== domRows.length) return false;
  for (let r = 0; r < domRows.length; r++) {
    if (table.rows[r].length !== domRows[r].length) return false;
  }
  return true;
}

function layoutMatchesDom(tableEl: HTMLTableElement, layout: ReturnType<typeof resolveLayout>): boolean {
  if (!cellAt(tableEl, 0, 0)) return false;
  const applied = layout.groups.filter(
    (group) => group.contentR === group.r && group.contentC === group.c
  );
  if (applied.length === 0) {
    return (
      !tableEl.classList.contains("langscape-merged-table") &&
      !tableEl.classList.contains("langscape-table-unified")
    );
  }
  if (!tableEl.classList.contains("langscape-merged-table")) return false;
  const hasHeaderCrossing = applied.some((group) => group.r === 0 && group.rowSpan > 1);
  const canUnify = Boolean(tableEl.tHead && tableEl.tBodies[0]);
  if (hasHeaderCrossing && canUnify && tableEl.tHead!.rows.length > 0) return false;
  if (!hasHeaderCrossing && tableEl.classList.contains("langscape-table-unified")) return false;
  for (const group of applied) {
    const anchor = cellAt(tableEl, group.r, group.c);
    if (!anchor) return false;
    if (group.rowSpan > 1 && anchor.rowSpan !== group.rowSpan) return false;
    if (group.colSpan > 1 && anchor.colSpan !== group.colSpan) return false;
    for (let r = group.r; r < group.r + group.rowSpan; r++) {
      for (let c = group.c; c < group.c + group.colSpan; c++) {
        if (r === group.r && c === group.c) continue;
        if (!cellAt(tableEl, r, c)?.classList.contains("langscape-table-covered")) return false;
      }
    }
  }
  return true;
}

function hasRightMarker(table: MarkdownTable): boolean {
  return table.rows.some((row) => row.some((cell) => cell.marker?.includes(">") ?? false));
}

interface PendingTableMenu {
  at: number;
  build: (menu: Menu) => void;
}

let pendingTableMenu: PendingTableMenu | null = null;

function findMethodDescriptor<T extends object, K extends keyof T>(
  target: T,
  key: K
): TypedPropertyDescriptor<T[K]> | undefined {
  let current: object | null = target;
  while (current) {
    const desc = Object.getOwnPropertyDescriptor(current, key);
    if (desc) return desc as TypedPropertyDescriptor<T[K]>;
    current = Object.getPrototypeOf(current) as object | null;
  }
  return undefined;
}

/**
 * Obsidian renders table cells with its own menu and does not fire
 * `editor-menu` for them. Append Langscape's items to that native menu so
 * copy/paste and the rest of Obsidian's actions stay available.
 */
export function installTableMenuPatch(): () => void {
  const originalMouse = findMethodDescriptor(Menu.prototype, "showAtMouseEvent")?.value;
  const originalPosition = findMethodDescriptor(Menu.prototype, "showAtPosition")?.value;

  const consume = (menu: Menu): void => {
    const pending = pendingTableMenu;
    pendingTableMenu = null;
    if (!pending || Date.now() - pending.at >= 1500) return;
    try {
      pending.build(menu);
    } catch (error) {
      console.error("[langscape] table menu failed", error);
    }
  };

  if (originalMouse) {
    Menu.prototype.showAtMouseEvent = function (this: Menu, event: MouseEvent): Menu {
      consume(this);
      return originalMouse.call(this, event);
    };
  }
  if (originalPosition) {
    Menu.prototype.showAtPosition = function (
      this: Menu,
      position: Parameters<Menu["showAtPosition"]>[0],
      doc?: Document
    ): Menu {
      consume(this);
      return originalPosition.call(this, position, doc);
    };
  }

  return () => {
    if (originalMouse) Menu.prototype.showAtMouseEvent = originalMouse;
    if (originalPosition) Menu.prototype.showAtPosition = originalPosition;
  };
}

function groupSpanAt(table: MarkdownTable, r: number, c: number): number {
  const layout = resolveLayout(table);
  const group = layout.byCell[r]?.[c];
  return group ? group.rowSpan * group.colSpan : 1;
}

/**
 * Live Preview / source-mode table decoration.
 *
 * Obsidian's table widget keeps one DOM cell per Markdown cell and maps each
 * cell to a source position. Covered cells are therefore hidden rather than
 * removed, which keeps cell editing and source mapping intact.
 */
export function createMergedTableExtension(fontManager?: FontManager): Extension {
  return ViewPlugin.fromClass(
    class {
      private readonly controller: MergedTableController;

      constructor(view: EditorView) {
        this.controller = new MergedTableController(view, fontManager);
      }

      update(update: ViewUpdate): void {
        this.controller.update(update);
      }

      destroy(): void {
        this.controller.destroy();
      }
    }
  );
}

export class MergedTableController {
  private readonly metas = new WeakMap<HTMLTableElement, TableMeta>();
  private readonly selections = new WeakMap<HTMLTableElement, SelectionState>();
  private readonly anchors = new WeakMap<HTMLTableElement, CellCoord>();
  private readonly selectionByLine = new Map<number, { state: SelectionState; at: number }>();
  private readonly widgets = new WeakMap<HTMLTableElement, ObsidianTableWidget>();
  private readonly widgetRestorers = new Map<ObsidianTableWidget, () => void>();
  private readonly bound = new WeakSet<HTMLTableElement>();
  private readonly known = new Set<HTMLTableElement>();
  private readonly cleanup: Array<() => void> = [];
  private scanFrame: number | null = null;
  private docCache: { doc: Text; lines: string[]; tables: MarkdownTable[] } | null = null;
  private pendingFocus: PendingFocus | null = null;
  private normalizing = false;
  private destroyed = false;

  constructor(
    private readonly view: EditorView,
    private readonly fontManager?: FontManager
  ) {
    const doc = this.view.dom.ownerDocument;
    const clearOutside = (event: PointerEvent): void => {
      const target = event.target as HTMLElement | null;
      if (target?.closest(".menu, .langscape-font-live-preview")) return;
      const clickedTable = target?.closest<HTMLTableElement>(".cm-table-widget table") ?? null;
      for (const tableEl of this.known) {
        if (tableEl === clickedTable) continue;
        const widget = this.widgets.get(tableEl);
        if (widget) {
          if (clickedTable !== null) widget.deselectCells();
          continue;
        }
        clearSelection(tableEl);
        this.selections.delete(tableEl);
        this.anchors.delete(tableEl);
        const meta = this.metas.get(tableEl);
        if (meta) this.selectionByLine.delete(meta.startLine);
      }
      if (!clickedTable) {
        this.selectionByLine.clear();
      }
    };
    doc.addEventListener("pointerdown", clearOutside, true);
    this.cleanup.push(() => doc.removeEventListener("pointerdown", clearOutside, true));

    // Obsidian swaps a table cell between its static wrapper and a nested
    // editor. Re-scan when that happens so the static wrapper is decorated
    // again after editing.
    const observer = new MutationObserver(() => this.scheduleScan());
    observer.observe(this.view.contentDOM, { childList: true, subtree: true });
    this.cleanup.push(() => observer.disconnect());

    this.scheduleScan();
  }

  update(update: ViewUpdate): void {
    if (update.docChanged) this.docCache = null;
    if (
      update.docChanged ||
      update.viewportChanged ||
      update.selectionSet ||
      update.focusChanged
    ) {
      this.scheduleScan();
    }
  }

  destroy(): void {
    this.destroyed = true;
    if (this.scanFrame !== null) {
      (this.view.dom.ownerDocument.defaultView ?? window).cancelAnimationFrame(this.scanFrame);
    }
    for (const restore of this.widgetRestorers.values()) restore();
    this.widgetRestorers.clear();
    for (const tableEl of this.known) {
      resetTableLayout(tableEl);
    }
    this.known.clear();
    for (const remove of [...this.cleanup]) remove();
    this.cleanup.length = 0;
    this.selectionByLine.clear();
  }

  private scheduleScan(): void {
    if (this.destroyed || this.scanFrame !== null) return;
    const win = this.view.dom.ownerDocument.defaultView ?? window;
    this.scanFrame = win.requestAnimationFrame(() => {
      this.scanFrame = null;
      this.scan();
    });
  }

  private lines(): string[] {
    const doc = this.view.state.doc;
    if (this.docCache?.doc === doc) return this.docCache.lines;
    const lines = doc.toString().split("\n");
    this.docCache = { doc, lines, tables: findTables(lines) };
    return lines;
  }

  private tables(): MarkdownTable[] {
    this.lines();
    return this.docCache?.tables ?? [];
  }

  private locate(tableEl: HTMLTableElement): TableMeta | null {
    let hint: number | null = null;
    try {
      const pos = this.view.posAtDOM(tableEl);
      hint = this.view.state.doc.lineAt(Math.max(0, Math.min(pos, this.view.state.doc.length))).number - 1;
    } catch {
      hint = null;
    }

    const domRows = domRowTexts(tableEl);
    const tables = this.tables();
    const model =
      hint === null
        ? null
        : tables.find((candidate) => hint >= candidate.startLine && hint <= candidate.endLine) ?? null;
    const exact = tables.filter((candidate) => sameShape(candidate, domRows));
    if (exact.length > 0) {
      const near =
        hint === null
          ? undefined
          : exact.find((candidate) => hint >= candidate.startLine && hint <= candidate.endLine);
      const match = near ?? exact[0];
      return { table: match, startLine: match.startLine };
    }
    if (model && looseShape(model, domRows)) {
      return { table: model, startLine: model.startLine };
    }
    const previous = this.metas.get(tableEl);
    if (previous) {
      const candidate = parseTableAt(this.lines(), previous.startLine);
      if (candidate && looseShape(candidate, domRows)) {
        return { table: candidate, startLine: candidate.startLine };
      }
    }
    const byShape = tables.find((candidate) => looseShape(candidate, domRows));
    if (byShape) return { table: byShape, startLine: byShape.startLine };
    return null;
  }

  private scan(): void {
    if (this.destroyed || !this.view.dom.isConnected) return;
    if (this.pendingFocus && Date.now() > this.pendingFocus.expires) {
      this.pendingFocus = null;
    }
    const domTables = [
      ...this.view.contentDOM.querySelectorAll<HTMLTableElement>("table"),
    ].filter(
      (table) =>
        table.closest(".cm-table-widget") !== null &&
        table.parentElement?.closest("table") === null
    );

    let normalize: TableMeta | null = null;
    const current = new Set<HTMLTableElement>();

    for (const tableEl of domTables) {
      current.add(tableEl);
      const meta = this.locate(tableEl);
      if (!meta) {
        if (this.known.has(tableEl)) resetTableLayout(tableEl);
        continue;
      }
      this.known.add(tableEl);
      this.metas.set(tableEl, meta);

      const layout = resolveLayout(meta.table);
      const signature =
        `${meta.table.rows.length}x${meta.table.columns}:` +
        layout.groups
          .map((group) => `${group.r},${group.c},${group.rowSpan},${group.colSpan},${group.contentR},${group.contentC}`)
          .join(";");
      let layoutChanged = false;
      if (
        tableEl.dataset.langscapeSignature !== signature ||
        !layoutMatchesDom(tableEl, layout)
      ) {
        applyTableLayout(tableEl, meta.table, layout);
        tableEl.dataset.langscapeSignature = signature;
        layoutChanged = true;
      }

      const widget = this.attachWidget(tableEl);
      if (widget) {
        this.syncWidgetSelection(tableEl, meta, layout, widget, layoutChanged);
      } else {
        const saved = this.selectionByLine.get(meta.startLine);
        if (saved) {
          if (Date.now() - saved.at < 60_000) {
            this.selections.set(tableEl, saved.state);
          } else {
            this.selectionByLine.delete(meta.startLine);
          }
        }
        const selection = this.selections.get(tableEl);
        const expanded = selection
          ? expandRect(meta.table, layout, selectionRect(selection, meta.table))
          : null;
        paintSelection(
          tableEl,
          layout,
          expanded && !isSingleCellSelection(layout, expanded) ? expanded : null
        );
      }

      this.decorateStaticCells(tableEl);
      this.bind(tableEl);

      if (hasMarkers(meta.table) && hasRightMarker(meta.table)) normalize = meta;
      if (this.pendingFocus && this.pendingFocus.startLine === meta.startLine) {
        this.focusCell(tableEl, meta, this.pendingFocus.r, this.pendingFocus.c);
      }
    }

    const activeWidgets = new Set<ObsidianTableWidget>();
    for (const tableEl of current) {
      const widget = this.widgets.get(tableEl);
      if (widget) activeWidgets.add(widget);
    }

    for (const tableEl of this.known) {
      if (!current.has(tableEl)) {
        this.selections.delete(tableEl);
        this.anchors.delete(tableEl);
        resetTableLayout(tableEl);
        this.known.delete(tableEl);
      }
    }

    for (const [widget, restore] of this.widgetRestorers) {
      if (!activeWidgets.has(widget)) {
        restore();
        this.widgetRestorers.delete(widget);
      }
    }

    if (normalize) this.normalizeTable(normalize);
  }

  private decorateStaticCells(tableEl: HTMLTableElement): void {
    if (!this.fontManager) return;
    for (const wrapper of tableEl.querySelectorAll<HTMLElement>(".table-cell-wrapper")) {
      if (wrapper.style.display === "none") continue;
      if (wrapper.querySelector(".cm-editor, .cm-s-obsidian")) continue;
      if (wrapper.querySelector(".langscape-font")) continue;
      const text = wrapper.textContent ?? "";
      if (!text.includes("{") && !text.includes("'''")) continue;
      decorateFontSpans(wrapper, this.fontManager);
    }
  }

  private focusCell(tableEl: HTMLTableElement, meta: TableMeta, r: number, c: number): void {
    const pending = this.pendingFocus;
    if (!pending) return;
    if (Date.now() > pending.expires) {
      this.pendingFocus = null;
      return;
    }
    const cell = cellAt(tableEl, r, c);
    if (!cell) return;
    const editable = cellEditable(cell);
    try {
      editable.focus({ preventScroll: true });
    } catch {
      editable.focus();
    }
    const doc = this.view.dom.ownerDocument;
    const selection = doc.getSelection();
    if (selection && editable.isContentEditable) {
      const range = doc.createRange();
      range.selectNodeContents(editable);
      range.collapse(false);
      selection.removeAllRanges();
      selection.addRange(range);
    }
    if (doc.activeElement === editable || cell.contains(doc.activeElement)) {
      this.pendingFocus = null;
      return;
    }
    // Obsidian's table editor owns focus; fall back to a source cursor on the
    // anchor cell's line so the next keystroke still goes somewhere sensible.
    try {
      const line = meta.table.lineNumbers[Math.min(r, meta.table.lineNumbers.length - 1)];
      if (line !== undefined) {
        const pos = this.view.state.doc.line(line + 1).from;
        this.view.dispatch({ selection: { anchor: pos } });
        this.pendingFocus = null;
      }
    } catch {
      // Leave pending focus for the next scan.
    }
  }

  private applyRows(
    tableEl: HTMLTableElement,
    meta: TableMeta,
    rows: TableCell[][],
    anchor: { r: number; c: number }
  ): boolean {
    if (this.destroyed) return false;
    const lines = this.lines();
    const fresh = this.locate(tableEl) ?? meta;
    const current = parseTableAt(lines, fresh.startLine);
    if (!current) return false;
    if (current.columns !== fresh.table.columns || current.rows.length !== fresh.table.rows.length) {
      return false;
    }
    const serialized = serializeTable(current, rows, lines);
    if (!serialized) return false;

    const from = this.view.state.doc.line(serialized.fromLine + 1).from;
    const to = this.view.state.doc.line(serialized.toLine + 1).to;
    this.pendingFocus = {
      startLine: current.startLine,
      r: anchor.r,
      c: anchor.c,
      expires: Date.now() + 4000,
    };
    this.view.dispatch({
      changes: { from, to, insert: serialized.text },
      userEvent: "input.langscape-table",
    });
    this.scheduleScan();
    return true;
  }

  private normalizeTable(meta: TableMeta): void {
    if (this.normalizing) return;
    const rows = normalizeRightMarkers(meta.table);
    if (!rows) return;
    const lines = this.lines();
    const current = parseTableAt(lines, meta.startLine);
    if (!current) return;
    if (current.columns !== meta.table.columns || current.rows.length !== meta.table.rows.length) {
      return;
    }
    const serialized = serializeTable(current, rows, lines);
    if (!serialized) return;
    this.normalizing = true;
    try {
      this.view.dispatch({
        changes: {
          from: this.view.state.doc.line(serialized.fromLine + 1).from,
          to: this.view.state.doc.line(serialized.toLine + 1).to,
          insert: serialized.text,
        },
        annotations: Transaction.addToHistory.of(false),
      });
      this.docCache = null;
    } finally {
      this.normalizing = false;
    }
    this.scheduleScan();
  }

  private attachWidget(tableEl: HTMLTableElement): ObsidianTableWidget | null {
    const widget = findObsidianTableWidget(tableEl);
    if (!widget) {
      this.widgets.delete(tableEl);
      return null;
    }
    this.widgets.set(tableEl, widget);
    this.patchWidget(widget);
    return widget;
  }

  private widgetLayout(
    widget: ObsidianTableWidget
  ): { tableEl: HTMLTableElement; meta: TableMeta; layout: TableLayout } | null {
    const tableEl = widget.tableEl;
    if (!tableEl) return null;
    let meta = this.metas.get(tableEl) ?? null;
    if (
      !meta ||
      meta.table.rows.length !== widget.rows.length ||
      (widget.rows[0] && meta.table.columns !== widget.rows[0].length)
    ) {
      meta = this.locate(tableEl);
      if (meta) this.metas.set(tableEl, meta);
    }
    if (!meta) return null;
    return { tableEl, meta, layout: resolveLayout(meta.table) };
  }

  private applyWidgetSelectionClasses(
    widget: ObsidianTableWidget,
    bounds: ObsidianSelectionBounds,
    layout: TableLayout | null,
    isDragging: boolean
  ): void {
    const selected: ObsidianTableCell[] = [];
    for (let u = bounds.minRow; u <= bounds.maxRow; u++) {
      const row = widget.rows[u];
      if (!row) continue;
      for (let f = bounds.minCol; f <= bounds.maxCol; f++) {
        const cell = row[f];
        if (!cell) continue;
        const group = layout?.byCell[u]?.[f] ?? null;
        const covered = Boolean(
          (group && (u !== group.r || f !== group.c)) || isCoveredCell(cell.el)
        );
        cell.el.classList.add("is-selected", "langscape-table-selected");
        cell.el.setAttribute("aria-selected", "true");
        if (isDragging) cell.el.classList.add("mod-dragging");
        if (!covered) {
          const r1 = group ? group.r : u;
          const r2 = group ? group.r + group.rowSpan - 1 : u;
          const c1 = group ? group.c : f;
          const c2 = group ? group.c + group.colSpan - 1 : f;
          if (c1 === bounds.minCol) cell.el.classList.add("start");
          if (c2 === bounds.maxCol) cell.el.classList.add("end");
          if (r1 === bounds.minRow) cell.el.classList.add("top");
          if (r2 === bounds.maxRow) cell.el.classList.add("bottom");
        }
        selected.push(cell);
      }
    }
    widget.selectedCells = selected;
    widget.containerEl.classList.add("has-selection");
  }

  private syncWidgetSelection(
    tableEl: HTMLTableElement,
    meta: TableMeta,
    layout: TableLayout,
    widget: ObsidianTableWidget,
    layoutChanged: boolean
  ): void {
    if (widget.selectionAnchor && widget.selectionHead) {
      const bounds = widget.getSelectionBounds();
      if (
        bounds &&
        !isSingleCellSelection(layout, {
          r1: bounds.minRow,
          c1: bounds.minCol,
          r2: bounds.maxRow,
          c2: bounds.maxCol,
        })
      ) {
        if (layoutChanged || !widgetSelectionMatchesDom(widget, bounds, layout)) {
          const wasDragging = widget.selectedCells.some((cell) =>
            cell.el.classList.contains("mod-dragging")
          );
          for (const cell of tableEl.querySelectorAll<HTMLTableCellElement>("th, td")) {
            cell.classList.remove(...OBSIDIAN_SELECTION_CLASSES);
          }
          clearSelection(tableEl);
          this.applyWidgetSelectionClasses(widget, bounds, layout, wasDragging);
        }
        const state: SelectionState = {
          anchorR: widget.selectionAnchor.row,
          anchorC: widget.selectionAnchor.col,
          focusR: widget.selectionHead.row,
          focusC: widget.selectionHead.col,
        };
        this.selections.set(tableEl, state);
        this.selectionByLine.set(meta.startLine, { state, at: Date.now() });
        return;
      }
      widget.deselectCells();
      return;
    }

    if (tableEl.querySelector(".langscape-table-selected")) {
      clearSelection(tableEl);
    }
    this.selections.delete(tableEl);
  }

  private patchWidget(widget: ObsidianTableWidget): void {
    if (this.widgetRestorers.has(widget)) return;

    const origGetClosestCell = widget.getClosestCell;
    const origGetSelectionBounds = widget.getSelectionBounds;
    const origDeselectCells = widget.deselectCells;
    const origPlaceCursorInCell = widget.placeCursorInCell;

    const keys = [
      "getClosestCell",
      "getSelectionBounds",
      "selectCells",
      "deselectCells",
      ...(origPlaceCursorInCell ? ["placeCursorInCell"] : []),
    ] as const;
    const saved = new Map<string, PropertyDescriptor | undefined>();
    for (const key of keys) {
      saved.set(key, Object.getOwnPropertyDescriptor(widget, key));
    }

    widget.getClosestCell = (clientX: number, clientY: number): ObsidianTableCell => {
      const closest = closestObsidianCell(widget, clientX, clientY);
      if (closest) return closest;
      return origGetClosestCell.call(widget, clientX, clientY);
    };

    widget.getSelectionBounds = (): ObsidianSelectionBounds | null => {
      const raw = origGetSelectionBounds.call(widget);
      if (!raw) return null;
      const info = this.widgetLayout(widget);
      if (!info || info.layout.groups.length === 0) return raw;
      const expanded = expandRect(info.meta.table, info.layout, {
        r1: raw.minRow,
        c1: raw.minCol,
        r2: raw.maxRow,
        c2: raw.maxCol,
      });
      return widget.validateSelectionBounds({
        minRow: expanded.r1,
        maxRow: expanded.r2,
        minCol: expanded.c1,
        maxCol: expanded.c2,
      });
    };

    widget.deselectCells = (): void => {
      const prevCells = [...widget.selectedCells];
      origDeselectCells.call(widget);
      for (const cell of prevCells) {
        cell.el.classList.remove("langscape-table-selected");
        cell.el.removeAttribute("aria-selected");
      }
      const tableEl = widget.tableEl;
      if (tableEl) {
        clearSelection(tableEl);
        this.selections.delete(tableEl);
        const meta = this.metas.get(tableEl);
        if (meta) this.selectionByLine.delete(meta.startLine);
      }
    };

    widget.selectCells = (
      anchor: ObsidianTableCell,
      head: ObsidianTableCell,
      isDragging = false
    ): void => {
      if (!anchor || !head) {
        widget.deselectCells();
        return;
      }
      if (anchor.table && anchor.table !== widget) {
        anchor = head;
      }
      const info = this.widgetLayout(widget);
      const prevAnchor = widget.selectionAnchor;
      const prevHead = widget.selectionHead;

      let nextHead = head;
      if (info && info.layout.groups.length > 0) {
        const resolved = resolveSelectionHead(
          info.layout,
          { r: anchor.row, c: anchor.col },
          { r: head.row, c: head.col },
          prevAnchor ? { r: prevAnchor.row, c: prevAnchor.col } : null,
          prevHead ? { r: prevHead.row, c: prevHead.col } : null,
          isDragging
        );
        if (resolved === "keep") return;
        if (resolved === null) {
          widget.deselectCells();
          return;
        }
        nextHead = widget.getCellAt(resolved.r, resolved.c) ?? head;
      } else if (anchor === head) {
        widget.deselectCells();
        return;
      }

      if (
        prevAnchor === anchor &&
        prevHead === nextHead &&
        !isDragging &&
        widget.selectedCells.length > 0
      ) {
        return;
      }

      widget.deselectCells();
      if (anchor === nextHead) return;

      widget.selectionAnchor = anchor;
      widget.selectionHead = nextHead;
      const bounds = widget.getSelectionBounds();
      if (!bounds) {
        widget.selectionAnchor = null;
        widget.selectionHead = null;
        return;
      }
      if (
        info &&
        isSingleCellSelection(info.layout, {
          r1: bounds.minRow,
          c1: bounds.minCol,
          r2: bounds.maxRow,
          c2: bounds.maxCol,
        })
      ) {
        widget.selectionAnchor = null;
        widget.selectionHead = null;
        return;
      }

      this.applyWidgetSelectionClasses(widget, bounds, info?.layout ?? null, isDragging);
      const doc = widget.containerEl.ownerDocument;
      const domSelection = doc.getSelection();
      if (domSelection && !domSelection.isCollapsed) {
        const anchorNode = domSelection.anchorNode;
        const anchorEl =
          anchorNode?.nodeType === 1
            ? (anchorNode as Element)
            : anchorNode?.parentElement ?? null;
        if (anchorEl && !anchorEl.closest(".cm-editor")) {
          domSelection.removeAllRanges();
        }
      }
      widget.onCellSelectionChange();

      if (info) {
        const state: SelectionState = {
          anchorR: anchor.row,
          anchorC: anchor.col,
          focusR: nextHead.row,
          focusC: nextHead.col,
        };
        this.selections.set(info.tableEl, state);
        this.selectionByLine.set(info.meta.startLine, { state, at: Date.now() });
      }
    };

    if (origPlaceCursorInCell) {
      widget.placeCursorInCell = (cell: ObsidianTableCell, position: string): void => {
        let target = cell;
        const info = this.widgetLayout(widget);
        if (info && cell) {
          const group = info.layout.byCell[cell.row]?.[cell.col];
          if (group && (group.r !== cell.row || group.c !== cell.col)) {
            target = widget.getCellAt(group.r, group.c) ?? cell;
          }
        }
        origPlaceCursorInCell.call(widget, target, position);
      };
    }

    this.widgetRestorers.set(widget, () => {
      for (const key of keys) {
        const prev = saved.get(key);
        if (prev) {
          Object.defineProperty(widget, key, prev);
        } else {
          delete (widget as unknown as Record<string, unknown>)[key];
        }
      }
    });
  }

  private clearTableSelection(tableEl: HTMLTableElement, meta?: TableMeta): void {
    const widget = this.widgets.get(tableEl);
    if (widget) {
      widget.deselectCells();
      return;
    }
    clearSelection(tableEl);
    this.selections.delete(tableEl);
    const info = meta ?? this.metas.get(tableEl);
    if (info) this.selectionByLine.delete(info.startLine);
  }

  private updateSelection(
    tableEl: HTMLTableElement,
    meta: TableMeta,
    selection: SelectionState
  ): void {
    const layout = resolveLayout(meta.table);
    const expanded = expandRect(meta.table, layout, selectionRect(selection, meta.table));
    if (isSingleCellSelection(layout, expanded)) {
      this.clearTableSelection(tableEl, meta);
      return;
    }
    this.selections.set(tableEl, selection);
    this.selectionByLine.set(meta.startLine, { state: selection, at: Date.now() });
    paintSelection(tableEl, layout, expanded);
  }

  private bind(tableEl: HTMLTableElement): void {
    if (this.bound.has(tableEl)) return;
    this.bound.add(tableEl);

    tableEl.addEventListener("pointerdown", (event) => {
      if (event.button !== 0) return;
      // Ensure Obsidian's TableWidget is patched before its own bubble-phase
      // pointerdown handler runs on the cell. When Obsidian's native TableWidget
      // is present, it owns pointer drag and Shift+click selection directly.
      if (this.attachWidget(tableEl)) return;

      const targetEl = event.target as HTMLElement | null;
      if (targetEl?.closest(DRAG_IGNORE_SELECTOR)) return;
      const cell = targetEl?.closest<HTMLTableCellElement>("th, td");
      const meta = this.metas.get(tableEl);
      if (!cell || !meta || !tableEl.contains(cell) || isCoveredCell(cell)) return;
      if (cell.dataset.langscapeR === undefined) return;
      const r = Number(cell.dataset.langscapeR);
      const c = Number(cell.dataset.langscapeC);
      const layout = resolveLayout(meta.table);

      if (event.shiftKey) {
        const existing = this.selections.get(tableEl);
        const savedAnchor = this.anchors.get(tableEl);
        const anchorR = existing?.anchorR ?? savedAnchor?.r ?? r;
        const anchorC = existing?.anchorC ?? savedAnchor?.c ?? c;
        this.anchors.set(tableEl, { r: anchorR, c: anchorC });
        if (sameMergeGroup(layout, { r: anchorR, c: anchorC }, { r, c })) {
          this.clearTableSelection(tableEl, meta);
        } else {
          this.updateSelection(tableEl, meta, {
            anchorR,
            anchorC,
            focusR: r,
            focusC: c,
          });
        }
        return;
      }

      this.anchors.set(tableEl, { r, c });
      this.clearTableSelection(tableEl, meta);

      let dragging = false;
      const doc = this.view.dom.ownerDocument;
      const onMove = (move: PointerEvent): void => {
        const over =
          closestVisibleCellInTable(tableEl, move.clientX, move.clientY) ??
          doc.elementFromPoint?.(move.clientX, move.clientY)?.closest<HTMLTableCellElement>(
            "th, td"
          ) ??
          null;
        if (!over || !tableEl.contains(over) || isCoveredCell(over)) return;
        if (over.dataset.langscapeR === undefined) return;
        const overR = Number(over.dataset.langscapeR);
        const overC = Number(over.dataset.langscapeC);
        const freshMeta = this.metas.get(tableEl) ?? meta;
        const freshLayout = resolveLayout(freshMeta.table);
        const sameCell = sameMergeGroup(freshLayout, { r, c }, { r: overR, c: overC });
        if (!dragging && sameCell) return;
        if (!dragging) {
          dragging = true;
          tableEl.classList.add("langscape-table-selecting");
        }
        doc.getSelection()?.removeAllRanges();
        if (sameCell) {
          this.clearTableSelection(tableEl, freshMeta);
        } else {
          this.updateSelection(tableEl, freshMeta, {
            anchorR: r,
            anchorC: c,
            focusR: overR,
            focusC: overC,
          });
        }
        move.preventDefault();
      };
      const removeDragListeners = (): void => {
        tableEl.classList.remove("langscape-table-selecting");
        doc.removeEventListener("pointermove", onMove, true);
        doc.removeEventListener("pointerup", onUp, true);
        doc.removeEventListener("pointercancel", onUp, true);
        const index = this.cleanup.indexOf(removeDragListeners);
        if (index >= 0) this.cleanup.splice(index, 1);
      };
      const onUp = (): void => {
        removeDragListeners();
      };
      doc.addEventListener("pointermove", onMove, true);
      doc.addEventListener("pointerup", onUp, true);
      doc.addEventListener("pointercancel", onUp, true);
      this.cleanup.push(removeDragListeners);
    }, true);

    tableEl.addEventListener(
      "keydown",
      (event) => {
        const meta = this.metas.get(tableEl);
        if (!meta) return;
        if (event.isComposing || event.defaultPrevented) return;
        if (event.altKey || event.ctrlKey || event.metaKey) return;
        const direction: MergeDirection | null =
          event.key === "<" ? "left" : event.key === "^" ? "up" : event.key === ">" ? "right" : null;
        if (!direction) return;

        const cell = (event.target as HTMLElement | null)?.closest<HTMLTableCellElement>("th, td");
        if (!cell || !tableEl.contains(cell) || isCoveredCell(cell)) return;
        if (cell.dataset.langscapeR === undefined) return;
        if (!cellIsEmpty(cell)) return;
        const r = Number(cell.dataset.langscapeR);
        const c = Number(cell.dataset.langscapeC);
        if (!neighboringRect(meta.table, r, c, direction)) return;

        const result = mergeDirectionally(meta.table, r, c, direction);
        if (!result.ok) return;
        event.preventDefault();
        event.stopPropagation();
        this.clearTableSelection(tableEl, meta);
        this.applyRows(tableEl, meta, result.rows, { r: result.rect.r1, c: result.rect.c1 });
      },
      true
    );

    tableEl.addEventListener(
      "focusout",
      () => this.scheduleScan(),
      true
    );

    tableEl.addEventListener(
      "contextmenu",
      (event) => {
        const meta = this.metas.get(tableEl);
        const cell = (event.target as HTMLElement | null)?.closest<HTMLTableCellElement>("th, td");
        if (!meta || !cell || !tableEl.contains(cell) || isCoveredCell(cell)) return;
        if (cell.dataset.langscapeR === undefined) return;
        pendingTableMenu = {
          at: Date.now(),
          build: (menu) => this.populateMenu(menu, tableEl, meta, cell),
        };
      },
      true
    );
  }

  private populateMenu(
    menu: Menu,
    tableEl: HTMLTableElement,
    meta: TableMeta,
    cell: HTMLTableCellElement
  ): void {
    if (this.destroyed) return;
    const r = Number(cell.dataset.langscapeR);
    const c = Number(cell.dataset.langscapeC);
    const table = meta.table;
    const layout = resolveLayout(table);
    const widget = this.widgets.get(tableEl);

    let rect: TableRect | null = null;
    if (widget) {
      const bounds = widget.getSelectionBounds();
      if (bounds) {
        rect = expandRect(table, layout, {
          r1: bounds.minRow,
          c1: bounds.minCol,
          r2: bounds.maxRow,
          c2: bounds.maxCol,
        });
      }
    }
    if (!rect) {
      let selection = this.selections.get(tableEl);
      if (!selection) {
        const saved = this.selectionByLine.get(meta.startLine);
        if (saved && Date.now() - saved.at < 60_000) {
          selection = saved.state;
          this.selections.set(tableEl, selection);
        }
      }
      if (selection) {
        rect = expandRect(table, layout, selectionRect(selection, table));
      }
    }
    if (!rect || r < rect.r1 || r > rect.r2 || c < rect.c1 || c > rect.c2) {
      rect = expandRect(table, layout, rectFromCell(table, r, c));
    }

    const canMerge = !isSingleCellSelection(layout, rect);
    const canSplit = groupSpanAt(table, r, c) > 1;

    menu.addSeparator();
    menu.addItem((item) =>
      item
        .setTitle(t("menus.mergeCells"))
        .setIcon("merge")
        .setDisabled(!canMerge)
        .onClick(() => {
          const result = mergeSelection(table, rect);
          if (!result.ok) {
            new Notice(result.reason);
            return;
          }
          this.clearTableSelection(tableEl, meta);
          this.applyRows(tableEl, meta, result.rows, {
            r: result.rect.r1,
            c: result.rect.c1,
          });
        })
    );
    menu.addItem((item) =>
      item
        .setTitle(t("menus.splitCells"))
        .setIcon("scissors")
        .setDisabled(!canSplit)
        .onClick(() => {
          const result = splitCellAt(table, r, c);
          if (!result.ok) {
            new Notice(result.reason);
            return;
          }
          this.clearTableSelection(tableEl, meta);
          this.applyRows(tableEl, meta, result.rows, { r, c });
        })
    );

  }
}
