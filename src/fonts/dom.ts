import type { App } from "obsidian";
import type { FontRecord } from "./css";
import type { FontManager } from "./manager";
import { decorateFontSpans, renderLivePreviewContent } from "./render";
import { findFontSpans, formatFontSpan, type FontSpan } from "./spans";

const FONT_DOM_SELECTORS = [
  ".bases-view",
  ".bases-embed",
  ".bases-container",
  ".bases-table",
  ".bases-cards-container",
].join(",");

const EDITABLE_SELECTOR = '[contenteditable="true"]';
const SUGGESTION_ITEM_SELECTOR = ".suggestion-container.mod-property-value .suggestion-item";
const PREVIEW_GAP_PX = 6;
const VIEWPORT_MARGIN_PX = 8;

interface SingleCellFontSpan {
  prefix: string;
  suffix: string;
  content: string;
  record: FontRecord;
  originalSource: string;
}

interface PlaintextEditSession {
  mode: "plaintext";
  editor: HTMLElement;
  prefix: string;
  suffix: string;
  record: FontRecord;
  originalSource: string;
  lastInputText: string;
  prevSpellcheck: string | null;
  pendingFocus: boolean;
}

interface RawEditSession {
  mode: "raw";
  editor: HTMLElement;
  prevSpellcheck: string | null;
  spellcheckDisabled: boolean;
  pendingFocus: boolean;
}

type BaseFontEditSession = PlaintextEditSession | RawEditSession;

interface FloatingPreview {
  doc: Document;
  dom: HTMLElement;
  labelEl: HTMLElement;
  previewEl: HTMLElement;
}

const activeDecorators = new WeakMap<Document, FontDomDecorator>();

function parseSingleCellFontSpan(
  source: string,
  manager: FontManager
): SingleCellFontSpan | null {
  const spans = findFontSpans(source, { includeEmpty: true });
  if (spans.length !== 1) return null;
  const span = spans[0];
  const lead = source.slice(0, span.start);
  const trail = source.slice(span.end);
  if (lead.trim().length > 0 || trail.trim().length > 0) return null;
  const record = manager.find(span.name);
  if (!record) return null;
  return {
    prefix: source.slice(0, span.contentStart),
    suffix: source.slice(span.contentEnd),
    content: span.content,
    record,
    originalSource: source,
  };
}

function hasRecognizedFontSpan(source: string, manager: FontManager): boolean {
  for (const span of findFontSpans(source, { includeEmpty: true })) {
    if (manager.find(span.name)) return true;
  }
  return false;
}

function findBasesEditable(target: EventTarget | null): HTMLElement | null {
  if (!target || typeof (target as Node).nodeType !== "number") return null;
  const node = target as Node;
  const el =
    node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
  if (!el) return null;
  const editable = el.closest<HTMLElement>(EDITABLE_SELECTOR);
  if (!editable) return null;
  return editable.closest(FONT_DOM_SELECTORS) ? editable : null;
}

function getSelectionOffsets(editor: HTMLElement): { from: number; to: number } | null {
  const doc = editor.ownerDocument;
  const sel = doc.getSelection();
  if (!sel || sel.rangeCount === 0) return null;
  const range = sel.getRangeAt(0);
  if (!editor.contains(range.startContainer) || !editor.contains(range.endContainer)) {
    return null;
  }
  const beforeStart = doc.createRange();
  beforeStart.selectNodeContents(editor);
  beforeStart.setEnd(range.startContainer, range.startOffset);
  const from = beforeStart.toString().length;

  const beforeEnd = doc.createRange();
  beforeEnd.selectNodeContents(editor);
  beforeEnd.setEnd(range.endContainer, range.endOffset);
  const to = beforeEnd.toString().length;

  return { from: Math.min(from, to), to: Math.max(from, to) };
}

