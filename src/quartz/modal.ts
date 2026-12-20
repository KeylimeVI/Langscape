import { Modal, Notice, type App } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { describeError } from "../utils/errors";
import {
  exportSize, MAX_EXPORT_BYTES, planQuartzExport, readPublishExclusions, saveQuartzExport,
  selectQuartzFiles, type QuartzExport,
} from "./export";

export class QuartzExportModal extends Modal {
  constructor(app: App, private readonly fonts: FontRecord[], private readonly alignment: TreeAlignment) {
    super(app);
  }

  async onOpen(): Promise<void> {
    const root = this.contentEl;
    root.createEl("h2", { text: t("quartz.command") });
    const status = root.createEl("p", { text: t("quartz.scanning") });
    try {
      const [plan, exclusions] = await Promise.all([
        planQuartzExport(this.app, this.fonts, this.alignment),
        readPublishExclusions(this.app),
      ]);
      if (!status.parentElement) return;
      status.textContent = t("quartz.local");
      this.review(selectQuartzFiles(plan, [], exclusions));
    } catch (error) {
      status.textContent = t("quartz.failed", { error: describeError(error) });
    }
  }

  private review(plan: QuartzExport): void {
    const root = this.contentEl;
    const files = [...plan.notes, ...plan.media, ...plan.views, ...plan.fonts, ...plan.assets];
    if (files.length) {
      const details = root.createEl("details");
      details.createEl("summary", { text: t("quartz.contents", {
        notes: plan.notes.length, media: plan.media.length,
      }) });
      const list = details.createEl("ul", { cls: "langscape-quartz-files" });
      for (const { path } of files) list.createEl("li", { text: path });
      root.createEl("p", { cls: "setting-item-description", text: t("quartz.review") });
    } else {
      root.createEl("p", { text: t("quartz.noNotes") });
    }

    const summary = root.createEl("p", { attr: { "aria-live": "polite" } });
    const buttons = root.createDiv({ cls: "modal-button-container" });
    const settings = buttons.createEl("button", { text: t("quartz.settings") });
    const bundle = buttons.createEl("button", { cls: "mod-cta", text: t("quartz.bundle") });
    const update = () => {
      const size = exportSize(plan);
      bundle.disabled = !files.length || size > MAX_EXPORT_BYTES;
      summary.textContent = size > MAX_EXPORT_BYTES ? t("quartz.tooLarge") :
        t("quartz.size", { size: (size / 1048576).toFixed(2) });
    };
    update();
    const save = async (includeContent: boolean) => {
      const controls = root.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button");
      controls.forEach((el) => el.disabled = true);
      try {
        const path = await saveQuartzExport(this.app, plan, includeContent);
        new Notice(t("quartz.saved", { path }));
        this.close();
      } catch (error) {
        controls.forEach((el) => el.disabled = false);
        update();
        new Notice(t("quartz.failed", { error: describeError(error) }));
      }
    };
    settings.addEventListener("click", () => void save(false));
    bundle.addEventListener("click", () => void save(true));
  }

  onClose(): void {
    this.contentEl.empty();
  }
}
