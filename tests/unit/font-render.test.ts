// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import { EditorState } from "@codemirror/state";
import { EditorView, keymap } from "@codemirror/view";
import {
  applyFrontmatterFont,
  createFontLivePreviewExtension,
  createFontPostProcessor,
  createNoteFontExtension,
  decorateFontSpans,
} from "../../src/fonts/render";
import type { FontRecord } from "../../src/fonts/css";

const record: FontRecord = {
  id: "gothic",
  family: "Noto Sans Gothic",
  displayName: "Noto Sans Gothic",
  nickname: "gothic",
  className: "langscape-font-gothic",
  source: "vault",
  path: "Fonts/gothic.ttf",
};

const rtlRecord: FontRecord = {
  id: "rtlscript",
  family: "RTL Script",
  displayName: "RTL Script",
  nickname: "rtlscript",
  direction: "rtl",
  className: "langscape-font-rtlscript",
  source: "vault",
  path: "Fonts/rtl.ttf",
};

const rtlNativeRecord: FontRecord = {
  id: "rtlnative",
  family: "Arabic Script",
  displayName: "Arabic Script",
  nickname: "arabic",
  direction: "rtl-native",
  className: "langscape-font-rtlnative",
  source: "vault",
  path: "Fonts/arabic.ttf",
};

const verticalRecord: FontRecord = {
  id: "vertscript",
  family: "Vertical Script",
  displayName: "Vertical Script",
  nickname: "vert",
  direction: "vertical-rl",
  className: "langscape-font-vertscript",
  source: "vault",
  path: "Fonts/vert.ttf",
};

const noHeaderBoldRecord: FontRecord = {
  id: "plainhead",
  family: "Plain Header Script",
  displayName: "Plain Header Script",
  nickname: "plainhead",
  disableHeaderBold: true,
  className: "langscape-font-plainhead",
  source: "vault",
  path: "Fonts/plainhead.ttf",
};

const allRecords = [record, rtlRecord, rtlNativeRecord, verticalRecord, noHeaderBoldRecord];

const manager = {
  find(name: string): FontRecord | undefined {
    const normalized = name.toLowerCase().replace(/-/g, " ").trim();
    return allRecords.find(
      (item) =>
        item.displayName.toLowerCase() === normalized ||
        (item.nickname ?? "").toLowerCase() === normalized
    );
  },
  sampleFor: () => "sample",
} as any;

