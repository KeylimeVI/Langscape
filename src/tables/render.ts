import {
  type MarkdownTable,
  type MergeGroup,
  type TableLayout,
  type TableRect,
} from "./model";

const IGNORED_CELL_TEXT_SELECTOR =
  ".langscape-font-live-preview, .langscape-font-empty-placeholder";

function rawCellText(cell: HTMLTableCellElement): string {
  if (!cell.querySelector(IGNORED_CELL_TEXT_SELECTOR)) {
    return cell.textContent ?? "";
  }
  const doc = cell.ownerDocument;
  const walker = doc.createTreeWalker(cell, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      return node.parentElement?.closest(IGNORED_CELL_TEXT_SELECTOR)
        ? NodeFilter.FILTER_REJECT
        : NodeFilter.FILTER_ACCEPT;
    },
  });
  let out = "";
  while (walker.nextNode()) out += walker.currentNode.nodeValue ?? "";
  return out;
}

/** All <th>/<td> elements in visual row/column order (covered cells included). */
export function tableCells(table: HTMLTableElement): HTMLTableCellElement[][] {
  return Array.from(table.rows).map((row) => Array.from(row.cells));
}

export function domRowTexts(table: HTMLTableElement): string[][] {
  return tableCells(table).map((row) =>
    row.map((cell) => rawCellText(cell).replace(/\u200b/g, "").trim())
  );
}

export interface ApplyOptions {
  /**
   * Reading view is static, so content can be moved when a `>` marker puts the
   * text to the right of its anchor. Live Preview must keep each cell's text in
   * place, so it normalizes the source instead and leaves these groups alone.
   */
  moveContent?: boolean;
}

function hasMovedHeaderRow(tbody: HTMLTableSectionElement): boolean {
  return Array.from(tbody.rows).some((row) => row.dataset.langscapeFromThead === "true");
}

/**
 * HTML clamps rowspan to its own row group (<thead> vs <tbody>). When a merge
 * crosses row 0 into body rows, move the header <tr> node(s) to the top of
 * <tbody> without cloning or replacing any cell so Obsidian's Live Preview
 * table editor keeps its direct DOM cell references and table.rows ordering.
 */
function setHeaderRowUnified(table: HTMLTableElement, unified: boolean): void {
  const thead = table.tHead;
  const tbody = table.tBodies[0];
  if (!thead || !tbody) {
    table.classList.remove("langscape-table-unified");
    return;
  }

  if (unified) {
    if (thead.rows.length > 0) {
      const firstBodyRow = tbody.firstChild;
      for (const row of Array.from(thead.rows)) {
        row.dataset.langscapeFromThead = "true";
        row.classList.add("langscape-table-header-row");
        tbody.insertBefore(row, firstBodyRow);
      }
    }
    if (hasMovedHeaderRow(tbody)) {
      thead.classList.add("langscape-table-empty-thead");
      table.classList.add("langscape-table-unified");
    } else {
      thead.classList.remove("langscape-table-empty-thead");
      table.classList.remove("langscape-table-unified");
    }
    return;
  }

  const movedRows = Array.from(tbody.rows).filter(
    (row) => row.dataset.langscapeFromThead === "true"
  );
  for (const row of movedRows) {
    delete row.dataset.langscapeFromThead;
    row.classList.remove("langscape-table-header-row");
    thead.appendChild(row);
  }
  thead.classList.remove("langscape-table-empty-thead");
  table.classList.remove("langscape-table-unified");
}

const SELECTION_EDGE_CLASSES = [
  "langscape-sel-top",
  "langscape-sel-bottom",
  "langscape-sel-start",
  "langscape-sel-end",
] as const;

function clearTableCells(table: HTMLTableElement): void {
  table.classList.remove("langscape-merged-table", "langscape-table-selecting");
  table.removeAttribute("data-langscape-table");
  table.removeAttribute("data-langscape-signature");
  for (const cell of table.querySelectorAll<HTMLTableCellElement>("th, td")) {
    cell.removeAttribute("rowspan");
    cell.removeAttribute("colspan");
    cell.removeAttribute("aria-hidden");
    cell.removeAttribute("data-langscape-covered");
    cell.classList.remove(
      "langscape-table-anchor",
      "langscape-table-covered",
      "langscape-table-selected",
      ...SELECTION_EDGE_CLASSES
    );
    cell.removeAttribute("aria-selected");
  }
}

export function resetTableLayout(table: HTMLTableElement): void {
  clearTableCells(table);
  setHeaderRowUnified(table, false);
}

function moveCellContent(from: HTMLTableCellElement, to: HTMLTableCellElement): void {
  while (from.firstChild) to.appendChild(from.firstChild);
}

function groupRect(group: MergeGroup): TableRect {
  return {
    r1: group.r,
    c1: group.c,
    r2: group.r + group.rowSpan - 1,
    c2: group.c + group.colSpan - 1,
  };
}

/**
 * Apply a merged-cell layout to an already-rendered HTML table. All source
 * cells stay in the DOM (hidden instead of removed) so Obsidian's Live Preview
 * table editor can keep its cell -> source mapping intact.
 */
