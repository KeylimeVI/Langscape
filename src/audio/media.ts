import { normalizePath, type App, type Editor, type TFile, type Vault } from "obsidian";
import { ensureVaultFolder, listVaultFiles } from "../utils/vault";

/** Audio extensions natively embedded and played by Obsidian. */
export const AUDIO_EXTENSIONS = [
  "mp3",
  "wav",
  "webm",
  "ogg",
  "m4a",
  "flac",
  "3gp",
] as const;

const AUDIO_EXTENSION_SET = new Set<string>(AUDIO_EXTENSIONS);

export const AUDIO_FILE_ACCEPT = `audio/*,${AUDIO_EXTENSIONS.map((ext) => `.${ext}`).join(",")}`;

export interface AudioFormat {
  mimeType: string;
  extension: string;
}

export const RECORDER_FORMATS: readonly AudioFormat[] = [
  { mimeType: "audio/webm;codecs=opus", extension: "webm" },
  { mimeType: "audio/webm", extension: "webm" },
  { mimeType: "audio/ogg;codecs=opus", extension: "ogg" },
  { mimeType: "audio/ogg", extension: "ogg" },
  { mimeType: "audio/mp4;codecs=mp4a.40.2", extension: "m4a" },
  { mimeType: "audio/mp4", extension: "m4a" },
];

export function isAudioFile(fileOrPath: TFile | string): boolean {
  const ext =
    typeof fileOrPath === "string"
      ? fileOrPath.split(".").pop()?.toLowerCase() ?? ""
      : fileOrPath.extension.toLowerCase();
  return AUDIO_EXTENSION_SET.has(ext);
}

export function pickRecorderFormat(
  isTypeSupported?: (mimeType: string) => boolean
): AudioFormat | null {
  const checker =
    isTypeSupported ??
    (typeof MediaRecorder !== "undefined" && typeof MediaRecorder.isTypeSupported === "function"
      ? (mime: string) => MediaRecorder.isTypeSupported(mime)
      : undefined);
  if (!checker) return null;
  for (const candidate of RECORDER_FORMATS) {
    try {
      if (checker(candidate.mimeType)) return candidate;
    } catch {
      // Ignore platforms that reject unrecognized codec parameters.
    }
  }
  return null;
}

export function extensionForAudioMime(mimeType: string | undefined): string {
  const base = (mimeType ?? "").split(";")[0].trim().toLowerCase();
  if (base === "audio/webm" || base === "video/webm") return "webm";
  if (base === "audio/ogg" || base === "application/ogg") return "ogg";
  if (base === "audio/mp4" || base === "audio/x-m4a" || base === "audio/m4a" || base === "audio/aac") {
    return "m4a";
  }
  if (base === "audio/mpeg" || base === "audio/mp3") return "mp3";
  if (base === "audio/wav" || base === "audio/wave" || base === "audio/x-wav") return "wav";
  if (base === "audio/flac" || base === "audio/x-flac") return "flac";
  if (base === "audio/3gpp" || base === "audio/3gpp2") return "3gp";
  return "webm";
}

function pad2(value: number): string {
  return String(value).padStart(2, "0");
}

