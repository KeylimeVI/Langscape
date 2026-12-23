import { requestUrl, type App } from "obsidian";
import { t } from "../i18n";
import {
  DEFAULT_THEME_PRESETS, normalizeTheme,
  type SitePlan, type SiteTheme, type ThemePresetSummary,
} from "./themes";
import { formatBytes } from "./format-bytes";

export const DEFAULT_PUBLISH_ORIGIN = "https://langscape.langscape-beta.workers.dev";
export const ORIGIN_KEY = "langscape-publish-origin";
const SECRET_ID = "langscape-publisher";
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

export interface SiteBilling {
  enabled: boolean;
  status: string;
  interval: BillingInterval | "";
  periodEnd: number;
  cancelAtPeriodEnd: boolean;
  hasCustomer: boolean;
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
}

export interface UploadProgress {
  uploadedBytes: number;
  totalBytes: number;
  phase: "direct" | "init" | "chunk" | "complete";
}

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

function readSavedSecret(app: App): { endpoint: string; token: string } | null {
  const raw = app.secretStorage?.getSecret?.(SECRET_ID);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    if (typeof saved?.endpoint !== "string" || typeof saved?.token !== "string") return null;
    return { endpoint: publishingOrigin(saved.endpoint), token: saved.token };
  } catch { return null; }
}

// Keep the binding in SecretStorage too: editing local preferences must never redirect a saved token.
export function savedInvite(app: App, endpoint: string): string | null {
  const saved = readSavedSecret(app);
  if (!saved) return null;
  return saved.endpoint === publishingOrigin(endpoint) ? saved.token : null;
}

export function savedEndpoint(app: App): string {
  const saved = readSavedSecret(app);
  if (saved) return saved.endpoint;
  try {
    const local = app.loadLocalStorage?.(ORIGIN_KEY);
    if (typeof local === "string" && local.trim()) return publishingOrigin(local);
  } catch { /* ignore invalid stored endpoint */ }
  return DEFAULT_PUBLISH_ORIGIN;
}

export function disconnectPublisher(app: App): void {
  app.secretStorage?.setSecret?.(SECRET_ID, "");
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
  const rawBilling = (candidate as { billing?: unknown }).billing;
  const billing: SiteBilling | undefined = rawBilling && typeof rawBilling === "object"
    ? {
        enabled: Boolean((rawBilling as SiteBilling).enabled),
        status: typeof (rawBilling as SiteBilling).status === "string" ? (rawBilling as SiteBilling).status : "",
        interval: (rawBilling as SiteBilling).interval === "month" || (rawBilling as SiteBilling).interval === "year"
          ? (rawBilling as SiteBilling).interval
          : "",
        periodEnd: Number.isSafeInteger((rawBilling as SiteBilling).periodEnd) && (rawBilling as SiteBilling).periodEnd > 0
          ? (rawBilling as SiteBilling).periodEnd
          : 0,
        cancelAtPeriodEnd: Boolean((rawBilling as SiteBilling).cancelAtPeriodEnd),
        hasCustomer: Boolean((rawBilling as SiteBilling).hasCustomer),
      }
    : undefined;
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
    ...(billing ? { billing } : {}),
  };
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
      throw new Error(error.slice(0, 300));
    }
    throw new Error(t("publish.httpError", { status: response.status }));
  }
  return result;
}

function buildPublisher(origin: string, token: string, site: Site) {
  return {
    origin,
    site,
    async refreshSite(): Promise<Site> {
      const updated = validateSite(await apiRequest(origin, token, { path: "site", method: "GET" }));
      Object.assign(site, updated);
      if (!updated.billing) delete site.billing;
      return site;
    },
    async startCheckout(interval: BillingInterval): Promise<string> {
      const result = await apiRequest(origin, token, {
        path: "billing/checkout",
        method: "POST",
        body: JSON.stringify({ interval }),
        contentType: "application/json",
      });
      return publicUrl(result?.url);
    },
    async openBillingPortal(): Promise<string> {
      const result = await apiRequest(origin, token, {
        path: "billing/portal",
        method: "POST",
      });
      return publicUrl(result?.url);
    },
    async renameSlug(newSlug: string): Promise<Site> {
      const slug = newSlug.trim().toLowerCase();
      if (!slug || !/^[a-z0-9-]+$/.test(slug)) throw new Error(t("publish.invalidSlug"));
      const updated = validateSite(await apiRequest(origin, token, {
        path: "site",
        method: "PATCH",
        body: JSON.stringify({ slug }),
        contentType: "application/json",
      }));
      Object.assign(site, updated);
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
        const result = await apiRequest(origin, token, {
          path: kind,
          method: "POST",
          headers: { "X-Langscape-Metadata": encodedMetadata },
          body: zip.slice().buffer,
          contentType: "application/zip",
        });
        onProgress?.({ uploadedBytes: zip.byteLength, totalBytes: zip.byteLength, phase: "direct" });
        return publicUrl(result?.url);
      }

      onProgress?.({ uploadedBytes: 0, totalBytes: zip.byteLength, phase: "init" });
      const init = await apiRequest(origin, token, {
        path: "uploads",
        method: "POST",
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
        const part = await apiRequest(origin, token, {
          path: `uploads/${init.uploadId}/${partNumber}`,
          method: "PUT",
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
      const complete = await apiRequest(origin, token, {
        path: `uploads/${init.uploadId}/complete`,
        method: "POST",
        headers: { "X-Langscape-Metadata": encodedMetadata },
        body: JSON.stringify({ kind, parts }),
        contentType: "application/json",
      });
      return publicUrl(complete?.url);
    },
    async unpublish(): Promise<void> {
      const result = await apiRequest(origin, token, { path: "site", method: "DELETE" });
      if (result?.ok !== true) throw new Error(t("publish.invalidResponse"));
      site.published = false;
      site.listed = false;
    },
  };
}

export async function connectPublisher(app: App, endpoint: string, invite: string) {
  const origin = publishingOrigin(endpoint);
  const token = invite.trim() || savedInvite(app, origin) || "";
  if (!token || !/^[\x21-\x7e]+$/.test(token)) throw new Error(t("publish.missingInvite"));

  const site = validateSite(await apiRequest(origin, token, { path: "site", method: "GET" }));
  if (invite.trim()) app.secretStorage?.setSecret?.(SECRET_ID, JSON.stringify({ endpoint: origin, token }));
  return buildPublisher(origin, token, site);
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
  return buildPublisher(origin, token, site);
}

export type Publisher = ReturnType<typeof buildPublisher>;
