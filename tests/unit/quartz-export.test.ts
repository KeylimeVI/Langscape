// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { type TFile } from "obsidian";
import { strFromU8, strToU8, unzipSync } from "fflate";
import type { FontRecord } from "../../src/fonts/css";
import {
  MAX_EXPORT_BYTES, planQuartzExport, quartzArchive, quartzSettings, saveQuartzExport, selectQuartzFiles,
} from "../../src/quartz/export";
import { QuartzExportModal } from "../../src/quartz/modal";
import { vault } from "./memory-vault";

vi.mock("obsidian", async (importOriginal) => ({
  ...await importOriginal<typeof import("obsidian")>(),
  getFrontMatterInfo: (text: string) => {
    const match = /^---\n([\s\S]*?)\n---/.exec(text);
    return { exists: !!match, frontmatter: match?.[1] ?? "" };
  },
}));

const font: FontRecord = {
  source: "vault", path: "Fonts/Atlas.ttf", id: "atlas", family: "Atlas", displayName: "Atlas",
  nickname: "at", className: "atlas", direction: "vertical-rl", disableHeaderBold: true,
  autoSample: "private sample", loadStatus: "loaded",
};

function setup() {
  const note = "---\npublish: true\n---\n\n{at: hello} ![[Audio/word.webm]]";
  const { app, api, values } = vault({
    "Words/Long name.md": note, "Private.md": "secret", "Draft.md": note, "String.md": note,
    "Audio/word.webm": "clip", "Audio/other.mp3": "private", "Photo.png": "image",
    "Fonts/Atlas.ttf": "font", "Fonts/Other.ttf": "not selected", ".obsidian/x.md": note,
    "nested/Other.md": note, "notes.txt": "secret", "../escape.md": note,
  }, ["langscape.json"]);
  Object.assign(api.adapter, { stat: async (path: string) =>
    path === "nested/.obsidian" ? { type: "folder" } : null });
  const readBinary = vi.fn(async (file: TFile) => strToU8(values.get(file.path)!).buffer);
  const createBinary = vi.fn(async (_path: string, _data: ArrayBuffer) => {});
  Object.assign(api, { configDir: ".obsidian", readBinary, createBinary });
  Object.assign(app, { metadataCache: {
    getFileCache: ({ path }: TFile) => ({
      frontmatter: { publish: path === "String.md" ? "true" : true,
        private: path === "Private.md", draft: path === "Draft.md" },
      embeds: ["Audio/word.webm", "Audio/word.webm", "Photo.png", "Private.md", "notes.txt", "nested/Other.md"].map((link) => ({ link })),
    }),
    getFirstLinkpathDest: api.getAbstractFileByPath,
  } });
  const records: FontRecord[] = [font, { ...font, source: "url", path: undefined, url: "https://example.com/?secret" }];
  return { app, values, records, readBinary, createBinary };
}

