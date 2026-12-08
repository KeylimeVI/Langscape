// @vitest-environment jsdom
import { EditorState } from "@codemirror/state";
import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { Menu } from "obsidian";
import {
  installTableMenuPatch,
  MergedTableController,
  type ObsidianSelectionBounds,
  type ObsidianTableCell,
  type ObsidianTableWidget,
} from "../../src/tables/live-preview";

const source = ["| A | B |", "| --- | --- |", "| a |  |"].join("\n");

function fakeViewWith(sourceText: string, rows: string[][]) {
  const contentDOM = document.createElement("div");
  contentDOM.className = "cm-content";
  document.body.appendChild(contentDOM);
  const widget = document.createElement("div");
  widget.className = "cm-table-widget";
  const table = document.createElement("table");
  const head = rows[0].map((text) => `<th>${text}</th>`).join("");
  const body = rows
    .slice(1)
    .map((row) => `<tr>${row.map((text) => `<td><div class="table-cell-wrapper">${text}</div></td>`).join("")}</tr>`)
    .join("");
  table.innerHTML = `<thead><tr>${head}</tr></thead><tbody>${body}</tbody>`;
  widget.appendChild(table);
  contentDOM.appendChild(widget);

  let controller: MergedTableController | null = null;
  const view = {
    contentDOM,
    dom: contentDOM,
    state: EditorState.create({ doc: sourceText }),
    posAtDOM: () => 0,
    dispatch: (spec: any) => {
      view.state = view.state.update(spec).state;
      controller?.update({ docChanged: true } as any);
    },
  };
  return {
    view,
    table,
    cell: () => table.rows[1].cells[1] as HTMLTableCellElement,
    attach: (instance: MergedTableController) => {
      controller = instance;
    },
  };
}

function fakeView() {
  return fakeViewWith(source, [
    ["A", "B"],
    ["a", ""],
  ]);
}

