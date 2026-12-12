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
    // Starter template `"Lash is ready." > print` renders visually with live code preview
    expect(ui.visualHost.querySelector(".langscape-v-code-preview")?.textContent).toBe(
      '"Lash is ready." > print'
    );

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
    // Blank state shows 5 focused starter choices and 3 templates
    expect(ui.visualHost.querySelectorAll("[data-source-kind]")).toHaveLength(5);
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

    // 5. Add a second sequential step -> shows `then` divider and step labels
    ui.visualHost.querySelector<HTMLButtonElement>(".langscape-v-add-pipeline-btn")!.click();
    expect(ui.visualHost.querySelector(".langscape-v-seq-divider")).not.toBeNull();
    expect(ui.visualHost.querySelectorAll(".langscape-v-pipeline-badge")).toHaveLength(2);
  });

  it("preserves existing named $file bindings behind the scenes when round-tripping Code -> Visual -> Code", async () => {
    const namedScript = `Protowords/$file.md + {\n  $file:modern << ($file:proto > modern.lsc)\n} >> Words/$file.md\n`;
    const ui = await openVisual(namedScript, "visual");
    // Renders inside a C-block left-to-right: proto -> modern.lsc -> modern
    const innerChips = [...ui.visualHost.querySelectorAll(".langscape-c-inner-row .langscape-f-chip")].map(
      (c) => c.textContent?.trim()
    );
    expect(innerChips).toEqual(["proto", "modern.lsc", "modern"]);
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
});
