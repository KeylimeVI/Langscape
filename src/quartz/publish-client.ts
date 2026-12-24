import { requestUrl, type App } from "obsidian";
import { t } from "../i18n";
import {
  DEFAULT_THEME_PRESETS, normalizeTheme,
  type SitePlan, type SiteTheme, type ThemePresetSummary,
} from "./themes";
import { formatBytes } from "./format-bytes";

export const DEFAULT_PUBLISH_ORIGIN = "https://api.langscape.dev";
export const LEGACY_PUBLISH_ORIGIN = "https://langscape.langscape-beta.workers.dev";
export const ORIGIN_KEY = "langscape-publish-origin";
const SECRET_ID = "langscape-publisher";
const ACCOUNT_SECRET_ID = "langscape-account";
const MAX_ZIP_LIMIT = 1_073_741_824; // 1 GiB
const DEFAULT_CHUNK_SIZE = 8_388_608; // 8 MiB

export interface SiteMetadata {
  title: string;
  description: string;
  tags: string[];
  listed: boolean;
  folders: string[];
}

export type BillingInterval = "month" | "year";
export type AuthProvider = "google" | "discord";

export interface AuthProvidersInfo {
  google: boolean;
  discord: boolean;
}

export interface SiteBilling {
  enabled: boolean;
  status: string;
  interval: BillingInterval | "";
  periodEnd: number;
  cancelAtPeriodEnd: boolean;
  hasCustomer: boolean;
}

export interface AccountSiteSummary {
  slug: string;
  url: string;
  title: string;
  published: boolean;
  listed: boolean;
  updated: number;
}

export interface AccountSummary {
  id: string;
  email: string;
  displayName: string;
  providers: AuthProvider[];
  plan: SitePlan;
  siteCount: number;
  siteLimit: number;
  billing?: SiteBilling;
}

export interface AccountState {
  account: AccountSummary;
  sites: AccountSiteSummary[];
}

export interface VaultManifest {
  notes: string[];
  folders: string[];
  images: string[];
  updated?: number;
}

export interface Site extends SiteMetadata {
  slug: string;
  url: string;
  published: boolean;
  limit: number;
  maxFiles?: number;
  chunkSize?: number;
  plan?: SitePlan;
  canCustomSlug?: boolean;
  theme?: SiteTheme;
  presets?: ThemePresetSummary[];
  billing?: SiteBilling;
  authProviders?: AuthProvidersInfo;
  linkedAccount?: boolean;
  account?: AccountSummary;
  homepage?: string;
  showProperties?: boolean;
  exclude?: string[];
  settingsUpdated?: number;
  vaultManifest?: VaultManifest;
}

export interface UploadProgress {
  uploadedBytes: number;
  totalBytes: number;
  phase: "direct" | "init" | "chunk" | "complete";
}

interface SavedSiteTokenSecret {
  endpoint: string;
  token: string;
}

interface SavedAccountSiteSecret {
  endpoint: string;
  slug: string;
  mode: "account";
}

type SavedPublisherSecret = SavedSiteTokenSecret | SavedAccountSiteSecret;

function safeUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || !(url.protocol === "https:" || (local && url.protocol === "http:"))) return null;
    return url;
  } catch { return null; }
}

function publicUrl(value: unknown): string {
  const url = typeof value === "string" && safeUrl(value);
  if (!url) throw new Error(t("publish.invalidResponse"));
  return url.href;
}

export function publishingOrigin(value: string): string {
  const url = safeUrl(value.trim());
  if (!url || !/^https?:\/\/[^/\\?#\s@]+\/?$/i.test(value.trim())) throw new Error(t("publish.invalidEndpoint"));
  return url.origin;
}

function readSavedSecret(app: App): SavedPublisherSecret | null {
  const raw = app.secretStorage?.getSecret?.(SECRET_ID);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (typeof saved?.endpoint !== "string") return null;
    const endpoint = publishingOrigin(saved.endpoint);
    if (saved.mode === "account" && typeof saved.slug === "string" && saved.slug) {
      return { endpoint, slug: saved.slug, mode: "account" };
    }
    if (typeof saved.token === "string" && saved.token) {
      return { endpoint, token: saved.token };
    }
    return null;
  } catch { return null; }
}

function readSavedAccountSecret(app: App): { endpoint: string; sessionToken: string } | null {
  const raw = app.secretStorage?.getSecret?.(ACCOUNT_SECRET_ID);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (typeof saved?.endpoint !== "string" || typeof saved?.sessionToken !== "string" || !saved.sessionToken) return null;
    return { endpoint: publishingOrigin(saved.endpoint), sessionToken: saved.sessionToken };
  } catch { return null; }
}