function setSelectionOffsets(editor: HTMLElement, from: number, to: number = from): void {
  const doc = editor.ownerDocument;
  const sel = doc.getSelection();
  if (!sel) return;
  const textNode = editor.firstChild;
  const range = doc.createRange();
  if (textNode && textNode.nodeType === Node.TEXT_NODE) {
    const len = textNode.nodeValue?.length ?? 0;
    const clampedFrom = Math.max(0, Math.min(from, len));
    const clampedTo = Math.max(clampedFrom, Math.min(to, len));
    range.setStart(textNode, clampedFrom);
    range.setEnd(textNode, clampedTo);
  } else {
    range.selectNodeContents(editor);
    if (from === to) range.collapse(from === 0);
  }
  sel.removeAllRanges();
  sel.addRange(range);
}

function findActiveRawSpan(
  text: string,
  offsets: { from: number; to: number },
  manager: FontManager
): { span: FontSpan; record: FontRecord } | null {
  for (const span of findFontSpans(text, { includeEmpty: true })) {
    const record = manager.find(span.name);
    if (!record) continue;
    if (offsets.from >= span.contentStart && offsets.to <= span.contentEnd) {
      return { span, record };
    }
  }
  return null;
}

function restoreSpellcheck(editor: HTMLElement, prevSpellcheck: string | null): void {
  if (prevSpellcheck === null) {
    editor.removeAttribute("spellcheck");
  } else {
    editor.setAttribute("spellcheck", prevSpellcheck);
  }
}

/**
 * Bases renders table/card values outside Obsidian's Markdown post-processor
 * pipeline. Watches Bases roots and decorates font spans there.
 *
 * Bases metadata cells are always contenteditable. While idle, cells render in
 * their custom font. While actively editing:
 * - Single-span property values (the common case, e.g. `{rl: ...}`) open in a
 *   clean plaintext editing session without raw delimiters or spellcheck
 *   squiggles, paired with the same live custom-font preview pill used in
 *   Live Preview notes and Markdown table cells. The `{font: ...}` wrapper is
 *   reconstructed cleanly before Obsidian commits on Enter / Tab / blur.
 * - Mixed-text cells (or spans typed from scratch) keep raw text editable and
 *   show the live custom-font preview pill whenever the caret is inside a
 *   recognized font span.
 */
export class FontDomDecorator {
  private observer: MutationObserver | null = null;
  private timer: number | null = null;
  private pendingAbortTimer: number | null = null;
  private attachedDoc: Document | null = null;
  private session: BaseFontEditSession | null = null;
  private preview: FloatingPreview | null = null;

  constructor(
    private readonly app: App,
    private readonly manager: FontManager
  ) {}

  start(): void {
    const doc = this.doc();
    if (!doc?.body) return;
    this.ensureListeners(doc);
    this.observer?.disconnect();
    this.observer = new MutationObserver((records) => {
      if (this.shouldScheduleForMutations(records)) this.schedule();
    });
    this.observer.observe(doc.body, { childList: true, subtree: true });
    this.schedule();
  }

  stop(): void {
    this.observer?.disconnect();
    this.observer = null;
    if (this.timer !== null) {
      (this.doc().defaultView ?? window).clearTimeout(this.timer);
      this.timer = null;
    }
    if (this.pendingAbortTimer !== null) {
      (this.doc().defaultView ?? window).clearTimeout(this.pendingAbortTimer);
      this.pendingAbortTimer = null;
    }
    if (this.session) {
      this.endSession(this.session);
    }
    this.hidePreview();
    this.detachListeners();
  }

  /** Return the currently focused Bases editable property cell, if any. */
  getActiveBasesEditor(): HTMLElement | null {
    const doc = this.doc();
    return findBasesEditable(doc.activeElement);
  }

