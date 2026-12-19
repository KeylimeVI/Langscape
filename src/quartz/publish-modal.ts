import { Modal, Notice, type App, type TFile } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { confirmAction } from "../ui/modals";
import { describeError } from "../utils/errors";
import {
  exportSize, listThemeBackgroundImages, planQuartzExport, quartzArchive, selectQuartzFiles,
  type QuartzExport, type ThemeArchiveOptions,
} from "./export";
import { connectPublisher, metadataHeader, savedInvite, type Publisher, type SiteMetadata } from "./publish-client";
import { CUSTOM_CSS_LIMIT, DEFAULT_THEME_PRESETS, EMPTY_THEME, isValidHexColor, type SiteTheme } from "./themes";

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
        const bgImages = publisher.site.plan === "paid" ? await listThemeBackgroundImages(this.app) : [];
        if (this.closed) return;
        connection.remove();
        this.editor(publisher, plan, bgImages);
      } catch (error) {
        connection.disabled = false;
        status.textContent = describeError(error);
      }
    });
  }

  private editor(publisher: Publisher, plan: QuartzExport, bgImages: TFile[]): void {
    const { site, origin } = publisher;
    const isPaid = site.plan === "paid";
    const key = `langscape-publish:${origin}:${site.slug}`;
    const saved = this.app.loadLocalStorage(key);
    const paths = (value: unknown): string[] => Array.isArray(value) ? value.filter((v) => typeof v === "string") : [];
    const includes = paths(saved?.include);
    const excludes = paths(saved?.exclude);
    const form = this.contentEl.createEl("fieldset");
    const live = form.createDiv({ cls: "langscape-publish-site" });
    form.createDiv({
      cls: `langscape-publish-plan${isPaid ? " is-paid" : ""}`,
      text: t(isPaid ? "publish.planPaid" : "publish.planFree"),
    });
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

    const appearance = section(form, t("publish.appearance"));
    const presets = site.presets?.length ? site.presets : DEFAULT_THEME_PRESETS;
    const initialTheme: SiteTheme = isPaid && site.theme ? { ...EMPTY_THEME, ...site.theme } : { ...EMPTY_THEME };
    const savedBgPath = typeof saved?.backgroundImagePath === "string" ? saved.backgroundImagePath : "";
    const bgByPath = new Map(bgImages.map((file) => [file.path, file]));

    let readThemeBundle: () => { bundle?: ThemeArchiveOptions; bgFile?: TFile; bgPath: string } = () => ({ bgPath: "" });
    if (!isPaid) {
      hint(appearance, t("publish.freeThemeHint"));
      const previewGrid = appearance.createDiv({ cls: "langscape-theme-presets langscape-theme-locked" });
      for (const preset of presets) {
        const card = previewGrid.createDiv({ cls: "langscape-theme-card" });
        const top = card.createDiv({ cls: "langscape-theme-card-top" });
        top.createSpan({ cls: "langscape-theme-card-name", text: preset.name });
        const swatches = top.createSpan({ cls: "langscape-theme-swatches" });
        for (const color of preset.swatches) {
          const dot = swatches.createSpan({ cls: "langscape-theme-swatch" });
          dot.style.backgroundColor = color;
        }
        card.createDiv({ cls: "langscape-theme-card-desc", text: preset.tagline });
      }
    } else {
      hint(appearance, t("publish.paidThemeHint"));
      appearance.createEl("strong", { text: t("publish.preset") });
      const presetGrid = appearance.createDiv({ cls: "langscape-theme-presets" });
      const allPresets = [
        {
          id: "",
          name: t("publish.presetDefault"),
          tagline: t("publish.presetDefaultTagline"),
          swatches: ["#faf8f8", "#284b63", "#161618"] as [string, string, string],
        },
        ...presets,
      ];
      const presetCards: { id: string; card: HTMLLabelElement; radio: HTMLInputElement }[] = [];
      for (const preset of allPresets) {
        const card = presetGrid.createEl("label", { cls: "langscape-theme-card" });
        const radio = card.createEl("input", { type: "radio", attr: { name: "themePreset", value: preset.id } });
        radio.checked = initialTheme.preset === preset.id;
        const top = card.createDiv({ cls: "langscape-theme-card-top" });
        top.createSpan({ cls: "langscape-theme-card-name", text: preset.name });
        const swatches = top.createSpan({ cls: "langscape-theme-swatches" });
        for (const color of preset.swatches) {
          const dot = swatches.createSpan({ cls: "langscape-theme-swatch" });
          dot.style.backgroundColor = color;
        }
        card.createDiv({ cls: "langscape-theme-card-desc", text: preset.tagline });
        presetCards.push({ id: preset.id, card, radio });
      }
      const syncPresetCards = () => {
        for (const entry of presetCards) entry.card.toggleClass("is-selected", entry.radio.checked);
      };
      syncPresetCards();

      const controls = appearance.createDiv({ cls: "langscape-theme-controls" });
      const accentRow = controls.createDiv({ cls: "langscape-theme-row" });
      const accentEnabled = checkbox(accentRow, "accentEnabled", t("publish.accentUse"), isValidHexColor(initialTheme.accentColor));
      const accentInput = accentRow.createEl("input", { type: "color", attr: { name: "accentColor", "aria-label": t("publish.accentColor") } });
      accentInput.value = isValidHexColor(initialTheme.accentColor) ? initialTheme.accentColor : "#284b63";
      accentInput.hidden = !accentEnabled.checked;

      const bgRow = controls.createDiv({ cls: "langscape-theme-row" });
      bgRow.createSpan({ text: t("publish.background") });
      const bgMode = bgRow.createEl("select", { attr: { name: "bgMode", "aria-label": t("publish.background") } });
      bgMode.createEl("option", { value: "default", text: t("publish.bgDefault") });
      bgMode.createEl("option", { value: "color", text: t("publish.bgColor") });
      bgMode.createEl("option", { value: "image", text: t("publish.bgImage") });

      const bgColorInput = bgRow.createEl("input", { type: "color", attr: { name: "backgroundColor", "aria-label": t("publish.bgColor") } });
      bgColorInput.value = isValidHexColor(initialTheme.backgroundColor) ? initialTheme.backgroundColor : "#faf8f8";

      const bgImageSelect = bgRow.createEl("select", { attr: { name: "backgroundImage", "aria-label": t("publish.bgImagePick") } });
      if (!bgImages.length) {
        bgImageSelect.createEl("option", { value: "", text: t("publish.bgImageNone") });
      } else {
        bgImageSelect.createEl("option", { value: "", text: t("publish.bgImagePick") });
        for (const img of bgImages) bgImageSelect.createEl("option", { value: img.path, text: img.path });
      }

      if (initialTheme.backgroundImage && savedBgPath && bgByPath.has(savedBgPath)) {
        bgMode.value = "image";
        bgImageSelect.value = savedBgPath;
      } else if (isValidHexColor(initialTheme.backgroundColor)) {
        bgMode.value = "color";
      } else {
        bgMode.value = "default";
      }

      const syncBgControls = () => {
        accentInput.hidden = !accentEnabled.checked;
        bgColorInput.hidden = bgMode.value !== "color";
        bgImageSelect.hidden = bgMode.value !== "image";
      };
      syncBgControls();

      const cssLabel = controls.createEl("label", { cls: "langscape-publish-field", text: t("publish.customCss") });
      const customCss = cssLabel.createEl("textarea", {
        cls: "langscape-theme-css",
        attr: { name: "customCss", maxlength: String(CUSTOM_CSS_LIMIT), rows: "4", placeholder: "article h1 { letter-spacing: 0.03em; }" },
      });
      customCss.value = initialTheme.customCss;
      hint(controls, t("publish.customCssHint"));

      const hideWatermark = checkbox(controls, "hideWatermark", t("publish.hideWatermark"), initialTheme.hideWatermark);

      readThemeBundle = () => {
        const pickedPreset = presetCards.find((entry) => entry.radio.checked)?.id ?? "";
        const pickedBgPath = bgMode.value === "image" ? bgImageSelect.value : "";
        const pickedBgFile = pickedBgPath ? bgByPath.get(pickedBgPath) : undefined;
        const theme: SiteTheme = {
          preset: pickedPreset,
          accentColor: accentEnabled.checked && isValidHexColor(accentInput.value) ? accentInput.value : "",
          backgroundColor: bgMode.value === "color" && isValidHexColor(bgColorInput.value) ? bgColorInput.value : "",
          backgroundImage: pickedBgFile ? `langscape-theme/bg.${pickedBgFile.extension.toLowerCase()}` : "",
          customCss: customCss.value.slice(0, CUSTOM_CSS_LIMIT),
          hideWatermark: hideWatermark.checked,
        };
        return {
          bundle: { theme, backgroundFile: pickedBgFile },
          bgFile: pickedBgFile,
          bgPath: pickedBgFile ? pickedBgFile.path : "",
        };
      };

      appearance.addEventListener("change", () => {
        syncPresetCards();
        syncBgControls();
      });
    }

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
      const themeState = readThemeBundle();
      if (themeState.bgFile) fileList.createEl("li", { text: themeState.bgFile.path });
      if (selection.notes.length) {
        fileList.createEl("li", { text: t("publish.settingsFile") });
        if (isPaid) fileList.createEl("li", { text: t("publish.themeFile") });
        if (!selection.notes.some(({ path }) => path.toLowerCase() === "index.md")) {
          fileList.createEl("li", { text: t("publish.homeFile") });
        }
      }
      const size = exportSize(selection) + (themeState.bgFile?.stat.size ?? 0);
      const limit = site.limit.toLocaleString();
      publish.disabled = preview.disabled = !selection.notes.length || size > site.limit;
      info.textContent = !selection.notes.length ? t("publish.noNotes") : size > site.limit ? t("publish.tooLarge", { limit }) :
        t("publish.size", { count: selection.notes.length, size: size.toLocaleString(), limit });
    };
    for (const el of [folders, views, fonts, appearance]) el.addEventListener("change", update);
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
        const themeState = isPaid ? readThemeBundle() : { bgPath: "" };
        const zip = await quartzArchive(this.app, selection, isPaid ? themeState.bundle : undefined);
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
          ...(isPaid ? { backgroundImagePath: themeState.bgPath } : {}),
        });
        if (action === "publish") {
          site.published = true;
          site.url = url;
          if (isPaid && themeState.bundle) site.theme = { ...themeState.bundle.theme };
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