describe("Live Preview table controller", () => {
  let raf: typeof requestAnimationFrame;
  let caf: typeof cancelAnimationFrame;

  beforeEach(() => {
    raf = globalThis.requestAnimationFrame;
    caf = globalThis.cancelAnimationFrame;
    globalThis.requestAnimationFrame = ((callback: FrameRequestCallback) =>
      setTimeout(() => callback(0), 0) as unknown as number) as typeof requestAnimationFrame;
    globalThis.cancelAnimationFrame = ((handle: number) =>
      clearTimeout(handle as unknown as NodeJS.Timeout)) as typeof cancelAnimationFrame;
  });

  afterEach(() => {
    globalThis.requestAnimationFrame = raf;
    globalThis.cancelAnimationFrame = caf;
    document.body.innerHTML = "";
  });

  it("keeps a callout prefix when editing a table", () => {
    const fake = fakeView();
    fake.view.state = EditorState.create({
      doc: "> | A | B |\n> | --- | --- |\n> | a |  |",
    });
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    fake.cell().dispatchEvent(
      new KeyboardEvent("keydown", { key: "<", bubbles: true, cancelable: true })
    );
    const lines = fake.view.state.doc.toString().split("\n");
    expect(lines[2].startsWith("> ")).toBe(true);
    expect(lines[2]).toContain("<");
    controller.destroy();
  });

  it("appends merge actions to the native table menu", () => {
    const fake = fakeView();
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    const restore = installTableMenuPatch();
    try {
      const first = fake.table.rows[1].cells[0];
      const second = fake.table.rows[1].cells[1];
      first.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
      second.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, button: 0, shiftKey: true })
      );
      first.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      const menu = new Menu();
      menu.showAtMouseEvent(new MouseEvent("contextmenu"));
      const items = (menu as any).items.filter((item: any) => typeof item === "object");
      const titles = items.map((item: any) => item.title);
      expect(titles).toContain("Merge cells");
      expect(titles).toContain("Split cells");
      expect(titles.some((title: string) => title.startsWith("Merge with"))).toBe(false);
      expect(items.find((item: any) => item.title === "Merge cells")?.disabled).toBe(false);
    } finally {
      restore();
      controller.destroy();
    }
  });

  it("restores the native menu methods when unloaded", () => {
    const mouse = Menu.prototype.showAtMouseEvent;
    const position = Menu.prototype.showAtPosition;
    const restore = installTableMenuPatch();
    expect(Menu.prototype.showAtMouseEvent).not.toBe(mouse);
    expect(Menu.prototype.showAtPosition).not.toBe(position);
    restore();
    expect(Menu.prototype.showAtMouseEvent).toBe(mouse);
    expect(Menu.prototype.showAtPosition).toBe(position);
  });

  it("keeps a multi-cell selection when the table widget re-renders", () => {
    const fake = fakeView();
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    const first = fake.table.rows[1].cells[0];
    const second = fake.table.rows[1].cells[1];
    first.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    second.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, button: 0, shiftKey: true })
    );

    const clone = fake.table.cloneNode(true) as HTMLTableElement;
    fake.table.replaceWith(clone);
    (controller as any).scan();

    const restore = installTableMenuPatch();
    try {
      clone.rows[1].cells[0].dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
      );
      const menu = new Menu();
      menu.showAtMouseEvent(new MouseEvent("contextmenu"));
      const merge = (menu as any).items.find((item: any) => item.title === "Merge cells");
      expect(merge?.disabled).toBe(false);
    } finally {
      restore();
      controller.destroy();
    }
  });

  it("expands a selection touching merged groups to a full rectangle", () => {
    const mergedSource = [
      "| A | B | C |",
      "| --- | --- | --- |",
      "| v | x | y |",
      "| ^ | h | < |",
    ].join("\n");
    const fake = fakeViewWith(mergedSource, [
      ["A", "B", "C"],
      ["v", "x", "y"],
      ["^", "h", "<"],
    ]);
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    const cellAt = (r: number, c: number) =>
      fake.table.querySelector<HTMLTableCellElement>(
        `[data-langscape-r="${r}"][data-langscape-c="${c}"]`
      );
    cellAt(1, 0)!.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    cellAt(2, 1)!.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, button: 0, shiftKey: true })
    );

    // The selection touches a vertical group in column 0 and a horizontal
    // group in row 2. The top-right cell is not in either group, but it is
    // inside the bounding rectangle and must be selected too.
    expect(cellAt(1, 2)!.classList.contains("langscape-table-selected")).toBe(true);
    for (let r = 1; r <= 2; r++) {
      for (let c = 0; c <= 2; c++) {
        expect(cellAt(r, c)!.classList.contains("langscape-table-selected")).toBe(true);
      }
    }
    expect(cellAt(0, 2)!.classList.contains("langscape-table-selected")).toBe(false);
    controller.destroy();
  });

  it("decorates a raw font span in a static table cell", () => {
    const fontSource = ["| A | B |", "| --- | --- |", "| x | {gothic: 𐌰} |"].join("\n");
    const fake = fakeViewWith(fontSource, [
      ["A", "B"],
      ["x", "{gothic: 𐌰}"],
    ]);
    const fontManager = {
      find: (name: string) =>
        name.toLowerCase() === "gothic"
          ? {
              id: "gothic",
              family: "Noto Sans Gothic",
              displayName: "Noto Sans Gothic",
              nickname: "gothic",
              className: "langscape-font-gothic",
              source: "vault",
            }
          : undefined,
    };
    const controller = new MergedTableController(fake.view as any, fontManager as any);
    fake.attach(controller);
    (controller as any).scan();
    expect(fake.table.querySelector("td .langscape-font")?.textContent).toBe("𐌰");
    controller.destroy();
  });

  it("turns a typed > into a right merge", () => {
    const fake = fakeView();
    const table = fake.table;
    table.rows[1].cells[0].textContent = "";
    table.rows[1].cells[1].textContent = "b";
    fake.view.state = EditorState.create({ doc: "| A | B |\n| --- | --- |\n|  | b |" });
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    const event = new KeyboardEvent("keydown", {
      key: ">",
      bubbles: true,
      cancelable: true,
    });
    table.rows[1].cells[0].dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    const updated = fake.view.state.doc.toString();
    expect(updated.split("\n")[2]).toBe("| b | < |");
    controller.destroy();
  });

  it("renders merges and turns a typed marker into a source merge", () => {
    const fake = fakeView();
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    expect(fake.table.classList.contains("langscape-merged-table")).toBe(false);
    expect(fake.cell().dataset.langscapeC).toBe("1");

    const event = new KeyboardEvent("keydown", {
      key: "<",
      bubbles: true,
      cancelable: true,
    });
    fake.cell().dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);

    const updated = fake.view.state.doc.toString();
    expect(updated.split("\n")[2]).toContain("<");
    expect(updated.split("\n")[2]).toContain("a");

    (controller as any).scan();
    expect(fake.table.classList.contains("langscape-merged-table")).toBe(true);
    expect(fake.table.rows[1].cells[0].colSpan).toBe(2);
    controller.destroy();
  });

  it("merges up into the header row when typing ^ in the first body row", () => {
    const fake = fakeViewWith(
      ["| Manner | Labial |", "| --- | --- |", "|  | p |"].join("\n"),
      [
        ["Manner", "Labial"],
        ["", "p"],
      ]
    );
    const headerRow = fake.table.tHead!.rows[0];
    const headerCell = headerRow.cells[0];
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    const firstBodyCell = fake.table.rows[1].cells[0];
    const event = new KeyboardEvent("keydown", {
      key: "^",
      bubbles: true,
      cancelable: true,
    });
    firstBodyCell.dispatchEvent(event);
    expect(event.defaultPrevented).toBe(true);
    expect(fake.view.state.doc.toString().split("\n")[2]).toBe("| ^ | p |");

    (controller as any).scan();
    expect(fake.table.classList.contains("langscape-merged-table")).toBe(true);
    expect(fake.table.classList.contains("langscape-table-unified")).toBe(true);
    expect(fake.table.tHead!.rows.length).toBe(0);
    expect(fake.table.tBodies[0].rows[0]).toBe(headerRow);
    expect(fake.table.rows[0].cells[0]).toBe(headerCell);
    expect(headerCell.rowSpan).toBe(2);
    expect(firstBodyCell.classList.contains("langscape-table-covered")).toBe(true);

    // Destroying the controller cleanly restores the header row to <thead>.
    controller.destroy();
    expect(fake.table.tHead!.rows[0]).toBe(headerRow);
    expect(fake.table.classList.contains("langscape-table-unified")).toBe(false);
  });

  it("merges and splits across the header row via the native Live Preview table menu", () => {
    const fake = fakeViewWith(
      ["| Manner | Labial |", "| --- | --- |", "|  | p |"].join("\n"),
      [
        ["Manner", "Labial"],
        ["", "p"],
      ]
    );
    const headerRow = fake.table.tHead!.rows[0];
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    const restore = installTableMenuPatch();
    try {
      const headCell = fake.table.rows[0].cells[0];
      const bodyCell = fake.table.rows[1].cells[0];
      headCell.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
      bodyCell.dispatchEvent(
        new MouseEvent("pointerdown", { bubbles: true, button: 0, shiftKey: true })
      );
      headCell.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      const mergeMenu = new Menu();
      mergeMenu.showAtMouseEvent(new MouseEvent("contextmenu"));
      const mergeItem = (mergeMenu as any).items.find((item: any) => item.title === "Merge cells");
      expect(mergeItem?.disabled).toBe(false);
      mergeItem.handler();

      expect(fake.view.state.doc.toString().split("\n")[2]).toBe("| ^ | p |");
      (controller as any).scan();
      expect(fake.table.classList.contains("langscape-table-unified")).toBe(true);
      expect(headCell.rowSpan).toBe(2);
      expect(fake.table.tHead!.rows.length).toBe(0);

      // Now split the header-crossing merged cell via the context menu.
      headCell.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
      headCell.dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
      const splitMenu = new Menu();
      splitMenu.showAtMouseEvent(new MouseEvent("contextmenu"));
      const splitItem = (splitMenu as any).items.find((item: any) => item.title === "Split cells");
      expect(splitItem?.disabled).toBe(false);
      splitItem.handler();

      expect(fake.view.state.doc.toString().split("\n")[2]).not.toContain("^");
      (controller as any).scan();
      expect(fake.table.classList.contains("langscape-table-unified")).toBe(false);
      expect(fake.table.tHead!.rows[0]).toBe(headerRow);
      expect(headCell.hasAttribute("rowspan")).toBe(false);
    } finally {
      restore();
      controller.destroy();
    }
  });

  it("normalizes and renders a right-marker merge crossing the header row", () => {
    const fake = fakeViewWith(
      ["| > | Title | C |", "| --- | --- | --- |", "| ^ | < | c |"].join("\n"),
      [
        [">", "Title", "C"],
        ["^", "<", "c"],
      ]
    );
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    expect(fake.view.state.doc.toString().split("\n")).toEqual([
      "| Title | < | C |",
      "| --- | --- | --- |",
      "| ^ | < | c |",
    ]);

    // Update DOM text to simulate Obsidian's table cell update and re-scan.
    fake.table.rows[0].cells[0].textContent = "Title";
    fake.table.rows[0].cells[1].textContent = "<";
    (controller as any).scan();
    expect(fake.table.classList.contains("langscape-merged-table")).toBe(true);
    expect(fake.table.classList.contains("langscape-table-unified")).toBe(true);
    expect(fake.table.rows[0].cells[0].rowSpan).toBe(2);
    expect(fake.table.rows[0].cells[0].colSpan).toBe(2);
    controller.destroy();
  });

  function installGridRects(
    table: HTMLTableElement,
    originX = 100,
    originY = 100,
    cellW = 80,
    cellH = 40
  ): void {
    const rows = Array.from(table.rows);
    for (let r = 0; r < rows.length; r++) {
      const cells = Array.from(rows[r].cells);
      for (let c = 0; c < cells.length; c++) {
        const cell = cells[c];
        cell.getBoundingClientRect = () => {
          if (cell.classList.contains("langscape-table-covered")) {
            return {
              left: 0,
              top: 0,
              right: 0,
              bottom: 0,
              width: 0,
              height: 0,
              x: 0,
              y: 0,
              toJSON: () => ({}),
            } as DOMRect;
          }
          const left = originX + c * cellW;
          const top = originY + r * cellH;
          const width = (cell.colSpan || 1) * cellW;
          const height = (cell.rowSpan || 1) * cellH;
          return {
            left,
            top,
            right: left + width,
            bottom: top + height,
            width,
            height,
            x: left,
            y: top,
            toJSON: () => ({}),
          } as DOMRect;
        };
      }
    }
  }

  class FakeObsidianTableWidget implements ObsidianTableWidget {
    tableEl: HTMLTableElement;
    containerEl: HTMLElement;
    rows: ObsidianTableCell[][];
    selectedCells: ObsidianTableCell[] = [];
    selectionAnchor: ObsidianTableCell | null = null;
    selectionHead: ObsidianTableCell | null = null;
    lastPlacedCursor: { cell: ObsidianTableCell; pos: string } | null = null;
    selectionChanges = 0;

    constructor(containerEl: HTMLElement, tableEl: HTMLTableElement) {
      this.containerEl = containerEl;
      this.tableEl = tableEl;
      this.rows = Array.from(tableEl.rows).map((tr, r) =>
        Array.from(tr.cells).map((el, c) => ({ row: r, col: c, el, table: this }))
      );
      (containerEl as HTMLElement & { cmTile?: { widget: ObsidianTableWidget } }).cmTile = {
        widget: this,
      };
    }

    getCellAt(row: number, col: number): ObsidianTableCell | null {
      return this.rows[row]?.[col] ?? null;
    }

    // Mirrors Obsidian 1.15's built-in getClosestCell (including its early-break
    // behavior when hitting a display:none cell with rect {0, 0, 0, 0}).
    getClosestCell(clientX: number, clientY: number): ObsidianTableCell {
      let bestRow = this.rows[0];
      let bestRowDist = Infinity;
      for (const row of this.rows) {
        const box = row[0].el.getBoundingClientRect();
        if (box.top <= clientY && clientY <= box.bottom) {
          bestRowDist = 0;
          bestRow = row;
          break;
        }
        const dist = Math.min(Math.abs(box.bottom - clientY), Math.abs(box.top - clientY));
        if (dist > bestRowDist) break;
        bestRow = row;
        bestRowDist = dist;
      }
      let bestCell = bestRow[0];
      let bestColDist = Infinity;
      for (const cell of bestRow) {
        const box = cell.el.getBoundingClientRect();
        if (box.left <= clientX && clientX <= box.right) {
          bestColDist = 0;
          bestCell = cell;
          break;
        }
        const dist = Math.min(Math.abs(box.left - clientX), Math.abs(box.right - clientX));
        if (dist > bestColDist) break;
        bestCell = cell;
        bestColDist = dist;
      }
      return bestCell;
    }

    validateSelectionBounds(bounds: ObsidianSelectionBounds): ObsidianSelectionBounds {
      const maxR = this.rows.length - 1;
      const maxC = (this.rows[0]?.length ?? 1) - 1;
      return {
        minRow: Math.max(0, bounds.minRow),
        maxRow: Math.min(maxR, bounds.maxRow),
        minCol: Math.max(0, bounds.minCol),
        maxCol: Math.min(maxC, bounds.maxCol),
      };
    }

    getSelectionBounds(): ObsidianSelectionBounds | null {
      const { selectionAnchor: a, selectionHead: h } = this;
      if (!a || !h) return null;
      return this.validateSelectionBounds({
        minRow: Math.min(a.row, h.row),
        maxRow: Math.max(a.row, h.row),
        minCol: Math.min(a.col, h.col),
        maxCol: Math.max(a.col, h.col),
      });
    }

    selectCells(anchor: ObsidianTableCell, head: ObsidianTableCell, isDragging = false): void {
      if (this.selectionAnchor === anchor && this.selectionHead === head && !isDragging) return;
      this.deselectCells();
      if (anchor === head) return;
      this.selectionAnchor = anchor;
      this.selectionHead = head;
      const bounds = this.getSelectionBounds();
      if (!bounds) return;
      const cells: ObsidianTableCell[] = [];
      for (let r = bounds.minRow; r <= bounds.maxRow; r++) {
        for (let c = bounds.minCol; c <= bounds.maxCol; c++) {
          const cell = this.rows[r][c];
          cell.el.classList.add("is-selected");
          if (isDragging) cell.el.classList.add("mod-dragging");
          if (c === bounds.minCol) cell.el.classList.add("start");
          if (c === bounds.maxCol) cell.el.classList.add("end");
          if (r === bounds.minRow) cell.el.classList.add("top");
          if (r === bounds.maxRow) cell.el.classList.add("bottom");
          cells.push(cell);
        }
      }
      this.selectedCells = cells;
      this.containerEl.classList.add("has-selection");
      this.onCellSelectionChange();
    }

    deselectCells(): void {
      if (this.selectedCells.length === 0) return;
      this.selectionAnchor = null;
      this.selectionHead = null;
      for (const cell of this.selectedCells) {
        cell.el.classList.remove("mod-dragging", "is-selected", "start", "end", "top", "bottom");
      }
      this.selectedCells = [];
      this.containerEl.classList.remove("has-selection");
      this.onCellSelectionChange();
    }

    onCellSelectionChange(): void {
      this.selectionChanges++;
    }

    placeCursorInCell(cell: ObsidianTableCell, pos: string): void {
      this.lastPlacedCursor = { cell, pos };
    }
  }

  it("fixes Obsidian TableWidget drag selection across tables with horizontal and vertical merges", () => {
    // Reproduces the exact phonology-table layout where earlier columns have
    // horizontal/vertical merges and dragging in columns to the right used to
    // jump backwards to the cell preceding the first hidden covered cell.
    const rows = [
      ["H0", "H1", "<", "H3", "<", "H5", "<", "H7", "H8"],
      ["r1c0", "r1c1", "r1c2", "r1c3", "r1c4", "r1c5", "r1c6", "r1c7", "r1c8"],
      ["r2c0", "r2c1", "h2", "<", "r2c4", "v5", "r2c6", "v7", "r2c8"],
      ["r3c0", "r3c1", "r3c2", "r3c3", "r3c4", "^", "r3c6", "^", "r3c8"],
      ["r4c0", "r4c1", "r4c2", "r4c3", "r4c4", "r4c5", "r4c6", "r4c7", "r4c8"],
    ];
    const md = [
      "| " + rows[0].join(" | ") + " |",
      "| " + rows[0].map(() => "---").join(" | ") + " |",
      ...rows.slice(1).map((row) => "| " + row.join(" | ") + " |"),
    ].join("\n");

    const fake = fakeViewWith(md, rows);
    const widgetEl = fake.table.closest<HTMLElement>(".cm-table-widget")!;
    const widget = new FakeObsidianTableWidget(widgetEl, fake.table);
    installGridRects(fake.table, 100, 100, 80, 40);

    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    // Sanity check: unpatched Obsidian getClosestCell would snap row 3 col 8 back to col 4!
    const unpatchedHit = FakeObsidianTableWidget.prototype.getClosestCell.call(
      widget,
      100 + 8 * 80 + 40,
      100 + 3 * 40 + 20
    );
    expect(unpatchedHit.col).toBe(4);

    // With Langscape's patch, dragging in row 3 col 8 hits the exact cell (3,8).
    const patchedHit = widget.getClosestCell(100 + 8 * 80 + 40, 100 + 3 * 40 + 20);
    expect(patchedHit).toBe(widget.getCellAt(3, 8));

    // Dragging inside the right half of merged header (0,5..6) stays on anchor (0,5)
    // and does not trigger an unintended multi-cell selection.
    const insideMergedHeader = widget.getClosestCell(100 + 6 * 80 + 40, 100 + 20);
    expect(insideMergedHeader).toBe(widget.getCellAt(0, 5));
    widget.selectCells(widget.getCellAt(0, 5)!, insideMergedHeader);
    expect(widget.selectedCells).toHaveLength(0);

    // Dragging from (4,7) up into the lower half of merged (2..3,7) hits (2,7)
    // and selects ONLY column 7 rows 2..4 — leaving columns 4..6 untouched!
    const lowerHalfV7 = widget.getClosestCell(100 + 7 * 80 + 40, 100 + 3 * 40 + 20);
    expect(lowerHalfV7).toBe(widget.getCellAt(2, 7));
    widget.selectCells(widget.getCellAt(4, 7)!, lowerHalfV7);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 2, maxRow: 4, minCol: 7, maxCol: 7 });
    expect(widget.getCellAt(3, 4)!.el.classList.contains("is-selected")).toBe(false);
    expect(widget.getCellAt(4, 5)!.el.classList.contains("is-selected")).toBe(false);
    // Outer border classes sit on visible cells: (2,7) gets top+start+end, (4,7) gets bottom+start+end.
    expect(widget.getCellAt(2, 7)!.el.classList.contains("top")).toBe(true);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("start")).toBe(true);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("end")).toBe(true);
    expect(widget.getCellAt(4, 7)!.el.classList.contains("bottom")).toBe(true);

    // Dragging from (4,7) diagonally to (3,8) expands cleanly to rows 2..4, cols 7..8.
    widget.selectCells(widget.getCellAt(4, 7)!, widget.getCellAt(3, 8)!);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 2, maxRow: 4, minCol: 7, maxCol: 8 });
    expect(widget.getCellAt(3, 4)!.el.classList.contains("is-selected")).toBe(false);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("top")).toBe(true);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("start")).toBe(true);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("end")).toBe(false);
    expect(widget.getCellAt(4, 8)!.el.classList.contains("bottom")).toBe(true);
    expect(widget.getCellAt(4, 8)!.el.classList.contains("end")).toBe(true);

    // Dragging down to (4,8) shrinks cleanly back to just row 4, cols 7..8.
    widget.selectCells(widget.getCellAt(4, 7)!, widget.getCellAt(4, 8)!);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 4, maxRow: 4, minCol: 7, maxCol: 8 });
    expect(widget.getCellAt(2, 7)!.el.classList.contains("is-selected")).toBe(false);
    expect(widget.getCellAt(2, 7)!.el.classList.contains("langscape-table-selected")).toBe(false);

    // Dragging back onto anchor (4,7) collapses cleanly.
    widget.selectCells(widget.getCellAt(4, 7)!, widget.getCellAt(4, 7)!);
    expect(widget.selectedCells).toHaveLength(0);
    expect(widget.containerEl.classList.contains("has-selection")).toBe(false);

    // Destroying controller restores all original prototype methods cleanly.
    controller.destroy();
    expect(Object.prototype.hasOwnProperty.call(widget, "getClosestCell")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(widget, "selectCells")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(widget, "getSelectionBounds")).toBe(false);
    expect(Object.prototype.hasOwnProperty.call(widget, "deselectCells")).toBe(false);
  });

  it("handles outer border edges, Shift+Arrow stepping, cursor placement, and context menu on Obsidian TableWidget", () => {
    const rows = [
      ["A", "B", "<", "D"],
      ["v", "x", "y", "z"],
      ["^", "h", "<", "w"],
    ];
    const md = [
      "| A | B | < | D |",
      "| --- | --- | --- | --- |",
      "| v | x | y | z |",
      "| ^ | h | < | w |",
    ].join("\n");
    const fake = fakeViewWith(md, rows);
    const widgetEl = fake.table.closest<HTMLElement>(".cm-table-widget")!;
    const widget = new FakeObsidianTableWidget(widgetEl, fake.table);
    installGridRects(fake.table, 100, 100, 80, 40);

    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();

    // Selecting (1,0) to (2,1) expands to r1..r2, c0..c2 with proper merged border edges.
    widget.selectCells(widget.getCellAt(1, 0)!, widget.getCellAt(2, 1)!);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 1, maxRow: 2, minCol: 0, maxCol: 2 });
    expect(widget.getCellAt(1, 0)!.el.classList.contains("top")).toBe(true);
    expect(widget.getCellAt(1, 0)!.el.classList.contains("bottom")).toBe(true);
    expect(widget.getCellAt(1, 0)!.el.classList.contains("start")).toBe(true);
    expect(widget.getCellAt(2, 1)!.el.classList.contains("bottom")).toBe(true);
    expect(widget.getCellAt(2, 1)!.el.classList.contains("end")).toBe(true);
    expect(widget.getCellAt(1, 2)!.el.classList.contains("top")).toBe(true);
    expect(widget.getCellAt(1, 2)!.el.classList.contains("end")).toBe(true);

    // placeCursorInCell redirects a covered cell (2,2) to its visible anchor (2,1).
    widget.placeCursorInCell(widget.getCellAt(2, 2)!, "end");
    expect(widget.lastPlacedCursor?.cell).toBe(widget.getCellAt(2, 1));

    // Shift+Arrow right from merged header (0,1..2) skips covered (0,2) to (0,3).
    widget.deselectCells();
    widget.selectCells(widget.getCellAt(0, 1)!, widget.getCellAt(0, 2)!);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 0, maxRow: 0, minCol: 1, maxCol: 3 });
    expect(widget.selectionHead).toBe(widget.getCellAt(0, 3));

    // Context menu Merge cells uses widget selection and clears it after merging.
    const restore = installTableMenuPatch();
    try {
      widget.getCellAt(0, 3)!.el.dispatchEvent(
        new MouseEvent("contextmenu", { bubbles: true, cancelable: true })
      );
      const menu = new Menu();
      menu.showAtMouseEvent(new MouseEvent("contextmenu"));
      const mergeItem = (menu as any).items.find((item: any) => item.title === "Merge cells");
      expect(mergeItem?.disabled).toBe(false);
      mergeItem.handler();
      expect(widget.selectedCells).toHaveLength(0);
      expect(fake.view.state.doc.toString().split("\n")[0]).toBe("| A | B D | < | < |");
    } finally {
      restore();
      controller.destroy();
    }
  });

  it("handles header-crossing merged selection cleanly in Obsidian TableWidget", () => {
    const rows = [
      ["Manner", "Labial", "Alveolar"],
      ["^", "p", "t"],
      ["Nasal", "m", "n"],
    ];
    const md = [
      "| Manner | Labial | Alveolar |",
      "| --- | --- | --- |",
      "| ^ | p | t |",
      "| Nasal | m | n |",
    ].join("\n");
    const fake = fakeViewWith(md, rows);
    const widgetEl = fake.table.closest<HTMLElement>(".cm-table-widget")!;
    const widget = new FakeObsidianTableWidget(widgetEl, fake.table);

    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    installGridRects(fake.table, 100, 100, 80, 40);

    // Dragging between (1,1) and (1,2) does NOT get pulled into row 0 even though col 0 spans r0..r1.
    expect(widget.getClosestCell(100 + 2 * 80 + 40, 100 + 1 * 40 + 20)).toBe(widget.getCellAt(1, 2));
    widget.selectCells(widget.getCellAt(1, 1)!, widget.getCellAt(1, 2)!);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 1, maxRow: 1, minCol: 1, maxCol: 2 });

    // Dragging from (1,1) left into the lower half of header-crossing (0..1,0) expands cleanly to r0..r1, c0..c1.
    const hitHeaderCrossing = widget.getClosestCell(100 + 40, 100 + 1 * 40 + 20);
    expect(hitHeaderCrossing).toBe(widget.getCellAt(0, 0));
    widget.selectCells(widget.getCellAt(1, 1)!, hitHeaderCrossing);
    expect(widget.getSelectionBounds()).toEqual({ minRow: 0, maxRow: 1, minCol: 0, maxCol: 1 });
    expect(widget.getCellAt(0, 0)!.el.classList.contains("top")).toBe(true);
    expect(widget.getCellAt(0, 0)!.el.classList.contains("bottom")).toBe(true);
    expect(widget.getCellAt(0, 0)!.el.classList.contains("start")).toBe(true);

    controller.destroy();
  });

  it("clears selection in another table when clicking into a second table and keeps selection clean on single click", () => {
    const contentDOM = document.createElement("div");
    contentDOM.className = "cm-content";
    document.body.appendChild(contentDOM);

    const makeTable = (rows: string[][]) => {
      const w = document.createElement("div");
      w.className = "cm-table-widget";
      const t = document.createElement("table");
      t.innerHTML =
        `<thead><tr>${rows[0].map((x) => `<th>${x}</th>`).join("")}</tr></thead>` +
        `<tbody>${rows
          .slice(1)
          .map((r) => `<tr>${r.map((x) => `<td><div class="table-cell-wrapper">${x}</div></td>`).join("")}</tr>`)
          .join("")}</tbody>`;
      w.appendChild(t);
      contentDOM.appendChild(w);
      return { w, t };
    };

    const t1 = makeTable([
      ["A", "B"],
      ["a", "b"],
    ]);
    const t2 = makeTable([
      ["C", "D"],
      ["c", "d"],
    ]);
    const doc = [
      "| A | B |",
      "| --- | --- |",
      "| a | b |",
      "",
      "| C | D |",
      "| --- | --- |",
      "| c | d |",
    ].join("\n");

    const w1 = new FakeObsidianTableWidget(t1.w, t1.t);
    new FakeObsidianTableWidget(t2.w, t2.t);
    const view = {
      contentDOM,
      dom: contentDOM,
      state: EditorState.create({ doc }),
      posAtDOM: (node: Node) => (t1.w.contains(node) ? 0 : doc.indexOf("| C |")),
      dispatch: () => {},
    };
    const controller = new MergedTableController(view as any);
    (controller as any).scan();

    w1.selectCells(w1.getCellAt(1, 0)!, w1.getCellAt(1, 1)!);
    expect(w1.selectedCells).toHaveLength(2);

    // Clicking inside a context menu must not clear Table 1's selection.
    const menuEl = document.createElement("div");
    menuEl.className = "menu";
    const menuItem = document.createElement("div");
    menuEl.appendChild(menuItem);
    document.body.appendChild(menuEl);
    menuItem.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    expect(w1.selectedCells).toHaveLength(2);

    // Clicking inside Table 2 clears Table 1's selection immediately.
    t2.t.rows[1].cells[0].dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, button: 0 })
    );
    expect(w1.selectedCells).toHaveLength(0);
    expect(t1.t.querySelectorAll(".langscape-table-selected")).toHaveLength(0);

    // In fallback mode (no widget), a single click must not leave a stuck selection outline.
    const fallback = fakeView();
    const fallbackCtrl = new MergedTableController(fallback.view as any);
    fallback.attach(fallbackCtrl);
    (fallbackCtrl as any).scan();
    fallback.table.rows[1].cells[0].dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, button: 0 })
    );
    expect(fallback.table.querySelectorAll(".langscape-table-selected")).toHaveLength(0);

    fallbackCtrl.destroy();
    controller.destroy();
  });

  it("handles fallback pointer drag cleanly across merged cells, in-cell drags, and outside clamping", () => {
    const rows = [
      ["A", "B", "<", "D"],
      ["v", "x", "y", "z"],
      ["^", "h", "<", "w"],
    ];
    const md = [
      "| A | B | < | D |",
      "| --- | --- | --- | --- |",
      "| v | x | y | z |",
      "| ^ | h | < | w |",
    ].join("\n");
    const fake = fakeViewWith(md, rows);
    const controller = new MergedTableController(fake.view as any);
    fake.attach(controller);
    (controller as any).scan();
    installGridRects(fake.table, 100, 100, 80, 40);

    const anchorCell = fake.table.rows[1].cells[1]; // x at (1,1): x=180..260, y=140..180
    anchorCell.dispatchEvent(
      new MouseEvent("pointerdown", { bubbles: true, button: 0, clientX: 200, clientY: 160 })
    );

    // Moving within the same cell (1,1) keeps in-cell text selection untouched.
    document.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 240, clientY: 160 })
    );
    expect(fake.table.classList.contains("langscape-table-selecting")).toBe(false);
    expect(fake.table.querySelectorAll(".langscape-table-selected")).toHaveLength(0);

    // Dragging into (1,2) ("y") selects only (1,1..2).
    document.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 300, clientY: 160 })
    );
    expect(fake.table.classList.contains("langscape-table-selecting")).toBe(true);
    expect(fake.table.querySelectorAll(".langscape-table-selected")).toHaveLength(2);
    expect(fake.table.rows[1].cells[1].classList.contains("langscape-sel-start")).toBe(true);
    expect(fake.table.rows[1].cells[2].classList.contains("langscape-sel-end")).toBe(true);

    // Dragging past the right edge at row 1 clamps to (1,3) ("z").
    document.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 900, clientY: 160 })
    );
    expect(fake.table.querySelectorAll(".langscape-table-selected")).toHaveLength(3);
    expect(fake.table.rows[1].cells[3].classList.contains("langscape-table-selected")).toBe(true);

    // Dragging back onto anchor (1,1) collapses the selection cleanly.
    document.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 210, clientY: 160 })
    );
    expect(fake.table.querySelectorAll(".langscape-table-selected")).toHaveLength(0);

    // Dragging down into merged (2,1..2) expands to r1..r2, c1..c2 and persists after pointerup.
    document.dispatchEvent(
      new MouseEvent("pointermove", { bubbles: true, cancelable: true, clientX: 210, clientY: 200 })
    );
    document.dispatchEvent(new MouseEvent("pointerup", { bubbles: true, button: 0 }));
    expect(fake.table.classList.contains("langscape-table-selecting")).toBe(false);
    expect(fake.table.querySelectorAll(".langscape-table-selected")).toHaveLength(4);
    expect(fake.table.rows[2].cells[1].classList.contains("langscape-sel-bottom")).toBe(true);
    expect(fake.table.rows[2].cells[1].classList.contains("langscape-sel-end")).toBe(true);

    controller.destroy();
  });
});
