import { Platform } from "obsidian";
import { Unzip, UnzipInflate } from "fflate";
import release from "../../hosting/preview-release.json";
import { t } from "../i18n";

const REPOSITORY = "KeylimeVI/Langscape";
const RELEASE_API = `https://api.github.com/repos/${REPOSITORY}/releases/tags/${release.tag}`;
const RELEASE_URL = `https://github.com/${REPOSITORY}/releases/download/${release.tag}/`;
const DOWNLOAD_HOSTS = new Set([
  "api.github.com", "github.com", "release-assets.githubusercontent.com", "objects.githubusercontent.com",
]);
const MAX_MANIFEST = 256 * 1024;
const MAX_ARCHIVE = 180 * 1024 * 1024;
const MAX_OUTPUT = 768 * 1024 * 1024;
const MAX_ENTRIES = 40_000;

export interface PreviewRuntime { entry: string; node: string }
type PreviewByteStream = AsyncIterable<Uint8Array>;
interface PreviewFileHandle {
  write(buffer: Uint8Array, offset: number, length: number): Promise<{ bytesWritten: number }>;
  close(): Promise<void>;
}
type Download = (url: URL, signal: AbortSignal) => Promise<PreviewByteStream>;
interface RuntimeOptions {
  cache?: string;
  platform?: string;
  arch?: string;
  download?: Download;
}

function toError(error: unknown): Error {
  return error instanceof Error ? error : new Error(String(error));
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function toUint8Array(chunk: unknown): Uint8Array {
  if (chunk instanceof Uint8Array) return chunk;
  if (typeof chunk === "string") return Buffer.from(chunk, "utf8");
  throw new Error("Unexpected non-binary preview runtime chunk");
}

function hasControlChar(value: string): boolean {
  for (let i = 0; i < value.length; i++) {
    if (value.charCodeAt(i) <= 0x1f) return true;
  }
  return false;
}

async function httpsBody(url: URL, signal: AbortSignal, redirects = 4): Promise<PreviewByteStream> {
  let httpsMod: typeof import("node:https") | undefined;
  if (Platform.isDesktop) {
    httpsMod = await import("node:https");
  }
  if (!httpsMod) throw new Error(t("publish.localPreviewUnsupported"));
  const { get } = httpsMod;
  if (url.protocol !== "https:" || url.port || url.username || url.password || !DOWNLOAD_HOSTS.has(url.hostname)) {
    throw new Error("Unexpected preview runtime download origin");
  }
  return new Promise((resolve, reject) => {
    const request = get(url, { signal, headers: { "User-Agent": "Langscape desktop preview" } }, (response) => {
      // Destroy responses we don't need, rather than downloading an error page.
      if (response.statusCode === 200) return resolve(response);
      const location = response.headers.location;
      response.destroy();
      if (response.statusCode && [301, 302, 303, 307, 308].includes(response.statusCode) && location && redirects) {
        try { resolve(httpsBody(new URL(location, url), signal, redirects - 1)); }
        catch (error) { reject(toError(error)); }
      } else {
        reject(new Error(`Preview runtime download returned ${response.statusCode}`));
      }
    });
    request.setTimeout(45_000, () => request.destroy(new Error("Preview runtime download stalled")));
    request.on("error", reject);
  });
}

async function runtimeCache(platform: string): Promise<string> {
  let osMod: typeof import("node:os") | undefined;
  let pathMod: typeof import("node:path") | undefined;
  if (Platform.isDesktop) {
    [osMod, pathMod] = await Promise.all([import("node:os"), import("node:path")]);
  }
  if (!osMod || !pathMod) throw new Error(t("publish.localPreviewUnsupported"));
  const { homedir } = osMod;
  const configured = platform === "win32" ? process.env.LOCALAPPDATA
    : platform === "linux" ? process.env.XDG_CACHE_HOME : undefined;
  const home = homedir();
  const base = configured && pathMod.isAbsolute(configured) ? configured
    : platform === "win32" ? pathMod.join(home, "AppData", "Local")
    : platform === "darwin" ? pathMod.join(home, "Library", "Caches")
    : pathMod.join(home, ".cache");
  return pathMod.join(base, "Langscape", "preview");
}

async function getAsset(name: string, signal: AbortSignal, download: Download) {
  const response = await download(new URL(RELEASE_API), signal);
  const chunks: Uint8Array[] = [];
  let bytes = 0;
  for await (const chunk of response) {
    signal.throwIfAborted();
    const part = toUint8Array(chunk);
    bytes += part.byteLength;
    if (bytes > MAX_MANIFEST) throw new Error("Oversized preview runtime manifest");
    chunks.push(part);
  }
  const manifest: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!isRecord(manifest) || manifest.tag_name !== release.tag || !Array.isArray(manifest.assets)) {
    throw new Error("Invalid preview release metadata");
  }
  const asset = manifest.assets.find(
    (candidate): candidate is Record<string, unknown> => isRecord(candidate) && candidate.name === name
  );
  const href = `${RELEASE_URL}${name}`;
  const size = asset?.size;
  const digest = asset?.digest;
  if (!asset || asset.browser_download_url !== href || typeof size !== "number" || !Number.isSafeInteger(size) ||
      size <= 0 || size > MAX_ARCHIVE || typeof digest !== "string" ||
      !/^sha256:[0-9a-f]{64}$/.test(digest)) {
    throw new Error("Missing or invalid preview release asset");
  }
  return { url: new URL(href), size, digest: digest.slice(7) };
}

