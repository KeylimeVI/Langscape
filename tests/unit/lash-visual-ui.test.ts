// @vitest-environment jsdom
import type { WorkspaceLeaf } from "obsidian";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerDesktopFeatures } from "../../src/desktop";
import { LashView, NEW_LASH_TEMPLATE } from "../../src/lash/view";
import { previewLash, type LashPreview } from "../../src/lash/vault";
import type { LexurgyService } from "../../src/lexurgy/service";
import type LangscapePlugin from "../../src/main";
import { DEFAULT_SETTINGS } from "../../src/settings";
import { TFile, TFolder } from "../mocks/obsidian";

vi.mock("../../src/lash/vault", () => ({ previewLash: vi.fn() }));
const run = vi.mocked(previewLash);
const openViews: LashView[] = [];

if (typeof Range !== "undefined" && !Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () =>
    ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} } as unknown as DOMRectList);
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
}

beforeEach(() => {
  run.mockReset();
});

afterEach(async () => {
  for (const view of openViews.splice(0)) await view.onClose();
  document.body.innerHTML = "";
});

async function openVisual(initialSource = "", initialMode: "code" | "visual" = "code") {
  const root = new TFolder("");
  const protoDir = new TFolder("Protowords");
  const wordsDir = new TFolder("Words");
  protoDir.parent = root;
  wordsDir.parent = root;
  const love = new TFile("Protowords/love.md");
  love.parent = protoDir;
  protoDir.children = [love];
  const lsc = new TFile("modern.lsc");
  lsc.parent = root;
  const helper = new TFile("helper.lash");
  helper.parent = root;
  const self = new TFile("Example.lash");
  self.parent = root;
  root.children = [protoDir, wordsDir, lsc, helper, self];

  const vault = {
    getRoot: () => root,
    on: vi.fn(() => "ref"),
    offref: vi.fn(),
    read: vi.fn().mockResolvedValue(initialSource),
  };
  const metadataCache = {
    getFileCache: (file: TFile) =>
      file.path === "Protowords/love.md"
        ? { frontmatter: { proto: "ama", gloss: "love" } }
        : undefined,
  };
  const app = { vault, metadataCache };
  const lexurgy = { apply: vi.fn().mockResolvedValue({ words: ["eme"] }) };
  const plugin = {
    settings: { ...DEFAULT_SETTINGS, lashEditorMode: initialMode },
    saveSettings: vi.fn().mockResolvedValue(undefined),
  };
  const view = new LashView(
    {} as WorkspaceLeaf,
    lexurgy as unknown as LexurgyService,
    plugin as unknown as LangscapePlugin
  );
  Object.assign(view, { app, file: self });
  view.setViewData(initialSource, true);
  await view.onOpen();
  openViews.push(view);
  return {
    view,
    plugin,
    app,
    root: view.contentEl,
    modeVisualBtn: view.contentEl.querySelector<HTMLButtonElement>('[data-mode="visual"]')!,
    modeCodeBtn: view.contentEl.querySelector<HTMLButtonElement>('[data-mode="code"]')!,
    editorHost: view.contentEl.querySelector<HTMLElement>(".langscape-lash-editor")!,
    visualHost: view.contentEl.querySelector<HTMLElement>(".langscape-lash-visual")!,
    previewBtn: view.contentEl.querySelector<HTMLButtonElement>(".langscape-lash-preview")!,
    syntaxBadge: view.contentEl.querySelector<HTMLElement>(".langscape-validation-status")!,
    status: view.contentEl.querySelector<HTMLElement>(".langscape-lash-status")!,
  };
}

async function pickPopoverOption(trigger: HTMLButtonElement, matchText: string): Promise<void> {
  trigger.click();
  await vi.waitFor(() => {
    const items = [...document.body.querySelectorAll<HTMLButtonElement>(".langscape-path-item")];
    expect(items.length).toBeGreaterThan(0);
  });
  const items = [...document.body.querySelectorAll<HTMLButtonElement>(".langscape-path-item")];
  const target = items.find((item) => item.textContent?.includes(matchText));
  if (!target) {
    throw new Error(
      `Option "${matchText}" not found in popover: ${items.map((i) => i.textContent).join(", ")}`
    );
  }
  target.click();
}

