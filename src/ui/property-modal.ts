import { App, Modal, Notice, Setting, TFile } from "obsidian";
import { t } from "../i18n";
import { describeError } from "../utils/errors";

export class AddPropertyModal extends Modal {
  private nameInput: HTMLInputElement | null = null;
  private valueInput: HTMLInputElement | null = null;

  constructor(
    app: App,
    private readonly file: TFile
  ) {
    super(app);
  }

  onOpen(): void {
    const { contentEl } = this;
    contentEl.empty();
    contentEl.addClass("langscape-property-modal");
    contentEl.createEl("h2", { text: t("propertyModal.title") });

    const submit = (): void => {
      void this.save();
    };

    new Setting(contentEl)
      .setName(t("propertyModal.nameLabel"))
      .addText((text) => {
        this.nameInput = text.inputEl;
        text.setPlaceholder(t("propertyModal.namePlaceholder"));
        text.inputEl.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            submit();
          }
        });
        text.inputEl.focus();
      });

    new Setting(contentEl)
      .setName(t("propertyModal.valueLabel"))
      .addText((text) => {
        this.valueInput = text.inputEl;
        text.setPlaceholder(t("propertyModal.valuePlaceholder"));
        text.inputEl.addEventListener("keydown", (event) => {
          if (event.key === "Enter") {
            event.preventDefault();
            submit();
          }
        });
      });

    const buttons = contentEl.createDiv({ cls: "modal-button-container" });
    const addBtn = buttons.createEl("button", {
      cls: "mod-cta",
      text: t("propertyModal.add"),
      attr: { type: "button" },
    });
    addBtn.addEventListener("click", submit);
    const cancelBtn = buttons.createEl("button", {
      text: t("common.cancel"),
      attr: { type: "button" },
    });
    cancelBtn.addEventListener("click", () => this.close());
  }

  onClose(): void {
    this.nameInput = null;
    this.valueInput = null;
    this.contentEl.empty();
  }

  async save(): Promise<boolean> {
    const key = this.nameInput?.value.trim() ?? "";
    const value = this.valueInput?.value ?? "";
    if (!key) {
      new Notice(t("propertyModal.emptyName"));
      return false;
    }
    try {
      await this.app.fileManager.processFrontMatter(
        this.file,
        (frontmatter: Record<string, unknown>) => {
          frontmatter[key] = value;
        }
      );
      this.close();
      return true;
    } catch (error) {
      new Notice(
        t("propertyModal.failed", {
          error: describeError(error),
        })
      );
      return false;
    }
  }
}