function originsMatch(a: string, b: string): boolean {
  if (a === b) return true;
  // Treat api.langscape.dev and legacy workers.dev as equivalent only when explicitly compared via helper? No, keep strict SecretStorage origin pinning.
  return false;
}

// Keep the binding in SecretStorage too: editing local preferences must never redirect a saved token.
export function savedInvite(app: App, endpoint: string): string | null {
  const saved = readSavedSecret(app);
  if (!saved || "mode" in saved) return null;
  return originsMatch(saved.endpoint, publishingOrigin(endpoint)) ? saved.token : null;
}

export function savedAccountSiteSlug(app: App, endpoint: string): string | null {
  const saved = readSavedSecret(app);
  if (!saved || !("mode" in saved)) return null;
  return originsMatch(saved.endpoint, publishingOrigin(endpoint)) ? saved.slug : null;
}

export function savedAccountSession(app: App, endpoint: string): string | null {
  const saved = readSavedAccountSecret(app);
  if (!saved) return null;
  return originsMatch(saved.endpoint, publishingOrigin(endpoint)) ? saved.sessionToken : null;
}

export function saveAccountSession(app: App, endpoint: string, sessionToken: string): void {
  const origin = publishingOrigin(endpoint);
  app.secretStorage?.setSecret?.(ACCOUNT_SECRET_ID, JSON.stringify({ endpoint: origin, sessionToken }));
}

export function clearAccountSession(app: App): void {
  app.secretStorage?.setSecret?.(ACCOUNT_SECRET_ID, "");
}

export function savedEndpoint(app: App): string {
  const saved = readSavedSecret(app);
  if (saved) return saved.endpoint;
  const savedAccount = readSavedAccountSecret(app);
  if (savedAccount) return savedAccount.endpoint;
  try {
    const local = app.loadLocalStorage?.(ORIGIN_KEY);
    if (typeof local === "string" && local.trim()) return publishingOrigin(local);
  } catch { /* ignore invalid stored endpoint */ }
  return DEFAULT_PUBLISH_ORIGIN;
}

export function hasSavedConnection(app: App, endpoint: string): boolean {
  try {
    const origin = publishingOrigin(endpoint);
    if (savedInvite(app, origin)) return true;
    return Boolean(savedAccountSession(app, origin) && savedAccountSiteSlug(app, origin));
  } catch {
    return false;
  }
}

export function disconnectPublisher(app: App): void {
  app.secretStorage?.setSecret?.(SECRET_ID, "");
}

export function authStartUrl(endpoint: string, provider: AuthProvider): string {
  const origin = publishingOrigin(endpoint);
  return `${origin}/auth/${provider}/start`;
}

export function publishSettingsUrl(endpoint = DEFAULT_PUBLISH_ORIGIN): string {
  const origin = publishingOrigin(endpoint);
  return `${origin}/publish`;
}

export function metadataHeader(metadata: SiteMetadata): string {
  const { title, description, tags, listed, folders } = metadata;
  if (!title.trim() || title.length > 80) throw new Error(t("publish.invalidTitle"));
  if (description.length > 400) throw new Error(t("publish.invalidDescription"));
  if (tags.length > 8 || tags.some((tag) => !tag.trim() || tag.length > 30)) throw new Error(t("publish.invalidTags"));
  if (listed && (folders.length > 12 || folders.some((path) => !path || path === "/" || path.length > 160))) {
    throw new Error(t("publish.invalidFolders"));
  }
  const encoded = encodeURIComponent(JSON.stringify({ title, description, tags, listed, folders: listed ? folders : [] }));
  if (encoded.length > 8192) throw new Error(t("publish.invalidHeader"));
  return encoded;
}

