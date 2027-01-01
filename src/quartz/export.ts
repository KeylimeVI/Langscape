import { type App, type TFile } from "obsidian";
import { strToU8, zipSync } from "fflate";
import { isAudioFile } from "../audio/media";
import { isFontFile, type FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { listVaultFiles } from "../utils/vault";
import { CUSTOM_CSS_LIMIT, THEME_BG_LIMIT, hasCustomTheme, type SiteTheme } from "./themes";
import { formatBytes } from "./format-bytes";

export interface ThemeArchiveOptions {
  theme: SiteTheme;
  backgroundFile?: TFile;
}

const THEME_BG_EXT = /^(png|jpe?g|webp|avif|gif)$/i;

export async function listThemeBackgroundImages(app: App): Promise<TFile[]> {
  const files = await listVaultFiles(app.vault, (file) =>
    portable(file.path) && THEME_BG_EXT.test(file.extension) && file.stat.size <= THEME_BG_LIMIT
  );
  return files.sort((a, b) => a.path.localeCompare(b.path));
}

// Both input and output occupy memory until Obsidian finishes writing the ZIP.
export const MAX_EXPORT_BYTES = 64 * 1024 * 1024;

interface Source {
  file: TFile;
  path: string;
  size: number;
  mtime: number;
}

interface FontSource extends Source {
  font: FontRecord;
}

export type ViewKind = "base" | "phonstats" | "lash" | "lsc";

export interface ViewSource extends Source {
  kind: ViewKind;
  /** True when at least one eligible published note embeds or links to this file. */
  referenced: boolean;
}

export interface QuartzExport {
  notes: (Source & { embeds: TFile[]; viewRefs?: TFile[] })[];
  media: Source[];
  views: ViewSource[];
  fonts: FontSource[];
  /** Any other portable vault file, served as a downloadable asset. */
  assets: Source[];
  treeAlignment: TreeAlignment;
}

export const PUBLISH_CONFIG_PATH = ".langscape/publish.json";

export interface PublishConfig {
  exclude: string[];
  title?: string;
  homepage?: string;
  showProperties?: boolean;
}

type ArchiveOptions = Pick<PublishConfig, "homepage" | "showProperties">;

function normalizeExcludeRule(value: string): string {
  let path = value.trim().replace(/\\/g, "/");
  if (path.startsWith("./")) path = path.slice(2);
  path = path.replace(/^\/+/, "");
  return path;
}

/** A trailing slash marks a folder; otherwise the rule names a file. */
function parseExclusions(raw: unknown): string[] {
  if (raw === undefined) return [];
  if (Array.isArray(raw)) {
    if (!raw.every((item) => typeof item === "string")) throw new Error(t("publish.configInvalid"));
    return raw.map(normalizeExcludeRule).filter(Boolean);
  }
  if (raw && typeof raw === "object" && !Array.isArray(raw)) {
    const { folders, files } = raw as Record<string, unknown>;
    const isStringList = (value: unknown): value is string[] =>
      Array.isArray(value) && value.every((item) => typeof item === "string");
    if ((folders !== undefined && !isStringList(folders)) ||
        (files !== undefined && !isStringList(files))) {
      throw new Error(t("publish.configInvalid"));
    }
    return [
      ...(folders ?? []).map((folder) => {
        const normalized = normalizeExcludeRule(folder);
        return normalized && !normalized.endsWith("/") ? `${normalized}/` : normalized;
      }),
      ...(files ?? []).map(normalizeExcludeRule),
    ].filter(Boolean);
  }
  throw new Error(t("publish.configInvalid"));
}

export async function readPublishConfig(app: App): Promise<PublishConfig> {
  const adapter = app.vault.adapter;
  if (!(await adapter.exists(PUBLISH_CONFIG_PATH))) return { exclude: [] };
  try {
    const parsed: unknown = JSON.parse(await adapter.read(PUBLISH_CONFIG_PATH));
    if (Array.isArray(parsed)) return { exclude: parseExclusions(parsed) };
    if (!parsed || typeof parsed !== "object") throw new Error();
    const { exclude, title, homepage, showProperties } = parsed as Record<string, unknown>;
    if ((title !== undefined && typeof title !== "string") ||
        (homepage !== undefined && typeof homepage !== "string") ||
        (showProperties !== undefined && typeof showProperties !== "boolean")) throw new Error();
    const normalizedTitle = title?.trim();
    return {
      exclude: parseExclusions(exclude),
      ...(normalizedTitle ? { title: normalizedTitle } : {}),
      ...(homepage ? { homepage } : {}),
      ...(showProperties !== undefined ? { showProperties } : {}),
    };
  } catch {
    throw new Error(t("publish.configInvalid"));
  }
}

export async function writePublishConfig(app: App, config: PublishConfig): Promise<void> {
  const adapter = app.vault.adapter;
  const folder = PUBLISH_CONFIG_PATH.slice(0, PUBLISH_CONFIG_PATH.lastIndexOf("/"));
  if (folder && !(await adapter.exists(folder))) await adapter.mkdir(folder);
  const exclude = [...new Set(config.exclude.map(normalizeExcludeRule).filter(Boolean))].sort();
  await adapter.write(PUBLISH_CONFIG_PATH, JSON.stringify({ ...config, exclude }, null, 2) + "\n");
}

const MAX_PATH_BYTES = 768 - "langscape-fonts/".length;
const MAX_SEGMENT_BYTES = 240;
const MAX_PATH_PARTS = 31;
const MAX_MARKDOWN_BYTES = 16 * 1024 * 1024;
const MAX_VIEW_BYTES = 1_000_000;
const UNSAFE_PATH_CHARS = /[\\:?#%<>"|*]/;
const RESERVED_SEGMENT = /^(node_modules|__proto__|constructor|prototype)$/i;
const UNSUPPORTED_FILE = /(?:\.excalidraw(?:\.md)?|\.canvas)$/i;

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code <= 0x1f || code === 0x7f) return true;
  }
  return false;
}

