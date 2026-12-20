import { Notice, setIcon, type App, type TFile } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { confirmAction } from "../ui/modals";
import { pickPath, type PathOption } from "../ui/path-picker";
import { describeError } from "../utils/errors";
import {
  exportSize, listThemeBackgroundImages, planQuartzExport, quartzArchive, readPublishExclusions,
  selectQuartzFiles, writePublishExclusions,
  type QuartzExport, type ThemeArchiveOptions,
} from "./export";
import {
  ORIGIN_KEY, claimPublisher, connectPublisher, disconnectPublisher, metadataHeader,
  savedEndpoint, savedInvite, type Publisher, type SiteMetadata, type UploadProgress,
} from "./publish-client";
import { CUSTOM_CSS_LIMIT, DEFAULT_THEME_PRESETS, EMPTY_THEME, isValidHexColor, type SiteTheme } from "./themes";

export interface PublishPanelOptions {
  isDisposed?: () => boolean;
}

export interface PublishPanelController {
  dispose: () => void;
}

export function formatBytes(bytes: number): string {
  if (bytes >= 1_073_741_824) {
    const gb = bytes / 1_073_741_824;
    return `${Number.isInteger(gb) ? gb : gb.toFixed(1)} GB`;
  }
  if (bytes >= 1_000_000) {
    const mb = bytes / 1_000_000;
    return `${Number.isInteger(mb) ? mb : mb.toFixed(1)} MB`;
  }
  if (bytes >= 1_000) {
    const kb = bytes / 1_000;
    return `${Number.isInteger(kb) ? kb : kb.toFixed(1)} KB`;
  }
  return `${bytes} B`;
}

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

function sourceFiles(plan: QuartzExport): { path: string }[] {
  return [...plan.notes, ...plan.media, ...plan.views, ...plan.fonts, ...plan.assets];
}

