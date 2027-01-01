import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = path.resolve(import.meta.dirname, "../..");

describe("mobile bundle safety", () => {
  it("uses browser platform in esbuild so third-party packages do not pull in Node built-ins", () => {
    const config = readFileSync(path.join(ROOT, "esbuild.config.mjs"), "utf8");
    expect(config).toMatch(/platform:\s*["']browser["']/);
  });

  it("does not emit top-level Node module/process/buffer requires in main.js", () => {
    const mainPath = path.join(ROOT, "main.js");
    if (!existsSync(mainPath)) return;
    const bundle = readFileSync(mainPath, "utf8");
    for (const forbidden of ["module", "process", "buffer"]) {
      expect(bundle).not.toContain(`require("${forbidden}")`);
      expect(bundle).not.toContain(`require('${forbidden}')`);
    }
  });
});
