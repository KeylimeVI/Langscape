import { setIcon, TextFileView, type EventRef, type TAbstractFile, type WorkspaceLeaf } from "obsidian";
import { t } from "../i18n";
import type { LexurgyService } from "../lexurgy/service";
import { previewLash, type LashPreview } from "./vault";

export const LASH_VIEW_TYPE = "langscape-lash";
export const NEW_LASH_TEMPLATE = '"Lash is ready." > print\n';

interface LashCard {
  source: HTMLTextAreaElement;
  args: HTMLTextAreaElement;
  preview: HTMLButtonElement;
  apply: HTMLButtonElement;
  status: HTMLElement;
  details: HTMLElement;
}

export class LashView extends TextFileView {
  private source = "";
  private card: LashCard | null = null;
  private readonly vaultEvents: EventRef[] = [];
  private scriptCheck: object | null = null;
  private revision = 0;
  private busy: "preview" | "apply" | null = null;
  private plan: LashPreview | null = null;
  private status: { state: string; text: string } | null = null;

  constructor(leaf: WorkspaceLeaf, private readonly lexurgy: LexurgyService) {
    super(leaf);
    this.navigation = true;
  }

  getViewType(): string { return LASH_VIEW_TYPE; }
  getDisplayText(): string { return this.file?.basename ?? t("lash.title"); }
  getIcon(): string { return "terminal"; }
  getViewData(): string { return this.source; }

  setViewData(data: string, clear: boolean): void {
    if (!clear && this.source === data) return;
    this.source = data;
    if (this.card) {
      this.card.source.value = data;
      if (clear) this.card.args.value = "";
    }
    if (clear) this.scriptCheck = null;
    this.invalidate();
  }

  clear(): void { this.setViewData("", true); }

  async onOpen(): Promise<void> {
    this.contentEl.addClass("langscape-lash-view");
    this.render();
    const { vault } = this.app;
    this.vaultEvents.push(
      vault.on("create", () => this.onVaultChange()),
      vault.on("delete", () => this.onVaultChange()),
      vault.on("rename", () => this.onVaultChange()),
      vault.on("modify", (file) => { void this.onVaultModify(file); })
    );
  }

  async onClose(): Promise<void> {
    for (const event of this.vaultEvents.splice(0)) this.app.vault.offref(event);
    this.card = null;
    this.scriptCheck = null;
    this.invalidate();
    this.status = null;
    this.contentEl.empty();
  }

  private onVaultChange(): void {
    // The runtime does not expose dependencies; any vault change might affect a preview.
    // During Apply the runtime checks its write plan; our own writes emit these events too.
    if (this.plan || this.busy === "preview") this.invalidate();
  }

  private async onVaultModify(file: TAbstractFile): Promise<void> {
    if (!this.plan && this.busy !== "preview") return;
    const script = this.file;
    if (!script || file !== script) {
      this.onVaultChange();
      return;
    }

    // Our debounced editor save also emits modify. Only invalidate if the
    // on-disk script differs; block Apply while checking it.
    const check = {};
    this.scriptCheck = check;
    this.renderStatus();
    let unchanged = false;
    try {
      unchanged = (await this.app.vault.read(script)) === this.source;
    } catch {
      // If the file can't be checked, the preview is no longer safe to apply.
    }
    if (this.scriptCheck !== check) return;
    this.scriptCheck = null;
    if (this.file === script && !unchanged) this.onVaultChange();
    this.renderStatus();
  }

  private invalidate(): void {
    const hadPreview = this.plan !== null || this.busy === "preview";
    this.revision++;
    this.plan = null;
    this.status = hadPreview ? { state: "stale", text: t("lash.stale") } : null;
    this.renderDetails(null);
    this.renderStatus();
  }

