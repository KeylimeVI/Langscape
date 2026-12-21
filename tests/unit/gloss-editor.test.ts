// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import type { App } from "obsidian";
import type { FontRecord } from "../../src/fonts/css";
import { LING_GLOSS_PLUGIN_ID } from "../../src/gloss/coexistence";
import {
  createGlossLivePreviewExtension,
  getActiveGlossInput,
  insertFontRecordIntoGlossInput,
} from "../../src/gloss/editor";

const gothicFont: FontRecord = {
  id: "gothic",
  family: "Noto Sans Gothic",
  displayName: "Noto Sans Gothic",
  nickname: "gothic",
  className: "langscape-font-gothic",
  source: "vault",
  path: "Fonts/gothic.ttf",
};

const manager = {
  version: 1,
  list: () => [gothicFont],
  find(name: string): FontRecord | undefined {
    const normalized = name.toLowerCase().trim();
    return normalized === "gothic" || normalized === "noto sans gothic" ? gothicFont : undefined;
  },
} as any;

const views: EditorView[] = [];

function mountView(doc: string, anchor = 0, app?: App): EditorView {
  const parent = document.createElement("div");
  document.body.appendChild(parent);
  const state = EditorState.create({
    doc,
    selection: { anchor },
    extensions: [createGlossLivePreviewExtension(manager, app)],
  });
  const view = new EditorView({ state, parent });
  views.push(view);
  return view;
}

afterEach(() => {
  while (views.length) {
    const view = views.pop()!;
    view.dom.parentElement?.remove();
    view.destroy();
  }
});

describe("gloss Live Preview interactive editor", () => {
  it("renders deselected glosses and opens per-line textboxes when selected", () => {
    const doc = "Before\n\n```gloss\n\\gla elen síla\n\\glb star shines\n```\n\nAfter";
    const view = mountView(doc, 0);

    const viewWidget = view.dom.querySelector<HTMLElement>(".langscape-gloss-view");
    expect(viewWidget).not.toBeNull();
    expect(viewWidget?.querySelectorAll(".ling-gloss-element")).toHaveLength(2);
    expect(view.dom.querySelector(".langscape-gloss-editor")).toBeNull();

    // Clicking the rendered gloss selects it and shows per-line inputs
    viewWidget!.click();
    const editorWidget = view.dom.querySelector<HTMLElement>(".langscape-gloss-editor");
    expect(editorWidget).not.toBeNull();

    const inputs = editorWidget!.querySelectorAll<HTMLInputElement>(".langscape-gloss-row-input");
    expect(inputs).toHaveLength(2);
    expect(inputs[0].value).toBe("elen síla");
    expect(inputs[1].value).toBe("star shines");

    // Editing a line updates the underlying Markdown while keeping the same input DOM node
    const firstInput = inputs[0];
    firstInput.focus();
    firstInput.value = "elen síla lum";
    firstInput.dispatchEvent(new Event("input", { bubbles: true }));

    expect(view.state.doc.toString()).toContain("\\gla elen síla lum\n\\glb star shines");
    expect(view.dom.querySelector(".langscape-gloss-row-input")).toBe(firstInput);
    expect(document.activeElement).toBe(firstInput);
    expect(
      view.dom.querySelectorAll(".langscape-gloss-editor-preview .ling-gloss-element")
    ).toHaveLength(3);
  });

  it("supports adding line types via the bottom plus menu", () => {
    const doc = "```gloss\n\\gla elen\n\\glb star\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    const options = [...view.dom.querySelectorAll<HTMLButtonElement>(".langscape-gloss-add-option")];
    const commands = options.map((btn) => btn.dataset.command);
    expect(commands).toContain("glc");
    expect(commands).toContain("ft");
    expect(commands).toContain("ex");
    expect(commands).not.toContain("gla");
    expect(commands).not.toContain("glb");

    const ftBtn = options.find((btn) => btn.dataset.command === "ft")!;
    ftBtn.click();

    expect(view.state.doc.toString()).toBe("```gloss\n\\gla elen\n\\glb star\n\\ft \n```");
    const inputs = view.dom.querySelectorAll<HTMLInputElement>(".langscape-gloss-row-input");
    expect(inputs).toHaveLength(3);
  });

  it("supports reordering lines via the left drag handle and keyboard fallback", () => {
    const doc = "```gloss\n\\gla elen\n\\glb star\n\\glc N\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    const handles = view.dom.querySelectorAll<HTMLButtonElement>(".langscape-gloss-drag-handle");
    expect(handles).toHaveLength(3);

    // Move row 2 (\glc N) up by one slot -> becomes \glb N, previous \glb star becomes \glc star
    handles[2].dispatchEvent(
      new KeyboardEvent("keydown", { key: "ArrowUp", bubbles: true, cancelable: true })
    );

    expect(view.state.doc.toString()).toBe("```gloss\n\\gla elen\n\\glb N\n\\glc star\n```");

    // Pointer-drag row 0 (\gla elen) down past row 1's midpoint (but above row 2's midpoint)
    const rows = [...view.dom.querySelectorAll<HTMLElement>(".langscape-gloss-row")];
    rows.forEach((row, index) => {
      row.getBoundingClientRect = () =>
        ({
          top: index * 40,
          bottom: index * 40 + 30,
          height: 30,
          left: 0,
          right: 300,
          width: 300,
          x: 0,
          y: index * 40,
          toJSON: () => ({}),
        }) as DOMRect;
    });
    const currentHandles = view.dom.querySelectorAll<HTMLButtonElement>(".langscape-gloss-drag-handle");
    const makePointer = (type: string, clientY: number) => {
      const event = new MouseEvent(type, { bubbles: true, cancelable: true, button: 0, clientY });
      Object.defineProperty(event, "pointerId", { value: 1 });
      return event;
    };
    currentHandles[0].dispatchEvent(makePointer("pointerdown", 15));
    document.dispatchEvent(makePointer("pointermove", 60)); // past row 1 mid (55), above row 2 mid (95)
    document.dispatchEvent(makePointer("pointerup", 60));

    expect(view.state.doc.toString()).toBe("```gloss\n\\gla N\n\\glb elen\n\\glc star\n```");
  });

  it("supports inserting vault fonts directly into the focused gloss line textbox", () => {
    const doc = "```gloss\n\\gla elen\n\\glb star\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    const firstInput = view.dom.querySelector<HTMLInputElement>(".langscape-gloss-row-input")!;
    firstInput.focus();
    firstInput.setSelectionRange(0, 4);

    const active = getActiveGlossInput(document);
    expect(active).not.toBeNull();
    insertFontRecordIntoGlossInput(active!, gothicFont);

    expect(view.state.doc.toString()).toBe("```gloss\n\\gla {gothic: elen}\n\\glb star\n```");
    const fontSpan = view.dom.querySelector<HTMLElement>(
      ".langscape-gloss-editor-preview .langscape-font"
    );
    expect(fontSpan).not.toBeNull();
    expect(fontSpan?.textContent).toBe("elen");
  });

  it("yields to ling-gloss when ling-gloss is enabled", () => {
    const activeApp = {
      plugins: { enabledPlugins: new Set([LING_GLOSS_PLUGIN_ID]) },
    } as unknown as App;
    const doc = "```gloss\n\\gla elen\n\\glb star\n```";
    const view = mountView(doc, 0, activeApp);

    expect(view.dom.querySelector(".langscape-gloss-widget")).toBeNull();
  });
});
