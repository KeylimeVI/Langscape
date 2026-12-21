import { Unzip, UnzipInflate } from "fflate";
import type { FileHandle } from "node:fs/promises";
import type { Readable } from "node:stream";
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
type Download = (url: URL, signal: AbortSignal) => Promise<Readable>;
interface RuntimeOptions {
  cache?: string;
  platform?: string;
  arch?: string;
  download?: Download;
}

async function httpsBody(url: URL, signal: AbortSignal, redirects = 4): Promise<Readable> {
  const { get } = await import("node:https");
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
        catch (error) { reject(error); }
      } else {
        reject(new Error(`Preview runtime download returned ${response.statusCode}`));
      }
    });
    request.setTimeout(45_000, () => request.destroy(new Error("Preview runtime download stalled")));
    request.on("error", reject);
  });
}

async function runtimeCache(platform: string): Promise<string> {
  const { homedir } = await import("node:os");
  const { isAbsolute, join } = await import("node:path");
  const configured = platform === "win32" ? process.env.LOCALAPPDATA
    : platform === "linux" ? process.env.XDG_CACHE_HOME : undefined;
  const home = homedir();
  const base = configured && isAbsolute(configured) ? configured
    : platform === "win32" ? join(home, "AppData", "Local")
    : platform === "darwin" ? join(home, "Library", "Caches")
    : join(home, ".cache");
  return join(base, "Langscape", "preview");
}

async function getAsset(name: string, signal: AbortSignal, download: Download) {
  const response = await download(new URL(RELEASE_API), signal);
  const chunks: Buffer[] = [];
  let bytes = 0;
  for await (const chunk of response) {
    signal.throwIfAborted();
    bytes += chunk.length;
    if (bytes > MAX_MANIFEST) throw new Error("Oversized preview runtime manifest");
    chunks.push(chunk);
  }
  const manifest: unknown = JSON.parse(Buffer.concat(chunks).toString("utf8"));
  if (!manifest || typeof manifest !== "object" || !("tag_name" in manifest) || manifest.tag_name !== release.tag ||
      !("assets" in manifest) || !Array.isArray(manifest.assets)) throw new Error("Invalid preview release metadata");
  const asset = manifest.assets.find((candidate) => candidate?.name === name);
  const href = `${RELEASE_URL}${name}`;
  if (!asset || asset.browser_download_url !== href || !Number.isSafeInteger(asset.size) ||
      asset.size <= 0 || asset.size > MAX_ARCHIVE || typeof asset.digest !== "string" ||
      !/^sha256:[0-9a-f]{64}$/.test(asset.digest)) throw new Error("Missing or invalid preview release asset");
  return { url: new URL(href), size: asset.size as number, digest: (asset.digest as string).slice(7) };
}

async function saveAsset(asset: Awaited<ReturnType<typeof getAsset>>, path: string, signal: AbortSignal, download: Download) {
  const { createHash } = await import("node:crypto");
  const { createWriteStream } = await import("node:fs");
  const { pipeline } = await import("node:stream/promises");
  const hash = createHash("sha256");
  let size = 0;
  await pipeline(await download(asset.url, signal), async function* (source) {
    for await (const chunk of source) {
      size += chunk.length;
      if (size > asset.size) throw new Error("Oversized preview runtime download");
      hash.update(chunk);
      yield chunk;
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
  if (parts.some((part) => !part || /[<>:"\\|?*\x00-\x1f]/.test(part) ||
    /[. ]$/.test(part) || /^(?:con|prn|aux|nul|com[1-9¹²³]|lpt[1-9¹²³])(?:\.|$)/i.test(part))) {
    throw new Error("Unsafe preview runtime archive entry");
  }
  return parts;
}

async function extractRuntime(archive: string, target: string, signal: AbortSignal) {
  const { dirname, join } = await import("node:path");
  const { createReadStream } = await import("node:fs");
  const { mkdir, open } = await import("node:fs/promises");
  const directories = new Set([target]);
  const entries = new Set<string>();
  let expanded = 0;
  let output: FileHandle | undefined;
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
    const dest = join(target, ...parts);
    pending.push(async () => {
      const parent = dirname(dest);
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
      zip.push(part);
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
  const { lstat } = await import("node:fs/promises");
  const { join } = await import("node:path");
  const runtime = {
    node: join(dir, platform === "win32" ? "node.exe" : "node"),
    entry: join(dir, "hosting", "local-preview.mjs"),
  };
  try {
    if (!(await lstat(dir)).isDirectory()) return null;
    const required = [runtime.entry, runtime.node,
      join(dir, "hosting", "runner", ".engine", "quartz", ".quartz-cache", "transpiled-build.mjs")];
    for (const file of required) if (!(await lstat(file)).isFile()) return null;
    return runtime;
  } catch { return null; }
}

/** Install from the Langscape release only; subsequent previews need no network. */
export async function preparePreviewRuntime(signal: AbortSignal, onInstalling?: () => void, options: RuntimeOptions = {}): Promise<PreviewRuntime> {
  const { platform = process.platform, arch = process.arch, download = httpsBody } = options;
  if (!["darwin", "linux", "win32"].includes(platform) || !["x64", "arm64"].includes(arch)) {
    throw new Error(t("publish.localPreviewUnsupported"));
  }
  const { join } = await import("node:path");
  const { chmod, lstat, mkdir, mkdtemp, rename, rm } = await import("node:fs/promises");
  const cache = options.cache ?? await runtimeCache(platform);
  const dest = join(cache, `${release.tag}-${platform}-${arch}`);
  const installed = await installedRuntime(dest, platform);
  signal.throwIfAborted();
  if (installed) return installed;
  onInstalling?.();

  // Bound downloads even when a connection remains open but sends few bytes.
  const installSignal = AbortSignal.any([signal, AbortSignal.timeout(10 * 60_000)]);
  let scratch;
  try {
    await mkdir(cache, { recursive: true, mode: 0o700 });
    scratch = await mkdtemp(join(cache, ".install-"));
    const archive = join(scratch, "runtime.zip");
    const expansion = join(scratch, "runtime");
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
    return { node: join(dest, platform === "win32" ? "node.exe" : "node"), entry: join(dest, "hosting", "local-preview.mjs") };
  } catch (error) {
    signal.throwIfAborted();
    throw new Error(t("publish.localPreviewDownloadFailed"), { cause: error });
  } finally {
    if (scratch) await rm(scratch, { recursive: true, force: true, maxRetries: 3 }).catch(() => {});
  }
}
