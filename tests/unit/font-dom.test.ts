// @vitest-environment jsdom
import { afterEach, describe, expect, it } from "vitest";
import { fontMarkupForSelection } from "../../src/fonts/clipboard";
import { FontDomDecorator } from "../../src/fonts/dom";
import type { FontRecord } from "../../src/fonts/css";

const gothic: FontRecord = {
  id: "gothic",
  family: "Noto Sans Gothic",
  displayName: "Noto Sans Gothic",
  nickname: "gothic",
  className: "langscape-font-gothic",
  source: "vault",
  path: "Fonts/gothic.ttf",
};

const rl: FontRecord = {
  id: "rl",
  family: "RL Script",
  displayName: "RL Script",
  nickname: "rl",
  className: "langscape-font-rl",
  source: "vault",
  path: "Fonts/rl.ttf",
};

const manager = {
  find: (name: string) => {
    const key = name.trim().toLowerCase();
    if (key === "gothic" || key === "noto sans gothic") return gothic;
    if (key === "rl" || key === "rl script") return rl;
    return undefined;
  },
} as any;

const activeDecorators: FontDomDecorator[] = [];

function decorator(): FontDomDecorator {
  const d = new FontDomDecorator(
    { workspace: { containerEl: document.body } } as any,
    manager
  );
  activeDecorators.push(d);
  return d;
}

function setCaret(el: HTMLElement, offset: number): void {
  const range = document.createRange();
  const node = el.firstChild;
  if (node && node.nodeType === Node.TEXT_NODE) {
    const clamped = Math.max(0, Math.min(offset, node.nodeValue?.length ?? 0));
    range.setStart(node, clamped);
    range.setEnd(node, clamped);
  } else {
    range.selectNodeContents(el);
    range.collapse(offset === 0);
  }
  const sel = document.getSelection()!;
  sel.removeAllRanges();
  sel.addRange(range);
}

/** Mimic Obsidian's NH text-property widget commit/revert behavior on Enter, Escape, and blur. */
function attachObsidianTextWidget(editor: HTMLElement, initialValue: string) {
  let saved = initialValue;
  const commits: string[] = [];
  let saving = false;
  const commit = (value: string) => {
    saving = true;
    saved = value;
    commits.push(value);
    editor.textContent = value;
    saving = false;
  };
  editor.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.defaultPrevented) {
      event.preventDefault();
      commit(editor.textContent ?? "");
      editor.blur();
    } else if (event.key === "Escape") {
      event.preventDefault();
      saving = true;
      editor.textContent = saved;
      saving = false;
      editor.blur();
    }
  });
  editor.addEventListener("blur", (event) => {
    if (event.defaultPrevented || saving) return;
    commit((editor.textContent ?? "").trimEnd());
  });
  return {
    get saved() {
      return saved;
    },
    commits,
    commit,
  };
}

afterEach(() => {
  while (activeDecorators.length > 0) {
    activeDecorators.pop()?.stop();
  }
  document.body.innerHTML = "";
});

