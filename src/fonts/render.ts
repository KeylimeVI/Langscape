import { editorLivePreviewField } from "obsidian";
import {
  EditorState,
  Prec,
  StateEffect,
  StateField,
  type Transaction,
  type Extension,
} from "@codemirror/state";
import {
  Decoration,
  type DecorationSet,
  EditorView,
  keymap,
  showTooltip,
  type Tooltip,
  type TooltipView,
  ViewPlugin,
  type ViewUpdate,
  WidgetType,
} from "@codemirror/view";
import type { FontManager } from "./manager";
import {
  applyFontDirectionAttribute,
  fontDirection,
  fontDirectionAttributes,
  fontFamilyAttribute,
  isRtlDirection,
  isVerticalDirection,
  type FontDirection,
  type FontRecord,
} from "./css";
import { isInCode } from "../utils/codemirror";
import { findFontSpans } from "./spans";
import { t } from "../i18n";

export {
  applyFrontmatterFont,
  createFontPostProcessor,
  decorateFontSpans,
  type FontDecorateOptions,
} from "./reading-view";

/** Dispatched when vault fonts or nicknames change so open editors re-decorate. */
export const refreshFontViews = StateEffect.define<null>();
const setFontEditorFocus = StateEffect.define<boolean>();

function hasFontRefreshEffect(update: ViewUpdate): boolean {
  return update.transactions.some((tr) =>
    tr.effects.some((effect) => effect.is(refreshFontViews))
  );
}

/**
 * Live Preview does not run markdown post-processors for ordinary text, so a
 * note-level `langscape-font` frontmatter value needs an editor extension.
 */
export function createNoteFontExtension(manager: FontManager) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet = Decoration.none;

      constructor(view: EditorView) {
        manager.attachDocument?.(view.dom.ownerDocument);
        this.refresh(view);
      }

      update(update: ViewUpdate): void {
        if (update.docChanged || hasFontRefreshEffect(update)) {
          manager.attachDocument?.(update.view.dom.ownerDocument);
          this.refresh(update.view);
        }
      }

      private refresh(view: EditorView): void {
        const head = view.state.doc.sliceString(0, 4096);
        const fmMatch = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/.exec(head);
        const frontmatter = fmMatch?.[1];
        let requested: string | undefined;
        if (frontmatter) {
          for (const line of frontmatter.split(/\r?\n/)) {
            const match = /^(?:langscape-font|langscape_font):\s*(.+?)\s*$/.exec(line);
            if (match) {
              requested = match[1].replace(/^["']|["']$/g, "").trim();
              break;
            }
          }
        }
        const record = requested ? manager.find(requested) : undefined;
        if (!record || view.state.doc.length === 0) {
          this.decorations = Decoration.none;
          return;
        }
        const dir = fontDirection(record);
        const bodyStart = dir === "ltr" ? 0 : Math.min(fmMatch?.[0].length ?? 0, view.state.doc.length);
        const decorations = [];
        if (bodyStart < view.state.doc.length) {
          decorations.push(
            Decoration.mark({
              class: `langscape-note-font ${record.className}`,
              attributes: {
                style: fontFamilyAttribute(record),
                "data-langscape-font": record.displayName,
                ...fontDirectionAttributes(record),
              },
            }).range(bodyStart, view.state.doc.length)
          );
        }
        for (let line = 1; line <= view.state.doc.lines; line++) {
          const lineInfo = view.state.doc.line(line);
          const rtlLineDir =
            isRtlDirection(dir) && lineInfo.from >= bodyStart ? dir : undefined;
          decorations.push(
            Decoration.line({
              class:
                rtlLineDir === "rtl"
                  ? "langscape-font-line-rtl-mirror"
                  : rtlLineDir === "rtl-native"
                    ? "langscape-font-line-rtl-native"
                    : undefined,
              attributes: rtlLineDir
                ? { spellcheck: "false", "data-langscape-dir": rtlLineDir }
                : { spellcheck: "false" },
            }).range(lineInfo.from)
          );
        }
        this.decorations = Decoration.set(decorations, true);
      }
    },
    {
      decorations: (value) => value.decorations,
    }
  );
}

