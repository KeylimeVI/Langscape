// @vitest-environment jsdom
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Menu, type WorkspaceLeaf } from "obsidian";
import { TFile, TFolder } from "../mocks/obsidian";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { registerDesktopFeatures } from "../../src/desktop";
import { LASH_VIEW_TYPE, LashView, NEW_LASH_TEMPLATE } from "../../src/lash/view";
import { previewLash, type LashPreview, type LashWrite } from "../../src/lash/vault";
import type { LexurgyService } from "../../src/lexurgy/service";
import type LangscapePlugin from "../../src/main";

vi.mock("../../src/lash/vault", () => ({ previewLash: vi.fn() }));
const run = vi.mocked(previewLash);
const openViews: LashView[] = [];

if (typeof Range !== "undefined" && !Range.prototype.getClientRects) {
  Range.prototype.getClientRects = () => ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} } as unknown as DOMRectList);
  Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
}

beforeEach(() => { run.mockReset(); });
afterEach(async () => {
  for (const view of openViews.splice(0)) await view.onClose();
});

async function open(plugin?: LangscapePlugin) {
  const events = new Map<string, (file: TFile) => void | Promise<void>>();
  const vault = {
    on: vi.fn((event: string, cb: (file: TFile) => void | Promise<void>) => {
      events.set(event, cb);
      return event;
    }),
    offref: vi.fn((event: string) => events.delete(event)),
    read: vi.fn().mockResolvedValue(NEW_LASH_TEMPLATE),
  };
  const app = { vault };
  const lexurgy = { apply: vi.fn().mockResolvedValue({ words: ["new"] }) };
  const view = new LashView({} as WorkspaceLeaf, lexurgy as unknown as LexurgyService, plugin);
  const file = new TFile("Example.lash");
  Object.assign(view, { app, file });
  view.setViewData(NEW_LASH_TEMPLATE, true);
  await view.onOpen();
  openViews.push(view);
  const get = <T extends HTMLElement>(part: string) => view.contentEl.querySelector<T>(`.langscape-lash-${part}`)!;
  return {
    app, view, file, vault, lexurgy,
    emit: (event: string, file: TFile) => events.get(event)?.(file),
    editor: get("editor"),
    errorBar: view.contentEl.querySelector<HTMLElement>(".langscape-error-bar")!,
    syntaxBadge: view.contentEl.querySelector<HTMLElement>(".langscape-validation-status")!,
    args: get<HTMLTextAreaElement>("args"),
    preview: get<HTMLButtonElement>("preview"),
    apply: get<HTMLButtonElement>("apply"),
    undo: get<HTMLButtonElement>("undo"),
    status: get("status"),
    details: get("details"),
  };
}

function editEditor(view: LashView, text: string): void {
  const internal = view as unknown as { editor: { view: { state: { doc: { length: number } }; dispatch: (spec: unknown) => void } } };
  internal.editor.view.dispatch({
    changes: { from: 0, to: internal.editor.view.state.doc.length, insert: text },
  });
}

function editField(field: HTMLTextAreaElement, text: string): void {
  field.value = text;
  field.dispatchEvent(new Event("input"));
}

function makePlan(): LashPreview & { commit: ReturnType<typeof vi.fn>; undo: ReturnType<typeof vi.fn>; _setCanUndo(value: boolean): void } {
  const writes: LashWrite[] = [
    { path: "New/file.md", before: null, after: "Created text" },
    { path: "Existing.md", before: "Old text", after: "Replacement text" },
  ];
  let canUndo = false;
  const commit = vi.fn().mockImplementation(async () => {
    canUndo = true;
  });
  const undo = vi.fn().mockImplementation(async () => {
    canUndo = false;
    return [...writes].reverse();
  });
  return {
    writes,
    output: ["first output", "<b>text, not HTML</b>"],
    get canUndo() { return canUndo; },
    get appliedWrites() { return canUndo ? writes : []; },
    commit,
    undo,
    _setCanUndo(value: boolean) { canUndo = value; },
  };
}

