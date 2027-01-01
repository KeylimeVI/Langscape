import { adminPage } from './admin-page.mjs';
import { catalogue } from './catalogue.mjs';
import { indexZip, indexZipFromR2, Problem, readLimited, readZipEntryFromR2 } from './archive.mjs';
import {
  accountPayload,
  assertWebCsrf,
  authenticateAccount,
  authenticateWebSession,
  configuredAuthProviders,
  countAccountSites,
  createAccountSessionForAccount,
  createProviderLinkToken,
  createWebSession,
  effectivePlanFor,
  exchangeAuthCode,
  extractSessionToken,
  handleOAuthCallback,
  hasActiveProGrant,
  legalPage,
  listAccountSites,
  revokeAccountSession,
  revokeWebSession,
  sha256Hex,
  siteLimitForPlan,
  startOAuth,
} from './auth.mjs';
import { normalizeVisibilityList } from './runner/visibility.mjs';
import { filterThemeForPlan, hasPaidOnlyThemeOptions, normalizeStoredTheme, THEME_PRESET_SUMMARIES } from './presets.mjs';
import { publishSettingsPage } from './publish-page.mjs';
import { readSite, siteURL } from './reader.mjs';
import { handleUiFontRequest } from './ui-fonts.mjs';
import {
  billingLandingPage,
  billingPayload,
  createCheckoutSession,
  createPortalSession,
  extractId,
  extractSubscriptionDetails,
  isActiveSubscriptionStatus,
  planForSubscriptionStatus,
  verifyStripeSignature,
} from './stripe.mjs';

const CHUNK_SIZE = 8 * 1024 * 1024; // 8 MiB (satisfies R2 5 MiB minimum part size)
const DIRECT_LIMIT_MAX = 25_000_000;
const HOUR = 3600_000;
const DAY = 24 * HOUR;
const HANDOFF_TO_WEB_TTL_MS = 5 * 60 * 1000;
const HANDOFF_TO_OBSIDIAN_TTL_MS = 10 * 60 * 1000;
const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const PROMO_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const SLUG_RE = /^[a-z][a-z0-9-]{1,30}[a-z0-9]$/;
const RESERVED_SLUG_RE = /^(?:p-|ls-|www$|api$|admin$|catalogue$|preview$|sites$|mail$|assets$|static$)/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
const HEX_64_RE = /^[a-f0-9]{64}$/;
const MAX_BANNER_BYTES = 2 * 1024 * 1024;
const ALLOWED_BANNER_MIMES = new Set(['image/png', 'image/jpeg', 'image/webp', 'image/gif']);

const PLAN_LIMITS = {
  free: {
    uploadLimit: 10_000_000,
    outputLimit: 20 * 1024 * 1024,
    maxFiles: 750,
    hourlyBuilds: 12,
    canCustomSlug: false,
  },
  paid: {
    uploadLimit: 1_073_741_824,
    outputLimit: 1_073_741_824,
    maxFiles: 10_000,
    hourlyBuilds: 30,
    canCustomSlug: true,
  },
};

const json = (value, status = 200, extraHeaders = null) => {
  const headers = new Headers({ 'Cache-Control': 'no-store' });
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      if (v) headers.append(k, v);
    }
  }
  return Response.json(value, { status, headers });
};

function safeJsonArray(raw) {
  if (typeof raw !== 'string' || !raw) return [];
  try {
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter(item => typeof item === 'string') : [];
  } catch {
    return [];
  }
}

function safeVaultManifest(raw) {
  const empty = { notes: [], views: [], folders: [], images: [], updated: 0 };
  if (typeof raw !== 'string' || !raw) return empty;
  try {
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) return empty;
    return {
      notes: Array.isArray(parsed.notes) ? parsed.notes.filter(v => typeof v === 'string') : [],
      views: Array.isArray(parsed.views) ? parsed.views.filter(v => typeof v === 'string') : [],
      folders: Array.isArray(parsed.folders) ? parsed.folders.filter(v => typeof v === 'string') : [],
      images: Array.isArray(parsed.images) ? parsed.images.filter(v => typeof v === 'string') : [],
      updated: Number.isSafeInteger(parsed.updated) && parsed.updated > 0 ? parsed.updated : 0,
    };
  } catch {
    return empty;
  }
}

function normalizedInclude(site) {
  const exclude = safeJsonArray(site?.exclude);
  const raw = safeJsonArray(site?.include_paths);
  if (!raw.length && !exclude.includes('*')) return ['*'];
  return raw;
}

function base64Url(bytes) {
  let binary = '';
  for (let i = 0; i < bytes.length; i += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(i, i + 0x8000));
  }
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

function encodeOverrideHeader(override) {
  return base64Url(new TextEncoder().encode(JSON.stringify(override)));
}

function sniffRasterImage(bytes) {
  if (!(bytes instanceof Uint8Array) || bytes.byteLength < 12) return null;
  if (bytes[0] === 0x89 && bytes[1] === 0x50 && bytes[2] === 0x4e && bytes[3] === 0x47 &&
      bytes[4] === 0x0d && bytes[5] === 0x0a && bytes[6] === 0x1a && bytes[7] === 0x0a) {
    return 'image/png';
  }
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) {
    return 'image/jpeg';
  }
  if (bytes[0] === 0x47 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x38 &&
      (bytes[4] === 0x37 || bytes[4] === 0x39) && bytes[5] === 0x61) {
    return 'image/gif';
  }
  if (bytes[0] === 0x52 && bytes[1] === 0x49 && bytes[2] === 0x46 && bytes[3] === 0x46 &&
      bytes[8] === 0x57 && bytes[9] === 0x45 && bytes[10] === 0x42 && bytes[11] === 0x50) {
    return 'image/webp';
  }
  return null;
}

function siteBannerUrl(slug, bannerKey) {
  if (typeof bannerKey !== 'string' || !bannerKey || typeof slug !== 'string' || !SLUG_RE.test(slug)) return '';
  const ver = bannerKey.replace(/[^A-Za-z0-9_-]/g, '').slice(-12);
  return `/api/catalogue/banner/${encodeURIComponent(slug)}${ver ? `?v=${ver}` : ''}`;
}

function normalizeRelativePath(raw, { allowTrailingSlash = false, maxLength = 256 } = {}) {
  if (typeof raw !== 'string') return null;
  let value = raw.trim().replace(/\\/g, '/');
  if (value.startsWith('./')) value = value.slice(2);
  value = value.replace(/^\/+/, '');
  if (!value) return '';
  if (value.length > maxLength || /[\x00-\x1f\x7f?#<>:"|*]/.test(value)) return null;
  const hasTrailingSlash = value.endsWith('/');
  if (hasTrailingSlash && !allowTrailingSlash) return null;
  const trimmed = hasTrailingSlash ? value.replace(/\/+$/, '') : value;
  if (!trimmed) return null;
  const parts = trimmed.split('/');
  if (parts.length > 31 || parts.some(seg => !seg || seg === '.' || seg === '..' || seg.startsWith('.'))) {
    return null;
  }
  return hasTrailingSlash ? `${trimmed}/` : trimmed;
}

function normalizeVaultManifestInput(raw) {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Problem(400, 'Invalid vault manifest.');
  }
  const sanitizeList = (arr, limit) => {
    if (arr === undefined) return [];
    if (!Array.isArray(arr)) throw new Problem(400, 'Invalid vault manifest list.');
    const out = [];
    const seen = new Set();
    for (const item of arr) {
      if (out.length >= limit) break;
      const clean = normalizeRelativePath(item, { allowTrailingSlash: false, maxLength: 256 });
      if (clean && !seen.has(clean)) {
        seen.add(clean);
        out.push(clean);
      }
    }
    return out.sort();
  };
  return {
    notes: sanitizeList(raw.notes, 2000),
    views: sanitizeList(raw.views, 500),
    folders: sanitizeList(raw.folders, 500),
    images: sanitizeList(raw.images, 500),
    updated: Date.now(),
  };
}

function mergePublishedTheme(site, zipTheme) {
  const existing = normalizeStoredTheme(site.theme);
  if (
    zipTheme.backgroundImage &&
    /^langscape-theme\/bg\./i.test(zipTheme.backgroundImage) &&
    existing.backgroundImage &&
    !/^langscape-theme\/bg\./i.test(existing.backgroundImage)
  ) {
    return { ...zipTheme, backgroundImage: existing.backgroundImage };
  }
  return zipTheme;
}

function planFor(account) {
  return effectivePlanFor(account);
}

function limitsFor(plan) {
  return PLAN_LIMITS[plan === 'paid' ? 'paid' : 'free'];
}

function parseOrigin(value) {
  if (!value) return null;
  try { return new URL(value).origin; } catch { return null; }
}

function isServiceOrigin(origin, env) {
  const primary = parseOrigin(env?.CATALOGUE_ORIGIN);
  const legacy = parseOrigin(env?.LEGACY_CATALOGUE_ORIGIN);
  return origin === primary || (Boolean(legacy) && origin === legacy);
}

function randomHex(byteLength) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function randomSlug() {
  // Rejection-sample bytes < 252 (36 * 7) so each [a-z0-9] character is uniform.
  let out = 'ls-';
  while (out.length < 11) {
    const buf = crypto.getRandomValues(new Uint8Array(16));
    for (const byte of buf) {
      if (byte < 252) {
        out += SLUG_ALPHABET[byte % 36];
        if (out.length === 11) break;
      }
    }
  }
  return out;
}

async function parseJsonBody(request, maxBytes = 65_536) {
  const len = Number(request.headers.get('content-length'));
  if (Number.isSafeInteger(len) && len > maxBytes) {
    throw new Problem(413, 'Request body is too large.');
  }
  let text;
  try {
    text = await request.text();
  } catch {
    throw new Problem(400, 'Invalid JSON body.');
  }
  if (text.length > maxBytes) throw new Problem(413, 'Request body is too large.');
  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Problem(400, 'Invalid JSON body.');
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    throw new Problem(400, 'Expected a JSON object.');
  }
  return parsed;
}

async function resolveAccountAuth(request, env, { requireCsrf = true } = {}) {
  if (extractSessionToken(request)) {
    const account = await authenticateAccount(request, env);
    return { account, viaWeb: false };
  }
  const webSession = await authenticateWebSession(request, env);
  if (webSession?.kind === 'account') {
    if (requireCsrf && request.method !== 'GET' && request.method !== 'HEAD') {
      assertWebCsrf(request, env);
    }
    return { account: webSession.account, viaWeb: true, webSession };
  }
  throw new Problem(401, 'Sign in to your Langscape account to continue.');
}