function stripControlChars(value: string): string {
  let out = "";
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    if (code > 0x1f) out += value[i];
  }
  return out;
}

function utf8ByteLength(value: string): number {
  return strToU8(value).byteLength;
}

function portable(path: string): boolean {
  if (!path || utf8ByteLength(path) > MAX_PATH_BYTES || hasControlChar(path) || UNSAFE_PATH_CHARS.test(path)) return false;
  const parts = path.split("/");
  if (parts.length > MAX_PATH_PARTS) return false;
  return parts.every((part) =>
    part.trim().length > 0 &&
    !part.startsWith(".") &&
    !part.endsWith(".") &&
    !RESERVED_SEGMENT.test(part) &&
    utf8ByteLength(part) <= MAX_SEGMENT_BYTES
  );
}

function isUnsupportedFile(file: TFile, frontmatter?: Record<string, unknown>): boolean {
  if (UNSUPPORTED_FILE.test(file.path)) return true;
  if (file.extension.toLowerCase() === "md" && frontmatter && "excalidraw-plugin" in frontmatter) return true;
  return false;
}

function isMedia(file: TFile): boolean {
  return isAudioFile(file) || /^(png|jpe?g|gif|webp|avif|bmp)$/i.test(file.extension);
}

export function viewKind(file: TFile): ViewKind | null {
  const ext = file.extension.toLowerCase();
  if (ext === "base" || ext === "phonstats" || ext === "lash" || ext === "lsc") return ext;
  return null;
}

function snapshot(file: TFile): Source {
  return { file, path: file.path, size: file.stat.size, mtime: file.stat.mtime };
}

