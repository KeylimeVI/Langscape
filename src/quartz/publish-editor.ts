import { Notice, TFile, type App } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { describeError } from "../utils/errors";
import {
  listThemeBackgroundImages,
  planQuartzExport,
  quartzArchive,
  readPublishConfig,
  selectVisibleQuartzFiles,
  type QuartzExport,
  type ThemeArchiveOptions,
} from "./export";
import {
  connectAccountSite,
  createWebHandoffUrl,
  disconnectPublisher,
  fetchAccountState,
  publishSettingsUrl,
  savedAccountSession,
  savedAccountSiteSlug,
  savedEndpoint,
  type AccountSiteSummary,
  type Publisher,
  type Site,
  type SiteMetadata,
  type UploadProgress,
  type VaultManifest,
} from "./publish-client";
import { recordAuthStartOrigin, subscribePublishAuth } from "./auth-bridge";
import { formatBytes } from "./format-bytes";
import type { LocalPreview } from "./local-preview";
import { EMPTY_THEME, hasCustomTheme, type SitePlan } from "./themes";

const FREE_UPLOAD_LIMIT = 10_000_000;
const FREE_MAX_FILES = 750;

export interface PublishPanelOptions {
  isDisposed?: () => boolean;
  localPreview?: LocalPreview;
}

export interface PublishPanelController {
  dispose: () => void;
}

function openExternalUrl(doc: Document, url: string) {
  const browser = () => {
    try {
      const view = doc.defaultView;
      if (view) {
        view.open(url, "_blank", "noopener,noreferrer");
        return;
      }
    } catch { /* ignore */ }
  };
  try {
    const shell = typeof require === "function"
      ? (require("electron") as { shell?: { openExternal?: (target: string) => Promise<void> } }).shell
      : undefined;
    if (shell?.openExternal) {
      void shell.openExternal(url).catch(browser);
      return;
    }
  } catch {
    // Electron is unavailable (e.g. mobile or unit tests).
  }
  browser();
}

function folderPaths(files: { path: string }[]): string[] {
  const paths = new Set<string>();
  for (const { path } of files) {
    for (let i = path.indexOf("/"); i !== -1; i = path.indexOf("/", i + 1)) {
      paths.add(path.slice(0, i));
    }
  }
  return [...paths].sort();
}

function buildVaultManifest(plan: QuartzExport, images: TFile[]): VaultManifest {
  const allFiles = [...plan.notes, ...plan.views];
  return {
    notes: plan.notes.map((n) => n.path).sort(),
    views: plan.views.map((v) => v.path).sort(),
    folders: folderPaths(allFiles),
    images: images.map((f) => f.path).sort(),
  };
}

function defaultSiteTitle(app: App): string {
  const vaultName = (app.vault.getName?.() ?? "").trim();
  return (vaultName || "Langscape").slice(0, 80);
}

