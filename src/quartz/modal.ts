import { Modal, Notice, type App } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { describeError } from "../utils/errors";
import { exportSize, MAX_EXPORT_BYTES, planQuartzExport, saveQuartzExport, type QuartzExport } from "./export";

export class QuartzExportModal extends Modal {
  constructor(app: App, private readonly fonts: FontRecord[], private readonly alignment: TreeAlignment) {
    super(app);
  }

  async onOpen(): Promise<void> {
    const root = this.contentEl;
    root.createEl("h2", { text: t("quartz.command") });
    const status = root.createEl("p", { text: t("quartz.scanning") });
    try {
      const plan = await planQuartzExport(this.app, this.fonts, this.alignment);
      if (!status.parentElement) return;
      status.textContent = t("quartz.local");
      this.review(plan);
    } catch (error) {
      status.textContent = t("quartz.failed", { error: describeError(error) });
    }
  }

  private review(plan: QuartzExport): void {
    const root = this.contentEl;
    const selected = new Set<string>();
    const selectedViews = new Set<string>(plan.views.filter((v) => v.referenced).map((v) => v.path));
    const selection = (): QuartzExport => ({
      ...plan,
      views: plan.views.filter(({ path }) => selectedViews.has(path)),
      fonts: plan.fonts.filter(({ path }) => selected.has(path)),
    });
    const files = [...plan.notes, ...plan.media, ...plan.views.filter((v) => v.referenced)];
    if (plan.notes.length) {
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

    if (plan.views.length) {
      root.createEl("h3", { text: t("quartz.views") });
      root.createEl("p", { cls: "setting-item-description", text: t("quartz.viewsHint") });
      const list = root.createDiv({ cls: "langscape-quartz-files" });
      for (const item of plan.views) {
        const row = list.createEl("label", { cls: "langscape-quartz-font" });
        const box = row.createEl("input", { type: "checkbox" });
        box.checked = selectedViews.has(item.path);
        const label = row.createDiv();
        label.createDiv({ text: item.path });
        if (item.referenced) {
          label.createDiv({ cls: "setting-item-description", text: t("quartz.viewReferenced") });
        }
        box.addEventListener("change", () => {
          if (box.checked) selectedViews.add(item.path);
          else selectedViews.delete(item.path);
          update();
        });
      }
    }

    if (plan.fonts.length) {
      root.createEl("h3", { text: t("quartz.fonts") });
      root.createEl("p", { cls: "setting-item-description", text: t("quartz.license") });
      const list = root.createDiv({ cls: "langscape-quartz-files" });
      for (const { font, path } of plan.fonts) {
        const row = list.createEl("label", { cls: "langscape-quartz-font" });
        const box = row.createEl("input", { type: "checkbox" });
        const label = row.createDiv();
        label.createDiv({ text: font.nickname ? `${font.displayName} · ${font.nickname}` : font.displayName });
        label.createDiv({ cls: "setting-item-description", text: path });
        box.addEventListener("change", () => {
          if (box.checked) selected.add(path);
          else selected.delete(path);
          update();
        });
      }
    }

    const summary = root.createEl("p", { attr: { "aria-live": "polite" } });
    const buttons = root.createDiv({ cls: "modal-button-container" });
    const settings = buttons.createEl("button", { text: t("quartz.settings") });
    const bundle = buttons.createEl("button", { cls: "mod-cta", text: t("quartz.bundle") });
    const update = () => {
      const size = exportSize(selection());
      bundle.disabled = !plan.notes.length || size > MAX_EXPORT_BYTES;
      summary.textContent = size > MAX_EXPORT_BYTES ? t("quartz.tooLarge") :
        t("quartz.size", { size: (size / 1048576).toFixed(2) });
    };
    update();
    const save = async (includeContent: boolean) => {
      const controls = root.querySelectorAll<HTMLInputElement | HTMLButtonElement>("input, button");
      controls.forEach((el) => el.disabled = true);
      try {
        const path = await saveQuartzExport(this.app, selection(), includeContent);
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