export async function planQuartzExport(
  app: App, records: FontRecord[], treeAlignment: TreeAlignment
): Promise<QuartzExport> {
  const files = await listVaultFiles(app.vault, (file) =>
    portable(file.path)
  );
  const notes: QuartzExport["notes"] = [];
  const fonts: FontSource[] = [];
  const localFonts = new Map(records.filter((r) => r.source === "vault").map((r) => [r.path, r]));
  const referencedViews = new Set<TFile>();
  for (const file of files) {
    if (file.extension.toLowerCase() !== "md") continue;
    const cache = app.metadataCache.getFileCache(file);
    if (isUnsupportedFile(file, cache?.frontmatter)) continue;
    if (file.stat.size > MAX_MARKDOWN_BYTES) continue;
    const embeds: TFile[] = [];
    const viewRefs: TFile[] = [];
    for (const embed of cache?.embeds ?? []) {
      const target = app.metadataCache.getFirstLinkpathDest(embed.link.split("#")[0], file.path);
      if (target && isMedia(target)) embeds.push(target);
      else if (target && viewKind(target)) {
        referencedViews.add(target);
        viewRefs.push(target);
      }
    }
    for (const link of cache?.links ?? []) {
      const target = app.metadataCache.getFirstLinkpathDest(link.link.split("#")[0], file.path);
      if (target && viewKind(target)) {
        referencedViews.add(target);
        viewRefs.push(target);
      }
    }
    notes.push({ ...snapshot(file), embeds, viewRefs });
  }
  const media: Source[] = [];
  const views: ViewSource[] = [];
  const assets: Source[] = [];
  // Only the guarded traversal can admit files, never a link or a custom font path.
  for (const file of files) {
    if (file.extension.toLowerCase() === "md") continue;
    if (isUnsupportedFile(file)) continue;
    const kind = viewKind(file);
    if (kind) {
      if (file.stat.size > MAX_VIEW_BYTES) continue;
      views.push({ ...snapshot(file), kind, referenced: referencedViews.has(file) });
    } else if (isMedia(file)) {
      media.push(snapshot(file));
    } else if (isFontFile(file.path) && localFonts.has(file.path)) {
      fonts.push({ ...snapshot(file), font: localFonts.get(file.path)! });
    } else {
      assets.push(snapshot(file));
    }
  }
  return { notes, media, views, fonts, assets, treeAlignment };
}

/**
 * Rules match exact file paths or a folder and its descendants. `/` is the
 * special root-level files rule.
 */
export function selectQuartzFiles(plan: QuartzExport, include: string[], exclude: string[]): QuartzExport {
  const matches = (rules: string[], path: string) => rules.some((rule) => {
    if (rule === "/") return !path.includes("/");
    if (rule.endsWith("/")) return path.startsWith(rule);
    return path === rule || path.startsWith(`${rule}/`);
  });
  const allowed = ({ path }: Source) => !matches(exclude, path);
  const notes = plan.notes.filter((note) => allowed(note) && (!include.length || matches(include, note.path)));
  const filter = <T extends Source>(items: T[]) =>
    items.filter((item) => allowed(item) && (!include.length || matches(include, item.path)));
  return {
    ...plan,
    notes,
    media: filter(plan.media),
    views: filter(plan.views),
    fonts: filter(plan.fonts),
    assets: filter(plan.assets),
  };
}

/**
 * Return the specificity depth at which a visibility rule matches a vault path,
 * or -1 when it does not match.
 */
export function ruleMatchDepth(rule: string, path: string): number {
  if (rule === "*") return 0;
  if (rule === "/") return !path.includes("/") ? 1 : -1;
  if (!rule) return -1;
  if (rule.endsWith("/")) {
    return path.startsWith(rule) ? rule.slice(0, -1).split("/").length * 2 : -1;
  }
  if (path === rule) return rule.split("/").length * 2 + 1;
  return path.startsWith(`${rule}/`) ? rule.split("/").length * 2 : -1;
}

/**
 * Deepest-match visibility check using include and exclude rule lists.
 */
export function isPathVisible(path: string, include?: string[], exclude?: string[]): boolean {
  const inc = Array.isArray(include) ? include : ["*"];
  const exc = Array.isArray(exclude) ? exclude : [];
  const effectiveInc = inc.length === 0 && !exc.includes("*") ? ["*"] : inc;
  let maxInc = -1;
  for (const rule of effectiveInc) {
    const depth = ruleMatchDepth(rule, path);
    if (depth > maxInc) maxInc = depth;
  }
  let maxExc = -1;
  for (const rule of exc) {
    const depth = ruleMatchDepth(rule, path);
    if (depth > maxExc) maxExc = depth;
  }
  return maxInc >= 0 && maxInc > maxExc;
}

/**
 * Select files for a published site using deepest-match include/exclude rules.
 * Embedded media and registered vault fonts stay included whenever at least one
 * note or view is selected, unless explicitly excluded.
 */