interface ResolvedFontSpan {
  start: number;
  end: number;
  contentStart: number;
  contentEnd: number;
  content: string;
  record: FontRecord;
}

interface FontTooltipState {
  pos: number;
  recordId: string;
  direction: FontDirection;
  tooltip: Tooltip;
}

function isSourceMode(state: EditorState): boolean {
  if (!editorLivePreviewField) return false;
  return state.field(editorLivePreviewField, false) === false;
}

function isTableCellView(view: EditorView): boolean {
  return view.dom.closest(".cm-table-widget, .table-cell-wrapper") !== null;
}

function isViewFocused(view: EditorView): boolean {
  return !view.dom.isConnected || view.hasFocus;
}

function hasTransactionRefresh(tr: Transaction): boolean {
  return tr.effects.some((effect) => effect.is(refreshFontViews));
}

function findResolvedFontSpans(state: EditorState, manager: FontManager): ResolvedFontSpan[] {
  if (isSourceMode(state)) return [];
  const text = state.doc.toString();
  const resolved: ResolvedFontSpan[] = [];
  const spans = findFontSpans(text, {
    includeEmpty: true,
    resolve: (name) => Boolean(manager.find(name)),
    canStart: (offset) =>
      !isInCode(state, offset) && !state.doc.lineAt(offset).text.trim().startsWith("{tree:"),
  });
  for (const span of spans) {
    const record = manager.find(span.name);
    if (!record) continue;
    resolved.push({
      start: span.start,
      end: span.end,
      contentStart: span.contentStart,
      contentEnd: span.contentEnd,
      content: span.content,
      record,
    });
  }
  return resolved;
}

function isStandaloneSpan(state: EditorState, span: ResolvedFontSpan): boolean {
  const startLine = state.doc.lineAt(span.start);
  const endLine = state.doc.lineAt(span.end);
  const before = startLine.text.slice(0, span.start - startLine.from);
  const after = endLine.text.slice(span.end - endLine.from);
  return before.trim().length === 0 && after.trim().length === 0;
}

function isSpanSelectedForEdit(
  state: EditorState,
  span: ResolvedFontSpan,
  focused: boolean
): boolean {
  return (
    focused &&
    state.selection.ranges.some(
      (range) => range.from >= span.contentStart && range.to <= span.contentEnd
    )
  );
}

function isVerticalBlockWidgetSpan(
  state: EditorState,
  span: ResolvedFontSpan,
  focused: boolean
): boolean {
  return (
    isVerticalDirection(fontDirection(span.record)) &&
    span.content.includes("\n") &&
    span.content.trim().length > 0 &&
    !isSpanSelectedForEdit(state, span, focused)
  );
}

function findActiveFontSpan(
  state: EditorState,
  spans: readonly ResolvedFontSpan[],
  focused: boolean
): ResolvedFontSpan | null {
  if (!focused || isSourceMode(state)) return null;
  const main = state.selection.main;
  for (const span of spans) {
    if (main.from >= span.contentStart && main.to <= span.contentEnd) {
      return span;
    }
  }
  return null;
}

function prevCodePointStart(text: string, offset: number): number {
  if (offset <= 0) return 0;
  const prev = offset - 1;
  const code = text.charCodeAt(prev);
  if (code >= 0xdc00 && code <= 0xdfff && prev > 0) {
    const lead = text.charCodeAt(prev - 1);
    if (lead >= 0xd800 && lead <= 0xdbff) return prev - 1;
  }
  return prev;
}

function nextCodePointEnd(text: string, offset: number): number {
  if (offset >= text.length) return text.length;
  const code = text.charCodeAt(offset);
  if (code >= 0xd800 && code <= 0xdbff && offset + 1 < text.length) {
    const trail = text.charCodeAt(offset + 1);
    if (trail >= 0xdc00 && trail <= 0xdfff) return offset + 2;
  }
  return offset + 1;
}

class EmptyFontPlaceholderWidget extends WidgetType {
  constructor(
    private readonly displayName: string,
    private readonly contentPos: number
  ) {
    super();
  }

  eq(other: EmptyFontPlaceholderWidget): boolean {
    return other.displayName === this.displayName && other.contentPos === this.contentPos;
  }