describe("font post-processing", () => {
  it("rewrites inline legacy spans in reading view", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Say {font:Noto Sans Gothic|𐌰𐍆𐌰} now.</p>";
    decorateFontSpans(root, manager);
    const span = root.querySelector("span.langscape-font");
    expect(span?.textContent).toBe("𐌰𐍆𐌰");
    expect(span?.className).toContain("langscape-font-gothic");
    expect(span?.getAttribute("data-langscape-font")).toBe("Noto Sans Gothic");
    expect(root.textContent).toBe("Say 𐌰𐍆𐌰 now.");
  });

  it("rewrites inline brace spans", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Say {gothic: 𐌰𐍆𐌰} now.</p>";
    decorateFontSpans(root, manager);
    const span = root.querySelector("span.langscape-font");
    expect(span?.textContent).toBe("𐌰𐍆𐌰");
    expect(root.textContent).toBe("Say 𐌰𐍆𐌰 now.");
  });

  it("rewrites inline triple-quote spans", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Say '''Noto-Sans-Gothic 𐌰𐍆𐌰''' now.</p>";
    decorateFontSpans(root, manager);
    const span = root.querySelector("span.langscape-font");
    expect(span?.textContent).toBe("𐌰𐍆𐌰");
    expect(root.textContent).toBe("Say 𐌰𐍆𐌰 now.");
  });

  it("leaves unknown fonts and code blocks alone", () => {
    const root = document.createElement("div");
    root.innerHTML =
      "<p>{font:Missing|x}</p><p>'''missing x'''</p><code>'''Noto-Sans-Gothic code'''</code><p>{font:Noto Sans Gothic|y}</p>";
    decorateFontSpans(root, manager);
    expect(root.querySelectorAll("span.langscape-font")).toHaveLength(1);
    expect(root.querySelector("p")?.textContent).toBe("{font:Missing|x}");
    expect(root.querySelectorAll("p")[1]?.textContent).toBe("'''missing x'''");
    expect(root.querySelector("code")?.textContent).toContain("'''Noto-Sans-Gothic");
  });

  it("handles escaped markers", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>\\{font:Noto Sans Gothic|literal}</p>";
    decorateFontSpans(root, manager);
    expect(root.textContent).toBe("{font:Noto Sans Gothic|literal}");
    expect(root.querySelector("span.langscape-font")).toBeNull();
  });

  it("decorates font spans inside table cells", () => {
    const root = document.createElement("div");
    root.innerHTML =
      "<table><tbody><tr><td>Say {gothic: 𐌰𐍆𐌰}</td></tr></tbody></table>";
    decorateFontSpans(root, manager);
    const span = root.querySelector("td span.langscape-font");
    expect(span?.textContent).toBe("𐌰𐍆𐌰");
    expect(root.querySelector("td")?.textContent).toBe("Say 𐌰𐍆𐌰");
  });

  it("applies note-level frontmatter fonts", () => {
    const root = document.createElement("div");
    applyFrontmatterFont(root, { "langscape-font": "Noto Sans Gothic" }, manager);
    expect(root.className).toContain("langscape-font-gothic");
    expect(root.className).toContain("langscape-note-font");
    expect(root.getAttribute("data-langscape-dir")).toBeNull();

    const rtlRoot = document.createElement("div");
    applyFrontmatterFont(rtlRoot, { "langscape-font": "rtlscript" }, manager);
    expect(rtlRoot.getAttribute("data-langscape-dir")).toBe("rtl");

    const vertRoot = document.createElement("div");
    applyFrontmatterFont(vertRoot, { "langscape-font": "vert" }, manager);
    expect(vertRoot.getAttribute("data-langscape-dir")).toBe("vertical-rl");
  });

  it("decorates multi-line <br> and literal-newline font blocks in reading view", () => {
    const brRoot = document.createElement("div");
    brRoot.innerHTML = "<p>{gothic: line one<br>line two}</p>";
    decorateFontSpans(brRoot, manager);
    const brSpan = brRoot.querySelector("span.langscape-font");
    expect(brSpan).toBeTruthy();
    expect(brSpan?.classList.contains("langscape-font-block")).toBe(true);
    expect(brSpan?.classList.contains("langscape-font-multiline")).toBe(false);
    expect(brSpan?.querySelector("br")).toBeTruthy();
    expect(brSpan?.innerHTML).toBe("line one<br>line two");

    const nlRoot = document.createElement("div");
    nlRoot.innerHTML = "<p>{rtlscript: first\nsecond}</p>";
    decorateFontSpans(nlRoot, manager);
    const nlSpan = nlRoot.querySelector("span.langscape-font");
    expect(nlSpan?.textContent).toBe("first\nsecond");
    expect(nlSpan?.getAttribute("data-langscape-dir")).toBe("rtl");
    expect(nlSpan?.classList.contains("langscape-font-block")).toBe(true);
    expect(nlSpan?.classList.contains("langscape-font-multiline")).toBe(true);
  });

  it("decorates multi-paragraph font blocks inside one container and across reading-view sections", () => {
    const sameContainer = document.createElement("div");
    sameContainer.innerHTML = "<p>{vert: Para one.</p><p>Para two.}</p>";
    decorateFontSpans(sameContainer, manager);
    const block = sameContainer.querySelector("div.langscape-font.langscape-font-block");
    expect(block).toBeTruthy();
    expect(block?.getAttribute("data-langscape-dir")).toBe("vertical-rl");
    expect([...block!.querySelectorAll("p")].map((p) => p.textContent)).toEqual([
      "Para one.",
      "Para two.",
    ]);

    // Cross-section post-processing when Obsidian splits paragraphs at blank lines.
    const fullDoc = "{rtlscript: Paragraph one.\n\nParagraph two.\n\nParagraph three.}";
    const postProcess = createFontPostProcessor(manager);
    const sections = [
      { html: "<p>{rtlscript: Paragraph one.</p>", lineStart: 0, lineEnd: 0 },
      { html: "<p>Paragraph two.</p>", lineStart: 2, lineEnd: 2 },
      { html: "<p>Paragraph three.}</p>", lineStart: 4, lineEnd: 4 },
    ];
    const rendered = sections.map((sec) => {
      const el = document.createElement("div");
      el.innerHTML = sec.html;
      postProcess(el, {
        frontmatter: undefined,
        getSectionInfo: () => ({
          text: fullDoc,
          lineStart: sec.lineStart,
          lineEnd: sec.lineEnd,
        }),
      } as any);
      return el;
    });

    expect(rendered[0].querySelector(".langscape-font-block")?.getAttribute("data-langscape-dir")).toBe("rtl");
    expect(rendered[0].textContent).toBe("Paragraph one.");
    expect(rendered[1].querySelector(".langscape-font-block")?.getAttribute("data-langscape-dir")).toBe("rtl");
    expect(rendered[1].textContent).toBe("Paragraph two.");
    expect(rendered[2].querySelector(".langscape-font-block")?.getAttribute("data-langscape-dir")).toBe("rtl");
    expect(rendered[2].textContent).toBe("Paragraph three.");
  });

  it("keeps inline RTL spans inline while upgrading standalone RTL paragraphs to blocks", () => {
    const root = document.createElement("div");
    root.innerHTML = "<p>Word {rtlscript: abc} here.</p><p>{rtlscript: solo}</p>";
    decorateFontSpans(root, manager);
    const spans = root.querySelectorAll("span.langscape-font");
    expect(spans).toHaveLength(2);
    expect(spans[0].getAttribute("data-langscape-dir")).toBe("rtl");
    expect(spans[0].classList.contains("langscape-font-block")).toBe(false);
    expect(spans[1].getAttribute("data-langscape-dir")).toBe("rtl");
    expect(spans[1].classList.contains("langscape-font-block")).toBe(true);
  });
});

