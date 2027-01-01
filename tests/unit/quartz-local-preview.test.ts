import { afterEach, describe, expect, it, vi } from "vitest";
import { fileURLToPath } from "node:url";
import { LocalPreview } from "../../src/quartz/local-preview";

const runtime = {
  entry: fileURLToPath(new URL("../fixtures/local-preview/local-preview.mjs", import.meta.url)),
  node: process.execPath,
};
const archive = Buffer.from("export-zip");

describe("Local Quartz preview launcher", () => {
  const prepare = vi.fn(async (_signal: AbortSignal, onInstalling?: () => void) => {
    onInstalling?.();
    return runtime;
  });
  const preview = new LocalPreview(prepare);
  afterEach(() => preview.stop());

  it("passes the archive and build settings to a local process and accepts the scoped loopback URL", async () => {
    const installing = vi.fn();
    await expect(preview.launch(archive, "Local title", "paid", installing)).resolves.toBe(
      "http://127.0.0.1:53834/preview/7ceecdae-19ff-4323-9c03-956429e16bde/",
    );
    expect(installing).toHaveBeenCalledTimes(1);
  });

  it("rejects unexpected URLs and explains an unprepared renderer", async () => {
    await expect(preview.launch(archive, "Unexpected URL", "free")).rejects.toThrow(/Could not build/);
    await expect(preview.launch(archive, "Unprepared", "free")).rejects.toThrow(/Could not start/);
  });

  it("cancels a pending runtime installation when the plugin stops", async () => {
    prepare.mockImplementationOnce((signal) => new Promise((_, reject) => {
      signal.addEventListener("abort", () => reject(signal.reason), { once: true });
    }));
    const working = preview.launch(archive, "Test", "free");
    preview.stop();
    await expect(working).rejects.toThrow(/Local preview stopped/);
  });
});