  /**
   * Insert or apply a custom font inside a Bases property cell, entering
   * plaintext editing with the live custom-font preview pill.
   */
  insertFontIntoBasesEditor(
    editor: HTMLElement,
    font: FontRecord,
    selectedText?: string
  ): void {
    const doc = editor.ownerDocument;
    this.ensureListeners(doc);
    this.manager.attachDocument?.(doc);

    const sampleMarkup = formatFontSpan(font.nickname || font.displayName, "");
    const sampleSpan = findFontSpans(sampleMarkup, { includeEmpty: true })[0];
    const prefix = sampleSpan ? sampleMarkup.slice(0, sampleSpan.contentStart) : `{${font.displayName}: `;
    const suffix = sampleSpan ? sampleMarkup.slice(sampleSpan.contentEnd) : "}";

    if (this.session && this.session.editor === editor && this.session.mode === "plaintext") {
      this.session.prefix = prefix;
      this.session.suffix = suffix;
      this.session.record = font;
      this.session.pendingFocus = false;
      editor.dataset.langscapeFont = font.displayName;
      editor.focus();
      const text = editor.textContent ?? "";
      this.session.lastInputText = text;
      this.showPreview(editor, font, text);
      return;
    }

    if (this.session && this.session.editor === editor) {
      this.endSession(this.session);
    } else if (this.session) {
      this.endSession(this.session);
    }

    const storedSource = editor.dataset.langscapeSource;
    const rawSource = storedSource ?? editor.textContent ?? "";
    delete editor.dataset.langscapeSource;

    const existingSingle = parseSingleCellFontSpan(rawSource, this.manager);
    const trimmedSelection = selectedText?.trim() ?? "";

    if (existingSingle) {
      this.startPlaintextSession(
        editor,
        {
          prefix,
          suffix,
          content: existingSingle.content,
          record: font,
          originalSource: rawSource,
        },
        false
      );
      editor.focus();
      setSelectionOffsets(editor, existingSingle.content.length);
      this.showPreview(editor, font, existingSingle.content);
      return;
    }

    if (
      rawSource.trim().length === 0 ||
      (trimmedSelection.length > 0 && trimmedSelection === rawSource.trim())
    ) {
      const content = trimmedSelection;
      this.startPlaintextSession(
        editor,
        {
          prefix,
          suffix,
          content,
          record: font,
          originalSource: rawSource,
        },
        false
      );
      editor.focus();
      setSelectionOffsets(editor, content.length);
      this.showPreview(editor, font, content);
      return;
    }

    // Surrounding text exists: insert inline font markup at caret or end.
    editor.textContent = rawSource;
    editor.focus();
    const offsets = getSelectionOffsets(editor) ?? {
      from: rawSource.length,
      to: rawSource.length,
    };
    const wrappedSelection = trimmedSelection || rawSource.slice(offsets.from, offsets.to).trim();
    const inserted = formatFontSpan(font.nickname || font.displayName, wrappedSelection);
    const insertedSpan = findFontSpans(inserted, { includeEmpty: true })[0];
    const nextText = rawSource.slice(0, offsets.from) + inserted + rawSource.slice(offsets.to);
    editor.textContent = nextText;
    const caretPos = insertedSpan
      ? offsets.from + (wrappedSelection ? insertedSpan.contentEnd : insertedSpan.contentStart)
      : offsets.from + inserted.length;
    setSelectionOffsets(editor, caretPos);

    const session = this.startRawSession(editor, false);
    this.updateRawPreview(session);
  }

  /** Exposed for tests and for a manual refresh after a font rescan. */
  scan(): void {
    const doc = this.doc();
    this.ensureListeners(doc);
    this.manager.attachDocument?.(doc);

    if (this.session && !this.session.editor.isConnected) {
      this.endSession(this.session);
    }

    for (const root of doc.querySelectorAll<HTMLElement>(FONT_DOM_SELECTORS)) {
      // Non-editable Bases content, such as card labels and rendered values.
      decorateFontSpans(root, this.manager);

      // Metadata cells are contenteditable even while idle.
      for (const editor of root.querySelectorAll<HTMLElement>(EDITABLE_SELECTOR)) {
        if (this.containsActive(editor, doc)) {
          if (this.session && this.session.editor === editor) {
            this.refreshActiveSessionPreview(this.session);
          }
          continue;
        }
        if (this.session && this.session.editor === editor) {
          this.endSession(this.session);
        }
        if (editor.dataset.langscapeSource !== undefined) continue;
        const source = editor.textContent ?? "";
        if (!source.includes("{") && !source.includes("'''")) continue;
        if (!hasRecognizedFontSpan(source, this.manager)) continue;
        editor.dataset.langscapeSource = source;
        decorateFontSpans(editor, this.manager, doc, { includeEditable: true });
      }
    }
  }