function validateBilling(rawBilling: unknown): SiteBilling | undefined {
  if (!rawBilling || typeof rawBilling !== "object") return undefined;
  const b = rawBilling as SiteBilling;
  return {
    enabled: Boolean(b.enabled),
    status: typeof b.status === "string" ? b.status : "",
    interval: b.interval === "month" || b.interval === "year" ? b.interval : "",
    periodEnd: Number.isSafeInteger(b.periodEnd) && b.periodEnd > 0 ? b.periodEnd : 0,
    cancelAtPeriodEnd: Boolean(b.cancelAtPeriodEnd),
    hasCustomer: Boolean(b.hasCustomer),
  };
}

function validateAccountSummary(raw: unknown): AccountSummary | undefined {
  if (!raw || typeof raw !== "object") return undefined;
  const candidate = raw as AccountSummary;
  if (typeof candidate.id !== "string" || !candidate.id) return undefined;
  const providers = Array.isArray(candidate.providers)
    ? candidate.providers.filter((p): p is AuthProvider => p === "google" || p === "discord")
    : [];
  const plan: SitePlan = candidate.plan === "paid" ? "paid" : "free";
  const siteCount = Number.isSafeInteger(candidate.siteCount) && candidate.siteCount >= 0 ? candidate.siteCount : 0;
  const siteLimit = Number.isSafeInteger(candidate.siteLimit) && candidate.siteLimit > 0
    ? candidate.siteLimit
    : (plan === "paid" ? 10 : 1);
  const billing = validateBilling(candidate.billing);
  return {
    id: candidate.id,
    email: typeof candidate.email === "string" ? candidate.email : "",
    displayName: typeof candidate.displayName === "string" && candidate.displayName
      ? candidate.displayName
      : (typeof candidate.email === "string" && candidate.email ? candidate.email : "Langscape user"),
    providers,
    plan,
    siteCount,
    siteLimit,
    ...(billing ? { billing } : {}),
  };
}

function validateAccountSiteSummary(raw: unknown): AccountSiteSummary {
  const candidate = raw as AccountSiteSummary;
  if (!candidate || typeof candidate.slug !== "string" || !candidate.slug) {
    throw new Error(t("publish.invalidResponse"));
  }
  return {
    slug: candidate.slug,
    url: publicUrl(candidate.url),
    title: typeof candidate.title === "string" && candidate.title ? candidate.title : candidate.slug,
    published: Boolean(candidate.published),
    listed: Boolean(candidate.listed),
    updated: Number.isSafeInteger(candidate.updated) && candidate.updated > 0 ? candidate.updated : 0,
  };
}

function validateAccountState(raw: unknown): AccountState {
  const candidate = raw as { account?: unknown; sites?: unknown };
  const account = validateAccountSummary(candidate?.account);
  if (!account || !Array.isArray(candidate?.sites)) {
    throw new Error(t("publish.invalidResponse"));
  }
  return {
    account,
    sites: candidate.sites.map(validateAccountSiteSummary),
  };
}