async function owner(request, env) {
  if (extractSessionToken(request)) {
    const account = await authenticateAccount(request, env);
    const slug = (request.headers.get('X-Langscape-Site') ?? '').trim();
    if (!slug || !SLUG_RE.test(slug)) throw new Problem(400, 'Select a site in your account.');
    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
      .bind(slug, account.id).first();
    if (!site) throw new Problem(404, 'Site not found in this account.');
    if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
    return { site, account, viaWeb: false };
  }
  const webSession = await authenticateWebSession(request, env);
  if (!webSession || webSession.kind !== 'account') {
    throw new Problem(401, 'Sign in to your Langscape account to continue.');
  }
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    assertWebCsrf(request, env);
  }
  const slug = (request.headers.get('X-Langscape-Site') ?? '').trim() || webSession.siteSlug;
  if (!slug || !SLUG_RE.test(slug)) throw new Problem(400, 'Select a site in your account.');
  const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(slug, webSession.account.id).first();
  if (!site) throw new Problem(404, 'Site not found in this account.');
  if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
  return { site, account: webSession.account, viaWeb: true };
}

function metadata(request) {
  const raw = request.headers.get('X-Langscape-Metadata');
  const invalid = () => { throw new Problem(400, 'Check site title, description and tags.'); };
  if (!raw || raw.length > 8192) invalid();
  let input;
  try { input = JSON.parse(decodeURIComponent(raw)); } catch { invalid(); }
  const text = (value, length) => {
    if (typeof value !== 'string' || value.length > length || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) invalid();
    return value.trim();
  };
  const list = (values, max, length) => {
    if (!Array.isArray(values) || values.length > max) invalid();
    const items = values.map(item => text(item, length));
    if (items.includes('')) invalid();
    return [...new Set(items)];
  };
  if (typeof input?.listed !== 'boolean') invalid();
  const title = text(input.title, 80);
  if (!title) invalid();
  return {
    title,
    description: text(input.description, 400),
    tags: list(input.tags, 8, 30),
    listed: input.listed,
  };
}

function describe(site, env) {
  const url = siteURL(env, site.slug);
  return {
    slug: site.slug,
    url,
    title: site.title,
    description: site.description,
    tags: safeJsonArray(site.tags),
    updated: Number(site.updated || 0),
    bannerUrl: siteBannerUrl(site.slug, site.banner_key),
    starCount: Number(site.star_count || 0),
  };
}

async function sitePayload(site, env, account) {
  const plan = planFor(account);
  const limits = limitsFor(plan);
  const theme = filterThemeForPlan(site.theme, plan);
  const accountInfo = await accountPayload(env, account);
  const providers = configuredAuthProviders(env);
  return {
    ...describe(site, env),
    published: !!site.live,
    listed: !!site.listed,
    homepage: typeof site.homepage === 'string' ? site.homepage : '',
    showProperties: site.show_properties !== 0,
    include: normalizedInclude(site),
    exclude: safeJsonArray(site.exclude),
    hasSource: Boolean(site.source_key),
    vaultManifest: safeVaultManifest(site.vault_manifest),
    settingsUpdated: Number(site.settings_updated || 0),
    limit: limits.uploadLimit,
    maxFiles: limits.maxFiles,
    chunkSize: CHUNK_SIZE,
    plan,
    canCustomSlug: limits.canCustomSlug,
    theme,
    presets: THEME_PRESET_SUMMARIES,
    billing: billingPayload(account, env),
    authProviders: { google: providers.google, discord: providers.discord },
    account: accountInfo,
  };
}

async function directory(request, url, env) {
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
  const sort = url.searchParams.get('sort') === 'newest' ? 'newest' : 'top';
  const page = Math.min(10000, Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1));
  const pageSize = 24;
  const now = Date.now();
  const offset = (page - 1) * pageSize;
  const { results } = sort === 'newest'
    ? await env.DB.prepare(
        `SELECT s.slug, s.account_id, s.title, s.description, s.tags, s.updated, s.banner_key, s.star_count
         FROM sites s
         WHERE s.live IS NOT NULL AND s.listed = 1 AND s.suspended = 0 AND s.delisted = 0
           AND instr(lower(s.title || ' ' || s.slug || ' ' || s.description || ' ' || s.tags), lower(?)) > 0
         ORDER BY s.updated DESC, s.slug ASC
         LIMIT ? OFFSET ?`
      ).bind(query, pageSize + 1, offset).all()
    : await env.DB.prepare(
        `SELECT s.slug, s.account_id, s.title, s.description, s.tags, s.updated, s.banner_key, s.star_count
         FROM sites s
         LEFT JOIN accounts a ON a.id = s.account_id
         WHERE s.live IS NOT NULL AND s.listed = 1 AND s.suspended = 0 AND s.delisted = 0
           AND instr(lower(s.title || ' ' || s.slug || ' ' || s.description || ' ' || s.tags), lower(?)) > 0
         ORDER BY (CASE WHEN s.plan = 'paid' OR a.plan = 'paid' OR COALESCE(a.pro_granted_until, 0) > ? THEN 1 ELSE 0 END) DESC,
                  s.star_count DESC,
                  s.updated DESC,
                  s.slug ASC
         LIMIT ? OFFSET ?`
      ).bind(query, now, pageSize + 1, offset).all();

  const webSession = await authenticateWebSession(request, env).catch(() => null);
  const viewerAccount = webSession?.kind === 'account' ? webSession.account : null;
  const pageRows = results.slice(0, pageSize);
  const starredSlugs = new Set();
  if (viewerAccount && pageRows.length) {
    const slugs = pageRows.map(row => row.slug);
    const placeholders = slugs.map(() => '?').join(',');
    const { results: starRows } = await env.DB.prepare(
      `SELECT site_slug FROM site_stars WHERE account_id = ? AND site_slug IN (${placeholders})`
    ).bind(viewerAccount.id, ...slugs).all();
    for (const row of starRows) starredSlugs.add(row.site_slug);
  }
  const viewer = viewerAccount
    ? { id: viewerAccount.id, displayName: viewerAccount.display_name || viewerAccount.email || 'Langscape user' }
    : null;
  const nonce = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const providers = configuredAuthProviders(env);
  const cards = pageRows.map(row => ({
    ...describe(row, env),
    starred: starredSlugs.has(row.slug),
    isOwn: Boolean(viewerAccount && row.account_id && row.account_id === viewerAccount.id),
  }));
  const html = catalogue(cards, {
    query,
    page,
    more: results.length > pageSize,
    sort,
    contact: env.ABUSE_EMAIL,
    viewer,
    providers,
    nonce,
  });
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; img-src 'self'; script-src 'nonce-${nonce}'; connect-src 'self'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}

function buildEndpoint(url, title, plan) {
  const base = new URL(url);
  const endpoint = new URL('http://runner/build');
  endpoint.searchParams.set('baseUrl', base.host + base.pathname.replace(/\/$/, ''));
  if (title) endpoint.searchParams.set('title', title);
  endpoint.searchParams.set('plan', plan);
  return endpoint;
}

async function invokeBuilder(build, endpoint, body, contentLength, extraHeaders = null) {
  const headers = { 'Content-Type': 'application/zip' };
  if (contentLength !== undefined) headers['Content-Length'] = String(contentLength);
  if (extraHeaders) {
    for (const [k, v] of Object.entries(extraHeaders)) {
      if (v !== undefined && v !== null) headers[k] = String(v);
    }
  }
  const init = { method: 'POST', body, headers };
  if (body && typeof body.getReader === 'function') init.duplex = 'half';
  let result;
  try {
    result = await build(new Request(endpoint, init));
  } catch {
    throw new Problem(503, 'The builder is unavailable. Please try again later.');
  }
  if (!result.ok) {
    const reason = await result.json().catch(() => ({}));
    throw new Problem(result.status >= 500 ? 503 : 422, String(reason?.error || 'Could not build this site.').slice(0, 300));
  }
  return result;
}

async function render(build, url, bytes, title, plan, limits) {
  const endpoint = buildEndpoint(url, title, plan);
  const result = await invokeBuilder(build, endpoint, bytes, bytes.byteLength);
  const output = await readLimited(result, limits.outputLimit);
  const files = indexZip(output, limits.maxFiles);
  if (!files['index.html']) throw new Problem(502, 'The generated site has no homepage.');
  return { output, files };
}

function parseThemeBytes(bytes) {
  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
  } catch {
    throw new Problem(400, 'Invalid theme configuration.');
  }
  return normalizeStoredTheme(parsed);
}

function extractThemeFromZip(bytes, sourceIndex) {
  const entry = sourceIndex['langscape-theme.json'];
  if (!entry) return normalizeStoredTheme(null);
  const [offset, size] = entry;
  if (size > 32_768) throw new Problem(400, 'Theme configuration is too large.');
  return parseThemeBytes(bytes.subarray(offset, offset + size));
}

async function claimBuildSlot(env, site, limits) {
  const hour = Math.floor(Date.now() / HOUR);
  const claim = await env.DB.prepare(
    `UPDATE sites SET quota_hour=?,builds=CASE WHEN quota_hour=? THEN builds+1 ELSE 1 END
     WHERE slug=? AND revision=? AND (quota_hour<>? OR builds<?)`
  ).bind(hour, hour, site.slug, site.revision, hour, limits.hourlyBuilds).run();
  if (!claim.meta.changes) {
    throw new Problem(429, `Build limit reached (${limits.hourlyBuilds} per hour) or site changed. Reconnect and retry later.`);
  }
}

async function commitSnapshotPointer(env, site, meta, id, themeJson, preview, now, sourceInfo = null) {
  const change = preview
    ? env.DB.prepare('UPDATE sites SET preview=?,preview_until=?,revision=revision+1 WHERE slug=? AND revision=?')
      .bind(id, now + HOUR / 2, site.slug, site.revision)
    : env.DB.prepare(`UPDATE sites SET live=?,preview=NULL,title=?,description=?,tags=?,folders='[]',folder_links='{}',
        listed=?,theme=?,updated=?,source_key=?,source_bg_path=?,revision=revision+1 WHERE slug=? AND revision=?`)
      .bind(
        id,
        meta.title,
        meta.description,
        JSON.stringify(meta.tags),
        Number(meta.listed),
        themeJson,
        now,
        sourceInfo?.sourceKey ?? (site.source_key || ''),
        sourceInfo?.sourceBgPath ?? (site.source_bg_path || ''),
        site.slug,
        site.revision,
      );
  if (!(await change.run()).meta.changes) {
    throw new Problem(409, 'Site changed during build. Reconnect before retrying.');
  }
}

async function createAccountSite(env, account) {
  const plan = planFor(account);
  const siteLimit = siteLimitForPlan(plan);
  const currentCount = await countAccountSites(env, account.id);
  if (currentCount >= siteLimit) {
    throw new Problem(
      403,
      plan === 'paid'
        ? `You have reached the ${siteLimit}-vault limit for Pro.`
        : `Free accounts include ${siteLimit} vault. Upgrade to Pro for up to 10 vaults.`,
    );
  }
  // Populate the legacy NOT NULL UNIQUE token_hash column with an internal random digest (never exposed).
  const internalHash = await sha256Hex(randomHex(32));
  let slug = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = randomSlug();
    try {
      await env.DB.prepare('INSERT INTO sites(slug,token_hash,plan,account_id) VALUES (?,?,?,?)')
        .bind(candidate, internalHash, plan, account.id).run();
      slug = candidate;
      break;
    } catch (error) {
      if (!/unique/i.test(error?.message ?? '') || attempt === 5) throw error;
    }
  }
  const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(slug).first();
  const sites = await listAccountSites(env, account.id);
  return json({
    site: await sitePayload(site, env, account),
    account: await accountPayload(env, account, { sites }),
    sites,
  }, 201);
}

