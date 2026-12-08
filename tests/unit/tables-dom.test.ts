// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parseTableAt, resolveLayout } from "../../src/tables/model";
import {
  applyTableLayout,
  cellAt,
  cellIsEmpty,
  closestVisibleCellInTable,
  domRowTexts,
  paintSelection,
  resetTableLayout,
  tableCells,
} from "../../src/tables/render";

function renderDom(rows: string[][]): HTMLTableElement {
  const table = document.createElement("table");
  const thead = table.createTHead();
  const head = thead.insertRow();
  for (const text of rows[0]) {
    const cell = document.createElement("th");
    cell.textContent = text;
    head.appendChild(cell);
  }
  const tbody = table.createTBody();
  for (const row of rows.slice(1)) {
    const tr = tbody.insertRow();
    for (const text of row) {
      const cell = document.createElement("td");
      cell.textContent = text;
      tr.appendChild(cell);
    }
  }
  document.body.appendChild(table);
  return table;
}

const source = [
  "| A | B |",
  "| --- | --- |",
  "| a | < |",
  "| ^ | < |",
];

describe("merged table DOM rendering", () => {
  it("sets spans and hides covered cells without removing them", () => {
    const tableEl = renderDom([
      ["A", "B"],
      ["a", "<"],
      ["^", "<"],
    ]);
    const table = parseTableAt(source, 0)!;
    const layout = resolveLayout(table);
    const applied = applyTableLayout(tableEl, table, layout);
    expect(applied).toBe(1);
    expect(tableEl.classList.contains("langscape-merged-table")).toBe(true);
    expect(tableEl.rows[1].cells[0].rowSpan).toBe(2);
    expect(tableEl.rows[1].cells[0].colSpan).toBe(2);
    expect(tableEl.rows[1].cells[1].classList.contains("langscape-table-covered")).toBe(true);
    expect(tableEl.rows[2].cells[0].classList.contains("langscape-table-covered")).toBe(true);
    expect(tableEl.rows[2].cells[1].classList.contains("langscape-table-covered")).toBe(true);
    // All four logical cells still exist for Obsidian's source mapping.
    expect(tableCells(tableEl).map((row) => row.length)).toEqual([2, 2, 2]);
    expect(domRowTexts(tableEl)).toEqual([
      ["A", "B"],
      ["a", "<"],
      ["^", "<"],
    ]);
    expect(cellAt(tableEl, 2, 1)?.textContent).toBe("<");
    expect(cellIsEmpty(cellAt(tableEl, 1, 0)!)).toBe(false);
    tableEl.remove();
  });

  it("resets everything it added", () => {
    const tableEl = renderDom([
      ["A", "B"],
      ["a", "<"],
      ["^", "<"],
    ]);
    const table = parseTableAt(source, 0)!;
    applyTableLayout(tableEl, table, resolveLayout(table));
    resetTableLayout(tableEl);
    expect(tableEl.classList.contains("langscape-merged-table")).toBe(false);
    expect(tableEl.rows[1].cells[0].hasAttribute("rowspan")).toBe(false);
    expect(tableEl.rows[1].cells[0].hasAttribute("colspan")).toBe(false);
    expect(tableEl.querySelectorAll(".langscape-table-covered")).toHaveLength(0);
    tableEl.remove();
  });

  it("highlights the selected cells", () => {
    const tableEl = renderDom([
      ["A", "B", "C"],
      ["a", "b", "c"],
    ]);
    const table = parseTableAt(["| A | B | C |", "| --- | --- | --- |", "| a | b | c |"], 0)!;
    const layout = resolveLayout(table);
    applyTableLayout(tableEl, table, layout);
    paintSelection(tableEl, layout, { r1: 1, c1: 0, r2: 1, c2: 1 });
    expect(tableEl.rows[1].cells[0].classList.contains("langscape-table-selected")).toBe(true);
    expect(tableEl.rows[1].cells[1].classList.contains("langscape-table-selected")).toBe(true);
    expect(tableEl.rows[1].cells[2].classList.contains("langscape-table-selected")).toBe(false);
    tableEl.remove();
  });

  it("moves right-marker content into its anchor in static views", () => {
    const tableEl = renderDom([
      ["A", "B", "C"],
      ["a", ">", "c"],
    ]);
    const table = parseTableAt(
      ["| A | B | C |", "| --- | --- | --- |", "| a | > | c |"],
      0
    )!;
    const layout = resolveLayout(table);
    expect(layout.groups).toHaveLength(1);
    expect(layout.groups[0]).toMatchObject({ r: 1, c: 1, colSpan: 2, text: "c" });
    applyTableLayout(tableEl, table, layout, { moveContent: true });
    expect(tableEl.rows[1].cells[1].textContent).toBe("c");
    expect(tableEl.rows[1].cells[1].colSpan).toBe(2);
    expect(tableEl.rows[1].cells[2].classList.contains("langscape-table-covered")).toBe(true);
    tableEl.remove();
  });

  it("does not merge when the source escapes the marker", () => {
    const tableEl = renderDom([
      ["A", "B"],
      ["a", "<"],
    ]);
    const table = parseTableAt(["| A | B |", "| --- | --- |", "| a | \\< |"], 0)!;
    const layout = resolveLayout(table);
    expect(layout.groups).toHaveLength(0);
    applyTableLayout(tableEl, table, layout);
    expect(tableEl.classList.contains("langscape-merged-table")).toBe(false);
    expect(tableEl.rows[1].cells[0].hasAttribute("colspan")).toBe(false);
    tableEl.remove();
  });

  it("unifies the header row into tbody for header-crossing merges without replacing DOM nodes", () => {
    const tableEl = renderDom([
      ["Manner", "Labial", "<"],
      ["^", "Voiceless", "Voiced"],
      ["Stop", "p", "b"],
    ]);
    const headerRow = tableEl.tHead!.rows[0];
    const headerCell = headerRow.cells[0];
    const coveredCell = tableEl.tBodies[0].rows[0].cells[0];

    const table = parseTableAt(
      [
        "| Manner | Labial | < |",
        "| --- | --- | --- |",
        "| ^ | Voiceless | Voiced |",
        "| Stop | p | b |",
      ],
      0
    )!;
    const layout = resolveLayout(table);
    const applied = applyTableLayout(tableEl, table, layout);

    expect(applied).toBe(2);
    expect(tableEl.classList.contains("langscape-merged-table")).toBe(true);
    expect(tableEl.classList.contains("langscape-table-unified")).toBe(true);
    expect(tableEl.tHead!.rows.length).toBe(0);
    expect(tableEl.tHead!.classList.contains("langscape-table-empty-thead")).toBe(true);
    expect(tableEl.tBodies[0].rows[0]).toBe(headerRow);
    expect(headerRow.classList.contains("langscape-table-header-row")).toBe(true);
    expect(headerRow.dataset.langscapeFromThead).toBe("true");
    // Exact DOM nodes and logical row/cell indexing stay intact.
    expect(tableEl.rows[0].cells[0]).toBe(headerCell);
    expect(tableEl.rows[1].cells[0]).toBe(coveredCell);
    expect(headerCell.rowSpan).toBe(2);
    expect(tableEl.rows[0].cells[1].colSpan).toBe(2);
    expect(coveredCell.classList.contains("langscape-table-covered")).toBe(true);
    expect(tableCells(tableEl).map((row) => row.length)).toEqual([3, 3, 3]);
    expect(domRowTexts(tableEl)).toEqual([
      ["Manner", "Labial", "<"],
      ["^", "Voiceless", "Voiced"],
      ["Stop", "p", "b"],
    ]);

    // Re-applying with an additional body merge keeps headerRow in place without moving it.
    let moves = 0;
    const observer = new MutationObserver(() => {
      moves++;
    });
    observer.observe(tableEl.tHead!, { childList: true });
    const updatedTable = parseTableAt(
      [
        "| Manner | Labial | < |",
        "| --- | --- | --- |",
        "| ^ | Voiceless | Voiced |",
        "| Stop | p | < |",
      ],
      0
    )!;
    applyTableLayout(tableEl, updatedTable, resolveLayout(updatedTable));
    observer.disconnect();
    expect(moves).toBe(0);
    expect(tableEl.rows[2].cells[1].colSpan).toBe(2);

    // Splitting the header-crossing merge restores headerRow back into <thead>.
    const unmergedTable = parseTableAt(
      [
        "| Manner | Labial | < |",
        "| --- | --- | --- |",
        "|  | Voiceless | Voiced |",
        "| Stop | p | b |",
      ],
      0
    )!;
    applyTableLayout(tableEl, unmergedTable, resolveLayout(unmergedTable));
    expect(tableEl.classList.contains("langscape-table-unified")).toBe(false);
    expect(tableEl.tHead!.rows[0]).toBe(headerRow);
    expect(tableEl.tHead!.classList.contains("langscape-table-empty-thead")).toBe(false);
    expect(headerRow.classList.contains("langscape-table-header-row")).toBe(false);
    expect(headerRow.dataset.langscapeFromThead).toBeUndefined();
    expect(headerCell.hasAttribute("rowspan")).toBe(false);
    expect(tableEl.rows[0].cells[1].colSpan).toBe(2);

    // Full reset restores everything after another header-crossing apply.
    applyTableLayout(tableEl, table, layout);
    resetTableLayout(tableEl);
    expect(tableEl.classList.contains("langscape-table-unified")).toBe(false);
    expect(tableEl.tHead!.rows[0]).toBe(headerRow);
    expect(headerCell.hasAttribute("rowspan")).toBe(false);
    tableEl.remove();
  });

  it("moves content and unifies header for right-marker header-crossing merges in static views", () => {
    const tableEl = renderDom([
      [">", "Title", "C"],
      ["^", "<", "c"],
    ]);
    const table = parseTableAt(
      ["| > | Title | C |", "| --- | --- | --- |", "| ^ | < | c |"],
      0
    )!;
    const layout = resolveLayout(table);
    applyTableLayout(tableEl, table, layout, { moveContent: true });
    expect(tableEl.classList.contains("langscape-table-unified")).toBe(true);
    expect(tableEl.tHead!.rows.length).toBe(0);
    expect(tableEl.rows[0].cells[0].textContent).toBe("Title");
    expect(tableEl.rows[0].cells[0].rowSpan).toBe(2);
    expect(tableEl.rows[0].cells[0].colSpan).toBe(2);
    tableEl.remove();
  });

  it("applies outer selection edge classes cleanly to merged anchor cells", () => {
    const tableEl = renderDom([
      ["A", "B", "C"],
      ["v", "x", "y"],
      ["^", "h", "<"],
    ]);
    const table = parseTableAt(
      [
        "| A | B | C |",
        "| --- | --- | --- |",
        "| v | x | y |",
        "| ^ | h | < |",
      ],
      0
    )!;
    const layout = resolveLayout(table);
    applyTableLayout(tableEl, table, layout);
    paintSelection(tableEl, layout, { r1: 1, c1: 0, r2: 2, c2: 2 });

    // (1,0) spans r1..r2, c0: touches top, bottom, and start edges of the selection.
    const vCell = cellAt(tableEl, 1, 0)!;
    expect(vCell.classList.contains("langscape-sel-top")).toBe(true);
    expect(vCell.classList.contains("langscape-sel-bottom")).toBe(true);
    expect(vCell.classList.contains("langscape-sel-start")).toBe(true);
    expect(vCell.classList.contains("langscape-sel-end")).toBe(false);

    // Covered cell (2,0) is still marked selected, with no outer edge classes.
    const vCovered = cellAt(tableEl, 2, 0)!;
    expect(vCovered.classList.contains("langscape-table-selected")).toBe(true);
    expect(vCovered.classList.contains("langscape-sel-bottom")).toBe(false);

    // (2,1) spans r2, c1..c2: touches bottom and end edges.
    const hCell = cellAt(tableEl, 2, 1)!;
    expect(hCell.classList.contains("langscape-sel-bottom")).toBe(true);
    expect(hCell.classList.contains("langscape-sel-end")).toBe(true);
    expect(hCell.classList.contains("langscape-sel-top")).toBe(false);
    expect(hCell.classList.contains("langscape-sel-start")).toBe(false);

    tableEl.remove();
  });

  it("finds the exact visible cell under or nearest a point despite hidden covered cells", () => {
    const tableEl = renderDom([
      ["A", "B", "<", "D", "E"],
      ["v", "b1", "c1", "d1", "e1"],
      ["^", "b2", "c2", "d2", "e2"],
    ]);
    const table = parseTableAt(
      [
        "| A | B | < | D | E |",
        "| --- | --- | --- | --- | --- |",
        "| v | b1 | c1 | d1 | e1 |",
        "| ^ | b2 | c2 | d2 | e2 |",
      ],
      0
    )!;
    const layout = resolveLayout(table);
    applyTableLayout(tableEl, table, layout);

    // Assign realistic 100x40 grid rects; covered cells return 0x0 just like display:none.
    const setRect = (cell: HTMLTableCellElement, left: number, top: number, width: number, height: number) => {
      cell.getBoundingClientRect = () =>
        ({
          left,
          top,
          width,
          height,
          right: left + width,
          bottom: top + height,
          x: left,
          y: top,
          toJSON: () => ({}),
        }) as DOMRect;
    };
    for (let r = 0; r < 3; r++) {
      for (let c = 0; c < 5; c++) {
        const cell = cellAt(tableEl, r, c)!;
        if (cell.classList.contains("langscape-table-covered")) {
          setRect(cell, 0, 0, 0, 0);
        } else {
          const spanCols = cell.colSpan || 1;
          const spanRows = cell.rowSpan || 1;
          setRect(cell, 100 + c * 100, 100 + r * 40, spanCols * 100, spanRows * 40);
        }
      }
    }

    // Point to the right of a covered horizontal cell in row 0 -> hits D (0,3), NOT B (0,1).
    expect(closestVisibleCellInTable(tableEl, 450, 120)).toBe(cellAt(tableEl, 0, 3));
    // Point in row 2 despite col 0 being covered by rowspan=2 -> hits c2 (2,2).
    expect(closestVisibleCellInTable(tableEl, 350, 200)).toBe(cellAt(tableEl, 2, 2));
    // Point in lower half of merged col 0 (row 2 y-range) -> hits anchor v (1,0).
    expect(closestVisibleCellInTable(tableEl, 150, 200)).toBe(cellAt(tableEl, 1, 0));
    // Point outside the right edge at row 2 -> clamps to e2 (2,4).
    expect(closestVisibleCellInTable(tableEl, 900, 200)).toBe(cellAt(tableEl, 2, 4));
    // Point above the header over column 2 -> clamps to merged B (0,1).
    expect(closestVisibleCellInTable(tableEl, 350, 20)).toBe(cellAt(tableEl, 0, 1));

    tableEl.remove();
  });

  it("ignores font live preview tooltips and empty placeholders when reading cell text", () => {
    const tableEl = renderDom([
      ["Word", "Empty"],
      ["𐌰𐍆𐌰", ""],
    ]);
    const wordCell = tableEl.rows[1].cells[0];
    const tooltip = document.createElement("div");
    tooltip.className = "cm-tooltip langscape-font-live-preview";
    tooltip.innerHTML =
      '<span class="langscape-font-live-preview-label">Noto Sans Gothic</span>' +
      '<span class="langscape-font-live-preview-text">𐌰𐍆𐌰</span>';
    wordCell.appendChild(tooltip);

    const emptyCell = tableEl.rows[1].cells[1];
    const placeholder = document.createElement("span");
    placeholder.className = "langscape-font-empty-placeholder";
    placeholder.textContent = "Noto Sans Gothic";
    emptyCell.appendChild(placeholder);

    expect(domRowTexts(tableEl)).toEqual([
      ["Word", "Empty"],
      ["𐌰𐍆𐌰", ""],
    ]);
    expect(cellIsEmpty(emptyCell)).toBe(true);
    expect(cellIsEmpty(wordCell)).toBe(false);

    tableEl.remove();
  });
});
