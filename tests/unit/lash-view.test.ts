// @vitest-environment jsdom
import { Menu, type WorkspaceLeaf } from "obsidian";
import { TFile, TFolder } from "../mocks/obsidian";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { registerDesktopFeatures } from "../../src/desktop";
import { LASH_VIEW_TYPE, LashView, NEW_LASH_TEMPLATE } from "../../src/lash/view";
import { previewLash, type LashPreview } from "../../src/lash/vault";
import type { LexurgyService } from "../../src/lexurgy/service";
import type LangscapePlugin from "../../src/main";

vi.mock("../../src/lash/vault", () => ({ previewLash: vi.fn() }));
const run = vi.mocked(previewLash);

beforeEach(() => { run.mockReset(); });

async function open() {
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
  const view = new LashView({} as WorkspaceLeaf, lexurgy as unknown as LexurgyService);
  const file = new TFile("Example.lash");
  Object.assign(view, { app, file });
  view.setViewData(NEW_LASH_TEMPLATE, true);
  await view.onOpen();
  const get = <T extends HTMLElement>(part: string) => view.contentEl.querySelector<T>(`.langscape-lash-${part}`)!;
  return {
    app, view, file, vault, lexurgy,
    emit: (event: string, file: TFile) => events.get(event)?.(file),
    source: get<HTMLTextAreaElement>("source"),
    args: get<HTMLTextAreaElement>("args"),
    preview: get<HTMLButtonElement>("preview"),
    apply: get<HTMLButtonElement>("apply"),
    status: get("status"),
    details: get("details"),
  };
}

function edit(field: HTMLTextAreaElement, text: string): void {
  field.value = text;
  field.dispatchEvent(new Event("input"));
}

function makePlan() {
  return {
    writes: [
      { path: "New/file.md", before: null, after: "Created text" },
      { path: "Existing.md", before: "Old text", after: "Replacement text" },
    ],
    output: ["first output", "<b>text, not HTML</b>"],
    commit: vi.fn().mockResolvedValue(undefined),
  } satisfies LashPreview;
}

describe("Lash editor", () => {
  it("previews all writes and output without committing, then applies once when asked", async () => {
    const ui = await open();
    expect(run).not.toHaveBeenCalled();
    expect(ui.apply.disabled).toBe(true);
    edit(ui.args, "first\n\n third \n");
    const plan = makePlan();
    run.mockImplementationOnce(async (_app, _source, _args, apply) => {
      expect(await apply("rule", ["old"])).toEqual({ words: ["new"] });
      return plan;
    });

    ui.preview.click();
    await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
    expect(run).toHaveBeenCalledWith(ui.app, NEW_LASH_TEMPLATE, ["first", "", " third "], expect.any(Function));
    expect(ui.lexurgy.apply).toHaveBeenCalledWith("rule", ["old"]);
    expect(plan.commit).not.toHaveBeenCalled();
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
    expect(ui.details.textContent).toContain("Applied changes");
  });

  it("discards plans on source, argument, or vault changes, including changes during preview", async () => {
    const ui = await open();
    const plan = makePlan();
    for (const change of [
      () => edit(ui.source, '"new script" > print'),
      () => edit(ui.args, "new argument"),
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
    edit(ui.args, "changed during run");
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

  it("reports preview and commit failures and keeps a read-only preview non-applicable", async () => {
    const ui = await open();
    run.mockRejectedValueOnce(new Error("unexpected token"));
    ui.preview.click();
    await vi.waitFor(() => expect(ui.status.textContent).toBe("Preview failed: unexpected token"));
    expect(ui.apply.disabled).toBe(true);

    run.mockResolvedValueOnce({ writes: [], output: ["Lash is ready."], commit: vi.fn() });
    ui.preview.click();
    await vi.waitFor(() => expect(ui.details.textContent).toContain("Lash is ready."));
    expect(ui.apply.disabled).toBe(true);

    const plan = makePlan();
    plan.commit.mockRejectedValueOnce(new Error("destination changed"));
    run.mockResolvedValueOnce(plan);
    ui.preview.click();
    await vi.waitFor(() => expect(ui.apply.disabled).toBe(false));
    ui.apply.click();
    await vi.waitFor(() => expect(ui.status.textContent).toContain("destination changed"));
    expect(ui.apply.disabled).toBe(true);
    expect(ui.details.hidden).toBe(true);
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