export function renderPublishPanel(
  container: HTMLElement,
  app: App,
  fontsOrGetter: FontRecord[] | (() => FontRecord[]),
  alignmentOrGetter: TreeAlignment | (() => TreeAlignment),
  options?: PublishPanelOptions,
): PublishPanelController {
  const getFonts = typeof fontsOrGetter === "function" ? fontsOrGetter : () => fontsOrGetter;
  const getAlignment = typeof alignmentOrGetter === "function" ? alignmentOrGetter : () => alignmentOrGetter;
  const localPreview = options?.localPreview;

  let disposed = false;
  let busy = false;
  let previewing = false;
  let updating = false;
  let loading = false;
  let publisher: Publisher | null = null;
  let accountSites: AccountSiteSummary[] = [];
  let statusText = "";
  let previewUrl = "";
  let statusError = false;

  const isDisposed = () => disposed || Boolean(options?.isDisposed?.());
  const origin = () => savedEndpoint(app);

  container.addClass("langscape-publish");
  const root = container.createDiv({ cls: "langscape-publish-compact" });
  const siteRow = root.createDiv({ cls: "langscape-publish-compact-site" });
  const actionsRow = root.createDiv({ cls: "langscape-publish-compact-actions" });
  const settingsBtn = actionsRow.createEl("button", {
    type: "button",
    text: t("publish.openSettings"),
  });
  const previewBtn = localPreview
    ? actionsRow.createEl("button", {
        type: "button",
        text: t("publish.previewLocal"),
      })
    : null;
  const updateBtn = actionsRow.createEl("button", {
    type: "button",
    cls: "mod-cta",
    text: t("publish.updateButton"),
  });
  const statusEl = root.createEl("p", { cls: "setting-item-description langscape-publish-compact-status" });

  const render = () => {
    if (isDisposed()) return;
    siteRow.empty();

    if (publisher) {
      const { site } = publisher;
      if (accountSites.length > 1) {
        const select = siteRow.createEl("select", {
          cls: "dropdown langscape-publish-compact-select",
          attr: { "aria-label": t("publish.siteSelect") },
        });
        for (const s of accountSites) {
          const option = select.createEl("option", {
            text: `${s.title || s.slug} (/sites/${s.slug})`,
            attr: { value: s.slug },
          });
          if (s.slug === site.slug) option.selected = true;
        }
        select.value = site.slug;
        select.disabled = busy || loading;
        select.addEventListener("change", () => {
          void switchSite(select.value);
        });
      }
      siteRow.createEl("a", {
        cls: "langscape-publish-compact-link",
        text: site.url,
        attr: { href: site.url, target: "_blank", rel: "noopener noreferrer" },
      });
      if (!site.published) {
        siteRow.createSpan({
          cls: "langscape-publish-compact-note",
          text: t("publish.notPublishedYet"),
        });
      }
    } else if (loading) {
      siteRow.createSpan({
        cls: "langscape-publish-compact-note",
        text: t("publish.loadingSite"),
      });
    } else {
      siteRow.createSpan({
        cls: "langscape-publish-compact-note",
        text: t("publish.notConnected"),
      });
    }

    settingsBtn.disabled = busy;
    if (previewBtn) {
      previewBtn.disabled = busy;
      previewBtn.textContent = previewing ? t("publish.buildingLocalPreview") : t("publish.previewLocal");
    }
    updateBtn.disabled = busy || loading || !publisher;
    updateBtn.textContent = updating ? t("publish.updating") : t("publish.updateButton");

    statusEl.empty();
    if (previewUrl && !statusError) {
      statusEl.createSpan({ text: `${t("publish.localPreviewReady")} ` });
      statusEl.createEl("a", {
        cls: "langscape-publish-compact-link",
        text: previewUrl,
        attr: { href: previewUrl, target: "_blank", rel: "noopener noreferrer" },
      });
    } else if (statusText) {
      statusEl.textContent = statusText;
    }
    statusEl.toggleClass("is-error", statusError);
    statusEl.hidden = !statusText && !(previewUrl && !statusError);
  };

  const packageVault = async (site?: Site) => {
    const [plan, images] = await Promise.all([
      planQuartzExport(app, getFonts(), getAlignment()),
      listThemeBackgroundImages(app),
    ]);
    const manifest = buildVaultManifest(plan, images);

    let include = site?.include;
    let exclude = site?.exclude ?? [];
    let homepage = site?.homepage ?? "";
    let showProperties = site ? site.showProperties !== false : true;
    let fallbackTitle = "";

    if (!site || !site.settingsUpdated) {
      if (include === undefined) include = ["*"];
      try {
        const localCfg = await readPublishConfig(app);
        if (!exclude.length && localCfg.exclude.length) exclude = localCfg.exclude;
        if (!homepage && localCfg.homepage) homepage = localCfg.homepage;
        if (localCfg.showProperties !== undefined) showProperties = localCfg.showProperties;
        if (localCfg.title) fallbackTitle = localCfg.title;
      } catch (error) {
        if (!site) throw error;
        // Ignore malformed legacy local config when updating from web settings.
      }
    }

    const selected = selectVisibleQuartzFiles(plan, include, exclude);
    const totalFiles = selected.notes.length + selected.media.length + selected.views.length +
      selected.fonts.length + selected.assets.length;
    if (!totalFiles) {
      throw new Error(t("publish.noNotes"));
    }
    const maxFiles = site?.maxFiles ?? FREE_MAX_FILES;
    if (maxFiles && totalFiles > maxFiles) {
      throw new Error(t("publish.tooManyFiles", { count: totalFiles, max: maxFiles }));
    }

    const tier: SitePlan = site?.plan === "paid" ? "paid" : "free";
    let themeBundle: ThemeArchiveOptions | undefined;
    if (site?.theme) {
      const rawTheme = { ...EMPTY_THEME, ...site.theme };
      const theme = tier === "paid"
        ? rawTheme
        : {
            ...EMPTY_THEME,
            accentColor: rawTheme.accentColor,
            backgroundColor: rawTheme.backgroundColor,
            defaultMode: rawTheme.defaultMode,
          };
      let backgroundFile: TFile | undefined;
      if (tier === "paid" && theme.backgroundImage && !/^langscape-theme\/bg\./i.test(theme.backgroundImage)) {
        const abstract = app.vault.getAbstractFileByPath(theme.backgroundImage);
        if (abstract instanceof TFile) backgroundFile = abstract;
      }
      if (hasCustomTheme(theme) || backgroundFile) {
        themeBundle = { theme, backgroundFile };
      }
    }

    const effectiveHomepage = homepage && selected.notes.some((n) => n.path === homepage)
      ? homepage
      : undefined;
    const limit = site?.limit ?? FREE_UPLOAD_LIMIT;
    const zip = await quartzArchive(app, selected, themeBundle, limit, {
      homepage: effectiveHomepage,
      showProperties,
    });
    const title = (site?.title || fallbackTitle || defaultSiteTitle(app)).slice(0, 80);
    return { zip, selected, manifest, title, tier };
  };

  const loadConnection = async () => {
    const endpoint = origin();
    if (!savedAccountSession(app, endpoint)) {
      publisher = null;
      accountSites = [];
      loading = false;
      render();
      return;
    }

    loading = true;
    statusText = "";
    statusError = false;
    render();

    try {
      const accountState = await fetchAccountState(app, endpoint);
      if (!accountState) {
        accountSites = [];
        disconnectPublisher(app);
        publisher = null;
      } else {
        accountSites = accountState.sites;
        const savedSlug = savedAccountSiteSlug(app, endpoint);
        const activeSlug = savedSlug && accountSites.some((s) => s.slug === savedSlug)
          ? savedSlug
          : accountSites[0]?.slug;
        if (activeSlug) {
          publisher = await connectAccountSite(app, endpoint, activeSlug);
        } else {
          disconnectPublisher(app);
          publisher = null;
        }
      }
    } catch (error) {
      publisher = null;
      accountSites = [];
      statusText = describeError(error);
      statusError = true;
    } finally {
      loading = false;
      render();
    }
  };

  const switchSite = async (nextSlug: string) => {
    if (busy || loading || !nextSlug || nextSlug === publisher?.site.slug) return;
    loading = true;
    previewUrl = "";
    statusText = "";
    statusError = false;
    render();
    try {
      publisher = await connectAccountSite(app, origin(), nextSlug);
    } catch (error) {
      statusText = describeError(error);
      statusError = true;
    } finally {
      loading = false;
      render();
    }
  };

  settingsBtn.addEventListener("click", () => {
    void (async () => {
      const endpoint = origin();
      recordAuthStartOrigin(endpoint);
      let targetUrl = publishSettingsUrl(endpoint);
      if (savedAccountSession(app, endpoint)) {
        settingsBtn.disabled = true;
        try {
          const [plan, images] = await Promise.all([
            planQuartzExport(app, getFonts(), getAlignment()),
            listThemeBackgroundImages(app),
          ]);
          const manifest = buildVaultManifest(plan, images);
          targetUrl = await createWebHandoffUrl(app, endpoint, manifest);
        } catch {
          targetUrl = publishSettingsUrl(endpoint);
        } finally {
          if (!isDisposed()) settingsBtn.disabled = busy;
        }
      }
      openExternalUrl(container.ownerDocument, targetUrl);
    })();
  });

  previewBtn?.addEventListener("click", () => {
    if (!localPreview || busy) return;
    void (async () => {
      busy = true;
      previewing = true;
      previewUrl = "";
      statusError = false;
      statusText = t("publish.packaging");
      render();

      try {
        const activeSite = publisher
          ? await publisher.refreshSite().catch(() => publisher!.site)
          : undefined;
        const { zip, title, tier } = await packageVault(activeSite);
        if (isDisposed()) return;
        statusText = t("publish.buildingLocalPreview");
        render();
        const url = await localPreview.launch(zip, title, tier, () => {
          if (!isDisposed()) {
            statusText = t("publish.preparingPreview");
            render();
          }
        });
        if (isDisposed()) return;
        previewUrl = url;
        statusText = "";
        statusError = false;
        render();
        openExternalUrl(container.ownerDocument, url);
      } catch (error) {
        previewUrl = "";
        statusText = describeError(error);
        statusError = true;
        new Notice(statusText);
      } finally {
        busy = false;
        previewing = false;
        render();
      }
    })();
  });

  updateBtn.addEventListener("click", () => {
    if (!publisher || busy) return;
    void (async () => {
      busy = true;
      updating = true;
      previewUrl = "";
      statusError = false;
      statusText = t("publish.packaging");
      render();

      try {
        const active = publisher!;
        const site = await active.refreshSite();
        const { zip, manifest, title } = await packageVault(site);
        await active.syncManifest(manifest).catch(() => {
          // Non-fatal: older servers or transient errors should not block publishing.
        });

        const metadata: SiteMetadata = {
          title,
          description: site.description || "",
          tags: site.tags || [],
          listed: Boolean(site.listed),
        };

        const onProgress = (progress: UploadProgress) => {
          if (isDisposed()) return;
          if (progress.phase === "chunk" && progress.totalBytes > 0) {
            const percent = Math.min(100, Math.round((progress.uploadedBytes / progress.totalBytes) * 100));
            statusText = t("publish.uploadingProgress", {
              percent,
              uploaded: formatBytes(progress.uploadedBytes),
              total: formatBytes(progress.totalBytes),
            });
          } else if (progress.phase === "complete") {
            statusText = t("publish.buildingSite");
          } else {
            statusText = t("publish.uploading");
          }
          render();
        };

        const url = await active.upload("publish", zip, metadata, onProgress);
        site.url = url;
        site.published = true;
        const summary = accountSites.find((s) => s.slug === site.slug);
        if (summary) {
          summary.url = url;
          summary.title = title;
          summary.published = true;
        }
        statusText = t("publish.updatedNotice");
        statusError = false;
        new Notice(t("publish.updatedNotice"));
      } catch (error) {
        statusText = describeError(error);
        statusError = true;
        new Notice(statusText);
      } finally {
        busy = false;
        updating = false;
        render();
      }
    })();
  });

  const unsubAuth = subscribePublishAuth(() => {
    if (!isDisposed()) void loadConnection();
  });

  render();
  void loadConnection();

  return {
    dispose() {
      disposed = true;
      unsubAuth();
    },
  };
}
