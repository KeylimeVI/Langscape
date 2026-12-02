import { StateEffect } from "@codemirror/state";
import {
  Decoration,
  EditorView,
  ViewPlugin,
  WidgetType,
  type DecorationSet,
  type ViewUpdate,
} from "@codemirror/view";
import type { App } from "obsidian";
import type { FontManager } from "../fonts/manager";
import { isInCode } from "../utils/codemirror";
import { confirmAction } from "../ui/modals";
import {
  parseSyntaxTreeLine,
  serializeSyntaxTree,
  type SyntaxTreeNode,
} from "./model";
import { cancelTreeDrag } from "./drag";
import { renderSyntaxTree, type TreeAlignmentPreference } from "./render";
import { t } from "../i18n";

/** Force tree widgets to re-render after asynchronous font loading. */
export const refreshSyntaxTrees = StateEffect.define<null>();

class SyntaxTreeWidget extends WidgetType {
  constructor(
    private readonly tree: SyntaxTreeNode,
    private readonly manager: FontManager,
    private readonly app: App | undefined,
    private readonly alignment: TreeAlignmentPreference | undefined,
    private readonly from: number,
    // Keep the raw line in `eq` so an in-place graphical edit (which mutates
    // this.tree before the doc change arrives) still forces a fresh widget.
    private readonly source: string,
    private readonly revision: number
  ) {
    super();
  }

  eq(other: SyntaxTreeWidget): boolean {
    return (
      other.from === this.from &&
      other.source === this.source &&
      other.revision === this.revision &&
      JSON.stringify(other.tree) === JSON.stringify(this.tree)
    );
  }

  toDOM(view: EditorView): HTMLElement {
    const el = renderSyntaxTree(this.tree, this.manager, view.dom.ownerDocument, {
      alignment: this.alignment,
      onChange: (tree) => {
        try {
          const line = view.state.doc.lineAt(this.from);
          if (line.from !== this.from || line.text !== this.source) return;
          view.dispatch({
            changes: {
              from: line.from,
              to: line.to,
              insert: serializeSyntaxTree(tree),
            },
          });
          view.focus();
        } catch {
          // The note may have changed while a drag/edit was in flight.
        }
      },
      onRemove: () => {
        try {
          const line = view.state.doc.lineAt(this.from);
          view.dispatch({ changes: { from: line.from, to: line.to, insert: "" } });
          view.focus();
        } catch {
          // The note may have changed while the delete click was in flight.
        }
      },
      confirmDelete: this.app
        ? (() => {
            const app = this.app;
            return async (node: SyntaxTreeNode, count: number) => {
              const label = node.label.trim() || t("tree.thisNode");
              const descendants = count - 1;
              return confirmAction(app, {
                title: t("tree.confirmDeleteTitle"),
                body:
                  descendants === 1
                    ? t("tree.confirmDeleteBodyOne", { label })
                    : t("tree.confirmDeleteBodyMany", { label, count: descendants }),
                confirmText: t("common.delete"),
                warning: true,
              });
            };
          })()
        : undefined,
    });
    el.classList.add("langscape-tree-widget");
    return el;
  }

  destroy(dom: HTMLElement): void {
    cancelTreeDrag(dom);
  }

  ignoreEvent(): boolean {
    return false;
  }
}

export function createSyntaxTreeExtension(manager: FontManager, app?: App, alignment?: TreeAlignmentPreference) {
  return ViewPlugin.fromClass(
    class {
      decorations: DecorationSet;

      constructor(view: EditorView) {
        this.decorations = build(view, manager, app, alignment);
      }

      update(update: ViewUpdate): void {
        const refresh = update.transactions.some((transaction) =>
          transaction.effects.some((effect) => effect.is(refreshSyntaxTrees))
        );
        if (update.docChanged || update.viewportChanged || update.selectionSet || refresh) {
          this.decorations = build(update.view, manager, app, alignment);
        }
      }
    },
    {
      decorations: (value) => value.decorations,
    }
  );
}

function build(view: EditorView, manager: FontManager, app?: App, alignment?: TreeAlignmentPreference): DecorationSet {
  const decorations: Array<{ from: number; to: number; decoration: Decoration }> = [];
  const { state } = view;

  for (const range of view.visibleRanges) {
    let line = state.doc.lineAt(range.from);
    while (line.from <= range.to) {
      const tree = parseSyntaxTreeLine(line.text);
      if (tree && !isInCode(state, line.from)) {
        // Obsidian forbids block decorations from plugins. Use an inline
        // widget at the line start and hide the source text with a mark.
        decorations.push({
          from: line.from,
          to: line.from,
          decoration: Decoration.widget({
            widget: new SyntaxTreeWidget(
              tree,
              manager,
              app,
              alignment,
              line.from,
              line.text,
              manager.version
            ),
            side: 1,
          }),
        });
        if (line.to > line.from) {
          decorations.push({
            from: line.from,
            to: line.to,
            decoration: Decoration.mark({ class: "langscape-tree-source-hidden" }),
          });
        }
      }
      if (line.to >= state.doc.length) break;
      line = state.doc.lineAt(line.to + 1);
    }
  }

  return Decoration.set(
    decorations.map((entry) => entry.decoration.range(entry.from, entry.to)),
    true
  );
}
