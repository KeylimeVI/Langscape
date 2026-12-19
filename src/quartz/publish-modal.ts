import { Modal, Notice, type App } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { confirmAction } from "../ui/modals";
import { describeError } from "../utils/errors";
import { exportSize, planQuartzExport, quartzArchive, selectQuartzFiles, type QuartzExport } from "./export";
import { connectPublisher, metadataHeader, savedInvite, type Publisher, type SiteMetadata } from "./publish-client";

const ORIGIN_KEY = "langscape-publish-origin";

function field(parent: HTMLElement, name: string, label: string, value = "") {
  const row = parent.createEl("label", { cls: "langscape-publish-field", text: label });
  const input = row.createEl("input", { type: "text", attr: { name } });
  input.value = value;
  return input;
}

function checkbox(parent: HTMLElement, name: string, text: string, checked = false) {
  const row = parent.createEl("label", { cls: "langscape-quartz-font" });
  const input = row.createEl("input", { type: "checkbox", attr: { name } });
  input.checked = checked;
  row.createSpan({ text });
  return input;
}

function hint(parent: HTMLElement, text: string) {
  return parent.createEl("p", { cls: "setting-item-description", text });
}

function section(parent: HTMLElement, title: string) {
  const details = parent.createEl("details");
  details.createEl("summary", { text: title });
  return details;
}

function folderPaths(files: { path: string }[]): string[] {
  const paths = new Set<string>();
  for (const { path } of files) {
    for (let i = path.indexOf("/"); i !== -1; i = path.indexOf("/", i + 1)) paths.add(path.slice(0, i));
  }
  return [...paths].sort();
}

function choices(parent: HTMLElement, name: string, paths: string[], selected: string[]) {
  const list = parent.createDiv({ cls: "langscape-quartz-files" });
  const controls = paths.map((path) => {
    const box = checkbox(list, name, path === "/" ? t("publish.root") : path, selected.includes(path));
    box.value = path;
    return box;
  });
  return () => controls.filter((box) => box.checked).map((box) => box.value);
}

function siteLink(parent: HTMLElement, url: string) {
  parent.createEl("a", { text: url, attr: { href: url, target: "_blank", rel: "noopener noreferrer" } });
}

export class PublishModal extends Modal {
  private closed = false;

  constructor(app: App, private readonly fonts: FontRecord[], private readonly alignment: TreeAlignment) {
    super(app);
  }

  onOpen(): void {
    const root = this.contentEl;
    root.addClass("langscape-publish");
    root.createEl("h2", { text: t("publish.command") });
    const connection = root.createEl("fieldset");
    hint(connection, t("publish.trust"));
    const endpoint = field(connection, "endpoint", t("publish.endpoint"), this.app.loadLocalStorage(ORIGIN_KEY) ?? "");
    endpoint.type = "url";
    endpoint.placeholder = "https://";
    const invite = field(connection, "invite", t("publish.invite"));
    invite.type = "password";
    invite.autocomplete = "off";
    const refreshInvite = () => {
      invite.value = "";
      invite.placeholder = savedInvite(this.app, endpoint.value) ? t("publish.savedInvite") : "";
    };
    refreshInvite();
    endpoint.addEventListener("input", refreshInvite);
    hint(connection, t("publish.secretStorage"));
    const connect = connection.createDiv({ cls: "modal-button-container" })
      .createEl("button", { cls: "mod-cta", text: t("publish.connect") });
    const status = connection.createDiv({ attr: { role: "status" } });
    connect.addEventListener("click", async () => {
      connection.disabled = true;
      status.textContent = t("publish.connecting");
      try {
        const publisher = await connectPublisher(this.app, endpoint.value, invite.value);
        invite.value = "";
        this.app.saveLocalStorage(ORIGIN_KEY, publisher.origin);
        if (this.closed) return;
        status.textContent = t("quartz.scanning");
        const plan = await planQuartzExport(this.app, this.fonts, this.alignment);
        if (this.closed) return;
        connection.remove();
        this.editor(publisher, plan);
      } catch (error) {
        connection.disabled = false;
        status.textContent = describeError(error);
      }
    });
  }