  private render(): void {
    this.contentEl.empty();
    const card = this.contentEl.createDiv({ cls: "langscape-lash-card" });
    const header = card.createEl("header", { cls: "langscape-lash-header" });
    setIcon(header.createSpan({ cls: "langscape-lash-icon", attr: { "aria-hidden": "true" } }), this.getIcon());
    const heading = header.createDiv();
    heading.createEl("h2", { text: t("lash.title") });
    heading.createEl("p", { text: t("lash.subtitle") });

    const fields = card.createDiv({ cls: "langscape-lash-section langscape-lash-fields" });
    const sourceField = fields.createEl("label");
    sourceField.createSpan({ text: t("lash.source") });
    const source = sourceField.createEl("textarea", { cls: "langscape-lash-source", attr: { rows: "10", spellcheck: "false" } });
    source.value = this.source;
    const argsField = fields.createEl("label");
    argsField.createSpan({ text: t("lash.args") });
    const args = argsField.createEl("textarea", {
      cls: "langscape-lash-args",
      attr: { rows: "3", spellcheck: "false", title: t("lash.argsHint") },
    });
    fields.createEl("p", { cls: "langscape-lash-hint", text: t("lash.argsHint") });

    const actions = card.createDiv({ cls: "langscape-lash-actions" });
    const preview = actions.createEl("button", { text: t("lash.preview"), cls: "mod-cta langscape-lash-preview", attr: { type: "button" } });
    const apply = actions.createEl("button", { text: t("lash.apply"), cls: "langscape-lash-apply", attr: { type: "button" } });
    const status = actions.createDiv({ cls: "langscape-lash-status", attr: { role: "status", "aria-live": "polite" } });
    const details = card.createDiv({ cls: "langscape-lash-section langscape-lash-details" });
    this.card = { source, args, preview, apply, status, details };
    source.addEventListener("input", () => {
      if (this.card?.source !== source || source.value === this.source) return;
      this.source = source.value;
      this.invalidate();
      this.requestSave();
    });
    args.addEventListener("input", () => { if (this.card?.args === args) this.invalidate(); });
    preview.addEventListener("click", () => { if (this.card?.preview === preview) void this.preview(); });
    apply.addEventListener("click", () => { if (this.card?.apply === apply) void this.apply(); });
    this.renderDetails(null);
    this.renderStatus();
  }

  private renderStatus(): void {
    if (!this.card) return;
    const { source, args, preview, apply, status } = this.card;
    preview.disabled = !!this.busy || !!this.scriptCheck || !this.source.trim();
    apply.disabled = !!this.busy || !!this.scriptCheck || !this.plan?.writes.length;
    source.readOnly = args.readOnly = this.busy === "apply";
    const message = this.status ?? { state: "idle", text: t("lash.ready") };
    status.dataset.state = this.busy ? "running" : message.state;
    status.textContent = this.busy === "preview" ? t("lash.previewing") : this.busy === "apply" ? t("lash.applying") : message.text;
  }

  private renderDetails(plan: LashPreview | null, applied = false): void {
    if (!this.card) return;
    const { details } = this.card;
    details.empty();
    details.hidden = !plan || !(plan.writes.length || plan.output.length);
    if (!plan) return;
    if (plan.writes.length) {
      details.createEl("h3", { text: t(applied ? "lash.appliedChanges" : "lash.pendingChanges") });
      const writes = details.createEl("ul", { cls: "langscape-lash-writes" });
      for (const write of plan.writes) {
        const entry = writes.createEl("li").createEl("details");
        const summary = entry.createEl("summary");
        summary.createEl("strong", { text: t(write.before === null ? "lash.create" : "lash.overwrite") });
        summary.append(" ");
        summary.createEl("code", { cls: "langscape-lash-path", text: write.path });
        if (write.before !== null) {
          entry.createEl("h4", { text: t("lash.before") });
          entry.createEl("pre", { text: write.before });
        }
        entry.createEl("h4", { text: t("lash.after") });
        entry.createEl("pre", { text: write.after });
      }
    }
    if (plan.output.length) {
      details.createEl("h3", { text: t("lash.results") });
      const output = details.createEl("ol", { cls: "langscape-lash-output" });
      for (const result of plan.output) output.createEl("li").createEl("pre", { text: result });
    }
  }

  private async preview(): Promise<void> {
    if (!this.card || this.busy || this.scriptCheck || !this.source.trim()) return;
    const revision = this.revision;
    const source = this.source;
    const args = this.card.args.value.replace(/\r?\n$/, "");
    const values = this.card.args.value ? args.split(/\r?\n/) : [];
    this.busy = "preview";
    this.plan = null;
    this.status = null;
    this.renderDetails(null);
    this.renderStatus();
    try {
      const plan = await previewLash(this.app, source, values, (changes, words) => this.lexurgy.apply(changes, words));
      if (revision !== this.revision) return;
      this.plan = plan;
      this.status = { state: "success", text: t(plan.writes.length ? "lash.review" : "lash.noChanges") };
      this.renderDetails(plan);
    } catch (error) {
      if (revision === this.revision) this.status = { state: "error", text: t("lash.previewError", { error: describeError(error) }) };
    } finally {
      this.busy = null;
      this.renderStatus();
    }
  }

  private async apply(): Promise<void> {
    const plan = this.plan;
    if (!this.card || !plan?.writes.length || this.busy || this.scriptCheck) return;
    const revision = this.revision;
    this.plan = null;
    this.busy = "apply";
    this.renderStatus();
    try {
      await plan.commit();
      if (revision !== this.revision) return;
      this.status = { state: "success", text: t("lash.applied") };
      this.renderDetails(plan, true);
    } catch (error) {
      if (revision !== this.revision) return;
      this.status = { state: "error", text: t("lash.applyError", { error: describeError(error) }) };
      this.renderDetails(null);
    } finally {
      this.busy = null;
      this.renderStatus();
    }
  }
}

function describeError(error: unknown): string {
  return error instanceof Error ? error.message : String(error);
}
