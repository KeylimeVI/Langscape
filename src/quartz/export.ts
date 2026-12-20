import { getFrontMatterInfo, type App, type TFile } from "obsidian";
import { parse } from "yaml";
import { strToU8, zipSync } from "fflate";
import { isAudioFile } from "../audio/media";
import { isFontFile, type FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { listVaultFiles } from "../utils/vault";
import { CUSTOM_CSS_LIMIT, THEME_BG_LIMIT, hasCustomTheme, type SiteTheme } from "./themes";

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
  treeAlignment: TreeAlignment;
}

function publishable(data: Record<string, unknown> | undefined): boolean {
  return data?.publish === true && !data.draft && !data.private;
}

function portable(path: string): boolean {
  return !/[\\:\x00-\x1f]/.test(path) && path.split("/").every((part) =>
    part && !part.startsWith(".") && part !== "node_modules"
  );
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
    portable(file.path) && (file.extension === "md" || isMedia(file) || isFontFile(file.path) || viewKind(file) !== null)
  );
  const notes: QuartzExport["notes"] = [];
  const fonts: FontSource[] = [];
  const localFonts = new Map(records.filter((r) => r.source === "vault").map((r) => [r.path, r]));
  const embedded = new Set<TFile>();
  const referencedViews = new Set<TFile>();
  for (const file of files) {
    if (isFontFile(file.path)) {
      const font = localFonts.get(file.path);
      if (font) fonts.push({ ...snapshot(file), font });
    }
    if (file.extension !== "md") continue;
    const cache = app.metadataCache.getFileCache(file);
    if (!publishable(cache?.frontmatter)) continue;
    const embeds: TFile[] = [];
    const viewRefs: TFile[] = [];
    for (const embed of cache?.embeds ?? []) {
      const target = app.metadataCache.getFirstLinkpathDest(embed.link.split("#")[0], file.path);
      if (target && isMedia(target)) {
        embedded.add(target);
        embeds.push(target);
      } else if (target && viewKind(target)) {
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
  // Only the guarded traversal can admit files, never a link or a custom font path.
  const media = files.filter((file) => isMedia(file) && embedded.has(file)).map(snapshot);
  const views: ViewSource[] = files
    .map((file) => {
      const kind = viewKind(file);
      return kind ? { ...snapshot(file), kind, referenced: referencedViews.has(file) } : null;
    })
    .filter((item): item is ViewSource => item !== null);
  return { notes, media, views, fonts, treeAlignment };
}

/**
 * Rules match exact file paths or a folder and its descendants. `/` is the
 * special root-level files rule.
 */
export function selectQuartzFiles(plan: QuartzExport, include: string[], exclude: string[]): QuartzExport {
  const matches = (rules: string[], path: string) => rules.some((rule) =>
    rule === "/" ? !path.includes("/") : path === rule || path.startsWith(`${rule}/`)
  );
  const allowed = ({ path }: Source) => !matches(exclude, path);
  const notes = plan.notes.filter((note) => allowed(note) && (!include.length || matches(include, note.path)));
  const media = new Set(notes.flatMap((note) => note.embeds));
  const refs = new Set(notes.flatMap((note) => note.viewRefs ?? []));
  const views = plan.views
    .filter((item) => allowed(item) && (!include.length || matches(include, item.path) || refs.has(item.file)))
    .map((item) => ({ ...item, referenced: refs.has(item.file) }));
  return {
    ...plan, notes, views, fonts: plan.fonts.filter(allowed),
    media: plan.media.filter((item) => media.has(item.file) && allowed(item)),
  };
}

// Put bundled fonts outside content so Quartz's attachment emitter won't copy them twice.
function bundleFontPath(source: FontSource): string {
  return `langscape-fonts/${source.path}`;
}

export function quartzSettings(plan: QuartzExport, bundled = false): string {
  const fonts = plan.fonts.map((source) => ({
    path: bundled ? bundleFontPath(source) : source.path,
    alias: source.font.family,
    nickname: source.font.nickname,
    direction: source.font.direction,
    disableHeaderBold: source.font.disableHeaderBold,
  }));
  return JSON.stringify({ treeAlignment: plan.treeAlignment, fonts }, null, 2) + "\n";
}

export function exportSize(plan: QuartzExport): number {
  return [...plan.notes, ...plan.media, ...plan.views, ...plan.fonts].reduce((sum, item) => sum + item.size, 0);
}

function homePage(notes: Source[], views: Source[] = []): string {
  const links = [...notes, ...views].map(({ path }) => {
    const label = path.replace(/\.md$/i, "").replace(/[\\`*_\[\]<>!&]/g, "\\$&");
    const href = path.split("/").map(encodeURIComponent).join("/");
    return `- [${label}](<${href}>)`;
  });
  return `---\ntitle: ${JSON.stringify(t("quartz.home"))}\npublish: true\n---\n\n${links.join("\n")}\n`;
}

export async function quartzArchive(
  app: App, plan: QuartzExport, themeBundle?: ThemeArchiveOptions, maxBytes = MAX_EXPORT_BYTES
): Promise<Uint8Array> {
  if (!plan.notes.length) throw new Error(t("quartz.noNotes"));
  if (exportSize(plan) > maxBytes) {
    throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: maxBytes.toLocaleString() }));
  }
  const archive: Record<string, Uint8Array> = { "langscape.json": strToU8(quartzSettings(plan, true)) };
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
      throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: maxBytes.toLocaleString() }));
    }
    return data;
  };
  for (const note of plan.notes) {
    // The metadata cache can lag behind edits. Check the exact bytes being exported.
    const data = await read(note);
    const info = getFrontMatterInfo(new TextDecoder().decode(data));
    if (!info.exists || !publishable(parse(info.frontmatter))) {
      throw new Error(t("quartz.changed", { path: note.path }));
    }
    // Quartz lowercases page URLs. Don't generate a second home for e.g. Index.md.
    const path = note.path.toLowerCase() === "index.md" ? "index.md" : note.path;
    if (archive[`content/${path}`]) throw new Error(t("quartz.duplicateHome"));
    archive[`content/${path}`] = data;
  }
  if (!archive["content/index.md"]) archive["content/index.md"] = strToU8(homePage(plan.notes, plan.views));
  for (const item of plan.media) archive[`content/${item.path}`] = await read(item);
  for (const item of plan.views) archive[`content/${item.path}`] = await read(item);
  for (const item of plan.fonts) archive[bundleFontPath(item)] = await read(item);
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
        throw new Error(maxBytes === MAX_EXPORT_BYTES ? t("quartz.tooLarge") : t("publish.tooLarge", { limit: maxBytes.toLocaleString() }));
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
    };
    if (hasCustomTheme(payload)) {
      archive["langscape-theme.json"] = strToU8(JSON.stringify(payload, null, 2) + "\n");
    }
  }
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