export function applyTableLayout(
  tableEl: HTMLTableElement,
  table: MarkdownTable,
  layout: TableLayout,
  options: ApplyOptions = {}
): number {
  clearTableCells(tableEl);
  const cells = tableCells(tableEl);
  if (cells.length < table.rows.length) {
    setHeaderRowUnified(tableEl, false);
    return 0;
  }

  let applied = 0;
  let hasHeaderCrossing = false;
  for (let r = 0; r < table.rows.length; r++) {
    for (let c = 0; c < table.columns; c++) {
      const cell = cells[r]?.[c];
      if (!cell) continue;
      cell.dataset.langscapeR = String(r);
      cell.dataset.langscapeC = String(c);
    }
  }

  for (const group of layout.groups) {
    const anchor = cells[group.r]?.[group.c];
    const content = cells[group.contentR]?.[group.contentC];
    if (!anchor || !content) continue;

    if (group.contentR !== group.r || group.contentC !== group.c) {
      if (!options.moveContent) continue;
      anchor.replaceChildren();
      moveCellContent(content, anchor);
    }

    if (group.rowSpan > 1) anchor.rowSpan = group.rowSpan;
    if (group.colSpan > 1) anchor.colSpan = group.colSpan;
    if (group.r === 0 && group.rowSpan > 1) hasHeaderCrossing = true;
    anchor.classList.add("langscape-table-anchor");
    for (let r = group.r; r < group.r + group.rowSpan; r++) {
      for (let c = group.c; c < group.c + group.colSpan; c++) {
        if (r === group.r && c === group.c) continue;
        const covered = cells[r]?.[c];
        if (!covered) continue;
        covered.classList.add("langscape-table-covered");
        covered.setAttribute("aria-hidden", "true");
        covered.dataset.langscapeCovered = "true";
      }
    }
    applied++;
  }

  setHeaderRowUnified(tableEl, hasHeaderCrossing);

  if (applied > 0) {
    tableEl.classList.add("langscape-merged-table");
    tableEl.dataset.langscapeTable = "true";
  }
  return applied;
}

export function paintSelection(
  tableEl: HTMLTableElement,
  layout: TableLayout,
  rect: TableRect | null
): void {
  const cells = tableCells(tableEl);
  for (let r = 0; r < cells.length; r++) {
    for (let c = 0; c < (cells[r]?.length ?? 0); c++) {
      const cell = cells[r][c];
      let selected = false;
      const group = layout.byCell[r]?.[c] ?? null;
      const target = group ? groupRect(group) : { r1: r, c1: c, r2: r, c2: c };
      if (rect) {
        selected = !(
          target.r2 < rect.r1 ||
          target.r1 > rect.r2 ||
          target.c2 < rect.c1 ||
          target.c1 > rect.c2
        );
      }
      cell.classList.toggle("langscape-table-selected", selected);
      if (selected) cell.setAttribute("aria-selected", "true");
      else cell.removeAttribute("aria-selected");

      const covered = Boolean((group && (r !== group.r || c !== group.c)) || isCoveredCell(cell));
      const edges = selected && rect && !covered;
      cell.classList.toggle("langscape-sel-top", Boolean(edges && target.r1 === rect.r1));
      cell.classList.toggle("langscape-sel-bottom", Boolean(edges && target.r2 === rect.r2));
      cell.classList.toggle("langscape-sel-start", Boolean(edges && target.c1 === rect.c1));
      cell.classList.toggle("langscape-sel-end", Boolean(edges && target.c2 === rect.c2));
    }
  }
}

export function clearSelection(tableEl: HTMLTableElement): void {
  for (const cell of tableEl.querySelectorAll<HTMLTableCellElement>("th, td")) {
    cell.classList.remove("langscape-table-selected", ...SELECTION_EDGE_CLASSES);
    cell.removeAttribute("aria-selected");
  }
}

/**
 * Find the visible (non-covered) cell under or closest to `(clientX, clientY)`.
 * Ignores hidden covered cells (whose `getBoundingClientRect()` is all zeros)
 * and uses exact bounding-box containment with Euclidean box-distance clamping
 * so dragging across merged cells or past table edges stays smooth and accurate.
 */
export function closestVisibleCellInTable(
  tableEl: HTMLTableElement,
  clientX: number,
  clientY: number
): HTMLTableCellElement | null {
  let best: HTMLTableCellElement | null = null;
  let bestDistSq = Infinity;
  let bestManhattan = Infinity;

  for (const row of tableCells(tableEl)) {
    for (const cell of row) {
      if (isCoveredCell(cell)) continue;
      const box = cell.getBoundingClientRect();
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

export function cellAt(tableEl: HTMLTableElement, r: number, c: number): HTMLTableCellElement | null {
  return (
    tableEl.querySelector<HTMLTableCellElement>(
      `[data-langscape-r="${r}"][data-langscape-c="${c}"]`
    ) ?? null
  );
}

export function isCoveredCell(cell: HTMLElement): boolean {
  return cell.classList.contains("langscape-table-covered");
}

export function cellEditable(cell: HTMLTableCellElement): HTMLElement {
  return (
    cell.querySelector<HTMLElement>('[contenteditable="true"]') ??
    cell.querySelector<HTMLElement>(".table-cell-wrapper") ??
    cell
  );
}

export function cellText(cell: HTMLTableCellElement): string {
  return rawCellText(cell).replace(/\u200b/g, "").replace(/\u00a0/g, " ").trim();
}

export function cellIsEmpty(cell: HTMLTableCellElement): boolean {
  return cellText(cell) === "";
}