  private ensureListeners(doc: Document): void {
    if (this.attachedDoc === doc) return;
    this.detachListeners();
    const previous = activeDecorators.get(doc);
    if (previous && previous !== this) {
      previous.detachListeners();
    }
    this.attachedDoc = doc;
    activeDecorators.set(doc, this);
    doc.addEventListener("pointerdown", this.onPointerDown, true);
    doc.addEventListener("pointerup", this.onPointerUp, true);
    doc.addEventListener("mousedown", this.onMouseDown, true);
    doc.addEventListener("focus", this.onFocus, true);
    doc.addEventListener("blur", this.onBlur, true);
    doc.addEventListener("input", this.onInput, true);
    doc.addEventListener("keydown", this.onKeyDown, true);
    doc.addEventListener("paste", this.onPaste, true);
    doc.addEventListener("selectionchange", this.onSelectionChange);
    doc.addEventListener("scroll", this.onViewportChange, true);
    (doc.defaultView ?? window).addEventListener("resize", this.onViewportChange);
  }

  private detachListeners(): void {
    const doc = this.attachedDoc;
    if (!doc) return;
    doc.removeEventListener("pointerdown", this.onPointerDown, true);
    doc.removeEventListener("pointerup", this.onPointerUp, true);
    doc.removeEventListener("mousedown", this.onMouseDown, true);
    doc.removeEventListener("focus", this.onFocus, true);
    doc.removeEventListener("blur", this.onBlur, true);
    doc.removeEventListener("input", this.onInput, true);
    doc.removeEventListener("keydown", this.onKeyDown, true);
    doc.removeEventListener("paste", this.onPaste, true);
    doc.removeEventListener("selectionchange", this.onSelectionChange);
    doc.removeEventListener("scroll", this.onViewportChange, true);
    (doc.defaultView ?? window).removeEventListener("resize", this.onViewportChange);
    if (activeDecorators.get(doc) === this) {
      activeDecorators.delete(doc);
    }
    this.attachedDoc = null;
  }

  private shouldScheduleForMutations(records: MutationRecord[]): boolean {
    const previewDom = this.preview?.dom;
    for (const record of records) {
      const target = record.target;
      if (previewDom && (target === previewDom || previewDom.contains(target))) {
        continue;
      }
      if (
        previewDom &&
        record.type === "childList" &&
        record.addedNodes.length + record.removedNodes.length > 0
      ) {
        const onlyPreview =
          Array.from(record.addedNodes).every((node) => node === previewDom) &&
          Array.from(record.removedNodes).every((node) => node === previewDom);
        if (onlyPreview) continue;
      }
      return true;
    }
    return false;
  }

  private readonly onPointerDown = (event: PointerEvent | MouseEvent): void => {
    if ("button" in event && event.button !== 0) return;
    if (this.isSuggestionClick(event.target)) {
      this.cancelActiveSessionForSuggestion();
      return;
    }
    const editor = findBasesEditable(event.target);
    if (!editor) return;
    this.beginEditing(editor, true);
  };

  private readonly onMouseDown = (event: MouseEvent): void => {
    if (this.isSuggestionClick(event.target)) {
      this.cancelActiveSessionForSuggestion();
    }
  };

