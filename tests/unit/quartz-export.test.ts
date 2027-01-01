// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { type TFile } from "obsidian";
import { strFromU8, strToU8, unzipSync } from "fflate";
import type { FontRecord } from "../../src/fonts/css";
import {
  MAX_EXPORT_BYTES, planQuartzExport, quartzArchive, quartzSettings, readPublishConfig, saveQuartzExport,
  isPathVisible, ruleMatchDepth, selectQuartzFiles, selectVisibleQuartzFiles, writePublishConfig,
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
  it("includes every portable file by default and filters exact files or folders", async () => {
    const { app, records } = setup();
    for (const path of ["Home.md", "Words/Hidden/A.md", "Wordsmith/B.md"]) {
      await app.vault.create(path, "# Hello");
    }
    const original = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file) => file.path === "Words/Long name.md"
      ? original(file) : { ...original(file), embeds: [] };
    const plan = await planQuartzExport(app, records, "center");
    const words = selectQuartzFiles(plan, ["Words"], ["Words/Hidden", "Fonts", "Audio"]);
    expect(words.notes.map((n) => n.path)).toEqual(["Words/Long name.md"]);
    expect(words.media).toHaveLength(0);
    expect(words.fonts).toHaveLength(0);
    const others = selectQuartzFiles(plan, [], ["Words"]);
    expect(others.notes.map((n) => n.path)).not.toContain("Words/Long name.md");
    expect(others.notes.map((n) => n.path)).toContain("Home.md");
    expect(others.media.map((m) => m.path).sort()).toEqual(["Audio/other.mp3", "Audio/word.webm", "Photo.png"]);
    expect(selectQuartzFiles(plan, ["/"], []).notes.map((n) => n.path)).not.toContain("Words/Long name.md");
    expect(selectQuartzFiles(plan, ["Words/Hidden"], ["Words"]).notes).toHaveLength(0);
    const byFile = selectQuartzFiles(plan, [], ["Words/Long name.md"]);
    expect(byFile.notes.map((n) => n.path)).not.toContain("Words/Long name.md");
    expect(byFile.notes.map((n) => n.path)).toContain("Words/Hidden/A.md");
    expect(selectQuartzFiles(plan, [], ["Words/"]).notes.map((n) => n.path)).not.toContain("Words/Long name.md");
  });

  it("exports every note, media file, font and asset without publish opt-in", async () => {
    const { app, records, values } = setup();
    const plan = await planQuartzExport(app, records, "left");
    const entries = unzipSync(await quartzArchive(app, plan));
    expect(Object.keys(entries).sort()).toEqual([
      "content/Audio/other.mp3", "content/Audio/word.webm", "content/Draft.md",
      "content/Fonts/Other.ttf", "content/Photo.png", "content/Private.md", "content/String.md",
      "content/Words/Long name.md", "content/index.md", "content/notes.txt",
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

  it("reads legacy exclusions and round-trips the homepage and property visibility", async () => {
    const { app } = setup();
    expect(await readPublishConfig(app)).toEqual({ exclude: [] });
    await app.vault.adapter.write(".langscape/publish.json", JSON.stringify({ exclude: { folders: ["Private"] } }));
    expect(await readPublishConfig(app)).toEqual({ exclude: ["Private/"] });
    await writePublishConfig(app, {
      exclude: ["Private/", "Notes/secret.md", "Fonts/"],
      homepage: "Words/Long name.md",
      showProperties: false,
    });
    expect(await readPublishConfig(app)).toEqual({
      exclude: ["Fonts/", "Notes/secret.md", "Private/"],
      homepage: "Words/Long name.md",
      showProperties: false,
    });
  });

  it("keeps a chosen nested homepage at its original path and never exports an excluded choice", async () => {
    const { app, records, values } = setup();
    await app.vault.create("index.md", "# Conventional homepage");
    const plan = await planQuartzExport(app, records, "left");
    const homepage = "Words/Long name.md";
    const entries = unzipSync(await quartzArchive(app, plan, undefined, undefined, { homepage, showProperties: false }));
    expect(JSON.parse(strFromU8(entries["langscape.json"]))).toMatchObject({ homepage, showProperties: false });
    expect(strFromU8(entries[`content/${homepage}`])).toBe(values.get(homepage));
    expect(strFromU8(entries["content/index.md"])).toBe("# Conventional homepage");

    const filtered = selectQuartzFiles(plan, [], ["Words/"]);
    const fallback = unzipSync(await quartzArchive(app, filtered, undefined, undefined, { homepage }));
    expect(JSON.parse(strFromU8(fallback["langscape.json"]))).not.toHaveProperty("homepage");
    expect(fallback[`content/${homepage}`]).toBeUndefined();
    expect(strFromU8(fallback["content/index.md"])).toBe("# Conventional homepage");
  });

  it("rejects changed selections and oversized archives before reading the files", async () => {
    const { app, records, readBinary } = setup();
    const plan = await planQuartzExport(app, records, "center");
    plan.notes[0].file.stat.mtime++;
    await expect(quartzArchive(app, plan)).rejects.toThrow(/changed/);
    plan.media[0].size = MAX_EXPORT_BYTES + 1;
    await expect(quartzArchive(app, plan)).rejects.toThrow(/64 MiB/);
    expect(readBinary).not.toHaveBeenCalled();
  });

  it("includes all fonts and respects hidden publish.json exclusions in the modal", async () => {
    const { app, records, createBinary } = setup();
    await writePublishConfig(app, { exclude: ["Audio/", "Private.md"] });
    const modal = new QuartzExportModal(app, records, "center");
    document.body.appendChild(modal.contentEl);
    await modal.onOpen();
    expect(modal.contentEl.querySelector("input")).toBeNull();
    modal.contentEl.querySelector<HTMLButtonElement>("button.mod-cta")!.click();
    await vi.waitFor(() => expect(createBinary).toHaveBeenCalledOnce());
    const [name, bytes] = createBinary.mock.calls[0];
    expect(name).toBe("langscape-quartz.zip");
    const entries = unzipSync(new Uint8Array(bytes));
    expect(entries["langscape-fonts/Fonts/Atlas.ttf"]).toBeDefined();
    expect(entries["content/Fonts/Other.ttf"]).toBeDefined();
    expect(entries["content/Private.md"]).toBeUndefined();
    expect(entries["content/Audio/other.mp3"]).toBeUndefined();
    modal.contentEl.remove();
  });

  it("discovers .base, .phonstats, .lash, and .lsc views and respects exclusions in the modal", async () => {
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

    await writePublishConfig(app, { exclude: ["Scripts/", "Changes/"] });
    const modal = new QuartzExportModal(app, records, "center");
    document.body.appendChild(modal.contentEl);
    await modal.onOpen();
    expect(modal.contentEl.querySelectorAll("input[type=checkbox]")).toHaveLength(0);
    modal.contentEl.querySelector<HTMLButtonElement>("button.mod-cta")!.click();
    await vi.waitFor(() => expect(createBinary).toHaveBeenCalledOnce());
    const entries = unzipSync(new Uint8Array(createBinary.mock.calls[0][1]));
    expect(entries["content/Dictionary.base"]).toBeDefined();
    expect(entries["content/Stats/Velari.phonstats"]).toBeDefined();
    expect(entries["content/Scripts/Evolve.lash"]).toBeUndefined();
    modal.contentEl.remove();
  });

  it("skips Excalidraw, Canvas, runner-incompatible paths, and malformed phonstats instead of breaking the export", async () => {
    const { app, records } = setup();
    await app.vault.create("Drawing.excalidraw.md", "---\nexcalidraw-plugin: parsed\n---\n%%drawing%%");
    await app.vault.create("Raw.excalidraw", '{"type":"excalidraw"}');
    await app.vault.create("Board.canvas", '{"nodes":[]}');
    await app.vault.create("Tagged.md", "# Excalidraw note");
    await app.vault.create("What is this?.md", "# Question");
    await app.vault.create("100% done.md", "# Percent");
    await app.vault.create("Notes #1.md", "# Hash");
    await app.vault.create("Dr./Note.md", "# Trailing dot");
    await app.vault.create("Broken.phonstats", "not valid json");
    const origCache = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file: TFile) => file.path === "Tagged.md"
      ? { frontmatter: { "excalidraw-plugin": "parsed" } }
      : origCache(file);

    const plan = await planQuartzExport(app, records, "left");
    const plannedPaths = [
      ...plan.notes, ...plan.media, ...plan.views, ...plan.fonts, ...plan.assets,
    ].map((item) => item.path);
    expect(plannedPaths).not.toContain("Drawing.excalidraw.md");
    expect(plannedPaths).not.toContain("Raw.excalidraw");
    expect(plannedPaths).not.toContain("Board.canvas");
    expect(plannedPaths).not.toContain("Tagged.md");
    expect(plannedPaths).not.toContain("What is this?.md");
    expect(plannedPaths).not.toContain("100% done.md");
    expect(plannedPaths).not.toContain("Notes #1.md");
    expect(plannedPaths).not.toContain("Dr./Note.md");

    const entries = unzipSync(await quartzArchive(app, plan));
    expect(entries["content/Words/Long name.md"]).toBeDefined();
    expect(entries["content/Broken.phonstats"]).toBeUndefined();
    expect(entries["content/Drawing.excalidraw.md"]).toBeUndefined();
  });

  it("applies deepest-match visibility rules and preserves fonts and embedded media", async () => {
    expect(ruleMatchDepth("*", "a/b.md")).toBe(0);
    expect(ruleMatchDepth("/", "Home.md")).toBe(1);
    expect(ruleMatchDepth("/", "Words/a.md")).toBe(-1);
    expect(ruleMatchDepth("Words/", "Words/a.md")).toBe(2);
    expect(ruleMatchDepth("Words/Hidden/", "Words/Hidden/ok.md")).toBe(4);
    expect(ruleMatchDepth("Words/Hidden/ok.md", "Words/Hidden/ok.md")).toBe(7);

    // Whole vault default
    expect(isPathVisible("Home.md")).toBe(true);
    expect(isPathVisible("Words/a.md", ["*"])).toBe(true);
    expect(isPathVisible("Words/a.md", [], ["Private/"])).toBe(true);
    expect(isPathVisible("Private/x.md", [], ["Private/"])).toBe(false);

    // Nothing selected
    expect(isPathVisible("Home.md", [], ["*"])).toBe(false);
    expect(isPathVisible("Words/a.md", [], ["*"])).toBe(false);

    // Single subfolder isolation
    expect(isPathVisible("Words/a.md", ["Words/"], [])).toBe(true);
    expect(isPathVisible("Other/b.md", ["Words/"], [])).toBe(false);
    expect(isPathVisible("Home.md", ["Words/"], [])).toBe(false);

    // Deep include inside exclude
    expect(isPathVisible("Words/a.md", ["Words/", "Words/Hidden/ok.md"], ["Words/Hidden/"])).toBe(true);
    expect(isPathVisible("Words/Hidden/bad.md", ["Words/", "Words/Hidden/ok.md"], ["Words/Hidden/"])).toBe(false);
    expect(isPathVisible("Words/Hidden/ok.md", ["Words/", "Words/Hidden/ok.md"], ["Words/Hidden/"])).toBe(true);

    const { app, records } = setup();
    await app.vault.create("ConlangB/Grammar.md", "# Other conlang");
    await app.vault.create("Words/Hidden/ok.md", "# Allowed");
    await app.vault.create("Words/Hidden/bad.md", "# Hidden");
    const origCache = app.metadataCache.getFileCache;
    app.metadataCache.getFileCache = (file: TFile) => file.path === "Words/Long name.md"
      ? { ...origCache(file), embeds: [{ link: "Audio/word.webm" }] as never }
      : { ...origCache(file), embeds: [] };
    const plan = await planQuartzExport(app, records, "center");

    // Nothing selected drops notes, views, media, fonts, and assets
    const empty = selectVisibleQuartzFiles(plan, [], ["*"]);
    expect(empty.notes).toHaveLength(0);
    expect(empty.media).toHaveLength(0);
    expect(empty.fonts).toHaveLength(0);
    expect(empty.assets).toHaveLength(0);

    // Subfolder include isolates notes while preserving embedded media and registered vault fonts
    const scoped = selectVisibleQuartzFiles(
      plan,
      ["Words/", "Words/Hidden/ok.md"],
      ["Words/Hidden/"],
    );
    expect(scoped.notes.map((n) => n.path).sort()).toEqual([
      "Words/Hidden/ok.md",
      "Words/Long name.md",
    ]);
    expect(scoped.media.map((m) => m.path)).toEqual(["Audio/word.webm"]);
    expect(scoped.fonts.map((f) => f.path)).toEqual(["Fonts/Atlas.ttf"]);
    expect(scoped.assets).toHaveLength(0);

    // Explicit exclusion removes fonts and embedded media
    const noFontsOrAudio = selectVisibleQuartzFiles(
      plan,
      ["Words/"],
      ["Fonts/", "Audio/"],
    );
    expect(noFontsOrAudio.notes.map((n) => n.path).sort()).toEqual([
      "Words/Hidden/bad.md",
      "Words/Hidden/ok.md",
      "Words/Long name.md",
    ]);
    expect(noFontsOrAudio.fonts).toHaveLength(0);
    expect(noFontsOrAudio.media).toHaveLength(0);

    // exclude: ["*"] combined with subfolder include still keeps fonts and embedded media
    const starExcludeWithInclude = selectVisibleQuartzFiles(plan, ["Words/"], ["*"]);
    expect(starExcludeWithInclude.notes.map((n) => n.path).sort()).toEqual([
      "Words/Hidden/bad.md",
      "Words/Hidden/ok.md",
      "Words/Long name.md",
    ]);
    expect(starExcludeWithInclude.media.map((m) => m.path)).toEqual(["Audio/word.webm"]);
    expect(starExcludeWithInclude.fonts.map((f) => f.path)).toEqual(["Fonts/Atlas.ttf"]);
  });
});
