import { catalogue } from './catalogue.mjs';
import { indexZip, indexZipFromR2, Problem, readLimited, readZipEntryFromR2 } from './archive.mjs';
import {
  accountPayload,
  authenticateAccount,
  configuredAuthProviders,
  countAccountSites,
  createProviderLinkToken,
  exchangeAuthCode,
  extractSessionToken,
  handleOAuthCallback,
  legalPage,
  listAccountSites,
  revokeAccountSession,
  sha256Hex,
  siteLimitForPlan,
  startOAuth,
} from './auth.mjs';
import { normalizeStoredTheme, THEME_PRESET_SUMMARIES } from './presets.mjs';
import { readSite, siteURL } from './reader.mjs';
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
const MAX_CLAIMS_PER_DAY = 5;
const SLUG_ALPHABET = 'abcdefghijklmnopqrstuvwxyz0123456789';
const SLUG_RE = /^[a-z][a-z0-9-]{1,30}[a-z0-9]$/;
const RESERVED_SLUG_RE = /^(?:p-|ls-|www$|api$|admin$|catalogue$|preview$|sites$|mail$|assets$|static$)/;
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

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

const json = (value, status = 200) => Response.json(value, { status, headers: { 'Cache-Control': 'no-store' } });

function planFor(site, account = null) {
  if (account) return account.plan === 'paid' ? 'paid' : 'free';
  return site.plan === 'paid' ? 'paid' : 'free';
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

async function loadSiteAccount(env, site) {
  if (!site?.account_id) return null;
  return await env.DB.prepare('SELECT * FROM accounts WHERE id=?').bind(site.account_id).first();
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

async function owner(request, env) {
  if (extractSessionToken(request)) {
    const account = await authenticateAccount(request, env);
    const slug = (request.headers.get('X-Langscape-Site') ?? '').trim();
    if (!slug || !SLUG_RE.test(slug)) throw new Problem(400, 'Select a site in your account.');
    const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
      .bind(slug, account.id).first();
    if (!site) throw new Problem(404, 'Site not found in this account.');
    if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
    return { site, account };
  }
  const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '')?.[1];
  if (!token) throw new Problem(401, 'A personal invitation token is required.');
  const hash = await sha256Hex(token);
  const site = await env.DB.prepare('SELECT * FROM sites WHERE token_hash=?').bind(hash).first();
  if (!site) throw new Problem(401, 'Invalid or revoked invitation.');
  if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
  const account = await loadSiteAccount(env, site);
  return { site, account };
}

function metadata(request) {
  const raw = request.headers.get('X-Langscape-Metadata');
  const invalid = () => { throw new Problem(400, 'Check site title, description, tags and featured folders.'); };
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
    folders: list(input.folders, 12, 160),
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
    tags: JSON.parse(site.tags),
    folders: JSON.parse(site.folders),
    updated: site.updated,
    folderURLs: Object.fromEntries(
      Object.entries(JSON.parse(site.folder_links)).map(([name, path]) => [name, url + path]),
    ),
  };
}

async function sitePayload(site, env, account = null) {
  const plan = planFor(site, account);
  const limits = limitsFor(plan);
  const theme = plan === 'paid' ? normalizeStoredTheme(site.theme) : normalizeStoredTheme(null);
  const accountInfo = account ? await accountPayload(env, account) : null;
  const providers = configuredAuthProviders(env);
  return {
    ...describe(site, env),
    published: !!site.live,
    listed: !!site.listed,
    limit: limits.uploadLimit,
    maxFiles: limits.maxFiles,
    chunkSize: CHUNK_SIZE,
    plan,
    canCustomSlug: limits.canCustomSlug,
    theme,
    presets: THEME_PRESET_SUMMARIES,
    billing: billingPayload(account ?? site, env),
    authProviders: { google: providers.google, discord: providers.discord },
    linkedAccount: Boolean(site.account_id),
    ...(accountInfo ? { account: accountInfo } : {}),
  };
}

