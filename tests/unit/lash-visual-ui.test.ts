// @vitest-environment jsdom
import type { WorkspaceLeaf } from "obsidian";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerDesktopFeatures } from "../../src/desktop";
import { LashView, NEW_LASH_TEMPLATE } from "../../src/lash/view";
import { previewLash, type LashPreview } from "../../src/lash/vault";
import { clearSharedVisualClipboard } from "../../src/lash/visual-builder";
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
  clearSharedVisualClipboard();
  document.body.innerHTML = "";
});

async function openVisual(
  initialSource = "",
  initialMode: "code" | "visual" = "code",
  fonts: Array<{ displayName: string; nickname?: string }> = []
) {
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
  const contents = new Map<string, string>([
    ["modern.lsc", "First:\na => e\nSecond:\ne => i\n"],
  ]);
  const files = new Map<string, TFile>([
    ["Protowords/love.md", love],
    ["modern.lsc", lsc],
    ["helper.lash", helper],
    ["Example.lash", self],
  ]);

  const vault = {
    getRoot: () => root,
    getAbstractFileByPath: (path: string) => files.get(path) ?? null,
    on: vi.fn(() => "ref"),
    offref: vi.fn(),
    read: vi.fn().mockResolvedValue(initialSource),
    cachedRead: vi.fn(async (file: TFile) => contents.get(file.path) ?? initialSource),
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
    fontManager: { list: () => fonts },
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
    vault,
    contents,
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

  it("offers Apply font for text flows and picks an available font", async () => {
    const ui = await openVisual('"hello"', "visual", [
      { displayName: "Tengwar", nickname: "tengwar" },
      { displayName: "Elvish", nickname: "elvish" },
    ]);
    ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!.click();
    const fontBtn = ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="font"]');
    expect(fontBtn).not.toBeNull();
    expect(fontBtn!.textContent).toContain("Apply font");
    fontBtn!.click();

    const picker = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-f-chip-action .langscape-v-pill-font"
    )!;
    expect(picker).not.toBeNull();
    await pickPopoverOption(picker, "Tengwar");
    expect(ui.view.getViewData()).toBe('"hello" > font("tengwar")\n');
    expect(ui.visualHost.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      '"hello" > font("tengwar")'
    );
  });

  it("renders an existing font stage as a picker that switches fonts", async () => {
    const ui = await openVisual(
      '"hello" > font("tengwar")\n',
      "visual",
      [
        { displayName: "Tengwar", nickname: "tengwar" },
        { displayName: "Elvish", nickname: "elvish" },
      ]
    );
    ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!.click();
    const picker = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-f-chip-action .langscape-v-pill-font"
    )!;
    expect(picker.textContent).toContain("tengwar");
    await pickPopoverOption(picker, "Elvish");
    expect(ui.view.getViewData()).toBe('"hello" > font("elvish")\n');
  });

  it("offers Apply font inside Edit each note property flows", async () => {
    const ui = await openVisual("", "visual", [
      { displayName: "Tengwar", nickname: "tengwar" },
    ]);
    ui.visualHost.querySelector<HTMLButtonElement>('[data-source-kind="folder-notes"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-pill-folder")!,
      "Protowords"
    );
    ui.visualHost.querySelector<HTMLButtonElement>('[data-next-action="update-properties"]')!.click();
    ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-source="base-property"]')!.click();
    await pickPopoverOption(
      ui.visualHost.querySelector<HTMLButtonElement>(".langscape-c-mouth .langscape-v-pill-prop")!,
      "proto"
    );
    const fontBtn = ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-next="font"]');
    expect(fontBtn).not.toBeNull();
    fontBtn!.click();
    const picker = ui.visualHost.querySelector<HTMLButtonElement>(
      ".langscape-c-mouth .langscape-f-chip-action .langscape-v-pill-font"
    )!;
    expect(picker).not.toBeNull();
    await pickPopoverOption(picker, "Tengwar");

    // Finish the flow with a destination so the pipeline compiles and persists.
    ui.visualHost.querySelector<HTMLButtonElement>('[data-inner-next="dest-property"]')!.click();
    ui.visualHost
      .querySelector<HTMLButtonElement>(
        ".langscape-c-mouth .langscape-f-chip-dest .langscape-v-pill-prop"
      )!
      .click();
    const search = await vi.waitFor(() => {
      const el = document.body.querySelector<HTMLInputElement>(".langscape-path-search");
      expect(el).not.toBeNull();
      return el!;
    });
    search.value = "modern";
    search.dispatchEvent(new Event("input"));
    search.dispatchEvent(new KeyboardEvent("keydown", { key: "Enter", bubbles: true }));
    await vi.waitFor(() =>
      expect(ui.view.getViewData()).toContain(':proto > font("tengwar")')
    );
  });

  it("selects rules to ignore per .lsc stage and stores the selection in the script", async () => {
    const ui = await openVisual("Protowords/*.md:proto > modern.lsc\n", "visual");
    document.body.appendChild(ui.root);
    ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!.click();
    const ruleBtn = ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-rule-btn")!;
    expect(ruleBtn).not.toBeNull();
    ruleBtn.click();
    const dialog = document.body.querySelector('.langscape-lash-rules-popover[role="dialog"]');
    expect(document.activeElement).toBe(dialog);
    expect(ruleBtn.getAttribute("aria-expanded")).toBe("true");
    await vi.waitFor(() =>
      expect(document.body.querySelectorAll(".langscape-lash-rules-list input")).toHaveLength(2)
    );
    expect(document.body.textContent).toContain("Rules to ignore in modern.lsc");
    const second = document.body.querySelector<HTMLInputElement>('input[data-rule="Second"]')!;
    expect(second.checked).toBe(true);
    second.checked = false;
    second.dispatchEvent(new Event("change"));
    expect(ui.view.getViewData()).toBe('Protowords/*.md:proto > modern.lsc("Second")\n');
    expect(ui.syntaxBadge.textContent).toBe("Valid");
    expect(ruleBtn.getAttribute("title")).toBe("Ignore rules");
    expect(ruleBtn.textContent).toContain("(1)");

    // A rule renamed in the .lsc file: the saved selection stays in the script and is flagged.
    ui.contents.set("modern.lsc", "First:\na => e\nRenamed:\ne => i\n");
    ruleBtn.click();
    ruleBtn.click();
    await vi.waitFor(() =>
      expect(document.body.textContent).toContain("Saved ignored rules no longer found: Second.")
    );
    expect(ui.view.getViewData()).toBe('Protowords/*.md:proto > modern.lsc("Second")\n');
    document.body.querySelector<HTMLButtonElement>(".langscape-lash-rules-clear")!.click();
    expect(ui.view.getViewData()).toBe("Protowords/*.md:proto > modern.lsc\n");

    // A load error keeps the saved selection and offers to clear it.
    const first = document.body.querySelector<HTMLInputElement>('input[data-rule="First"]')!;
    first.checked = false;
    first.dispatchEvent(new Event("change"));
    expect(ui.view.getViewData()).toBe('Protowords/*.md:proto > modern.lsc("First")\n');
    ui.vault.cachedRead.mockRejectedValueOnce(new Error("disk unreadable"));
    ruleBtn.click();
    ruleBtn.click();
    await vi.waitFor(() => expect(document.body.textContent).toContain("disk unreadable"));
    expect(ui.view.getViewData()).toBe('Protowords/*.md:proto > modern.lsc("First")\n');
    document.body.querySelector<HTMLButtonElement>(".langscape-lash-rules-clear")!.click();
    expect(ui.view.getViewData()).toBe("Protowords/*.md:proto > modern.lsc\n");
    document.activeElement?.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true }));
    expect(document.activeElement).toBe(ruleBtn);
    expect(ruleBtn.getAttribute("aria-expanded")).toBe("false");
  });

  it("builds a recursive left-to-right C-block (Protowords -> Edit each note { proto -> modern.lsc -> new } -> Save in place)", async () => {
    const ui = await openVisual("", "visual");
    // Blank state shows 4 blue input choices (Folder, Note, Property, Argument) and 1 purple standalone Script (.lash) action
    const inputKinds = [...ui.visualHost.querySelectorAll<HTMLElement>("[data-source-kind]")].map(
      (el) => el.dataset.sourceKind
    );
    expect(inputKinds).toEqual(["folder-notes", "file", "property", "arg"]);
    expect(ui.visualHost.querySelector('[data-start-action="lash"]')).not.toBeNull();
    expect(ui.visualHost.querySelectorAll(".langscape-v-template-card")).toHaveLength(0);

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

  it("supports right-click single selection without layout shift, floating circular copy & delete buttons, and Ctrl+Z undo", async () => {
    const script = `$1 > modern.lsc > helper.lash > print\n\n$2 > print\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);

    const cards = [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    expect(cards).toHaveLength(2);
    const stepChips = [...cards[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")];
    expect(stepChips).toHaveLength(2);
    const chipChildCountBefore = stepChips[0].childElementCount;
    const cardArrows = cards[0].querySelectorAll(".langscape-f-arrow svg path");
    expect(cardArrows.length).toBeGreaterThanOrEqual(6);

    // Double-click no longer selects; no check circles or floating actions exist
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();
    stepChips[0].dispatchEvent(new MouseEvent("dblclick", { bubbles: true, cancelable: true }));
    expect(stepChips[0].classList.contains("is-element-selected")).toBe(false);
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();

    // Right-click modern.lsc chip -> selects ONLY it with zero child DOM mutations (no layout shift) and anchors circular Copy + Delete buttons near cursor
    const ctx1 = new MouseEvent("contextmenu", { clientX: 210, clientY: 140, bubbles: true, cancelable: true });
    stepChips[0].dispatchEvent(ctx1);
    expect(ctx1.defaultPrevented).toBe(true);
    expect(stepChips[0].classList.contains("is-element-selected")).toBe(true);
    expect(stepChips[0].childElementCount).toBe(chipChildCountBefore);
    expect(ui.visualHost.querySelector(".langscape-v-select-circle")).toBeNull();

    const actions = document.body.querySelector<HTMLElement>(".langscape-v-selection-actions")!;
    expect(actions).not.toBeNull();
    expect(actions.style.transform).toContain("translate3d(222px, 126px, 0)");
    const copyFab = actions.querySelector<HTMLButtonElement>(".langscape-v-fab-copy")!;
    const deleteFab = actions.querySelector<HTMLButtonElement>(".langscape-v-fab-delete")!;
    expect(copyFab).not.toBeNull();
    expect(deleteFab).not.toBeNull();
    expect(copyFab.getAttribute("aria-label")).toBe("Copy");
    expect(deleteFab.getAttribute("aria-label")).toBe("Delete");
    expect(document.body.querySelector(".langscape-v-fab-badge")).toBeNull();

    // Right-click helper.lash -> single selection replaces modern.lsc (no multi-selection)
    stepChips[1].dispatchEvent(
      new MouseEvent("contextmenu", { clientX: 250, clientY: 190, bubbles: true, cancelable: true })
    );
    expect(stepChips[0].classList.contains("is-element-selected")).toBe(false);
    expect(stepChips[1].classList.contains("is-element-selected")).toBe(true);
    expect(ui.visualHost.querySelectorAll(".is-element-selected")).toHaveLength(1);

    // Right-clicking the already-selected element toggles selection off
    stepChips[1].dispatchEvent(
      new MouseEvent("contextmenu", { clientX: 250, clientY: 190, bubbles: true, cancelable: true })
    );
    expect(stepChips[1].classList.contains("is-element-selected")).toBe(false);
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();

    // Right-click modern.lsc and click circular Copy button -> spawns mini ghost under cursor + legal horizontal drop slots
    stepChips[0].dispatchEvent(
      new MouseEvent("contextmenu", { clientX: 210, clientY: 140, bubbles: true, cancelable: true })
    );
    document.body.querySelector<HTMLButtonElement>('[data-action="copy-selection"]')!.click();
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();
    const ghost = document.body.querySelector<HTMLElement>(".langscape-v-ghost");
    expect(ghost).not.toBeNull();
    expect(ghost!.textContent).toContain("modern.lsc");

    // Hover and click Step 2's horizontal drop slot -> inserts modern.lsc and clears ghost
    const card2 = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[1];
    const dropSlot = card2.querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    expect(dropSlot.classList.contains("is-horizontal")).toBe(true);
    dropSlot.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
    expect(dropSlot.classList.contains("is-active")).toBe(true);
    dropSlot.click();
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();
    expect(ui.view.getViewData()).toBe(
      `$1 > modern.lsc > helper.lash > print\n\n$2 > modern.lsc > print\n`
    );

    // Undo copy drop, then right-click modern.lsc and delete via circular Delete button
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);

    const freshChips = [
      ...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action"),
    ];
    freshChips[0].dispatchEvent(new MouseEvent("contextmenu", { clientX: 180, clientY: 130, bubbles: true, cancelable: true }));
    document.body.querySelector<HTMLButtonElement>('[data-action="delete-selection"]')!.click();
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();
    expect(ui.view.getViewData()).toBe(`$1 > helper.lash > print\n\n$2 > print\n`);

    // Ctrl+Z restores the deleted action cleanly
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);
  });

  it("replaces block-level Duplicate with Copy and pastes the copied pipeline as its own section", async () => {
    const ui = await openVisual(`$1 > modern.lsc > print\n`, "visual");
    document.body.appendChild(ui.root);

    const card = ui.visualHost.querySelector<HTMLElement>(".langscape-v-pipeline")!;
    card.click();

    const copyBtn = ui.visualHost.querySelector<HTMLButtonElement>('[data-action="copy-pipeline"]')!;
    expect(copyBtn).not.toBeNull();
    expect(copyBtn.getAttribute("aria-label")).toBe("Copy step");

    // Clicking block Copy does NOT immediately duplicate inline; it copies and reveals Paste step
    copyBtn.click();
    expect(ui.visualHost.querySelectorAll(".langscape-v-pipeline")).toHaveLength(1);
    expect(ui.view.getViewData()).toBe(`$1 > modern.lsc > print\n`);
    expect(ui.visualHost.querySelector('[data-action="paste-pipeline"]')).not.toBeNull();

    // Pressing Ctrl+V drops the copied pipeline as its own section in the current file
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "v", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.visualHost.querySelectorAll(".langscape-v-pipeline")).toHaveLength(2);
    expect(ui.view.getViewData()).toBe(`$1 > modern.lsc > print\n\n$1 > modern.lsc > print\n`);

    // Ctrl+Z undoes the paste cleanly
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(`$1 > modern.lsc > print\n`);

    // Opening another blank Lash file and clicking Paste step drops the copied pipeline there too
    const other = await openVisual("", "visual");
    document.body.appendChild(other.root);
    const pasteBtn = other.visualHost.querySelector<HTMLButtonElement>('[data-action="paste-pipeline"]')!;
    expect(pasteBtn).not.toBeNull();
    pasteBtn.click();
    expect(other.view.getViewData()).toBe(`$1 > modern.lsc > print\n`);
  });

  it("supports direct drag-and-drop moving a single element only into legal pipeline spots", async () => {
    const script = `$1 > modern.lsc > helper.lash > print\n\nProtowords/*.md >> Words/*.md\n\n$2 > print\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);

    const getCards = () => [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    const lscChip = getCards()[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")[0];

    // Start dragging modern.lsc chip past threshold -> spawns move ghost + dims source + shows ONLY legal drop spots
    lscChip.dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 100, clientY: 100, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 120, clientY: 112, bubbles: true }));

    const ghost = document.body.querySelector<HTMLElement>(".langscape-v-ghost");
    expect(ghost).not.toBeNull();
    expect(ghost!.classList.contains("is-move")).toBe(true);
    expect(getCards()[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")[0].classList.contains("is-being-dragged")).toBe(true);

    // Step 2 (Protowords/*.md >> Words/*.md, note flow) must NOT expose an illegal outer-steps drop slot for .lsc!
    expect(getCards()[1].querySelector('[data-drop-kind="outer-steps"]')).toBeNull();
    // Step 3 ($2 > print, text flow) MUST expose a legal outer-steps drop slot!
    const legalSlot = getCards()[2].querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    expect(legalSlot).not.toBeNull();

    // Hover and release mouse -> moves modern.lsc out of Step 1 and into Step 3!
    legalSlot.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
    window.dispatchEvent(new MouseEvent("mouseup", { clientX: 200, clientY: 300, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();
    expect(ui.view.getViewData()).toBe(
      `$1 > helper.lash > print\n\nProtowords/*.md >> Words/*.md\n\n$2 > modern.lsc > print\n`
    );

    // Ctrl+Z undoes drag-and-drop move cleanly
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);

    // Drag-reorder within Step 1: drag helper.lash before modern.lsc
    const step1Chips = [...getCards()[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")];
    step1Chips[1].dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 180, clientY: 150, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 180, clientY: 110, bubbles: true }));
    const reorderSlot = getCards()[0].querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    expect(reorderSlot).not.toBeNull();
    reorderSlot.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
    window.dispatchEvent(new MouseEvent("mouseup", { clientX: 180, clientY: 90, bubbles: true }));
    expect(ui.view.getViewData()).toBe(
      `$1 > helper.lash > modern.lsc > print\n\nProtowords/*.md >> Words/*.md\n\n$2 > print\n`
    );

    // Pressing Escape during an active drag cancels without modifying the script
    const dragged = getCards()[0].querySelectorAll<HTMLElement>(".langscape-f-chip-action")[0];
    dragged.dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 120, clientY: 300, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 150, clientY: 300, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-ghost.is-move")).not.toBeNull();
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();
    expect(ui.view.getViewData()).toBe(
      `$1 > helper.lash > modern.lsc > print\n\nProtowords/*.md >> Words/*.md\n\n$2 > print\n`
    );
  });

  it("supports Ctrl+C copy, Shift+click multi-stamp, Delete key, and Escape cancel", async () => {
    const script = `$1 > modern.lsc > print\n\n$2 > print\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);
    const actionChip = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[0]
      .querySelector<HTMLElement>(".langscape-f-chip-action")!;

    // Right-click to select, then Ctrl+C to enter copy ghost mode
    actionChip.dispatchEvent(new MouseEvent("contextmenu", { clientX: 140, clientY: 110, bubbles: true, cancelable: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "c", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).not.toBeNull();

    // Shift+click on Step 2's drop slot stamps a copy AND keeps the ghost alive
    const card2 = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[1];
    const slot = card2.querySelector<HTMLElement>('[data-drop-kind="outer-steps"]')!;
    slot.dispatchEvent(new MouseEvent("click", { shiftKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(`$1 > modern.lsc > print\n\n$2 > modern.lsc > print\n`);
    expect(document.body.querySelector(".langscape-v-ghost")).not.toBeNull();

    // Escape cancels active ghost
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    expect(document.body.querySelector(".langscape-v-ghost")).toBeNull();

    // Select Step 2's action chip and press Delete key -> removes it
    const card2Chip = ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")[1]
      .querySelector<HTMLElement>(".langscape-f-chip-action")!;
    card2Chip.dispatchEvent(new MouseEvent("contextmenu", { clientX: 140, clientY: 220, bubbles: true, cancelable: true }));
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete", bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);
  });

  it("supports cursor drag-selection over pipeline elements, grabable section header reordering, and trash icons on remove buttons", async () => {
    const script = `$1 > modern.lsc > helper.lash > print\n\nProtowords/*.md > {\n  :proto > modern.lsc >> :new\n} >> Words/*.md\n`;
    const ui = await openVisual(script, "visual");
    document.body.appendChild(ui.root);

    const getCards = () => [...ui.visualHost.querySelectorAll<HTMLElement>(".langscape-v-pipeline")];
    expect(getCards()).toHaveLength(2);

    // Click Step 2 to inspect element remove buttons (trash-2 icon instead of x) and section controls (no Move up/down)
    getCards()[1].click();
    expect(ui.visualHost.querySelector('[aria-label="Move up"]')).toBeNull();
    expect(ui.visualHost.querySelector('[aria-label="Move down"]')).toBeNull();
    const chipRemoveBtns = [...getCards()[1].querySelectorAll<HTMLButtonElement>(".langscape-v-chip-remove")];
    expect(chipRemoveBtns.length).toBeGreaterThan(0);
    for (const btn of chipRemoveBtns) {
      expect(btn.dataset.icon).toBe("trash-2");
    }
    const rowRemoveBtn = getCards()[1].querySelector<HTMLButtonElement>(".langscape-c-inner-remove .langscape-v-icon-btn")!;
    expect(rowRemoveBtn.dataset.icon).toBe("trash-2");

    // Drag Step 2 via its grabable section header top bar above Step 1 -> reorders sections cleanly
    const handle2 = getCards()[1].querySelector<HTMLElement>("[data-drag-pipeline-key]")!;
    expect(handle2).not.toBeNull();
    handle2.dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 200, clientY: 320, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 200, clientY: 60, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-ghost.is-move")).not.toBeNull();
    const topDropSlot = ui.visualHost.querySelector<HTMLElement>('[data-drop-kind="pipeline-list"]')!;
    expect(topDropSlot).not.toBeNull();
    topDropSlot.dispatchEvent(new MouseEvent("mouseenter", { bubbles: false }));
    window.dispatchEvent(new MouseEvent("mouseup", { clientX: 200, clientY: 40, bubbles: true }));
    expect(ui.view.getViewData()).toBe(
      `Protowords/*.md > {\n  :proto > modern.lsc >> :new\n} >> Words/*.md\n\n$1 > modern.lsc > helper.lash > print\n`
    );

    // Ctrl+Z restores original section order
    document.dispatchEvent(new KeyboardEvent("keydown", { key: "z", ctrlKey: true, bubbles: true, cancelable: true }));
    expect(ui.view.getViewData()).toBe(script);

    // Cursor drag-selection (marquee box) starting from empty space inside Step 1 selects both action chips
    const card1 = getCards()[0];
    const card1Body = card1.querySelector<HTMLElement>(".langscape-v-pipeline-body")!;
    const stepChips = [...card1.querySelectorAll<HTMLElement>(".langscape-f-chip-action")];
    stepChips[0].getBoundingClientRect = () => new DOMRect(100, 120, 140, 36);
    stepChips[1].getBoundingClientRect = () => new DOMRect(100, 180, 140, 36);
    card1.getBoundingClientRect = () => new DOMRect(40, 40, 500, 300);

    card1Body.dispatchEvent(new MouseEvent("mousedown", { button: 0, clientX: 60, clientY: 110, bubbles: true }));
    window.dispatchEvent(new MouseEvent("mousemove", { clientX: 280, clientY: 230, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-marquee")).not.toBeNull();
    expect(stepChips[0].classList.contains("is-element-selected")).toBe(true);
    expect(stepChips[1].classList.contains("is-element-selected")).toBe(true);
    // Floating buttons stay hidden while actively dragging the marquee, then appear on mouseup
    expect(document.body.querySelector(".langscape-v-selection-actions")).toBeNull();

    window.dispatchEvent(new MouseEvent("mouseup", { clientX: 280, clientY: 230, bubbles: true }));
    expect(document.body.querySelector(".langscape-v-marquee")).toBeNull();
    expect(document.body.querySelector(".langscape-v-selection-actions")).not.toBeNull();

    // Delete both cursor-selected action chips via the floating Delete button
    document.body.querySelector<HTMLButtonElement>('[data-action="delete-selection"]')!.click();
    expect(ui.view.getViewData()).toBe(
      `$1 > print\n\nProtowords/*.md > {\n  :proto > modern.lsc >> :new\n} >> Words/*.md\n`
    );
  });
});