async function saveAsset(asset: Awaited<ReturnType<typeof getAsset>>, path: string, signal: AbortSignal, download: Download) {
  let cryptoMod: typeof import("node:crypto") | undefined;
  let fsMod: typeof import("node:fs") | undefined;
  let streamMod: typeof import("node:stream/promises") | undefined;
  if (Platform.isDesktop) {
    [cryptoMod, fsMod, streamMod] = await Promise.all([
      import("node:crypto"),
      import("node:fs"),
      import("node:stream/promises"),
    ]);
  }
  if (!cryptoMod || !fsMod || !streamMod) throw new Error(t("publish.localPreviewUnsupported"));
  const { createHash } = cryptoMod;
  const { createWriteStream } = fsMod;
  const { pipeline } = streamMod;
  const hash = createHash("sha256");
  let size = 0;
  await pipeline(await download(asset.url, signal), async function* (source) {
    for await (const chunk of source) {
      const part = toUint8Array(chunk);
      size += part.byteLength;
      if (size > asset.size) throw new Error("Oversized preview runtime download");
      hash.update(part);
      yield part;
    }
  }, createWriteStream(path, { flags: "wx", mode: 0o600 }), { signal });
  if (size !== asset.size || hash.digest("hex") !== asset.digest) {
    throw new Error("Preview runtime download failed integrity check");
  }
}