async function directory(url, env) {
  const query = (url.searchParams.get('q') ?? '').trim().slice(0, 100);
  const page = Math.min(10000, Math.max(1, parseInt(url.searchParams.get('page'), 10) || 1));
  const pageSize = 24;
  const { results } = await env.DB.prepare(`SELECT slug,title,description,tags,folders,folder_links,updated FROM sites
    WHERE live IS NOT NULL AND listed=1 AND suspended=0 AND delisted=0
    AND instr(lower(title || ' ' || slug || ' ' || description || ' ' || tags || ' ' || folders),lower(?)) > 0
    ORDER BY updated DESC,slug LIMIT ? OFFSET ?`).bind(query, pageSize + 1, (page - 1) * pageSize).all();
  const html = catalogue(results.slice(0, pageSize).map(site => describe(site, env)), {
    query, page, more: results.length > pageSize, contact: env.ABUSE_EMAIL,
  });
  return new Response(html, {
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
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

async function invokeBuilder(build, endpoint, body, contentLength) {
  const headers = { 'Content-Type': 'application/zip' };
  if (contentLength !== undefined) headers['Content-Length'] = String(contentLength);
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

function validateFolders(sourceIndex, folders) {
  const source = Object.keys(sourceIndex);
  for (const folder of folders) {
    if (!source.some(name => name.startsWith(`content/${folder}/`) && /\.(?:md|base|phonstats|lash|lsc)$/i.test(name))) {
      throw new Problem(400, 'Only folders containing published notes can appear in the catalogue.');
    }
  }
}

function buildFolderLinks(files, folders) {
  const folderLinks = Object.create(null);
  for (const folder of folders) {
    const path = folder.toLowerCase().replace(/\s/g, '-');
    if (files[`${path}/index.html`]) {
      folderLinks[folder] = path.split('/').map(encodeURIComponent).join('/') + '/';
    }
  }
  return folderLinks;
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

async function commitSnapshotPointer(env, site, meta, id, folderLinks, themeJson, preview, now) {
  const change = preview
    ? env.DB.prepare('UPDATE sites SET preview=?,preview_until=?,revision=revision+1 WHERE slug=? AND revision=?')
      .bind(id, now + HOUR / 2, site.slug, site.revision)
    : env.DB.prepare(`UPDATE sites SET live=?,preview=NULL,title=?,description=?,tags=?,folders=?,folder_links=?,
        listed=?,theme=?,updated=?,revision=revision+1 WHERE slug=? AND revision=?`)
      .bind(id, meta.title, meta.description, JSON.stringify(meta.tags), JSON.stringify(meta.folders),
        JSON.stringify(folderLinks), Number(meta.listed), themeJson, now, site.slug, site.revision);
  if (!(await change.run()).meta.changes) {
    throw new Problem(409, 'Site changed during build. Reconnect before retrying.');
  }
}

async function claimSite(request, env) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const ipHash = await sha256Hex(ip);
  const now = Date.now();
  const recent = await env.DB.prepare('SELECT COUNT(*) AS count FROM claims WHERE ip_hash=? AND created>?')
    .bind(ipHash, now - DAY).first();
  if ((recent?.count ?? 0) >= MAX_CLAIMS_PER_DAY) {
    throw new Problem(429, 'Claim limit reached for this network. Please try again tomorrow.');
  }

  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  let slug = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = randomSlug();
    try {
      await env.DB.prepare("INSERT INTO sites(slug,token_hash,plan) VALUES (?,?,'free')")
        .bind(candidate, tokenHash).run();
      slug = candidate;
      break;
    } catch (error) {
      if (!/unique/i.test(error?.message ?? '') || attempt === 5) throw error;
    }
  }
  await env.DB.prepare('INSERT INTO claims(ip_hash,created) VALUES (?,?)').bind(ipHash, now).run();
  const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(slug).first();
  return json({ token, site: await sitePayload(site, env, null) }, 201);
}

async function createAccountSite(env, account) {
  const plan = account.plan === 'paid' ? 'paid' : 'free';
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
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  let slug = '';
  for (let attempt = 0; attempt < 6; attempt++) {
    const candidate = randomSlug();
    try {
      await env.DB.prepare('INSERT INTO sites(slug,token_hash,plan,account_id) VALUES (?,?,?,?)')
        .bind(candidate, tokenHash, plan, account.id).run();
      slug = candidate;
      break;
    } catch (error) {
      if (!/unique/i.test(error?.message ?? '') || attempt === 5) throw error;
    }
  }
  const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(slug).first();
  const sites = await listAccountSites(env, account.id);
  return json({
    token,
    site: await sitePayload(site, env, account),
    account: await accountPayload(env, account, { sites }),
    sites,
  }, 201);
}

async function linkSiteToAccount(request, env, account) {
  const body = await parseJsonBody(request, 4096);
  const siteToken = typeof body.siteToken === 'string' ? body.siteToken.trim() : '';
  if (!/^[a-f0-9]{64}$/.test(siteToken)) {
    throw new Problem(400, 'Enter a valid site recovery token to link.');
  }
  const tokenHash = await sha256Hex(siteToken);
  const site = await env.DB.prepare('SELECT * FROM sites WHERE token_hash=?').bind(tokenHash).first();
  if (!site) throw new Problem(404, 'Site token not found.');
  if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
  if (site.account_id === account.id) {
    const sites = await listAccountSites(env, account.id);
    return json({
      site: await sitePayload(site, env, account),
      account: await accountPayload(env, account, { sites }),
      sites,
    });
  }
  if (site.account_id) {
    throw new Problem(409, 'This site is already linked to another Langscape account.');
  }

  let effectiveAccount = account;
  const promoteFromSite = account.plan !== 'paid' && site.plan === 'paid';
  const nextAccountPlan = promoteFromSite ? 'paid' : (account.plan === 'paid' ? 'paid' : 'free');
  const siteLimit = siteLimitForPlan(nextAccountPlan);
  const currentCount = await countAccountSites(env, account.id);
  if (currentCount >= siteLimit) {
    throw new Problem(
      403,
      nextAccountPlan === 'paid'
        ? `You have reached the ${siteLimit}-vault limit for Pro.`
        : `Free accounts include ${siteLimit} vault. Upgrade to Pro for up to 10 vaults.`,
    );
  }

  const now = Date.now();
  if (promoteFromSite) {
    const migrateBilling = !account.stripe_customer_id && !account.stripe_subscription_id && Boolean(site.stripe_customer_id || site.stripe_subscription_id);
    if (migrateBilling) {
      await env.DB.prepare(
        `UPDATE accounts SET plan='paid', stripe_customer_id=?, stripe_subscription_id=?,
         billing_status=?, billing_interval=?, billing_period_end=?, billing_cancel_at_period_end=?,
         billing_updated=?, updated=? WHERE id=?`
      ).bind(
        site.stripe_customer_id || null,
        site.stripe_subscription_id || null,
        site.billing_status || '',
        site.billing_interval || '',
        Number(site.billing_period_end || 0),
        Number(site.billing_cancel_at_period_end || 0),
        Number(site.billing_updated || now),
        now,
        account.id,
      ).run();
    } else {
      await env.DB.prepare("UPDATE accounts SET plan='paid', updated=? WHERE id=?")
        .bind(now, account.id).run();
    }
    effectiveAccount = await env.DB.prepare('SELECT * FROM accounts WHERE id=?').bind(account.id).first();
  }

  await env.DB.prepare('UPDATE sites SET account_id=?, plan=?, revision=revision+1 WHERE slug=?')
    .bind(account.id, nextAccountPlan, site.slug).run();
  if (promoteFromSite) {
    await env.DB.prepare("UPDATE sites SET plan='paid', revision=revision+1 WHERE account_id=? AND slug<>?")
      .bind(account.id, site.slug).run();
  }

  const updatedSite = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(site.slug).first();
  const sites = await listAccountSites(env, account.id);
  return json({
    site: await sitePayload(updatedSite, env, effectiveAccount),
    account: await accountPayload(env, effectiveAccount, { sites }),
    sites,
  });
}

async function rotateAccountSiteToken(env, account, slug) {
  if (!SLUG_RE.test(slug)) throw new Problem(404, 'Site not found in this account.');
  const site = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND account_id=?')
    .bind(slug, account.id).first();
  if (!site) throw new Problem(404, 'Site not found in this account.');
  if (site.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
  const token = randomHex(32);
  const tokenHash = await sha256Hex(token);
  await env.DB.prepare('UPDATE sites SET token_hash=?, revision=revision+1 WHERE slug=? AND account_id=?')
    .bind(tokenHash, slug, account.id).run();
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=?').bind(slug).first();
  return json({ token, site: await sitePayload(updated, env, account) });
}

async function deleteAccountSite(env, account, slug) {
  if (!SLUG_RE.test(slug)) throw new Problem(404, 'Site not found in this account.');
  const site = await env.DB.prepare('SELECT slug FROM sites WHERE slug=? AND account_id=?')
    .bind(slug, account.id).first();
  if (!site) throw new Problem(404, 'Site not found in this account.');
  await env.DB.prepare('DELETE FROM uploads WHERE slug=?').bind(slug).run();
  await env.DB.prepare('DELETE FROM sites WHERE slug=? AND account_id=?').bind(slug, account.id).run();
  const sites = await listAccountSites(env, account.id);
  return json({
    ok: true,
    account: await accountPayload(env, account, { sites }),
    sites,
  });
}

async function renameSite(request, env, site, account) {
  const body = await parseJsonBody(request, 4096);
  if (planFor(site, account) !== 'paid') {
    throw new Problem(403, 'Custom site addresses require the Paid plan.');
  }
  const slug = body.slug;
  if (typeof slug !== 'string') throw new Problem(400, 'Enter a valid site address.');
  if (slug === site.slug) return json(await sitePayload(site, env, account));
  if (!SLUG_RE.test(slug) || RESERVED_SLUG_RE.test(slug)) {
    throw new Problem(400, 'Use 3–32 lowercase letters, numbers, or internal hyphens (starting with a letter), and avoid reserved names.');
  }
  try {
    const result = await env.DB.prepare('UPDATE sites SET slug=?,revision=revision+1 WHERE slug=? AND token_hash=?')
      .bind(slug, site.slug, site.token_hash).run();
    if (!result.meta.changes) throw new Problem(409, 'Please reconnect.');
  } catch (error) {
    if (error instanceof Problem) throw error;
    if (/unique/i.test(error?.message ?? '')) {
      throw new Problem(409, 'That address is already taken. Try another.');
    }
    throw error;
  }
  await env.DB.prepare('UPDATE uploads SET slug=? WHERE slug=?').bind(slug, site.slug).run();
  const updated = await env.DB.prepare('SELECT * FROM sites WHERE slug=? AND token_hash=?')
    .bind(slug, site.token_hash).first();
  return json(await sitePayload(updated, env, account));
}

async function publish(request, env, build, site, account, preview) {
  const meta = metadata(request);
  const plan = planFor(site, account);
  const limits = limitsFor(plan);
  if (site.delisted && meta.listed) throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to publish.');
  if (request.headers.get('Content-Type') !== 'application/zip') throw new Problem(415, 'Expected a ZIP.');
  await claimBuildSlot(env, site, limits);

  const bytes = await readLimited(request, Math.min(limits.uploadLimit, DIRECT_LIMIT_MAX));
  const sourceIndex = indexZip(bytes, limits.maxFiles);
  validateFolders(sourceIndex, meta.folders);
  const themeJson = plan === 'paid' ? JSON.stringify(extractThemeFromZip(bytes, sourceIndex)) : '{}';

  const id = crypto.randomUUID();
  const url = siteURL(env, preview ? id : site.slug, preview);
  const { output, files } = await render(build, url, bytes, meta.title, plan, limits);
  const folderLinks = buildFolderLinks(files, meta.folders);
  const now = Date.now();
  // Insert a GC candidate before writing to R2. Only the final conditional pointer swap makes it public.
  await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?)').bind(id, now, JSON.stringify(files)).run();
  await env.FILES.put(id, output);
  await commitSnapshotPointer(env, site, meta, id, folderLinks, themeJson, preview, now);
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
  const limits = limitsFor(planFor(site, account));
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

  const limits = limitsFor(planFor(site, account));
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

  const plan = planFor(site, account);
  const limits = limitsFor(plan);
  if (site.delisted && meta.listed) throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to publish.');
  await claimBuildSlot(env, site, limits);

  const r2Key = `uploads/${uploadId}`;
  const mp = env.FILES.resumeMultipartUpload(r2Key, row.r2_upload_id);
  let completed = false;
  try {
    await mp.complete(normalizedParts);
    completed = true;

    const head = await env.FILES.head(r2Key);
    if (!head) throw new Problem(400, 'Uploaded archive not found.');
    if (head.size > limits.uploadLimit) {
      throw new Problem(413, `Expected a ZIP of at most ${limits.uploadLimit} bytes.`);
    }

    const sourceIndex = await indexZipFromR2(env.FILES, r2Key, head.size, limits.maxFiles);
    validateFolders(sourceIndex, meta.folders);

    let themeJson = '{}';
    if (plan === 'paid') {
      const themeEntry = sourceIndex['langscape-theme.json'];
      if (themeEntry) {
        if (themeEntry[1] > 32_768) throw new Problem(400, 'Theme configuration is too large.');
        const themeBytes = await readZipEntryFromR2(env.FILES, r2Key, themeEntry, 32_768);
        themeJson = JSON.stringify(parseThemeBytes(themeBytes));
      } else {
        themeJson = JSON.stringify(normalizeStoredTheme(null));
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

    const folderLinks = buildFolderLinks(files, meta.folders);
    await commitSnapshotPointer(env, site, meta, snapshotId, folderLinks, themeJson, preview, now);
    return json({ url });
  } finally {
    if (!completed) await mp.abort().catch(() => {});
    await env.FILES.delete(r2Key).catch(() => {});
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

async function findSiteForBilling(env, { subscriptionId, customerId, slug }) {
  if (subscriptionId) {
    const bySub = await env.DB.prepare('SELECT * FROM sites WHERE stripe_subscription_id=?')
      .bind(subscriptionId).first();
    if (bySub) return bySub;
  }
  if (customerId) {
    const byCustomer = await env.DB.prepare('SELECT * FROM sites WHERE stripe_customer_id=?')
      .bind(customerId).first();
    if (byCustomer) return byCustomer;
  }
  if (slug) {
    const bySlug = await env.DB.prepare('SELECT * FROM sites WHERE slug=?')
      .bind(slug).first();
    if (bySlug) return bySlug;
  }
  return null;
}

async function createAccountBillingCheckout(request, env, account, stripeFetch) {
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
    fetchFn: stripeFetch,
  });
  return json({ url: session.url });
}

async function createAccountBillingPortal(env, account, stripeFetch) {
  const session = await createPortalSession(env, {
    customerId: account.stripe_customer_id || '',
    fetchFn: stripeFetch,
  });
  return json({ url: session.url });
}

async function createBillingCheckout(request, env, site, account, stripeFetch) {
  if (account) return await createAccountBillingCheckout(request, env, account, stripeFetch);
  const body = await parseJsonBody(request, 4096);
  const interval = body.interval;
  if (interval !== 'month' && interval !== 'year') {
    throw new Problem(400, 'Choose a monthly or yearly billing interval.');
  }
  if (planFor(site) === 'paid' && site.stripe_customer_id && isActiveSubscriptionStatus(site.billing_status)) {
    throw new Problem(409, 'This site already has an active subscription. Use Manage subscription to change or cancel it.');
  }
  const session = await createCheckoutSession(env, {
    slug: site.slug,
    interval,
    customerId: site.stripe_customer_id || undefined,
    fetchFn: stripeFetch,
  });
  return json({ url: session.url });
}

async function createBillingPortal(env, site, account, stripeFetch) {
  if (account) return await createAccountBillingPortal(env, account, stripeFetch);
  const session = await createPortalSession(env, {
    customerId: site.stripe_customer_id || '',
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
  await env.DB.prepare('UPDATE sites SET plan=?, revision=revision+1 WHERE account_id=?')
    .bind(nextPlan, account.id).run();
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
  await env.DB.prepare("UPDATE sites SET plan='free', revision=revision+1 WHERE account_id=?")
    .bind(account.id).run();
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
      const slug = typeof obj.metadata?.slug === 'string' && obj.metadata.slug
        ? obj.metadata.slug
        : (typeof obj.client_reference_id === 'string' && !obj.client_reference_id.startsWith('acct_')
          ? obj.client_reference_id
          : '');

      let account = await findAccountForBilling(env, { subscriptionId, customerId, accountId });
      const site = account ? null : await findSiteForBilling(env, { subscriptionId, customerId, slug });
      if (!account && site?.account_id) {
        account = await loadSiteAccount(env, site);
      }

      if (account) {
        await applyAccountBillingCheckout(env, account, obj, subscriptionId, customerId, eventCreatedMs, now);
      } else if (site) {
        const paid = obj.payment_status === 'paid' || obj.payment_status === 'no_payment_required';
        const interval = obj.metadata?.interval === 'month' || obj.metadata?.interval === 'year'
          ? obj.metadata.interval
          : (site.billing_interval || '');
        const isStale = Number(site.billing_updated || 0) > eventCreatedMs && Boolean(site.stripe_subscription_id);
        const alreadyTrackedSub = Boolean(subscriptionId && site.stripe_subscription_id === subscriptionId && site.billing_status && site.billing_status !== 'incomplete');
        const nextPlan = (isStale || alreadyTrackedSub) ? planFor(site) : (paid ? 'paid' : planFor(site));
        const nextStatus = (isStale || alreadyTrackedSub) ? (site.billing_status || '') : (paid ? 'active' : (site.billing_status || 'incomplete'));
        const nextUpdated = Math.max(Number(site.billing_updated || 0), eventCreatedMs);
        await env.DB.prepare(`UPDATE sites SET plan=?, stripe_customer_id=?, stripe_subscription_id=?,
          billing_status=?, billing_interval=?, billing_updated=?, revision=revision+1 WHERE slug=?`)
          .bind(
            nextPlan,
            customerId || site.stripe_customer_id || null,
            subscriptionId || site.stripe_subscription_id || null,
            nextStatus,
            interval,
            nextUpdated,
            site.slug,
          ).run();
      }
    }
  } else if (event.type === 'customer.subscription.created' || event.type === 'customer.subscription.updated') {
    const details = extractSubscriptionDetails(obj);
    let account = await findAccountForBilling(env, details);
    const site = account ? null : await findSiteForBilling(env, details);
    if (!account && site?.account_id) {
      account = await loadSiteAccount(env, site);
    }

    if (account) {
      await applyAccountSubscriptionUpdate(env, account, details, eventCreatedMs, now);
    } else if (site) {
      const isDifferentSub = Boolean(site.stripe_subscription_id && details.subscriptionId &&
        site.stripe_subscription_id !== details.subscriptionId);
      const nextPlan = planForSubscriptionStatus(details.status, site.plan);
      const isStale = Number(site.billing_updated || 0) > eventCreatedMs && Boolean(site.stripe_subscription_id);
      const ignoreOldCancel = isDifferentSub && nextPlan === 'free' && planFor(site) === 'paid';
      if (!isStale && !ignoreOldCancel) {
        await env.DB.prepare(`UPDATE sites SET plan=?, stripe_customer_id=?, stripe_subscription_id=?,
          billing_status=?, billing_interval=?, billing_period_end=?, billing_cancel_at_period_end=?,
          billing_updated=?, revision=revision+1 WHERE slug=?`)
          .bind(
            nextPlan,
            details.customerId || site.stripe_customer_id || null,
            details.subscriptionId || site.stripe_subscription_id || null,
            details.status,
            details.interval || site.billing_interval || '',
            details.periodEnd || Number(site.billing_period_end || 0),
            details.cancelAtPeriodEnd,
            Math.max(Number(site.billing_updated || 0), eventCreatedMs),
            site.slug,
          ).run();
      }
    }
  } else if (event.type === 'customer.subscription.deleted') {
    const details = extractSubscriptionDetails(obj);
    let account = await findAccountForBilling(env, details);
    const site = account ? null : await findSiteForBilling(env, details);
    if (!account && site?.account_id) {
      account = await loadSiteAccount(env, site);
    }

    if (account) {
      await applyAccountSubscriptionDelete(env, account, details, eventCreatedMs, now);
    } else if (site && (!site.stripe_subscription_id || !details.subscriptionId || site.stripe_subscription_id === details.subscriptionId)) {
      const isStale = Number(site.billing_updated || 0) > eventCreatedMs;
      if (!isStale) {
        await env.DB.prepare(`UPDATE sites SET plan='free', stripe_customer_id=?, billing_status='canceled',
          billing_period_end=?, billing_cancel_at_period_end=0, billing_updated=?, revision=revision+1 WHERE slug=?`)
          .bind(
            details.customerId || site.stripe_customer_id || null,
            details.periodEnd || Number(site.billing_period_end || 0),
            Math.max(Number(site.billing_updated || 0), eventCreatedMs),
            site.slug,
          ).run();
      }
    }
  }

  await env.DB.prepare('INSERT OR IGNORE INTO stripe_events(id,type,created) VALUES (?,?,?)')
    .bind(event.id, event.type, now).run();
  return json({ received: true });
}

export async function serve(request, env, build, externalFetch = fetch) {
  try {
    const url = new URL(request.url);
    if (!isServiceOrigin(url.origin, env)) return await readSite(request, env);
    const path = url.pathname;
    if (request.method === 'GET' && (path === '/' || path === '/catalogue')) return await directory(url, env);
    if (request.method === 'GET' && (path === '/privacy' || path === '/terms')) return legalPage(path, env);
    if (request.method === 'GET' && (path === '/billing/success' || path === '/billing/cancel' || path === '/billing/return')) {
      return billingLandingPage(path);
    }

    const authMatch = /^\/auth\/(google|discord)\/(start|callback)$/.exec(path);
    if (request.method === 'GET' && authMatch) {
      const [, provider, action] = authMatch;
      const primaryOrigin = parseOrigin(env.CATALOGUE_ORIGIN);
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
    if (request.method === 'POST' && path === '/api/claim') return await claimSite(request, env);
    if (request.method === 'POST' && path === '/api/billing/webhook') return await handleStripeWebhook(request, env);

    // Account-scoped API endpoints
    if (path === '/api/account' || path.startsWith('/api/account/')) {
      if (request.method === 'POST' && path === '/api/account/logout') {
        await revokeAccountSession(request, env);
        return json({ ok: true });
      }
      const account = await authenticateAccount(request, env);
      if (request.method === 'GET' && path === '/api/account') {
        const sites = await listAccountSites(env, account.id);
        return json({ account: await accountPayload(env, account, { sites }), sites });
      }
      if (request.method === 'POST' && path === '/api/account/link-provider') {
        const body = await parseJsonBody(request, 4096);
        return json(await createProviderLinkToken(env, account.id, body.provider));
      }
      if (request.method === 'POST' && path === '/api/account/sites') {
        return await createAccountSite(env, account);
      }
      if (request.method === 'POST' && path === '/api/account/sites/link') {
        return await linkSiteToAccount(request, env, account);
      }
      if (request.method === 'POST' && path === '/api/account/billing/checkout') {
        return await createAccountBillingCheckout(request, env, account, externalFetch);
      }
      if (request.method === 'POST' && path === '/api/account/billing/portal') {
        return await createAccountBillingPortal(env, account, externalFetch);
      }
      const siteTokenMatch = /^\/api\/account\/sites\/([^/]+)\/token$/.exec(path);
      if (request.method === 'POST' && siteTokenMatch) {
        return await rotateAccountSiteToken(env, account, decodeURIComponent(siteTokenMatch[1]));
      }
      const siteDeleteMatch = /^\/api\/account\/sites\/([^/]+)$/.exec(path);
      if (request.method === 'DELETE' && siteDeleteMatch) {
        return await deleteAccountSite(env, account, decodeURIComponent(siteDeleteMatch[1]));
      }
      return json({ error: 'Unknown endpoint.' }, 404);
    }

    const { site, account } = await owner(request, env);
    if (path === '/api/site') {
      if (request.method === 'GET') return json(await sitePayload(site, env, account));
      if (request.method === 'PATCH') return await renameSite(request, env, site, account);
      if (request.method === 'DELETE') {
        const result = await env.DB.prepare(`UPDATE sites SET live=NULL,preview=NULL,listed=0,revision=revision+1
          WHERE slug=? AND token_hash=?`).bind(site.slug, site.token_hash).run();
        if (!result.meta.changes) throw new Problem(409, 'Please reconnect.');
        return json({ ok: true });
      }
    }
    if (request.method === 'POST' && path === '/api/billing/checkout') {
      return await createBillingCheckout(request, env, site, account, externalFetch);
    }
    if (request.method === 'POST' && path === '/api/billing/portal') {
      return await createBillingPortal(env, site, account, externalFetch);
    }
    if (request.method === 'POST' && ['/api/publish', '/api/preview'].includes(path)) {
      return await publish(request, env, build, site, account, path === '/api/preview');
    }
    if (request.method === 'POST' && path === '/api/uploads') {
      return await createUpload(request, env, site, account);
    }
    const uploadMatch = /^\/api\/uploads\/([^/]+)\/([^/]+)$/.exec(path);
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

  await env.DB.prepare('DELETE FROM claims WHERE created<?').bind(now - DAY).run();
  await env.DB.prepare('DELETE FROM stripe_events WHERE created<?').bind(now - 30 * DAY).run();
  await env.DB.prepare('DELETE FROM oauth_states WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM auth_codes WHERE expires<?').bind(now).run();
  await env.DB.prepare('DELETE FROM account_sessions WHERE expires<?').bind(now).run();
}
