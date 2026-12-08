// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { parseTableAt, resolveLayout } from "../../src/tables/model";
import {
  applyTableLayout,
  cellAt,
  cellIsEmpty,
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
});
