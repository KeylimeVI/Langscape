import { Notice, setIcon, type App, type TFile } from "obsidian";
import type { FontRecord } from "../fonts/css";
import { t } from "../i18n";
import type { TreeAlignment } from "../trees/render";
import { confirmAction } from "../ui/modals";
import { pickPath, type PathOption } from "../ui/path-picker";
import { describeError } from "../utils/errors";
import {
  exportSize, listThemeBackgroundImages, planQuartzExport, quartzArchive, readPublishConfig,
  selectQuartzFiles, writePublishConfig,
  type PublishConfig, type QuartzExport, type ThemeArchiveOptions,
} from "./export";
import {
  ORIGIN_KEY, authStartUrl, claimPublisher, connectAccountSite, connectPublisher,
  createAccountSite, deleteAccountSite, disconnectPublisher, exchangeAuthCode,
  fetchAccountState, hasSavedConnection, linkSiteToAccount, logoutAccount, metadataHeader,
  openAccountBillingPortal, publishingOrigin, savedAccountSession, savedEndpoint, savedInvite,
  startAccountCheckout, startAccountProviderLink,
  type AccountState, type AuthProvider, type BillingInterval, type Publisher,
  type SiteMetadata, type UploadProgress,
} from "./publish-client";
import { recordAuthStartOrigin, subscribePublishAuth } from "./auth-bridge";
import { formatBytes } from "./format-bytes";
import type { LocalPreview } from "./local-preview";
import { CUSTOM_CSS_LIMIT, DEFAULT_THEME_PRESETS, EMPTY_THEME, isValidHexColor, type SiteTheme } from "./themes";

export interface PublishPanelOptions {
  isDisposed?: () => boolean;
  localPreview?: LocalPreview;
}

export interface PublishPanelController {
  dispose: () => void;
}

let publishMenuCount = 0;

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

function themeSwatches(parent: HTMLElement, colors: string[]) {
  const swatches = parent.createSpan({ cls: "langscape-theme-swatches", attr: { "aria-hidden": "true" } });
  for (const color of colors) {
    swatches.createSpan({ cls: "langscape-theme-swatch" }).style.backgroundColor = color;
  }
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
  return parent.createEl("a", { text: url, attr: { href: url, target: "_blank", rel: "noopener noreferrer" } });
}

function openExternalUrl(doc: Document, url: string, fallbackLink?: HTMLAnchorElement) {
  const browser = () => {
    try {
      const view = doc.defaultView;
      if (view) {
        view.open(url, "_blank", "noopener,noreferrer");
        return;
      }
    } catch { /* The link is still available in the panel. */ }
    fallbackLink?.click();
  };
  // External URLs often open after an async network/build step, so Chromium may no longer treat
  // window.open as user-gesture initiated. Prefer Obsidian's Electron shell.
  try {
    const shell = typeof require === "function"
      ? (require("electron") as { shell?: { openExternal?: (target: string) => Promise<void> } }).shell
      : undefined;
    if (shell?.openExternal) {
      void shell.openExternal(url).catch(browser);
      return;
    }
  } catch {
    // Electron is unavailable (for example on mobile or in tests); use the browser path.
  }
  browser();
}

function openExternalPreview(link: HTMLAnchorElement) {
  openExternalUrl(link.ownerDocument, link.href, link);
}

function formatBillingDate(timestampMs: number): string {
  try {
    return new Intl.DateTimeFormat(undefined, { dateStyle: "medium" }).format(new Date(timestampMs));
  } catch {
    return new Date(timestampMs).toISOString().slice(0, 10);
  }
}

function formatProviderNames(providers: AuthProvider[]): string {
  return providers.map((p) => p === "google" ? "Google" : "Discord").join(", ");
}

