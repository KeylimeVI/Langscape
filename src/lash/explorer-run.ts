import { App, Modal, Notice, setIcon, TFile } from "obsidian";
import { t } from "../i18n";
import type { LexurgyService } from "../lexurgy/service";
import type LangscapePlugin from "../main";
import { describeError } from "../utils/errors";
import { previewLash } from "./vault";

export interface OverwriteConfirmDecision {
  confirmed: boolean;
  dontRemindAgain: boolean;
}

const MAX_LISTED_OVERWRITES = 8;

export class LashOverwriteConfirmModal extends Modal {
  private settled = false;
  private checkboxEl: HTMLInputElement | null = null;

  constructor(
    app: App,
    private readonly scriptName: string,
    private readonly overwrittenPaths: readonly string[],
    private readonly onDecision: (decision: OverwriteConfirmDecision) => void
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("langscape-lash-confirm-modal");

    contentEl.createEl("h2", { text: t("lash.explorer.overwriteTitle") });
    contentEl.createEl("p", {
      cls: "langscape-lash-confirm-desc",
      text:
        this.overwrittenPaths.length === 1
          ? t("lash.explorer.overwriteOne", { name: this.scriptName })
          : t("lash.explorer.overwriteMany", {
              name: this.scriptName,
              count: this.overwrittenPaths.length,
            }),
    });

    const list = contentEl.createEl("ul", { cls: "langscape-lash-confirm-list" });
    const shown = this.overwrittenPaths.slice(0, MAX_LISTED_OVERWRITES);
    for (const path of shown) {
      list.createEl("li").createEl("code", { cls: "langscape-lash-path", text: path });
    }
    const extra = this.overwrittenPaths.length - shown.length;
    if (extra > 0) {
      list.createEl("li", {
        cls: "langscape-lash-confirm-more",
        text: t("lash.explorer.overwriteMore", { count: extra }),
      });
    }

    const checkRow = contentEl.createEl("label", { cls: "langscape-lash-confirm-check" });
    const checkbox = checkRow.createEl("input", {
      cls: "langscape-lash-confirm-checkbox",
      attr: { type: "checkbox" },
    });
    this.checkboxEl = checkbox;
    checkRow.createSpan({ text: t("lash.explorer.dontRemindAgain") });

    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const runBtn = buttons.createEl("button", {
      cls: "mod-warning langscape-lash-confirm-run",
      text: t("lash.explorer.runAnyway"),
      attr: { type: "button" },
    });
    runBtn.addEventListener("click", () => {
      this.finish({
        confirmed: true,
        dontRemindAgain: this.checkboxEl?.checked ?? false,
      });
    });

    const cancelBtn = buttons.createEl("button", {
      cls: "langscape-lash-confirm-cancel",
      text: t("common.cancel"),
      attr: { type: "button" },
    });
    cancelBtn.addEventListener("click", () => {
      this.finish({ confirmed: false, dontRemindAgain: false });
    });
  }

  onClose(): void {
    this.finish({ confirmed: false, dontRemindAgain: false });
    this.checkboxEl = null;
    this.contentEl.empty();
  }

  private finish(decision: OverwriteConfirmDecision): void {
    if (this.settled) return;
    this.settled = true;
    this.onDecision(decision);
    this.close();
  }
}

export function confirmLashOverwrite(
  app: App,
  scriptName: string,
  overwrittenPaths: readonly string[]
): Promise<OverwriteConfirmDecision> {
  return new Promise((resolve) => {
    const modal = new LashOverwriteConfirmModal(app, scriptName, overwrittenPaths, resolve);
    modal.open();
  });
}

function summarizeOutput(output: readonly string[]): string {
  const joined = output.map((item) => item.trim()).filter(Boolean).join(" · ");
  if (joined.length <= 140) return joined;
  return `${joined.slice(0, 137)}…`;
}

/**
 * Execute a `.lash` file directly from the file explorer.
 * On the first run of a script that overwrites existing notes, asks for confirmation
 * with an optional "Don't remind me again" checkbox.
 */