describe("Quartz export", () => {
  it("filters subtrees on path boundaries and drops embeds exclusive to hidden notes", async () => {
    const { app, records } = setup();
    for (const path of ["Home.md", "Words/Hidden/A.md", "Wordsmith/B.md"]) {
      await app.vault.create(path, "---\npublish: true\n---\nHello");
    }
    const original = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file) => file.path === "Words/Long name.md"
      ? original(file) : { ...original(file), embeds: [] };
    const plan = await planQuartzExport(app, records, "center");
    const words = selectQuartzFiles(plan, ["Words"], ["Words/Hidden", "Fonts", "Audio"]);
    expect(words.notes.map((n) => n.path)).toEqual(["Words/Long name.md"]);
    expect(words.media.map((m) => m.path)).toEqual(["Photo.png"]);
    expect(words.fonts).toHaveLength(0);
    const others = selectQuartzFiles(plan, [], ["Words"]);
    expect(others.notes.map((n) => n.path).sort()).toEqual(["Home.md", "Wordsmith/B.md"]);
    expect(others.media).toHaveLength(0);
    expect(selectQuartzFiles(plan, ["/"], []).notes.map((n) => n.path)).toEqual(["Home.md"]);
    expect(selectQuartzFiles(plan, ["Words/Hidden"], ["Words"]).notes).toHaveLength(0);
    const byFile = selectQuartzFiles(plan, [], ["Words/Long name.md"]);
    expect(byFile.notes.map((n) => n.path)).not.toContain("Words/Long name.md");
    expect(byFile.notes.map((n) => n.path)).toContain("Words/Hidden/A.md");
  });

  it("exports only public notes, direct media, selected fonts and portable settings", async () => {
    const { app, records, values } = setup();
    const plan = await planQuartzExport(app, records, "left");
    const entries = unzipSync(await quartzArchive(app, plan));
    expect(Object.keys(entries).sort()).toEqual([
      "content/Audio/word.webm", "content/Photo.png", "content/Words/Long name.md", "content/index.md",
      "langscape-fonts/Fonts/Atlas.ttf", "langscape.json",
    ]);
    expect(strFromU8(entries["content/Words/Long name.md"])).toBe(values.get("Words/Long name.md"));
    expect(strFromU8(entries["content/index.md"])).toContain("Words/Long%20name.md");
    expect(JSON.parse(strFromU8(entries["langscape.json"]))).toEqual({
      treeAlignment: "left", fonts: [{ path: "langscape-fonts/Fonts/Atlas.ttf", alias: "Atlas",
        nickname: "at", direction: "vertical-rl", disableHeaderBold: true }],
    });
  });

  it("keeps a public homepage and never replaces an existing file", async () => {
    const { app, values, records, readBinary } = setup();
    const home = "---\npublish: true\n---\nMy home";
    await app.vault.create("Index.md", home);
    const plan = await planQuartzExport(app, records, "center");
    expect(await saveQuartzExport(app, plan, false)).toBe("langscape 2.json");
    expect(readBinary).not.toHaveBeenCalled();
    expect(values.get("langscape 2.json")).toBe(quartzSettings(plan));
    expect(JSON.parse(quartzSettings(plan)).fonts[0].path).toBe("Fonts/Atlas.ttf");
    const entries = unzipSync(await quartzArchive(app, plan));
    expect(strFromU8(entries["content/index.md"])).toBe(home);
    expect(entries["content/Index.md"]).toBeUndefined();
  });

  it("refuses to overwrite another homepage with the same Quartz URL", async () => {
    const { app, records } = setup();
    for (const name of ["index.md", "Index.md"]) await app.vault.create(name, "---\npublish: true\n---\nHome");
    const plan = await planQuartzExport(app, records, "center");
    await expect(quartzArchive(app, plan)).rejects.toThrow(/More than one public note/);
  });

  it.each(["publish: false", "publish: 'true'", "publish: true\ndraft: true", "publish: true\nprivate: true"])(
    "checks the actual Markdown if cached metadata is stale: %s", async (header) => {
      const { app, records, values, createBinary } = setup();
      const plan = await planQuartzExport(app, records, "center");
      values.set(plan.notes[0].path, `---\n${header}\n---\nSecret`);
      await expect(saveQuartzExport(app, plan, true)).rejects.toThrow(/changed/);
      expect(createBinary).not.toHaveBeenCalled();
    }
  );

  it("rejects changed selections and oversized archives before reading the files", async () => {
    const { app, records, readBinary } = setup();
    const plan = await planQuartzExport(app, records, "center");
    plan.notes[0].file.stat.mtime++;
    await expect(quartzArchive(app, plan)).rejects.toThrow(/changed/);
    plan.media[0].size = MAX_EXPORT_BYTES + 1;
    await expect(quartzArchive(app, plan)).rejects.toThrow(/64 MiB/);
    expect(readBinary).not.toHaveBeenCalled();
  });

  it("defaults to no fonts and honors explicit selection in the modal", async () => {
    const { app, records, createBinary } = setup();
    const modal = new QuartzExportModal(app, records, "center");
    document.body.appendChild(modal.contentEl);
    await modal.onOpen();
    const box = modal.contentEl.querySelector("input")!;
    expect(box.checked).toBe(false);
    box.click();
    modal.contentEl.querySelector<HTMLButtonElement>("button.mod-cta")!.click();
    await vi.waitFor(() => expect(createBinary).toHaveBeenCalledOnce());
    const [name, bytes] = createBinary.mock.calls[0];
    expect(name).toBe("langscape-quartz.zip");
    expect(unzipSync(new Uint8Array(bytes))["langscape-fonts/Fonts/Atlas.ttf"]).toBeDefined();
    modal.contentEl.remove();
  });

  it("discovers .base, .phonstats, .lash, and .lsc views, defaults linked ones on in the modal, and respects exclusions", async () => {
    const { app, records, createBinary } = setup();
    await app.vault.create("Dictionary.base", "views:\n  - type: table\n    name: Words\n");
    await app.vault.create("Stats/Velari.phonstats", '{"inputs":[{"kind":"text","value":"aba"}]}');
    await app.vault.create("Scripts/Evolve.lash", '"apa" > Changes/Shift.lsc > print\n');
    await app.vault.create("Changes/Shift.lsc", "lenition:\n  p => b\n");
    const origCache = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file: TFile) => ({
      ...origCache(file),
      links: (file.path === "Words/Long name.md" ? [{ link: "Dictionary.base" }] : []) as never,
    });

    const plan = await planQuartzExport(app, records, "center");
    expect(plan.views.map((v) => `${v.path}:${v.referenced}`).sort()).toEqual([
      "Changes/Shift.lsc:false",
      "Dictionary.base:true",
      "Scripts/Evolve.lash:false",
      "Stats/Velari.phonstats:false",
    ]);

    // Exclusion always removes matching views
    const excluded = selectQuartzFiles(plan, [], ["Scripts", "Changes"]);
    expect(excluded.views.map((v) => v.path).sort()).toEqual(["Dictionary.base", "Stats/Velari.phonstats"]);

    // Modal starts with linked Dictionary.base checked and unlinked files unchecked
    const modal = new QuartzExportModal(app, records, "center");
    document.body.appendChild(modal.contentEl);
    await modal.onOpen();
    const checkboxes = [...modal.contentEl.querySelectorAll<HTMLInputElement>("input[type=checkbox]")];
    const checkedLabels = checkboxes
      .filter((c) => c.checked)
      .map((c) => c.parentElement?.textContent ?? "");
    expect(checkedLabels.some((t) => t.includes("Dictionary.base"))).toBe(true);
    expect(checkedLabels.some((t) => t.includes("Scripts/Evolve.lash"))).toBe(false);

    // Opt in Stats/Velari.phonstats and export ZIP
    const statsBox = checkboxes.find((c) => c.parentElement?.textContent?.includes("Stats/Velari.phonstats"))!;
    statsBox.click();
    modal.contentEl.querySelector<HTMLButtonElement>("button.mod-cta")!.click();
    await vi.waitFor(() => expect(createBinary).toHaveBeenCalledOnce());
    const entries = unzipSync(new Uint8Array(createBinary.mock.calls[0][1]));
    expect(entries["content/Dictionary.base"]).toBeDefined();
    expect(entries["content/Stats/Velari.phonstats"]).toBeDefined();
    expect(entries["content/Scripts/Evolve.lash"]).toBeUndefined();
    modal.contentEl.remove();
  });
});
