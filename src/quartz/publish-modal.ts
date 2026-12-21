import { Modal, type App } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { LocalPreview } from "./local-preview";
import type { TreeAlignment } from "../trees/render";
import { renderPublishPanel, type PublishPanelController } from "./publish-editor";

export class PublishModal extends Modal {
  private closed = false;
  private panel: PublishPanelController | null = null;

  constructor(
    app: App, private readonly fonts: FontRecord[], private readonly alignment: TreeAlignment,
    private readonly localPreview?: LocalPreview,
  ) {
    super(app);
  }

  onOpen(): void {
    this.closed = false;
    const root = this.contentEl;
    root.empty();
    root.addClass("langscape-publish");
    root.createEl("h2", { text: t("publish.command") });
    const body = root.createDiv();
    this.panel = renderPublishPanel(body, this.app, this.fonts, this.alignment, {
      isDisposed: () => this.closed,
      localPreview: this.localPreview,
    });
  }

  onClose(): void {
    this.closed = true;
    this.panel?.dispose();
    this.panel = null;
    this.contentEl.empty();
  }
}