async function deleteAccountSite(env, account, slug) {
  if (!SLUG_RE.test(slug)) throw new Problem(404, 'Site not found in this account.');
  const site = await env.DB.prepare('SELECT slug, source_key, banner_key FROM sites WHERE slug=? AND account_id=?')
    .bind(slug, account.id).first();
  if (!site) throw new Problem(404, 'Site not found in this account.');
  await env.DB.prepare('DELETE FROM uploads WHERE slug=?').bind(slug).run();
  await env.DB.prepare('DELETE FROM site_stars WHERE site_slug=?').bind(slug).run();
  await env.DB.prepare('DELETE FROM sites WHERE slug=? AND account_id=?').bind(slug, account.id).run();
  if (site.source_key) await env.FILES.delete(site.source_key).catch(() => {});
  if (site.banner_key) await env.FILES.delete(site.banner_key).catch(() => {});
  const sites = await listAccountSites(env, account.id);
  return json({
    ok: true,
    account: await accountPayload(env, account, { sites }),
    sites,
  });
}

async function renameSiteRecord(env, site, account, newSlug) {
  if (planFor(account) !== 'paid') {
    throw new Problem(403, 'Custom site addresses require the Paid plan.');
  }
  if (typeof newSlug !== 'string') throw new Problem(400, 'Enter a valid site address.');
  if (newSlug === site.slug) return site;
  if (!SLUG_RE.test(newSlug) || RESERVED_SLUG_RE.test(newSlug)) {
    throw new Problem(400, 'Use 3–32 lowercase letters, numbers, or internal hyphens (starting with a letter), and avoid reserved names.');
  }
  try {
    const result = await env.DB.prepare('UPDATE sites SET slug=?,revision=revision+1 WHERE slug=? AND account_id=?')
      .bind(newSlug, site.slug, account.id).run();
    if (!result.meta.changes) throw new Problem(409, 'Please reconnect.');
  } catch (error) {
    if (error instanceof Problem) throw error;
    if (/unique/i.test(error?.message ?? '')) {
      throw new Problem(409, 'That address is already taken. Try another.');
    }
    throw error;
  }
  await env.DB.prepare('UPDATE uploads SET slug=? WHERE slug=?').bind(newSlug, site.slug).run();
  await env.DB.prepare('UPDATE web_sessions SET site_slug=? WHERE site_slug=?').bind(newSlug, site.slug).run();
  await env.DB.prepare('UPDATE site_stars SET site_slug=? WHERE site_slug=?').bind(newSlug, site.slug).run();
  return await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(newSlug, account.id).first();
}

function validateSettingsText(value, maxLength, label) {
  if (typeof value !== 'string' || value.length > maxLength || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) {
    throw new Problem(400, `Invalid ${label}.`);
  }
  return value.trim();
}

function validateSettingsList(values, maxItems, maxLength, label) {
  if (!Array.isArray(values) || values.length > maxItems) {
    throw new Problem(400, `Invalid ${label}.`);
  }
  const out = [];
  const seen = new Set();
  for (const item of values) {
    const clean = validateSettingsText(item, maxLength, label);
    if (!clean) throw new Problem(400, `Invalid ${label}.`);
    if (!seen.has(clean)) {
      seen.add(clean);
      out.push(clean);
    }
  }
  return out;
}

async function patchSite(request, env, site, account) {
  const body = await parseJsonBody(request, 65_536);
  let current = site;
  const hasSettingsFields = ['title', 'description', 'tags', 'listed', 'folders', 'homepage', 'showProperties', 'include', 'exclude', 'theme']
    .some(key => Object.hasOwn(body, key));

  if (Object.hasOwn(body, 'slug')) {
    current = await renameSiteRecord(env, current, account, body.slug);
    if (!hasSettingsFields) return json(await sitePayload(current, env, account));
  } else if (!hasSettingsFields) {
    throw new Problem(400, 'Enter a valid site address or settings update.');
  }

  const plan = planFor(account);
  const title = Object.hasOwn(body, 'title')
    ? validateSettingsText(body.title, 80, 'site title')
    : current.title;
  if (Object.hasOwn(body, 'title') && !title) {
    throw new Problem(400, 'Site title cannot be empty.');
  }
  const description = Object.hasOwn(body, 'description')
    ? validateSettingsText(body.description, 400, 'description')
    : current.description;
  const tags = Object.hasOwn(body, 'tags')
    ? validateSettingsList(body.tags, 8, 30, 'tags')
    : safeJsonArray(current.tags);
  let listed = Boolean(current.listed);
  if (Object.hasOwn(body, 'listed')) {
    if (typeof body.listed !== 'boolean') throw new Problem(400, 'Invalid catalogue listing option.');
    if (current.delisted && body.listed) {
      throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to continue.');
    }
    listed = body.listed;
  }
  let homepage = typeof current.homepage === 'string' ? current.homepage : '';
  if (Object.hasOwn(body, 'homepage')) {
    const cleanHome = normalizeRelativePath(body.homepage, { allowTrailingSlash: false, maxLength: 512 });
    if (cleanHome === null || (cleanHome && !cleanHome.toLowerCase().endsWith('.md'))) {
      throw new Problem(400, 'Invalid homepage note path.');
    }
    homepage = cleanHome;
  }

  let showProperties = current.show_properties !== 0;
  if (Object.hasOwn(body, 'showProperties')) {
    if (typeof body.showProperties !== 'boolean') throw new Problem(400, 'Invalid properties option.');
    showProperties = body.showProperties;
  }

  let exclude = safeJsonArray(current.exclude);
  if (Object.hasOwn(body, 'exclude')) {
    const cleanExclude = normalizeVisibilityList(body.exclude, { maxItems: 200 });
    if (cleanExclude === null) {
      throw new Problem(400, 'Invalid exclusions list.');
    }
    exclude = cleanExclude;
  }

  let include = normalizedInclude(current);
  if (Object.hasOwn(body, 'include')) {
    const cleanInclude = normalizeVisibilityList(body.include, { maxItems: 200 });
    if (cleanInclude === null) {
      throw new Problem(400, 'Invalid visible folders/files list.');
    }
    include = cleanInclude;
  }
  if (include.length > 0 && exclude.includes('*')) {
    exclude = exclude.filter(rule => rule !== '*');
  } else if (include.length === 0 && !exclude.includes('*')) {
    exclude = ['*', ...exclude].sort();
  }

  let themeJson = current.theme || '{}';
  if (Object.hasOwn(body, 'theme')) {
    if (plan !== 'paid' && hasPaidOnlyThemeOptions(body.theme)) {
      throw new Problem(403, 'Theme presets, background images, custom CSS, and watermark removal require the Pro plan.');
    }
    themeJson = JSON.stringify(filterThemeForPlan(body.theme, plan));
  }

  const now = Date.now();
  await env.DB.prepare(
    `UPDATE sites
     SET title=?, description=?, tags=?, folders='[]', folder_links='{}', listed=?, homepage=?, show_properties=?,
         include_paths=?, exclude=?, theme=?, settings_updated=?, revision=revision+1
     WHERE slug=? AND account_id=?`
  ).bind(
    title,
    description,
    JSON.stringify(tags),
    Number(listed),
    homepage,
    showProperties ? 1 : 0,
    JSON.stringify(include),
    JSON.stringify(exclude),
    themeJson,
    now,
    current.slug,
    account.id,
  ).run();

  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(current.slug, account.id).first();
  return json(await sitePayload(updated, env, account));
}

async function updateSiteManifest(request, env, site, account) {
  const body = await parseJsonBody(request, 524_288);
  const manifest = normalizeVaultManifestInput(body);
  await env.DB.prepare('UPDATE sites SET vault_manifest=? WHERE slug=? AND account_id=?')
    .bind(JSON.stringify(manifest), site.slug, account.id).run();
  return json({ ok: true, updated: manifest.updated });
}

async function copyVaultManifest(request, env, site, account) {
  const body = await parseJsonBody(request, 4096);
  const fromSlug = typeof body.fromSlug === 'string' ? body.fromSlug.trim() : '';
  if (!SLUG_RE.test(fromSlug)) throw new Problem(400, 'Choose a valid source site.');
  const source = await env.DB.prepare('SELECT vault_manifest FROM sites WHERE slug=? AND account_id=?')
    .bind(fromSlug, account.id).first();
  if (!source) throw new Problem(404, 'Source site not found in this account.');
  const manifest = safeVaultManifest(source.vault_manifest);
  if (!manifest.notes.length && !manifest.folders.length && !manifest.views.length) {
    throw new Problem(400, 'Selected site does not have a synced vault file list yet.');
  }
  manifest.updated = Date.now();
  await env.DB.prepare('UPDATE sites SET vault_manifest=? WHERE slug=? AND account_id=?')
    .bind(JSON.stringify(manifest), site.slug, account.id).run();
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(site.slug, account.id).first();
  return json(await sitePayload(updated, env, account));
}

async function uploadSiteBanner(request, env, site, account) {
  const bytes = await readLimited(request, MAX_BANNER_BYTES);
  if (!bytes.byteLength) throw new Problem(400, 'Choose an image file to upload.');
  const mime = sniffRasterImage(bytes);
  if (!mime) {
    throw new Problem(400, 'Upload a PNG, JPEG, WebP, or GIF image (up to 2 MB).');
  }
  const newKey = `catalogue-banners/${crypto.randomUUID()}`;
  await env.FILES.put(newKey, bytes);
  const previousKey = site.banner_key || '';
  try {
    const res = await env.DB.prepare(
      'UPDATE sites SET banner_key=?, banner_mime=?, revision=revision+1 WHERE slug=? AND account_id=?'
    ).bind(newKey, mime, site.slug, account.id).run();
    if (!res.meta.changes) throw new Problem(409, 'Please reconnect.');
  } catch (error) {
    await env.FILES.delete(newKey).catch(() => {});
    throw error;
  }
  if (previousKey && previousKey !== newKey) {
    await env.FILES.delete(previousKey).catch(() => {});
  }
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(site.slug, account.id).first();
  return json({
    bannerUrl: siteBannerUrl(updated.slug, updated.banner_key),
    site: await sitePayload(updated, env, account),
  });
}