  private readonly onPointerUp = (): void => {
    const session = this.session;
    if (!session || !session.pendingFocus) return;
    const doc = session.editor.ownerDocument;
    const win = doc.defaultView ?? window;
    if (this.pendingAbortTimer !== null) win.clearTimeout(this.pendingAbortTimer);
    this.pendingAbortTimer = win.setTimeout(() => {
      this.pendingAbortTimer = null;
      if (!this.session || this.session !== session || !session.pendingFocus) return;
      if (this.containsActive(session.editor, doc)) {
        session.pendingFocus = false;
        this.refreshActiveSessionPreview(session);
        return;
      }
      // Pointerdown never resulted in focus (e.g. multi-cell drag selection).
      // Restore the original source untouched and re-decorate cleanly.
      if (
        session.mode === "plaintext" &&
        (session.editor.textContent ?? "") === session.lastInputText
      ) {
        session.editor.textContent = session.originalSource;
      }
      this.endSession(session);
      this.schedule();
    }, 0);
  };

  private readonly onFocus = (event: FocusEvent): void => {
    const editor = findBasesEditable(event.target);
    if (!editor) return;
    if (this.session && this.session.editor !== editor) {
      this.endSession(this.session);
    }
    if (this.session && this.session.editor === editor) {
      this.session.pendingFocus = false;
      this.refreshActiveSessionPreview(this.session);
      return;
    }
    this.beginEditing(editor, false);
  };

  private readonly onInput = (event: Event): void => {
    const editor = findBasesEditable(event.target);
    if (!editor) return;
    if (!this.session || this.session.editor !== editor) {
      this.startRawSession(editor, false);
    }
    const session = this.session;
    if (!session || session.editor !== editor) return;
    session.pendingFocus = false;

    if (session.mode === "plaintext") {
      const text = editor.textContent ?? "";
      session.lastInputText = text;
      this.showPreview(editor, session.record, text);
    } else {
      this.updateRawPreview(session);
    }
  };

  private readonly onSelectionChange = (): void => {
    const session = this.session;
    if (!session || session.mode !== "raw") return;
    const doc = session.editor.ownerDocument;
    if (!this.containsActive(session.editor, doc)) return;
    this.updateRawPreview(session);
  };

  private readonly onKeyDown = (event: KeyboardEvent): void => {
    const session = this.session;
    if (!session || event.isComposing) return;
    const target = event.target as Node | null;
    if (!target || (target !== session.editor && !session.editor.contains(target))) {
      return;
    }

    if (session.mode === "plaintext") {
      if (event.key === "Enter" && !event.shiftKey && !event.defaultPrevented) {
        this.commitPlaintextSession(session);
        return;
      }
      if (event.key === "Escape") {
        // Obsidian's NH handler reverts `this.setValue(this.value)` and blurs;
        // drop our session first so blur never wraps the reverted value.
        this.endSession(session);
        return;
      }
      if (
        event.key === "Backspace" &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        const offsets = getSelectionOffsets(session.editor);
        if (offsets && offsets.from === 0 && offsets.to === 0) {
          event.preventDefault();
          const editor = session.editor;
          const prevSpellcheck = session.prevSpellcheck;
          this.endSession(session);
          this.session = {
            mode: "raw",
            editor,
            prevSpellcheck,
            spellcheckDisabled: false,
            pendingFocus: false,
          };
          setSelectionOffsets(editor, 0);
        }
      }
    }
  };

  private readonly onPaste = (event: ClipboardEvent): void => {
    const session = this.session;
    if (!session || session.mode !== "plaintext") return;
    const target = event.target as Node | null;
    if (!target || (target !== session.editor && !session.editor.contains(target))) {
      return;
    }
    const pasted = event.clipboardData?.getData("text/plain");
    if (!pasted) return;
    const pastedSingle = parseSingleCellFontSpan(pasted, this.manager);
    if (!pastedSingle) {
      queueMicrotask(() => {
        if (this.session !== session || !session.editor.isConnected) return;
        const text = session.editor.textContent ?? "";
        if (text !== session.lastInputText) {
          session.lastInputText = text;
          this.showPreview(session.editor, session.record, text);
        }
      });
      return;
    }

    const editor = session.editor;
    const currentText = editor.textContent ?? "";
    const offsets = getSelectionOffsets(editor) ?? {
      from: currentText.length,
      to: currentText.length,
    };
    const replacingAll = offsets.from === 0 && offsets.to === currentText.length;
    if (pastedSingle.record.id !== session.record.id && !replacingAll) {
      return;
    }

    event.preventDefault();
    event.stopImmediatePropagation();
    if (pastedSingle.record.id !== session.record.id) {
      session.prefix = pastedSingle.prefix;
      session.suffix = pastedSingle.suffix;
      session.record = pastedSingle.record;
      editor.dataset.langscapeFont = pastedSingle.record.displayName;
    }
    const nextText =
      currentText.slice(0, offsets.from) +
      pastedSingle.content +
      currentText.slice(offsets.to);
    editor.textContent = nextText;
    session.lastInputText = nextText;
    setSelectionOffsets(editor, offsets.from + pastedSingle.content.length);
    this.showPreview(editor, session.record, nextText);
  };