export function selectVisibleQuartzFiles(
  plan: QuartzExport,
  include?: string[],
  exclude?: string[],
): QuartzExport {
  const notes = plan.notes.filter((note) => isPathVisible(note.path, include, exclude));
  const views = plan.views.filter((view) => isPathVisible(view.path, include, exclude));
  const embeddedMediaPaths = new Set<string>(notes.flatMap((note) => note.embeds.map((embed) => embed.path)));
  const exc = Array.isArray(exclude) ? exclude : [];
  const hasContent = notes.length > 0 || views.length > 0;
  const explicitlyExcluded = (path: string) =>
    (exc.includes("*") && !(include ?? []).length) ||
    exc.some((rule) => rule !== "*" && ruleMatchDepth(rule, path) >= 0);

  return {
    ...plan,
    notes,
    views,
    media: plan.media.filter((item) =>
      isPathVisible(item.path, include, exclude) ||
      (embeddedMediaPaths.has(item.path) && !explicitlyExcluded(item.path) && hasContent)
    ),
    fonts: plan.fonts.filter((item) =>
      isPathVisible(item.path, include, exclude) ||
      (!explicitlyExcluded(item.path) && hasContent)
    ),
    assets: plan.assets.filter((item) => isPathVisible(item.path, include, exclude)),
  };
}

// Put bundled fonts outside content so Quartz's attachment emitter won't copy them twice.
function bundleFontPath(source: FontSource): string {
  return `langscape-fonts/${source.path}`;
}