async function deleteSiteBanner(env, site, account) {
  const previousKey = site.banner_key || '';
  await env.DB.prepare(
    "UPDATE sites SET banner_key='', banner_mime='', revision=revision+1 WHERE slug=? AND account_id=?"
  ).bind(site.slug, account.id).run();
  if (previousKey) {
    await env.FILES.delete(previousKey).catch(() => {});
  }
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(site.slug, account.id).first();
  return json({ ok: true, site: await sitePayload(updated, env, account) });
}

async function serveCatalogueBanner(request, env, slug) {
  if (!SLUG_RE.test(slug)) return new Response('Not found', { status: 404 });
  const row = await env.DB.prepare(
    'SELECT slug, account_id, live, listed, suspended, delisted, banner_key, banner_mime FROM sites WHERE slug=?'
  ).bind(slug).first();
  if (!row || !row.banner_key || !ALLOWED_BANNER_MIMES.has(row.banner_mime)) {
    return new Response('Not found', { status: 404 });
  }
  const isPublic = Boolean(row.live && row.listed && !row.suspended && !row.delisted);
  if (!isPublic) {
    let viewerAccountId = '';
    if (extractSessionToken(request)) {
      const acct = await authenticateAccount(request, env).catch(() => null);
      viewerAccountId = acct?.id || '';
    } else {
      const sess = await authenticateWebSession(request, env).catch(() => null);
      viewerAccountId = sess?.account?.id || '';
    }
    if (!viewerAccountId || viewerAccountId !== row.account_id) {
      return new Response('Not found', { status: 404 });
    }
  }
  const headers = {
    'Content-Type': row.banner_mime,
    'Cache-Control': isPublic ? 'public, max-age=3600' : 'private, no-store',
    'Content-Security-Policy': "default-src 'none'; sandbox",
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  };
  if (request.method === 'HEAD') {
    const head = await env.FILES.head(row.banner_key);
    if (!head) return new Response('Not found', { status: 404 });
    headers['Content-Length'] = String(head.size);
    return new Response(null, { status: 200, headers });
  }
  const obj = await env.FILES.get(row.banner_key);
  if (!obj || !obj.body) return new Response('Not found', { status: 404 });
  headers['Content-Length'] = String(obj.size);
  return new Response(obj.body, { status: 200, headers });
}

async function handleCatalogueStar(request, env, slug, add) {
  if (!SLUG_RE.test(slug)) throw new Problem(404, 'Listing not found.');
  const { account } = await resolveAccountAuth(request, env);
  const site = await env.DB.prepare(
    'SELECT slug, account_id, live, listed, suspended, delisted, star_count FROM sites WHERE slug=?'
  ).bind(slug).first();
  if (!site) throw new Problem(404, 'Listing not found.');
  if (add) {
    if (!site.live || !site.listed || site.suspended || site.delisted) {
      throw new Problem(404, 'Listing not found.');
    }
    if (site.account_id && site.account_id === account.id) {
      throw new Problem(403, 'You cannot star your own listing.');
    }
    await env.DB.prepare(
      'INSERT OR IGNORE INTO site_stars(account_id, site_slug, created) VALUES (?,?,?)'
    ).bind(account.id, slug, Date.now()).run();
  } else {
    await env.DB.prepare('DELETE FROM site_stars WHERE account_id=? AND site_slug=?')
      .bind(account.id, slug).run();
  }
  await env.DB.prepare(
    'UPDATE sites SET star_count = (SELECT COUNT(*) FROM site_stars WHERE site_slug = ?) WHERE slug = ?'
  ).bind(slug, slug).run();
  const updated = await env.DB.prepare('SELECT star_count FROM sites WHERE slug=?').bind(slug).first();
  return json({
    slug,
    starred: Boolean(add),
    starCount: Number(updated?.star_count || 0),
  });
}

async function redeemPromoCode(request, env, account) {
  const body = await parseJsonBody(request, 4096);
  const rawCode = typeof body.code === 'string' ? body.code : '';
  const canonical = rawCode.trim().toUpperCase().replace(/[\s-]+/g, '');
  if (canonical.length < 6 || canonical.length > 64 || !/^[A-Z0-9]+$/.test(canonical)) {
    throw new Problem(400, 'Enter a valid promo code.');
  }
  const codeHash = await sha256Hex(canonical);
  const now = Date.now();
  const row = await env.DB.prepare('SELECT * FROM promo_codes WHERE code_hash=?').bind(codeHash).first();
  if (!row) throw new Problem(404, 'Invalid promo code.');
  if (row.redeemed_by) throw new Problem(409, 'This promo code has already been redeemed.');
  if (Number(row.expires_at) > 0 && Number(row.expires_at) <= now) {
    throw new Problem(410, 'This promo code has expired.');
  }
  const claim = await env.DB.prepare(
    `UPDATE promo_codes
     SET redeemed_by=?, redeemed_at=?
     WHERE code_hash=? AND redeemed_by IS NULL AND (expires_at=0 OR expires_at>?)`
  ).bind(account.id, now, codeHash, now).run();
  if (!claim.meta.changes) {
    throw new Problem(409, 'This promo code has already been redeemed.');
  }
  const durationDays = Number(row.duration_days);
  const baseUntil = Math.max(now, Number(account.pro_granted_until || 0));
  const grantedUntil = baseUntil + durationDays * DAY;
  await env.DB.prepare('UPDATE accounts SET pro_granted_until=?, updated=? WHERE id=?')
    .bind(grantedUntil, now, account.id).run();
  await env.DB.prepare("UPDATE sites SET plan='paid', revision=revision+1 WHERE account_id=?")
    .bind(account.id).run();
  const updatedAccount = await env.DB.prepare('SELECT * FROM accounts WHERE id=?').bind(account.id).first();
  const sites = await listAccountSites(env, account.id);
  return json({
    ok: true,
    durationDays,
    proGrantedUntil: grantedUntil,
    account: await accountPayload(env, updatedAccount, { sites }),
    sites,
  });
}

async function rebuildSite(request, env, build, site, account) {
  if (!site.source_key) {
    throw new Problem(409, 'Publish once from Obsidian first so Langscape has your vault notes to rebuild from.');
  }
  const head = await env.FILES.head(site.source_key);
  if (!head) {
    throw new Problem(409, 'Publish once from Obsidian first so Langscape has your vault notes to rebuild from.');
  }
  const plan = planFor(account);
  const limits = limitsFor(plan);
  if (head.size > limits.uploadLimit) {
    throw new Problem(413, `Expected a ZIP of at most ${limits.uploadLimit} bytes.`);
  }
  await claimBuildSlot(env, site, limits);

  const theme = filterThemeForPlan(site.theme, plan);
  const keepBackground = Boolean(
    plan === 'paid' &&
    theme.backgroundImage &&
    site.source_bg_path &&
    theme.backgroundImage === site.source_bg_path,
  );
  const override = {
    include: normalizedInclude(site),
    exclude: safeJsonArray(site.exclude),
    homepage: typeof site.homepage === 'string' ? site.homepage : '',
    showProperties: site.show_properties !== 0,
    theme,
    keepBackground,
  };

  const obj = await env.FILES.get(site.source_key);
  if (!obj || !obj.body) {
    throw new Problem(409, 'Publish once from Obsidian first so Langscape has your vault notes to rebuild from.');
  }

  const snapshotId = crypto.randomUUID();
  const url = siteURL(env, site.slug, false);
  const endpoint = buildEndpoint(url, site.title || site.slug, plan);
  const result = await invokeBuilder(build, endpoint, obj.body, head.size, {
    'X-Langscape-Override': encodeOverrideHeader(override),
  });

  const now = Date.now();
  await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?)')
    .bind(snapshotId, now, '{}').run();

  let outSize;
  const rawLen = result.headers.get('content-length');
  const contentLength = rawLen !== null && rawLen !== '' ? Number(rawLen) : NaN;
  if (typeof FixedLengthStream === 'function' && Number.isSafeInteger(contentLength) && contentLength >= 0) {
    if (contentLength > limits.outputLimit) {
      await result.body?.cancel();
      throw new Problem(413, `Built site exceeds ${limits.outputLimit} bytes.`);
    }
    const fls = new FixedLengthStream(contentLength);
    await Promise.all([
      result.body.pipeTo(fls.writable),
      env.FILES.put(snapshotId, fls.readable),
    ]);
    outSize = contentLength;
  } else {
    const output = await readLimited(result, limits.outputLimit);
    outSize = output.byteLength;
    await env.FILES.put(snapshotId, output);
  }

  const files = await indexZipFromR2(env.FILES, snapshotId, outSize, limits.maxFiles);
  if (!files['index.html']) throw new Problem(502, 'The generated site has no homepage.');
  await env.DB.prepare('UPDATE snapshots SET files=? WHERE id=?')
    .bind(JSON.stringify(files), snapshotId).run();

  const change = await env.DB.prepare(
    'UPDATE sites SET live=?, preview=NULL, theme=?, updated=?, revision=revision+1 WHERE slug=? AND revision=?'
  ).bind(snapshotId, JSON.stringify(theme), now, site.slug, site.revision).run();
  if (!change.meta.changes) {
    throw new Problem(409, 'Site changed during build. Refresh and retry.');
  }
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(site.slug, account.id).first();
  return json({ url, updated: now, site: await sitePayload(updated, env, account) });
}

async function publish(request, env, build, site, account, preview) {
  const meta = metadata(request);
  const plan = planFor(account);
  const limits = limitsFor(plan);
  if (site.delisted && meta.listed) throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to publish.');
  if (request.headers.get('Content-Type') !== 'application/zip') throw new Problem(415, 'Expected a ZIP.');
  await claimBuildSlot(env, site, limits);

  const bytes = await readLimited(request, Math.min(limits.uploadLimit, DIRECT_LIMIT_MAX));
  const sourceIndex = indexZip(bytes, limits.maxFiles);
  const zipTheme = extractThemeFromZip(bytes, sourceIndex);
  const mergedTheme = filterThemeForPlan(mergePublishedTheme(site, zipTheme), plan);
  const themeJson = JSON.stringify(mergedTheme);
  const sourceBgPath = plan === 'paid' && /^langscape-theme\/bg\./i.test(zipTheme.backgroundImage || '')
    ? (mergedTheme.backgroundImage || zipTheme.backgroundImage)
    : '';

  const id = crypto.randomUUID();
  const url = siteURL(env, preview ? id : site.slug, preview);
  const { output, files } = await render(build, url, bytes, meta.title, plan, limits);
  const now = Date.now();
  // Insert a GC candidate before writing to R2. Only the final conditional pointer swap makes it public.
  await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?)').bind(id, now, JSON.stringify(files)).run();
  await env.FILES.put(id, output);
  let sourceKey = null;
  if (!preview) {
    sourceKey = `sources/${crypto.randomUUID()}`;
    await env.FILES.put(sourceKey, bytes);
  }
  try {
    await commitSnapshotPointer(
      env,
      site,
      meta,
      id,
      themeJson,
      preview,
      now,
      sourceKey ? { sourceKey, sourceBgPath } : null,
    );
  } catch (error) {
    if (sourceKey) await env.FILES.delete(sourceKey).catch(() => {});
    throw error;
  }
  if (sourceKey && site.source_key && site.source_key !== sourceKey) {
    await env.FILES.delete(site.source_key).catch(() => {});
  }
  return json({ url });
}