function validateSite(raw: unknown): Site {
  const candidate = raw as Site;
  if (!candidate || typeof candidate.slug !== "string" || !candidate.slug || typeof candidate.published !== "boolean" ||
      typeof candidate.title !== "string" || typeof candidate.description !== "string" || typeof candidate.listed !== "boolean" ||
      ![candidate.tags, candidate.folders].every((list) => Array.isArray(list) && list.every((v) => typeof v === "string")) ||
      !Number.isSafeInteger(candidate.limit) || candidate.limit <= 0) {
    throw new Error(t("publish.invalidResponse"));
  }
  const plan: SitePlan = candidate.plan === "paid" ? "paid" : "free";
  const presets = Array.isArray(candidate.presets) && candidate.presets.every((p) =>
    p && typeof p.id === "string" && typeof p.name === "string" && typeof p.tagline === "string" &&
    Array.isArray(p.swatches) && p.swatches.length === 3 && p.swatches.every((s) => typeof s === "string")
  ) ? candidate.presets : DEFAULT_THEME_PRESETS;
  const billing = validateBilling((candidate as { billing?: unknown }).billing);
  const rawAuthProviders = (candidate as { authProviders?: unknown }).authProviders;
  const authProviders: AuthProvidersInfo | undefined = rawAuthProviders && typeof rawAuthProviders === "object"
    ? {
        google: Boolean((rawAuthProviders as AuthProvidersInfo).google),
        discord: Boolean((rawAuthProviders as AuthProvidersInfo).discord),
      }
    : undefined;
  const account = validateAccountSummary((candidate as { account?: unknown }).account);
  const rawHomepage = (candidate as { homepage?: unknown }).homepage;
  const rawShowProperties = (candidate as { showProperties?: unknown }).showProperties;
  const rawExclude = (candidate as { exclude?: unknown }).exclude;
  const rawSettingsUpdated = (candidate as { settingsUpdated?: unknown }).settingsUpdated;
  return {
    ...candidate,
    url: publicUrl(candidate.url),
    limit: Math.min(candidate.limit, MAX_ZIP_LIMIT),
    maxFiles: Number.isSafeInteger(candidate.maxFiles) && (candidate.maxFiles ?? 0) > 0 ? candidate.maxFiles : undefined,
    chunkSize: Number.isSafeInteger(candidate.chunkSize) && (candidate.chunkSize ?? 0) > 0
      ? candidate.chunkSize
      : DEFAULT_CHUNK_SIZE,
    plan,
    canCustomSlug: typeof candidate.canCustomSlug === "boolean" ? candidate.canCustomSlug : plan === "paid",
    theme: plan === "paid" ? normalizeTheme(candidate.theme) : normalizeTheme(null),
    presets,
    homepage: typeof rawHomepage === "string" ? rawHomepage : "",
    showProperties: rawShowProperties !== false,
    exclude: Array.isArray(rawExclude) ? rawExclude.filter((v): v is string => typeof v === "string") : [],
    settingsUpdated: Number.isSafeInteger(rawSettingsUpdated) && (rawSettingsUpdated as number) > 0
      ? (rawSettingsUpdated as number)
      : 0,
    ...(billing ? { billing } : {}),
    ...(authProviders ? { authProviders } : {}),
    ...(typeof candidate.linkedAccount === "boolean" ? { linkedAccount: candidate.linkedAccount } : {}),
    ...(account ? { account } : {}),
  };
}

class ApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
  }
}

async function apiRequest(origin: string, token: string | null, opts: {
  path: string;
  method: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  headers?: Record<string, string>;
  body?: ArrayBuffer | string;
  contentType?: string;
}): Promise<any> {
  const headers: Record<string, string> = { ...(opts.headers ?? {}) };
  if (token) headers.Authorization = `Bearer ${token}`;
  // requestUrl has no redirect option. Use fixed root routes on the trusted origin only.
  let response;
  try {
    response = await requestUrl({
      url: `${origin}/api/${opts.path}`,
      method: opts.method,
      headers,
      throw: false,
      ...(opts.body !== undefined && { body: opts.body, contentType: opts.contentType }),
    });
  } catch { throw new Error(t("publish.network")); }
  let result;
  try { result = response.json; } catch { throw new Error(t("publish.invalidResponse")); }
  if (response.status < 200 || response.status >= 300) {
    const error = result?.error;
    if (response.status >= 400 && typeof error === "string" && error && (!token || !error.includes(token))) {
      throw new ApiError(error.slice(0, 300), response.status);
    }
    throw new ApiError(t("publish.httpError", { status: response.status }), response.status);
  }
  return result;
}

type PublisherAuth =
  | { kind: "token"; token: string }
  | { kind: "account"; sessionToken: string; app: App };

