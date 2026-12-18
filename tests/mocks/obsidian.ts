/* Minimal Obsidian API stand-in for unit tests. */
import { vi } from "vitest";

export const editorLivePreviewField = undefined;

export class Component {
  load(): void {}
  onload(): void {}
  unload(): void {}
  onunload(): void {}
  addChild<T>(child: T): T {
    return child;
  }
  register(): void {}
  registerEvent(): void {}
  registerDomEvent(): void {}
  registerInterval(): number {
    return 0;
  }
}

export class Menu {
  items: any[] = [];
  addItem(callback: (item: any) => any): this {
    const item: any = {
      setTitle: (title: string) => {
        item.title = title;
        return item;
      },
      setIcon: (icon: string) => {
        item.icon = icon;
        return item;
      },
      setChecked: (checked: boolean) => {
        item.checked = checked;
        return item;
      },
      setDisabled: (disabled: boolean) => {
        item.disabled = disabled;
        return item;
      },
      setWarning: () => item,
      setIsLabel: () => item,
      setSection: (section: string) => {
        item.section = section;
        return item;
      },
      setSubmenu: () => {
        if (!item.submenu) item.submenu = new Menu();
        return item.submenu;
      },
      onClick: (handler: () => void) => {
        item.handler = handler;
        return item;
      },
    };
    this.items.push(item);
    callback(item);
    return this;
  }
  addSeparator(): this {
    this.items.push("separator");
    return this;
  }
  showAtMouseEvent(): this {
    return this;
  }
  showAtPosition(): this {
    return this;
  }
  hide(): this {
    return this;
  }
}

export class Notice {
  constructor(public message: string, public timeout?: number) {}
}

export const Platform = {
  isDesktop: true,
  isDesktopApp: true,
  isMobile: false,
  isMobileApp: false,
};

export class TFile {
  path: string;
  name: string;
  extension: string;
  basename: string;
  parent: TFolder | null = null;
  stat = { mtime: 0, ctime: 0, size: 0 };
  constructor(path: string) {
    this.path = path;
    const name = path.split("/").pop() ?? path;
    this.name = name;
    this.extension = name.includes(".") ? name.split(".").pop()!.toLowerCase() : "";
    this.basename = name.replace(/\.[^.]+$/, "");
  }
}

export class TFolder {
  children: Array<TFile | TFolder> = [];
  parent: TFolder | null = null;
  constructor(public path: string) {}
  isRoot(): boolean {
    return this.path === "/";
  }
}

export class FileSystemAdapter {
  constructor(private readonly base = "/vault") {}
  getBasePath(): string {
    return this.base;
  }
  getResourcePath(path: string): string {
    return `app://local/${path}`;
  }
  async exists(): Promise<boolean> {
    return false;
  }
  async read(): Promise<string> {
    throw new Error("not implemented");
  }
  async write(): Promise<void> {
    throw new Error("not implemented");
  }
}

export class Plugin extends Component {
  app: any;
  manifest: any;
  constructor(app: any, manifest: any) {
    super();
    this.app = app;
    this.manifest = manifest;
  }
  async loadData(): Promise<any> {
    return {};
  }
  async saveData(): Promise<void> {}
  addRibbonIcon(): HTMLElement {
    return document.createElement("div");
  }
  addCommand(): void {}
  addSettingTab(): void {}
  registerView(): void {}
  registerExtensions(): void {}
  registerMarkdownPostProcessor(): void {}
  registerMarkdownCodeBlockProcessor(): void {}
  registerEditorExtension(): void {}
  registerEvent(): void {}
  registerDomEvent(): void {}
  registerInterval(): number {
    return 0;
  }
}

export class PluginSettingTab {
  containerEl: HTMLElement;
  settingItems: any[] = [];
  private cleanups: Array<() => void> = [];
  constructor(public app: any, public plugin: any) {
    this.containerEl = document.createElement("div");
  }
  getSettingDefinitions(): any[] {
    return [];
  }
  update(): void {}
  getControlValue(_key: string): unknown {
    return undefined;
  }
  setControlValue(_key: string, _value: unknown): void | Promise<void> {}
  display(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
    this.containerEl.empty();
    const renderItems = (items: any[]): void => {
      for (const item of items) {
        if (!item) continue;
        if (item.type === "group" && Array.isArray(item.items)) {
          renderItems(item.items);
          continue;
        }
        const setting = new Setting(this.containerEl);
        const cleanup = item.render?.(setting);
        if (typeof cleanup === "function") this.cleanups.push(cleanup);
      }
    };
    renderItems(this.getSettingDefinitions());
  }
  hide(): void {
    for (const cleanup of this.cleanups.splice(0)) cleanup();
  }
}

export class Modal {
  containerEl: HTMLElement;
  contentEl: HTMLElement;
  constructor(public app: any) {
    this.containerEl = document.createElement("div");
    this.contentEl = document.createElement("div");
  }
  open(): void {
    this.onOpen();
  }
  close(): void {
    this.onClose();
  }
  onOpen(): void {}
  onClose(): void {}
}

export class ItemView extends Component {
  contentEl: HTMLElement;
  containerEl: HTMLElement;
  constructor(public leaf: any) {
    super();
    this.containerEl = document.createElement("div");
    this.contentEl = document.createElement("div");
  }
  getViewType(): string {
    return "test";
  }
  getDisplayText(): string {
    return "Test";
  }
  getIcon(): string {
    return "file";
  }
  addAction(): HTMLElement {
    return document.createElement("div");
  }
  onOpen(): void {}
  onClose(): void {}
}

export class TextFileView extends ItemView {
  data = "";
  file: TFile | null = null;
  requestSave = vi.fn();
  getViewData(): string {
    return this.data;
  }
  setViewData(data: string): void {
    this.data = data;
  }
  clear(): void {
    this.data = "";
  }
  async save(): Promise<void> {}
}