export function buildRecordingFilename(extension: string, now: Date = new Date()): string {
  const ext = extension.replace(/^\.+/, "").toLowerCase() || "webm";
  const date = `${now.getFullYear()}-${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const time = `${pad2(now.getHours())}-${pad2(now.getMinutes())}-${pad2(now.getSeconds())}`;
  return `Recording ${date} ${time}.${ext}`;
}

function replaceControlCharsWithSpace(value: string): string {
  let out = "";
  for (let i = 0; i < value.length; i++) {
    const code = value.charCodeAt(i);
    out += code <= 0x1f ? " " : value[i];
  }
  return out;
}

export function sanitizeAudioFilename(rawName: string, fallbackExtension = "webm"): string {
  const leaf = rawName.split(/[\\/]/).pop() ?? "";
  const cleaned = replaceControlCharsWithSpace(leaf)
    .replace(/[<>:"/\\|?*]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^\.+/, "")
    .replace(/\s+(\.[a-z0-9]{1,8})$/i, "$1");
  if (!cleaned) {
    return buildRecordingFilename(fallbackExtension);
  }
  if (/\.[a-z0-9]{1,8}$/i.test(cleaned)) {
    return cleaned;
  }
  const ext = fallbackExtension.replace(/^\.+/, "").toLowerCase() || "webm";
  return `${cleaned}.${ext}`;
}

export async function readBlobAsArrayBuffer(blob: Blob): Promise<ArrayBuffer> {
  if (typeof blob.arrayBuffer === "function") {
    return await blob.arrayBuffer();
  }
  return await new Promise<ArrayBuffer>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (reader.result instanceof ArrayBuffer) {
        resolve(reader.result);
      } else {
        reject(new Error("Could not read audio bytes."));
      }
    };
    reader.onerror = () => reject(reader.error ?? new Error("Could not read audio bytes."));
    reader.readAsArrayBuffer(blob);
  });
}

export function formatDuration(ms: number): string {
  const totalSeconds = Math.max(0, Math.floor(ms / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${pad2(minutes)}:${pad2(seconds)}`;
}

function parentFolderOf(filePath: string): string {
  const normalized = normalizePath(filePath);
  const slash = normalized.lastIndexOf("/");
  return slash > 0 ? normalized.slice(0, slash) : "";
}

export function normalizeAudioFolder(folder: string | undefined): string {
  if (!folder) return "";
  const stripped = folder.trim().replace(/\\/g, "/").replace(/^\/+|\/+$/g, "");
  if (!stripped || stripped === ".") return "";
  const safeParts = stripped
    .split("/")
    .map((part) => part.trim())
    .filter((part) => part.length > 0 && part !== "." && part !== "..");
  return safeParts.length > 0 ? normalizePath(safeParts.join("/")) : "";
}

function uniquePathInFolder(app: App, folder: string, filename: string): string {
  const dot = filename.lastIndexOf(".");
  const stem = dot > 0 ? filename.slice(0, dot) : filename;
  const ext = dot > 0 ? filename.slice(dot) : "";
  const build = (suffix: string) =>
    normalizePath(folder ? `${folder}/${stem}${suffix}${ext}` : `${stem}${suffix}${ext}`);
  let candidate = build("");
  let index = 2;
  while (app.vault.getAbstractFileByPath(candidate)) {
    candidate = build(` ${index++}`);
  }
  return candidate;
}

export async function saveAudioAttachment(
  app: App,
  data: ArrayBuffer,
  filename: string,
  sourcePath: string,
  audioFolder?: string
): Promise<TFile> {
  const configuredFolder = normalizeAudioFolder(audioFolder);
  let targetPath: string;
  if (configuredFolder) {
    targetPath = uniquePathInFolder(app, configuredFolder, filename);
  } else {
    const fileManager = app.fileManager as
      | { getAvailablePathForAttachment?: (name: string, source?: string) => Promise<string> }
      | undefined;
    targetPath =
      typeof fileManager?.getAvailablePathForAttachment === "function"
        ? normalizePath(await fileManager.getAvailablePathForAttachment(filename, sourcePath))
        : uniquePathInFolder(app, parentFolderOf(sourcePath), filename);
  }
  const folder = parentFolderOf(targetPath);
  if (folder) {
    await ensureVaultFolder(app, folder);
  }
  return await app.vault.createBinary(targetPath, data);
}

export function formatAudioEmbed(app: App, file: TFile, sourcePath: string): string {
  const link =
    typeof app.fileManager?.generateMarkdownLink === "function"
      ? app.fileManager.generateMarkdownLink(file, sourcePath)
      : `[[${file.path}]]`;
  return link.startsWith("!") ? link : `!${link}`;
}

export function insertAudioEmbed(
  app: App,
  editor: Editor,
  file: TFile,
  sourcePath: string
): string {
  const embed = formatAudioEmbed(app, file, sourcePath);
  editor.replaceSelection(embed);
  editor.focus();
  return embed;
}

export async function listVaultAudioFiles(vault: Vault): Promise<TFile[]> {
  return await listVaultFiles(vault, isAudioFile);
}