describe("Lash code editor and workbench", () => {
  it("renders a CodeMirror code editor with workbench controls and previews, applies, and undoes cleanly", async () => {
    const ui = await open();
    expect(ui.editor.querySelector(".cm-editor")).not.toBeNull();
    expect(ui.syntaxBadge.textContent).toBe("Valid");
    expect(run).not.toHaveBeenCalled();
    expect(ui.apply.disabled).toBe(true);
    expect(ui.undo.disabled).toBe(true);
    // Idle status box is hidden and Arguments has no visible hint paragraph
    expect(ui.status.hidden).toBe(true);
    expect(ui.status.textContent).toBe("");
    expect(ui.view.contentEl.querySelector(".langscape-lash-hint")).toBeNull();

    editField(ui.args, "first\n\n third \n");
    const plan = makePlan();
    run.mockImplementationOnce(async (_app, _source, _args, apply) => {
      expect(await apply("rule", ["old"])).toEqual({ words: ["new"] });
      return plan;
    });

    ui.preview.click();
    await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
    expect(ui.status.hidden).toBe(false);
    expect(run).toHaveBeenCalledWith(ui.app, NEW_LASH_TEMPLATE, ["first", "", " third "], expect.any(Function), "Example.lash");
    expect(ui.lexurgy.apply).toHaveBeenCalledWith("rule", ["old"]);
    expect(plan.commit).not.toHaveBeenCalled();
    const detailItems = [...ui.details.querySelectorAll("details")];
    expect(detailItems).toHaveLength(2);
    // First pending change dropdown opens automatically on preview; subsequent ones start collapsed
    expect(detailItems[0].open).toBe(true);
    expect(detailItems[1].open).toBe(false);
    expect([...ui.details.querySelectorAll("summary")].map((summary) => summary.textContent)).toEqual([
      "Create New/file.md", "Overwrite Existing.md",
    ]);
    expect(ui.details.textContent).toContain("Old text");
    expect(ui.details.textContent).toContain("Replacement text");
    expect(ui.details.textContent).toContain("<b>text, not HTML</b>");
    expect(ui.details.querySelector("b")).toBeNull();

    ui.apply.click();
    ui.apply.click();
    await vi.waitFor(() => expect(ui.status.textContent).toBe("Changes applied."));
    expect(plan.commit).toHaveBeenCalledTimes(1);
    expect(ui.apply.disabled).toBe(true);
    expect(ui.undo.disabled).toBe(false);
    expect(ui.details.textContent).toContain("Applied changes");

    // Undo reverts the applied run and shows Restored/Removed summary
    ui.undo.click();
    await vi.waitFor(() => expect(ui.status.textContent).toBe("Changes undone."));
    expect(plan.undo).toHaveBeenCalledTimes(1);
    expect(ui.undo.disabled).toBe(true);
    expect(ui.details.textContent).toContain("Undone changes");
    expect([...ui.details.querySelectorAll("summary")].map((summary) => summary.textContent)).toEqual([
      "Restored Existing.md", "Removed New/file.md",
    ]);
  });

  it("discards plans on source, argument, or vault changes, including changes during preview", async () => {
    const ui = await open();
    const plan = makePlan();
    for (const change of [
      () => editEditor(ui.view, '"new script" > print'),
      () => editField(ui.args, "new argument"),
      () => ui.emit("create", new TFile("New input.md")),
      () => ui.emit("rename", new TFile("Renamed.md")),
      () => ui.emit("delete", new TFile("Deleted.md")),
      () => ui.emit("modify", new TFile("Changed.lsc")),
    ]) {
      run.mockResolvedValueOnce(plan);
      ui.preview.click();
      await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
      await change();
      expect(ui.apply.disabled).toBe(true);
      expect(ui.details.hidden).toBe(true);
      expect(ui.status.dataset.state).toBe("stale");
    }
    expect(ui.view.getViewData()).toBe('"new script" > print');
    expect(ui.view.requestSave).toHaveBeenCalledTimes(1);

    let resolve!: (value: LashPreview) => void;
    run.mockReturnValueOnce(new Promise((done) => { resolve = done; }));
    ui.preview.click();
    editField(ui.args, "changed during run");
    resolve(plan);
    await vi.waitFor(() => expect(ui.preview.disabled).toBe(false));
    expect(ui.apply.disabled).toBe(true);
    expect(ui.details.hidden).toBe(true);
    expect(plan.commit).not.toHaveBeenCalled();
  });

  it("keeps a preview through autosave but checks external script modifications", async () => {
    const ui = await open();
    run.mockResolvedValueOnce(makePlan());
    ui.preview.click();
    await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
    const check = ui.emit("modify", ui.file);
    expect(ui.apply.disabled).toBe(true);
    await check;
    expect(ui.apply.disabled).toBe(false);

    ui.vault.read.mockResolvedValueOnce("external change");
    await ui.emit("modify", ui.file);
    expect(ui.apply.disabled).toBe(true);
    expect(ui.status.dataset.state).toBe("stale");
    await ui.view.onClose();
    expect(ui.vault.offref).toHaveBeenCalledTimes(4);
  });

  it("reports preview, apply, and undo failures and allows undoing a partial apply", async () => {
    const ui = await open();
    run.mockRejectedValueOnce(new Error("unexpected token"));
    ui.preview.click();
    await vi.waitFor(() => expect(ui.status.textContent).toBe("Preview failed: unexpected token"));
    expect(ui.apply.disabled).toBe(true);

    run.mockResolvedValueOnce({
      writes: [],
      output: ["Lash is ready."],
      canUndo: false,
      appliedWrites: [],
      commit: vi.fn(),
      undo: vi.fn(),
    });
    ui.preview.click();
    await vi.waitFor(() => expect(ui.details.textContent).toContain("Lash is ready."));
    expect(ui.apply.disabled).toBe(true);

    const partial = makePlan();
    partial.commit.mockImplementationOnce(async () => {
      partial._setCanUndo(true);
      throw new Error("1 of 2 files written. destination changed");
    });
    run.mockResolvedValueOnce(partial);
    ui.preview.click();
    await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
    ui.apply.click();
    await vi.waitFor(() => expect(ui.status.textContent).toContain("destination changed"));
    expect(ui.apply.disabled).toBe(true);
    expect(ui.details.hidden).toBe(true);
    // Partial apply leaves Undo enabled so the user can revert what was written
    expect(ui.undo.disabled).toBe(false);

    partial.undo.mockRejectedValueOnce(new Error("file edited externally"));
    ui.undo.click();
    await vi.waitFor(() => expect(ui.status.textContent).toContain("file edited externally"));
    // Since preflight failed without undoing, Undo stays available once user resolves it
    expect(ui.undo.disabled).toBe(false);
  });

  it("hides the error bar when valid or empty, displays syntax errors when invalid, and styles hidden error bars", async () => {
    const ui = await open();
    expect(ui.errorBar.classList.contains("is-hidden")).toBe(true);
    expect(ui.errorBar.hidden).toBe(true);

    ui.view.setViewData('Proto/a.md > { :bad << }', false);
    expect(ui.syntaxBadge.classList.contains("is-error")).toBe(true);
    expect(ui.syntaxBadge.textContent).toBe("Error · line 1");
    expect(ui.errorBar.classList.contains("is-hidden")).toBe(false);
    expect(ui.errorBar.hidden).toBe(false);
    expect(ui.errorBar.textContent).toContain("Line 1");

    ui.view.setViewData('"ok" > print', false);
    expect(ui.errorBar.classList.contains("is-hidden")).toBe(true);
    expect(ui.errorBar.hidden).toBe(true);

    const css = readFileSync(resolve(process.cwd(), "styles.css"), "utf8");
    expect(css).toMatch(/\.langscape-error-bar\.is-hidden[\s\S]*?display:\s*none/);
    expect(css).toMatch(/\.langscape-lash-view\s+\.is-hidden\.is-hidden[\s\S]*?display:\s*none/);
  });

  it("includes other vault .lash scripts in autocomplete data while excluding the active script", async () => {
    const ui = await open();
    const root = new TFolder("");
    const active = new TFile("Example.lash");
    const helper = new TFile("Helper.lash");
    const changes = new TFile("modern.lsc");
    const note = new TFile("Words/love.md");
    active.parent = root;
    helper.parent = root;
    changes.parent = root;
    const words = new TFolder("Words");
    words.parent = root;
    note.parent = words;
    words.children = [note];
    root.children = [active, helper, changes, words];
    Object.assign(ui.vault, { getRoot: () => root });
    const data = await (ui.view as unknown as { getCompletionData(): Promise<{ lashFiles?: string[]; lscFiles: string[]; mdFiles: string[] }> }).getCompletionData();
    expect(data.lashFiles).toEqual(["Helper.lash"]);
    expect(data.lscFiles).toEqual(["modern.lsc"]);
    expect(data.mdFiles).toEqual(["Words/love.md"]);
  });

  it("renders printed Results in a single selectable box with line numbers, hover line copy, and Copy all", async () => {
    const ui = await open();
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", {
      value: { writeText },
      configurable: true,
    });

    run.mockResolvedValueOnce({
      writes: [],
      output: ["kaz", "el"],
      canUndo: false,
      appliedWrites: [],
      commit: vi.fn(),
      undo: vi.fn(),
    });
    ui.preview.click();
    await vi.waitFor(() => expect(ui.details.querySelector(".langscape-lash-output-box")).not.toBeNull());

    // Single unified box containing numbered lines and selectable text
    expect(ui.details.querySelectorAll(".langscape-lash-output-box")).toHaveLength(1);
    const lines = [...ui.details.querySelectorAll<HTMLElement>(".langscape-lash-output-line")];
    expect(lines).toHaveLength(2);
    expect(lines.map((l) => l.querySelector(".langscape-lash-output-num")?.textContent)).toEqual(["1", "2"]);
    expect(lines.map((l) => l.querySelector(".langscape-lash-output-text")?.textContent)).toEqual(["kaz", "el"]);

    // Per-line copy button copies only that line
    lines[1].querySelector<HTMLButtonElement>('[data-action="copy-result-line"]')!.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith("el"));
    await vi.waitFor(() =>
      expect(lines[1].querySelector('[data-action="copy-result-line"]')?.classList.contains("is-copied")).toBe(true)
    );

    // Copy all button in the Results header copies all lines joined by newline
    const copyAllBtn = ui.details.querySelector<HTMLButtonElement>(
      '.langscape-lash-results-header [data-action="copy-all-results"]'
    )!;
    expect(copyAllBtn).not.toBeNull();
    copyAllBtn.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith("kaz\nel"));
    await vi.waitFor(() => expect(copyAllBtn.classList.contains("is-copied")).toBe(true));

    // CSS explicitly enables text selection on output lines and disables it on line numbers
    const css = readFileSync(resolve(process.cwd(), "styles.css"), "utf8");
    expect(css).toMatch(/\.langscape-lash-output-text\s*\{[\s\S]*?user-select:\s*text/);
    expect(css).toMatch(/\.langscape-lash-output-num\s*\{[\s\S]*?user-select:\s*none/);
  });

  it("renders a known Langscape font in Results but copies the original markup", async () => {
    const record = { family: "Tengwar", displayName: "Tengwar", className: "langscape-font-tengwar" };
    const ui = await open({
      settings: { lashEditorMode: "code" },
      fontManager: {
        find: (name: string) => name === "tengwar" ? record : undefined,
        list: () => [record],
      },
    } as unknown as LangscapePlugin);
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, "clipboard", { value: { writeText }, configurable: true });
    const markup = "{tengwar: <b>elen síla</b>}";
    run.mockResolvedValueOnce({ ...makePlan(), writes: [], output: [markup, "{unknown: unstyled}"] });

    ui.preview.click();
    await vi.waitFor(() => expect(ui.details.querySelector(".langscape-font-tengwar")?.textContent)
      .toBe("<b>elen síla</b>"));
    expect(ui.details.querySelector("b")).toBeNull();
    expect(ui.details.textContent).toContain("{unknown: unstyled}");
    ui.details.querySelector<HTMLButtonElement>('[data-action="copy-result-line"]')!.click();
    await vi.waitFor(() => expect(writeText).toHaveBeenCalledWith(markup));
  });
});

