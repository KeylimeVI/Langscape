import { Platform } from "obsidian";
import { t } from "../i18n";
import { preparePreviewRuntime, type PreviewRuntime } from "./preview-runtime";
import type { SitePlan } from "./themes";

function readyUrl(line: string): string | null {
  const match = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})\/preview\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/$/.exec(line);
  return match && Number(match[1]) <= 65535 ? line : null;
}

/** One preview per plugin instance. Node APIs aren't loaded on mobile. */
export class LocalPreview {
  private active?: AbortController;

  constructor(private readonly prepare: (signal: AbortSignal, onInstalling?: () => void) => Promise<PreviewRuntime> = preparePreviewRuntime) {}

  stop(): void {
    this.active?.abort();
    this.active = undefined;
  }

  async launch(archive: Uint8Array, title: string, plan: SitePlan, onInstalling?: () => void): Promise<string> {
    if (!Platform.isDesktop) {
      throw new Error(t("publish.localPreviewUnsupported"));
    }
    this.stop();
    const lifetime = new AbortController();
    this.active = lifetime;
    try {
      const { node, entry } = await this.prepare(lifetime.signal, onInstalling);
      let pathMod: typeof import("node:path") | undefined;
      let childProcessMod: typeof import("node:child_process") | undefined;
      if (Platform.isDesktop) {
        [pathMod, childProcessMod] = await Promise.all([
          import("node:path"),
          import("node:child_process"),
        ]);
      }
      if (!pathMod || !childProcessMod) throw new Error(t("publish.localPreviewUnsupported"));
      const { spawn } = childProcessMod;
      if (lifetime.signal.aborted) throw new Error(t("publish.localPreviewStopped"));

      return await new Promise<string>((resolve, reject) => {
        const child = spawn(node, [entry, title, plan, String(archive.byteLength)], {
          cwd: pathMod.dirname(entry),
          windowsHide: true,
          stdio: ["pipe", "pipe", "ignore"],
          // No publisher credentials, NODE_OPTIONS, NODE_PATH or Electron flags.
          env: {
            SystemRoot: process.env.SystemRoot,
            SystemDrive: process.env.SystemDrive,
            windir: process.env.windir,
            USERPROFILE: process.env.USERPROFILE,
            TEMP: process.env.TEMP,
            TMP: process.env.TMP,
            TMPDIR: process.env.TMPDIR,
          },
        });
        let output = "";
        let ready = false;
        const timers = typeof window !== "undefined" ? window : globalThis;
        const timeout = timers.setTimeout(() => {
          reject(new Error(t("publish.localPreviewTimeout")));
          lifetime.abort();
        }, 240_000);
        // EOF tells the companion to abort its build or stop serving and clean up.
        const stop = () => {
          timers.clearTimeout(timeout);
          child.stdin.destroy();
          reject(new Error(t("publish.localPreviewStopped")));
        };
        lifetime.signal.addEventListener("abort", stop, { once: true });
        child.stdin.on("error", () => { /* The companion may exit without reading the full ZIP. */ });
        child.on("error", () => reject(new Error(t("publish.localPreviewRuntime"))));
        child.once("close", (code) => {
          lifetime.signal.removeEventListener("abort", stop);
          timers.clearTimeout(timeout);
          if (this.active === lifetime) this.active = undefined;
          if (!ready) reject(new Error(t(code === 2 ? "publish.localPreviewInvalid"
            : code === 3 ? "publish.localPreviewTooLarge"
            : code === 4 ? "publish.localPreviewRuntime" : "publish.localPreviewFailed")));
        });
        child.stdout.setEncoding("utf8").on("data", (chunk: string) => {
          if (ready) return;
          output += chunk;
          const newline = output.indexOf("\n");
          if (newline < 0 && output.length <= 128) return;
          const url = newline >= 0 ? readyUrl(output.slice(0, newline).replace(/\r$/, "")) : null;
          if (!url) {
            reject(new Error(t("publish.localPreviewFailed")));
            lifetime.abort();
            return;
          }
          ready = true;
          timers.clearTimeout(timeout);
          resolve(url);
        });
        child.stdin.write(archive);
      });
    } catch (error) {
      const cancelled = lifetime.signal.aborted && error instanceof Error && error.name === "AbortError";
      if (this.active === lifetime) this.stop();
      if (cancelled) throw new Error(t("publish.localPreviewStopped"));
      throw error;
    }
  }
}