// We only extract files, never links, and use a new private directory for each
// install. Reject ambiguous names on all platforms before touching the filesystem.
function safeArchiveParts(name: string): string[] {
  const parts = name.split("/");
  if (parts.some((part) => !part || hasControlChar(part) || /[<>:"\\|?*]/.test(part) ||
    /[. ]$/.test(part) || /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(part))) {
    throw new Error("Unsafe preview runtime archive entry");
  }
  return parts;
}

async function extractRuntime(archive: string, target: string, signal: AbortSignal) {
  let pathMod: typeof import("node:path") | undefined;
  let fsMod: typeof import("node:fs") | undefined;
  let fspMod: typeof import("node:fs/promises") | undefined;
  if (Platform.isDesktop) {
    [pathMod, fsMod, fspMod] = await Promise.all([
      import("node:path"),
      import("node:fs"),
      import("node:fs/promises"),
    ]);
  }
  if (!pathMod || !fsMod || !fspMod) throw new Error(t("publish.localPreviewUnsupported"));
  const { createReadStream } = fsMod;
  const { mkdir, open } = fspMod;
  const directories = new Set([target]);
  const entries = new Set<string>();
  let expanded = 0;
  let output: PreviewFileHandle | undefined;
  const pending: (() => Promise<void>)[] = [];
  const zip = new Unzip((file) => {
    const parts = safeArchiveParts(file.name);
    const key = file.name.normalize("NFC").toLowerCase();
    const size = file.originalSize;
    if (entries.has(key) || entries.size >= MAX_ENTRIES || typeof size !== "number" ||
        !Number.isSafeInteger(size) || size < 0 || expanded + size > MAX_OUTPUT) {
      throw new Error("Invalid or oversized preview runtime archive");
    }
    entries.add(key);
    expanded += size;
    let written = 0;
    const dest = pathMod.join(target, ...parts);
    pending.push(async () => {
      const parent = pathMod.dirname(dest);
      if (!directories.has(parent)) {
        await mkdir(parent, { recursive: true, mode: 0o700 });
        directories.add(parent);
      }
      output = await open(dest, "wx", 0o600);
    });
    file.ondata = (error, data, final) => {
      if (error) throw error;
      written += data.length;
      if (written > size || (final && written !== size)) throw new Error("Invalid preview runtime entry length");
      if (data.length) pending.push(async () => {
        for (let offset = 0; offset < data.length;) {
          const { bytesWritten } = await output!.write(data, offset, data.length - offset);
          if (!bytesWritten) throw new Error("Could not write preview runtime");
          offset += bytesWritten;
        }
      });
      if (final) pending.push(async () => {
        await output!.close();
        output = undefined;
      });
    };
    file.start();
  });
  zip.register(UnzipInflate);
  const flush = async () => {
    for (const write of pending.splice(0)) {
      signal.throwIfAborted();
      await write();
    }
  };
  try {
    for await (const part of createReadStream(archive, { signal, highWaterMark: 32 * 1024 })) {
      zip.push(toUint8Array(part));
      await flush();
    }
    zip.push(new Uint8Array(), true);
    await flush();
    if (output || !entries.size) throw new Error("Incomplete preview runtime archive");
  } finally {
    await output?.close().catch(() => {});
  }
}

async function installedRuntime(dir: string, platform: string): Promise<PreviewRuntime | null> {
  let fspMod: typeof import("node:fs/promises") | undefined;
  let pathMod: typeof import("node:path") | undefined;
  if (Platform.isDesktop) {
    [fspMod, pathMod] = await Promise.all([import("node:fs/promises"), import("node:path")]);
  }
  if (!fspMod || !pathMod) return null;
  const { lstat } = fspMod;
  const runtime = {
    node: pathMod.join(dir, platform === "win32" ? "node.exe" : "node"),
    entry: pathMod.join(dir, "hosting", "local-preview.mjs"),
  };
  try {
    if (!(await lstat(dir)).isDirectory()) return null;
    const required = [runtime.entry, runtime.node,
      pathMod.join(dir, "hosting", "runner", ".engine", "quartz", ".quartz-cache", "transpiled-build.mjs")];
    for (const file of required) if (!(await lstat(file)).isFile()) return null;
    return runtime;
  } catch { return null; }
}

/** Install from the Langscape release only; subsequent previews need no network. */
export async function preparePreviewRuntime(signal: AbortSignal, onInstalling?: () => void, options: RuntimeOptions = {}): Promise<PreviewRuntime> {
  let pathMod: typeof import("node:path") | undefined;
  let fspMod: typeof import("node:fs/promises") | undefined;
  if (Platform.isDesktop) {
    [pathMod, fspMod] = await Promise.all([import("node:path"), import("node:fs/promises")]);
  }
  if (!pathMod || !fspMod) throw new Error(t("publish.localPreviewUnsupported"));
  const { platform = process.platform, arch = process.arch, download = httpsBody } = options;
  if (!["darwin", "linux", "win32"].includes(platform) || !["x64", "arm64"].includes(arch)) {
    throw new Error(t("publish.localPreviewUnsupported"));
  }
  const { chmod, lstat, mkdir, mkdtemp, rename, rm } = fspMod;
  const cache = options.cache ?? await runtimeCache(platform);
  const dest = pathMod.join(cache, `${release.tag}-${platform}-${arch}`);
  const installed = await installedRuntime(dest, platform);
  signal.throwIfAborted();
  if (installed) return installed;
  onInstalling?.();

  // Bound downloads even when a connection remains open but sends few bytes.
  const installSignal = AbortSignal.any([signal, AbortSignal.timeout(10 * 60_000)]);
  let scratch;
  try {
    await mkdir(cache, { recursive: true, mode: 0o700 });
    scratch = await mkdtemp(pathMod.join(cache, ".install-"));
    const archive = pathMod.join(scratch, "runtime.zip");
    const expansion = pathMod.join(scratch, "runtime");
    const asset = await getAsset(`langscape-preview-${platform}-${arch}.zip`, installSignal, download);
    await saveAsset(asset, archive, installSignal, download);
    await mkdir(expansion, { mode: 0o700 });
    await extractRuntime(archive, expansion, installSignal);
    const validated = await installedRuntime(expansion, platform);
    if (!validated) throw new Error("Incomplete preview runtime");
    if (platform !== "win32") await chmod(validated.node, 0o700);

    installSignal.throwIfAborted();
    // Another vault may have installed this same runtime while we downloaded it.
    try { await rename(expansion, dest); }
    catch (error) {
      const winner = await installedRuntime(dest, platform);
      if (winner) return winner;
      if (!(await lstat(dest).catch(() => null))) throw error;
      // An incomplete cache left by manual changes is safe to replace.
      await rm(dest, { recursive: true, force: true });
      await rename(expansion, dest);
    }
    return { node: pathMod.join(dest, platform === "win32" ? "node.exe" : "node"), entry: pathMod.join(dest, "hosting", "local-preview.mjs") };
  } catch (error) {
    signal.throwIfAborted();
    throw new Error(t("publish.localPreviewDownloadFailed"), { cause: error });
  } finally {
    if (scratch) await rm(scratch, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  }
}