  private readonly onBlur = (event: FocusEvent): void => {
    const editor = findBasesEditable(event.target);
    if (!editor) return;
    const session = this.session;
    if (session && session.editor === editor) {
      if (session.mode === "plaintext") {
        const current = editor.textContent ?? "";
        // If Obsidian's suggest popover or Escape revert programmatically
        // replaced the text node before blurring, leave that replacement intact.
        if (current === session.lastInputText) {
          this.commitPlaintextSession(session);
        } else {
          this.endSession(session);
        }
      } else {
        this.endSession(session);
      }
    }
    this.schedule();
  };

  private readonly onViewportChange = (): void => {
    if (!this.preview || !this.session) return;
    if (!this.session.editor.isConnected) {
      this.endSession(this.session);
      return;
    }
    this.positionPreview(this.session.editor);
  };

  private isSuggestionClick(target: EventTarget | null): boolean {
    if (!target || typeof (target as Node).nodeType !== "number") return false;
    const node = target as Node;
    const el =
      node.nodeType === Node.ELEMENT_NODE ? (node as HTMLElement) : node.parentElement;
    return Boolean(el?.closest(SUGGESTION_ITEM_SELECTOR));
  }

  private cancelActiveSessionForSuggestion(): void {
    if (!this.session) return;
    this.endSession(this.session);
  }

  private beginEditing(editor: HTMLElement, fromPointer: boolean): void {
    const doc = editor.ownerDocument;
    if (this.session && this.session.editor === editor) {
      if (!fromPointer) {
        this.session.pendingFocus = false;
        this.refreshActiveSessionPreview(this.session);
      }
      return;
    }
    if (this.session) {
      this.endSession(this.session);
    }

    const storedSource = editor.dataset.langscapeSource;
    const hadStoredSource = storedSource !== undefined;
    const source = storedSource ?? editor.textContent ?? "";
    if (hadStoredSource) {
      delete editor.dataset.langscapeSource;
    }

    const prevSelection = !fromPointer ? this.capturePreReplaceSelection(editor) : null;
    const single = parseSingleCellFontSpan(source, this.manager);

    if (single) {
      const pendingFocus = fromPointer && !this.containsActive(editor, doc);
      this.startPlaintextSession(editor, single, pendingFocus);
      if (prevSelection) {
        this.restorePostReplaceSelection(editor, prevSelection);
      }
      if (!pendingFocus) {
        this.showPreview(editor, single.record, single.content);
      }
      return;
    }

    if (hadStoredSource) {
      editor.textContent = source;
      if (prevSelection) {
        this.restorePostReplaceSelection(editor, prevSelection);
      }
    }

    const pendingFocus = fromPointer && !this.containsActive(editor, doc);
    const session = this.startRawSession(editor, pendingFocus);
    if (!pendingFocus) {
      this.updateRawPreview(session);
    }
  }

  private capturePreReplaceSelection(editor: HTMLElement): "all" | "end" | null {
    const offsets = getSelectionOffsets(editor);
    const prevText = editor.textContent ?? "";
    if (!offsets) return "end";
    if (prevText.length > 0 && offsets.from === 0 && offsets.to === prevText.length) {
      return "all";
    }
    if (offsets.from === prevText.length && offsets.to === prevText.length) {
      return "end";
    }
    return null;
  }