  private editor(publisher: Publisher, plan: QuartzExport): void {
    const { site, origin } = publisher;
    const key = `langscape-publish:${origin}:${site.slug}`;
    const saved = this.app.loadLocalStorage(key);
    const paths = (value: unknown): string[] => Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
    const includes = paths(saved?.include);
    const excludes = paths(saved?.exclude);
    const form = this.contentEl.createEl("fieldset");
    const live = form.createDiv({ cls: "langscape-publish-site" });
    const title = field(form, "title", t("publish.title"), site.title || site.slug);
    title.maxLength = 80;

    const folders = section(form, t("publish.folders"));
    hint(folders, t("publish.rules"));
    const only = checkbox(folders, "only", t("publish.only"), includes.length > 0);
    const allowed = folders.createDiv();
    const noteFolders = folderPaths(plan.notes);
    // Keep missing selections visible so a renamed folder cannot silently widen an allowlist.
    const include = choices(allowed, "include", [...new Set(["/", ...noteFolders, ...includes])], includes);
    folders.createEl("strong", { text: t("publish.exclude") });
    const allFolders = folderPaths([...plan.notes, ...plan.media, ...plan.views, ...plan.fonts]);
    const exclude = choices(folders, "exclude", [...new Set(["/", ...allFolders, ...excludes])], excludes);

    const views = section(form, t("quartz.views"));
    views.hidden = !plan.views.length;
    hint(views, t("quartz.viewsHint"));
    const initialViews = Array.isArray(saved?.views)
      ? paths(saved.views)
      : plan.views.filter((v) => v.referenced).map((v) => v.path);
    const selectedViews = choices(views, "view", plan.views.map((v) => v.path), initialViews);

    const fonts = section(form, t("quartz.fonts"));
    fonts.hidden = !plan.fonts.length;
    hint(fonts, t("quartz.license"));
    const selectedFonts = choices(fonts, "font", plan.fonts.map((f) => f.path), paths(saved?.fonts));

    const listed = checkbox(form, "listed", t("publish.listed"), site.published && site.listed);
    hint(form, t("publish.visibility"));
    const listing = form.createDiv();
    const label = listing.createEl("label", { cls: "langscape-publish-field", text: t("publish.description") });
    const description = label.createEl("textarea", { attr: { name: "description", maxlength: "400", rows: "2" } });
    description.value = site.description;
    const tags = field(listing, "tags", t("publish.tags"), site.tags.join(", "));
    const highlights = section(listing, t("publish.highlights"));
    hint(highlights, t("publish.highlightsHint"));
    const catalogue = highlights.createDiv();
    let highlighted = () => site.listed ? site.folders : [];

    const review = section(form, t("publish.review"));
    const fileList = review.createEl("ul", { cls: "langscape-quartz-files" });
    hint(form, t("publish.fullSource"));
    const info = form.createDiv({ attr: { "aria-live": "polite" } });
    const result = form.createDiv({ cls: "langscape-publish-site", attr: { role: "status" } });
    const actions = form.createDiv({ cls: "modal-button-container" });
    const remove = actions.createEl("button", { cls: "mod-warning", text: t("publish.unpublish") });
    const preview = actions.createEl("button", { text: t("publish.preview") });
    const publish = actions.createEl("button", { cls: "mod-cta" });
    const updateLive = () => {
      live.empty();
      if (site.published) siteLink(live, site.url);
      else live.setText(t("publish.notLive", { slug: site.slug }));
      remove.hidden = !site.published;
      publish.textContent = t(site.published ? "publish.update" : "publish.publish");
    };
    updateLive();

    let selection: QuartzExport;
    const update = () => {
      allowed.hidden = !only.checked;
      listing.hidden = !listed.checked;
      const allow = only.checked ? include() : [];
      const filtered = selectQuartzFiles(plan, allow, exclude());
      const fonts = new Set(selectedFonts());
      const pickedViews = new Set(selectedViews());
      selection = {
        ...filtered,
        views: filtered.views.filter(({ path }) => pickedViews.has(path)),
        fonts: filtered.fonts.filter(({ path }) => fonts.has(path)),
      };
      if (only.checked && !allow.length) selection = { ...selection, notes: [], media: [], views: [] };
      const eligible = folderPaths([...selection.notes, ...selection.views]);
      const previous = highlighted();
      catalogue.empty();
      highlights.hidden = !eligible.length;
      highlighted = choices(catalogue, "highlight", eligible, previous);
      fileList.empty();
      const sources = [...selection.notes, ...selection.views, ...selection.media, ...selection.fonts];
      for (const file of sources) fileList.createEl("li", { text: file.path });
      if (selection.notes.length) {
        fileList.createEl("li", { text: t("publish.settingsFile") });
        if (!selection.notes.some(({ path }) => path.toLowerCase() === "index.md")) {
          fileList.createEl("li", { text: t("publish.homeFile") });
        }
      }
      const size = exportSize(selection);
      const limit = site.limit.toLocaleString();
      publish.disabled = preview.disabled = !selection.notes.length || size > site.limit;
      info.textContent = !selection.notes.length ? t("publish.noNotes") : size > site.limit ? t("publish.tooLarge", { limit }) :
        t("publish.size", { count: selection.notes.length, size: size.toLocaleString(), limit });
    };
    for (const el of [folders, views, fonts]) el.addEventListener("change", update);
    listed.addEventListener("change", () => listing.hidden = !listed.checked);
    update();

    const perform = async (action: "preview" | "publish" | "unpublish") => {
      if (form.disabled) return;
      form.disabled = true;
      result.empty();
      try {
        if (action === "unpublish") {
          if (!await confirmAction(this.app, { title: t("publish.unpublish"), warning: true,
            body: t("publish.confirmRemove", { url: site.url }), confirmText: t("publish.unpublish") }) || this.closed) return;
          result.textContent = t("publish.removing");
          await publisher.unpublish();
          site.published = false;
          listed.checked = false;
          listing.hidden = true;
          updateLive();
          result.textContent = t("publish.removed");
          return;
        }
        const metadata: SiteMetadata = {
          title: title.value.trim(), listed: listed.checked,
          description: listed.checked ? description.value.trim() : "",
          tags: listed.checked ? [...new Set(tags.value.split(",").map((tag) => tag.trim()).filter(Boolean))] : [],
          folders: listed.checked ? highlighted() : [],
        };
        metadataHeader(metadata);
        const zip = await quartzArchive(this.app, selection);
        if (this.closed) return;
        if (zip.byteLength > site.limit) throw new Error(t("publish.tooLarge", { limit: site.limit.toLocaleString() }));
        const cta = action === "preview" ? preview.textContent! : publish.textContent!;
        const visibility = action === "preview" ? t("publish.previewHint") :
          t(metadata.listed ? "publish.publicListed" : "publish.publicUnlisted", { url: site.url });
        const upload = t("publish.confirmUpload", { size: zip.byteLength.toLocaleString(), origin });
        if (!await confirmAction(this.app, { title: cta, body: `${upload}\n\n${visibility}`, confirmText: cta }) || this.closed) return;
        result.textContent = t("publish.building");
        const url = await publisher.upload(action, zip, metadata);
        this.app.saveLocalStorage(key, {
          include: only.checked ? include() : [],
          exclude: exclude(),
          views: selection.views.map((v) => v.path),
          fonts: selection.fonts.map((f) => f.path),
        });
        if (action === "publish") {
          site.published = true;
          site.url = url;
          updateLive();
        }
        result.textContent = t(action === "preview" ? "publish.previewHint" : "publish.success");
        siteLink(result, url);
      } catch (error) {
        result.textContent = describeError(error);
        if (this.closed) new Notice(describeError(error));
      } finally {
        form.disabled = false;
      }
    };
    preview.addEventListener("click", () => void perform("preview"));
    publish.addEventListener("click", () => void perform("publish"));
    remove.addEventListener("click", () => void perform("unpublish"));
  }

  onClose(): void {
    this.closed = true;
    this.contentEl.empty();
  }
}