export class Setting {
  settingEl: HTMLElement;
  infoEl: HTMLElement;
  controlEl: HTMLElement;
  constructor(public containerEl: HTMLElement) {
    this.settingEl = containerEl.createDiv({ cls: "setting-item" });
    this.infoEl = this.settingEl.createDiv({ cls: "setting-item-info" });
    this.controlEl = this.settingEl.createDiv({ cls: "setting-item-control" });
  }
  setName(): this {
    return this;
  }
  setDesc(): this {
    return this;
  }
  setHeading(): this {
    return this;
  }
  setClass(): this {
    return this;
  }
  setDisabled(): this {
    return this;
  }
  addText(cb: (text: any) => any): this {
    cb(chainableText());
    return this;
  }
  addTextArea(cb: (text: any) => any): this {
    cb(chainableText());
    return this;
  }
  addToggle(cb: (toggle: any) => any): this {
    cb(chainable());
    return this;
  }
  addButton(cb: (button: any) => any): this {
    cb(chainable());
    return this;
  }
  addDropdown(cb: (dropdown: any) => any): this {
    cb(chainable());
    return this;
  }
  addExtraButton(cb: (button: any) => any): this {
    cb(chainable());
    return this;
  }
}

function chainable(): any {
  const value: any = {
    setValue: () => value,
    getValue: () => "",
    onChange: () => value,
    setButtonText: () => value,
    setCta: () => value,
    removeCta: () => value,
    setWarning: () => value,
    setDestructive: () => value,
    setIcon: () => value,
    setTooltip: () => value,
    setPlaceholder: () => value,
    setDisabled: () => value,
    setLimits: () => value,
    setDynamicTooltip: () => value,
    setInstant: () => value,
    onClick: () => value,
    addOption: () => value,
    addOptions: () => value,
  };
  return value;
}

function chainableText(): any {
  const value = chainable();
  value.inputEl = document.createElement("input");
  value.setPlaceholder = () => value;
  value.setValue = () => value;
  value.onChange = () => value;
  return value;
}

export class MarkdownView {
  editor: any;
  file: TFile | null = null;
}

export async function requestUrl(): Promise<any> {
  throw new Error("requestUrl is not available in unit tests");
}

export function setIcon(el?: HTMLElement, icon?: string): void {
  if (el && icon) el.dataset.icon = icon;
}

let mockLanguage: string | null = null;

export function setMockLanguage(language: string | null): void {
  mockLanguage = language;
}

export function getLanguage(): string {
  if (mockLanguage !== null) return mockLanguage;
  try {
    const stored = globalThis.localStorage?.getItem("language");
    if (stored && stored.trim()) return stored.trim();
  } catch {
    // Ignore storage errors in non-DOM test environments.
  }
  return "en";
}

export const moment = {
  locale: () => getLanguage(),
};

export const MarkdownRenderer = {
  async render(): Promise<void> {},
};

export function normalizePath(path: string): string {
  return path
    .replace(/\\/g, "/")
    .replace(/\/+/g, "/")
    .replace(/^\.\//, "")
    .replace(/\/$/, "");
}

/**
 * Tiny YAML subset parser used by tests: nested maps, lists of scalars,
 * quoted strings, booleans, numbers and inline arrays.
 */
export function parseYaml(source: string): unknown {
  const lines = source.replace(/\r/g, "").split("\n");
  const meaningful = lines.filter((line) => line.trim() && !line.trim().startsWith("#"));
  if (meaningful.length === 0) return null;

  const root: Record<string, unknown> = {};
  const stack: Array<{ indent: number; value: any }> = [{ indent: -1, value: root }];

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const indent = line.match(/^\s*/)?.[0].length ?? 0;
    const trimmed = line.trim();

    while (stack.length > 1 && indent <= stack[stack.length - 1].indent) stack.pop();
    const parent = stack[stack.length - 1].value;

    if (trimmed.startsWith("- ")) {
      if (!Array.isArray(parent)) continue;
      parent.push(parseScalar(trimmed.slice(2)));
      continue;
    }

    const colon = trimmed.indexOf(":");
    if (colon < 0) continue;
    const key = trimmed.slice(0, colon).trim();
    const rest = trimmed.slice(colon + 1).trim();
    if (!rest) {
      const nextLine = lines.slice(i + 1).find((candidate) => candidate.trim());
      const isList = nextLine?.trim().startsWith("- ");
      const value: any = isList ? [] : {};
      parent[key] = value;
      stack.push({ indent, value });
    } else {
      parent[key] = parseScalar(rest);
    }
  }

  return root;
}

function parseScalar(value: string): unknown {
  const trimmed = value.trim();
  if (trimmed.startsWith("[") && trimmed.endsWith("]")) {
    return trimmed
      .slice(1, -1)
      .split(",")
      .map((item) => parseScalar(item))
      .filter((item) => item !== "");
  }
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    if (trimmed.startsWith('"')) {
      try {
        return JSON.parse(trimmed);
      } catch {
        return trimmed.slice(1, -1);
      }
    }
    return trimmed.slice(1, -1);
  }
  if (/^(true|false)$/i.test(trimmed)) return trimmed.toLowerCase() === "true";
  if (/^-?\d+(?:\.\d+)?$/.test(trimmed)) return Number(trimmed);
  if (trimmed === "null" || trimmed === "~") return null;
  return trimmed;
}

export function stringifyYaml(value: unknown): string {
  return Object.entries(value as Record<string, unknown>)
    .map(([key, entry]) => `${key}: ${JSON.stringify(entry)}`)
    .join("\n");
}
