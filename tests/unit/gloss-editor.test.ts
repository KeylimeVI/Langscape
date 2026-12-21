// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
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

  it("renders short English labels with code names on hover and omits the bottom insert-font button", () => {
    const doc = "```gloss\n\\gla elen\n\\glb star\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    expect(view.dom.querySelector(".langscape-gloss-font-btn")).toBeNull();

    const badges = [...view.dom.querySelectorAll<HTMLElement>(".langscape-gloss-row-badge")];
    expect(badges).toHaveLength(2);
    expect(badges[0].textContent).toBe("Gloss line 1");
    expect(badges[0].getAttribute("aria-label")).toBe("\\gla");
    expect(badges[1].textContent).toBe("Gloss line 2");
    expect(badges[1].getAttribute("aria-label")).toBe("\\glb");
  });

  it("supports adding line types via the floating body-portaled plus menu", () => {
    const doc = "```gloss\n\\gla elen\n\\glb star\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    // Closed by default (not attached to document.body)
    expect(document.body.querySelector(".langscape-gloss-add-menu")).toBeNull();

    // Hovering '+' opens the floating menu on document.body so CodeMirror cannot clip it
    const addBtn = view.dom.querySelector<HTMLButtonElement>(".langscape-gloss-add-btn")!;
    addBtn.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));

    const menu = document.body.querySelector<HTMLElement>(".langscape-gloss-add-menu");
    expect(menu).not.toBeNull();
    expect(menu?.parentElement).toBe(document.body);
    expect(menu?.classList.contains("is-open")).toBe(true);

    const options = [...menu!.querySelectorAll<HTMLButtonElement>(".langscape-gloss-add-option")];
    const commands = options.map((btn) => btn.dataset.command);
    expect(commands).toContain("glc");
    expect(commands).toContain("ft");
    expect(commands).toContain("ex");
    expect(commands).not.toContain("gla");
    expect(commands).not.toContain("glb");

    const glcBtn = options.find((btn) => btn.dataset.command === "glc")!;
    expect(glcBtn.textContent).toBe("Gloss line 3");
    expect(glcBtn.getAttribute("aria-label")).toBe("\\glc");

    const ftBtn = options.find((btn) => btn.dataset.command === "ft")!;
    expect(ftBtn.textContent).toBe("Translation");
    expect(ftBtn.getAttribute("aria-label")).toBe("\\ft");
    ftBtn.click();

    expect(view.state.doc.toString()).toBe("```gloss\n\\gla elen\n\\glb star\n\\ft \n```");
    expect(document.body.querySelector(".langscape-gloss-add-menu")).toBeNull();
    const inputs = view.dom.querySelectorAll<HTMLInputElement>(".langscape-gloss-row-input");
    expect(inputs).toHaveLength(3);
  });

  it("deletes empty glosses immediately and asks for confirmation when the gloss has text", async () => {
    const confirmSpy = vi.spyOn(window, "confirm");
    try {
      // Empty gloss (\gla and \glb have no text) deletes immediately without confirmation
      const emptyDoc = "Before\n\n```gloss\n\\gla \n\\glb \n```\n\nAfter";
      const emptyView = mountView(emptyDoc, emptyDoc.indexOf("\\gla "));
      const emptyDeleteBtn = emptyView.dom.querySelector<HTMLButtonElement>(
        ".langscape-gloss-delete-btn"
      )!;
      expect(emptyDeleteBtn).not.toBeNull();
      emptyDeleteBtn.click();
      await Promise.resolve();

      expect(confirmSpy).not.toHaveBeenCalled();
      expect(emptyView.state.doc.toString()).toBe("Before\n\nAfter");

      // Non-empty gloss asks for confirmation; cancelling keeps it, confirming deletes it
      const filledDoc = "Before\n\n```gloss\n\\gla elen\n\\glb star\n```\n\nAfter";
      const filledView = mountView(filledDoc, filledDoc.indexOf("\\gla "));
      const filledDeleteBtn = filledView.dom.querySelector<HTMLButtonElement>(
        ".langscape-gloss-delete-btn"
      )!;

      confirmSpy.mockReturnValueOnce(false);
      filledDeleteBtn.click();
      await Promise.resolve();
      expect(confirmSpy).toHaveBeenCalledTimes(1);
      expect(filledView.state.doc.toString()).toBe(filledDoc);

      confirmSpy.mockReturnValueOnce(true);
      filledDeleteBtn.click();
      await Promise.resolve();
      expect(confirmSpy).toHaveBeenCalledTimes(2);
      expect(filledView.state.doc.toString()).toBe("Before\n\nAfter");
    } finally {
      confirmSpy.mockRestore();
    }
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

  it("applies line-level fonts without showing {font: ...} in the textbox and aligns each word", () => {
    const doc = "```gloss\n\\gla hello world\n\\glb hi world\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    const firstInput = view.dom.querySelector<HTMLInputElement>(".langscape-gloss-row-input")!;
    firstInput.focus();

    const active = getActiveGlossInput(document);
    expect(active).not.toBeNull();
    insertFontRecordIntoGlossInput(active!, gothicFont);

    // Underlying Markdown stores the line-level font wrapper, but the textbox hides it
    expect(view.state.doc.toString()).toBe("```gloss\n\\gla {gothic: hello world}\n\\glb hi world\n```");
    expect(firstInput.value).toBe("hello world");

    // Each word in the fonted line aligns as its own column with the font applied
    const previewElements = [
      ...view.dom.querySelectorAll<HTMLElement>(".langscape-gloss-editor-preview .ling-gloss-element"),
    ];
    expect(previewElements).toHaveLength(2);
    expect(previewElements[0].querySelector(".ling-gloss-level-a .langscape-font")?.textContent).toBe(
      "hello"
    );
    expect(previewElements[0].querySelector(".ling-gloss-level-b")?.textContent).toBe("hi");
    expect(previewElements[1].querySelector(".ling-gloss-level-a .langscape-font")?.textContent).toBe(
      "world"
    );
    expect(previewElements[1].querySelector(".ling-gloss-level-b")?.textContent).toBe("world");

    // Typing in the textbox keeps the line-level font without exposing the wrapper
    firstInput.value = "hello brave world";
    firstInput.dispatchEvent(new Event("input", { bubbles: true }));
    expect(view.state.doc.toString()).toBe(
      "```gloss\n\\gla {gothic: hello brave world}\n\\glb hi world\n```"
    );
    expect(firstInput.value).toBe("hello brave world");

    // Clicking the font pill removes the font from the line
    const fontPill = view.dom.querySelector<HTMLButtonElement>(".langscape-gloss-font-pill")!;
    expect(fontPill.hidden).toBe(false);
    expect(fontPill.dataset.font).toBe("gothic");
    fontPill.click();
    expect(view.state.doc.toString()).toBe("```gloss\n\\gla hello brave world\n\\glb hi world\n```");
    expect(firstInput.value).toBe("hello brave world");
    expect(fontPill.hidden).toBe(true);
    expect(view.dom.querySelector(".langscape-gloss-editor-preview .langscape-font")).toBeNull();
  });

  it("hides existing {font: ...} wrappers on load and ignores raw inline font workarounds", () => {
    const doc = "```gloss\n\\gla {gothic: hello world}\n\\glb hi {gothic: world}\n```";
    const view = mountView(doc, "```gloss\n\\gla ".length);

    const inputs = view.dom.querySelectorAll<HTMLInputElement>(".langscape-gloss-row-input");
    expect(inputs[0].value).toBe("hello world");
    // Mixed/inline workaround is not unwrapped and not rendered as a font
    expect(inputs[1].value).toBe("hi {gothic: world}");
    expect(
      view.dom.querySelectorAll(".langscape-gloss-editor-preview .ling-gloss-level-a .langscape-font")
    ).toHaveLength(2);
    expect(
      view.dom.querySelector(".langscape-gloss-editor-preview .ling-gloss-level-b .langscape-font")
    ).toBeNull();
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