function createFontEditor(doc: string, cursor = 0): EditorView {
  const state = EditorState.create({
    doc,
    selection: { anchor: cursor },
    extensions: [createFontLivePreviewExtension(manager)],
  });
  return new EditorView({ state });
}

function runBoundKey(view: EditorView, keyName: string): boolean {
  for (const bindings of view.state.facet(keymap)) {
    for (const binding of bindings) {
      if (binding.key === keyName && binding.run?.(view)) return true;
    }
  }
  return false;
}

describe("font Live Preview editing", () => {
  it("hides {fontname: } and renders the custom font when the cursor is outside", () => {
    const view = createFontEditor("Say {gothic: 𐌰𐍆𐌰} now.", 0);
    try {
      const line = view.dom.querySelector(".cm-line");
      expect(line?.textContent).toBe("Say 𐌰𐍆𐌰 now.");
      expect(line?.querySelector(".langscape-font.langscape-font-gothic")?.textContent).toBe("𐌰𐍆𐌰");
      expect(line?.querySelector(".langscape-font-editing")).toBeNull();
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
    } finally {
      view.destroy();
    }
  });

  it("edits as plaintext without showing {fontname: } and shows a live font preview while editing", () => {
    const doc = "Say {gothic: 𐌰𐍆𐌰} now.";
    const contentStart = doc.indexOf("𐌰𐍆𐌰");
    const view = createFontEditor(doc, contentStart + 2);
    try {
      const line = view.dom.querySelector(".cm-line");
      // Delimiters stay hidden while editing.
      expect(line?.textContent).toBe("Say 𐌰𐍆𐌰 now.");
      // Edited text is plaintext (no .langscape-font on the editable span).
      expect(line?.querySelector(".langscape-font")).toBeNull();
      const editingSpan = line?.querySelector(".langscape-font-editing");
      expect(editingSpan?.textContent).toBe("𐌰𐍆𐌰");

      // Live preview tooltip renders the custom font version.
      const tooltip = view.dom.querySelector(".langscape-font-live-preview");
      expect(tooltip).toBeTruthy();
      expect(tooltip?.querySelector(".langscape-font-live-preview-label")?.textContent).toBe(
        "Noto Sans Gothic"
      );
      const previewText = tooltip?.querySelector(
        ".langscape-font-live-preview-text.langscape-font.langscape-font-gothic"
      );
      expect(previewText?.textContent).toBe("𐌰𐍆𐌰");

      // Typing updates the live preview immediately.
      view.dispatch({
        changes: { from: contentStart + "𐌰𐍆𐌰".length, insert: " 𐌴" },
        selection: { anchor: contentStart + "𐌰𐍆𐌰 𐌴".length },
      });
      expect(view.dom.querySelector(".langscape-font-editing")?.textContent).toBe("𐌰𐍆𐌰 𐌴");
      expect(view.dom.querySelector(".langscape-font-live-preview-text")?.textContent).toBe(
        "𐌰𐍆𐌰 𐌴"
      );

      // Leaving editing restores pure font rendering and removes the live preview.
      view.dispatch({ selection: { anchor: 0 } });
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      expect(view.dom.querySelector(".cm-line .langscape-font-editing")).toBeNull();
      expect(
        view.dom.querySelector(".cm-line .langscape-font.langscape-font-gothic")?.textContent
      ).toBe("𐌰𐍆𐌰 𐌴");
    } finally {
      view.destroy();
    }
  });

  it("supports editing freshly inserted empty font spans and updates preview as text is typed", () => {
    const doc = "Word: {gothic: }";
    const contentPos = doc.indexOf("}");
    const view = createFontEditor(doc, contentPos);
    try {
      expect(view.dom.querySelector(".cm-line")?.textContent).toBe("Word: ");
      const preview = view.dom.querySelector(".langscape-font-live-preview-text");
      expect(preview?.classList.contains("is-empty")).toBe(true);
      expect(preview?.classList.contains("langscape-font")).toBe(false);

      // Type inside the empty span.
      view.dispatch({
        changes: { from: contentPos, insert: "hello" },
        selection: { anchor: contentPos + 5 },
      });
      expect(view.state.doc.toString()).toBe("Word: {gothic: hello}");
      expect(view.dom.querySelector(".cm-line")?.textContent).toBe("Word: hello");
      expect(view.dom.querySelector(".langscape-font-editing")?.textContent).toBe("hello");
      const livePreview = view.dom.querySelector(".langscape-font-live-preview-text");
      expect(livePreview?.textContent).toBe("hello");
      expect(livePreview?.classList.contains("langscape-font")).toBe(true);

      // Press Escape to leave editing.
      expect(runBoundKey(view, "Escape")).toBe(true);
      expect(view.state.selection.main.head).toBe(view.state.doc.length);
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      expect(view.dom.querySelector(".cm-line .langscape-font")?.textContent).toBe("hello");
    } finally {
      view.destroy();
    }
  });

  it("renders a subtle clickable placeholder instead of raw syntax for unfocused empty spans", () => {
    const view = createFontEditor("Word: {gothic: }", 0);
    try {
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      const placeholder = view.dom.querySelector(".langscape-font-empty-placeholder");
      expect(placeholder?.textContent).toBe("Noto Sans Gothic");
      expect(view.dom.querySelector(".cm-line")?.textContent).not.toContain("{gothic:");
    } finally {
      view.destroy();
    }
  });

  it("handles Backspace and Enter cleanly at font span boundaries", () => {
    // Backspace inside an empty span deletes the entire span.
    const emptyView = createFontEditor("A {gothic: } B", "A {gothic: ".length);
    try {
      expect(runBoundKey(emptyView, "Backspace")).toBe(true);
      expect(emptyView.state.doc.toString()).toBe("A  B");
    } finally {
      emptyView.destroy();
    }

    // Backspace at contentStart of a non-empty span unwraps to plain text.
    const unwrapView = createFontEditor("A {gothic: hi} B", "A {gothic: ".length);
    try {
      expect(runBoundKey(unwrapView, "Backspace")).toBe(true);
      expect(unwrapView.state.doc.toString()).toBe("A hi B");
    } finally {
      unwrapView.destroy();
    }

    // Backspace right after the closing brace deletes the last surrogate-pair character cleanly.
    const gothicDoc = "A {gothic: 𐌰𐍆𐌰} B";
    const afterSpan = gothicDoc.indexOf("}") + 1;
    const gothicView = createFontEditor(gothicDoc, afterSpan);
    try {
      expect(runBoundKey(gothicView, "Backspace")).toBe(true);
      expect(gothicView.state.doc.toString()).toBe("A {gothic: 𐌰𐍆} B");
    } finally {
      gothicView.destroy();
    }

    // Enter at contentEnd inserts a newline after the closing brace without breaking markup.
    const enterDoc = "{gothic: hi}";
    const enterView = createFontEditor(enterDoc, enterDoc.indexOf("}"));
    try {
      expect(runBoundKey(enterView, "Enter")).toBe(true);
      expect(enterView.state.doc.toString()).toBe("{gothic: hi}\n");
    } finally {
      enterView.destroy();
    }
  });

  it("provides the same plaintext editing, live preview, placeholder, and Escape behavior inside table cells", async () => {
    const scroller = document.createElement("div");
    const widget = document.createElement("div");
    widget.className = "cm-table-widget";
    const cell = document.createElement("div");
    cell.className = "table-cell-wrapper";
    widget.appendChild(cell);
    scroller.appendChild(widget);
    document.body.appendChild(scroller);

    const doc = "{gothic: }";
    const contentPos = doc.indexOf("}");
    const state = EditorState.create({
      doc,
      selection: { anchor: contentPos },
      extensions: [createFontLivePreviewExtension(manager)],
    });
    const view = new EditorView({ state, parent: cell });
    try {
      // Before focus, the connected table cell editor keeps the preview hidden.
      const initialTooltip = view.dom.querySelector<HTMLElement>(".langscape-font-live-preview");
      expect(initialTooltip?.classList.contains("langscape-font-live-preview-hidden")).toBe(true);

      // Focusing the editor reveals the tooltip without synchronously dispatching
      // a scroll event during CodeMirror's update (which throws in Obsidian 1.16.2+).
      let syncFocusScrollEvents = 0;
      const onFocusScroll = () => {
        syncFocusScrollEvents++;
      };
      view.scrollDOM.addEventListener("scroll", onFocusScroll);

      // Focus the table cell editor and wait for CodeMirror's focusChangeEffect (10ms).
      view.focus();
      await new Promise((resolve) => setTimeout(resolve, 25));
      view.scrollDOM.removeEventListener("scroll", onFocusScroll);
      expect(syncFocusScrollEvents).toBe(0);

      // Freshly inserted empty span inside a table cell opens the visible live preview tooltip.
      const tooltip = view.dom.querySelector<HTMLElement>(".langscape-font-live-preview");
      expect(tooltip).toBeTruthy();
      expect(tooltip?.classList.contains("langscape-font-live-preview-hidden")).toBe(false);
      expect(tooltip?.querySelector(".langscape-font-live-preview-label")?.textContent).toBe(
        "Noto Sans Gothic"
      );
      expect(
        tooltip?.querySelector(".langscape-font-live-preview-text")?.classList.contains("is-empty")
      ).toBe(true);

      // Clicking the tooltip must not propagate to table cell handlers.
      let tableSawPointerDown = false;
      widget.addEventListener("pointerdown", () => {
        tableSawPointerDown = true;
      });
      const pointerEvent = new Event("pointerdown", { bubbles: true, cancelable: true });
      tooltip!.dispatchEvent(pointerEvent);
      expect(pointerEvent.defaultPrevented).toBe(true);
      expect(tableSawPointerDown).toBe(false);

      // Scrolling a scrollable ancestor triggers tooltip repositioning on the cell scroller.
      let cellScrollEvents = 0;
      view.scrollDOM.addEventListener("scroll", () => {
        cellScrollEvents++;
      });
      scroller.dispatchEvent(new Event("scroll"));
      expect(cellScrollEvents).toBeGreaterThan(0);

      // Typing inside the table cell renders plaintext inline and custom font in the preview pill.
      view.dispatch({
        changes: { from: contentPos, insert: "𐌰𐍆𐌰" },
        selection: { anchor: contentPos + "𐌰𐍆𐌰".length },
      });
      const line = view.dom.querySelector(".cm-line");
      expect(line?.textContent).toBe("𐌰𐍆𐌰");
      expect(line?.querySelector(".langscape-font")).toBeNull();
      expect(line?.querySelector(".langscape-font-editing")?.textContent).toBe("𐌰𐍆𐌰");
      const preview = view.dom.querySelector(
        ".langscape-font-live-preview-text.langscape-font.langscape-font-gothic"
      );
      expect(preview?.textContent).toBe("𐌰𐍆𐌰");

      // Enter stays bypassed inside table cells so Obsidian handles cell commit/navigation.
      expect(runBoundKey(view, "Enter")).toBe(false);
      expect(runBoundKey(view, "Shift-Enter")).toBe(false);
      expect(view.state.doc.toString()).toBe("{gothic: 𐌰𐍆𐌰}");

      // First Escape exits font editing to span.end, closes the preview, and renders custom font.
      expect(runBoundKey(view, "Escape")).toBe(true);
      expect(view.state.selection.main.head).toBe(view.state.doc.length);
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      expect(view.dom.querySelector(".cm-line .langscape-font-editing")).toBeNull();
      expect(
        view.dom.querySelector(".cm-line .langscape-font.langscape-font-gothic")?.textContent
      ).toBe("𐌰𐍆𐌰");

      // Second Escape (outside any active font span) falls through to Obsidian's table handler.
      expect(runBoundKey(view, "Escape")).toBe(false);

      // Unfocused empty span in a table cell shows the clickable placeholder chip.
      view.dispatch({
        changes: { from: 0, to: view.state.doc.length, insert: "Word: {gothic: }" },
        selection: { anchor: 0 },
      });
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      expect(view.dom.querySelector(".langscape-font-empty-placeholder")?.textContent).toBe(
        "Noto Sans Gothic"
      );
    } finally {
      view.destroy();
      scroller.remove();
    }
  });

  it("inserts a newline inside a font block on Shift-Enter while Enter still exits", () => {
    const doc = "{gothic: line one}";
    const contentEnd = doc.indexOf("}");
    const view = createFontEditor(doc, contentEnd);
    try {
      expect(runBoundKey(view, "Shift-Enter")).toBe(true);
      expect(view.state.doc.toString()).toBe("{gothic: line one\n}");
      expect(view.state.selection.main.head).toBe(contentEnd + 1);

      // Typing on the second line stays in plaintext editing and updates the live preview.
      view.dispatch({
        changes: { from: contentEnd + 1, insert: "line two" },
        selection: { anchor: contentEnd + 1 + "line two".length },
      });
      expect(view.state.doc.toString()).toBe("{gothic: line one\nline two}");
      expect(view.dom.querySelector(".langscape-font-live-preview-text")?.textContent).toBe(
        "line one\nline two"
      );

      // Enter at contentEnd exits the multi-line font block onto the following line.
      expect(runBoundKey(view, "Enter")).toBe(true);
      expect(view.state.doc.toString()).toBe("{gothic: line one\nline two}\n");
      expect(view.dom.querySelector(".langscape-font-live-preview")).toBeNull();
      const renderedMarks = [...view.dom.querySelectorAll(".cm-line .langscape-font")];
      expect(renderedMarks.map((el) => el.textContent)).toEqual(["line one", "line two"]);
    } finally {
      view.destroy();
    }

    // Pressing Enter in the middle of a single-line or multi-line font block exits to the line
    // after the block without splitting it into two font blocks.
    const midDoc = "{gothic: line one\nline two}";
    const midView = createFontEditor(midDoc, midDoc.indexOf("one") + 1);
    try {
      expect(runBoundKey(midView, "Enter")).toBe(true);
      expect(midView.state.doc.toString()).toBe("{gothic: line one\nline two}\n");
      expect(midView.state.selection.main.head).toBe(midDoc.length + 1);
      expect(midView.dom.querySelector(".langscape-font-live-preview")).toBeNull();
    } finally {
      midView.destroy();
    }

    const startDoc = "{gothic: hello world}";
    const startView = createFontEditor(startDoc, startDoc.indexOf("hello"));
    try {
      expect(runBoundKey(startView, "Enter")).toBe(true);
      expect(startView.state.doc.toString()).toBe("{gothic: hello world}\n");
      expect(startView.state.selection.main.head).toBe(startDoc.length + 1);
    } finally {
      startView.destroy();
    }
  });

  it("keeps RTL spans left-positioned and renders multi-line RTL and vertical blocks as compact clickable widgets", () => {
    const rtlDoc = "{rtlscript: line one\nline two}\n";
    const rtlView = createFontEditor(rtlDoc, rtlDoc.length);
    try {
      // Multi-line mirrored RTL stays compact on the left via a clickable block widget instead of
      // flipping the full-width .cm-line to the far right edge of the page.
      expect(rtlView.dom.querySelector(".cm-line.langscape-font-line-rtl-mirror")).toBeNull();
      const rtlWidget = rtlView.dom.querySelector(
        '.langscape-font-block-widget[data-langscape-dir="rtl"]'
      ) as HTMLElement;
      expect(rtlWidget).toBeTruthy();
      expect(rtlWidget.classList.contains("langscape-font-block")).toBe(true);
      expect(rtlWidget.innerHTML).toContain("line one<br>line two");

      // Clicking the RTL block enters plaintext editing with the mirrored live preview tooltip.
      rtlWidget.click();
      const preview = rtlView.dom.querySelector(".langscape-font-live-preview-text");
      expect(preview?.getAttribute("data-langscape-dir")).toBe("rtl");
      expect(preview?.textContent).toBe("line one\nline two");
    } finally {
      rtlView.destroy();
    }

    // Single-line native RTL stays inline in the normal line flow without pushing to the right edge.
    const nativeDoc = "{arabic: سلام}\n";
    const nativeView = createFontEditor(nativeDoc, nativeDoc.length);
    try {
      expect(
        nativeView.dom.querySelector('.cm-line .langscape-font[data-langscape-dir="rtl-native"]')
      ).toBeTruthy();
      expect(nativeView.dom.querySelector(".cm-line.langscape-font-line-rtl-native")).toBeNull();
    } finally {
      nativeView.destroy();
    }

    const vertDoc = "{vert: col one\ncol two}\n";
    const vertView = createFontEditor(vertDoc, vertDoc.length);
    try {
      const widget = vertView.dom.querySelector(
        '.langscape-font-vertical-widget[data-langscape-dir="vertical-rl"]'
      ) as HTMLElement;
      expect(widget).toBeTruthy();
      expect(widget.classList.contains("langscape-font-block")).toBe(true);
      expect(widget.innerHTML).toContain("col one<br>col two");

      // Clicking the vertical widget enters plaintext editing with the vertical live preview.
      widget.click();
      expect(vertView.dom.querySelector(".langscape-font-vertical-widget")).toBeNull();
      const preview = vertView.dom.querySelector(".langscape-font-live-preview-text");
      expect(preview?.getAttribute("data-langscape-dir")).toBe("vertical-rl");
      expect(preview?.textContent).toBe("col one\ncol two");

      // Escape exits back to the vertical block widget.
      expect(runBoundKey(vertView, "Escape")).toBe(true);
      expect(
        vertView.dom.querySelector('.langscape-font-vertical-widget[data-langscape-dir="vertical-rl"]')
      ).toBeTruthy();
    } finally {
      vertView.destroy();
    }
  });

  it("applies RTL direction in note-wide frontmatter extension without flipping YAML frontmatter", () => {
    const doc = "---\nlangscape-font: rtlscript\n---\nhello world";
    const state = EditorState.create({
      doc,
      extensions: [createNoteFontExtension(manager)],
    });
    const view = new EditorView({ state });
    try {
      const lines = [...view.dom.querySelectorAll(".cm-line")];
      expect(lines[0].getAttribute("data-langscape-dir")).toBeNull();
      expect(lines[1].getAttribute("data-langscape-dir")).toBeNull();
      expect(lines[2].getAttribute("data-langscape-dir")).toBeNull();
      expect(lines[3].getAttribute("data-langscape-dir")).toBe("rtl");
      expect(lines[3].classList.contains("langscape-font-line-rtl-mirror")).toBe(true);
      expect(lines[3].querySelector('.langscape-note-font[data-langscape-dir="rtl"]')?.textContent).toBe(
        "hello world"
      );
    } finally {
      view.destroy();
    }

    const nativeDoc = "---\nlangscape-font: arabic\n---\nسلام";
    const nativeView = new EditorView({
      state: EditorState.create({
        doc: nativeDoc,
        extensions: [createNoteFontExtension(manager)],
      }),
    });
    try {
      const lines = [...nativeView.dom.querySelectorAll(".cm-line")];
      expect(lines[3].getAttribute("data-langscape-dir")).toBe("rtl-native");
      expect(lines[3].classList.contains("langscape-font-line-rtl-native")).toBe(true);
    } finally {
      nativeView.destroy();
    }
  });

  it("marks inline spans and note-wide fonts when disableHeaderBold is enabled", () => {
    const readingRoot = document.createElement("div");
    readingRoot.innerHTML = "<h1>{plainhead: title}</h1><p>{gothic: body}</p>";
    decorateFontSpans(readingRoot, manager);
    expect(
      readingRoot.querySelector('h1 .langscape-font[data-langscape-no-header-bold="true"]')?.textContent
    ).toBe("title");
    expect(readingRoot.querySelector("p .langscape-font")?.getAttribute("data-langscape-no-header-bold")).toBeNull();

    const fmRoot = document.createElement("div");
    fmRoot.innerHTML = "<h1>Heading</h1>";
    applyFrontmatterFont(fmRoot, { "langscape-font": "plainhead" }, manager);
    expect(fmRoot.getAttribute("data-langscape-no-header-bold")).toBe("true");

    const lpView = new EditorView({
      state: EditorState.create({
        doc: "# {plainhead: heading}",
        extensions: [createFontLivePreviewExtension(manager)],
      }),
    });
    try {
      expect(
        lpView.dom.querySelector('.langscape-font[data-langscape-no-header-bold="true"]')?.textContent
      ).toBe("heading");
    } finally {
      lpView.destroy();
    }

    const noteView = new EditorView({
      state: EditorState.create({
        doc: "---\nlangscape-font: plainhead\n---\n# Heading",
        extensions: [createNoteFontExtension(manager)],
      }),
    });
    try {
      expect(
        noteView.dom.querySelector('.langscape-note-font[data-langscape-no-header-bold="true"]')
      ).toBeTruthy();
    } finally {
      noteView.destroy();
    }
  });
});
