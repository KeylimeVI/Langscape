import { FileSystemAdapter, normalizePath, type App, type TFile } from "obsidian";
import { assertRecipeFolder } from "../recipes/paths";
import { checkOutputFolder, writableNoteAt } from "../recipes/runner";
import { ensureVaultFolder, getVaultDisk, listVaultFiles } from "../utils/vault";
import { evaluateLash, type LashHost } from "./engine";

export interface LashPreview {
  writes: { path: string; before: string | null; after: string }[];
  output: string[];
  commit(): Promise<void>;
}

function parent(path: string): string {
  return path.slice(0, Math.max(0, path.lastIndexOf("/"))) || "/";
}

function validatePath(path: string, configDir: string) {
  const invalid = path.split("/").some(part => !part || part.startsWith(".") || part.trim() !== part ||
    part.endsWith(".") || part.toLowerCase() === configDir?.toLowerCase() ||
    /[<>:"\\|?*\x00-\x1f\x7f]/.test(part) || /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i.test(part));
  if (invalid || normalizePath(path) !== path) throw new Error(`Invalid vault path '${path}'.`);
}

/** Plan against a snapshot. Nothing in a script can commit its own writes. */
export async function previewLash(app: App, source: string, args: string[], apply: LashHost["apply"]): Promise<LashPreview> {
  const { vault } = app;
  const disk = await getVaultDisk(vault);
  if (vault.adapter instanceof FileSystemAdapter && !disk) throw new Error("Cannot verify vault file paths.");
  const files = await listVaultFiles(vault, f => /^(md|lsc)$/i.test(f.extension));
  const index = new Map(files.map(file => [file.path, file]));
  const reads = new Map<string, string>();
  async function readCurrent(path: string, file: TFile) {
    if (disk) {
      await assertRecipeFolder(disk, parent(path));
      if (!(await disk.stat(path))?.isFile()) throw new Error(`Not an ordinary file: ${path}`);
    }
    if (file.path !== path || vault.getAbstractFileByPath(path) !== file) throw new Error(`File moved: ${path}`);
    return vault.read(file);
  }
  const plan = await evaluateLash(source, args, {
    files: [...index.keys()], apply,
    async read(path) {
      validatePath(path, vault.configDir);
      const file = index.get(path);
      if (!file) throw new Error(`No accessible vault file at '${path}'.`);
      if (!reads.has(path)) reads.set(path, await readCurrent(path, file));
      return reads.get(path)!;
    },
  });

  const writes: LashPreview["writes"] = [];
  const key = (path: string) => path.normalize("NFC").toLowerCase();
  const claimed = new Set<string>();
  for (const path of plan.writes.keys()) {
    validatePath(path, vault.configDir);
    if (!/\.md$/i.test(path)) throw new Error(`Lash can only write .md files: ${path}`);
    if (claimed.has(key(path))) throw new Error(`Conflicting output paths: ${path}`);
    claimed.add(key(path));
  }
  async function destination(path: string) {
    const folder = parent(path);
    await checkOutputFolder(app, folder, disk);
    const file = await writableNoteAt(app, path, disk);
    if (file && file.path !== path) throw new Error(`Destination aliases ${file.path}.`);
    return file;
  }
  for (const [path, after] of plan.writes) {
    for (let dir = parent(path); dir !== "/"; dir = parent(dir)) {
      if (claimed.has(key(dir))) throw new Error(`Output is also a folder: ${dir}`);
    }
    const file = await destination(path);
    const before = file ? await vault.read(file) : null;
    if (before !== after) writes.push({ path, before, after });
  }

  let started = false;
  return {
    output: plan.output, writes,
    async commit() {
      if (started) throw new Error("Preview already applied. Preview again.");
      started = true;
      function changed(path: string): never { throw new Error(`${path} changed since preview. Preview again.`); }
      // Preflight the whole set, then check again at the actual write to avoid clobbering edits.
      for (const [path, original] of reads) {
        if (await readCurrent(path, index.get(path)!) !== original) changed(path);
      }
      for (const { path, before } of writes) {
        const file = await destination(path);
        if ((file ? await vault.read(file) : null) !== before) changed(path);
      }
      let written = 0;
      try {
        for (const { path, before, after } of writes) {
          const file = await destination(path);
          if (file) {
            await vault.process(file, current => current === before && file.path === path ? after : changed(path));
          } else {
            if (before !== null) changed(path);
            await ensureVaultFolder(app, parent(path));
            if (await destination(path)) changed(path);
            await vault.create(path, after);
          }
          written++;
        }
      } catch (error) {
        throw new Error(`${written} of ${writes.length} files written. ${error instanceof Error ? error.message : error}`);
      }
    },
  };
}