async function createUpload(request, env, site, account) {
  const body = await parseJsonBody(request, 4096);
  const { size, kind } = body;
  if (kind !== 'publish' && kind !== 'preview') {
    throw new Problem(400, 'Upload kind must be publish or preview.');
  }
  if (!Number.isSafeInteger(size) || size <= 0) {
    throw new Problem(400, 'Expected a positive integer upload size.');
  }
  const limits = limitsFor(planFor(account));
  if (size > limits.uploadLimit) {
    throw new Problem(413, `Expected a ZIP of at most ${limits.uploadLimit} bytes.`);
  }
  const uploadId = crypto.randomUUID();
  const r2Key = `uploads/${uploadId}`;
  const mp = await env.FILES.createMultipartUpload(r2Key);
  await env.DB.prepare('INSERT INTO uploads(id,r2_upload_id,slug,size,created) VALUES (?,?,?,?,?)')
    .bind(uploadId, mp.uploadId, site.slug, size, Date.now()).run();
  return json({ uploadId, chunkSize: CHUNK_SIZE }, 201);
}

async function uploadPart(request, env, site, account, uploadId, partRaw) {
  if (!UUID_RE.test(uploadId)) throw new Problem(404, 'Upload not found.');
  if (!/^\d+$/.test(partRaw)) throw new Problem(400, 'Invalid part number.');
  const partNumber = Number(partRaw);
  if (!Number.isSafeInteger(partNumber) || partNumber < 1 || partNumber > 10_000) {
    throw new Problem(400, 'Invalid part number.');
  }
  const row = await env.DB.prepare('SELECT * FROM uploads WHERE id=? AND slug=?')
    .bind(uploadId, site.slug).first();
  if (!row) throw new Problem(404, 'Upload not found.');
  if (!request.body) throw new Problem(400, 'Missing upload part body.');

  const limits = limitsFor(planFor(account));
  const maxPart = Math.min(limits.uploadLimit, row.size, 64 * 1024 * 1024);
  const r2Key = `uploads/${uploadId}`;
  const mp = env.FILES.resumeMultipartUpload(r2Key, row.r2_upload_id);

  const rawLen = request.headers.get('content-length');
  const contentLength = rawLen !== null && rawLen !== '' ? Number(rawLen) : NaN;
  if (typeof FixedLengthStream === 'function' && Number.isSafeInteger(contentLength) && contentLength > 0 && contentLength <= maxPart) {
    const fls = new FixedLengthStream(contentLength);
    const [uploaded] = await Promise.all([
      mp.uploadPart(partNumber, fls.readable),
      request.body.pipeTo(fls.writable),
    ]);
    return json({ partNumber, etag: uploaded.etag });
  }

  const bytes = await readLimited(request, maxPart);
  if (!bytes.byteLength) throw new Problem(400, 'Upload part cannot be empty.');
  const uploaded = await mp.uploadPart(partNumber, bytes);
  return json({ partNumber, etag: uploaded.etag });
}

async function completeUpload(request, env, build, site, account, uploadId) {
  if (!UUID_RE.test(uploadId)) throw new Problem(404, 'Upload not found.');
  const meta = metadata(request);
  const body = await parseJsonBody(request, 2_000_000);
  const { kind, parts } = body;
  if (kind !== 'publish' && kind !== 'preview') {
    throw new Problem(400, 'Upload kind must be publish or preview.');
  }
  if (!Array.isArray(parts) || !parts.length || parts.length > 10_000) {
    throw new Problem(400, 'Invalid multipart parts list.');
  }
  const normalizedParts = parts.map(part => {
    if (!part || typeof part !== 'object' || !Number.isSafeInteger(part.partNumber) ||
        part.partNumber < 1 || part.partNumber > 10_000 || typeof part.etag !== 'string' || !part.etag) {
      throw new Problem(400, 'Invalid multipart part entry.');
    }
    return { partNumber: part.partNumber, etag: part.etag };
  });

  const row = await env.DB.prepare('SELECT * FROM uploads WHERE id=? AND slug=?')
    .bind(uploadId, site.slug).first();
  if (!row) throw new Problem(404, 'Upload not found.');

  const plan = planFor(account);
  const limits = limitsFor(plan);
  if (site.delisted && meta.listed) throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to publish.');
  await claimBuildSlot(env, site, limits);

  const r2Key = `uploads/${uploadId}`;
  const mp = env.FILES.resumeMultipartUpload(r2Key, row.r2_upload_id);
  let completed = false;
  let retainedSource = false;
  try {
    await mp.complete(normalizedParts);
    completed = true;

    const head = await env.FILES.head(r2Key);
    if (!head) throw new Problem(400, 'Uploaded archive not found.');
    if (head.size > limits.uploadLimit) {
      throw new Problem(413, `Expected a ZIP of at most ${limits.uploadLimit} bytes.`);
    }

    const sourceIndex = await indexZipFromR2(env.FILES, r2Key, head.size, limits.maxFiles);

    let themeJson = JSON.stringify(filterThemeForPlan(null, plan));
    let sourceBgPath = '';
    const themeEntry = sourceIndex['langscape-theme.json'];
    if (themeEntry) {
      if (themeEntry[1] > 32_768) throw new Problem(400, 'Theme configuration is too large.');
      const themeBytes = await readZipEntryFromR2(env.FILES, r2Key, themeEntry, 32_768);
      const zipTheme = parseThemeBytes(themeBytes);
      const mergedTheme = filterThemeForPlan(mergePublishedTheme(site, zipTheme), plan);
      themeJson = JSON.stringify(mergedTheme);
      if (plan === 'paid' && /^langscape-theme\/bg\./i.test(zipTheme.backgroundImage || '')) {
        sourceBgPath = mergedTheme.backgroundImage || zipTheme.backgroundImage;
      }
    }

    const obj = await env.FILES.get(r2Key);
    if (!obj || !obj.body) throw new Problem(400, 'Uploaded archive not found.');

    const preview = kind === 'preview';
    const snapshotId = crypto.randomUUID();
    const url = siteURL(env, preview ? snapshotId : site.slug, preview);
    const endpoint = buildEndpoint(url, meta.title, plan);
    const result = await invokeBuilder(build, endpoint, obj.body, head.size);

    const now = Date.now();
    // Insert a GC candidate before writing to R2 so an interrupted stream is still swept by collect().
    await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?)')
      .bind(snapshotId, now, '{}').run();

    let outSize;
    const rawLen = result.headers.get('content-length');
    const contentLength = rawLen !== null && rawLen !== '' ? Number(rawLen) : NaN;
    if (typeof FixedLengthStream === 'function' && Number.isSafeInteger(contentLength) && contentLength >= 0) {
      if (contentLength > limits.outputLimit) {
        await result.body?.cancel();
        throw new Problem(413, `Built site exceeds ${limits.outputLimit} bytes.`);
      }
      const fls = new FixedLengthStream(contentLength);
      await Promise.all([
        result.body.pipeTo(fls.writable),
        env.FILES.put(snapshotId, fls.readable),
      ]);
      outSize = contentLength;
    } else {
      const output = await readLimited(result, limits.outputLimit);
      outSize = output.byteLength;
      await env.FILES.put(snapshotId, output);
    }

    const files = await indexZipFromR2(env.FILES, snapshotId, outSize, limits.maxFiles);
    if (!files['index.html']) throw new Problem(502, 'The generated site has no homepage.');
    await env.DB.prepare('UPDATE snapshots SET files=? WHERE id=?')
      .bind(JSON.stringify(files), snapshotId).run();

    await commitSnapshotPointer(
      env,
      site,
      meta,
      snapshotId,
      themeJson,
      preview,
      now,
      preview ? null : { sourceKey: r2Key, sourceBgPath },
    );
    if (!preview) {
      retainedSource = true;
      if (site.source_key && site.source_key !== r2Key) {
        await env.FILES.delete(site.source_key).catch(() => {});
      }
    }
    return json({ url });
  } finally {
    if (!completed) await mp.abort().catch(() => {});
    if (!retainedSource) await env.FILES.delete(r2Key).catch(() => {});
    await env.DB.prepare('DELETE FROM uploads WHERE id=?').bind(uploadId).run().catch(() => {});
  }
}

async function findAccountForBilling(env, { subscriptionId, customerId, accountId }) {
  if (subscriptionId) {
    const bySub = await env.DB.prepare('SELECT * FROM accounts WHERE stripe_subscription_id=?')
      .bind(subscriptionId).first();
    if (bySub) return bySub;
  }
  if (customerId) {
    const byCustomer = await env.DB.prepare('SELECT * FROM accounts WHERE stripe_customer_id=?')
      .bind(customerId).first();
    if (byCustomer) return byCustomer;
  }
  if (accountId) {
    const byId = await env.DB.prepare('SELECT * FROM accounts WHERE id=?')
      .bind(accountId).first();
    if (byId) return byId;
  }
  return null;
}

async function createAccountBillingCheckout(request, env, account, stripeFetch, viaWeb = false) {
  const body = await parseJsonBody(request, 4096);
  const interval = body.interval;
  if (interval !== 'month' && interval !== 'year') {
    throw new Problem(400, 'Choose a monthly or yearly billing interval.');
  }
  if (account.plan === 'paid' && account.stripe_customer_id && isActiveSubscriptionStatus(account.billing_status)) {
    throw new Problem(409, 'This account already has an active subscription. Use Manage subscription to change or cancel it.');
  }
  const session = await createCheckoutSession(env, {
    accountId: account.id,
    email: account.email || undefined,
    interval,
    customerId: account.stripe_customer_id || undefined,
    fromWeb: viaWeb || body.fromWeb === true,
    fetchFn: stripeFetch,
  });
  return json({ url: session.url });
}

async function createAccountBillingPortal(request, env, account, stripeFetch, viaWeb = false) {
  let fromWeb = viaWeb;
  if (!fromWeb && request.headers.get('Content-Type')?.includes('application/json')) {
    const body = await parseJsonBody(request, 4096).catch(() => ({}));
    fromWeb = body?.fromWeb === true;
  }
  const session = await createPortalSession(env, {
    customerId: account.stripe_customer_id || '',
    fromWeb,
    fetchFn: stripeFetch,
  });
  return json({ url: session.url });
}