export async function runLashScriptFile(
  plugin: LangscapePlugin,
  lexurgy: LexurgyService,
  file: TFile,
  confirmFn: typeof confirmLashOverwrite = confirmLashOverwrite
): Promise<boolean> {
  try {
    const source = await plugin.app.vault.read(file);
    if (!source.trim()) {
      new Notice(t("lash.explorer.emptyScript", { name: file.basename }));
      return false;
    }

    const plan = await previewLash(
      plugin.app,
      source,
      [],
      (changes, words) => lexurgy.apply(changes, words),
      file.path
    );

    const overwrites = plan.writes.filter((w) => w.before !== null);
    const settings = plugin.settings;
    const confirmedList = settings?.lashConfirmedScripts ?? [];
    const alreadyConfirmed =
      settings?.lashSkipOverwriteWarning === true || confirmedList.includes(file.path);

    if (overwrites.length > 0 && !alreadyConfirmed) {
      const decision = await confirmFn(
        plugin.app,
        file.basename,
        overwrites.map((w) => w.path)
      );
      if (!decision.confirmed) return false;
      if (settings) {
        if (!Array.isArray(settings.lashConfirmedScripts)) {
          settings.lashConfirmedScripts = [];
        }
        if (!settings.lashConfirmedScripts.includes(file.path)) {
          settings.lashConfirmedScripts.push(file.path);
        }
        if (decision.dontRemindAgain) {
          settings.lashSkipOverwriteWarning = true;
        }
        await plugin.saveSettings?.();
      }
    }

    if (plan.writes.length > 0) {
      await plan.commit();
    }

    const writeCount = plan.writes.length;
    const outputSnippet = summarizeOutput(plan.output);
    if (writeCount > 0 && outputSnippet) {
      new Notice(
        t("lash.explorer.ranWritesAndOutput", {
          name: file.basename,
          count: writeCount,
          output: outputSnippet,
        })
      );
    } else if (writeCount === 1) {
      new Notice(t("lash.explorer.ranOne", { name: file.basename }));
    } else if (writeCount > 1) {
      new Notice(t("lash.explorer.ranMany", { name: file.basename, count: writeCount }));
    } else if (outputSnippet) {
      new Notice(t("lash.explorer.ranOutput", { name: file.basename, output: outputSnippet }));
    } else {
      new Notice(t("lash.explorer.ranNoChanges", { name: file.basename }));
    }
    return true;
  } catch (error) {
    new Notice(
      t("lash.explorer.runFailed", {
        name: file.basename,
        error: describeError(error),
      })
    );
    return false;
  }
}

/**
 * Attach a subtle Run button to `.lash` items inside Obsidian's File Explorer tree.
 * Returns a cleanup callback that disconnects observers and removes injected buttons.
 */
