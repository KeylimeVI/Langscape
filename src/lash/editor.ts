import {
  acceptCompletion,
  autocompletion,
  closeBrackets,
  closeBracketsKeymap,
  completionKeymap,
  startCompletion,
} from "@codemirror/autocomplete";
import {
  defaultKeymap,
  history,
  historyKeymap,
  indentWithTab,
} from "@codemirror/commands";
import {
  bracketMatching,
  foldGutter,
  foldKeymap,
  indentOnInput,
} from "@codemirror/language";
import { forceLinting, linter, lintGutter, type Diagnostic } from "@codemirror/lint";
import { highlightSelectionMatches, searchKeymap } from "@codemirror/search";
import { Compartment, EditorState, Prec } from "@codemirror/state";
import {
  drawSelection,
  dropCursor,
  EditorView,
  highlightActiveLine,
  highlightActiveLineGutter,
  highlightSpecialChars,
  keymap,
  lineNumbers,
  rectangularSelection,
} from "@codemirror/view";
import { createLashCompletionSource, type LashCompletionData } from "./autocomplete";
import { createLashHighlightExtension } from "./language";
import { parseLash } from "./parser";

export interface LashSyntaxCheck {
  valid: boolean;
  empty?: boolean;
  line?: number;
  message?: string;
}

export interface LashEditorOptions {
  parent: HTMLElement;
  doc: string;
  onChange: (doc: string) => void;
  onValidation?: (result: LashSyntaxCheck) => void;
  onSave?: () => void;
  onPreview?: () => void;
  getCompletionData: () => Promise<LashCompletionData> | LashCompletionData;
}

export function checkLashSyntax(source: string): LashSyntaxCheck {
  if (!source.trim()) return { valid: true, empty: true };
  try {
    parseLash(source);
    return { valid: true };
  } catch (error) {
    const raw = error instanceof Error ? error.message : String(error);
    const match = /^Line (\d+):\s*(.*)$/.exec(raw);
    return {
      valid: false,
      line: match ? Number(match[1]) : 1,
      message: match ? match[2] : raw,
    };
  }
}

export class LashEditor {
  readonly view: EditorView;
  private readonly readOnlyCompartment = new Compartment();
  private suppressChange = false;

  constructor(private readonly options: LashEditorOptions) {
    const theme = EditorView.theme({
      "&": {
        height: "100%",
        backgroundColor: "transparent",
        color: "var(--text-normal)",
      },
      ".cm-cursor, .cm-dropCursor": {
        borderLeftColor: "var(--text-normal)",
      },
      ".cm-selectionBackground, &.cm-focused .cm-selectionBackground": {
        backgroundColor:
          "color-mix(in srgb, var(--text-normal) 16%, var(--background-primary))",
      },
      ".cm-scroller": {
        fontFamily: "var(--font-monospace)",
        lineHeight: "1.55",
        overflow: "auto",
      },
      ".cm-content": {
        padding: "10px 0 40px",
        caretColor: "var(--text-normal)",
        color: "var(--text-normal)",
      },
      ".cm-gutters": {
        backgroundColor: "transparent",
        border: "none",
        color: "var(--text-faint)",
      },
      ".cm-activeLine": {
        backgroundColor: "var(--background-modifier-hover)",
      },
      ".cm-activeLineGutter": {
        backgroundColor: "transparent",
        color: "var(--text-muted)",
      },
      "&.cm-focused": {
        outline: "none",
      },
      ".cm-lintRange-error": {
        textDecorationColor: "var(--text-error)",
      },
    });

    const lintExtension = linter(
      (view) => {
        const doc = view.state.doc.toString();
        const result = checkLashSyntax(doc);
        this.options.onValidation?.(result);
        if (result.valid) return [];
        const lineNumber = Math.max(1, result.line ?? 1);
        const line = view.state.doc.line(Math.min(lineNumber, view.state.doc.lines));
        const diagnostic: Diagnostic = {
          from: line.from,
          to: Math.max(line.from, line.to),
          severity: "error",
          message: result.message ?? "Syntax error.",
        };
        return [diagnostic];
      },
      { delay: 250 }
    );

    const completionSource = createLashCompletionSource(options.getCompletionData);

    const state = EditorState.create({
      doc: options.doc,
      extensions: [
        lineNumbers(),
        highlightActiveLineGutter(),
        highlightSpecialChars(),
        history(),
        drawSelection(),
        dropCursor(),
        EditorState.allowMultipleSelections.of(true),
        indentOnInput(),
        bracketMatching(),
        closeBrackets(),
        foldGutter(),
        highlightActiveLine(),
        highlightSelectionMatches(),
        rectangularSelection(),
        EditorState.tabSize.of(2),
        this.readOnlyCompartment.of(EditorState.readOnly.of(false)),
        Prec.highest(
          keymap.of([
            {
              key: "Tab",
              run: acceptCompletion,
            },
          ])
        ),
        autocompletion({
          override: [completionSource],
          activateOnTyping: true,
        }),
        keymap.of([
          ...closeBracketsKeymap,
          ...completionKeymap,
          ...defaultKeymap,
          ...historyKeymap,
          ...searchKeymap,
          ...foldKeymap,
          indentWithTab,
          {
            key: "Ctrl-Space",
            run: startCompletion,
          },
          {
            key: "Mod-s",
            preventDefault: true,
            run: () => {
              this.options.onSave?.();
              return true;
            },
          },
          {
            key: "Mod-Enter",
            preventDefault: true,
            run: () => {
              this.options.onPreview?.();
              return true;
            },
          },
        ]),
        createLashHighlightExtension(),
        lintGutter(),
        lintExtension,
        EditorView.lineWrapping,
        theme,
        EditorView.updateListener.of((update) => {
          if (update.docChanged && !this.suppressChange) {
            this.options.onChange(update.state.doc.toString());
          }
          if (update.selectionSet || update.docChanged) {
            update.view.dom.classList.toggle(
              "has-selection",
              !update.state.selection.main.empty
            );
          }
        }),
      ],
    });

    this.view = new EditorView({ state, parent: options.parent });
  }

  getDoc(): string {
    return this.view.state.doc.toString();
  }

  setDoc(doc: string): void {
    if (doc === this.getDoc()) return;
    this.suppressChange = true;
    try {
      this.view.dispatch({
        changes: { from: 0, to: this.view.state.doc.length, insert: doc },
        selection: { anchor: 0 },
      });
    } finally {
      this.suppressChange = false;
    }
  }

  setReadOnly(readOnly: boolean): void {
    this.view.dispatch({
      effects: this.readOnlyCompartment.reconfigure(EditorState.readOnly.of(readOnly)),
    });
  }

  focus(): void {
    this.view.focus();
  }

  requestValidation(): void {
    forceLinting(this.view);
  }

  scrollToLine(line: number): void {
    const doc = this.view.state.doc;
    const clamped = Math.max(1, Math.min(line, doc.lines));
    const info = doc.line(clamped);
    this.view.dispatch({
      selection: { anchor: info.from },
      effects: EditorView.scrollIntoView(info.from, { y: "center" }),
    });
    this.view.focus();
  }

  destroy(): void {
    this.view.destroy();
  }
}