function safeFontText(value: string | undefined): string | undefined {
  if (value === undefined) return undefined;
  return stripControlChars(value).replace(/[\\";{}<>]/g, "").slice(0, 256);
}

export function quartzSettings(plan: QuartzExport, bundled = false, options?: ArchiveOptions): string {
  const fonts = plan.fonts.map((source) => ({
    path: bundled ? bundleFontPath(source) : source.path,
    alias: safeFontText(source.font.family),
    nickname: safeFontText(source.font.nickname),
    direction: source.font.direction,
    disableHeaderBold: source.font.disableHeaderBold,
  }));
  return JSON.stringify({
    treeAlignment: plan.treeAlignment,
    fonts,
    ...(options?.homepage ? { homepage: options.homepage } : {}),
    ...(options?.showProperties === false ? { showProperties: false } : {}),
  }, null, 2) + "\n";
}

export function exportSize(plan: QuartzExport): number {
  return [...plan.notes, ...plan.media, ...plan.views, ...plan.fonts, ...plan.assets]
    .reduce((sum, item) => sum + item.size, 0);
}

function homePage(notes: Source[], views: Source[] = []): string {
  const links = [...notes, ...views].map(({ path }) => {
    const label = path.replace(/\.md$/i, "").replace(/[\\`*_[\]<>!&]/g, "\\$&");
    const href = path.split("/").map(encodeURIComponent).join("/");
    return `- [${label}](<${href}>)`;
  });
  return `---\ntitle: ${JSON.stringify(t("quartz.home"))}\n---\n\n${links.join("\n")}\n`;
}

export async function quartzArchive(
  app: App, plan: QuartzExport, themeBundle?: ThemeArchiveOptions, maxBytes = MAX_EXPORT_BYTES,
  options?: ArchiveOptions
): Promise<Uint8Array> {
  if (exportSize(plan) > maxBytes) {
    throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: formatBytes(maxBytes) }));
  }
  const archive = Object.create(null) as Record<string, Uint8Array>;
  const seenKeys = new Set<string>(["langscape.json"]);
  const utf8 = new TextDecoder("utf-8", { fatal: true });
  let bytes = 0;
  const read = async (source: Source): Promise<Uint8Array> => {
    const { file, path, size, mtime } = source;
    if (!portable(path) || file.path !== path || file.stat.size !== size || file.stat.mtime !== mtime ||
        app.vault.getAbstractFileByPath(path) !== file) {
      throw new Error(t("quartz.changed", { path }));
    }
    const data = new Uint8Array(await app.vault.readBinary(file));
    bytes += data.byteLength;
    if (bytes > maxBytes) {
      throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: formatBytes(maxBytes) }));
    }
    return data;
  };
  const isValidUtf8 = (data: Uint8Array) => {
    try { utf8.decode(data); return true; } catch { return false; }
  };
  const isValidViewData = (kind: ViewKind, data: Uint8Array) => {
    let text: string;
    try { text = utf8.decode(data); } catch { return false; }
    if (kind === "phonstats") {
      try {
        const parsed: unknown = JSON.parse(text);
        return Boolean(parsed && typeof parsed === "object" && !Array.isArray(parsed));
      } catch {
        return false;
      }
    }
    return true;
  };
  const includedNotes: Source[] = [];
  const includedViews: Source[] = [];
  let homepage: string | undefined;
  for (const note of plan.notes) {
    const data = await read(note);
    if (!isValidUtf8(data)) continue;
    // Quartz lowercases page URLs. Don't generate a second home for e.g. Index.md.
    const path = note.path.toLowerCase() === "index.md" ? "index.md" : note.path;
    const entryPath = `content/${path}`;
    if (archive[entryPath]) throw new Error(t("quartz.duplicateHome"));
    const key = entryPath.normalize("NFC").toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    archive[entryPath] = data;
    includedNotes.push(note);
    if (note.path === options?.homepage) homepage = path;
  }
  for (const item of plan.views) {
    const entryPath = `content/${item.path}`;
    const key = entryPath.normalize("NFC").toLowerCase();
    if (seenKeys.has(key)) continue;
    const data = await read(item);
    if (!isValidViewData(item.kind, data)) continue;
    seenKeys.add(key);
    archive[entryPath] = data;
    includedViews.push(item);
  }
  if (!archive["content/index.md"]) {
    seenKeys.add("content/index.md");
    archive["content/index.md"] = strToU8(homePage(includedNotes, includedViews));
  }
  for (const item of plan.media) {
    const entryPath = `content/${item.path}`;
    const key = entryPath.normalize("NFC").toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    archive[entryPath] = await read(item);
  }
  for (const item of plan.assets) {
    const entryPath = `content/${item.path}`;
    const key = entryPath.normalize("NFC").toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    archive[entryPath] = await read(item);
  }
  for (const item of plan.fonts) {
    const entryPath = bundleFontPath(item);
    const key = entryPath.normalize("NFC").toLowerCase();
    if (seenKeys.has(key)) continue;
    seenKeys.add(key);
    archive[entryPath] = await read(item);
  }
  if (themeBundle) {
    let backgroundImage = "";
    if (themeBundle.backgroundFile) {
      const bg = themeBundle.backgroundFile;
      if (!portable(bg.path) || !THEME_BG_EXT.test(bg.extension) || app.vault.getAbstractFileByPath(bg.path) !== bg) {
        throw new Error(t("quartz.changed", { path: bg.path }));
      }
      const data = new Uint8Array(await app.vault.readBinary(bg));
      if (!data.byteLength || data.byteLength > THEME_BG_LIMIT) throw new Error(t("publish.themeBgTooLarge"));
      bytes += data.byteLength;
      if (bytes > maxBytes) {
        throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: formatBytes(maxBytes) }));
      }
      backgroundImage = `langscape-theme/bg.${bg.extension.toLowerCase()}`;
      archive[backgroundImage] = data;
    }
    const payload: SiteTheme = {
      preset: themeBundle.theme.preset,
      accentColor: themeBundle.theme.accentColor,
      backgroundColor: backgroundImage ? "" : themeBundle.theme.backgroundColor,
      backgroundImage,
      customCss: themeBundle.theme.customCss.slice(0, CUSTOM_CSS_LIMIT),
      hideWatermark: Boolean(themeBundle.theme.hideWatermark),
      defaultMode: themeBundle.theme.defaultMode === "light" || themeBundle.theme.defaultMode === "dark"
        ? themeBundle.theme.defaultMode
        : "",
    };
    if (hasCustomTheme(payload)) {
      archive["langscape-theme.json"] = strToU8(JSON.stringify(payload, null, 2) + "\n");
    }
  }
  archive["langscape.json"] = strToU8(quartzSettings(plan, true, { homepage, showProperties: options?.showProperties }));
  return zipSync(archive, { level: 0 });
}

export async function saveQuartzExport(app: App, plan: QuartzExport, bundle: boolean): Promise<string> {
  const name = bundle ? "langscape-quartz" : "langscape";
  const ext = bundle ? "zip" : "json";
  let path = `${name}.${ext}`;
  for (let n = 2; await app.vault.adapter.exists(path); n++) path = `${name} ${n}.${ext}`;
  if (bundle) {
    const data = await quartzArchive(app, plan);
    await app.vault.createBinary(path, data.buffer as ArrayBuffer);
  } else {
    await app.vault.create(path, quartzSettings(plan));
  }
  return path;
}