  toDOM(view: EditorView): HTMLElement {
    const doc = view.dom.ownerDocument;
    const chip = createSpan({
      cls: "langscape-font-empty-placeholder",
      text: this.displayName,
      attr: {
        "data-langscape-font": this.displayName,
        title: t("fonts.render.editPlaceholderTitle", { name: this.displayName }),
      },
    });
    if (chip.ownerDocument !== doc) doc.adoptNode(chip);
    chip.addEventListener("pointerdown", (event) => {
      event.stopPropagation();
    });
    chip.addEventListener("mousedown", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const target = Math.min(this.contentPos, view.state.doc.length);
      view.dispatch({ selection: { anchor: target } });
      view.focus();
    });
    return chip;
  }

  ignoreEvent(): boolean {
    return true;
  }
}

class VerticalFontBlockWidget extends WidgetType {
  constructor(
    private readonly record: FontRecord,
    private readonly content: string,
    private readonly contentEnd: number,
    private readonly isBlock: boolean
  ) {
    super();
  }

  eq(other: VerticalFontBlockWidget): boolean {
    return (
      other.record.id === this.record.id &&
      other.record.family === this.record.family &&
      other.record.direction === this.record.direction &&
      other.content === this.content &&
      other.contentEnd === this.contentEnd &&
      other.isBlock === this.isBlock
    );
  }

  toDOM(view: EditorView): HTMLElement {
    const doc = view.dom.ownerDocument;
    const el = doc.createElement(this.isBlock ? "div" : "span");
    el.className = `langscape-font langscape-font-vertical-widget ${
      this.isBlock ? "langscape-font-block " : ""
    }${this.record.className}`;
    el.setAttribute("style", fontFamilyAttribute(this.record));
    el.setAttribute("data-langscape-font", this.record.displayName);
    el.setAttribute("spellcheck", "false");
    applyFontDirectionAttribute(el, this.record);

    const normalized = this.content.replace(/^\r?\n|\r?\n$/g, "");
    const paragraphs = normalized.split(/\r?\n\s*\r?\n/);
    for (const para of paragraphs) {
      const container = doc.createElement(this.isBlock ? "p" : "span");
      const lines = para.split(/\r?\n/);
      lines.forEach((line, index) => {
        if (index > 0) container.appendChild(doc.createElement("br"));
        container.appendChild(doc.createTextNode(line));
      });
      el.appendChild(container);
    }

    el.addEventListener("click", (event) => {
      const selected = doc.defaultView?.getSelection()?.toString() ?? "";
      if (selected.length > 0) return;
      event.preventDefault();
      event.stopPropagation();
      const target = Math.min(this.contentEnd, view.state.doc.length);
      view.dispatch({ selection: { anchor: target } });
      view.focus();
    });
    return el;
  }

  ignoreEvent(event: Event): boolean {
    return event.type !== "copy";
  }
}

export function renderLivePreviewContent(
  dom: HTMLElement,
  labelEl: HTMLElement,
  previewEl: HTMLElement,
  record: FontRecord,
  content: string,
  hidden: boolean
): void {
  dom.classList.toggle("langscape-font-live-preview-hidden", hidden);
  if (hidden) {
    dom.removeAttribute("data-langscape-font");
    labelEl.textContent = "";
    previewEl.textContent = "";
    previewEl.className = "langscape-font-live-preview-text";
    previewEl.removeAttribute("style");
    previewEl.removeAttribute("data-langscape-font");
    previewEl.removeAttribute("data-langscape-dir");
    return;
  }
  dom.dataset.langscapeFont = record.displayName;
  labelEl.textContent = record.displayName;

  if (content.length > 0) {
    previewEl.className = `langscape-font-live-preview-text langscape-font ${record.className}`;
    previewEl.setAttribute("style", fontFamilyAttribute(record));
    previewEl.setAttribute("data-langscape-font", record.displayName);
    previewEl.setAttribute("spellcheck", "false");
    applyFontDirectionAttribute(previewEl, record);
    previewEl.textContent = content;
  } else {
    previewEl.className = "langscape-font-live-preview-text is-empty";
    previewEl.removeAttribute("style");
    previewEl.removeAttribute("data-langscape-font");
    previewEl.removeAttribute("data-langscape-dir");
    previewEl.textContent = t("fonts.render.typeToPreview");
  }
}

