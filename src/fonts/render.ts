import { editorLivePreviewField, type MarkdownPostProcessorContext } from "obsidian";
import {
  EditorState,
  Prec,
  StateEffect,
  StateField,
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
  applyFontHeaderBoldAttribute,
  fontFamilyAttribute,
  fontFamilyValue,
  fontHeaderBoldAttributes,
  type FontRecord,
} from "./css";
import { isInCode } from "../utils/codemirror";
import { findFontSpans, formatFontSpan, parseFontSpanSegments } from "./spans";
import { t } from "../i18n";

/** Dispatched when vault fonts or nicknames change so open editors re-decorate. */
export const refreshFontViews = StateEffect.define<null>();
const setFontEditorFocus = StateEffect.define<boolean>();

function hasFontRefreshEffect(update: ViewUpdate): boolean {
  return update.transactions.some((tr) =>
    tr.effects.some((effect) => effect.is(refreshFontViews))
  );
}

/**
 * Reading view / exported HTML: rewrite inline font spans in text nodes.
 * Markdown already turned everything around it into elements, so walking text
 * nodes is safer than regexing HTML and preserves links, emphasis, etc.
 */
function hasFontMarkup(text: string): boolean {
  return (
    text.includes("{font:") ||
    /\{\s*[^{}:\n]+\s*:/.test(text) ||
    text.includes("'''") ||
    text.includes("\\'''")
  );
}

export interface FontDecorateOptions {
  /** Bases metadata cells are contenteditable even when not actively edited. */
  includeEditable?: boolean;
}

export function decorateFontSpans(
  root: HTMLElement,
  manager: FontManager,
  doc: Document = root.ownerDocument,
  options: FontDecorateOptions = {}
): void {
  manager.attachDocument?.(doc);
  const walker = doc.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
    acceptNode(node) {
      const parent = node.parentElement;
      if (!parent) return NodeFilter.FILTER_REJECT;
      if (parent.closest("code, pre, script, style, textarea, .langscape-font")) {
        return NodeFilter.FILTER_REJECT;
      }
      if (!options.includeEditable && isEditable(parent)) {
        return NodeFilter.FILTER_REJECT;
      }
      return hasFontMarkup(node.nodeValue ?? "")
        ? NodeFilter.FILTER_ACCEPT
        : NodeFilter.FILTER_REJECT;
    },
  });

  const nodes: Text[] = [];
  while (walker.nextNode()) nodes.push(walker.currentNode as Text);

  for (const node of nodes) {
    const text = node.nodeValue ?? "";
    if (!hasFontMarkup(text)) continue;
    const segments = parseFontSpanSegments(text, (name) => Boolean(manager.find(name)));
    if (segments.length === 1 && segments[0].type === "text") {
      if (segments[0].text !== text) node.nodeValue = segments[0].text;
      continue;
    }
    const fragment = createFragment();
    for (const segment of segments) {
      if (segment.type === "text") {
        fragment.appendText(segment.text);
        continue;
      }
      const record = segment.name ? manager.find(segment.name) : undefined;
      if (!record) {
        fragment.appendText(formatFontSpan(segment.name ?? "", segment.text));
        continue;
      }
      const span = fragment.createSpan({
        cls: `langscape-font ${record.className}`,
        text: segment.text,
        attr: {
          style: fontFamilyAttribute(record),
          spellcheck: "false",
        },
      });
      span.dataset.langscapeFont = record.displayName;
      applyFontHeaderBoldAttribute(span, record);
    }
    node.replaceWith(fragment);
  }
}

