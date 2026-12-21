import { afterEach, describe, expect, it } from "vitest";
import { fileURLToPath } from "node:url";
import { LocalPreview } from "../../src/quartz/local-preview";

const setup = {
  entry: fileURLToPath(new URL("../fixtures/local-preview/local-preview.mjs", import.meta.url)),
  node: process.execPath,
};
const archive = Buffer.from("export-zip");

describe("Local Quartz preview launcher", () => {
  const preview = new LocalPreview();
  afterEach(() => preview.stop());

  it("passes the archive and build settings to a local process and accepts the scoped loopback URL", async () => {
    await expect(preview.launch(setup, archive, "Local title", "paid")).resolves.toBe(
      "http://127.0.0.1:53834/preview/7ceecdae-19ff-4323-9c03-956429e16bde/",
    );
  });

  it("rejects unexpected URLs and explains an unprepared renderer", async () => {
    await expect(preview.launch(setup, archive, "Unexpected URL", "free")).rejects.toThrow(/Could not build/);
    await expect(preview.launch(setup, archive, "Unprepared", "free")).rejects.toThrow(/needs Node.js 24/);
  });

  it("rejects relative and option-like executable paths", async () => {
    await expect(preview.launch({ ...setup, entry: "local-preview.mjs" }, archive, "Test", "free"))
      .rejects.toThrow(/full paths/);
    await expect(preview.launch({ ...setup, node: "--help" }, archive, "Test", "free"))
      .rejects.toThrow(/full paths/);
  });
});