async function applyAccountBillingCheckout(env, account, obj, subscriptionId, customerId, eventCreatedMs, now) {
  const paid = obj.payment_status === 'paid' || obj.payment_status === 'no_payment_required';
  const interval = obj.metadata?.interval === 'month' || obj.metadata?.interval === 'year'
    ? obj.metadata.interval
    : (account.billing_interval || '');
  const isStale = Number(account.billing_updated || 0) > eventCreatedMs && Boolean(account.stripe_subscription_id);
  const alreadyTrackedSub = Boolean(
    subscriptionId && account.stripe_subscription_id === subscriptionId &&
    account.billing_status && account.billing_status !== 'incomplete',
  );
  const currentPlan = account.plan === 'paid' ? 'paid' : 'free';
  const nextPlan = (isStale || alreadyTrackedSub) ? currentPlan : (paid ? 'paid' : currentPlan);
  const nextStatus = (isStale || alreadyTrackedSub) ? (account.billing_status || '') : (paid ? 'active' : (account.billing_status || 'incomplete'));
  const nextUpdated = Math.max(Number(account.billing_updated || 0), eventCreatedMs);
  await env.DB.prepare(
    `UPDATE accounts SET plan=?, stripe_customer_id=?, stripe_subscription_id=?,
     billing_status=?, billing_interval=?, billing_updated=?, updated=? WHERE id=?`
  ).bind(
    nextPlan,
    customerId || account.stripe_customer_id || null,
    subscriptionId || account.stripe_subscription_id || null,
    nextStatus,
    interval,
    nextUpdated,
    now,
    account.id,
  ).run();
  await env.DB.prepare('UPDATE sites SET plan=?, revision=revision+1 WHERE account_id=?')
    .bind(nextPlan, account.id).run();
}

async function applyAccountSubscriptionUpdate(env, account, details, eventCreatedMs, now) {
  const currentPlan = account.plan === 'paid' ? 'paid' : 'free';
  const isDifferentSub = Boolean(
    account.stripe_subscription_id && details.subscriptionId &&
    account.stripe_subscription_id !== details.subscriptionId,
  );
  const nextPlan = planForSubscriptionStatus(details.status, currentPlan);
  const isStale = Number(account.billing_updated || 0) > eventCreatedMs && Boolean(account.stripe_subscription_id);
  const ignoreOldCancel = isDifferentSub && nextPlan === 'free' && currentPlan === 'paid';
  if (isStale || ignoreOldCancel) return;
  await env.DB.prepare(
    `UPDATE accounts SET plan=?, stripe_customer_id=?, stripe_subscription_id=?,
     billing_status=?, billing_interval=?, billing_period_end=?, billing_cancel_at_period_end=?,
     billing_updated=?, updated=? WHERE id=?`
  ).bind(
    nextPlan,
    details.customerId || account.stripe_customer_id || null,
    details.subscriptionId || account.stripe_subscription_id || null,
    details.status,
    details.interval || account.billing_interval || '',
    details.periodEnd || Number(account.billing_period_end || 0),
    details.cancelAtPeriodEnd,
    Math.max(Number(account.billing_updated || 0), eventCreatedMs),
    now,
    account.id,
  ).run();
  const effectiveSitePlan = nextPlan === 'paid' || hasActiveProGrant(account, now) ? 'paid' : 'free';
  await env.DB.prepare('UPDATE sites SET plan=?, revision=revision+1 WHERE account_id=?')
    .bind(effectiveSitePlan, account.id).run();
}

async function applyAccountSubscriptionDelete(env, account, details, eventCreatedMs, now) {
  if (account.stripe_subscription_id && details.subscriptionId && account.stripe_subscription_id !== details.subscriptionId) {
    return;
  }
  const isStale = Number(account.billing_updated || 0) > eventCreatedMs;
  if (isStale) return;
  await env.DB.prepare(
    `UPDATE accounts SET plan='free', stripe_customer_id=?, billing_status='canceled',
     billing_period_end=?, billing_cancel_at_period_end=0, billing_updated=?, updated=? WHERE id=?`
  ).bind(
    details.customerId || account.stripe_customer_id || null,
    details.periodEnd || Number(account.billing_period_end || 0),
    Math.max(Number(account.billing_updated || 0), eventCreatedMs),
    now,
    account.id,
  ).run();
  const effectiveSitePlan = hasActiveProGrant(account, now) ? 'paid' : 'free';
  await env.DB.prepare('UPDATE sites SET plan=?, revision=revision+1 WHERE account_id=?')
    .bind(effectiveSitePlan, account.id).run();
}

async function handleStripeWebhook(request, env) {
  const secret = typeof env?.STRIPE_WEBHOOK_SECRET === 'string' ? env.STRIPE_WEBHOOK_SECRET.trim() : '';
  if (!secret) throw new Problem(503, 'Stripe webhook is not configured.');

  const rawBytes = await readLimited(request, 262_144);
  const rawBody = new TextDecoder('utf-8').decode(rawBytes);
  const sigHeader = request.headers.get('Stripe-Signature') ?? '';
  if (!(await verifyStripeSignature(rawBody, sigHeader, secret))) {
    throw new Problem(400, 'Invalid Stripe signature.');
  }

  let event;
  try {
    event = JSON.parse(rawBody);
  } catch {
    throw new Problem(400, 'Invalid webhook payload.');
  }
  if (!event || typeof event !== 'object' || typeof event.id !== 'string' || !event.id ||
      typeof event.type !== 'string' || !event.type || !event.data || typeof event.data.object !== 'object') {
    throw new Problem(400, 'Invalid webhook payload.');
  }

  const seen = await env.DB.prepare('SELECT id FROM stripe_events WHERE id=?').bind(event.id).first();
  if (seen) return json({ received: true, duplicate: true });

  const now = Date.now();
  const eventCreatedMs = Number.isFinite(Number(event.created)) && Number(event.created) > 0
    ? Math.trunc(Number(event.created) * 1000)
    : now;
  const obj = event.data.object;

  if (event.type === 'checkout.session.completed' || event.type === 'checkout.session.async_payment_succeeded') {
    if (obj.mode === 'subscription') {
      const subscriptionId = extractId(obj.subscription);
      const customerId = extractId(obj.customer);
      const accountId = typeof obj.metadata?.account_id === 'string' && obj.metadata.account_id
        ? obj.metadata.account_id
        : (typeof obj.client_reference_id === 'string' && obj.client_reference_id.startsWith('acct_')
          ? obj.client_reference_id
          : '');
      const account = await findAccountForBilling(env, { subscriptionId, customerId, accountId });
      if (account) {
        await applyAccountBillingCheckout(env, account, obj, subscriptionId, customerId, eventCreatedMs, now);
      }
    }
  } else if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
    const details = extractSubscriptionDetails(obj);
    const account = await findAccountForBilling(env, details);
    if (account) {
      await applyAccountSubscriptionUpdate(env, account, details, eventCreatedMs, now);
    }
  } else if (event.type === 'customer.subscription.deleted') {
    const details = extractSubscriptionDetails(obj);
    const account = await findAccountForBilling(env, details);
    if (account) {
      await applyAccountSubscriptionDelete(env, account, details, eventCreatedMs, now);
    }
  }

  await env.DB.prepare('INSERT OR IGNORE INTO stripe_events(id,type,created) VALUES (?,?,?)')
    .bind(event.id, event.type, now).run();
  return json({ received: true });
}

function parseAdminAccountIds(env) {
  const raw = typeof env?.ADMIN_ACCOUNT_IDS === 'string' ? env.ADMIN_ACCOUNT_IDS : '';
  const set = new Set();
  for (const part of raw.split(/[\s,]+/)) {
    const id = part.trim();
    if (id) set.add(id);
  }
  return set;
}

async function requireAdmin(request, env) {
  const authResult = await resolveAccountAuth(request, env);
  const adminIds = parseAdminAccountIds(env);
  if (!adminIds.size) {
    throw new Problem(403, 'Admin access is not configured on this server.');
  }
  if (!adminIds.has(authResult.account.id)) {
    throw new Problem(403, 'Admin access required.');
  }
  return authResult;
}