function exceptionOptions(plan: QuartzExport): PathOption[] {
  const folders = folderPaths(sourceFiles(plan));
  const files = [...new Set(sourceFiles(plan).map(({ path }) => path))].sort();
  return [
    ...folders.map((path) => ({ path: `${path}/`, kind: "folder" as const, icon: "folder" })),
    ...files.map((path) => ({
      path,
      kind: "file" as const,
      icon: path.toLowerCase().endsWith(".md") ? "file-text" : "file",
    })),
  ];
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

function hasSavedInvite(app: App, endpoint: string): boolean {
  try {
    return Boolean(savedInvite(app, endpoint));
  } catch {
    return false;
  }
}

export function renderPublishPanel(
  container: HTMLElement,
  app: App,
  fontsOrGetter: FontRecord[] | (() => FontRecord[]),
  alignment: TreeAlignment,
  options?: PublishPanelOptions
): PublishPanelController {
  container.addClass("langscape-publish");
  let disposed = false;
  const isClosed = () => disposed || (options?.isDisposed?.() ?? false);
  const resolveFonts = () => typeof fontsOrGetter === "function" ? fontsOrGetter() : fontsOrGetter;

  async function loadEditor(publisher: Publisher) {
    const [plan, exclusions] = await Promise.all([
      planQuartzExport(app, resolveFonts(), alignment),
      readPublishExclusions(app),
    ]);
    const bgImages = publisher.site.plan === "paid" ? await listThemeBackgroundImages(app) : [];
    if (isClosed()) return;
    renderEditor(publisher, plan, bgImages, exclusions);
  }

  function renderOnboarding(initialStatus = "") {
    if (isClosed()) return;
    container.empty();
    const connection = container.createEl("fieldset", { cls: "langscape-publish-card langscape-publish-onboarding" });
    connection.createDiv({ cls: "langscape-publish-onboarding-title", text: t("publish.onboardingTitle") });
    hint(connection, t("publish.onboardingDesc"));

    const primaryBar = connection.createDiv({ cls: "langscape-publish-onboarding-actions" });
    const enableFree = primaryBar.createEl("button", { cls: "mod-cta", text: t("publish.enableFree") });

    const status = connection.createDiv({ cls: "langscape-publish-status", attr: { role: "status" } });
    if (initialStatus) status.textContent = initialStatus;

    const tokenDetails = connection.createEl("details", { cls: "langscape-publish-disclosure" });
    tokenDetails.createEl("summary", { text: t("publish.haveToken") });
    const invite = field(tokenDetails, "invite", t("publish.invite"));
    invite.type = "password";
    invite.autocomplete = "off";
    hint(tokenDetails, t("publish.secretStorage"));
    const connect = tokenDetails.createDiv({ cls: "langscape-publish-disclosure-actions" })
      .createEl("button", { text: t("publish.connect") });

    const advancedDetails = connection.createEl("details", { cls: "langscape-publish-disclosure" });
    advancedDetails.createEl("summary", { text: t("publish.advancedServer") });
    const endpoint = field(advancedDetails, "endpoint", t("publish.endpoint"), savedEndpoint(app));
    endpoint.type = "url";
    endpoint.placeholder = "https://";
    hint(advancedDetails, t("publish.trust"));

    const refreshInvite = () => {
      invite.value = "";
      invite.placeholder = hasSavedInvite(app, endpoint.value) ? t("publish.savedInvite") : "";
    };
    refreshInvite();
    endpoint.addEventListener("input", refreshInvite);

    const authenticate = async (mode: "claim" | "connect") => {
      if (connection.disabled) return;
      connection.disabled = true;
      status.textContent = mode === "claim" ? t("publish.enabling") : t("publish.connecting");
      try {
        const publisher = mode === "claim"
          ? await claimPublisher(app, endpoint.value)
          : await connectPublisher(app, endpoint.value, invite.value);
        invite.value = "";
        app.saveLocalStorage?.(ORIGIN_KEY, publisher.origin);
        if (isClosed()) return;
        status.textContent = t("quartz.scanning");
        await loadEditor(publisher);
      } catch (error) {
        connection.disabled = false;
        status.textContent = describeError(error);
      }
    };

    enableFree.addEventListener("click", () => void authenticate("claim"));
    connect.addEventListener("click", () => void authenticate("connect"));
  }

  function renderEditor(
    publisher: Publisher, initialPlan: QuartzExport, bgImages: TFile[], initialExclusions: string[]
  ) {
    if (isClosed()) return;
    container.empty();
    let plan = initialPlan;
    const { site, origin } = publisher;
    const isPaid = site.plan === "paid";
    const canCustomSlug = site.canCustomSlug ?? isPaid;
    let storageKey = `langscape-publish:${origin}:${site.slug}`;
    const saved = app.loadLocalStorage?.(storageKey);
    let excluded = new Set(initialExclusions);

    const form = container.createEl("fieldset", { cls: "langscape-publish-editor" });

    // Status header
    const header = form.createDiv({ cls: "langscape-publish-header" });
    const headerMain = header.createDiv({ cls: "langscape-publish-header-main" });
    const live = headerMain.createDiv({ cls: "langscape-publish-site" });
    const badges = headerMain.createDiv({ cls: "langscape-publish-badges" });
    badges.createSpan({
      cls: `langscape-publish-plan${isPaid ? " is-paid" : ""}`,
      text: t(isPaid ? "publish.planPaid" : "publish.planFree"),
    });
    const quotaEl = badges.createSpan({ cls: "langscape-publish-quota" });
    const quotaBar = headerMain.createDiv({ cls: "langscape-publish-quota-bar" });
    const quotaFill = quotaBar.createDiv({ cls: "langscape-publish-quota-fill" });

    const headerActions = header.createDiv({ cls: "langscape-publish-header-actions" });
    const copyTokenBtn = headerActions.createEl("button", { text: t("publish.copyToken") });
    const disconnectBtn = headerActions.createEl("button", { text: t("publish.disconnect") });

    copyTokenBtn.addEventListener("click", () => {
      const token = savedInvite(app, origin);
      if (!token) {
        new Notice(t("publish.tokenCopyFailed"));
        return;
      }
      const clipboard = (container.ownerDocument.defaultView?.navigator ?? navigator)?.clipboard;
      if (clipboard?.writeText) {
        void clipboard.writeText(token).then(
          () => new Notice(t("publish.tokenCopied")),
          () => new Notice(t("publish.tokenCopyFailed"))
        );
      } else {
        new Notice(t("publish.tokenCopyFailed"));
      }
    });

    disconnectBtn.addEventListener("click", () => {
      disconnectPublisher(app);
      renderOnboarding(t("publish.disconnected"));
    });

    // Site title & Site address
    const title = field(form, "title", t("publish.title"), site.title || site.slug);
    title.maxLength = 80;

    const addressBlock = form.createDiv({ cls: "langscape-publish-address" });
    addressBlock.createDiv({ cls: "langscape-publish-address-label", text: t("publish.siteAddress") });
    let addressLink: HTMLAnchorElement;
    if (!canCustomSlug) {
      addressLink = addressBlock.createEl("a", {
        cls: "langscape-publish-slug-readonly",
        text: site.url,
        attr: { href: site.url, target: "_blank", rel: "noopener noreferrer" },
      });
      hint(addressBlock, t("publish.freeSlugHint"));
    } else {
      addressLink = addressBlock.createEl("a", {
        cls: "langscape-publish-slug-readonly",
        text: site.url,
        attr: { href: site.url, target: "_blank", rel: "noopener noreferrer" },
      });
      const slugRow = addressBlock.createDiv({ cls: "langscape-publish-slug-row" });
      const slugInput = slugRow.createEl("input", {
        type: "text",
        attr: { name: "slug", placeholder: t("publish.slugPlaceholder") },
      });
      slugInput.value = site.slug;
      const updateSlugBtn = slugRow.createEl("button", { text: t("publish.updateAddress") });
      const slugStatus = addressBlock.createDiv({ cls: "langscape-publish-slug-status", attr: { role: "status" } });
      updateSlugBtn.addEventListener("click", async () => {
        if (form.disabled || updateSlugBtn.disabled) return;
        updateSlugBtn.disabled = true;
        slugInput.disabled = true;
        slugStatus.textContent = t("publish.updatingSlug");
        try {
          const oldKey = storageKey;
          const updated = await publisher.renameSlug(slugInput.value);
          if (isClosed()) return;
          slugInput.value = updated.slug;
          const newKey = `langscape-publish:${origin}:${updated.slug}`;
          if (newKey !== oldKey) {
            const existing = app.loadLocalStorage?.(oldKey);
            if (existing) app.saveLocalStorage?.(newKey, existing);
            storageKey = newKey;
          }
          updateLive();
          slugStatus.textContent = updated.published
            ? `${t("publish.slugUpdated", { url: updated.url })} ${t("publish.slugRepublishHint")}`
            : t("publish.slugUpdated", { url: updated.url });
        } catch (error) {
          slugStatus.textContent = describeError(error);
        } finally {
          updateSlugBtn.disabled = false;
          slugInput.disabled = false;
        }
      });
    }

    // Primary action bar
    const info = form.createDiv({ cls: "langscape-publish-info", attr: { "aria-live": "polite" } });
    const actions = form.createDiv({ cls: "modal-button-container langscape-publish-actions" });
    const remove = actions.createEl("button", { cls: "mod-warning", text: t("publish.unpublish") });
    const preview = actions.createEl("button", { text: t("publish.preview") });
    const publish = actions.createEl("button", { cls: "mod-cta" });
    const result = form.createDiv({ cls: "langscape-publish-site langscape-publish-status", attr: { role: "status" } });

    const updateLive = () => {
      live.empty();
      if (site.published) siteLink(live, site.url);
      else live.setText(t("publish.notLive", { slug: site.slug }));
      addressLink.href = site.url;
      addressLink.textContent = site.url;
      remove.hidden = !site.published;
      publish.textContent = t(site.published ? "publish.update" : "publish.publish");
    };
    updateLive();

    // Collapsible 1: Appearance & Theme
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

    // Collapsible 2: Files & folders
    const foldersSection = section(form, t("publish.foldersViewsFonts"));
    hint(foldersSection, t("publish.rules"));
    const exceptionHeader = foldersSection.createDiv({ cls: "langscape-publish-except-header" });
    exceptionHeader.createEl("strong", { text: t("publish.exclude") });
    const addException = exceptionHeader.createEl("button", { text: t("publish.folders") });
    const rescan = exceptionHeader.createEl("button", { text: t("settings.fonts.rescan") });
    const exceptions = foldersSection.createDiv({ cls: "langscape-publish-exceptions" });
    const persistExclusions = async () => {
      try {
        await writePublishExclusions(app, [...excluded]);
      } catch (error) {
        new Notice(describeError(error));
      }
    };
    const renderExceptions = () => {
      exceptions.empty();
      if (!excluded.size) {
        hint(exceptions, t("publish.noExclusions"));
        return;
      }
      const availableFolders = new Set(folderPaths(sourceFiles(plan)));
      for (const path of excluded) {
        const isFolder = path === "/" || path.endsWith("/") || availableFolders.has(path);
        const row = exceptions.createDiv({ cls: "langscape-publish-exception" });
        const icon = row.createSpan({ cls: "langscape-publish-exception-icon" });
        setIcon(icon, isFolder ? "folder" : "file");
        row.createSpan({
          cls: "langscape-publish-exception-path",
          text: path === "/" ? t("publish.root") : path.replace(/\/$/, ""),
        });
        const remove = row.createEl("button", {
          cls: "clickable-icon langscape-publish-exception-remove",
          attr: { "aria-label": t("common.remove"), title: t("common.remove") },
        });
        setIcon(remove, "x");
        remove.addEventListener("click", () => {
          excluded.delete(path);
          renderExceptions();
          update();
          void persistExclusions();
        });
      }
    };
    const isAlreadyExcluded = (option: PathOption) =>
      excluded.has(option.path) ||
      (option.kind === "folder" && excluded.has(option.path.replace(/\/$/, "")));
    addException.addEventListener("click", async () => {
      if (form.disabled) return;
      const chosen = await pickPath({
        title: t("publish.exclude"),
        placeholder: t("publish.excludePlaceholder"),
        options: exceptionOptions(plan).filter((option) => !isAlreadyExcluded(option)),
      }, addException);
      if (!chosen || isClosed() || excluded.has(chosen)) return;
      excluded.add(chosen);
      renderExceptions();
      update();
      await persistExclusions();
    });
    rescan.addEventListener("click", async () => {
      if (form.disabled || rescan.disabled) return;
      rescan.disabled = true;
      try {
        const [nextPlan, nextExclusions] = await Promise.all([
          planQuartzExport(app, resolveFonts(), alignment),
          readPublishExclusions(app),
        ]);
        if (isClosed()) return;
        plan = nextPlan;
        excluded = new Set(nextExclusions);
        renderExceptions();
        update();
      } catch (error) {
        info.textContent = describeError(error);
      } finally {
        rescan.disabled = false;
      }
    });

    // Collapsible 3: Conlang Catalogue
    const catalogueSection = section(form, t("publish.catalogueSection"));
    const listed = checkbox(catalogueSection, "listed", t("publish.listed"), site.published && site.listed);
    hint(catalogueSection, t("publish.visibility"));
    const listing = catalogueSection.createDiv();
    const label = listing.createEl("label", { cls: "langscape-publish-field", text: t("publish.description") });
    const description = label.createEl("textarea", { attr: { name: "description", maxlength: "400", rows: "2" } });
    description.value = site.description;
    const tags = field(listing, "tags", t("publish.tags"), site.tags.join(", "));
    const highlights = listing.createDiv({ cls: "langscape-publish-subsection" });
    highlights.createEl("strong", { text: t("publish.highlights") });
    hint(highlights, t("publish.highlightsHint"));
    const catalogue = highlights.createDiv();
    let highlighted = () => site.listed ? site.folders : [];

    let selection: QuartzExport;
    const update = () => {
      listing.hidden = !listed.checked;
      selection = selectQuartzFiles(plan, [], [...excluded]);
      const eligible = folderPaths([...selection.notes, ...selection.views]);
      const previous = highlighted();
      catalogue.empty();
      highlights.hidden = !eligible.length;
      highlighted = choices(catalogue, "highlight", eligible, previous);
      const themeState = readThemeBundle();
      const size = exportSize(selection) + (themeState.bgFile?.stat.size ?? 0);
      const sourceCount = selection.notes.length + selection.media.length +
        selection.views.length + selection.fonts.length + selection.assets.length;
      const generatedFiles = sourceCount
        ? 1 + (isPaid ? 1 : 0) + (selection.notes.some(({ path }) => path.toLowerCase() === "index.md") ? 0 : 1)
        : 0;
      const fileCount =
        selection.notes.length +
        selection.media.length +
        selection.views.length +
        selection.fonts.length +
        selection.assets.length +
        (themeState.bgFile ? 1 : 0) +
        generatedFiles;
      const maxFiles = site.maxFiles;
      const overSize = size > site.limit;
      const overFiles = typeof maxFiles === "number" && fileCount > maxFiles;

      quotaEl.textContent = typeof maxFiles === "number"
        ? t("publish.quotaFiles", {
            used: formatBytes(size),
            limit: formatBytes(site.limit),
            files: fileCount.toLocaleString(),
            maxFiles: maxFiles.toLocaleString(),
          })
        : t("publish.quota", { used: formatBytes(size), limit: formatBytes(site.limit) });
      const pct = site.limit > 0 ? Math.min(100, Math.round((size / site.limit) * 100)) : 100;
      quotaFill.style.width = `${pct}%`;
      quotaBar.toggleClass("is-over", overSize || overFiles);

      const limit = site.limit.toLocaleString();
      publish.disabled = preview.disabled = sourceCount === 0 || overSize || overFiles;
      const planCount = plan.notes.length + plan.media.length + plan.views.length +
        plan.fonts.length + plan.assets.length;
      if (sourceCount === 0) {
        info.textContent = planCount ? t("publish.allExcluded") : t("publish.noFilesFound");
      } else if (overSize) {
        info.textContent = t("publish.tooLarge", { limit });
      } else if (overFiles) {
        info.textContent = t("publish.tooManyFiles", {
          count: fileCount.toLocaleString(),
          max: maxFiles.toLocaleString(),
        });
      } else {
        info.textContent = t("publish.size", {
          count: fileCount,
          size: size.toLocaleString(),
          limit,
        });
      }
    };
    appearance.addEventListener("change", update);
    listed.addEventListener("change", () => { listing.hidden = !listed.checked; });
    renderExceptions();
    update();

    const perform = async (action: "preview" | "publish" | "unpublish") => {
      if (form.disabled) return;
      form.disabled = true;
      result.empty();
      try {
        if (action === "unpublish") {
          if (!await confirmAction(app, {
            title: t("publish.unpublish"),
            warning: true,
            body: t("publish.confirmRemove", { url: site.url }),
            confirmText: t("publish.unpublish"),
          }) || isClosed()) return;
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
          title: title.value.trim(),
          listed: listed.checked,
          description: listed.checked ? description.value.trim() : "",
          tags: listed.checked ? [...new Set(tags.value.split(",").map((tag) => tag.trim()).filter(Boolean))] : [],
          folders: listed.checked ? highlighted() : [],
        };
        metadataHeader(metadata);
        const themeState = isPaid ? readThemeBundle() : { bgPath: "" };
        const zip = await quartzArchive(app, selection, isPaid ? themeState.bundle : undefined, site.limit);
        if (isClosed()) return;
        if (zip.byteLength > site.limit) throw new Error(t("publish.tooLarge", { limit: site.limit.toLocaleString() }));
        const cta = action === "preview" ? preview.textContent! : publish.textContent!;
        const visibility = action === "preview"
          ? t("publish.previewHint")
          : t(metadata.listed ? "publish.publicListed" : "publish.publicUnlisted", { url: site.url });
        const uploadConfirm = t("publish.confirmUpload", { size: zip.byteLength.toLocaleString(), origin });
        if (!await confirmAction(app, {
          title: cta,
          body: `${uploadConfirm}\n\n${visibility}`,
          confirmText: cta,
        }) || isClosed()) return;

        result.textContent = t("publish.building");
        const onProgress = ({ uploadedBytes, totalBytes, phase }: UploadProgress) => {
          if (isClosed()) return;
          if (phase === "chunk") {
            const percent = totalBytes > 0 ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100)) : 100;
            result.textContent = t("publish.uploadingProgress", {
              percent,
              uploaded: formatBytes(uploadedBytes),
              total: formatBytes(totalBytes),
            });
          } else {
            result.textContent = t("publish.building");
          }
        };
        const url = await publisher.upload(action, zip, metadata, onProgress);
        app.saveLocalStorage?.(storageKey, {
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
        if (isClosed()) new Notice(describeError(error));
      } finally {
        form.disabled = false;
      }
    };

    preview.addEventListener("click", () => void perform("preview"));
    publish.addEventListener("click", () => void perform("publish"));
    remove.addEventListener("click", () => void perform("unpublish"));
  }

  const initialEndpoint = savedEndpoint(app);
  if (hasSavedInvite(app, initialEndpoint)) {
    const loading = container.createDiv({ cls: "langscape-publish-card langscape-publish-status", attr: { role: "status" } });
    loading.textContent = t("publish.connecting");
    void (async () => {
      try {
        const publisher = await connectPublisher(app, initialEndpoint, "");
        if (isClosed()) return;
        loading.textContent = t("quartz.scanning");
        await loadEditor(publisher);
      } catch (error) {
        renderOnboarding(describeError(error));
      }
    })();
  } else {
    renderOnboarding();
  }

  return {
    dispose() {
      disposed = true;
    },
  };
}