  private restorePostReplaceSelection(
    editor: HTMLElement,
    kind: "all" | "end"
  ): void {
    const len = (editor.textContent ?? "").length;
    if (kind === "all") {
      setSelectionOffsets(editor, 0, len);
    } else {
      setSelectionOffsets(editor, len, len);
    }
  }

  private startPlaintextSession(
    editor: HTMLElement,
    single: SingleCellFontSpan,
    pendingFocus: boolean
  ): PlaintextEditSession {
    const prevSpellcheck = editor.getAttribute("spellcheck");
    editor.textContent = single.content;
    editor.classList.add("langscape-font-editing");
    editor.dataset.langscapeFont = single.record.displayName;
    editor.setAttribute("spellcheck", "false");

    const session: PlaintextEditSession = {
      mode: "plaintext",
      editor,
      prefix: single.prefix,
      suffix: single.suffix,
      record: single.record,
      originalSource: single.originalSource,
      lastInputText: single.content,
      prevSpellcheck,
      pendingFocus,
    };
    this.session = session;
    return session;
  }

  private startRawSession(editor: HTMLElement, pendingFocus: boolean): RawEditSession {
    const prevSpellcheck = editor.getAttribute("spellcheck");
    const hasFonts = hasRecognizedFontSpan(editor.textContent ?? "", this.manager);
    if (hasFonts) {
      editor.setAttribute("spellcheck", "false");
    }
    const session: RawEditSession = {
      mode: "raw",
      editor,
      prevSpellcheck,
      spellcheckDisabled: hasFonts,
      pendingFocus,
    };
    this.session = session;
    return session;
  }

  private commitPlaintextSession(session: PlaintextEditSession): void {
    const editor = session.editor;
    const rawText = editor.textContent ?? "";
    editor.textContent = this.buildCommittedSource(session, rawText);
    this.endSession(session);
  }