/** Apply a note-level font declared in frontmatter. */
export function applyFrontmatterFont(
  el: HTMLElement,
  frontmatter: unknown,
  manager: FontManager
): void {
  if (!frontmatter || typeof frontmatter !== "object") return;
  const fm = frontmatter as Record<string, unknown>;
  const requested = fm["langscape-font"] ?? fm["langscape_font"];
  if (typeof requested !== "string" || !requested.trim()) return;
  const record = manager.find(requested);
  if (!record) return;
  el.classList.add("langscape-note-font", record.className);
  el.setCssProps({ "--langscape-font-family": fontFamilyValue(record) });
  el.dataset.langscapeFont = record.displayName;
  applyFontHeaderBoldAttribute(el, record);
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
        const frontmatter = /^---\r?\n([\s\S]*?)\r?\n---/.exec(head)?.[1];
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
        const decorations = [
          Decoration.mark({
            class: `langscape-note-font ${record.className}`,
            attributes: {
              style: fontFamilyAttribute(record),
              ...fontHeaderBoldAttributes(record),
            },
          }).range(0, view.state.doc.length),
        ];
        for (let line = 1; line <= view.state.doc.lines; line++) {
          decorations.push(
            Decoration.line({ attributes: { spellcheck: "false" } }).range(
              view.state.doc.line(line).from
            )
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

function findResolvedFontSpansInLine(
  state: EditorState,
  manager: FontManager,
  lineFrom: number,
  lineText: string
): ResolvedFontSpan[] {
  if (lineText.trim().startsWith("{tree:")) return [];
  const resolved: ResolvedFontSpan[] = [];
  for (const span of findFontSpans(lineText, { includeEmpty: true })) {
    const record = manager.find(span.name);
    if (!record) continue;
    const start = lineFrom + span.start;
    if (isInCode(state, start)) continue;
    resolved.push({
      start,
      end: lineFrom + span.end,
      contentStart: lineFrom + span.contentStart,
      contentEnd: lineFrom + span.contentEnd,
      content: span.content,
      record,
    });
  }
  return resolved;
}

function findActiveFontSpan(
  state: EditorState,
  manager: FontManager,
  focused: boolean
): ResolvedFontSpan | null {
  if (!focused || isSourceMode(state)) return null;
  const main = state.selection.main;
  const line = state.doc.lineAt(main.head);
  if (main.from < line.from || main.to > line.to) return null;
  for (const span of findResolvedFontSpansInLine(state, manager, line.from, line.text)) {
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
    return;
  }
  dom.dataset.langscapeFont = record.displayName;
  labelEl.textContent = record.displayName;

  if (content.length > 0) {
    previewEl.className = `langscape-font-live-preview-text langscape-font ${record.className}`;
    previewEl.setAttribute("style", fontFamilyAttribute(record));
    previewEl.setAttribute("data-langscape-font", record.displayName);
    previewEl.setAttribute("spellcheck", "false");
    previewEl.textContent = content;
  } else {
    previewEl.className = "langscape-font-live-preview-text is-empty";
    previewEl.removeAttribute("style");
    previewEl.removeAttribute("data-langscape-font");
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

  const activeFontSpanField = StateField.define<ResolvedFontSpan | null>({
    create(state) {
      return findActiveFontSpan(state, manager, state.field(focusField));
    },
    update(value, tr) {
      const refresh = tr.effects.some(
        (effect) => effect.is(refreshFontViews) || effect.is(setFontEditorFocus)
      );
      if (!tr.docChanged && !tr.selection && !refresh) return value;
      return findActiveFontSpan(tr.state, manager, tr.state.field(focusField));
    },
  });

  const createTooltipForSpan = (span: ResolvedFontSpan): Tooltip => ({
    pos: span.contentStart,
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
      return {
        pos: active.contentStart,
        recordId: active.record.id,
        tooltip: createTooltipForSpan(active),
      };
    },
    update(prev, tr) {
      const active = tr.state.field(activeFontSpanField);
      if (!active) return null;
      if (prev && prev.pos === active.contentStart && prev.recordId === active.record.id) {
        return prev;
      }
      return {
        pos: active.contentStart,
        recordId: active.record.id,
        tooltip: createTooltipForSpan(active),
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
        const built = build(view, manager);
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
          const built = build(update.view, manager);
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
          const line = state.doc.lineAt(pos);
          for (const span of findResolvedFontSpansInLine(state, manager, line.from, line.text)) {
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
                const relEnd = span.contentEnd - line.from;
                const deleteFrom = line.from + prevCodePointStart(line.text, relEnd);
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
          const line = state.doc.lineAt(pos);
          for (const span of findResolvedFontSpansInLine(state, manager, line.from, line.text)) {
            if (pos === span.contentEnd) {
              if (span.contentStart === span.contentEnd) {
                view.dispatch({
                  changes: { from: span.start, to: span.end, insert: "" },
                  selection: { anchor: span.start },
                });
              } else if (span.end < state.doc.length) {
                const afterEnd =
                  span.end < line.to
                    ? line.from + nextCodePointEnd(line.text, span.end - line.from)
                    : span.end + 1;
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
                const relStart = span.contentStart - line.from;
                const deleteTo = line.from + nextCodePointEnd(line.text, relStart);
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
          const line = state.doc.lineAt(pos);
          for (const span of findResolvedFontSpansInLine(state, manager, line.from, line.text)) {
            if (pos < span.contentStart || pos > span.contentEnd) continue;
            if (pos === span.contentEnd) {
              view.dispatch({
                changes: { from: span.end, to: span.end, insert: "\n" },
                selection: { anchor: span.end + 1 },
              });
              return true;
            }
            if (pos === span.contentStart) {
              view.dispatch({
                changes: { from: span.start, to: span.start, insert: "\n" },
                selection: { anchor: span.contentStart + 1 },
              });
              return true;
            }
            const prefix = state.doc.sliceString(span.start, span.contentStart);
            const suffix = state.doc.sliceString(span.contentEnd, span.end);
            const insert = `${suffix}\n${prefix}`;
            view.dispatch({
              changes: { from: pos, to: pos, insert },
              selection: { anchor: pos + insert.length },
            });
            return true;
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
    activeFontSpanField,
    fontTooltipField,
    decorationsPlugin,
    fontEditKeymap,
  ];
}

function build(
  view: EditorView,
  manager: FontManager
): { decorations: DecorationSet; atomic: DecorationSet } {
  const { state } = view;
  if (isSourceMode(state)) {
    return { decorations: Decoration.none, atomic: Decoration.none };
  }

  const decorations: Array<{ from: number; to: number; decoration: Decoration }> = [];
  const atomicEntries: Array<{ from: number; to: number; decoration: Decoration }> = [];
  const fontLines = new Set<number>();
  const selection = state.selection.ranges;
  const focused = isViewFocused(view);

  for (const { from, to } of view.visibleRanges) {
    const text = state.doc.sliceString(from, to);
    for (const span of findFontSpans(text, { includeEmpty: true })) {
      const record = manager.find(span.name);
      if (!record) continue;
      const start = from + span.start;
      if (isInCode(state, start)) continue;
      // A complete syntax-tree line is rendered by the tree widget. Do not
      // decorate its font markup in the source line as well.
      if (state.doc.lineAt(start).text.trim().startsWith("{tree:")) continue;
      const contentStart = from + span.contentStart;
      const contentEnd = from + span.contentEnd;
      const end = from + span.end;
      const lineStart = state.doc.lineAt(start).from;
      fontLines.add(lineStart);

      const editing =
        focused &&
        selection.some((range) => range.from >= contentStart && range.to <= contentEnd);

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
              class: `langscape-font ${record.className}`,
              attributes: {
                "data-langscape-font": record.displayName,
                ...fontHeaderBoldAttributes(record),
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
  }

  for (const from of fontLines) {
    decorations.push({
      from,
      to: from,
      decoration: Decoration.line({ attributes: { spellcheck: "false" } }),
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

function isEditable(element: HTMLElement): boolean {
  const editable = element.closest<HTMLElement>(
    '[contenteditable], input, textarea, [role="textbox"]'
  );
  if (!editable) return false;
  const win = editable.ownerDocument.defaultView;
  if (
    win &&
    (editable.instanceOf(win.HTMLInputElement) || editable.instanceOf(win.HTMLTextAreaElement))
  ) {
    return true;
  }
  return editable.getAttribute("contenteditable") !== "false";
}

/** Register the post-processor; returns a function for easy testing. */
export function createFontPostProcessor(manager: FontManager) {
  return (el: HTMLElement, context: MarkdownPostProcessorContext): void => {
    manager.attachDocument?.(el.ownerDocument);
    applyFrontmatterFont(el, context.frontmatter, manager);
    decorateFontSpans(el, manager);
  };
}
