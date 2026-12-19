import { requestUrl, type App } from "obsidian";
import { t } from "../i18n";
import {
  DEFAULT_THEME_PRESETS, normalizeTheme,
  type SitePlan, type SiteTheme, type ThemePresetSummary,
} from "./themes";

const SECRET_ID = "langscape-publisher";
const ZIP_LIMIT = 10_000_000;

export interface SiteMetadata {
  title: string;
  description: string;
  tags: string[];
  listed: boolean;
  folders: string[];
}

export interface Site extends SiteMetadata {
  slug: string;
  url: string;
  published: boolean;
  limit: number;
  plan?: SitePlan;
  theme?: SiteTheme;
  presets?: ThemePresetSummary[];
}

function safeUrl(value: string): URL | null {
  try {
    const url = new URL(value);
    const local = ["localhost", "127.0.0.1", "[::1]"].includes(url.hostname);
    if (url.username || url.password || !(url.protocol === "https:" || (local && url.protocol === "http:"))) return null;
    return url;
  } catch { return null; }
}

export function publishingOrigin(value: string): string {
  const url = safeUrl(value.trim());
  if (!url || !/^https?:\/\/[^/\\?#\s@]+\/?$/i.test(value.trim())) throw new Error(t("publish.invalidEndpoint"));
  return url.origin;
}

// Keep the binding in SecretStorage too: editing local preferences must never redirect a saved token.
export function savedInvite(app: App, endpoint: string): string | null {
  const raw = app.secretStorage.getSecret(SECRET_ID);
  if (!raw) return null;
  try {
    const saved = JSON.parse(raw);
    return saved.endpoint === publishingOrigin(endpoint) && typeof saved.token === "string" ? saved.token : null;
  } catch { return null; }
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

export async function connectPublisher(app: App, endpoint: string, invite: string) {
  const origin = publishingOrigin(endpoint);
  const token = invite.trim() || savedInvite(app, origin) || "";
  if (!token || !/^[\x21-\x7e]+$/.test(token)) throw new Error(t("publish.missingInvite"));

  async function request(path: "site" | "preview" | "publish", method: "GET" | "POST" | "DELETE", upload?: {
    zip: Uint8Array; metadata: SiteMetadata;
  }) {
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (upload) headers["X-Langscape-Metadata"] = metadataHeader(upload.metadata);
    // requestUrl has no redirect option. Use fixed root routes on the trusted origin only.
    let response;
    try {
      response = await requestUrl({
        url: `${origin}/api/${path}`, method, headers, throw: false,
        ...(upload && { body: upload.zip.slice().buffer, contentType: "application/zip" }),
      });
    } catch { throw new Error(t("publish.network")); }
    let result;
    try { result = response.json; } catch { throw new Error(t("publish.invalidResponse")); }
    if (response.status < 200 || response.status >= 300) {
      const error = result?.error;
      if (response.status >= 400 && typeof error === "string" && error && !error.includes(token)) {
        throw new Error(error.slice(0, 300));
      }
      throw new Error(t("publish.httpError", { status: response.status }));
    }
    return result;
  }

  function publicUrl(value: unknown): string {
    const url = typeof value === "string" && safeUrl(value);
    if (!url) throw new Error(t("publish.invalidResponse"));
    return url.href;
  }

  const site: Site = await request("site", "GET");
  if (!site || typeof site.slug !== "string" || !site.slug || typeof site.published !== "boolean" ||
      typeof site.title !== "string" || typeof site.description !== "string" || typeof site.listed !== "boolean" ||
      ![site.tags, site.folders].every((list) => Array.isArray(list) && list.every((v) => typeof v === "string")) ||
      !Number.isSafeInteger(site.limit) || site.limit <= 0) throw new Error(t("publish.invalidResponse"));
  site.url = publicUrl(site.url);
  site.limit = Math.min(site.limit, ZIP_LIMIT);
  site.plan = site.plan === "paid" ? "paid" : "free";
  site.theme = site.plan === "paid" ? normalizeTheme(site.theme) : normalizeTheme(null);
  site.presets = Array.isArray(site.presets) && site.presets.every((p) =>
    p && typeof p.id === "string" && typeof p.name === "string" && typeof p.tagline === "string" &&
    Array.isArray(p.swatches) && p.swatches.length === 3 && p.swatches.every((s) => typeof s === "string")
  ) ? site.presets : DEFAULT_THEME_PRESETS;
  if (invite.trim()) app.secretStorage.setSecret(SECRET_ID, JSON.stringify({ endpoint: origin, token }));

  return {
    origin, site,
    async upload(kind: "preview" | "publish", zip: Uint8Array, metadata: SiteMetadata): Promise<string> {
      if (zip.byteLength > site.limit) throw new Error(t("publish.tooLarge", { limit: site.limit.toLocaleString() }));
      const result = await request(kind, "POST", { zip, metadata });
      return publicUrl(result?.url);
    },
    async unpublish(): Promise<void> {
      const result = await request("site", "DELETE");
      if (result?.ok !== true) throw new Error(t("publish.invalidResponse"));
    },
  };
}

export type Publisher = Awaited<ReturnType<typeof connectPublisher>>;