export function createFontLivePreviewExtension(manager: FontManager): Extension {
  const focusField = StateField.define<boolean>({
    create: () => true,
    update(value, tr) {
      for (const effect of tr.effects) {
        if (effect.is(setFontEditorFocus)) value = effect.value;
      }
      return value;
    },
  });

  const fontSpansField = StateField.define<ResolvedFontSpan[]>({
    create(state) {
      return findResolvedFontSpans(state, manager);
    },
    update(value, tr) {
      if (
        !tr.docChanged &&
        !hasTransactionRefresh(tr) &&
        isSourceMode(tr.startState) === isSourceMode(tr.state)
      ) {
        return value;
      }
      return findResolvedFontSpans(tr.state, manager);
    },
  });

  const activeFontSpanField = StateField.define<ResolvedFontSpan | null>({
    create(state) {
      return findActiveFontSpan(state, state.field(fontSpansField), state.field(focusField));
    },
    update(value, tr) {
      const refresh = tr.effects.some(
        (effect) => effect.is(refreshFontViews) || effect.is(setFontEditorFocus)
      );
      if (
        !tr.docChanged &&
        !tr.selection &&
        !refresh &&
        isSourceMode(tr.startState) === isSourceMode(tr.state)
      ) {
        return value;
      }
      return findActiveFontSpan(
        tr.state,
        tr.state.field(fontSpansField),
        tr.state.field(focusField)
      );
    },
  });

  const buildVerticalBlockDecorations = (state: EditorState): DecorationSet => {
    if (isSourceMode(state)) return Decoration.none;
    const focused = state.field(focusField);
    const ranges = [];
    for (const span of state.field(fontSpansField)) {
      if (!isVerticalBlockWidgetSpan(state, span, focused)) continue;
      const isBlock = isStandaloneSpan(state, span);
      ranges.push(
        Decoration.replace({
          widget: new VerticalFontBlockWidget(span.record, span.content, span.contentEnd, isBlock),
          block: isBlock,
        }).range(span.start, span.end)
      );
    }
    return Decoration.set(ranges, true);
  };

  const verticalBlockField = StateField.define<DecorationSet>({
    create(state) {
      return buildVerticalBlockDecorations(state);
    },
    update(value, tr) {
      const refresh = tr.effects.some(
        (effect) => effect.is(refreshFontViews) || effect.is(setFontEditorFocus)
      );
      if (
        !tr.docChanged &&
        !tr.selection &&
        !refresh &&
        isSourceMode(tr.startState) === isSourceMode(tr.state)
      ) {
        return value;
      }
      return buildVerticalBlockDecorations(tr.state);
    },
    provide: (field) => EditorView.decorations.from(field),
  });

  const tooltipAnchorPos = (state: EditorState, span: ResolvedFontSpan): number =>
    span.content.includes("\n") ? state.doc.lineAt(span.contentEnd).from : span.contentStart;

  const createTooltipForSpan = (pos: number): Tooltip => ({
    pos,
    above: false,
    strictSide: false,
    create(view: EditorView): TooltipView {
      const doc = view.dom.ownerDocument;
      manager.attachDocument?.(doc);
      const dom = createDiv({ cls: "langscape-font-live-preview" });
      if (dom.ownerDocument !== doc) doc.adoptNode(dom);
      const labelEl = dom.createSpan({ cls: "langscape-font-live-preview-label" });
      const previewEl = dom.createSpan({ cls: "langscape-font-live-preview-text" });

      // Clicking the preview pill must not steal focus, end editing, or trigger
      // table cell drag selection when editing inside a table cell.
      const keepFocus = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      dom.addEventListener("mousedown", keepFocus);
      dom.addEventListener("pointerdown", keepFocus);

      let cleanupScroll: (() => void) | null = null;
      if (isTableCellView(view)) {
        const onAncestorScroll = (event: Event) => {
          const target = event.target;
          if (
            target &&
            target !== view.scrollDOM &&
            typeof (target as Node).contains === "function" &&
            (target as Node).contains(view.dom)
          ) {
            view.scrollDOM.dispatchEvent(new Event("scroll"));
          }
        };
        doc.addEventListener("scroll", onAncestorScroll, true);
        cleanupScroll = () => doc.removeEventListener("scroll", onAncestorScroll, true);
      }

      let wasHidden = false;
      const sync = (currentView: EditorView) => {
        const active = currentView.state.field(activeFontSpanField);
        if (!active) return;
        const hidden = !isViewFocused(currentView);
        renderLivePreviewContent(dom, labelEl, previewEl, active.record, active.content, hidden);
        if (wasHidden && !hidden) {
          currentView.scrollDOM.dispatchEvent(new Event("scroll"));
        }
        wasHidden = hidden;
      };

      sync(view);
      return {
        dom,
        offset: { x: 0, y: 6 },
        update(viewUpdate: ViewUpdate) {
          sync(viewUpdate.view);
        },
        destroy() {
          cleanupScroll?.();
          cleanupScroll = null;
        },
      };
    },
  });

  const fontTooltipField = StateField.define<FontTooltipState | null>({
    create(state) {
      const active = state.field(activeFontSpanField);
      if (!active) return null;
      const pos = tooltipAnchorPos(state, active);
      return {
        pos,
        recordId: active.record.id,
        direction: fontDirection(active.record),
        tooltip: createTooltipForSpan(pos),
      };
    },
    update(prev, tr) {
      const active = tr.state.field(activeFontSpanField);
      if (!active) return null;
      const dir = fontDirection(active.record);
      const pos = tooltipAnchorPos(tr.state, active);
      if (
        prev &&
        prev.pos === pos &&
        prev.recordId === active.record.id &&
        prev.direction === dir
      ) {
        return prev;
      }
      return {
        pos,
        recordId: active.record.id,
        direction: dir,
        tooltip: createTooltipForSpan(pos),
      };
    },
    provide: (field) => showTooltip.from(field, (value) => value?.tooltip ?? null),
  });

  const decorationsPlugin = ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;
      atomic: DecorationSet;

      constructor(view: EditorView) {
        manager.attachDocument?.(view.dom.ownerDocument);
        const built = build(view, fontSpansField, focusField);
        this.decorations = built.decorations;
        this.atomic = built.atomic;
      }

      update(update: ViewUpdate): void {
        if (
          update.docChanged ||
          update.viewportChanged ||
          update.selectionSet ||
          update.focusChanged ||
          hasFontRefreshEffect(update)
        ) {
          manager.attachDocument?.(update.view.dom.ownerDocument);
          const built = build(update.view, fontSpansField, focusField);
          this.decorations = built.decorations;
          this.atomic = built.atomic;
        }
      }
    },
    {
      decorations: (value) => value.decorations,
      provide: (plugin) =>
        EditorView.atomicRanges.of((view) => view.plugin(plugin)?.atomic ?? Decoration.none),
    }
  );

  const fontEditKeymap = Prec.high(
    keymap.of([
      {
        key: "Backspace",
        run(view) {
          const { state } = view;
          if (isSourceMode(state)) return false;
          if (state.selection.ranges.length !== 1 || !state.selection.main.empty) return false;
          const pos = state.selection.main.head;
          for (const span of state.field(fontSpansField)) {
            if (pos === span.contentStart) {
              if (span.contentStart === span.contentEnd) {
                view.dispatch({
                  changes: { from: span.start, to: span.end, insert: "" },
                  selection: { anchor: span.start },
                });
              } else {
                // Unwrap the font span into plain text without leaving stray braces.
                view.dispatch({
                  changes: [
                    { from: span.start, to: span.contentStart, insert: "" },
                    { from: span.contentEnd, to: span.end, insert: "" },
                  ],
                  selection: { anchor: span.start },
                });
              }
              return true;
            }
            if (pos === span.end) {
              if (span.contentStart === span.contentEnd) {
                view.dispatch({
                  changes: { from: span.start, to: span.end, insert: "" },
                  selection: { anchor: span.start },
                });
              } else {
                const windowStart = Math.max(span.contentStart, span.contentEnd - 2);
                const tail = state.doc.sliceString(windowStart, span.contentEnd);
                const deleteFrom = windowStart + prevCodePointStart(tail, tail.length);
                view.dispatch({
                  changes: { from: deleteFrom, to: span.contentEnd, insert: "" },
                  selection: { anchor: deleteFrom },
                });
              }
              return true;
            }
          }
          return false;
        },
      },
      {
        key: "Delete",
        run(view) {
          const { state } = view;
          if (isSourceMode(state)) return false;
          if (state.selection.ranges.length !== 1 || !state.selection.main.empty) return false;
          const pos = state.selection.main.head;
          for (const span of state.field(fontSpansField)) {
            if (pos === span.contentEnd) {
              if (span.contentStart === span.contentEnd) {
                view.dispatch({
                  changes: { from: span.start, to: span.end, insert: "" },
                  selection: { anchor: span.start },
                });
              } else if (span.end < state.doc.length) {
                const windowEnd = Math.min(state.doc.length, span.end + 2);
                const head = state.doc.sliceString(span.end, windowEnd);
                const afterEnd = span.end + nextCodePointEnd(head, 0);
                view.dispatch({
                  changes: { from: span.end, to: afterEnd, insert: "" },
                });
              }
              return true;
            }
            if (pos === span.start) {
              if (span.contentStart === span.contentEnd) {
                view.dispatch({
                  changes: { from: span.start, to: span.end, insert: "" },
                  selection: { anchor: span.start },
                });
              } else {
                const windowEnd = Math.min(span.contentEnd, span.contentStart + 2);
                const head = state.doc.sliceString(span.contentStart, windowEnd);
                const deleteTo = span.contentStart + nextCodePointEnd(head, 0);
                view.dispatch({
                  changes: { from: span.contentStart, to: deleteTo, insert: "" },
                  selection: { anchor: span.contentStart },
                });
              }
              return true;
            }
          }
          return false;
        },
      },
      {
        key: "Enter",
        run(view) {
          const { state } = view;
          if (isSourceMode(state) || isTableCellView(view)) return false;
          if (state.selection.ranges.length !== 1 || !state.selection.main.empty) return false;
          const pos = state.selection.main.head;
          for (const span of state.field(fontSpansField)) {
            if (pos < span.contentStart || pos > span.contentEnd) continue;
            view.dispatch({
              changes: { from: span.end, to: span.end, insert: "\n" },
              selection: { anchor: span.end + 1 },
              scrollIntoView: true,
            });
            return true;
          }
          return false;
        },
      },
      {
        key: "Shift-Enter",
        run(view) {
          const { state } = view;
          if (isSourceMode(state) || isTableCellView(view)) return false;
          if (state.selection.ranges.length !== 1) return false;
          const { from, to } = state.selection.main;
          for (const span of state.field(fontSpansField)) {
            if (from >= span.contentStart && to <= span.contentEnd) {
              view.dispatch({
                changes: { from, to, insert: "\n" },
                selection: { anchor: from + 1 },
                scrollIntoView: true,
              });
              return true;
            }
          }
          return false;
        },
      },
      {
        key: "Escape",
        run(view) {
          const { state } = view;
          if (isSourceMode(state)) return false;
          const active = state.field(activeFontSpanField);
          if (!active) return false;
          view.dispatch({ selection: { anchor: active.end } });
          return true;
        },
      },
    ])
  );

  return [
    focusField,
    EditorView.focusChangeEffect.of((_state, focusing) => setFontEditorFocus.of(focusing)),
    fontSpansField,
    activeFontSpanField,
    fontTooltipField,
    verticalBlockField,
    decorationsPlugin,
    fontEditKeymap,
  ];
}