export function registerLashExplorerRunner(
  plugin: LangscapePlugin,
  lexurgy: LexurgyService,
  confirmFn: typeof confirmLashOverwrite = confirmLashOverwrite
): () => void {
  const observers = new Map<HTMLElement, MutationObserver>();
  const running = new Set<string>();
  let disposed = false;

  const decorateTitle = (titleEl: HTMLElement): void => {
    const path = titleEl.getAttribute("data-path") ?? "";
    const isLash = /\.lash$/i.test(path);
    const existing = titleEl.querySelector<HTMLButtonElement>(
      ":scope > .langscape-lash-explorer-run"
    );
    const tagEl = titleEl.querySelector<HTMLElement>(":scope > .nav-file-tag");
    if (!isLash) {
      existing?.remove();
      return;
    }
    if (existing) {
      existing.dataset.path = path;
      if (tagEl && existing.nextElementSibling !== tagEl) {
        titleEl.insertBefore(existing, tagEl);
      }
      return;
    }

    const tooltip = t("lash.explorer.runTooltip");
    const btn = createEl("button", {
      cls: "langscape-lash-explorer-run clickable-icon",
      attr: {
        type: "button",
        "aria-label": tooltip,
        title: tooltip,
      },
    });
    if (btn.ownerDocument !== titleEl.ownerDocument) {
      titleEl.ownerDocument.adoptNode(btn);
    }
    btn.dataset.path = path;
    setIcon(btn, "play");

    const stopPropagation = (event: Event): void => {
      event.preventDefault();
      event.stopPropagation();
    };
    btn.addEventListener("pointerdown", stopPropagation);
    btn.addEventListener("mousedown", stopPropagation);
    btn.addEventListener("click", (event) => {
      event.preventDefault();
      event.stopPropagation();
      const targetPath = btn.dataset.path ?? "";
      if (!targetPath || running.has(targetPath)) return;
      const abstract = plugin.app.vault?.getAbstractFileByPath?.(targetPath);
      if (!(abstract instanceof TFile)) return;
      running.add(targetPath);
      btn.disabled = true;
      btn.classList.add("is-running");
      void runLashScriptFile(plugin, lexurgy, abstract, confirmFn).finally(() => {
        running.delete(targetPath);
        btn.disabled = false;
        btn.classList.remove("is-running");
      });
    });

    if (tagEl) {
      titleEl.insertBefore(btn, tagEl);
    } else {
      titleEl.appendChild(btn);
    }
  };

  const scanNode = (node: Node): void => {
    if (!node.instanceOf(HTMLElement)) return;
    if (node.classList.contains("langscape-lash-explorer-run")) return;
    if (node.classList.contains("nav-file-tag") && node.parentElement?.matches(".nav-file-title[data-path]")) {
      decorateTitle(node.parentElement);
      return;
    }
    if (node.matches(".nav-file-title[data-path]")) {
      decorateTitle(node);
    }
    node
      .querySelectorAll<HTMLElement>(".nav-file-title[data-path]")
      .forEach((el) => decorateTitle(el));
  };

  const attachExplorer = (container: HTMLElement): void => {
    scanNode(container);
    if (observers.has(container) || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver((mutations) => {
      for (const mutation of mutations) {
        if (mutation.type === "attributes" && mutation.target.instanceOf(HTMLElement)) {
          if (mutation.target.matches(".nav-file-title[data-path]")) {
            decorateTitle(mutation.target);
          }
          continue;
        }
        for (const added of mutation.addedNodes) {
          scanNode(added);
        }
      }
    });
    observer.observe(container, {
      childList: true,
      subtree: true,
      attributes: true,
      attributeFilter: ["data-path"],
    });
    observers.set(container, observer);
  };

  const syncAll = (): void => {
    if (disposed) return;
    const leaves = plugin.app.workspace?.getLeavesOfType?.("file-explorer") ?? [];
    const activeContainers = new Set<HTMLElement>();
    for (const leaf of leaves) {
      const container = leaf.view?.containerEl;
      if (container?.instanceOf(HTMLElement)) {
        activeContainers.add(container);
        attachExplorer(container);
      }
    }
    for (const [container, observer] of observers.entries()) {
      if (!activeContainers.has(container)) {
        observer.disconnect();
        observers.delete(container);
      }
    }
  };

  syncAll();
  plugin.app.workspace?.onLayoutReady?.(() => syncAll());
  if (typeof plugin.app.workspace?.on === "function") {
    plugin.registerEvent(plugin.app.workspace.on("layout-change", () => syncAll()));
  }

  // Keep per-script confirmation history in sync if a .lash file is renamed or deleted.
  if (typeof plugin.app.vault?.on === "function") {
    plugin.registerEvent(
      plugin.app.vault.on("rename", (file, oldPath) => {
        const list = plugin.settings?.lashConfirmedScripts;
        if (!Array.isArray(list)) return;
        const idx = list.indexOf(oldPath);
        if (idx >= 0) {
          list[idx] = file.path;
          void plugin.saveSettings?.();
        }
      })
    );
    plugin.registerEvent(
      plugin.app.vault.on("delete", (file) => {
        const list = plugin.settings?.lashConfirmedScripts;
        if (!Array.isArray(list)) return;
        const idx = list.indexOf(file.path);
        if (idx >= 0) {
          list.splice(idx, 1);
          void plugin.saveSettings?.();
        }
      })
    );
  }

  return () => {
    disposed = true;
    for (const [container, observer] of observers.entries()) {
      observer.disconnect();
      container
        .querySelectorAll(".langscape-lash-explorer-run")
        .forEach((btn) => btn.remove());
    }
    observers.clear();
  };
}