  private buildCommittedSource(session: PlaintextEditSession, rawText: string): string {
    if (parseSingleCellFontSpan(rawText, this.manager) !== null) {
      return rawText;
    }
    const trimmedEnd = rawText.trimEnd();
    if (trimmedEnd.length === 0) {
      return "";
    }
    const safeContent =
      session.suffix === "}" ? trimmedEnd.replace(/\}/g, " ") : trimmedEnd;
    return `${session.prefix}${safeContent}${session.suffix}`;
  }

  private endSession(session: BaseFontEditSession): void {
    const { editor, prevSpellcheck } = session;
    if (session.mode === "plaintext") {
      editor.classList.remove("langscape-font-editing");
      delete editor.dataset.langscapeFont;
      restoreSpellcheck(editor, prevSpellcheck);
    } else if (session.spellcheckDisabled) {
      restoreSpellcheck(editor, prevSpellcheck);
    }
    if (this.session === session) {
      this.session = null;
    }
    this.hidePreview();
  }

  private refreshActiveSessionPreview(session: BaseFontEditSession): void {
    if (session.mode === "plaintext") {
      const text = session.editor.textContent ?? "";
      session.lastInputText = text;
      const refreshed = this.manager.find(session.record.nickname || session.record.displayName) ?? session.record;
      session.record = refreshed;
      session.editor.dataset.langscapeFont = refreshed.displayName;
      this.showPreview(session.editor, refreshed, text);
    } else {
      this.updateRawPreview(session);
    }
  }

  private updateRawPreview(session: RawEditSession): void {
    const { editor } = session;
    const text = editor.textContent ?? "";
    const hasFonts = hasRecognizedFontSpan(text, this.manager);
    if (hasFonts && !session.spellcheckDisabled) {
      editor.setAttribute("spellcheck", "false");
      session.spellcheckDisabled = true;
    } else if (!hasFonts && session.spellcheckDisabled) {
      restoreSpellcheck(editor, session.prevSpellcheck);
      session.spellcheckDisabled = false;
    }

    if (!hasFonts) {
      this.hidePreview();
      return;
    }
    const offsets = getSelectionOffsets(editor);
    if (!offsets) {
      this.hidePreview();
      return;
    }
    const active = findActiveRawSpan(text, offsets, this.manager);
    if (!active) {
      this.hidePreview();
      return;
    }
    this.showPreview(editor, active.record, active.span.content);
  }

  private ensurePreview(doc: Document): FloatingPreview {
    if (this.preview && this.preview.doc === doc && this.preview.dom.isConnected) {
      return this.preview;
    }
    this.hidePreview();
    this.manager.attachDocument?.(doc);

    const dom = doc.createElement("div");
    dom.className = "langscape-font-live-preview langscape-font-live-preview-floating";
    const labelEl = doc.createElement("span");
    labelEl.className = "langscape-font-live-preview-label";
    const previewEl = doc.createElement("span");
    previewEl.className = "langscape-font-live-preview-text";
    dom.appendChild(labelEl);
    dom.appendChild(previewEl);

    const keepFocus = (event: Event) => {
      event.preventDefault();
      event.stopPropagation();
    };
    dom.addEventListener("mousedown", keepFocus);
    dom.addEventListener("pointerdown", keepFocus);

    doc.body.appendChild(dom);
    this.preview = { doc, dom, labelEl, previewEl };
    return this.preview;
  }

  private showPreview(editor: HTMLElement, record: FontRecord, content: string): void {
    const doc = editor.ownerDocument;
    if (!doc?.body) return;
    const preview = this.ensurePreview(doc);
    renderLivePreviewContent(
      preview.dom,
      preview.labelEl,
      preview.previewEl,
      record,
      content,
      false
    );
    this.positionPreview(editor);
  }

  private positionPreview(editor: HTMLElement): void {
    const preview = this.preview;
    if (!preview) return;
    const doc = editor.ownerDocument;
    const win = doc.defaultView ?? window;
    const rect = editor.getBoundingClientRect();
    const pillRect = preview.dom.getBoundingClientRect();
    const vw = win.innerWidth || doc.documentElement.clientWidth || 1024;
    const vh = win.innerHeight || doc.documentElement.clientHeight || 768;

    const pillWidth = pillRect.width || preview.dom.offsetWidth || 0;
    const pillHeight = pillRect.height || preview.dom.offsetHeight || 0;

    // Prefer above the Bases cell so Obsidian's property suggestion dropdown
    // below the cell never collides with the live preview pill.
    const aboveTop = rect.top - pillHeight - PREVIEW_GAP_PX;
    const belowTop = rect.bottom + PREVIEW_GAP_PX;
    let top: number;
    if (aboveTop >= VIEWPORT_MARGIN_PX) {
      top = aboveTop;
    } else if (belowTop + pillHeight <= vh - VIEWPORT_MARGIN_PX) {
      top = belowTop;
    } else {
      top = Math.max(VIEWPORT_MARGIN_PX, Math.min(belowTop, vh - pillHeight - VIEWPORT_MARGIN_PX));
    }

    const left = Math.max(
      VIEWPORT_MARGIN_PX,
      Math.min(rect.left, Math.max(VIEWPORT_MARGIN_PX, vw - pillWidth - VIEWPORT_MARGIN_PX))
    );

    preview.dom.style.left = `${Math.round(left)}px`;
    preview.dom.style.top = `${Math.round(top)}px`;
  }

  private hidePreview(): void {
    if (!this.preview) return;
    this.preview.dom.remove();
    this.preview = null;
  }

  private containsActive(editor: HTMLElement, doc: Document): boolean {
    const active = doc.activeElement;
    return Boolean(active && (active === editor || editor.contains(active)));
  }

  private schedule(): void {
    const win = this.doc().defaultView ?? window;
    if (this.timer !== null) win.clearTimeout(this.timer);
    this.timer = win.setTimeout(() => {
      this.timer = null;
      this.scan();
    }, 120);
  }

  private doc(): Document {
    return this.app.workspace.containerEl?.ownerDocument ?? document;
  }
}
