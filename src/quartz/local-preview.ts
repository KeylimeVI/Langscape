import type { App } from "obsidian";
import { t } from "../i18n";
import type { SitePlan } from "./themes";

const SETUP_KEY = "langscape-local-preview";
export const LOCAL_PREVIEW_SETUP_URL = "https://github.com/KeylimeVI/Langscape/blob/beta/docs/quartz.md#desktop-preview-setup";

export interface LocalPreviewSetup {
  entry: string;
  node: string;
}

export function readLocalPreviewSetup(app: App): LocalPreviewSetup {
  const value = app.loadLocalStorage?.(SETUP_KEY);
  return {
    entry: typeof value?.entry === "string" ? value.entry : "",
    node: typeof value?.node === "string" ? value.node : "",
  };
}

export function saveLocalPreviewSetup(app: App, setup: LocalPreviewSetup): void {
  // Executable paths are machine preferences, not vault/synced settings.
  app.saveLocalStorage?.(SETUP_KEY, { entry: setup.entry.trim(), node: setup.node.trim() });
}

function readyUrl(line: string): string | null {
  const match = /^http:\/\/127\.0\.0\.1:([1-9]\d{0,4})\/preview\/[0-9a-f]{8}(?:-[0-9a-f]{4}){3}-[0-9a-f]{12}\/$/.exec(line);
  return match && Number(match[1]) <= 65535 ? line : null;
}

/** One preview per plugin instance. Node APIs aren't loaded on mobile. */
export class LocalPreview {
  private active?: AbortController;

  stop(): void {
    this.active?.abort();
    this.active = undefined;
  }

  async launch(setup: LocalPreviewSetup, archive: Uint8Array, title: string, plan: SitePlan): Promise<string> {
    this.stop();
    const lifetime = new AbortController();
    this.active = lifetime;
    try {
      const { basename, dirname, isAbsolute } = await import("node:path");
      const { spawn } = await import("node:child_process");
      const { entry } = setup;
      if (!isAbsolute(entry) || basename(entry) !== "local-preview.mjs" || (setup.node && !isAbsolute(setup.node))) {
        throw new Error(t("publish.localPreviewPathError"));
      }
      if (lifetime.signal.aborted) throw new Error(t("publish.localPreviewStopped"));

      return await new Promise<string>((resolve, reject) => {
        const child = spawn(setup.node || "node", [entry, title, plan, String(archive.byteLength)], {
          cwd: dirname(entry),
          windowsHide: true,
          stdio: ["pipe", "pipe", "ignore"],
          // No publisher credentials, NODE_OPTIONS, NODE_PATH or Electron flags.
          env: {
            PATH: process.env.PATH,
            SystemRoot: process.env.SystemRoot,
            TEMP: process.env.TEMP,
            TMP: process.env.TMP,
            TMPDIR: process.env.TMPDIR,
          },
        });
        let output = "";
        let ready = false;
        const timeout = setTimeout(() => {
          reject(new Error(t("publish.localPreviewTimeout")));
          lifetime.abort();
        }, 240_000);
        // EOF tells the companion to abort its build or stop serving and clean up.
        const stop = () => {
          clearTimeout(timeout);
          child.stdin.destroy();
          reject(new Error(t("publish.localPreviewStopped")));
        };
        lifetime.signal.addEventListener("abort", stop, { once: true });
        child.stdin.on("error", () => { /* The companion may exit without reading the full ZIP. */ });
        child.on("error", () => reject(new Error(t("publish.localPreviewRuntime"))));
        child.once("close", (code) => {
          lifetime.signal.removeEventListener("abort", stop);
          clearTimeout(timeout);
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
          clearTimeout(timeout);
          resolve(url);
        });
        child.stdin.write(archive);
      });
    } catch (error) {
      if (this.active === lifetime) this.stop();
      throw error;
    }
  }
}