describe("FontDomDecorator", () => {
  it("decorates font spans in Bases table/card values", () => {
    document.body.innerHTML =
      '<div class="bases-view"><span class="bases-table-cell">Say {gothic: 𐌰𐍆𐌰}</span></div>';
    decorator().scan();
    expect(document.querySelector(".bases-view .langscape-font")?.textContent).toBe("𐌰𐍆𐌰");
    expect(document.querySelector(".bases-view")?.textContent).toBe("Say 𐌰𐍆𐌰");
  });

  it("restores markup and shows live preview for mixed-text Bases cells when focused", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div contenteditable="true" tabindex="0">Say {gothic: 𐌰𐍆𐌰}</div></div>';
    const d = decorator();
    d.scan();
    const editor = document.querySelector<HTMLElement>(".bases-view [contenteditable]")!;
    expect(editor.querySelector(".langscape-font")).toBeTruthy();
    expect(editor.textContent).toBe("Say 𐌰𐍆𐌰");

    editor.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    expect(editor.textContent).toBe("Say {gothic: 𐌰𐍆𐌰}");
    expect(editor.querySelector(".langscape-font")).toBeNull();

    // Focusing and placing the caret inside the inline span opens the live preview pill.
    editor.focus();
    setCaret(editor, "Say {gothic: 𐌰".length);
    document.dispatchEvent(new Event("selectionchange"));
    const preview = document.querySelector<HTMLElement>(
      ".langscape-font-live-preview-floating .langscape-font-live-preview-text.langscape-font"
    );
    expect(preview?.textContent).toBe("𐌰𐍆𐌰");

    // Moving the caret outside the span hides the preview pill.
    setCaret(editor, 1);
    document.dispatchEvent(new Event("selectionchange"));
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();

    editor.blur();
    editor.textContent = "Say {gothic: new}";
    d.scan();
    expect(editor.querySelector(".langscape-font")?.textContent).toBe("new");
    expect(editor.dataset.langscapeSource).toBe("Say {gothic: new}");
  });

  it("edits single-span Bases properties in plaintext with live preview and commits wrapped markup on blur and Enter", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" spellcheck="true" tabindex="0">{rl: yá xabu}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "{rl: yá xabu}");
    const d = decorator();
    d.scan();

    // Idle state renders custom font without braces.
    expect(editor.querySelector(".langscape-font.langscape-font-rl")?.textContent).toBe("yá xabu");

    // Clicking and focusing opens plaintext editing + floating live preview pill.
    editor.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    expect(editor.textContent).toBe("yá xabu");
    expect(editor.classList.contains("langscape-font-editing")).toBe(true);
    expect(editor.getAttribute("spellcheck")).toBe("false");
    expect(editor.dataset.langscapeFont).toBe("RL Script");
    // Preview does not appear until actual focus (avoids flashing on drag selection).
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();

    editor.focus();
    const pill = document.querySelector<HTMLElement>(".langscape-font-live-preview-floating");
    expect(pill).toBeTruthy();
    expect(pill?.querySelector(".langscape-font-live-preview-label")?.textContent).toBe(
      "RL Script"
    );
    expect(
      pill?.querySelector(".langscape-font-live-preview-text.langscape-font.langscape-font-rl")
        ?.textContent
    ).toBe("yá xabu");

    // Clicking the preview pill must not blur or propagate.
    const md = new MouseEvent("mousedown", { bubbles: true, cancelable: true });
    pill!.dispatchEvent(md);
    expect(md.defaultPrevented).toBe(true);

    // Typing updates the live preview immediately while keeping plaintext in the cell.
    editor.textContent = "yá xabu fáḍḷ";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    expect(
      pill?.querySelector(".langscape-font-live-preview-text")?.textContent
    ).toBe("yá xabu fáḍḷ");

    // Pressing Enter reconstructs `{rl: ...}` before Obsidian's NH commits and blurs.
    editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true }));
    expect(widget.saved).toBe("{rl: yá xabu fáḍḷ}");
    expect(editor.classList.contains("langscape-font-editing")).toBe(false);
    expect(editor.getAttribute("spellcheck")).toBe("true");
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();

    // After scan, the updated value renders in custom font again.
    d.scan();
    expect(editor.querySelector(".langscape-font.langscape-font-rl")?.textContent).toBe(
      "yá xabu fáḍḷ"
    );

    // Re-focusing via keyboard (no pointerdown) and editing then blurring also saves wrapped markup.
    editor.focus();
    expect(editor.textContent).toBe("yá xabu fáḍḷ");
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeTruthy();
    editor.textContent = "muslimún";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    editor.blur();
    expect(widget.saved).toBe("{rl: muslimún}");
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();
  });

  it("shows empty preview placeholder when cleared and saves empty string instead of dangling braces", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: abc}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "{rl: abc}");
    const d = decorator();
    d.scan();

    editor.focus();
    editor.textContent = "";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    const previewText = document.querySelector<HTMLElement>(
      ".langscape-font-live-preview-floating .langscape-font-live-preview-text"
    );
    expect(previewText?.classList.contains("is-empty")).toBe(true);

    editor.blur();
    expect(widget.saved).toBe("");
  });

  it("unwraps the font span when pressing Backspace at offset 0", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: abc}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "{rl: abc}");
    const d = decorator();
    d.scan();

    editor.focus();
    setCaret(editor, 0);
    const ev = new KeyboardEvent("keydown", { key: "Backspace", bubbles: true, cancelable: true });
    editor.dispatchEvent(ev);
    expect(ev.defaultPrevented).toBe(true);
    expect(editor.classList.contains("langscape-font-editing")).toBe(false);
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();
    expect(editor.textContent).toBe("abc");

    editor.blur();
    expect(widget.saved).toBe("abc");
  });

  it("does not double-wrap on Escape revert or Obsidian property suggestion selection", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: orig}</div></div>' +
      '<div class="suggestion-container mod-property-value"><div class="suggestion-item">hello</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const suggestionItem = document.querySelector<HTMLElement>(".suggestion-item")!;
    const widget = attachObsidianTextWidget(editor, "{rl: orig}");
    const d = decorator();
    d.scan();

    // Escape cancels editing cleanly and leaves original value unwrapped only once.
    editor.focus();
    editor.textContent = "edited";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    editor.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(widget.saved).toBe("{rl: orig}");
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();

    // Clicking a plain property suggestion cancels the font session and commits the chosen suggestion.
    d.scan();
    editor.focus();
    suggestionItem.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, button: 0 }));
    widget.commit("hello");
    editor.blur();
    expect(widget.saved).toBe("hello");
  });

  it("preserves wrapped markup on Shift+Enter commit and does not leave a stuck preview on unfocused drag", async () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: one}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "{rl: one}");
    const d = decorator();
    d.scan();

    // Simulate pointerdown + pointerup without focus (e.g. Bases multi-cell drag selection).
    editor.dispatchEvent(new MouseEvent("pointerdown", { bubbles: true, button: 0 }));
    expect(document.querySelector(".langscape-font-live-preview-floating")).toBeNull();
    document.dispatchEvent(new MouseEvent("pointerup", { bubbles: true }));
    await new Promise((resolve) => setTimeout(resolve, 10));
    expect(editor.textContent).toBe("{rl: one}");
    expect(editor.classList.contains("langscape-font-editing")).toBe(false);

    // Simulate Obsidian's n5 Shift+Enter path: commits inputEl text, then blurs inputEl.
    d.scan();
    editor.focus();
    editor.textContent = "two";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    widget.commit("two");
    editor.blur();
    expect(widget.saved).toBe("{rl: two}");
  });

  it("shows live preview when typing font markup from scratch in an empty Bases cell", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0"></div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const d = decorator();
    d.scan();

    editor.focus();
    editor.textContent = "{gothic: 𐌰𐍆𐌰}";
    setCaret(editor, "{gothic: 𐌰𐍆𐌰".length);
    editor.dispatchEvent(new Event("input", { bubbles: true }));

    const preview = document.querySelector<HTMLElement>(
      ".langscape-font-live-preview-floating .langscape-font-live-preview-text.langscape-font.langscape-font-gothic"
    );
    expect(preview?.textContent).toBe("𐌰𐍆𐌰");
  });

  it("positions floating preview above the Bases cell when room exists and flips below near top edge", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: abc}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const d = decorator();
    d.scan();

    editor.getBoundingClientRect = () =>
      ({ top: 200, bottom: 230, left: 100, right: 300, width: 200, height: 30, x: 100, y: 200, toJSON() {} }) as DOMRect;
    editor.focus();
    const pill = document.querySelector<HTMLElement>(".langscape-font-live-preview-floating")!;
    pill.getBoundingClientRect = () =>
      ({ top: 0, bottom: 40, left: 0, right: 120, width: 120, height: 40, x: 0, y: 0, toJSON() {} }) as DOMRect;
    window.dispatchEvent(new Event("resize"));
    // Placed above cell: 200 - 40 - 6 = 154px.
    expect(pill.style.top).toBe("154px");

    // Near top edge, flips below cell: 32 + 6 = 38px.
    editor.getBoundingClientRect = () =>
      ({ top: 10, bottom: 32, left: 100, right: 300, width: 200, height: 22, x: 100, y: 10, toJSON() {} }) as DOMRect;
    window.dispatchEvent(new Event("resize"));
    expect(pill.style.top).toBe("38px");
  });

  it("supports inserting or switching fonts in a Bases cell via insertFontIntoBasesEditor", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0"></div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "");
    const d = decorator();
    d.scan();

    editor.focus();
    expect(d.getActiveBasesEditor()).toBe(editor);

    d.insertFontIntoBasesEditor(editor, rl);
    expect(editor.classList.contains("langscape-font-editing")).toBe(true);
    expect(
      document.querySelector(".langscape-font-live-preview-floating .langscape-font-live-preview-label")
        ?.textContent
    ).toBe("RL Script");

    editor.textContent = "salām";
    editor.dispatchEvent(new Event("input", { bubbles: true }));
    expect(
      document.querySelector(".langscape-font-live-preview-floating .langscape-font-live-preview-text")
        ?.textContent
    ).toBe("salām");

    // Switching to another font preserves the typed content and updates the wrapper + preview.
    d.insertFontIntoBasesEditor(editor, gothic);
    expect(
      document.querySelector(".langscape-font-live-preview-floating .langscape-font-live-preview-label")
        ?.textContent
    ).toBe("Noto Sans Gothic");
    editor.blur();
    expect(widget.saved).toBe("{gothic: salām}");
  });

  it("preserves font markup on copy and unwraps matching font markup on paste in plaintext mode", () => {
    document.body.innerHTML =
      '<div class="bases-view"><div class="metadata-input-longtext" contenteditable="true" tabindex="0">{rl: yá xabu}</div></div>';
    const editor = document.querySelector<HTMLElement>(".metadata-input-longtext")!;
    const widget = attachObsidianTextWidget(editor, "{rl: yá xabu}");
    const d = decorator();
    d.scan();

    editor.focus();
    const range = document.createRange();
    range.setStart(editor.firstChild!, 3);
    range.setEnd(editor.firstChild!, 7);
    const sel = document.getSelection()!;
    sel.removeAllRanges();
    sel.addRange(range);
    expect(fontMarkupForSelection(sel, manager)).toBe("{rl: xabu}");

    // Pasting `{rl: fáḍḷ}` into a `{rl: ...}` plaintext cell unwraps the inner text cleanly.
    const pasteEvent = new Event("paste", { bubbles: true, cancelable: true }) as ClipboardEvent;
    Object.defineProperty(pasteEvent, "clipboardData", {
      value: { getData: (type: string) => (type === "text/plain" ? "{rl: fáḍḷ}" : "") },
    });
    editor.dispatchEvent(pasteEvent);
    expect(pasteEvent.defaultPrevented).toBe(true);
    expect(editor.textContent).toBe("yá fáḍḷ");
    expect(
      document.querySelector(".langscape-font-live-preview-floating .langscape-font-live-preview-text")
        ?.textContent
    ).toBe("yá fáḍḷ");

    editor.blur();
    expect(widget.saved).toBe("{rl: yá fáḍḷ}");
  });
});