it("registers .lash and creates the safe starter from the command and explorer submenu", async () => {
  const active = new TFile("Active/note.md");
  active.parent = new TFolder("Active");
  const openFile = vi.fn();
  const vault = { getAbstractFileByPath: vi.fn(), create: vi.fn(async (path: string, _source: string) => new TFile(path)) };
  const workspace = { getActiveFile: () => active, getLeaf: () => ({ openFile }), on: vi.fn() };
  const plugin = { app: { vault, workspace }, registerView: vi.fn(), registerExtensions: vi.fn(), addCommand: vi.fn(), registerEvent: vi.fn(), register: vi.fn() };
  registerDesktopFeatures(plugin as unknown as LangscapePlugin);
  // Stop the unrelated Lexurgy environment probe before it runs.
  plugin.register.mock.calls[0][0]();
  expect(plugin.registerView).toHaveBeenCalledWith(LASH_VIEW_TYPE, expect.any(Function));
  expect(plugin.registerExtensions).toHaveBeenCalledWith(["lash"], LASH_VIEW_TYPE);
  plugin.addCommand.mock.calls.find(([cmd]) => cmd.id === "create-lash-file")![0].callback();
  expect(vault.create).toHaveBeenCalledWith("Active/New Lash script.lash", NEW_LASH_TEMPLATE);

  const menu = new Menu();
  workspace.on.mock.calls[0][1](menu, new TFolder("Chosen"), "file-explorer-context-menu");
  const [langscape] = (menu as unknown as { items: Array<{ submenu: { items: Array<{ title: string; handler: () => void }> } }> }).items;
  langscape.submenu.items.find(({ title }) => title === "New Lash script")!.handler();
  expect(vault.create).toHaveBeenCalledWith("Chosen/New Lash script.lash", NEW_LASH_TEMPLATE);
  await vi.waitFor(() => expect(openFile).toHaveBeenCalledTimes(2));
  expect(run).not.toHaveBeenCalled();
});