function buildPublisher(origin: string, auth: PublisherAuth, site: Site) {
  const siteHeaders = (extra?: Record<string, string>): Record<string, string> => ({
    ...(auth.kind === "account" ? { "X-Langscape-Site": site.slug } : {}),
    ...(extra ?? {}),
  });
  const bearerToken = auth.kind === "token" ? auth.token : auth.sessionToken;

  return {
    origin,
    site,
    authMode: auth.kind,
    async refreshSite(): Promise<Site> {
      const updated = validateSite(await apiRequest(origin, bearerToken, {
        path: "site",
        method: "GET",
        headers: siteHeaders(),
      }));
      Object.assign(site, updated);
      if (!updated.billing) delete site.billing;
      if (!updated.account) delete site.account;
      return site;
    },
    async startCheckout(interval: BillingInterval): Promise<string> {
      const result = await apiRequest(origin, bearerToken, {
        path: "billing/checkout",
        method: "POST",
        headers: siteHeaders(),
        body: JSON.stringify({ interval }),
        contentType: "application/json",
      });
      return publicUrl(result?.url);
    },
    async openBillingPortal(): Promise<string> {
      const result = await apiRequest(origin, bearerToken, {
        path: "billing/portal",
        method: "POST",
        headers: siteHeaders(),
      });
      return publicUrl(result?.url);
    },
    async renameSlug(newSlug: string): Promise<Site> {
      const slug = newSlug.trim().toLowerCase();
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error(t("publish.invalidSlug"));
      const updated = validateSite(await apiRequest(origin, bearerToken, {
        path: "site",
        method: "PATCH",
        headers: siteHeaders(),
        body: JSON.stringify({ slug }),
        contentType: "application/json",
      }));
      Object.assign(site, updated);
      if (auth.kind === "account") {
        auth.app.secretStorage?.setSecret?.(
          SECRET_ID,
          JSON.stringify({ endpoint: origin, slug: updated.slug, mode: "account" }),
        );
      }
      return site;
    },
    async upload(
      kind: "preview" | "publish",
      zip: Uint8Array,
      metadata: SiteMetadata,
      onProgress?: (progress: UploadProgress) => void
    ): Promise<string> {
      if (zip.byteLength > site.limit) throw new Error(t("publish.tooLarge", { limit: formatBytes(site.limit) }));
      const encodedMetadata = metadataHeader(metadata);
      const chunkSize = site.chunkSize ?? DEFAULT_CHUNK_SIZE;
      if (zip.byteLength <= chunkSize) {
        onProgress?.({ uploadedBytes: 0, totalBytes: zip.byteLength, phase: "direct" });
        const result = await apiRequest(origin, bearerToken, {
          path: kind,
          method: "POST",
          headers: siteHeaders({ "X-Langscape-Metadata": encodedMetadata }),
          body: zip.slice().buffer,
          contentType: "application/zip",
        });
        onProgress?.({ uploadedBytes: zip.byteLength, totalBytes: zip.byteLength, phase: "direct" });
        return publicUrl(result?.url);
      }

      onProgress?.({ uploadedBytes: 0, totalBytes: zip.byteLength, phase: "init" });
      const init = await apiRequest(origin, bearerToken, {
        path: "uploads",
        method: "POST",
        headers: siteHeaders(),
        body: JSON.stringify({ size: zip.byteLength, kind }),
        contentType: "application/json",
      });
      if (!init || typeof init.uploadId !== "string" || !/^[a-zA-Z0-9_-]+$/.test(init.uploadId)) {
        throw new Error(t("publish.invalidResponse"));
      }
      const partSize = Number.isSafeInteger(init.chunkSize) && init.chunkSize > 0 ? init.chunkSize : chunkSize;
      const parts: { partNumber: number; etag: string }[] = [];
      let offset = 0;
      let partNumber = 1;
      while (offset < zip.byteLength) {
        const end = Math.min(offset + partSize, zip.byteLength);
        const slice = zip.slice(offset, end);
        const part = await apiRequest(origin, bearerToken, {
          path: `uploads/${init.uploadId}/${partNumber}`,
          method: "PUT",
          headers: siteHeaders(),
          body: slice.buffer,
          contentType: "application/octet-stream",
        });
        if (!part || typeof part.etag !== "string" || !part.etag) {
          throw new Error(t("publish.invalidResponse"));
        }
        parts.push({
          partNumber: Number.isSafeInteger(part.partNumber) ? part.partNumber : partNumber,
          etag: part.etag,
        });
        offset = end;
        partNumber++;
        onProgress?.({ uploadedBytes: offset, totalBytes: zip.byteLength, phase: "chunk" });
      }
      onProgress?.({ uploadedBytes: zip.byteLength, totalBytes: zip.byteLength, phase: "complete" });
      const complete = await apiRequest(origin, bearerToken, {
        path: `uploads/${init.uploadId}/complete`,
        method: "POST",
        headers: siteHeaders({ "X-Langscape-Metadata": encodedMetadata }),
        body: JSON.stringify({ kind, parts }),
        contentType: "application/json",
      });
      return publicUrl(complete?.url);
    },
    async syncManifest(manifest: VaultManifest): Promise<void> {
      await apiRequest(origin, bearerToken, {
        path: "site/manifest",
        method: "PUT",
        headers: siteHeaders(),
        body: JSON.stringify(manifest),
        contentType: "application/json",
      });
    },
    async unpublish(): Promise<void> {
      const result = await apiRequest(origin, bearerToken, {
        path: "site",
        method: "DELETE",
        headers: siteHeaders(),
      });
      if (result?.ok !== true) throw new Error(t("publish.invalidResponse"));
      site.published = false;
      site.listed = false;
    },
  };
}