describe("Lash visual automation builder UI", () => {
  it("toggles cleanly between Code and Visual modes and persists user preference", async () => {
    const ui = await openVisual(NEW_LASH_TEMPLATE, "code");
    expect(ui.view.getMode()).toBe("code");
    expect(ui.editorHost.hidden).toBe(false);
    expect(ui.visualHost.hidden).toBe(true);

    ui.modeVisualBtn.click();
    expect(ui.view.getMode()).toBe("visual");
    expect(ui.editorHost.hidden).toBe(true);
    expect(ui.visualHost.hidden).toBe(false);
    expect(ui.plugin.settings.lashEditorMode).toBe("visual");
    expect(ui.plugin.saveSettings).toHaveBeenCalled();
    // Starter template `"Lash is ready." > print` opens unselected with code hidden in a collapsed dropdown
    const codeDropdown = ui.visualHost.querySelector<HTMLDetailsElement>(".langscape-v-code-dropdown")!;
    expect(codeDropdown).not.toBeNull();
    expect(codeDropdown.open).toBe(false);
    expect(codeDropdown.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      '"Lash is ready." > print'
    );
    // Unselected block hides add/remove editing controls for readability
    expect(ui.visualHost.querySelector(".langscape-v-pipeline")?.classList.contains("is-selected")).toBe(false);
    expect(ui.visualHost.querySelector(".langscape-v-chip-remove")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-source]")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-dest]")).toBeNull();

    ui.modeCodeBtn.click();
    expect(ui.view.getMode()).toBe("code");
    expect(ui.editorHost.hidden).toBe(false);
    expect(ui.visualHost.hidden).toBe(true);
    expect(ui.plugin.settings.lashEditorMode).toBe("code");
  });

  it("progressively reveals type-appropriate next steps and compiles to Lash for Preview", async () => {
    const ui = await openVisual("", "visual");
    // Step 0: Blank pipeline shows starter source choices (no next-step bar yet)
    expect(ui.visualHost.querySelector(".langscape-v-source-picker")).not.toBeNull();
    expect(ui.visualHost.querySelector(".langscape-v-next-picker")).toBeNull();

    // 1. User selects "Folder of notes" -> shows Choose folder pill and Note-compatible next steps!
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    expect(ui.syntaxBadge.textContent).toBe("Incomplete");
    const folderPill = ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-folder")!;
    await pickPopoverOption(folderPill, "Protowords");
    expect(ui.syntaxBadge.textContent).toBe("Valid");
    expect(ui.visualHost.querySelector(".langscape-v-next-picker")).not.toBeNull();
    expect(ui.visualHost.querySelector('[data-next-action="update-properties"]')).not.toBeNull();
    expect(ui.visualHost.querySelector('[data-next-action="select-property"]')).not.toBeNull();
    expect(ui.visualHost.querySelector('[data-next-action="dest-in-place"]')).not.toBeNull();
    // Lexurgy (.lsc) is Text-only and must NOT appear while flowing a Note
    expect(ui.visualHost.querySelector('[data-next-action="lsc"]')).toBeNull();

    // 2. User selects "Select property" -> now incomplete until property chosen, and flow becomes Text!
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="select-property"]')!.click();
    expect(ui.syntaxBadge.textContent).toBe("Incomplete");
    expect(ui.previewBtn.disabled).toBe(true);
    // Next-step bar now offers Lexurgy (.lsc) and Dictionary lexer (Text operations), NOT Update properties!
    expect(ui.visualHost.querySelector('[data-next-action="lsc"]')).not.toBeNull();
    expect(ui.visualHost.querySelector('[data-next-action="lexer"]')).not.toBeNull();
    expect(ui.visualHost.querySelector('[data-next-action="update-properties"]')).toBeNull();

    // 3. Pick property "proto" from the vault-aware popover
    const propPill = ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-prop")!;
    await pickPopoverOption(propPill, "proto");
    expect(ui.syntaxBadge.textContent).toBe("Valid");
    expect(ui.previewBtn.disabled).toBe(false);

    // 4. Add Lexurgy (.lsc) step — auto-picks single .lsc file `modern.lsc`!
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="lsc"]')!.click();
    expect(ui.visualHost.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      "Protowords/*.md:proto > modern.lsc"
    );

    // 5. Choose "Update in place" -> terminal step closes next-step bar and compiles to ><<!
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="dest-in-place"]')!.click();
    expect(ui.visualHost.querySelector(".langscape-v-next-picker")).toBeNull();
    expect(ui.view.getViewData()).toBe("Protowords/*.md:proto ><< modern.lsc\n");
    expect(ui.visualHost.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      "Protowords/*.md:proto ><< modern.lsc"
    );

    // 6. Click Preview -> runs the exact Lash backend!
    const plan: LashPreview = {
      writes: [{ path: "Protowords/love.md", before: "old", after: "new" }],
      output: [],
      canUndo: false,
      appliedWrites: [],
      commit: vi.fn(),
      undo: vi.fn(),
    };
    run.mockResolvedValueOnce(plan);
    ui.previewBtn.click();
    await vi.waitFor(() => expect(run).toHaveBeenCalledTimes(1));
    expect(run).toHaveBeenCalledWith(
      ui.app,
      "Protowords/*.md:proto ><< modern.lsc\n",
      [],
      expect.any(Function),
      "Example.lash"
    );
  });

  it("builds a recursive left-to-right C-block (Protowords -> Edit each note { proto -> modern.lsc -> new } -> Save in place)", async () => {
    const ui = await openVisual("", "visual");
    // Blank state shows 4 blue input choices (Folder, Note, Property, Argument), 1 purple standalone Script (.lash) action, and 3 templates
    const inputKinds = [...ui.visualHost.querySelectorAll<HTMLElement>("[data-source-kind]")].map(
      (el) => el.dataset.sourceKind
    );
    expect(inputKinds).toEqual(["folder-notes", "file", "property", "arg"]);
    expect(ui.visualHost.querySelector('[data-start-action="lash"]')).not.toBeNull();
    expect(ui.visualHost.querySelectorAll(".langscape-v-template-card")).toHaveLength(3);

    // 1. Outer input: Folder -> Protowords
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-folder")!,
      "Protowords"
    );

    // 2. Outer action: Edit each note (opens Scratch-style C-block with recursive inner flow!)
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="update-properties"]')!.click();
    expect(ui.visualHost.querySelector(".langscape-c-block")).not.toBeNull();
    expect(ui.visualHost.querySelector(".langscape-c-mouth")).not.toBeNull();

    // 3. Inner flow (left-to-right!): Property -> proto -> Sound changes (modern.lsc) -> Save to property -> new
    ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-source="base-property"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-c-mouth .langscape-v-pill-prop")!,
      "proto"
    );
    ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-next="lsc"]')!.click();
    // Adding a stage unlocks Same property alongside Save to property
    expect(ui.visualHost.querySelector('[data-inner-next="dest-same"]')).not.toBeNull();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-next="dest-property"]')!.click();

    // Pick/create custom destination property "new"
    const targetPill = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-c-mouth .langscape-f-chip-dest .langscape-v-pill-prop"
    )!;
    targetPill.click();
    const search = await vi.waitFor(() => {
      const input = document.body.querySelector<HTMLInputElement>(".langscape-path-search");
      expect(input).not.toBeNull();
      return input!;
    });
    search.value = "new";
    search.dispatchEvent(new Event("input"));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await vi.waitFor(() =>
      expect(
        ui.visualHost.querySelector(".langscape-c-mouth .langscape-f-chip-dest")?.textContent
      ).toContain("new")
    );

    // 4. Outer destination: Save in place
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="dest-in-place"]')!.click();

    // Verify left-to-right visual order in the DOM: Input (proto) -> Action (modern.lsc) -> Dest (new)
    const innerChips = [...ui.visualHost.querySelectorAll(".langscape-c-inner-row .langscape-f-chip")].map(
      (c) => c.textContent?.trim()
    );
    expect(innerChips).toEqual(["proto", "modern.lsc", "new"]);

    // Verify compiled Lash is left-to-right and jargon-free in the visual body
    expect(ui.view.getViewData()).toBe(
      "Protowords/*.md ><< {\n  :proto > modern.lsc >> :new\n}\n"
    );
    const bodyText = ui.visualHost.querySelector(".langscape-v-pipeline-body")!.textContent!;
    expect(bodyText).not.toContain("*.md");
    expect(bodyText).not.toContain("From property");

    // 5. Add a second sequential step -> shows `then` divider, step labels, and separate Show code dropdown per block!
    ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-add-pipeline-btn")!.click();
    expect(ui.visualHost.querySelector(".langscape-v-seq-divider")).not.toBeNull();
    expect(ui.visualHost.querySelectorAll(".langscape-v-pipeline-badge")).toHaveLength(2);
    // Pick a standalone purple Script (.lash) action for block 2 (auto-picks single helper.lash!)
    ui.visualHost.querySelector<HTMLButtonElement>('[data-start-action="lash"]')!.click();
    const cards = [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    expect(cards).toHaveLength(2);
    // Block 2 renders helper.lash as a purple action chip with NO inline + argument button
    expect(cards[1].querySelector(".langscape-f-chip-action")?.textContent).toContain("helper.lash");
    expect(cards[1].querySelector(".langscape-f-chip-input")).toBeNull();
    expect(cards[1].querySelector(".langscape-f-add-arg-btn")).toBeNull();
    // Each block has its own separate collapsed Show code dropdown with only that block's code
    const dropdown0 = cards[0].querySelector<HTMLDetailsElement>(".langscape-v-code-dropdown")!;
    const dropdown1 = cards[1].querySelector<HTMLDetailsElement>(".langscape-v-code-dropdown")!;
    expect(dropdown0).not.toBeNull();
    expect(dropdown1).not.toBeNull();
    expect(dropdown0.open).toBe(false);
    expect(dropdown1.open).toBe(false);
    expect(dropdown0.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      "Protowords/*.md ><< {\n  :proto > modern.lsc >> :new\n}"
    );
    expect(dropdown1.querySelector(".langscape-v-code-preview")?.textContent).toBe("helper.lash");
  });

  it("offers an Actions + button after saves are added, supports Argument inputs, and keeps Add input free of Text/Script", async () => {
    const ui = await openVisual("Protowords/*.md:proto > modern.lsc > print >> Protowords/*.md:modern\n", "visual");
    // Select the block
    ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!.click();

    // Verify Add input (`+`) only shows Folder, Note, Property, Argument (no Text or Script)
    ui.visualHost.querySelector<HTMLButtonElement>("[data-add-source]")!.click();
    const addInputKinds = [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-f-add-panel [data-source-kind]")].map(
      (el) => el.dataset.sourceKind
    );
    expect(addInputKinds).toEqual(["folder-notes", "file", "property", "arg"]);
    // Add an Argument ($1) input
    ui.visualHost.querySelector<HTMLButtonElement>('.langscape-f-add-panel [data-source-kind="arg"]')!.click();
    expect(ui.view.getViewData()).toContain("Protowords/*.md:proto, $1 > modern.lsc");

    // Verify Actions `+` button (`[data-add-step]`) lets user append another function (e.g. Dictionary or .lash) without deleting saves
    const addStepBtn = ui.visualHost.querySelector<HTMLButtonElement>("[data-add-step]")!;
    expect(addStepBtn).not.toBeNull();
    addStepBtn.click();
    ui.visualHost.querySelector<HTMLButtonElement>('.langscape-f-add-panel [data-next-action="lash"]')!.click();
    const lashPill = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-f-chip-action .langscape-v-pill-stage.is-empty"
    );
    if (lashPill) {
      await pickPopoverOption(lashPill, "helper.lash");
    }
    expect(ui.view.getViewData()).toBe(
      "Protowords/*.md:proto, $1 > modern.lsc > helper.lash > print >> Protowords/*.md:modern\n"
    );
    // .lash action chip has no inline + argument button
    expect(ui.visualHost.querySelector(".langscape-f-add-arg-btn")).toBeNull();
  });

  it("requires selecting a block before editing and hides all add/remove controls while unselected", async () => {
    const script = `Protowords/*.md ><< {\n  :proto > modern.lsc >> :modern\n}\n`;
    const ui = await openVisual(script, "visual");

    // Existing script loads unselected: clean read-only overview with zero add/remove controls
    const card = ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!;
    expect(card.classList.contains("is-selected")).toBe(false);
    expect(ui.visualHost.querySelector(".langscape-v-inline-add-btn")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-source]")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-dest]")).toBeNull();
    expect(ui.visualHost.querySelector(".langscape-v-chip-remove")).toBeNull();
    expect(ui.visualHost.querySelector(".langscape-v-pipeline-controls")).toBeNull();

    // Clicking the block selects it and reveals editing controls + add buttons
    card.click();
    const selectedCard = ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!;
    expect(selectedCard.classList.contains("is-selected")).toBe(true);
    expect(ui.visualHost.querySelector(".langscape-v-inline-add-btn")).not.toBeNull();
    expect(ui.visualHost.querySelector("[data-add-source]")).not.toBeNull();
    expect(ui.visualHost.querySelector("[data-add-dest]")).not.toBeNull();
    expect(ui.visualHost.querySelector(".langscape-v-chip-remove")).not.toBeNull();

    // Clicking outside on the scroll canvas background deselects and hides add buttons again
    ui.visualHost.querySelector<HTMLElement>(".langscape-lash-visual-scroll")!.click();
    expect(ui.visualHost.querySelector(".langscape-v-pipeline")!.classList.contains("is-selected")).toBe(false);
    expect(ui.visualHost.querySelector(".langscape-v-inline-add-btn")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-source]")).toBeNull();
    expect(ui.visualHost.querySelector("[data-add-dest]")).toBeNull();
  });

  it("supports multiple load inputs, Print save option, and multiple save options in Visual mode", async () => {
    const ui = await openVisual("", "visual");
    // 1. Add first input: Folder -> Protowords
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-folder")!,
      "Protowords"
    );

    // 2. Add a second load input via `+` button next to the blue input chip: Folder -> Words
    ui.visualHost.querySelector<HTMLButtonElement>("[data-add-source]")!.click();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    const inputFolderPills = [
      ...ui.visualHost.querySelectorAll<HTMLButtonElement>(".langscape-f-sources-cluster .langscape-v-pill-folder"),
    ];
    expect(inputFolderPills).toHaveLength(2);
    await pickPopoverOption(inputFolderPills[1], "Words");
    expect(ui.view.getViewData()).toBe("Protowords/*.md, Words/*.md\n");

    // 3. Pick Save option: Print
    expect(ui.visualHost.querySelector('[data-next-action="dest-print"]')).not.toBeNull();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="dest-print"]')!.click();
    expect(ui.view.getViewData()).toBe("Protowords/*.md, Words/*.md > print\n");

    // 4. Add a second Save option via `+` button: Save to folder -> Words
    ui.visualHost.querySelector<HTMLButtonElement>("[data-add-dest]")!.click();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="dest-folder"]')!.click();
    const destFolderPill = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-f-dests-cluster .langscape-v-pill-folder"
    )!;
    await pickPopoverOption(destFolderPill, "Words");
    expect(ui.view.getViewData()).toBe("Protowords/*.md, Words/*.md > print >> Words/*.md\n");
  });

  it("supports Ctrl+Z undo and Ctrl+Y / Ctrl+Shift+Z redo in Visual mode without hijacking Arguments textarea", async () => {
    const ui = await openVisual("", "visual");
    document.body.appendChild(ui.root);

    // Edit 1: Choose Folder -> Protowords
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-folder")!,
      "Protowords"
    );
    expect(ui.view.getViewData()).toBe("Protowords/*.md\n");

    // Edit 2: Add Print save option
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="dest-print"]')!.click();
    expect(ui.view.getViewData()).toBe("Protowords/*.md > print\n");

    // Press Ctrl+Z (even with document.body focused!) -> undoes Print save option
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe("Protowords/*.md\n");

    // Press Ctrl+Shift+Z -> redoes Print save option
    document.dispatchEvent(
      new KeyboardEvent("keydown", { key: "z", ctrlKey: true, shiftKey: true, bubbles: true, cancelable: true })
    );
    expect(ui.view.getViewData()).toBe("Protowords/*.md > print\n");

    // Press Ctrl+Z again, then Ctrl+Y -> also redoes
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe("Protowords/*.md\n");
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "y", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe("Protowords/*.md > print\n");

    // Ctrl+Z inside the Arguments textarea must NOT undo the visual script
    const argsEl = ui.root.querySelector<HTMLTextAreaElement>(".langscape-lash-args")!;
    argsEl.focus();
    argsEl.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe("Protowords/*.md > print\n");

    // Undoing all the way back to the blank pipeline resets source cleanly and hides idle status
    (document.activeElement as HTMLElement | null)?.blur?.();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe("");
    expect(ui.status.hidden).toBe(true);
  });

  it("preserves existing named $file bindings behind the scenes when round-tripping Code -> Visual -> Code", async () => {
    const namedScript = `Protowords/$file.md + {\n  $file:modern << ($file:proto > modern.lsc)\n} >> Words/$file.md\n`;
    const ui = await openVisual(namedScript, "visual");
    // Renders inside a C-block left-to-right: proto -> modern.lsc -> modern
    const innerChips = [...ui.visualHost.querySelectorAll(".langscape-c-inner-row .langscape-f-chip")].map(
      (c) => c.textContent?.trim()
    );
    expect(innerChips).toEqual(["proto", "modern.lsc", "modern"]);
    // Select the block before editing
    ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!.click();
    // Changing the destination folder preserves $file in the compiled Lash
    const folderPills = [...ui.visualHost.querySelectorAll<HTMLButtonElement>(".langscape-v-pill-folder")];
    await pickPopoverOption(folderPills[1], "Protowords");
    expect(ui.view.getViewData()).toContain("Protowords/$file.md");
    expect(ui.view.getViewData()).toContain(">> Protowords/$file.md");
  });

  it("shows a recovery card instead of losing broken code when switching to Visual mode", async () => {
    const ui = await openVisual("Protowords/a.md > { :broken << }", "code");
    ui.modeVisualBtn.click();
    expect(ui.visualHost.querySelector(".langscape-v-error-card")).not.toBeNull();
    expect(ui.visualHost.textContent).toContain("Fix syntax error");
    // Clicking recovery button returns to Code with source intact
    ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-error-card button")!.click();
    expect(ui.view.getMode()).toBe("code");
    expect(ui.view.getViewData()).toBe("Protowords/a.md > { :broken << }");
  });

  it("registers the toggle-lash-visual-mode command in desktop features", () => {
    const activeView = { toggleMode: vi.fn() };
    const workspace = {
      getActiveFile: () => null,
      getActiveViewOfType: vi.fn((cls) => (cls === LashView ? activeView : null)),
      getLeaf: () => ({ openFile: vi.fn() }),
      on: vi.fn(),
    };
    const plugin = {
      app: { vault: { getAbstractFileByPath: vi.fn(), create: vi.fn() }, workspace },
      registerView: vi.fn(),
      registerExtensions: vi.fn(),
      addCommand: vi.fn(),
      registerEvent: vi.fn(),
      register: vi.fn(),
    };
    registerDesktopFeatures(plugin as unknown as LangscapePlugin);
    plugin.register.mock.calls[0][0]();
    const toggleCmd = plugin.addCommand.mock.calls
      .map(([cmd]) => cmd)
      .find((cmd) => cmd.id === "toggle-lash-visual-mode");
    expect(toggleCmd).toBeDefined();
    expect(toggleCmd.checkCallback(true)).toBe(true);
    expect(activeView.toggleMode).not.toHaveBeenCalled();
    expect(toggleCmd.checkCallback(false)).toBe(true);
    expect(activeView.toggleMode).toHaveBeenCalledTimes(1);
  });

  it("shows separate input and output folders for Dictionary lexer and auto-syncs output when input changes", async () => {
    const ui = await openVisual("", "visual");
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="arg"]')!.click();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="lexer"]')!.click();

    const getFolderPills = () => ({
      input: ui.visualHost.querySelector<HTMLButtonElement>('[data-lexer-folder="input"]')!,
      output: ui.visualHost.querySelector<HTMLButtonElement>('[data-lexer-folder="output"]')!,
    });

    const initial = getFolderPills();
    expect(initial.input).not.toBeNull();
    expect(initial.output).not.toBeNull();

    // Selecting an input folder automatically selects the same folder for output
    await pickPopoverOption(initial.input, "Protowords");
    expect(ui.view.getViewData()).toBe("$1 > lexer(Protowords:gloss, Protowords:word)\n");

    // Changing output folder updates ONLY the output folder
    await pickPopoverOption(getFolderPills().output, "Words");
    expect(ui.view.getViewData()).toBe("$1 > lexer(Protowords:gloss, Words:word)\n");

    // Re-selecting input folder re-syncs output folder to match for convenience
    await pickPopoverOption(getFolderPills().input, "Words");
    expect(ui.view.getViewData()).toBe("$1 > lexer(Words:gloss, Words:word)\n");
  });

  it("supports right-click multi-select, copy with cursor ghost, visual drop indicator, placement, and Ctrl+Z undo", async () => {
    const script = `$1 > modern.lsc > helper.lash > print\n\n$2 > print\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);

    const cards = [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    expect(cards).toHaveLength(2);
    const stepChips = [...cards[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")];
    expect(stepChips).toHaveLength(2);

    // Right-click both purple action chips in Step 1 (even while Step 1 is unselected!)
    stepChips[0].dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    stepChips[1].dispatchEvent(new MouseEvent("contextmenu", { bubbles: true, cancelable: true }));
    expect(stepChips[0].classList.contains("is-element-selected")).toBe(true);
    expect(stepChips[1].classList.contains("is-element-selected")).toBe(true);

    // Floating selection bar appears with count and Copy button
    const selBar = ui.visualHost.querySelector<HTMLElement>(".langscape-v-selection-bar");
    expect(selBar?.textContent).toContain("2 selected");

    // Copy via the floating Copy button -> spawns mini ghost on document.body + drop slots in Step 2
    selBar!.querySelector<HTMLButtonElement>('[data-action="copy-selection"]')!.click();
    const ghost = document.body.querySelector<HTMLElement>(".langscape-v-ghost");
    expect(ghost).not.toBeNull();
    expect(ghost!.textContent).toContain("modern.lsc");
    expect(ghost!.textContent).toContain("helper.lash");

    // Moving mouse updates ghost transform and activates hovered drop slot
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 220, clientY: 160, bubbles: true }));
    expect(ghost!.style.transform).toContain("translate3d(");

    const card2 = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[1];
    const dropSlot = card2.querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    expect(dropSlot).not.toBeNull();
    dropSlot.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
    expect(dropSlot.classList.contains("is-active")).toBe(true);

    // Click the drop slot -> inserts both copied actions into Step 2 and clears ghost!
    dropSlot.click();
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();
    expect(ui.view.getViewData()).toBe(
      `$1 > modern.lsc > helper.lash > print\n\n$2 > modern.lsc > helper.lash > print\n`
    );

    // Ctrl+Z cleanly undoes the drop
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);
  });

  it("supports left-click marquee drag selection, Ctrl+C copy, Shift+click multi-stamp, and Escape/right-click cancel", async () => {
    const script = `$1 > modern.lsc > print\n\n$2 > print\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);
    const scroll = ui.visualHost.querySelector<HTMLElement>(".langscape-lash-visual-scroll")!;
    const cards = [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    const actionChip = cards[0].querySelector<HTMLElement>(".langscape-f-chip-action")!;

    // Give the action chip a real bounding rect so marquee intersection hits it
    vi.spyOn(actionChip, "getBoundingClientRect").mockReturnValue(new DOMRect(100, 100, 120, 32));

    // Left-click drag marquee over (90, 90) -> (230, 140)
    scroll.dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 90, clientY: 90, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 230, clientY: 140, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-marquee")).not.toBeNull();
    expect(actionChip.classList.contains("is-element-selected")).toBe(true);
    window.dispatchEvent(new MouseEvent("mouseup", { clientX: 230, clientY: 140, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-marquee")).toBeNull();

    // Press Ctrl+C -> enters ghost mode
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "c", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).not.toBeNull();

    // Shift+click on Step 2's drop slot stamps a copy AND keeps the ghost alive!
    const card2 = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[1];
    const slot = card2.querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    slot.dispatchEvent(new MouseEvent("click", { shiftKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(`$1 > modern.lsc > print\n\n$2 > modern.lsc > print\n`);
    expect(document.body.querySelector(".langscape-v-ghost")).not.toBeNull();

    // Escape cancels the active ghost
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();
  });
});
