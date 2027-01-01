// @vitest-environment jsdom
import type { TFile as ObsidianTFile } from "obsidian";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  LashOverwriteConfirmModal,
  registerLashExplorerRunner,
  runLashScriptFile,
} from "../../src/lash/explorer-run";
import { previewLash, type LashPreview } from "../../src/lash/vault";
import type { LexurgyService } from "../../src/lexurgy/service";
import type LangscapePlugin from "../../src/main";
import { DEFAULT_SETTINGS, type LangscapeSettings } from "../../src/settings";
import { TFile } from "../mocks/obsidian";

vi.mock("../../src/lash/vault", () => ({ previewLash: vi.fn() }));
const runPreview = vi.mocked(previewLash);

beforeEach(() => {
  runPreview.mockReset();
});

afterEach(() => {
  document.body.innerHTML = "";
});

function makePlugin(files: Record<string, string>, overrides?: Partial<LangscapeSettings>) {
  const fileMap = new Map<string, ObsidianTFile>();
  for (const path of Object.keys(files)) {
    fileMap.set(path, new TFile(path) as unknown as ObsidianTFile);
  }

  const explorerEl = document.createElement("div");
  document.body.appendChild(explorerEl);

  const workspaceListeners = new Map<string, Array<(...args: any[]) => void>>();
  const vaultListeners = new Map<string, Array<(...args: any[]) => void>>();

  const vault = {
    getAbstractFileByPath: vi.fn((path: string) => fileMap.get(path) ?? null),
    read: vi.fn(async (file: TFile) => files[file.path] ?? ""),
    on: vi.fn((event: string, cb: (...args: any[]) => void) => {
      const list = vaultListeners.get(event) ?? [];
      list.push(cb);
      vaultListeners.set(event, list);
      return { event, cb };
    }),
  };

  const workspace = {
    getLeavesOfType: vi.fn((type: string) =>
      type === "file-explorer" ? [{ view: { containerEl: explorerEl } }] : []
    ),
    onLayoutReady: vi.fn((cb: () => void) => cb()),
    on: vi.fn((event: string, cb: (...args: any[]) => void) => {
      const list = workspaceListeners.get(event) ?? [];
      list.push(cb);
      workspaceListeners.set(event, list);
      return { event, cb };
    }),
  };

  const settings: LangscapeSettings = {
    ...DEFAULT_SETTINGS,
    lashConfirmedScripts: [],
    ...overrides,
  };

  const plugin = {
    app: { vault, workspace },
    settings,
    saveSettings: vi.fn().mockResolvedValue(undefined),
    registerEvent: vi.fn(),
    register: vi.fn(),
  };

  const lexurgy = { apply: vi.fn().mockResolvedValue({ words: ["eme"] }) };

  return {
    plugin: plugin as unknown as LangscapePlugin,
    rawPlugin: plugin,
    lexurgy: lexurgy as unknown as LexurgyService,
    explorerEl,
    fileMap,
    emitVault: (event: string, ...args: any[]) => {
      for (const cb of vaultListeners.get(event) ?? []) cb(...args);
    },
  };
}

function addExplorerRow(container: HTMLElement, path: string, withTag = /\.lash$/i.test(path)): HTMLElement {
  const row = document.createElement("div");
  row.className = "nav-file";
  const title = document.createElement("div");
  title.className = "nav-file-title";
  title.setAttribute("data-path", path);
  const content = document.createElement("div");
  content.className = "nav-file-title-content";
  content.textContent = path.split("/").pop() ?? path;
  title.appendChild(content);
  if (withTag) {
    const tag = document.createElement("div");
    tag.className = "nav-file-tag";
    tag.textContent = "lash";
    title.appendChild(tag);
  }
  row.appendChild(title);
  container.appendChild(row);
  return title;
}

function makePlan(writes: LashPreview["writes"], output: string[] = []): LashPreview & { commit: ReturnType<typeof vi.fn> } {
  const commit = vi.fn().mockResolvedValue(undefined);
  return {
    writes,
    output,
    canUndo: false,
    appliedWrites: [],
    commit,
    undo: vi.fn().mockResolvedValue([]),
  };
}