export async function connectPublisher(app: App, endpoint: string, invite: string) {
  const origin = publishingOrigin(endpoint);
  const explicitInvite = invite.trim();
  if (!explicitInvite) {
    const accountSlug = savedAccountSiteSlug(app, origin);
    const sessionToken = savedAccountSession(app, origin);
    if (accountSlug && sessionToken) {
      return await connectAccountSite(app, origin, accountSlug);
    }
  }
  const token = explicitInvite || savedInvite(app, origin) || "";
  if (!token || !/^[\x21-\x7e]+$/.test(token)) throw new Error(t("publish.missingInvite"));

  const site = validateSite(await apiRequest(origin, token, { path: "site", method: "GET" }));
  if (explicitInvite) app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, token }));
  return buildPublisher(origin, { kind: "token", token }, site);
}

export async function claimPublisher(app: App, endpoint = DEFAULT_PUBLISH_ORIGIN) {
  const origin = publishingOrigin(endpoint);
  const result = await apiRequest(origin, null, { path: "claim", method: "POST" });
  const token = result?.token;
  if (typeof token !== "string" || !/^[\x21-\x7e]+$/.test(token)) {
    throw new Error(t("publish.invalidResponse"));
  }
  const site = validateSite(result?.site);
  app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, token }));
  return buildPublisher(origin, { kind: "token", token }, site);
}

export async function exchangeAuthCode(app: App, endpoint: string, code: string): Promise<AccountState> {
  const origin = publishingOrigin(endpoint);
  const cleaned = code.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(cleaned)) throw new Error(t("publish.authInvalidCode"));
  const result = await apiRequest(origin, null, {
    path: "auth/exchange",
    method: "POST",
    body: JSON.stringify({ code: cleaned }),
    contentType: "application/json",
  });
  const sessionToken = result?.sessionToken;
  if (typeof sessionToken !== "string" || !/^lsa_[a-f0-9]{64}$/.test(sessionToken)) {
    throw new Error(t("publish.invalidResponse"));
  }
  const state = validateAccountState(result);
  saveAccountSession(app, origin, sessionToken);
  return state;
}

export async function fetchAccountState(app: App, endpoint: string): Promise<AccountState | null> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) return null;
  try {
    const result = await apiRequest(origin, sessionToken, { path: "account", method: "GET" });
    return validateAccountState(result);
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) {
      clearAccountSession(app);
      return null;
    }
    throw error;
  }
}

export async function logoutAccount(app: App, endpoint: string): Promise<void> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (sessionToken) {
    try {
      await apiRequest(origin, sessionToken, { path: "account/logout", method: "POST" });
    } catch {
      // Clear local session even if server logout fails or already expired.
    }
  }
  clearAccountSession(app);
  if (savedAccountSiteSlug(app, origin)) {
    disconnectPublisher(app);
  }
}

export async function connectAccountSite(app: App, endpoint: string, slug: string): Promise<Publisher> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const site = validateSite(await apiRequest(origin, sessionToken, {
    path: "site",
    method: "GET",
    headers: { "X-Langscape-Site": slug },
  }));
  app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, slug: site.slug, mode: "account" }));
  return buildPublisher(origin, { kind: "account", sessionToken, app }, site);
}

export async function createAccountSite(
  app: App,
  endpoint: string
): Promise<{ publisher: Publisher; state: AccountState }> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: "account/sites",
    method: "POST",
  });
  const site = validateSite(result?.site);
  const state = validateAccountState(result);
  app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, slug: site.slug, mode: "account" }));
  return {
    publisher: buildPublisher(origin, { kind: "account", sessionToken, app }, site),
    state,
  };
}

