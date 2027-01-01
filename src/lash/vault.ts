import { FileSystemAdapter, normalizePath, type App, type TFile } from "obsidian";
import { assertRecipeFolder } from "../recipes/paths";
import { checkOutputFolder, writableNoteAt } from "../recipes/runner";
import { ensureVaultFolder, getVaultDisk, listVaultFiles } from "../utils/vault";
import { evaluateLash, type LashHost } from "./engine";

export interface LashWrite {
  path: string;
  before: string | null;
  after: string;
}

export interface LashPreview {
  writes: LashWrite[];
  output: string[];
  readonly canUndo: boolean;
  readonly appliedWrites: readonly LashWrite[];
  commit(): Promise<void>;
  undo(): Promise<LashWrite[]>;
}

function parent(path: string): string {
  return path.slice(0, Math.max(0, path.lastIndexOf("/"))) || "/";
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

function validatePath(path: string, configDir: string) {
  const invalid = path.split("/").some(part => !part || part.startsWith(".") || part.trim() !== part ||
    part.endsWith(".") || part.toLowerCase() === configDir?.toLowerCase() ||
    hasControlChar(part) || /[<>:"\\|?*]/.test(part) || /^(con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³]) *(?:\.|$)/i.test(part));
  if (invalid || normalizePath(path) !== path) throw new Error(`Invalid vault path '${path}'.`);
}

/** Plan against a snapshot. Nothing in a script can commit its own writes. */
export async function previewLash(
  app: App,
  source: string,
  args: string[],
  apply: LashHost["apply"],
  scriptPath?: string
): Promise<LashPreview> {
  const { vault } = app;
  const disk = await getVaultDisk(vault);
  if (vault.adapter instanceof FileSystemAdapter && !disk) throw new Error("Cannot verify vault file paths.");
  const files = await listVaultFiles(vault, f => /^(md|lsc|lash)$/i.test(f.extension));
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
  const plan = await evaluateLash(
    source,
    args,
    {
      files: [...index.keys()],
      apply,
      async read(path) {
        validatePath(path, vault.configDir);
        const file = index.get(path);
        if (!file) throw new Error(`No accessible vault file at '${path}'.`);
        if (!reads.has(path)) reads.set(path, await readCurrent(path, file));
        return reads.get(path)!;
      },
    },
    { scriptPath }
  );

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
  let undone = false;
  const applied: LashWrite[] = [];
  const createdFolders: string[] = [];
  const recordedFolders = new Set<string>();

  async function recordMissingFolders(folder: string): Promise<void> {
    if (!folder || folder === "." || folder === "/") return;
    const normalized = normalizePath(folder);
    let current = "";
    for (const part of normalized.split("/")) {
      current = current ? `${current}/${part}` : part;
      if (recordedFolders.has(current)) continue;
      if (!vault.getAbstractFileByPath(current) && !(await vault.adapter.exists(current))) {
        recordedFolders.add(current);
        createdFolders.push(current);
      }
    }
  }

  return {
    output: plan.output, writes,
    get canUndo() {
      return applied.length > 0 && !undone;
    },
    get appliedWrites() {
      return applied;
    },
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
      try {
        for (const write of writes) {
          const { path, before, after } = write;
          const file = await destination(path);
          if (file) {
            await vault.process(file, current => current === before && file.path === path ? after : changed(path));
          } else {
            if (before !== null) changed(path);
            await recordMissingFolders(parent(path));
            await ensureVaultFolder(app, parent(path));
            if (await destination(path)) changed(path);
            await vault.create(path, after);
          }
          applied.push(write);
        }
      } catch (error) {
        throw new Error(`${applied.length} of ${writes.length} files written. ${error instanceof Error ? error.message : error}`);
      }
    },
    async undo() {
      if (!applied.length) throw new Error("Nothing to undo.");
      if (undone) throw new Error("Changes already undone.");
      const toUndo = [...applied].reverse();
      function changedSinceApply(path: string): never {
        throw new Error(`${path} changed since applying. Cannot undo safely.`);
      }
      // Preflight every applied file before reverting anything.
      for (const { path, after } of toUndo) {
        const file = await destination(path);
        if (!file || await vault.read(file) !== after) changedSinceApply(path);
      }
      undone = true;
      let reverted = 0;
      try {
        for (const { path, before, after } of toUndo) {
          const file = await destination(path);
          if (!file) changedSinceApply(path);
          if (before !== null) {
            await vault.process(file, current => current === after && file.path === path ? before : changedSinceApply(path));
          } else {
            if (await vault.read(file) !== after || file.path !== path) changedSinceApply(path);
            const trashed = await app.fileManager.trashFile(file);
            if (trashed === false) {
              throw new Error(`Could not move ${path} to trash.`);
            }
          }
          reverted++;
        }
        // Clean up newly created folders that are now empty, deepest first.
        for (const folderPath of [...createdFolders].reverse()) {
          try {
            if (disk) {
              const stats = await disk.stat(folderPath);
              if (!stats?.isDirectory()) continue;
            }
            const folder = vault.getAbstractFileByPath(folderPath);
            if (folder && "children" in folder && (folder as { children: unknown[] }).children.length === 0) {
              await app.fileManager.trashFile(folder);
            }
          } catch {
            // Leaving an empty folder behind is harmless if cleanup fails.
          }
        }
        return toUndo;
      } catch (error) {
        throw new Error(`${reverted} of ${toUndo.length} files undone. ${error instanceof Error ? error.message : error}`);
      }
    },
  };
}