function canUseProvider(authProviders: { google: boolean; discord: boolean } | undefined, provider: AuthProvider): boolean {
  if (!authProviders) return true;
  return authProviders[provider];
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
  const localPreview = options?.localPreview;
  let closeTransient: (() => void) | null = null;
  let activePublisher: Publisher | null = null;
  let activeAccountState: AccountState | null = null;
  let activeAccountOrigin = "";

  function accountStateFor(origin: string): AccountState | null {
    if (!activeAccountState || !origin) return null;
    try {
      return publishingOrigin(origin) === activeAccountOrigin ? activeAccountState : null;
    } catch {
      return null;
    }
  }

  function setAccountState(origin: string, state: AccountState | null) {
    if (!state) {
      activeAccountState = null;
      activeAccountOrigin = "";
      return;
    }
    try {
      activeAccountOrigin = publishingOrigin(origin);
      activeAccountState = state;
    } catch {
      activeAccountState = null;
      activeAccountOrigin = "";
    }
  }

  function launchOAuth(doc: Document, endpoint: string, provider: AuthProvider, onStatus: (text: string, linkUrl?: string) => void) {
    try {
      const origin = publishingOrigin(endpoint);
      const url = authStartUrl(origin, provider);
      recordAuthStartOrigin(origin);
      onStatus(t("publish.authOpening"), url);
      openExternalUrl(doc, url);
    } catch (error) {
      onStatus(describeError(error));
    }
  }

  function renderPasteCodeDisclosure(
    parent: HTMLElement,
    getEndpoint: () => string,
    onStatus: (text: string) => void,
    onCompleted: (origin: string, state: AccountState) => Promise<void>,
    setBusy?: (busy: boolean) => void,
  ) {
    const wrap = parent.createDiv({ cls: "langscape-publish-code-wrap" });
    const toggleBtn = wrap.createEl("button", {
      cls: "langscape-publish-link-btn",
      text: t("publish.authPasteCode"),
      attr: { type: "button", "aria-expanded": "false" },
    });
    const panel = wrap.createDiv({ cls: "langscape-publish-disclosure" });
    panel.hidden = true;
    toggleBtn.addEventListener("click", () => {
      panel.hidden = !panel.hidden;
      toggleBtn.setAttr("aria-expanded", String(!panel.hidden));
      if (!panel.hidden) codeInput.focus();
    });
    const codeInput = field(panel, "auth-code", t("publish.authCodeLabel"));
    codeInput.placeholder = t("publish.authCodePlaceholder");
    codeInput.autocomplete = "off";
    const completeBtn = panel.createDiv({ cls: "langscape-publish-disclosure-actions" })
      .createEl("button", { text: t("publish.authComplete"), attr: { type: "button" } });
    completeBtn.addEventListener("click", async () => {
      if (completeBtn.disabled) return;
      completeBtn.disabled = true;
      setBusy?.(true);
      onStatus(t("publish.authCompleting"));
      try {
        const origin = publishingOrigin(getEndpoint());
        const state = await exchangeAuthCode(app, origin, codeInput.value);
        codeInput.value = "";
        app.saveLocalStorage?.(ORIGIN_KEY, origin);
        if (isClosed()) return;
        setAccountState(origin, state);
        await onCompleted(origin, state);
      } catch (error) {
        onStatus(describeError(error));
      } finally {
        if (!isClosed()) {
          completeBtn.disabled = false;
          setBusy?.(false);
        }
      }
    });
  }

  async function loadEditor(publisher: Publisher | null, connectionStatus = "") {
    activePublisher = publisher;
    if (publisher && savedAccountSession(app, publisher.origin) && !accountStateFor(publisher.origin)) {
      try {
        setAccountState(publisher.origin, await fetchAccountState(app, publisher.origin));
      } catch {
        // Keep editor usable even if account state refresh fails temporarily.
      }
    }
    const [plan, config] = await Promise.all([
      planQuartzExport(app, resolveFonts(), alignment),
      readPublishConfig(app),
    ]);
    const bgImages = publisher?.site.plan === "paid" ? await listThemeBackgroundImages(app) : [];
    if (isClosed()) return;
    renderEditor(publisher, plan, bgImages, config);
    if (!publisher) {
      const online = section(container, t("publish.onlinePublishing"));
      renderOnboarding(online, connectionStatus);
    }
  }

  async function showDisconnected(initialStatus = "") {
    if (isClosed()) return;
    activePublisher = null;
    closeTransient?.();
    closeTransient = null;
    container.empty();
    if (localPreview) {
      const status = container.createDiv({ cls: "langscape-publish-status", text: t("quartz.scanning") });
      try { await loadEditor(null, initialStatus); }
      catch (error) { status.textContent = describeError(error); }
    } else {
      renderOnboarding(container, initialStatus);
    }
  }

  function renderOnboarding(parent: HTMLElement, initialStatus: string) {
    const connection = parent.createEl("fieldset", { cls: "langscape-publish-card langscape-publish-onboarding" });
    const ownerDocument = container.ownerDocument;
    const defaultEndpoint = savedEndpoint(app);
    const signedIn = accountStateFor(defaultEndpoint);

    if (signedIn) {
      const { account, sites } = signedIn;
      const isPro = account.plan === "paid";
      const acctHeader = connection.createDiv({ cls: "langscape-publish-account-header" });
      const ident = acctHeader.createDiv({ cls: "langscape-publish-account-identity" });
      ident.createDiv({ cls: "langscape-publish-account-name", text: account.displayName });
      const metaParts = [
        ...(account.email && account.email !== account.displayName ? [account.email] : []),
        t("publish.accountVaultQuota", { count: account.siteCount, limit: account.siteLimit }),
      ];
      ident.createDiv({ cls: "langscape-publish-account-meta", text: metaParts.join(" · ") });
      const headerRight = acctHeader.createDiv({ cls: "langscape-publish-account-actions" });
      headerRight.createSpan({
        cls: `langscape-publish-plan${isPro ? " is-paid" : ""}`,
        text: t(isPro ? "publish.planPaid" : "publish.planFree"),
      });
      const signOutBtn = headerRight.createEl("button", { text: t("publish.signOut"), attr: { type: "button" } });

      const status = connection.createDiv({ cls: "langscape-publish-status", attr: { role: "status" } });
      const setOnboardingStatus = (text: string, linkUrl?: string) => {
        status.empty();
        if (text) status.createSpan({ text });
        if (linkUrl) {
          status.appendText(" ");
          status.createEl("a", {
            text: t("publish.billingOpenLink"),
            attr: { href: linkUrl, target: "_blank", rel: "noopener noreferrer" },
          });
        }
      };
      if (initialStatus) setOnboardingStatus(initialStatus);

      signOutBtn.addEventListener("click", async () => {
        if (connection.disabled) return;
        connection.disabled = true;
        try {
          await logoutAccount(app, defaultEndpoint);
          setAccountState(defaultEndpoint, null);
          if (!isClosed()) await showDisconnected(t("publish.signedOut"));
        } catch (error) {
          connection.disabled = false;
          setOnboardingStatus(describeError(error));
        }
      });

      const sitesList = connection.createDiv({ cls: "langscape-publish-sites-list" });
      if (!sites.length) {
        hint(sitesList, t("publish.accountNoSites"));
      } else {
        for (const siteSummary of sites) {
          const row = sitesList.createDiv({ cls: "langscape-publish-site-row" });
          const rowInfo = row.createDiv({ cls: "langscape-publish-site-row-info" });
          rowInfo.createDiv({ cls: "langscape-publish-site-row-title", text: siteSummary.title || siteSummary.slug });
          rowInfo.createDiv({ cls: "langscape-publish-site-row-url", text: siteSummary.url });
          const rowActions = row.createDiv({ cls: "langscape-publish-site-row-actions" });
          const useBtn = rowActions.createEl("button", {
            cls: "mod-cta",
            text: t("publish.accountUseSite"),
            attr: { type: "button" },
          });
          useBtn.addEventListener("click", async () => {
            if (connection.disabled) return;
            connection.disabled = true;
            setOnboardingStatus(t("publish.connecting"));
            try {
              const publisher = await connectAccountSite(app, defaultEndpoint, siteSummary.slug);
              app.saveLocalStorage?.(ORIGIN_KEY, publisher.origin);
              if (isClosed()) return;
              await loadEditor(publisher);
            } catch (error) {
              connection.disabled = false;
              setOnboardingStatus(describeError(error));
            }
          });
          const delBtn = rowActions.createEl("button", {
            cls: "mod-warning",
            text: t("publish.accountDeleteSite"),
            attr: { type: "button" },
          });
          delBtn.addEventListener("click", async () => {
            if (connection.disabled) return;
            if (!await confirmAction(app, {
              title: t("publish.accountDeleteSite"),
              warning: true,
              body: t("publish.accountConfirmDeleteSite", { url: siteSummary.url }),
              confirmText: t("publish.accountDeleteSite"),
            }) || isClosed()) return;
            connection.disabled = true;
            setOnboardingStatus(t("publish.accountDeletingSite"));
            try {
              const nextState = await deleteAccountSite(app, defaultEndpoint, siteSummary.slug);
              setAccountState(defaultEndpoint, nextState);
              if (!isClosed()) await showDisconnected(t("publish.accountSiteDeleted"));
            } catch (error) {
              connection.disabled = false;
              setOnboardingStatus(describeError(error));
            }
          });
        }
      }

      const primaryBar = connection.createDiv({ cls: "langscape-publish-onboarding-actions" });
      const atLimit = account.siteCount >= account.siteLimit;
      const createBtn = primaryBar.createEl("button", {
        cls: sites.length ? "" : "mod-cta",
        text: t("publish.accountCreateSite"),
        attr: { type: "button" },
      });
      createBtn.disabled = atLimit;
      createBtn.addEventListener("click", async () => {
        if (connection.disabled || createBtn.disabled) return;
        connection.disabled = true;
        setOnboardingStatus(t("publish.accountCreatingSite"));
        try {
          const { publisher, state } = await createAccountSite(app, defaultEndpoint);
          setAccountState(defaultEndpoint, state);
          app.saveLocalStorage?.(ORIGIN_KEY, publisher.origin);
          if (isClosed()) return;
          await loadEditor(publisher);
        } catch (error) {
          connection.disabled = false;
          setOnboardingStatus(describeError(error));
        }
      });
      if (atLimit) {
        hint(connection, t("publish.accountSiteLimitReached", { limit: account.siteLimit }));
      }

      const billing = account.billing;
      if (!isPro && billing?.enabled !== false) {
        const billingBar = connection.createDiv({ cls: "langscape-publish-billing-actions" });
        const launchAcctCheckout = async (interval: BillingInterval) => {
          if (connection.disabled) return;
          connection.disabled = true;
          setOnboardingStatus(t("publish.billingOpening"));
          try {
            const url = await startAccountCheckout(app, defaultEndpoint, interval);
            if (isClosed()) return;
            setOnboardingStatus(t("publish.billingCheckoutOpened"), url);
            openExternalUrl(ownerDocument, url);
          } catch (error) {
            setOnboardingStatus(describeError(error));
          } finally {
            if (!isClosed()) connection.disabled = false;
          }
        };
        const monthlyBtn = billingBar.createEl("button", {
          cls: atLimit ? "mod-cta" : "",
          text: t("publish.upgradeMonthly"),
          attr: { type: "button" },
        });
        const yearlyBtn = billingBar.createEl("button", {
          text: t("publish.upgradeYearly"),
          attr: { type: "button" },
        });
        const refreshBtn = billingBar.createEl("button", {
          text: t("publish.refreshPlan"),
          attr: { type: "button" },
        });
        monthlyBtn.addEventListener("click", () => void launchAcctCheckout("month"));
        yearlyBtn.addEventListener("click", () => void launchAcctCheckout("year"));
        refreshBtn.addEventListener("click", async () => {
          if (connection.disabled) return;
          connection.disabled = true;
          setOnboardingStatus(t("publish.billingRefreshing"));
          try {
            const refreshed = await fetchAccountState(app, defaultEndpoint);
            setAccountState(defaultEndpoint, refreshed);
            if (!isClosed()) await showDisconnected(t("publish.billingUpToDate"));
          } catch (error) {
            connection.disabled = false;
            setOnboardingStatus(describeError(error));
          }
        });
      } else if (isPro && billing?.hasCustomer && billing.enabled) {
        const billingBar = connection.createDiv({ cls: "langscape-publish-billing-actions" });
        const manageBtn = billingBar.createEl("button", {
          text: t("publish.manageBilling"),
          attr: { type: "button" },
        });
        manageBtn.addEventListener("click", async () => {
          if (connection.disabled) return;
          connection.disabled = true;
          setOnboardingStatus(t("publish.billingOpening"));
          try {
            const url = await openAccountBillingPortal(app, defaultEndpoint);
            if (isClosed()) return;
            setOnboardingStatus(t("publish.billingPortalOpened"), url);
            openExternalUrl(ownerDocument, url);
          } catch (error) {
            setOnboardingStatus(describeError(error));
          } finally {
            if (!isClosed()) connection.disabled = false;
          }
        });
      }

      const tokenDetails = connection.createEl("details", { cls: "langscape-publish-disclosure" });
      tokenDetails.createEl("summary", { text: t("publish.haveToken") });
      const invite = field(tokenDetails, "invite", t("publish.invite"));
      invite.type = "password";
      invite.autocomplete = "off";
      hint(tokenDetails, t("publish.secretStorage"));
      const connect = tokenDetails.createDiv({ cls: "langscape-publish-disclosure-actions" })
        .createEl("button", { text: t("publish.connect"), attr: { type: "button" } });
      connect.addEventListener("click", async () => {
        if (connection.disabled) return;
        connection.disabled = true;
        setOnboardingStatus(t("publish.connecting"));
        try {
          const publisher = await connectPublisher(app, defaultEndpoint, invite.value);
          invite.value = "";
          app.saveLocalStorage?.(ORIGIN_KEY, publisher.origin);
          if (isClosed()) return;
          await loadEditor(publisher);
        } catch (error) {
          connection.disabled = false;
          setOnboardingStatus(describeError(error));
        }
      });
      return;
    }

    connection.createDiv({ cls: "langscape-publish-onboarding-title", text: t("publish.onboardingTitle") });
    hint(connection, t("publish.onboardingDesc"));

    const primaryBar = connection.createDiv({ cls: "langscape-publish-onboarding-actions" });
    const enableFree = primaryBar.createEl("button", { cls: "mod-cta", text: t("publish.enableFree") });

    const status = connection.createDiv({ cls: "langscape-publish-status", attr: { role: "status" } });
    const setOnboardingStatus = (text: string, linkUrl?: string) => {
      status.empty();
      if (text) status.createSpan({ text });
      if (linkUrl) {
        status.appendText(" ");
        status.createEl("a", {
          text: t("publish.billingOpenLink"),
          attr: { href: linkUrl, target: "_blank", rel: "noopener noreferrer" },
        });
      }
    };
    if (initialStatus) setOnboardingStatus(initialStatus);

    const authDivider = connection.createDiv({ cls: "langscape-publish-auth-divider" });
    hint(authDivider, t("publish.accountOnboardingHint"));
    const authButtons = authDivider.createDiv({ cls: "langscape-publish-account-actions" });
    const googleBtn = authButtons.createEl("button", { text: t("publish.signInGoogle"), attr: { type: "button" } });
    const discordBtn = authButtons.createEl("button", { text: t("publish.signInDiscord"), attr: { type: "button" } });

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

    googleBtn.addEventListener("click", () => launchOAuth(ownerDocument, endpoint.value, "google", setOnboardingStatus));
    discordBtn.addEventListener("click", () => launchOAuth(ownerDocument, endpoint.value, "discord", setOnboardingStatus));
    renderPasteCodeDisclosure(
      authDivider,
      () => endpoint.value,
      (msg) => setOnboardingStatus(msg),
      async () => {
        await showDisconnected();
      },
      (busy) => { connection.disabled = busy; },
    );

    const refreshInvite = () => {
      invite.value = "";
      const saved = hasSavedConnection(app, endpoint.value);
      invite.placeholder = saved ? t("publish.savedInvite") : "";
      enableFree.textContent = t(saved ? "publish.reconnect" : "publish.enableFree");
    };
    refreshInvite();
    endpoint.addEventListener("input", refreshInvite);

    const authenticate = async (mode: "claim" | "connect") => {
      if (connection.disabled) return;
      connection.disabled = true;
      setOnboardingStatus(mode === "claim" ? t("publish.enabling") : t("publish.connecting"));
      try {
        const publisher = mode === "claim"
          ? await claimPublisher(app, endpoint.value)
          : await connectPublisher(app, endpoint.value, invite.value);
        invite.value = "";
        app.saveLocalStorage?.(ORIGIN_KEY, publisher.origin);
        if (isClosed()) return;
        setOnboardingStatus(t("quartz.scanning"));
        await loadEditor(publisher);
      } catch (error) {
        connection.disabled = false;
        setOnboardingStatus(describeError(error));
      }
    };

    enableFree.addEventListener("click", () => void authenticate(hasSavedConnection(app, endpoint.value) ? "connect" : "claim"));
    connect.addEventListener("click", () => void authenticate("connect"));
  }

  function renderEditor(
    publisher: Publisher | null, initialPlan: QuartzExport, bgImages: TFile[], initialConfig: PublishConfig
  ) {
    if (isClosed()) return;
    closeTransient?.();
    closeTransient = null;
    container.empty();
    let plan = initialPlan;
    const site: Publisher["site"] = publisher?.site ?? {
      title: (app.vault.getName?.() || "Langscape").slice(0, 80),
      slug: "", url: "", published: false, description: "", tags: [], folders: [], listed: false,
      limit: 10_000_000, maxFiles: 750, plan: "free",
    };
    const origin = publisher?.origin ?? "";
    const isPaid = site.plan === "paid";
    const canCustomSlug = site.canCustomSlug ?? isPaid;
    let storageKey = `langscape-publish:${origin}:${site.slug}`;
    const saved = app.loadLocalStorage?.(storageKey);
    let excluded = new Set(initialConfig.exclude);
    let savedTitle = initialConfig.title?.trim() ?? "";
    let homepage = initialConfig.homepage ?? "";
    let showProperties = initialConfig.showProperties !== false;
    let writeQueue: Promise<void> = Promise.resolve();
    const persistConfig = () => {
      const currentTitle = savedTitle.trim();
      const snapshot: PublishConfig = {
        exclude: [...excluded],
        ...(currentTitle ? { title: currentTitle } : {}),
        ...(homepage ? { homepage } : {}),
        showProperties,
      };
      writeQueue = writeQueue.then(() => writePublishConfig(app, snapshot)).catch((error) => {
        new Notice(describeError(error));
      });
      return writeQueue;
    };

    const form = container.createEl("fieldset", { cls: "langscape-publish-editor" });

    // Status header
    const header = form.createDiv({ cls: "langscape-publish-header" });
    const headerMain = header.createDiv({ cls: "langscape-publish-header-main" });
    const live = headerMain.createDiv({ cls: "langscape-publish-site" });

    const headerActions = header.createDiv({ cls: "langscape-publish-header-actions" });
    const menuWrap = headerActions.createDiv({ cls: "langscape-publish-menu-wrap" });
    const menuId = `langscape-publish-menu-${++publishMenuCount}`;
    const moreButton = menuWrap.createEl("button", {
      cls: "clickable-icon langscape-publish-more",
      attr: {
        type: "button",
        "aria-label": t("publish.moreActions"),
        title: t("publish.moreActions"),
        "aria-haspopup": "menu",
        "aria-expanded": "false",
        "aria-controls": menuId,
      },
    });
    setIcon(moreButton, "more-horizontal");
    const menu = menuWrap.createDiv({
      cls: "langscape-publish-menu",
      attr: { id: menuId, role: "menu", "aria-label": t("publish.moreActions") },
    });
    menu.hidden = true;
    const showPropertiesItem = menu.createEl("button", {
      cls: "langscape-publish-menu-item",
      attr: { type: "button", role: "menuitemcheckbox", "aria-checked": String(showProperties) },
    });
    const showPropertiesCheck = showPropertiesItem.createSpan({
      cls: "langscape-publish-menu-check",
      attr: { "aria-hidden": "true" },
    });
    setIcon(showPropertiesCheck, "check");
    showPropertiesItem.createSpan({ text: t("publish.showProperties") });
    const menuAction = (text: string) => menu.createEl("button", {
      cls: "langscape-publish-menu-item",
      attr: { type: "button", role: "menuitem" },
      text,
    });
    const webPreviewItem = localPreview && publisher ? menuAction(t("publish.preview")) : null;
    const copyTokenBtn = publisher && publisher.authMode === "token" ? menuAction(t("publish.copyToken")) : null;
    const disconnectBtn = publisher ? menuAction(t("publish.disconnect")) : null;
    const menuItems = [showPropertiesItem, webPreviewItem, copyTokenBtn, disconnectBtn]
      .filter((item): item is HTMLButtonElement => !!item);
    const enabledMenuItems = () => menuItems.filter((item) => !item.disabled);
    const ownerDocument = container.ownerDocument;
    const onOutsidePointer = (event: MouseEvent) => {
      if (!menuWrap.contains(event.target as Node)) closeMenu();
    };
    const onDocumentKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        closeMenu(true);
      }
    };
    const closeMenu = (focusButton = false) => {
      if (menu.hidden) return;
      menu.hidden = true;
      moreButton.setAttr("aria-expanded", "false");
      ownerDocument.removeEventListener("mousedown", onOutsidePointer, true);
      ownerDocument.removeEventListener("keydown", onDocumentKeyDown);
      if (focusButton) moreButton.focus();
    };
    const openMenu = (focusItem?: "first" | "last") => {
      menu.hidden = false;
      moreButton.setAttr("aria-expanded", "true");
      ownerDocument.addEventListener("mousedown", onOutsidePointer, true);
      ownerDocument.addEventListener("keydown", onDocumentKeyDown);
      const enabled = enabledMenuItems();
      if (focusItem) enabled[focusItem === "first" ? 0 : enabled.length - 1]?.focus();
    };
    moreButton.addEventListener("click", () => {
      if (menu.hidden) openMenu();
      else closeMenu();
    });
    moreButton.addEventListener("keydown", (event) => {
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        openMenu(event.key === "ArrowDown" ? "first" : "last");
      }
    });
    menu.addEventListener("keydown", (event) => {
      const enabled = enabledMenuItems();
      const active = enabled.indexOf(ownerDocument.activeElement as HTMLButtonElement);
      if (event.key === "ArrowDown" || event.key === "ArrowUp") {
        event.preventDefault();
        const delta = event.key === "ArrowDown" ? 1 : -1;
        enabled[(active + delta + enabled.length) % enabled.length]?.focus();
      } else if (event.key === "Home" || event.key === "End") {
        event.preventDefault();
        enabled[event.key === "Home" ? 0 : enabled.length - 1]?.focus();
      } else if (event.key === "Tab") {
        closeMenu();
      }
    });
    const syncShowPropertiesItem = () => {
      showPropertiesItem.setAttr("aria-checked", String(showProperties));
      showPropertiesItem.toggleClass("is-checked", showProperties);
    };
    syncShowPropertiesItem();
    showPropertiesItem.addEventListener("click", () => {
      showProperties = !showProperties;
      syncShowPropertiesItem();
      void persistConfig();
      closeMenu(true);
    });

    copyTokenBtn?.addEventListener("click", () => {
      closeMenu(true);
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

    disconnectBtn?.addEventListener("click", () => {
      closeMenu();
      disconnectPublisher(app);
      void showDisconnected(t("publish.disconnected"));
    });

    // Site title & Site address
    const title = field(form, "title", t("publish.title"), savedTitle || site.title || site.slug);
    title.maxLength = 80;
    title.addEventListener("change", () => {
      const next = title.value.trim();
      if (next === savedTitle) return;
      savedTitle = next;
      void persistConfig();
    });

    const addressBlock = form.createDiv({ cls: "langscape-publish-address" });
    addressBlock.hidden = !publisher;
    addressBlock.createDiv({ cls: "langscape-publish-address-label", text: t("publish.siteAddress") });
    const addressLink = publisher ? addressBlock.createEl("a", {
      cls: "langscape-publish-slug-readonly",
      text: site.url,
      attr: { href: site.url, target: "_blank", rel: "noopener noreferrer" },
    }) : null;
    if (publisher && canCustomSlug) {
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
    const setInfo = (text = "") => {
      info.textContent = text;
      info.hidden = !text;
    };
    const actions = form.createDiv({ cls: "modal-button-container langscape-publish-actions" });
    const preview = actions.createEl("button", {
      cls: publisher ? "" : "mod-cta",
      text: t(localPreview ? "publish.previewLocal" : "publish.preview"),
    });
    const publish = actions.createEl("button", { cls: "mod-cta" });
    publish.hidden = !publisher;
    const result = form.createDiv({ cls: "langscape-publish-site langscape-publish-status", attr: { role: "status" } });
    const setStatus = (text: string, busy = false) => {
      result.empty();
      result.setAttr("aria-busy", busy ? "true" : "false");
      if (busy) result.createSpan({ cls: "langscape-publish-spinner", attr: { "aria-hidden": "true" } });
      if (text) result.createSpan({ cls: "langscape-publish-status-text", text });
    };

    // Keep quota, homepage, catalogue, and advanced settings together.
    const settings = section(form, t("common.settings"));
    const settingsBody = settings.createDiv({ cls: "langscape-publish-settings" });
    const badges = settingsBody.createDiv({ cls: "langscape-publish-badges" });
    if (publisher) badges.createSpan({
      cls: `langscape-publish-plan${isPaid ? " is-paid" : ""}`,
      text: t(isPaid ? "publish.planPaid" : "publish.planFree"),
    });
    const quotaEl = badges.createSpan({ cls: "langscape-publish-quota" });
    const quotaBar = settingsBody.createDiv({ cls: "langscape-publish-quota-bar" });
    const quotaFill = quotaBar.createDiv({ cls: "langscape-publish-quota-fill" });

    let focusBillingControl: (() => void) | null = null;
    let clearBillingFocusListener: (() => void) | null = null;
    if (publisher) {
      const currentAccountState = accountStateFor(origin);
      const billing = currentAccountState?.account.billing ?? site.billing;
      const billingBox = settingsBody.createDiv({ cls: "langscape-publish-billing" });
      const billingUnavailable = billing?.enabled === false;
      const billingButtons: HTMLButtonElement[] = [];

      if (!isPaid) {
        hint(billingBox, t("publish.billingUpgradeDesc"));
      } else if (billing) {
        const parts: string[] = [];
        if (billing.interval === "month") parts.push(t("publish.billingPlanMonthly"));
        else if (billing.interval === "year") parts.push(t("publish.billingPlanYearly"));
        if (billing.periodEnd > 0) {
          const date = formatBillingDate(billing.periodEnd);
          parts.push(t(billing.cancelAtPeriodEnd ? "publish.billingCancelsOn" : "publish.billingRenewsOn", { date }));
        }
        if (parts.length) {
          billingBox.createDiv({ cls: "langscape-publish-billing-meta", text: parts.join(" · ") });
        }
        if (billing.status === "past_due") {
          billingBox.createDiv({
            cls: "langscape-publish-billing-status is-warning",
            text: t("publish.billingPastDue"),
          });
        }
      }

      const billingActions = billingBox.createDiv({ cls: "langscape-publish-billing-actions" });
      const billingStatus = billingBox.createDiv({
        cls: "langscape-publish-billing-status",
        attr: { role: "status", "aria-live": "polite" },
      });
      const setBillingStatus = (text: string, linkUrl?: string) => {
        billingStatus.empty();
        if (text) billingStatus.createSpan({ text });
        if (linkUrl) {
          billingStatus.appendText(" ");
          billingStatus.createEl("a", {
            text: t("publish.billingOpenLink"),
            attr: { href: linkUrl, target: "_blank", rel: "noopener noreferrer" },
          });
        }
      };
      const setBillingBusy = (busy: boolean) => {
        for (const btn of billingButtons) btn.disabled = busy;
      };

      const billingKey = () => JSON.stringify([site.plan, site.canCustomSlug, site.limit, site.billing ?? null]);
      const refreshPlan = async (silentIfUnchanged = false) => {
        if (form.disabled || billingButtons.some((btn) => btn.disabled)) return;
        const before = billingKey();
        setBillingBusy(true);
        if (!silentIfUnchanged) setBillingStatus(t("publish.billingRefreshing"));
        try {
          const [, nextAccount] = await Promise.all([
            publisher.refreshSite(),
            savedAccountSession(app, origin) ? fetchAccountState(app, origin).catch(() => currentAccountState) : Promise.resolve(null),
          ]);
          if (nextAccount !== undefined) setAccountState(origin, nextAccount);
          if (isClosed()) return;
          if (billingKey() !== before) {
            await loadEditor(publisher);
            return;
          }
          if (!silentIfUnchanged) setBillingStatus(t("publish.billingUpToDate"));
        } catch (error) {
          if (!silentIfUnchanged) setBillingStatus(describeError(error));
        } finally {
          if (!isClosed()) setBillingBusy(false);
        }
      };

      const armReturnRefresh = () => {
        clearBillingFocusListener?.();
        const win = ownerDocument.defaultView;
        if (!win) return;
        const onFocus = () => {
          clearBillingFocusListener?.();
          if (!isClosed()) void refreshPlan(true);
        };
        win.addEventListener("focus", onFocus, { once: true });
        clearBillingFocusListener = () => {
          win.removeEventListener("focus", onFocus);
          clearBillingFocusListener = null;
        };
      };

      const launchCheckout = async (interval: BillingInterval) => {
        if (form.disabled || billingButtons.some((btn) => btn.disabled)) return;
        setBillingBusy(true);
        setBillingStatus(t("publish.billingOpening"));
        try {
          const checkoutUrl = currentAccountState
            ? await startAccountCheckout(app, origin, interval)
            : await publisher.startCheckout(interval);
          if (isClosed()) return;
          setBillingStatus(t("publish.billingCheckoutOpened"), checkoutUrl);
          const link = billingStatus.querySelector<HTMLAnchorElement>("a") ?? undefined;
          openExternalUrl(ownerDocument, checkoutUrl, link);
          armReturnRefresh();
        } catch (error) {
          setBillingStatus(describeError(error));
        } finally {
          if (!isClosed()) setBillingBusy(false);
        }
      };

      const launchPortal = async () => {
        if (form.disabled || billingButtons.some((btn) => btn.disabled)) return;
        setBillingBusy(true);
        setBillingStatus(t("publish.billingOpening"));
        try {
          const portalUrl = currentAccountState
            ? await openAccountBillingPortal(app, origin)
            : await publisher.openBillingPortal();
          if (isClosed()) return;
          setBillingStatus(t("publish.billingPortalOpened"), portalUrl);
          const link = billingStatus.querySelector<HTMLAnchorElement>("a") ?? undefined;
          openExternalUrl(ownerDocument, portalUrl, link);
          armReturnRefresh();
        } catch (error) {
          setBillingStatus(describeError(error));
        } finally {
          if (!isClosed()) setBillingBusy(false);
        }
      };

      if (!isPaid) {
        if (billingUnavailable) {
          setBillingStatus(t("publish.billingUnavailable"));
        } else {
          const monthlyBtn = billingActions.createEl("button", {
            cls: "mod-cta",
            text: t("publish.upgradeMonthly"),
            attr: { type: "button" },
          });
          const yearlyBtn = billingActions.createEl("button", {
            text: t("publish.upgradeYearly"),
            attr: { type: "button" },
          });
          billingButtons.push(monthlyBtn, yearlyBtn);
          monthlyBtn.addEventListener("click", () => void launchCheckout("month"));
          yearlyBtn.addEventListener("click", () => void launchCheckout("year"));
          focusBillingControl = () => monthlyBtn.focus();
        }
      } else if (billing?.hasCustomer && billing.enabled) {
        const manageBtn = billingActions.createEl("button", {
          text: t("publish.manageBilling"),
          attr: { type: "button" },
        });
        billingButtons.push(manageBtn);
        manageBtn.addEventListener("click", () => void launchPortal());
        focusBillingControl = () => manageBtn.focus();
      }

      const refreshBtn = billingActions.createEl("button", {
        text: t("publish.refreshPlan"),
        attr: { type: "button" },
      });
      billingButtons.push(refreshBtn);
      refreshBtn.addEventListener("click", () => void refreshPlan(false));
      if (!focusBillingControl) focusBillingControl = () => refreshBtn.focus();

      // Account & multi-vault section
      const accountBox = settingsBody.createDiv({ cls: "langscape-publish-account" });
      const accountStatus = accountBox.createDiv({
        cls: "langscape-publish-billing-status",
        attr: { role: "status", "aria-live": "polite" },
      });
      const setAccountStatus = (text: string, linkUrl?: string) => {
        accountStatus.empty();
        if (text) accountStatus.createSpan({ text });
        if (linkUrl) {
          accountStatus.appendText(" ");
          accountStatus.createEl("a", {
            text: t("publish.billingOpenLink"),
            attr: { href: linkUrl, target: "_blank", rel: "noopener noreferrer" },
          });
        }
      };

      if (currentAccountState) {
        const { account, sites } = currentAccountState;
        const acctHeader = accountBox.createDiv({ cls: "langscape-publish-account-header" });
        const ident = acctHeader.createDiv({ cls: "langscape-publish-account-identity" });
        ident.createDiv({ cls: "langscape-publish-account-name", text: account.displayName });
        const metaParts = [
          ...(account.email && account.email !== account.displayName ? [account.email] : []),
          t("publish.accountVaultQuota", { count: account.siteCount, limit: account.siteLimit }),
          ...(account.providers.length ? [t("publish.accountLinkedVia", { providers: formatProviderNames(account.providers) })] : []),
        ];
        ident.createDiv({ cls: "langscape-publish-account-meta", text: metaParts.join(" · ") });

        const acctActions = accountBox.createDiv({ cls: "langscape-publish-account-actions" });
        const tokenForLink = publisher.authMode === "token" ? savedInvite(app, origin) : null;
        if (tokenForLink && !site.linkedAccount) {
          const linkSiteBtn = acctActions.createEl("button", {
            cls: "mod-cta",
            text: t("publish.accountLinkCurrentSite"),
            attr: { type: "button" },
          });
          linkSiteBtn.addEventListener("click", async () => {
            if (form.disabled || linkSiteBtn.disabled) return;
            linkSiteBtn.disabled = true;
            setAccountStatus(t("publish.accountLinkingSite"));
            try {
              const { site: linkedSite, state } = await linkSiteToAccount(app, origin, tokenForLink);
              setAccountState(origin, state);
              const nextPublisher = await connectAccountSite(app, origin, linkedSite.slug);
              if (isClosed()) return;
              new Notice(t("publish.accountSiteLinked"));
              await loadEditor(nextPublisher);
            } catch (error) {
              linkSiteBtn.disabled = false;
              setAccountStatus(describeError(error));
            }
          });
        }

        for (const provider of ["google", "discord"] as const) {
          if (!account.providers.includes(provider) && canUseProvider(site.authProviders, provider)) {
            const linkBtn = acctActions.createEl("button", {
              text: t(provider === "google" ? "publish.linkGoogle" : "publish.linkDiscord"),
              attr: { type: "button" },
            });
            linkBtn.addEventListener("click", async () => {
              if (form.disabled || linkBtn.disabled) return;
              linkBtn.disabled = true;
              try {
                const url = await startAccountProviderLink(app, origin, provider);
                recordAuthStartOrigin(origin);
                if (isClosed()) return;
                setAccountStatus(t("publish.authOpening"), url);
                openExternalUrl(ownerDocument, url);
              } catch (error) {
                setAccountStatus(describeError(error));
              } finally {
                if (!isClosed()) linkBtn.disabled = false;
              }
            });
          }
        }

        const signOutBtn = acctActions.createEl("button", {
          text: t("publish.signOut"),
          attr: { type: "button" },
        });
        signOutBtn.addEventListener("click", async () => {
          if (form.disabled || signOutBtn.disabled) return;
          signOutBtn.disabled = true;
          try {
            const wasAccountMode = publisher.authMode === "account";
            await logoutAccount(app, origin);
            setAccountState(origin, null);
            if (isClosed()) return;
            if (wasAccountMode) {
              await showDisconnected(t("publish.signedOut"));
            } else {
              new Notice(t("publish.signedOut"));
              await loadEditor(publisher);
            }
          } catch (error) {
            signOutBtn.disabled = false;
            setAccountStatus(describeError(error));
          }
        });

        const vaultsSection = accountBox.createDiv({ cls: "langscape-publish-subsection" });
        vaultsSection.createDiv({
          cls: "langscape-publish-address-label",
          text: t("publish.accountSitesHeading", { count: account.siteCount, limit: account.siteLimit }),
        });
        const vaultsList = vaultsSection.createDiv({ cls: "langscape-publish-sites-list" });
        for (const siteSummary of sites) {
          const isCurrent = siteSummary.slug === site.slug;
          const row = vaultsList.createDiv({ cls: `langscape-publish-site-row${isCurrent ? " is-current" : ""}` });
          const rowInfo = row.createDiv({ cls: "langscape-publish-site-row-info" });
          rowInfo.createDiv({ cls: "langscape-publish-site-row-title", text: siteSummary.title || siteSummary.slug });
          rowInfo.createDiv({ cls: "langscape-publish-site-row-url", text: siteSummary.url });
          const rowActions = row.createDiv({ cls: "langscape-publish-site-row-actions" });
          if (isCurrent) {
            rowActions.createSpan({ cls: "langscape-publish-plan", text: t("publish.accountCurrentSite") });
          } else {
            const switchBtn = rowActions.createEl("button", {
              text: t("publish.accountSwitchSite"),
              attr: { type: "button" },
            });
            switchBtn.addEventListener("click", async () => {
              if (form.disabled || switchBtn.disabled) return;
              switchBtn.disabled = true;
              setAccountStatus(t("publish.connecting"));
              try {
                const nextPublisher = await connectAccountSite(app, origin, siteSummary.slug);
                if (isClosed()) return;
                await loadEditor(nextPublisher);
              } catch (error) {
                switchBtn.disabled = false;
                setAccountStatus(describeError(error));
              }
            });
          }
          const deleteBtn = rowActions.createEl("button", {
            cls: "mod-warning",
            text: t("publish.accountDeleteSite"),
            attr: { type: "button" },
          });
          deleteBtn.addEventListener("click", async () => {
            if (form.disabled || deleteBtn.disabled) return;
            if (!await confirmAction(app, {
              title: t("publish.accountDeleteSite"),
              warning: true,
              body: t("publish.accountConfirmDeleteSite", { url: siteSummary.url }),
              confirmText: t("publish.accountDeleteSite"),
            }) || isClosed()) return;
            deleteBtn.disabled = true;
            setAccountStatus(t("publish.accountDeletingSite"));
            try {
              const nextState = await deleteAccountSite(app, origin, siteSummary.slug);
              setAccountState(origin, nextState);
              if (isClosed()) return;
              if (isCurrent) {
                await showDisconnected(t("publish.accountSiteDeleted"));
              } else {
                new Notice(t("publish.accountSiteDeleted"));
                await loadEditor(publisher);
              }
            } catch (error) {
              deleteBtn.disabled = false;
              setAccountStatus(describeError(error));
            }
          });
        }
        if (account.siteCount < account.siteLimit) {
          const newSiteBtn = vaultsSection.createEl("button", {
            text: t("publish.accountCreateSite"),
            attr: { type: "button" },
          });
          newSiteBtn.addEventListener("click", async () => {
            if (form.disabled || newSiteBtn.disabled) return;
            newSiteBtn.disabled = true;
            setAccountStatus(t("publish.accountCreatingSite"));
            try {
              const { publisher: nextPublisher, state } = await createAccountSite(app, origin);
              setAccountState(origin, state);
              if (isClosed()) return;
              await loadEditor(nextPublisher);
            } catch (error) {
              newSiteBtn.disabled = false;
              setAccountStatus(describeError(error));
            }
          });
        }
        accountBox.appendChild(accountStatus);
      } else {
        const showGoogle = canUseProvider(site.authProviders, "google");
        const showDiscord = canUseProvider(site.authProviders, "discord");
        accountBox.createDiv({ cls: "langscape-publish-address-label", text: t("publish.accountHeading") });
        hint(accountBox, t("publish.accountSettingsHint"));
        if (!showGoogle && !showDiscord) {
          setAccountStatus(t("publish.authUnavailable"));
        } else {
          const authActions = accountBox.createDiv({ cls: "langscape-publish-account-actions" });
          if (showGoogle) {
            const googleBtn = authActions.createEl("button", { text: t("publish.signInGoogle"), attr: { type: "button" } });
            googleBtn.addEventListener("click", () => launchOAuth(ownerDocument, origin, "google", setAccountStatus));
          }
          if (showDiscord) {
            const discordBtn = authActions.createEl("button", { text: t("publish.signInDiscord"), attr: { type: "button" } });
            discordBtn.addEventListener("click", () => launchOAuth(ownerDocument, origin, "discord", setAccountStatus));
          }
          renderPasteCodeDisclosure(
            accountBox,
            () => origin,
            (msg) => setAccountStatus(msg),
            async () => {
              await loadEditor(publisher);
            },
          );
        }
        accountBox.appendChild(accountStatus);
      }
    }

    const homepageBlock = settingsBody.createDiv({ cls: "langscape-publish-homepage" });
    homepageBlock.createDiv({ cls: "langscape-publish-address-label", text: t("publish.homepage") });
    const homepageRow = homepageBlock.createDiv({ cls: "langscape-publish-homepage-row" });
    const homepageValue = homepageRow.createSpan({ cls: "langscape-publish-homepage-value" });
    const chooseHomepage = homepageRow.createEl("button", {
      text: t("publish.chooseHomepage"), attr: { type: "button" },
    });
    const clearHomepage = homepageRow.createEl("button", {
      text: t("publish.clearHomepage"), attr: { type: "button" },
    });
    const homepageStatus = homepageBlock.createDiv({
      cls: "langscape-publish-homepage-status",
      attr: { role: "status", "aria-live": "polite" },
    });
    let selection: QuartzExport;
    const homepageState = (): "default" | "ok" | "excluded" | "missing" => {
      if (!homepage) return "default";
      if (selection.notes.some(({ path }) => path === homepage)) return "ok";
      return plan.notes.some(({ path }) => path === homepage) ? "excluded" : "missing";
    };
    const archiveHomepage = () => homepageState() === "ok" ? homepage : undefined;
    const syncHomepage = () => {
      const state = homepageState();
      homepageValue.textContent = homepage || t("publish.homepageDefault");
      clearHomepage.hidden = !homepage;
      chooseHomepage.textContent = t(state === "default" ? "publish.chooseHomepage" : "publish.changeHomepage");
      chooseHomepage.disabled = !selection.notes.length;
      homepageStatus.toggleClass("is-warning", state === "excluded" || state === "missing");
      homepageStatus.textContent = state === "excluded"
        ? t("publish.homepageExcluded", { path: homepage })
        : state === "missing" ? t("publish.homepageMissing", { path: homepage }) : "";
    };
    chooseHomepage.addEventListener("click", async () => {
      if (form.disabled) return;
      const options = selection.notes
        .map(({ path }) => path)
        .sort((a, b) => a.localeCompare(b))
        .map((path) => ({ path, kind: "file" as const, icon: "file-text" }));
      const chosen = await pickPath({
        title: t("publish.homepage"),
        placeholder: t("publish.homepagePlaceholder"),
        options,
        initialValue: archiveHomepage() ?? "",
      }, chooseHomepage);
      if (!chosen || isClosed()) return;
      homepage = chosen;
      update();
      await persistConfig();
    });
    clearHomepage.addEventListener("click", async () => {
      if (form.disabled) return;
      homepage = "";
      update();
      await persistConfig();
    });

    const catalogueSettings = settingsBody.createDiv({ cls: "langscape-publish-subsection" });
    catalogueSettings.hidden = !publisher;
    const listed = checkbox(catalogueSettings, "listed", t("publish.listed"), site.published && site.listed);
    hint(catalogueSettings, t("publish.visibility"));
    const listing = catalogueSettings.createDiv();
    const descriptionLabel = listing.createEl("label", { cls: "langscape-publish-field", text: t("publish.description") });
    const description = descriptionLabel.createEl("textarea", { attr: { name: "description", maxlength: "400", rows: "2" } });
    description.value = site.description;
    const tags = field(listing, "tags", t("publish.tags"), site.tags.join(", "));
    const highlights = listing.createDiv({ cls: "langscape-publish-subsection" });
    highlights.createEl("strong", { text: t("publish.highlights") });
    hint(highlights, t("publish.highlightsHint"));
    const catalogue = highlights.createDiv();
    let highlighted = () => site.listed ? site.folders : [];

    const themeSettings = isPaid ? section(settingsBody, t("publish.themeCustomize")) : null;
    const remove = settingsBody.createEl("button", { cls: "mod-warning", text: t("publish.unpublish") });
    remove.hidden = true;

    const updateLive = () => {
      live.empty();
      if (!addressLink) {
        live.setText(t("publish.localOnly"));
        remove.hidden = true;
        return;
      }
      live.setText(site.published ? "" : t("publish.notLive"));
      addressLink.href = site.url;
      addressLink.textContent = site.url;
      remove.hidden = !site.published;
      publish.textContent = t(site.published ? "publish.update" : "publish.publish");
    };
    updateLive();

    // The dropdown uses separate, native controls for choosing a preset and opening checkout.
    const themePicker = form.createDiv({ cls: "langscape-theme-picker" });
    themePicker.hidden = !publisher;
    const initialTheme: SiteTheme = isPaid && site.theme ? { ...EMPTY_THEME, ...site.theme } : { ...EMPTY_THEME };
    const defaultPreset = { id: "", name: t("publish.presetDefault"), swatches: ["#faf8f8", "#284b63", "#161618"] };
    const presets = [
      defaultPreset,
      ...(site.presets?.length ? site.presets : DEFAULT_THEME_PRESETS).map(({ id, name, swatches }) => ({
        id,
        name: id === "linguist-terminal" ? "Terminal" : name.trim().split(/\s+/, 1)[0] || id,
        swatches,
      })),
    ];
    let selectedPreset = presets.find(({ id }) => id === initialTheme.preset) ?? defaultPreset;
    const presetListId = `${menuId}-themes`;
    const themeToggle = themePicker.createEl("button", {
      cls: "langscape-theme-toggle",
      attr: { type: "button", "aria-expanded": "false", "aria-controls": presetListId },
    });
    themeToggle.createSpan({ text: t("publish.theme") });
    const themeValue = themeToggle.createSpan({ cls: "langscape-theme-value" });
    const chevron = themeToggle.createSpan({ cls: "langscape-theme-chevron", attr: { "aria-hidden": "true" } });
    setIcon(chevron, "chevron-down");
    const presetList = themePicker.createDiv({
      cls: "langscape-theme-presets",
      attr: { id: presetListId, role: "group", "aria-label": t("publish.theme") },
    });
    presetList.hidden = true;
    const onOutsideThemePointer = (event: PointerEvent) => {
      if (!themePicker.contains(event.target as Node)) closeThemePicker();
    };
    const closeThemePicker = (restoreFocus = false) => {
      if (presetList.hidden) return;
      presetList.hidden = true;
      themeToggle.setAttr("aria-expanded", "false");
      ownerDocument.removeEventListener("pointerdown", onOutsideThemePointer, true);
      if (restoreFocus) themeToggle.focus();
    };
    closeTransient = () => { closeMenu(); closeThemePicker(); clearBillingFocusListener?.(); };
    themeToggle.addEventListener("click", () => {
      if (!presetList.hidden) return closeThemePicker();
      closeMenu();
      presetList.hidden = false;
      themeToggle.setAttr("aria-expanded", "true");
      themeToggle.focus();
      ownerDocument.addEventListener("pointerdown", onOutsideThemePointer, true);
    });
    themePicker.addEventListener("focusout", (event) => {
      if (event.relatedTarget && !themePicker.contains(event.relatedTarget as Node)) closeThemePicker();
    });
    themePicker.addEventListener("keydown", (event) => {
      if (event.key !== "Escape" || presetList.hidden) return;
      event.preventDefault();
      event.stopPropagation();
      closeThemePicker(true);
    });

    const presetButtons = presets.map((preset) => {
      const row = presetList.createDiv({ cls: "langscape-theme-option" });
      const button = row.createEl("button", { cls: "langscape-theme-choice", attr: { type: "button" } });
      button.createSpan({ text: preset.name });
      themeSwatches(button, preset.swatches);
      button.disabled = !isPaid && !!preset.id;
      if (preset.id) {
        if (isPaid) {
          row.createSpan({ cls: "langscape-publish-plan is-paid", text: t("publish.themePremium") });
        } else {
          const upgradeBtn = row.createEl("button", {
            cls: "langscape-publish-plan is-paid",
            text: t("publish.themePremium"),
            attr: {
              type: "button",
              "aria-label": t("publish.themePremiumLink", { name: preset.name }),
            },
          });
          upgradeBtn.addEventListener("click", () => {
            closeThemePicker();
            settings.open = true;
            focusBillingControl?.();
          });
        }
      } else {
        row.createSpan({ cls: "langscape-publish-plan", text: t("publish.planFree") });
      }
      button.addEventListener("click", () => {
        selectedPreset = preset;
        syncThemePicker();
        closeThemePicker(true);
      });
      return button;
    });
    const syncThemePicker = () => {
      themeToggle.setAttr("aria-label", t("publish.themeSelection", { name: selectedPreset.name }));
      themeValue.empty();
      themeValue.createSpan({ text: selectedPreset.name });
      themeSwatches(themeValue, selectedPreset.swatches);
      presetButtons.forEach((button, i) => button.setAttr("aria-pressed", String(presets[i] === selectedPreset)));
    };
    syncThemePicker();

    const savedBgPath = typeof saved?.backgroundImagePath === "string" ? saved.backgroundImagePath : "";
    const bgByPath = new Map(bgImages.map((file) => [file.path, file]));

    let readThemeBundle: () => { bundle?: ThemeArchiveOptions; bgFile?: TFile; bgPath: string } = () => ({ bgPath: "" });
    if (themeSettings) {
      const controls = themeSettings.createDiv({ cls: "langscape-theme-controls" });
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
        const pickedBgPath = bgMode.value === "image" ? bgImageSelect.value : "";
        const pickedBgFile = pickedBgPath ? bgByPath.get(pickedBgPath) : undefined;
        const theme: SiteTheme = {
          preset: selectedPreset.id,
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

      controls.addEventListener("change", () => {
        syncBgControls();
        update();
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
          void persistConfig();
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
      await persistConfig();
    });
    rescan.addEventListener("click", async () => {
      if (form.disabled) return;
      form.disabled = true;
      try {
        await writeQueue;
        const [nextPlan, nextConfig] = await Promise.all([
          planQuartzExport(app, resolveFonts(), alignment),
          readPublishConfig(app),
        ]);
        if (isClosed()) return;
        plan = nextPlan;
        excluded = new Set(nextConfig.exclude);
        savedTitle = nextConfig.title?.trim() ?? "";
        if (savedTitle) title.value = savedTitle;
        homepage = nextConfig.homepage ?? "";
        showProperties = nextConfig.showProperties !== false;
        syncShowPropertiesItem();
        renderExceptions();
        update();
      } catch (error) {
        setInfo(describeError(error));
      } finally {
        form.disabled = false;
      }
    });

    const update = () => {
      listing.hidden = !listed.checked;
      selection = selectQuartzFiles(plan, [], [...excluded]);
      syncHomepage();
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

      const limit = formatBytes(site.limit);
      publish.disabled = preview.disabled = sourceCount === 0 || overSize || overFiles;
      if (webPreviewItem) webPreviewItem.disabled = publish.disabled;
      const planCount = plan.notes.length + plan.media.length + plan.views.length +
        plan.fonts.length + plan.assets.length;
      if (sourceCount === 0) {
        setInfo(planCount ? t("publish.allExcluded") : t("publish.noFilesFound"));
      } else if (overSize) {
        setInfo(t("publish.tooLarge", { limit }));
      } else if (overFiles) {
        setInfo(t("publish.tooManyFiles", {
          count: fileCount.toLocaleString(),
          max: maxFiles.toLocaleString(),
        }));
      } else {
        setInfo();
      }
    };
    listed.addEventListener("change", () => { listing.hidden = !listed.checked; });
    renderExceptions();
    update();

    const perform = async (action: "local" | "preview" | "publish" | "unpublish") => {
      if (form.disabled) return;
      form.disabled = true;
      setStatus("");
      try {
        if (action === "unpublish") {
          if (!publisher) return;
          if (!await confirmAction(app, {
            title: t("publish.unpublish"),
            warning: true,
            body: t("publish.confirmRemove", { url: site.url }),
            confirmText: t("publish.unpublish"),
          }) || isClosed()) return;
          setStatus(t("publish.removing"), true);
          await publisher.unpublish();
          site.published = false;
          listed.checked = false;
          listing.hidden = true;
          updateLive();
          setStatus(t("publish.removed"));
          return;
        }
        const willList = action !== "local" && listed.checked;
        const metadata: SiteMetadata = {
          title: title.value.trim(),
          listed: willList,
          description: willList ? description.value.trim() : "",
          tags: willList ? [...new Set(tags.value.split(",").map((tag) => tag.trim()).filter(Boolean))] : [],
          folders: willList ? highlighted() : [],
        };
        metadataHeader(metadata);
        if (metadata.title !== savedTitle) {
          savedTitle = metadata.title;
          await persistConfig();
          if (isClosed()) return;
        }
        const themeState = isPaid ? readThemeBundle() : { bgPath: "" };
        setStatus(t("publish.packaging"), true);
        const zip = await quartzArchive(app, selection, isPaid ? themeState.bundle : undefined, site.limit, {
          homepage: archiveHomepage(),
          showProperties,
        });
        if (isClosed()) return;
        if (zip.byteLength > site.limit) throw new Error(t("publish.tooLarge", { limit: formatBytes(site.limit) }));
        if (action === "local") {
          if (!localPreview) return;
          setStatus(t("publish.buildingLocalPreview"), true);
          const url = await localPreview.launch(zip, metadata.title, isPaid ? "paid" : "free", () => {
            if (!isClosed()) setStatus(t("publish.preparingPreview"), true);
          });
          if (isClosed()) return;
          setStatus(t("publish.localPreviewReady"));
          openExternalPreview(siteLink(result, url));
          return;
        }
        if (!publisher) return;
        const cta = action === "preview" ? t("publish.preview") : publish.textContent!;
        const visibility = action === "preview"
          ? t("publish.previewHint")
          : t(metadata.listed ? "publish.publicListed" : "publish.publicUnlisted", { url: site.url });
        const uploadConfirm = t("publish.confirmUpload", { size: formatBytes(zip.byteLength), origin });
        setStatus("");
        if (!await confirmAction(app, {
          title: cta,
          body: `${uploadConfirm}\n\n${visibility}`,
          confirmText: cta,
        }) || isClosed()) return;

        const building = t(action === "preview" ? "publish.buildingPreview" : "publish.buildingSite");
        const uploadingAndBuilding = action === "preview"
          ? t("publish.uploadingAndBuildingPreview")
          : t("publish.building");
        setStatus(uploadingAndBuilding, true);
        const onProgress = ({ uploadedBytes, totalBytes, phase }: UploadProgress) => {
          if (isClosed()) return;
          if (phase === "chunk") {
            const percent = totalBytes > 0 ? Math.min(100, Math.round((uploadedBytes / totalBytes) * 100)) : 100;
            setStatus(t("publish.uploadingProgress", {
              percent,
              uploaded: formatBytes(uploadedBytes),
              total: formatBytes(totalBytes),
            }), true);
          } else if (phase === "complete") {
            setStatus(building, true);
          } else if (phase === "init") {
            setStatus(t("publish.uploading"), true);
          }
        };
        const url = await publisher.upload(action, zip, metadata, onProgress);
        site.title = metadata.title;
        app.saveLocalStorage?.(storageKey, {
          ...(isPaid ? { backgroundImagePath: themeState.bgPath } : {}),
        });
        if (action === "publish") {
          site.published = true;
          site.url = url;
          if (isPaid && themeState.bundle) site.theme = { ...themeState.bundle.theme };
          updateLive();
        }
        setStatus(t(action === "preview" ? "publish.previewHint" : "publish.success"));
        siteLink(result, url);
      } catch (error) {
        setStatus(describeError(error));
        if (isClosed()) new Notice(describeError(error));
      } finally {
        form.disabled = false;
      }
    };

    preview.addEventListener("click", () => void perform(localPreview ? "local" : "preview"));
    webPreviewItem?.addEventListener("click", () => {
      closeMenu(true);
      void perform("preview");
    });
    publish.addEventListener("click", () => void perform("publish"));
    remove.addEventListener("click", () => void perform("unpublish"));
  }

  const unsubscribeAuth = subscribePublishAuth((event) => {
    if (isClosed()) return;
    setAccountState(event.origin, event.state);
    if (activePublisher && activePublisher.origin === event.origin) {
      void activePublisher.refreshSite().then(
        () => { if (!isClosed()) void loadEditor(activePublisher); },
        () => { if (!isClosed()) void loadEditor(activePublisher); },
      );
    } else if (!activePublisher) {
      void showDisconnected();
    }
  });

  const initialEndpoint = savedEndpoint(app);
  const hasConnection = hasSavedConnection(app, initialEndpoint);
  const hasAccount = Boolean(savedAccountSession(app, initialEndpoint));
  if (hasConnection || hasAccount) {
    const loading = container.createDiv({ cls: "langscape-publish-card langscape-publish-status", attr: { role: "status" } });
    const status = loading.createSpan({ text: t("publish.connecting") });
    let skipConnection = false;
    if (localPreview) {
      const skip = loading.createEl("button", { text: t("publish.continueOffline"), attr: { type: "button" } });
      skip.addEventListener("click", () => {
        skipConnection = true;
        void showDisconnected();
      });
    }
    void (async () => {
      try {
        if (hasConnection) {
          const [publisher, accountState] = await Promise.all([
            connectPublisher(app, initialEndpoint, ""),
            hasAccount ? fetchAccountState(app, initialEndpoint).catch(() => null) : Promise.resolve(null),
          ]);
          if (isClosed() || skipConnection) return;
          if (accountState) setAccountState(initialEndpoint, accountState);
          status.textContent = t("quartz.scanning");
          // Don't let a delayed connection replace a local editor the user chose.
          loading.querySelector("button")?.remove();
          await loadEditor(publisher);
        } else {
          const accountState = await fetchAccountState(app, initialEndpoint);
          if (isClosed() || skipConnection) return;
          setAccountState(initialEndpoint, accountState);
          loading.querySelector("button")?.remove();
          await showDisconnected();
        }
      } catch (error) {
        if (!skipConnection) await showDisconnected(describeError(error));
      }
    })();
  } else {
    void showDisconnected();
  }

  return {
    dispose() {
      unsubscribeAuth();
      closeTransient?.();
      closeTransient = null;
      disposed = true;
    },
  };
}