function build(
  view: EditorView,
  fontSpansField: StateField<ResolvedFontSpan[]>,
  focusField: StateField<boolean>
): { decorations: DecorationSet; atomic: DecorationSet } {
  const { state } = view;
  if (isSourceMode(state)) {
    return { decorations: Decoration.none, atomic: Decoration.none };
  }

  const decorations: Array<{ from: number; to: number; decoration: Decoration }> = [];
  const atomicEntries: Array<{ from: number; to: number; decoration: Decoration }> = [];
  const fontLines = new Map<number, { rtlDir?: "rtl" | "rtl-native" }>();
  const selection = state.selection.ranges;
  const focused = isViewFocused(view);
  const stateFocused = state.field(focusField);
  const visibleRanges = view.visibleRanges;

  for (const span of state.field(fontSpansField)) {
    if (isVerticalBlockWidgetSpan(state, span, stateFocused)) continue;
    if (
      visibleRanges.length > 0 &&
      !visibleRanges.some((range) => span.end >= range.from && span.start <= range.to)
    ) {
      continue;
    }

    const { start, contentStart, contentEnd, end, record } = span;
    const editing =
      focused &&
      selection.some((range) => range.from >= contentStart && range.to <= contentEnd);
    const dir = fontDirection(record);
    const isMultiline = span.content.includes("\n");
    const startLine = state.doc.lineAt(start);
    const endLine = state.doc.lineAt(end);
    const cleanStart = startLine.text.slice(0, start - startLine.from).trim().length === 0;
    const cleanEnd = endLine.text.slice(end - endLine.from).trim().length === 0;

    const firstLine = startLine.number;
    const lastLine = endLine.number;
    for (let lineNo = firstLine; lineNo <= lastLine; lineNo++) {
      const lineFrom = state.doc.line(lineNo).from;
      const existing = fontLines.get(lineFrom);
      const pureSpanLine =
        (lineNo > firstLine || cleanStart) && (lineNo < lastLine || cleanEnd);
      const rtlLineDir: "rtl" | "rtl-native" | undefined =
        !editing && isRtlDirection(dir) && pureSpanLine ? dir : undefined;
      fontLines.set(lineFrom, { rtlDir: existing?.rtlDir ?? rtlLineDir });
    }

    // Always hide `{fontname: ` and `}` in Live Preview and keep them atomic
    // so cursor navigation steps cleanly into and out of the edited text.
    if (contentStart > start) {
      const replace = Decoration.replace({});
      decorations.push({ from: start, to: contentStart, decoration: replace });
      atomicEntries.push({ from: start, to: contentStart, decoration: replace });
    }
    if (contentEnd > contentStart) {
      if (editing) {
        decorations.push({
          from: contentStart,
          to: contentEnd,
          decoration: Decoration.mark({
            class: "langscape-font-editing",
            attributes: {
              "data-langscape-font": record.displayName,
              spellcheck: "false",
            },
          }),
        });
      } else {
        decorations.push({
          from: contentStart,
          to: contentEnd,
          decoration: Decoration.mark({
            class: `langscape-font ${record.className}${isMultiline ? " langscape-font-multiline" : ""}`,
            attributes: {
              "data-langscape-font": record.displayName,
              ...fontDirectionAttributes(record),
              style: fontFamilyAttribute(record),
              spellcheck: "false",
            },
          }),
        });
      }
    } else if (!editing) {
      decorations.push({
        from: contentStart,
        to: contentStart,
        decoration: Decoration.widget({
          widget: new EmptyFontPlaceholderWidget(record.displayName, contentStart),
          side: 0,
        }),
      });
    }
    if (end > contentEnd) {
      const replace = Decoration.replace({});
      decorations.push({ from: contentEnd, to: end, decoration: replace });
      atomicEntries.push({ from: contentEnd, to: end, decoration: replace });
    }
  }

  for (const [from, meta] of fontLines) {
    decorations.push({
      from,
      to: from,
      decoration: Decoration.line({
        class:
          meta.rtlDir === "rtl"
            ? "langscape-font-line-rtl-mirror"
            : meta.rtlDir === "rtl-native"
              ? "langscape-font-line-rtl-native"
              : undefined,
        attributes: meta.rtlDir
          ? { spellcheck: "false", "data-langscape-dir": meta.rtlDir }
          : { spellcheck: "false" },
      }),
    });
  }
  decorations.sort((a, b) => a.from - b.from || a.to - b.to);
  atomicEntries.sort((a, b) => a.from - b.from || a.to - b.to);
  return {
    decorations: Decoration.set(
      decorations.map((entry) => entry.decoration.range(entry.from, entry.to)),
      true
    ),
    atomic: Decoration.set(
      atomicEntries.map((entry) => entry.decoration.range(entry.from, entry.to)),
      true
    ),
  };
}
