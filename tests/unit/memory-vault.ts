import { TFile, TFolder, type App } from "obsidian";
import { vi } from "vitest";

/** Keep the vault index and the adapter distinct so an unindexed file can exist. */
export function vault(files: Record<string, string>, hidden: string[] = []) {
  const root = makeFolder("/");
  const values = new Map(Object.entries(files));
  const adapterValues = new Map<string, string>();
  const adapterDirs = new Set<string>();
  const entries = new Map<string, TFile | TFolder>([["/", root]]);
  const folders = new Set<string>(["/"]);
  const parentPath = (name: string) => name.slice(0, Math.max(0, name.lastIndexOf("/"))) || "/";
  const addFolder = (name: string): TFolder => {
    if (folders.has(name)) return entries.get(name) as TFolder;
    const parent = addFolder(parentPath(name));
    const target = Object.assign(makeFolder(name), { parent });
    folders.add(name);
    entries.set(name, target);
    parent.children.push(target);
    return target;
  };
  const addFile = (name: string, content: string) => {
    if (values.has(name) && entries.has(name) || hidden.includes(name)) throw new Error("Already exists");
    const parent = addFolder(parentPath(name));
    const file = Object.assign(new (TFile as unknown as new (path: string) => TFile)(name), { parent });
    parent.children.push(file);
    entries.set(name, file);
    values.set(name, content);
    return file;
  };
  for (const [name, content] of values) addFile(name, content);
  const removeEntry = (entry: TFile | TFolder) => {
    entries.delete(entry.path);
    values.delete(entry.path);
    folders.delete(entry.path);
    if (entry.parent) {
      entry.parent.children = entry.parent.children.filter((child) => child !== entry);
    }
  };
  const app = {
    fileManager: {
      trashFile: vi.fn(async (entry: TFile | TFolder) => {
        removeEntry(entry);
        return true;
      }),
    },
    vault: {
    getRoot: () => root,
    getAbstractFileByPath: (path: string) => entries.get(path) ?? null,
    read: vi.fn(async (file: TFile) => values.get(file.path)!),
    create: vi.fn(async (name: string, content: string) => addFile(name, content)),
    process: vi.fn(async (file: TFile, update: (before: string) => string) => {
      const result = update(values.get(file.path)!);
      values.set(file.path, result);
      return result;
    }),
    modify: vi.fn(async (file: TFile, content: string) => { values.set(file.path, content); }),
    delete: vi.fn(async (entry: TFile | TFolder) => { removeEntry(entry); }),
    createFolder: vi.fn(async (name: string) => addFolder(name)),
    adapter: {
      exists: async (name: string) =>
        entries.has(name) || hidden.includes(name) || adapterValues.has(name) ||
        adapterDirs.has(name) || folders.has(name) || name === "/",
      read: async (name: string) => {
        if (adapterValues.has(name)) return adapterValues.get(name)!;
        if (values.has(name)) return values.get(name)!;
        throw new Error(`Missing ${name}`);
      },
      write: async (name: string, data: string) => { adapterValues.set(name, data); },
      mkdir: async (name: string) => { adapterDirs.add(name); },
      stat: async (name: string) =>
        hidden.includes(name) || adapterValues.has(name) ? { type: "file" } : null,
    },
  } };
  return { app: app as unknown as App, api: app.vault, values };
}

function makeFolder(name: string): TFolder {
  return new (TFolder as unknown as new (path: string) => TFolder)(name);
}
