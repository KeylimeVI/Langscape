import { createHash, randomBytes } from "node:crypto";
import { mkdtemp, readFile, readdir, rm, stat } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { Readable } from "node:stream";
import { zipSync, strToU8 } from "fflate";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import release from "../../hosting/preview-release.json";
import { preparePreviewRuntime } from "../../src/quartz/preview-runtime";

const engine = "hosting/runner/.engine/quartz/.quartz-cache/transpiled-build.mjs";
const exe = randomBytes(136 * 1024);
const fixture = (extra = {}) => zipSync({
  node: exe, "hosting/local-preview.mjs": strToU8("console.log('preview')"),
  [engine]: strToU8("export default () => {}"), "hosting/empty": strToU8(""), ...extra,
});

function releaseSource(data: Uint8Array, digest = createHash("sha256").update(data).digest("hex")) {
  const name = "langscape-preview-linux-x64.zip";
  const asset = `https://github.com/KeylimeVI/Langscape/releases/download/${release.tag}/${name}`;
  const manifest = {
    tag_name: release.tag,
    assets: [{ name, browser_download_url: asset, size: data.byteLength, digest: `sha256:${digest}` }],
  };
  return vi.fn(async (url: URL) => {
    if (url.hostname === "api.github.com") return Readable.from([Buffer.from(JSON.stringify(manifest))]);
    expect(url.href).toBe(asset);
    return Readable.from([data.subarray(0, 400), data.subarray(400)].map((part) => Buffer.from(part)));
  });
}

describe("Desktop preview runtime", () => {
  let cache: string;
  beforeEach(async () => { cache = await mkdtemp(join(tmpdir(), "langscape-preview-runtime-test-")); });
  afterEach(async () => { await rm(cache, { recursive: true, force: true }); });

  it("installs a verified archive once, then uses the local cache without a download", async () => {
    const signal = new AbortController().signal;
    const installing = vi.fn();
    const download = releaseSource(fixture());
    const options = { cache, platform: "linux", arch: "x64", download };
    const runtime = await preparePreviewRuntime(signal, installing, options);
    expect(installing).toHaveBeenCalledTimes(1);
    expect(download).toHaveBeenCalledTimes(2);
    expect(await readFile(runtime.node)).toEqual(exe);
    expect(await readFile(runtime.entry, "utf8")).toBe("console.log('preview')");
    expect(await readFile(join(cache, `${release.tag}-linux-x64`, "hosting", "empty"), "utf8")).toBe("");
    if (process.platform !== "win32") expect((await stat(runtime.node)).mode & 0o777).toBe(0o700);
    expect(await readdir(cache)).toEqual([`${release.tag}-linux-x64`]);
    expect(await preparePreviewRuntime(signal, installing, options)).toEqual(runtime);
    expect(download).toHaveBeenCalledTimes(2);
    expect(installing).toHaveBeenCalledTimes(1);
  });

  it("rejects incomplete or invalid downloads and leaves nothing installed", async () => {
    const signal = new AbortController().signal;
    const platform = "linux", arch = "x64";
    for (const download of [
      releaseSource(fixture(), "0".repeat(64)),
      releaseSource(fixture({ "../outside": strToU8("not installed") })),
      releaseSource(zipSync({ node: exe })),
    ]) {
      await expect(preparePreviewRuntime(signal, undefined, { cache, platform, arch, download }))
        .rejects.toThrow(/Could not download/);
      expect(await readdir(cache)).toEqual([]);
    }
  });

  it("does not download an asset for unsupported desktops", async () => {
    const download = vi.fn();
    await expect(preparePreviewRuntime(new AbortController().signal, undefined,
      { cache, platform: "linux", arch: "ia32", download })).rejects.toThrow(/not supported/);
    expect(download).not.toHaveBeenCalled();
  });
});