export async function linkSiteToAccount(
  app: App,
  endpoint: string,
  siteToken: string
): Promise<{ site: Site; state: AccountState }> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: "account/sites/link",
    method: "POST",
    body: JSON.stringify({ siteToken }),
    contentType: "application/json",
  });
  return {
    site: validateSite(result?.site),
    state: validateAccountState(result),
  };
}

export async function deleteAccountSite(app: App, endpoint: string, slug: string): Promise<AccountState> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: `account/sites/${encodeURIComponent(slug)}`,
    method: "DELETE",
  });
  if (savedAccountSiteSlug(app, origin) === slug) {
    disconnectPublisher(app);
  }
  return validateAccountState(result);
}

export async function startAccountCheckout(
  app: App,
  endpoint: string,
  interval: BillingInterval
): Promise<string> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: "account/billing/checkout",
    method: "POST",
    body: JSON.stringify({ interval }),
    contentType: "application/json",
  });
  return publicUrl(result?.url);
}

export async function openAccountBillingPortal(app: App, endpoint: string): Promise<string> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: "account/billing/portal",
    method: "POST",
  });
  return publicUrl(result?.url);
}

export async function startAccountProviderLink(
  app: App,
  endpoint: string,
  provider: AuthProvider
): Promise<string> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  if (!sessionToken) throw new Error(t("publish.authSignInRequired"));
  const result = await apiRequest(origin, sessionToken, {
    path: "account/link-provider",
    method: "POST",
    body: JSON.stringify({ provider }),
    contentType: "application/json",
  });
  return publicUrl(result?.url);
}

export async function createWebHandoffUrl(
  app: App,
  endpoint: string,
  vaultManifest?: VaultManifest
): Promise<string> {
  const origin = publishingOrigin(endpoint);
  const sessionToken = savedAccountSession(app, origin);
  const accountSlug = savedAccountSiteSlug(app, origin);
  const inviteToken = savedInvite(app, origin);

  const bearerToken = sessionToken || inviteToken;
  if (!bearerToken) return publishSettingsUrl(origin);

  const headers: Record<string, string> = {};
  if (sessionToken && accountSlug) headers["X-Langscape-Site"] = accountSlug;

  const result = await apiRequest(origin, bearerToken, {
    path: "web/handoff",
    method: "POST",
    headers,
    ...(vaultManifest
      ? { body: JSON.stringify({ vaultManifest }), contentType: "application/json" }
      : {}),
  });
  return publicUrl(result?.url);
}

export type WebHandoffResult =
  | { mode: "account"; slug: string; state: AccountState }
  | { mode: "site"; slug: string; site: Site };

export async function exchangeWebHandoffCode(
  app: App,
  endpoint: string,
  code: string
): Promise<WebHandoffResult> {
  const origin = publishingOrigin(endpoint);
  const cleaned = code.trim().toLowerCase();
  if (!/^[a-f0-9]{64}$/.test(cleaned)) throw new Error(t("publish.authInvalidCode"));
  const result = await apiRequest(origin, null, {
    path: "web/handoff/exchange",
    method: "POST",
    body: JSON.stringify({ code: cleaned }),
    contentType: "application/json",
  });
  if (result?.mode === "account") {
    const sessionToken = result?.sessionToken;
    if (typeof sessionToken !== "string" || !/^lsa_[a-f0-9]{64}$/.test(sessionToken)) {
      throw new Error(t("publish.invalidResponse"));
    }
    const state = validateAccountState(result);
    saveAccountSession(app, origin, sessionToken);
    const chosenSlug = typeof result.slug === "string" && result.slug
      ? result.slug
      : (state.sites.length === 1 ? state.sites[0].slug : "");
    if (chosenSlug) {
      app.secretStorage?.setSecret?.(
        SECRET_ID,
        JSON.stringify({ endpoint: origin, slug: chosenSlug, mode: "account" }),
      );
    }
    return { mode: "account", slug: chosenSlug, state };
  }
  if (result?.mode === "site") {
    const siteToken = result?.siteToken;
    if (typeof siteToken !== "string" || !/^[a-f0-9]{64}$/.test(siteToken)) {
      throw new Error(t("publish.invalidResponse"));
    }
    const site = validateSite(result?.site);
    app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, token: siteToken }));
    return { mode: "site", slug: site.slug, site };
  }
  throw new Error(t("publish.invalidResponse"));
}

export type Publisher = ReturnType<typeof buildPublisher>;