function generateWorkerPromoCode() {
  const bytes = crypto.getRandomValues(new Uint8Array(12));
  let chars = '';
  for (const byte of bytes) chars += PROMO_ALPHABET[byte & 31];
  return `LSPRO-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

async function listAdminPromos(env, { limit = 50, status = 'all' } = {}) {
  const now = Date.now();
  const safeLimit = Number.isSafeInteger(limit) ? Math.min(Math.max(limit, 1), 200) : 50;
  let where = '';
  const bindings = [];
  if (status === 'available') {
    where = 'WHERE p.redeemed_by IS NULL AND (p.expires_at = 0 OR p.expires_at > ?)';
    bindings.push(now);
  } else if (status === 'redeemed') {
    where = 'WHERE p.redeemed_by IS NOT NULL';
  } else if (status === 'expired') {
    where = 'WHERE p.redeemed_by IS NULL AND p.expires_at > 0 AND p.expires_at <= ?';
    bindings.push(now);
  }
  bindings.push(safeLimit);
  const { results } = await env.DB.prepare(
    `SELECT p.code_hash, p.code_hint, p.duration_days, p.note, p.created, p.expires_at,
            p.redeemed_by, p.redeemed_at,
            a.email AS redeemed_email, a.display_name AS redeemed_name
     FROM promo_codes p
     LEFT JOIN accounts a ON a.id = p.redeemed_by
     ${where}
     ORDER BY p.created DESC, p.code_hash ASC
     LIMIT ?`
  ).bind(...bindings).all();

  return results.map(row => {
    const expiresAt = Number(row.expires_at || 0);
    const redeemedAt = Number(row.redeemed_at || 0);
    const computedStatus = row.redeemed_by
      ? 'redeemed'
      : (expiresAt > 0 && expiresAt <= now ? 'expired' : 'available');
    return {
      codeHash: row.code_hash,
      codeHint: row.code_hint || '',
      durationDays: Number(row.duration_days || 0),
      note: row.note || '',
      created: Number(row.created || 0),
      expiresAt,
      redeemedBy: row.redeemed_by || '',
      redeemedByEmail: row.redeemed_email || '',
      redeemedByName: row.redeemed_name || '',
      redeemedAt,
      status: computedStatus,
    };
  });
}

async function handleAdminState(request, env, url) {
  const providers = configuredAuthProviders(env);
  const cfAccessEmail = (request.headers.get('Cf-Access-Authenticated-User-Email') || '').trim();
  const cfAccessProtected = Boolean(cfAccessEmail || request.headers.get('Cf-Access-Jwt-Assertion'));
  const session = await authenticateWebSession(request, env);
  if (!session || session.kind !== 'account') {
    return json({
      authenticated: false,
      authorized: false,
      providers,
      cfAccessProtected,
      cfAccessEmail,
    });
  }
  const adminIds = parseAdminAccountIds(env);
  const accountSummary = {
    id: session.account.id,
    email: session.account.email || '',
    displayName: session.account.display_name || session.account.email || 'Langscape user',
  };
  const authorized = adminIds.has(session.account.id);
  if (!authorized) {
    return json({
      authenticated: true,
      authorized: false,
      adminConfigured: adminIds.size > 0,
      providers,
      account: accountSummary,
      cfAccessProtected,
      cfAccessEmail,
    });
  }
  const rawStatus = (url.searchParams.get('status') || 'all').trim();
  const status = ['all', 'available', 'redeemed', 'expired'].includes(rawStatus) ? rawStatus : 'all';
  const rawLimit = Number.parseInt(url.searchParams.get('limit') || '50', 10);
  const promos = await listAdminPromos(env, { limit: Number.isSafeInteger(rawLimit) ? rawLimit : 50, status });
  return json({
    authenticated: true,
    authorized: true,
    adminConfigured: true,
    providers,
    account: accountSummary,
    cfAccessProtected,
    cfAccessEmail,
    promos,
  });
}

async function handleAdminCreatePromos(request, env) {
  await requireAdmin(request, env);
  const body = await parseJsonBody(request, 4096);
  const durationDays = Number(body.durationDays);
  if (!Number.isSafeInteger(durationDays) || durationDays < 1 || durationDays > 3650) {
    throw new Problem(400, 'Duration must be a whole number between 1 and 3650 days.');
  }
  const count = body.count === undefined ? 1 : Number(body.count);
  if (!Number.isSafeInteger(count) || count < 1 || count > 50) {
    throw new Problem(400, 'Count must be a whole number between 1 and 50.');
  }
  const expiresDays = body.expiresDays === undefined || body.expiresDays === null || body.expiresDays === ''
    ? 0
    : Number(body.expiresDays);
  if (!Number.isSafeInteger(expiresDays) || expiresDays < 0 || expiresDays > 3650) {
    throw new Problem(400, 'Expiration must be 0 (never) or between 1 and 3650 days.');
  }
  const rawNote = body.note === undefined || body.note === null ? '' : body.note;
  if (typeof rawNote !== 'string') throw new Problem(400, 'Invalid note.');
  const note = rawNote.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 120);

  const now = Date.now();
  const expiresAt = expiresDays > 0 ? now + expiresDays * DAY : 0;
  const created = [];
  const statements = [];
  for (let i = 0; i < count; i++) {
    const code = generateWorkerPromoCode();
    const canonical = code.replace(/[\s-]+/g, '');
    const codeHash = await sha256Hex(canonical);
    const codeHint = code.slice(-4);
    created.push({ code, codeHash, codeHint, durationDays, note, created: now, expiresAt });
    statements.push(
      env.DB.prepare(
        'INSERT INTO promo_codes(code_hash, code_hint, duration_days, note, created, expires_at) VALUES (?, ?, ?, ?, ?, ?)'
      ).bind(codeHash, codeHint, durationDays, note, now, expiresAt)
    );
  }
  await env.DB.batch(statements);
  const promos = await listAdminPromos(env, { limit: 100 });
  return json({ created, promos }, 201);
}

async function handleAdminRevokePromo(request, env, hash) {
  await requireAdmin(request, env);
  const cleanHash = String(hash ?? '').trim().toLowerCase();
  if (!HEX_64_RE.test(cleanHash)) {
    throw new Problem(400, 'Invalid promo code identifier.');
  }
  const del = await env.DB.prepare('DELETE FROM promo_codes WHERE code_hash=? AND redeemed_by IS NULL')
    .bind(cleanHash).run();
  if (!del.meta.changes) {
    const existing = await env.DB.prepare('SELECT redeemed_by FROM promo_codes WHERE code_hash=?')
      .bind(cleanHash).first();
    if (!existing) throw new Problem(404, 'Promo code not found.');
    if (existing.redeemed_by) throw new Problem(409, 'Redeemed promo codes cannot be revoked.');
    throw new Problem(404, 'Promo code not found.');
  }
  return json({ ok: true, revoked: cleanHash });
}

async function handleWebState(request, env, url) {
  const providers = configuredAuthProviders(env);
  const session = await authenticateWebSession(request, env);
  if (!session) {
    return json({ authenticated: false, providers, presets: THEME_PRESET_SUMMARIES });
  }
  const requestedSlug = (url.searchParams.get('site') || '').trim();
  const sites = await listAccountSites(env, session.account.id);
  const chosenSlug = (requestedSlug && sites.some(s => s.slug === requestedSlug))
    ? requestedSlug
    : (session.siteSlug && sites.some(s => s.slug === session.siteSlug))
      ? session.siteSlug
      : (sites[0]?.slug || '');
  const activeRow = chosenSlug
    ? await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?').bind(chosenSlug, session.account.id).first()
    : null;
  if (chosenSlug && chosenSlug !== session.siteSlug) {
    await env.DB.prepare('UPDATE web_sessions SET site_slug=? WHERE token_hash=?')
      .bind(chosenSlug, session.tokenHash).run().catch(() => {});
  }
  return json({
    authenticated: true,
    mode: 'account',
    providers,
    presets: THEME_PRESET_SUMMARIES,
    account: await accountPayload(env, session.account, { sites }),
    sites,
    activeSite: activeRow ? await sitePayload(activeRow, env, session.account) : null,
  });
}

async function handleWebHandoffLanding(request, env, url) {
  const origin = String(env.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  const code = (url.searchParams.get('code') || '').trim().toLowerCase();
  if (!HEX_64_RE.test(code)) {
    return new Response(null, { status: 302, headers: { Location: `${origin}/publish`, 'Cache-Control': 'no-store' } });
  }
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  const row = await env.DB.prepare(
    "SELECT account_id, site_slug, expires FROM web_handoffs WHERE code_hash=? AND direction='to-web'"
  ).bind(codeHash).first();
  if (!row || !row.account_id || Number(row.expires) <= now) {
    if (row) await env.DB.prepare('DELETE FROM web_handoffs WHERE code_hash=?').bind(codeHash).run().catch(() => {});
    return new Response(null, { status: 302, headers: { Location: `${origin}/publish`, 'Cache-Control': 'no-store' } });
  }
  const consumed = await env.DB.prepare('DELETE FROM web_handoffs WHERE code_hash=?').bind(codeHash).run();
  if (!consumed.meta.changes) {
    return new Response(null, { status: 302, headers: { Location: `${origin}/publish`, 'Cache-Control': 'no-store' } });
  }
  const webSession = await createWebSession(env, {
    accountId: row.account_id,
    siteSlug: row.site_slug || null,
  });
  const suffix = row.site_slug ? `?site=${encodeURIComponent(row.site_slug)}` : '';
  return new Response(null, {
    status: 302,
    headers: {
      Location: `${origin}/publish${suffix}`,
      'Set-Cookie': webSession.cookie,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

async function createObsidianToWebHandoff(request, env) {
  const account = await authenticateAccount(request, env);
  const accountId = account.id;
  let site = null;
  const slug = (request.headers.get('X-Langscape-Site') ?? '').trim();
  if (slug && SLUG_RE.test(slug)) {
    const found = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
      .bind(slug, account.id).first();
    if (found && !found.suspended) site = found;
  }

  if (site && request.headers.get('Content-Type')?.includes('application/json')) {
    const body = await parseJsonBody(request, 524_288).catch(() => null);
    if (body?.vaultManifest) {
      const manifest = normalizeVaultManifestInput(body.vaultManifest);
      await env.DB.prepare('UPDATE sites SET vault_manifest=? WHERE slug=?')
        .bind(JSON.stringify(manifest), site.slug).run();
    }
  }

  const code = randomHex(32);
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO web_handoffs(code_hash, direction, account_id, site_slug, created, expires) VALUES (?, 'to-web', ?, ?, ?, ?)"
  ).bind(codeHash, accountId, site?.slug || null, now, now + HANDOFF_TO_WEB_TTL_MS).run();

  const origin = String(env.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  return json({ url: `${origin}/publish/handoff?code=${code}` });
}

async function createWebToObsidianLink(request, env) {
  assertWebCsrf(request, env);
  const session = await authenticateWebSession(request, env);
  if (!session || session.kind !== 'account') throw new Problem(401, 'Sign in to connect Obsidian.');

  let body = {};
  if (request.headers.get('Content-Type')?.includes('application/json')) {
    body = await parseJsonBody(request, 4096);
  }
  const requestedSlug = typeof body.slug === 'string' ? body.slug.trim() : '';
  const accountId = session.account.id;
  let targetSlug = '';
  if (requestedSlug) {
    if (!SLUG_RE.test(requestedSlug)) throw new Problem(400, 'Invalid site address.');
    const owned = await env.DB.prepare('SELECT slug FROM sites WHERE slug=? AND account_id=?')
      .bind(requestedSlug, accountId).first();
    if (!owned) throw new Problem(404, 'Site not found in this account.');
    targetSlug = owned.slug;
  } else if (session.siteSlug) {
    targetSlug = session.siteSlug;
  }

  const code = randomHex(32);
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  await env.DB.prepare(
    "INSERT INTO web_handoffs(code_hash, direction, account_id, site_slug, created, expires) VALUES (?, 'to-obsidian', ?, ?, ?, ?)"
  ).bind(codeHash, accountId, targetSlug || null, now, now + HANDOFF_TO_OBSIDIAN_TTL_MS).run();

  const origin = String(env.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  const deepLink = `obsidian://langscape-auth?handoff=${encodeURIComponent(code)}&origin=${encodeURIComponent(origin)}`;
  return json({ deepLink, code, slug: targetSlug, mode: 'account' });
}

async function exchangeWebToObsidianHandoff(request, env) {
  const body = await parseJsonBody(request, 4096);
  const code = typeof body.code === 'string' ? body.code.trim().toLowerCase() : '';
  if (!HEX_64_RE.test(code)) {
    throw new Problem(400, 'Invalid connection code. Click Connect to Obsidian again.');
  }
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  const row = await env.DB.prepare(
    "SELECT account_id, site_slug, expires FROM web_handoffs WHERE code_hash=? AND direction='to-obsidian'"
  ).bind(codeHash).first();
  if (!row || Number(row.expires) <= now) {
    if (row) await env.DB.prepare('DELETE FROM web_handoffs WHERE code_hash=?').bind(codeHash).run().catch(() => {});
    throw new Problem(400, 'Connection link expired. Click Connect to Obsidian again.');
  }
  const consumed = await env.DB.prepare('DELETE FROM web_handoffs WHERE code_hash=?').bind(codeHash).run();
  if (!consumed.meta.changes) {
    throw new Problem(400, 'Connection link was already used. Click Connect to Obsidian again.');
  }
  if (!row.account_id) {
    throw new Problem(400, 'Sign in to your Langscape account to connect Obsidian.');
  }
  const authData = await createAccountSessionForAccount(env, row.account_id);
  return json({
    mode: 'account',
    slug: row.site_slug || '',
    ...authData,
  });
}