describe("Lash file-explorer run button and first-run overwrite confirmation", () => {
  it("injects a Run button on .lash files only, tracks dynamic tree mutations, stops click bubbling, and cleans up", async () => {
    const ctx = makePlugin({
      "Scripts/evolve.lash": '"hello" > print\n',
      "Notes/word.md": "---\nword: ama\n---\n",
    });

    const lashRow = addExplorerRow(ctx.explorerEl, "Scripts/evolve.lash");
    const mdRow = addExplorerRow(ctx.explorerEl, "Notes/word.md");

    const dispose = registerLashExplorerRunner(ctx.plugin, ctx.lexurgy);

    const runBtn = lashRow.querySelector<HTMLButtonElement>(".langscape-lash-explorer-run");
    const lashTag = lashRow.querySelector<HTMLElement>(".nav-file-tag");
    expect(runBtn).not.toBeNull();
    // Run button sits immediately to the left of the LASH extension tag
    expect(runBtn!.nextElementSibling).toBe(lashTag);
    expect(mdRow.querySelector(".langscape-lash-explorer-run")).toBeNull();

    // Dynamic addition via MutationObserver gets a Run button positioned to the left of LASH too
    const lateRow = addExplorerRow(ctx.explorerEl, "Scripts/late.lash", false);
    await vi.waitFor(() => {
      expect(lateRow.querySelector(".langscape-lash-explorer-run")).not.toBeNull();
    });
    const lateTag = document.createElement("div");
    lateTag.className = "nav-file-tag";
    lateTag.textContent = "lash";
    lateRow.appendChild(lateTag);
    await vi.waitFor(() => {
      expect(lateRow.querySelector(".langscape-lash-explorer-run")?.nextElementSibling).toBe(lateTag);
    });

    // Renaming a .lash item away from .lash removes its Run button
    lateRow.setAttribute("data-path", "Scripts/late.md");
    await vi.waitFor(() => {
      expect(lateRow.querySelector(".langscape-lash-explorer-run")).toBeNull();
    });

    // Clicking the Run button runs the script without bubbling to the file row
    const rowClicked = vi.fn();
    lashRow.addEventListener("click", rowClicked);
    const plan = makePlan([], ["hello"]);
    runPreview.mockResolvedValueOnce(plan);

    runBtn!.click();
    await vi.waitFor(() => expect(runPreview).toHaveBeenCalledTimes(1));
    expect(rowClicked).not.toHaveBeenCalled();

    // Disposing removes all injected Run buttons
    dispose();
    expect(ctx.explorerEl.querySelectorAll(".langscape-lash-explorer-run")).toHaveLength(0);
  });

  it("runs directly without warning when there are no overwrites (creates/print only)", async () => {
    const ctx = makePlugin({ "Scripts/create.lash": 'Proto/*.md >> Words/*.md\n' });
    const plan = makePlan([{ path: "Words/love.md", before: null, after: "new" }]);
    runPreview.mockResolvedValueOnce(plan);
    const confirmFn = vi.fn();

    const ran = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/create.lash")!,
      confirmFn
    );
    expect(ran).toBe(true);
    expect(confirmFn).not.toHaveBeenCalled();
    expect(plan.commit).toHaveBeenCalledTimes(1);
  });

  it("warns on the first run that overwrites files, respects Cancel, remembers the script after Run, and honors Don't remind me again", async () => {
    const ctx = makePlugin({
      "Scripts/a.lash": "Words/*.md ><< { :word > modern.lsc >> :new }\n",
      "Scripts/b.lash": "Words/*.md ><< { :word > modern.lsc >> :alt }\n",
      "Scripts/c.lash": "Words/*.md ><< { :word > modern.lsc >> :third }\n",
    });

    const overwriteWrites = [{ path: "Words/love.md", before: "old", after: "new" }];

    // 1. First run of a.lash -> Cancel aborts commit and does not mark confirmed
    const plan1 = makePlan(overwriteWrites);
    runPreview.mockResolvedValueOnce(plan1);
    const cancelConfirm = vi.fn().mockResolvedValue({ confirmed: false, dontRemindAgain: false });
    const res1 = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/a.lash")!,
      cancelConfirm
    );
    expect(res1).toBe(false);
    expect(cancelConfirm).toHaveBeenCalledWith(ctx.plugin.app, "a", ["Words/love.md"]);
    expect(plan1.commit).not.toHaveBeenCalled();
    expect(ctx.rawPlugin.settings.lashConfirmedScripts).toEqual([]);

    // 2. Confirm a.lash (without checking "don't remind") -> commits & remembers a.lash
    const plan2 = makePlan(overwriteWrites);
    runPreview.mockResolvedValueOnce(plan2);
    const acceptOnce = vi.fn().mockResolvedValue({ confirmed: true, dontRemindAgain: false });
    const res2 = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/a.lash")!,
      acceptOnce
    );
    expect(res2).toBe(true);
    expect(plan2.commit).toHaveBeenCalledTimes(1);
    expect(ctx.rawPlugin.settings.lashConfirmedScripts).toEqual(["Scripts/a.lash"]);
    expect(ctx.rawPlugin.settings.lashSkipOverwriteWarning).toBe(false);
    expect(ctx.rawPlugin.saveSettings).toHaveBeenCalledTimes(1);

    // 3. Second run of a.lash -> skips warning popup!
    const plan3 = makePlan(overwriteWrites);
    runPreview.mockResolvedValueOnce(plan3);
    const shouldNotPrompt = vi.fn();
    const res3 = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/a.lash")!,
      shouldNotPrompt
    );
    expect(res3).toBe(true);
    expect(shouldNotPrompt).not.toHaveBeenCalled();
    expect(plan3.commit).toHaveBeenCalledTimes(1);

    // 4. First run of b.lash -> warns again; user checks "Don't remind me again"
    const plan4 = makePlan(overwriteWrites);
    runPreview.mockResolvedValueOnce(plan4);
    const acceptForever = vi.fn().mockResolvedValue({ confirmed: true, dontRemindAgain: true });
    const res4 = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/b.lash")!,
      acceptForever
    );
    expect(res4).toBe(true);
    expect(plan4.commit).toHaveBeenCalledTimes(1);
    expect(ctx.rawPlugin.settings.lashSkipOverwriteWarning).toBe(true);

    // 5. First run of c.lash -> skipped globally because "Don't remind me again" was checked!
    const plan5 = makePlan(overwriteWrites);
    runPreview.mockResolvedValueOnce(plan5);
    const res5 = await runLashScriptFile(
      ctx.plugin,
      ctx.lexurgy,
      ctx.fileMap.get("Scripts/c.lash")!,
      shouldNotPrompt
    );
    expect(res5).toBe(true);
    expect(shouldNotPrompt).not.toHaveBeenCalled();
    expect(plan5.commit).toHaveBeenCalledTimes(1);
  });

  it("renders LashOverwriteConfirmModal with overwritten paths and Don't remind me again checkbox", () => {
    const decision = vi.fn();
    const modal = new LashOverwriteConfirmModal(
      {} as any,
      "evolve",
      ["Words/a.md", "Words/b.md"],
      decision
    );
    modal.open();
    expect(modal.contentEl.textContent).toContain("Overwrite existing notes?");
    expect(modal.contentEl.textContent).toContain("Words/a.md");
    expect(modal.contentEl.textContent).toContain("Words/b.md");
    const checkbox = modal.contentEl.querySelector<HTMLInputElement>(".langscape-lash-confirm-checkbox")!;
    expect(checkbox.checked).toBe(false);
    checkbox.checked = true;
    modal.contentEl.querySelector<HTMLButtonElement>(".langscape-lash-confirm-run")!.click();
    expect(decision).toHaveBeenCalledWith({ confirmed: true, dontRemindAgain: true });
  });
});
