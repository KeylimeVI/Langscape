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
  selectQuartzFiles,
  type QuartzExport,
  type ThemeArchiveOptions,
} from "./export";
import {
  connectAccountSite,
  connectPublisher,
  createWebHandoffUrl,
  fetchAccountState,
  hasSavedConnection,
  publishSettingsUrl,
  savedAccountSession,
  savedEndpoint,
  type Publisher,
  type SiteMetadata,
  type UploadProgress,
  type VaultManifest,
} from "./publish-client";
import { recordAuthStartOrigin, subscribePublishAuth } from "./auth-bridge";
import { formatBytes } from "./format-bytes";
import type { LocalPreview } from "./local-preview";
import { EMPTY_THEME, hasCustomTheme } from "./themes";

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
    folders: folderPaths(allFiles),
    images: images.map((f) => f.path).sort(),
  };
}

function defaultSiteTitle(app: App): string {
  const vaultName = (app.vault.getName?.() ?? "").trim();
  return (vaultName || "Langscape").slice(0, 80);
}

function filterValidFeaturedFolders(plan: QuartzExport, folders: string[]): string[] {
  const activeFiles = [...plan.notes, ...plan.views];
  return folders.filter((folder) =>
    activeFiles.some((file) => file.path.startsWith(`${folder}/`))
  );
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

  let disposed = false;
  let busy = false;
  let loading = false;
  let publisher: Publisher | null = null;
  let statusText = "";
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
    updateBtn.disabled = busy || loading || !publisher;
    updateBtn.textContent = busy ? t("publish.updating") : t("publish.updateButton");

    statusEl.textContent = statusText;
    statusEl.toggleClass("is-error", statusError);
    statusEl.hidden = !statusText;
  };

  const loadConnection = async () => {
    const endpoint = origin();
    const canTryConnect = hasSavedConnection(app, endpoint) || Boolean(savedAccountSession(app, endpoint));
    if (!canTryConnect) {
      publisher = null;
      loading = false;
      render();
      return;
    }

    loading = true;
    statusText = "";
    statusError = false;
    render();

    try {
      if (hasSavedConnection(app, endpoint)) {
        publisher = await connectPublisher(app, endpoint, "");
      } else {
        const accountState = await fetchAccountState(app, endpoint);
        if (accountState && accountState.sites.length > 0) {
          publisher = await connectAccountSite(app, endpoint, accountState.sites[0].slug);
        } else {
          publisher = null;
        }
      }
    } catch (error) {
      publisher = null;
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
      if (hasSavedConnection(app, endpoint) || savedAccountSession(app, endpoint)) {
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

  updateBtn.addEventListener("click", () => {
    if (!publisher || busy) return;
    void (async () => {
      busy = true;
      statusError = false;
      statusText = t("publish.packaging");
      render();

      try {
        const active = publisher!;
        const site = await active.refreshSite();
        const [plan, images] = await Promise.all([
          planQuartzExport(app, getFonts(), getAlignment()),
          listThemeBackgroundImages(app),
        ]);
        const manifest = buildVaultManifest(plan, images);
        await active.syncManifest(manifest).catch(() => {
          // Non-fatal: older servers or transient errors should not block publishing.
        });

        let exclude = site.exclude ?? [];
        let homepage = site.homepage ?? "";
        let showProperties = site.showProperties !== false;
        let fallbackTitle = "";

        if (!site.settingsUpdated) {
          try {
            const localCfg = await readPublishConfig(app);
            if (!exclude.length && localCfg.exclude.length) exclude = localCfg.exclude;
            if (!homepage && localCfg.homepage) homepage = localCfg.homepage;
            if (localCfg.showProperties !== undefined) showProperties = localCfg.showProperties;
            if (localCfg.title) fallbackTitle = localCfg.title;
          } catch {
            // Ignore malformed legacy local config when updating from web settings.
          }
        }

        const selected = selectQuartzFiles(plan, [], exclude);
        const totalFiles = selected.notes.length + selected.media.length + selected.views.length +
          selected.fonts.length + selected.assets.length;
        if (!totalFiles) {
          throw new Error(t("publish.noNotes"));
        }
        if (site.maxFiles && totalFiles > site.maxFiles) {
          throw new Error(t("publish.tooManyFiles", { count: totalFiles, max: site.maxFiles }));
        }

        let themeBundle: ThemeArchiveOptions | undefined;
        if (site.theme) {
          const rawTheme = { ...EMPTY_THEME, ...site.theme };
          const theme = site.plan === "paid"
            ? rawTheme
            : {
                ...EMPTY_THEME,
                accentColor: rawTheme.accentColor,
                backgroundColor: rawTheme.backgroundColor,
                defaultMode: rawTheme.defaultMode,
              };
          let backgroundFile: TFile | undefined;
          if (site.plan === "paid" && theme.backgroundImage && !/^langscape-theme\/bg\./i.test(theme.backgroundImage)) {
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
        const zip = await quartzArchive(app, selected, themeBundle, site.limit, {
          homepage: effectiveHomepage,
          showProperties,
        });

        const metadata: SiteMetadata = {
          title: (site.title || fallbackTitle || defaultSiteTitle(app)).slice(0, 80),
          description: site.description || "",
          tags: site.tags || [],
          listed: Boolean(site.listed),
          folders: site.listed ? filterValidFeaturedFolders(selected, site.folders || []) : [],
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
        statusText = t("publish.updatedNotice");
        statusError = false;
        new Notice(t("publish.updatedNotice"));
      } catch (error) {
        statusText = describeError(error);
        statusError = true;
        new Notice(statusText);
      } finally {
        busy = false;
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