export async function serve(request, env, build, externalFetch = fetch) {
  try {
    const url = new URL(request.url);
    if (!isServiceOrigin(url.origin, env)) return await readSite(request, env);
    const path = url.pathname;
    const primaryOrigin = parseOrigin(env.CATALOGUE_ORIGIN);
    if (request.method === 'GET' && path.startsWith('/assets/fonts/')) {
      const fontRes = handleUiFontRequest(path);
      if (fontRes) return fontRes;
    }
    if (request.method === 'GET' && (path === '/' || path === '/catalogue')) return await directory(request, url, env);
    if (request.method === 'GET' && (path === '/privacy' || path === '/terms')) return legalPage(path, env);
    if (request.method === 'GET' && (path === '/billing/success' || path === '/billing/cancel' || path === '/billing/return')) {
      return billingLandingPage(path);
    }
    if (request.method === 'GET' && (path === '/publish' || path === '/publish/handoff' || path === '/admin')) {
      if (primaryOrigin && url.origin !== primaryOrigin) {
        return new Response(null, {
          status: 302,
          headers: { Location: `${primaryOrigin}${url.pathname}${url.search}`, 'Cache-Control': 'no-store' },
        });
      }
      if (path === '/publish/handoff') return await handleWebHandoffLanding(request, env, url);
      if (path === '/admin') return adminPage();
      return publishSettingsPage();
    }

    const authMatch = /^\/auth\/(google|discord)\/(start|callback)$/.exec(path);
    if (request.method === 'GET' && authMatch) {
      const [, provider, action] = authMatch;
      if (action === 'start' && primaryOrigin && url.origin !== primaryOrigin) {
        return new Response(null, {
          status: 302,
          headers: { Location: `${primaryOrigin}${url.pathname}${url.search}`, 'Cache-Control': 'no-store' },
        });
      }
      if (action === 'start') return await startOAuth(request, env, provider);
      return await handleOAuthCallback(request, env, provider, externalFetch);
    }

    if (!path.startsWith('/api/')) return await readSite(request, env);
    if (request.method === 'GET' && path === '/api/auth/providers') {
      return json(configuredAuthProviders(env));
    }
    if (request.method === 'POST' && path === '/api/auth/exchange') {
      const body = await parseJsonBody(request, 4096);
      return json(await exchangeAuthCode(body.code, env));
    }
    if (request.method === 'POST' && path === '/api/billing/webhook') return await handleStripeWebhook(request, env);

    // Catalogue banner & stars endpoints
    const bannerMatch = /^\/api\/catalogue\/banner\/([^/]+)$/.exec(path);
    if (bannerMatch && (request.method === 'GET' || request.method === 'HEAD')) {
      return await serveCatalogueBanner(request, env, decodeURIComponent(bannerMatch[1]));
    }
    const starMatch = /^\/api\/catalogue\/stars\/([^/]+)$/.exec(path);
    if (starMatch && (request.method === 'POST' || request.method === 'DELETE')) {
      return await handleCatalogueStar(request, env, decodeURIComponent(starMatch[1]), request.method === 'POST');
    }

    // Admin dashboard endpoints (gated by Cloudflare Access at edge + ADMIN_ACCOUNT_IDS in Worker)
    if (path === '/api/admin/state' && request.method === 'GET') {
      return await handleAdminState(request, env, url);
    }
    if (path === '/api/admin/promos' && request.method === 'GET') {
      await requireAdmin(request, env);
      const rawStatus = (url.searchParams.get('status') || 'all').trim();
      const status = ['all', 'available', 'redeemed', 'expired'].includes(rawStatus) ? rawStatus : 'all';
      const rawLimit = Number.parseInt(url.searchParams.get('limit') || '50', 10);
      const promos = await listAdminPromos(env, { limit: Number.isSafeInteger(rawLimit) ? rawLimit : 50, status });
      return json({ promos });
    }
    if (path === '/api/admin/promos' && request.method === 'POST') {
      return await handleAdminCreatePromos(request, env);
    }
    const adminPromoMatch = /^\/api\/admin\/promos\/([^/]+)$/.exec(path);
    if (adminPromoMatch && request.method === 'DELETE') {
      return await handleAdminRevokePromo(request, env, decodeURIComponent(adminPromoMatch[1]));
    }

    // Web publish dashboard endpoints
    if (path === '/api/web/state' && request.method === 'GET') {
      return await handleWebState(request, env, url);
    }
    if (path === '/api/web/logout' && request.method === 'POST') {
      assertWebCsrf(request, env);
      const clearCookie = await revokeWebSession(request, env);
      return json({ ok: true }, 200, { 'Set-Cookie': clearCookie });
    }
    if (path === '/api/web/obsidian-link' && request.method === 'POST') {
      return await createWebToObsidianLink(request, env);
    }
    if (path === '/api/web/handoff' && request.method === 'POST') {
      return await createObsidianToWebHandoff(request, env);
    }
    if (path === '/api/web/handoff/exchange' && request.method === 'POST') {
      return await exchangeWebToObsidianHandoff(request, env);
    }

    // Account-scoped API endpoints (Bearer session OR HttpOnly web session + CSRF)
    if (path === '/api/account' || path.startsWith('/api/account/')) {
      if (request.method === 'POST' && path === '/api/account/logout') {
        await revokeAccountSession(request, env);
        return json({ ok: true });
      }
      const { account, viaWeb } = await resolveAccountAuth(request, env);
      if (request.method === 'GET' && path === '/api/account') {
        const sites = await listAccountSites(env, account.id);
        return json({ account: await accountPayload(env, account, { sites }), sites });
      }
      if (request.method === 'POST' && path === '/api/account/link-provider') {
        const body = await parseJsonBody(request, 4096);
        const flow = body.flow === 'web' || viaWeb ? 'web' : 'obsidian';
        return json(await createProviderLinkToken(env, account.id, body.provider, flow));
      }
      if (request.method === 'POST' && path === '/api/account/sites') {
        return await createAccountSite(env, account);
      }
      if (request.method === 'POST' && path === '/api/account/billing/checkout') {
        return await createAccountBillingCheckout(request, env, account, externalFetch, viaWeb);
      }
      if (request.method === 'POST' && path === '/api/account/billing/portal') {
        return await createAccountBillingPortal(request, env, account, externalFetch, viaWeb);
      }
      if (request.method === 'POST' && path === '/api/account/redeem') {
        return await redeemPromoCode(request, env, account);
      }
      const siteDeleteMatch = /^\/api\/account\/sites\/([^/]+)$/.exec(path);
      if (request.method === 'DELETE' && siteDeleteMatch) {
        return await deleteAccountSite(env, account, decodeURIComponent(siteDeleteMatch[1]));
      }
      return json({ error: 'Unknown endpoint.' }, 404);
    }

    const uploadMatch = /^\/api\/uploads\/([^/]+)\/([^/]+)$/.exec(path);
    const isSiteRoute =
      path === '/api/site' ||
      path === '/api/site/manifest' ||
      path === '/api/site/manifest/copy' ||
      path === '/api/site/banner' ||
      path === '/api/site/rebuild' ||
      path === '/api/publish' ||
      path === '/api/preview' ||
      path === '/api/uploads' ||
      Boolean(uploadMatch);
    if (!isSiteRoute) return json({ error: 'Unknown endpoint.' }, 404);

    const { site, account } = await owner(request, env);
    if (path === '/api/site') {
      if (request.method === 'GET') return json(await sitePayload(site, env, account));
      if (request.method === 'PATCH') return await patchSite(request, env, site, account);
      if (request.method === 'DELETE') {
        const result = await env.DB.prepare(`UPDATE sites SET live=NULL,preview=NULL,listed=0,revision=revision+1
          WHERE slug=? AND account_id=?`).bind(site.slug, account.id).run();
        if (!result.meta.changes) throw new Problem(409, 'Please reconnect.');
        return json({ ok: true });
      }
    }
    if (path === '/api/site/manifest' && request.method === 'PUT') {
      return await updateSiteManifest(request, env, site, account);
    }
    if (path === '/api/site/manifest/copy' && request.method === 'POST') {
      return await copyVaultManifest(request, env, site, account);
    }
    if (path === '/api/site/banner') {
      if (request.method === 'POST') return await uploadSiteBanner(request, env, site, account);
      if (request.method === 'DELETE') return await deleteSiteBanner(env, site, account);
    }
    if (path === '/api/site/rebuild' && request.method === 'POST') {
      return await rebuildSite(request, env, build, site, account);
    }
    if (request.method === 'POST' && ['/api/publish', '/api/preview'].includes(path)) {
      return await publish(request, env, build, site, account, path === '/api/preview');
    }
    if (request.method === 'POST' && path === '/api/uploads') {
      return await createUpload(request, env, site, account);
    }
    if (uploadMatch) {
      const [, uploadId, segment] = uploadMatch;
      if (request.method === 'POST' && segment === 'complete') {
        return await completeUpload(request, env, build, site, account, uploadId);
      }
      if (request.method === 'PUT') {
        return await uploadPart(request, env, site, account, uploadId, segment);
      }
    }
    return json({ error: 'Unknown endpoint.' }, 404);
  } catch (error) {
    if (error instanceof Problem) return json({ error: error.message }, error.status);
    console.error('Hosting request failed', error?.name);
    return json({ error: 'Unable to complete this request.' }, 500);
  }
}

export async function collect(env) {
  const now = Date.now();
  const { results } = await env.DB.prepare(`SELECT id FROM snapshots WHERE created<? AND NOT EXISTS
    (SELECT 1 FROM sites WHERE live=id OR (preview=id AND preview_until>?)) LIMIT 100`).bind(now - HOUR, now).all();
  if (results.length) {
    const ids = results.map(row => row.id);
    await env.FILES.delete(ids);
    await env.DB.prepare(`DELETE FROM snapshots WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).run();
  }

  const { results: staleUploads } = await env.DB.prepare(
    'SELECT id,r2_upload_id FROM uploads WHERE created<? LIMIT 100'
  ).bind(now - 2 * HOUR).all();
  if (staleUploads.length) {
    for (const row of staleUploads) {
      await env.FILES.resumeMultipartUpload(`uploads/${row.id}`, row.r2_upload_id).abort().catch(() => {});
      await env.FILES.delete(`uploads/${row.id}`).catch(() => {});
    }
    const uploadIds = staleUploads.map(row => row.id);
    await env.DB.prepare(`DELETE FROM uploads WHERE id IN (${uploadIds.map(() => '?').join(',')})`).bind(...uploadIds).run();
  }

  await env.DB.prepare('DELETE FROM stripe_events WHERE created<?').bind(now - 30 * DAY).run();
  await env.DB.prepare('DELETE FROM oauth_states WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM auth_codes WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM account_sessions WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM web_sessions WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM web_handoffs WHERE expires<?').bind(now).run();
  await env.DB.prepare(
    `UPDATE sites SET plan='free'
     WHERE plan='paid' AND account_id IN (
       SELECT id FROM accounts WHERE plan<>'paid' AND pro_granted_until>0 AND pro_granted_until<=?
     )`
  ).bind(now).run();
}
