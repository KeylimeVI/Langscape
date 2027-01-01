import { Problem } from './archive.mjs';
import {
  ATREIDES_ORBIT_BTN_CSS,
  ATREIDES_SAND_CANVAS_HTML,
  ATREIDES_SAND_CANVAS_JS,
  ATREIDES_SAND_HAZE_CSS,
  ATREIDES_SAND_TOKENS_DARK_CSS,
  lamAlifSvg,
  orbitButtonSvg,
} from './brand-mark.mjs';
import { siteURL } from './reader.mjs';
import { billingPayload } from './stripe.mjs';
import { ATREIDES_FONT_FACES_CSS, ATREIDES_FONT_PRELOADS } from './ui-fonts.mjs';

export const MAX_FREE_SITES = 1;
export const MAX_PRO_SITES = 10;
export const SESSION_PREFIX = 'lsa_';
export const WEB_SESSION_PREFIX = 'lsw_';
export const WEB_SESSION_COOKIE = 'langscape_web_session';

const STATE_TTL_MS = 15 * 60 * 1000;
const AUTH_CODE_TTL_MS = 10 * 60 * 1000;
const LINK_TOKEN_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000;
const WEB_SESSION_TTL_MS = 30 * 24 * 60 * 60 * 1000;
const OAUTH_COOKIE_NAME = 'langscape_oauth_state';
const PROVIDERS = new Set(['google', 'discord']);
const HEX_64_RE = /^[a-f0-9]{64}$/;
const WEB_TOKEN_RE = /^lsw_[a-f0-9]{64}$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

const ATREIDES_BASE_CSS = `
${ATREIDES_FONT_FACES_CSS}
:root{color-scheme:dark;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;${ATREIDES_SAND_TOKENS_DARK_CSS}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;background:#050607;color:#d3cec3;line-height:1.65;-webkit-font-smoothing:antialiased;
background-image:radial-gradient(ellipse 72% 46rem at 24% 0%,#090a0b,#050607 52%,transparent 86%),radial-gradient(ellipse 52% 38rem at 82% 8%,rgba(18,34,28,.38),transparent 74%),radial-gradient(ellipse 82% 38rem at 28% 100%,var(--sand-floor),transparent 76%);background-attachment:fixed}
body::before{content:"";position:fixed;inset:0 0 auto;height:2px;z-index:60;pointer-events:none;background:linear-gradient(90deg,#1b342b 0%,rgba(196,176,139,.65) 22%,#e4d7bc 50%,rgba(196,176,139,.65) 78%,#1b342b 100%)}
main{position:relative;z-index:1}
${ATREIDES_SAND_HAZE_CSS}
a:not(.cta){position:relative;color:#c4b08b;text-decoration:none;transition:color .28s ease}
a:not(.cta)::after{content:"";position:absolute;bottom:-2px;left:0;right:0;margin-inline:auto;width:0;height:3px;pointer-events:none;background:linear-gradient(90deg,transparent,#e4d7bc,transparent) center/100% 1px no-repeat,radial-gradient(ellipse 48% 100% at 50% 50%,rgba(228,215,188,.34) 0%,transparent 100%);transition:width .35s ease}
a:not(.cta):is(:hover,:focus-visible){color:#e4d7bc;text-decoration:none}
a:not(.cta):is(:hover,:focus-visible)::after{width:100%}
.kicker{display:inline-flex;align-items:center;gap:8px}
.kicker svg{color:#c4b08b;flex:0 0 auto}
code{font-family:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace;font-size:.9em;background:#0f1112;border:1px solid rgba(196,176,139,.18);padding:1px 5px;border-radius:2px;color:#e4d7bc}
${ATREIDES_ORBIT_BTN_CSS}
`;

function escapeHtml(value) {
  return String(value ?? '').replace(/[&<>"']/g, ch => ENTITIES[ch]);
}

function randomHex(byteLength) {
  const bytes = crypto.getRandomValues(new Uint8Array(byteLength));
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function base64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

async function sha256Bytes(text) {
  return new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text)));
}

export async function sha256Hex(text) {
  const bytes = await sha256Bytes(text);
  return Array.from(bytes, byte => byte.toString(16).padStart(2, '0')).join('');
}

function constantTimeEqual(a, b) {
  if (typeof a !== 'string' || typeof b !== 'string' || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

function normalizeEmail(value) {
  if (typeof value !== 'string') return '';
  const trimmed = value.trim().toLowerCase();
  if (!trimmed || trimmed.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return '';
  return trimmed;
}

function normalizeDisplayName(value) {
  if (typeof value !== 'string') return '';
  return value.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 80);
}

function parseCookies(header) {
  const out = Object.create(null);
  if (typeof header !== 'string' || !header) return out;
  for (const part of header.split(';')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const val = part.slice(eq + 1).trim();
    if (key) out[key] = val;
  }
  return out;
}

function providerConfig(env, provider) {
  if (provider === 'google') {
    const clientId = typeof env?.GOOGLE_CLIENT_ID === 'string' ? env.GOOGLE_CLIENT_ID.trim() : '';
    const clientSecret = typeof env?.GOOGLE_CLIENT_SECRET === 'string' ? env.GOOGLE_CLIENT_SECRET.trim() : '';
    return {
      configured: Boolean(clientId && clientSecret),
      clientId,
      clientSecret,
      authorizeUrl: 'https://accounts.google.com/o/oauth2/v2/auth',
      tokenUrl: 'https://oauth2.googleapis.com/token',
      userInfoUrl: 'https://openidconnect.googleapis.com/v1/userinfo',
      scope: 'openid email profile',
      extraAuthorizeParams: { prompt: 'select_account' },
    };
  }
  if (provider === 'discord') {
    const clientId = typeof env?.DISCORD_CLIENT_ID === 'string' ? env.DISCORD_CLIENT_ID.trim() : '';
    const clientSecret = typeof env?.DISCORD_CLIENT_SECRET === 'string' ? env.DISCORD_CLIENT_SECRET.trim() : '';
    return {
      configured: Boolean(clientId && clientSecret),
      clientId,
      clientSecret,
      authorizeUrl: 'https://discord.com/oauth2/authorize',
      tokenUrl: 'https://discord.com/api/oauth2/token',
      userInfoUrl: 'https://discord.com/api/v10/users/@me',
      scope: 'identify email',
      extraAuthorizeParams: {},
    };
  }
  return null;
}

export function configuredAuthProviders(env) {
  return {
    google: Boolean(providerConfig(env, 'google')?.configured),
    discord: Boolean(providerConfig(env, 'discord')?.configured),
    origin: String(env?.CATALOGUE_ORIGIN || '').replace(/\/$/, ''),
  };
}

export function siteLimitForPlan(plan) {
  return plan === 'paid' ? MAX_PRO_SITES : MAX_FREE_SITES;
}

export function hasActiveProGrant(account, now = Date.now()) {
  const until = Number(account?.pro_granted_until || 0);
  return Number.isSafeInteger(until) && until > now;
}

export function effectivePlanFor(account, now = Date.now()) {
  if (!account) return 'free';
  return account.plan === 'paid' || hasActiveProGrant(account, now) ? 'paid' : 'free';
}

export function extractSessionToken(request) {
  const match = /^Bearer (lsa_[a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '');
  return match ? match[1] : null;
}

function webSessionCookieHeader(origin, value, maxAgeSeconds) {
  const secure = String(origin || '').startsWith('https://') ? '; Secure' : '';
  return `${WEB_SESSION_COOKIE}=${value}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${maxAgeSeconds}${secure}`;
}

export function clearWebSessionCookie(env) {
  const origin = String(env?.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  return webSessionCookieHeader(origin, '', 0);
}

export async function createWebSession(env, { accountId = null, siteSlug = null } = {}) {
  if (!accountId) throw new Problem(401, 'Sign in to your Langscape account to continue.');
  const token = `${WEB_SESSION_PREFIX}${randomHex(32)}`;
  const tokenHash = await sha256Hex(token);
  const now = Date.now();
  await env.DB.prepare(
    'INSERT INTO web_sessions(token_hash, account_id, site_slug, created, last_used, expires) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(tokenHash, accountId, siteSlug, now, now, now + WEB_SESSION_TTL_MS).run();
  const origin = String(env?.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  return {
    token,
    cookie: webSessionCookieHeader(origin, token, Math.floor(WEB_SESSION_TTL_MS / 1000)),
  };
}

export async function authenticateWebSession(request, env) {
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const raw = cookies[WEB_SESSION_COOKIE] || '';
  if (!WEB_TOKEN_RE.test(raw)) return null;
  const tokenHash = await sha256Hex(raw);
  const now = Date.now();
  const session = await env.DB.prepare('SELECT * FROM web_sessions WHERE token_hash = ?')
    .bind(tokenHash).first();
  if (!session || Number(session.expires) <= now) {
    if (session) {
      await env.DB.prepare('DELETE FROM web_sessions WHERE token_hash = ?').bind(tokenHash).run().catch(() => {});
    }
    return null;
  }
  await env.DB.prepare('UPDATE web_sessions SET last_used = ?, expires = ? WHERE token_hash = ?')
    .bind(now, now + WEB_SESSION_TTL_MS, tokenHash).run();
  if (!session.account_id) {
    await env.DB.prepare('DELETE FROM web_sessions WHERE token_hash = ?').bind(tokenHash).run().catch(() => {});
    return null;
  }
  const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?')
    .bind(session.account_id).first();
  if (!account) return null;
  return { kind: 'account', account, siteSlug: session.site_slug || '', tokenHash };
}

export async function revokeWebSession(request, env) {
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const raw = cookies[WEB_SESSION_COOKIE] || '';
  if (WEB_TOKEN_RE.test(raw)) {
    const tokenHash = await sha256Hex(raw);
    await env.DB.prepare('DELETE FROM web_sessions WHERE token_hash = ?').bind(tokenHash).run().catch(() => {});
  }
  return clearWebSessionCookie(env);
}

export function assertWebCsrf(request, env) {
  if (request.headers.get('X-Langscape-Web') !== '1') {
    throw new Problem(403, 'Missing web request verification header.');
  }
  const originHeader = request.headers.get('Origin') || '';
  if (!originHeader) {
    throw new Problem(403, 'Missing request origin.');
  }
  const allowed = [env?.CATALOGUE_ORIGIN, env?.LEGACY_CATALOGUE_ORIGIN]
    .filter(Boolean)
    .map(v => { try { return new URL(v).origin; } catch { return ''; } })
    .filter(Boolean);
  if (!allowed.includes(originHeader)) {
    throw new Problem(403, 'Cross-origin request rejected.');
  }
}

export async function createAuthCodeForAccount(env, accountId) {
  const authCode = randomHex(32);
  const authCodeHash = await sha256Hex(authCode);
  const now = Date.now();
  await env.DB.prepare(
    'INSERT INTO auth_codes(code_hash, account_id, created, expires) VALUES (?, ?, ?, ?)'
  ).bind(authCodeHash, accountId, now, now + AUTH_CODE_TTL_MS).run();
  return authCode;
}

export async function authenticateAccount(request, env) {
  const token = extractSessionToken(request);
  if (!token) throw new Problem(401, 'Sign in to your Langscape account to continue.');
  const hash = await sha256Hex(token);
  const now = Date.now();
  const row = await env.DB.prepare(
    `SELECT a.*, s.expires AS session_expires
     FROM account_sessions s
     JOIN accounts a ON a.id = s.account_id
     WHERE s.token_hash = ?`
  ).bind(hash).first();
  if (!row || Number(row.session_expires) <= now) {
    if (row) {
      await env.DB.prepare('DELETE FROM account_sessions WHERE token_hash = ?').bind(hash).run().catch(() => {});
    }
    throw new Problem(401, 'Your sign-in session expired. Please sign in again.');
  }
  await env.DB.prepare('UPDATE account_sessions SET last_used = ?, expires = ? WHERE token_hash = ?')
    .bind(now, now + SESSION_TTL_MS, hash).run();
  return row;
}

export async function revokeAccountSession(request, env) {
  const token = extractSessionToken(request);
  if (!token) throw new Problem(401, 'Sign in to your Langscape account to continue.');
  const hash = await sha256Hex(token);
  await env.DB.prepare('DELETE FROM account_sessions WHERE token_hash = ?').bind(hash).run();
}

export async function listAccountProviders(env, accountId) {
  const { results } = await env.DB.prepare(
    'SELECT provider FROM account_identities WHERE account_id = ? ORDER BY provider'
  ).bind(accountId).all();
  return results.map(row => row.provider);
}

export async function listAccountSites(env, accountId) {
  const { results } = await env.DB.prepare(
    'SELECT slug, title, live, listed, updated, vault_manifest, source_key FROM sites WHERE account_id = ? ORDER BY updated DESC, slug ASC'
  ).bind(accountId).all();
  return results.map(row => {
    let hasManifest = false;
    if (typeof row.vault_manifest === 'string' && row.vault_manifest.length > 2) {
      try {
        const parsed = JSON.parse(row.vault_manifest);
        hasManifest = Boolean(
          (Array.isArray(parsed?.notes) && parsed.notes.length) ||
          (Array.isArray(parsed?.folders) && parsed.folders.length) ||
          (Array.isArray(parsed?.views) && parsed.views.length),
        );
      } catch {
        hasManifest = false;
      }
    }
    return {
      slug: row.slug,
      url: siteURL(env, row.slug),
      title: row.title || row.slug,
      published: Boolean(row.live),
      listed: Boolean(row.listed),
      updated: Number(row.updated || 0),
      hasManifest,
      hasSource: Boolean(row.source_key),
    };
  });
}

export async function countAccountSites(env, accountId) {
  const row = await env.DB.prepare('SELECT COUNT(*) AS count FROM sites WHERE account_id = ?')
    .bind(accountId).first();
  return Number(row?.count || 0);
}

export async function accountPayload(env, account, { sites, providers } = {}) {
  const now = Date.now();
  const plan = effectivePlanFor(account, now);
  const proGrantedUntil = hasActiveProGrant(account, now) ? Number(account.pro_granted_until) : 0;
  const [resolvedProviders, siteCount] = await Promise.all([
    providers ? Promise.resolve(providers) : listAccountProviders(env, account.id),
    sites ? Promise.resolve(sites.length) : countAccountSites(env, account.id),
  ]);
  return {
    id: account.id,
    email: account.email || '',
    displayName: account.display_name || account.email || 'Langscape user',
    providers: resolvedProviders,
    plan,
    proGrantedUntil,
    siteCount,
    siteLimit: siteLimitForPlan(plan),
    billing: billingPayload(account, env),
  };
}

export async function createProviderLinkToken(env, accountId, provider, flow = 'obsidian') {
  if (!PROVIDERS.has(provider)) throw new Problem(400, 'Unsupported sign-in provider.');
  const cfg = providerConfig(env, provider);
  if (!cfg?.configured) throw new Problem(503, `${provider === 'google' ? 'Google' : 'Discord'} sign-in is not configured on this server yet.`);
  const linkToken = `link_${randomHex(24)}`;
  const now = Date.now();
  const normalizedFlow = flow === 'web' ? 'web' : 'obsidian';
  await env.DB.prepare(
    'INSERT INTO oauth_states(state, provider, code_verifier, account_id, flow, created, expires) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(linkToken, provider, 'link-intent', accountId, normalizedFlow, now, now + LINK_TOKEN_TTL_MS).run();
  const origin = env.CATALOGUE_ORIGIN.replace(/\/$/, '');
  const flowSuffix = normalizedFlow === 'web' ? '&flow=web' : '';
  return { url: `${origin}/auth/${provider}/start?link=${encodeURIComponent(linkToken)}${flowSuffix}` };
}

function oauthCookieHeader(origin, value, maxAgeSeconds) {
  const secure = origin.startsWith('https://') ? '; Secure' : '';
  return `${OAUTH_COOKIE_NAME}=${value}; HttpOnly; SameSite=Lax; Path=/auth/; Max-Age=${maxAgeSeconds}${secure}`;
}

export async function startOAuth(request, env, provider) {
  if (!PROVIDERS.has(provider)) return htmlNoticePage('Unsupported sign-in provider', 'Use Google or Discord to sign in to Langscape.', 400);
  const cfg = providerConfig(env, provider);
  const label = provider === 'google' ? 'Google' : 'Discord';
  if (!cfg?.configured) {
    return htmlNoticePage(`${label} sign-in unavailable`, `${label} sign-in is not configured on this server yet.`, 503);
  }

  const origin = env.CATALOGUE_ORIGIN.replace(/\/$/, '');
  const url = new URL(request.url);
  const linkToken = url.searchParams.get('link') || '';
  const rawFlow = url.searchParams.get('flow');
  let flow = rawFlow === 'web' || rawFlow === 'catalogue' || rawFlow === 'admin' ? rawFlow : 'obsidian';
  let linkAccountId = null;
  if (linkToken) {
    const now = Date.now();
    const row = await env.DB.prepare(
      "SELECT account_id, flow, expires FROM oauth_states WHERE state = ? AND provider = ? AND code_verifier = 'link-intent'"
    ).bind(linkToken, provider).first();
    if (!row || Number(row.expires) <= now || !row.account_id) {
      return htmlNoticePage('Link expired', 'This account-linking link has expired. Return to Obsidian and try again.', 400);
    }
    const consumed = await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(linkToken).run();
    if (!consumed.meta.changes) {
      return htmlNoticePage('Link expired', 'This account-linking link has already been used. Return to Obsidian and try again.', 400);
    }
    linkAccountId = row.account_id;
    if (row.flow === 'web') flow = 'web';
  }

  const state = randomHex(32);
  const codeVerifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const codeChallenge = base64Url(await sha256Bytes(codeVerifier));
  const now = Date.now();

  await env.DB.prepare(
    'INSERT INTO oauth_states(state, provider, code_verifier, account_id, flow, created, expires) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).bind(state, provider, codeVerifier, linkAccountId, flow, now, now + STATE_TTL_MS).run();

  const redirectUri = `${origin}/auth/${provider}/callback`;
  const authUrl = new URL(cfg.authorizeUrl);
  authUrl.searchParams.set('client_id', cfg.clientId);
  authUrl.searchParams.set('redirect_uri', redirectUri);
  authUrl.searchParams.set('response_type', 'code');
  authUrl.searchParams.set('scope', cfg.scope);
  authUrl.searchParams.set('state', state);
  authUrl.searchParams.set('code_challenge', codeChallenge);
  authUrl.searchParams.set('code_challenge_method', 'S256');
  for (const [k, v] of Object.entries(cfg.extraAuthorizeParams)) {
    authUrl.searchParams.set(k, v);
  }

  return new Response(null, {
    status: 302,
    headers: {
      Location: authUrl.toString(),
      'Set-Cookie': oauthCookieHeader(origin, state, Math.floor(STATE_TTL_MS / 1000)),
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    },
  });
}

async function fetchProviderIdentity(cfg, provider, code, codeVerifier, redirectUri, fetchFn) {
  let tokenRes;
  try {
    tokenRes = await fetchFn(cfg.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Accept: 'application/json',
      },
      body: new URLSearchParams({
        grant_type: 'authorization_code',
        code,
        client_id: cfg.clientId,
        client_secret: cfg.clientSecret,
        redirect_uri: redirectUri,
        code_verifier: codeVerifier,
      }).toString(),
    });
  } catch {
    throw new Problem(502, 'Could not reach the sign-in provider. Please try again.');
  }

  let tokenData;
  try {
    tokenData = await tokenRes.json();
  } catch {
    throw new Problem(502, 'The sign-in provider returned an invalid token response.');
  }
  const accessToken = typeof tokenData?.access_token === 'string' ? tokenData.access_token : '';
  if (!tokenRes.ok || !accessToken) {
    throw new Problem(502, 'Could not complete sign-in with the provider. Please try again.');
  }

  let userRes;
  try {
    userRes = await fetchFn(cfg.userInfoUrl, {
      method: 'GET',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        Accept: 'application/json',
      },
    });
  } catch {
    throw new Problem(502, 'Could not load your profile from the sign-in provider.');
  }

  let info;
  try {
    info = await userRes.json();
  } catch {
    throw new Problem(502, 'The sign-in provider returned an invalid profile response.');
  }
  if (!userRes.ok || !info || typeof info !== 'object') {
    throw new Problem(502, 'Could not verify your profile with the sign-in provider.');
  }

  if (provider === 'google') {
    const providerUserId = typeof info.sub === 'string' ? info.sub.trim() : '';
    if (!providerUserId) throw new Problem(502, 'Google did not return a user identifier.');
    const email = normalizeEmail(info.email);
    const emailVerified = info.email_verified === true && Boolean(email);
    const displayName = normalizeDisplayName(info.name || email);
    return { provider, providerUserId, email, emailVerified, displayName };
  }

  const providerUserId = typeof info.id === 'string' ? info.id.trim() : '';
  if (!providerUserId) throw new Problem(502, 'Discord did not return a user identifier.');
  const email = normalizeEmail(info.email);
  const emailVerified = info.verified === true && Boolean(email);
  const displayName = normalizeDisplayName(info.global_name || info.username || email);
  return { provider, providerUserId, email, emailVerified, displayName };
}

async function resolveOrCreateAccount(env, identity, linkAccountId) {
  const now = Date.now();
  const existingIdentity = await env.DB.prepare(
    'SELECT account_id FROM account_identities WHERE provider = ? AND provider_user_id = ?'
  ).bind(identity.provider, identity.providerUserId).first();

  if (existingIdentity) {
    if (linkAccountId && existingIdentity.account_id !== linkAccountId) {
      throw new Problem(409, 'This sign-in provider is already linked to a different Langscape account.');
    }
    await env.DB.prepare(
      'UPDATE account_identities SET email = ?, email_verified = ?, display_name = ? WHERE provider = ? AND provider_user_id = ?'
    ).bind(
      identity.email,
      identity.emailVerified ? 1 : 0,
      identity.displayName,
      identity.provider,
      identity.providerUserId,
    ).run();
    const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(existingIdentity.account_id).first();
    if (!account) throw new Problem(500, 'Account record not found.');
    if ((!account.email && identity.email) || (!account.email_verified && identity.emailVerified && account.email === identity.email)) {
      await env.DB.prepare(
        'UPDATE accounts SET email = COALESCE(NULLIF(email, \'\'), ?), email_verified = MAX(email_verified, ?), display_name = COALESCE(NULLIF(display_name, \'\'), ?), updated = ? WHERE id = ?'
      ).bind(identity.email || null, identity.emailVerified ? 1 : 0, identity.displayName, now, account.id).run();
    }
    return account.id;
  }

  let accountId = linkAccountId || null;

  // Auto-merge only when BOTH the incoming provider and the existing account have a verified email.
  if (!accountId && identity.email && identity.emailVerified) {
    const byEmail = await env.DB.prepare(
      'SELECT id FROM accounts WHERE email = ? AND email_verified = 1 LIMIT 1'
    ).bind(identity.email).first();
    if (byEmail) accountId = byEmail.id;
  }

  if (!accountId) {
    accountId = `acct_${randomHex(12)}`;
    await env.DB.prepare(
      `INSERT INTO accounts(id, email, email_verified, display_name, plan, created, updated)
       VALUES (?, ?, ?, ?, 'free', ?, ?)`
    ).bind(
      accountId,
      identity.email || null,
      identity.emailVerified ? 1 : 0,
      identity.displayName,
      now,
      now,
    ).run();
  } else {
    await env.DB.prepare(
      `UPDATE accounts
       SET email = COALESCE(NULLIF(email, ''), ?),
           email_verified = CASE WHEN email = ? OR email IS NULL OR email = '' THEN MAX(email_verified, ?) ELSE email_verified END,
           display_name = COALESCE(NULLIF(display_name, ''), ?),
           updated = ?
       WHERE id = ?`
    ).bind(
      identity.email || null,
      identity.email || null,
      identity.emailVerified ? 1 : 0,
      identity.displayName,
      now,
      accountId,
    ).run();
  }

  await env.DB.prepare(
    `INSERT INTO account_identities(provider, provider_user_id, account_id, email, email_verified, display_name, created)
     VALUES (?, ?, ?, ?, ?, ?, ?)`
  ).bind(
    identity.provider,
    identity.providerUserId,
    accountId,
    identity.email,
    identity.emailVerified ? 1 : 0,
    identity.displayName,
    now,
  ).run();

  return accountId;
}

export async function handleOAuthCallback(request, env, provider, fetchFn = fetch) {
  const origin = String(env?.CATALOGUE_ORIGIN || '').replace(/\/$/, '');
  const clearCookie = oauthCookieHeader(origin, '', 0);
  if (!PROVIDERS.has(provider)) {
    return htmlNoticePage('Unsupported sign-in provider', 'Use Google or Discord to sign in to Langscape.', 400, clearCookie);
  }
  const cfg = providerConfig(env, provider);
  const label = provider === 'google' ? 'Google' : 'Discord';
  if (!cfg?.configured) {
    return htmlNoticePage(`${label} sign-in unavailable`, `${label} sign-in is not configured on this server yet.`, 503, clearCookie);
  }

  const url = new URL(request.url);
  if (url.searchParams.get('error')) {
    return htmlNoticePage(
      'Sign-in canceled',
      `You canceled ${label} sign-in. You can close this tab and return to Obsidian anytime.`,
      200,
      clearCookie,
    );
  }

  const state = url.searchParams.get('state') || '';
  const code = url.searchParams.get('code') || '';
  const cookies = parseCookies(request.headers.get('Cookie') || '');
  const cookieState = cookies[OAUTH_COOKIE_NAME] || '';

  if (!HEX_64_RE.test(state) || !code || !constantTimeEqual(state, cookieState)) {
    return htmlNoticePage(
      'Sign-in session expired',
      'For your security, please return to Obsidian and start sign-in again.',
      400,
      clearCookie,
    );
  }

  const now = Date.now();
  const stateRow = await env.DB.prepare(
    'SELECT * FROM oauth_states WHERE state = ? AND provider = ?'
  ).bind(state, provider).first();
  if (!stateRow || Number(stateRow.expires) <= now || stateRow.code_verifier === 'link-intent') {
    await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(state).run().catch(() => {});
    return htmlNoticePage(
      'Sign-in session expired',
      'This sign-in request has expired. Please return to Obsidian and try again.',
      400,
      clearCookie,
    );
  }

  const deleted = await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(state).run();
  if (!deleted.meta.changes) {
    return htmlNoticePage(
      'Sign-in already completed',
      'This sign-in link was already used. Return to Obsidian or start a new sign-in.',
      400,
      clearCookie,
    );
  }

  try {
    const redirectUri = `${origin}/auth/${provider}/callback`;
    const identity = await fetchProviderIdentity(cfg, provider, code, stateRow.code_verifier, redirectUri, fetchFn);
    const accountId = await resolveOrCreateAccount(env, identity, stateRow.account_id || null);

    if (stateRow.flow === 'web' || stateRow.flow === 'catalogue' || stateRow.flow === 'admin') {
      const webSession = await createWebSession(env, { accountId });
      const targetPath = stateRow.flow === 'catalogue'
        ? '/catalogue'
        : stateRow.flow === 'admin'
          ? '/admin'
          : `/publish${stateRow.account_id ? `?linked=${encodeURIComponent(provider)}` : ''}`;
      const headers = new Headers({
        Location: `${origin}${targetPath}`,
        'Cache-Control': 'no-store',
        'Referrer-Policy': 'no-referrer',
      });
      headers.append('Set-Cookie', clearCookie);
      headers.append('Set-Cookie', webSession.cookie);
      return new Response(null, { status: 302, headers });
    }

    const authCode = randomHex(32);
    const authCodeHash = await sha256Hex(authCode);
    await env.DB.prepare(
      'INSERT INTO auth_codes(code_hash, account_id, created, expires) VALUES (?, ?, ?, ?)'
    ).bind(authCodeHash, accountId, now, now + AUTH_CODE_TTL_MS).run();

    const deepLink = `obsidian://langscape-auth?code=${encodeURIComponent(authCode)}&origin=${encodeURIComponent(origin)}`;
    return authCompletePage({
      providerLabel: label,
      displayName: identity.displayName || identity.email || '',
      deepLink,
      authCode,
      linked: Boolean(stateRow.account_id),
      clearCookie,
    });
  } catch (error) {
    const message = error instanceof Problem ? error.message : 'Unable to complete sign-in. Please return to Obsidian and try again.';
    const status = error instanceof Problem ? error.status : 500;
    return htmlNoticePage('Sign-in failed', message, status, clearCookie);
  }
}

export async function createAccountSessionForAccount(env, accountId) {
  const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(accountId).first();
  if (!account) throw new Problem(404, 'Account not found.');

  const now = Date.now();
  const sessionToken = `${SESSION_PREFIX}${randomHex(32)}`;
  const sessionHash = await sha256Hex(sessionToken);
  await env.DB.prepare(
    'INSERT INTO account_sessions(token_hash, account_id, created, last_used, expires) VALUES (?, ?, ?, ?, ?)'
  ).bind(sessionHash, account.id, now, now, now + SESSION_TTL_MS).run();

  const sites = await listAccountSites(env, account.id);
  const payload = await accountPayload(env, account, { sites });
  return { sessionToken, account: payload, sites };
}

export async function exchangeAuthCode(codeRaw, env) {
  const code = typeof codeRaw === 'string' ? codeRaw.trim().toLowerCase() : '';
  if (!HEX_64_RE.test(code)) {
    throw new Problem(400, 'Invalid sign-in code. Please sign in again.');
  }
  const codeHash = await sha256Hex(code);
  const now = Date.now();
  const row = await env.DB.prepare('SELECT account_id, expires FROM auth_codes WHERE code_hash = ?')
    .bind(codeHash).first();
  if (!row || Number(row.expires) <= now) {
    if (row) {
      await env.DB.prepare('DELETE FROM auth_codes WHERE code_hash = ?').bind(codeHash).run().catch(() => {});
    }
    throw new Problem(400, 'Sign-in code has expired or was already used. Please sign in again.');
  }
  const consumed = await env.DB.prepare('DELETE FROM auth_codes WHERE code_hash = ?').bind(codeHash).run();
  if (!consumed.meta.changes) {
    throw new Problem(400, 'Sign-in code was already used. Please sign in again.');
  }

  return await createAccountSessionForAccount(env, row.account_id);
}

function htmlNoticePage(heading, body, status = 200, setCookie = '') {
  const nonce = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(heading)} · Langscape</title>
${ATREIDES_FONT_PRELOADS}
<style>
${ATREIDES_BASE_CSS}
body{display:grid;place-items:center;padding:24px}
main{max-width:500px;width:100%;padding:30px 32px;border-radius:3px;border:1px solid rgba(196,176,139,.24);background:rgba(10,11,12,.95);box-shadow:0 14px 36px rgba(0,0,0,.6)}
.kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:#c4b08b;margin:0 0 10px}
h1{margin:0 0 12px;font-family:"Marcellus",Georgia,serif;font-weight:400;font-size:1.55rem;line-height:1.25;color:#e5ded0}
p{margin:0;line-height:1.65;color:#9fa4a0}
.actions{margin-top:20px}
.cta{display:inline-block;padding:9px 16px;border-radius:2px;border:1px solid rgba(196,176,139,.42);background:#1a3129;color:#e5ded0;font-size:.9rem;font-weight:500;text-decoration:none;transition:background-color .16s ease,border-color .16s ease,color .16s ease}
.cta:hover{background:#234237;border-color:#e4d7bc;color:#e4d7bc;text-decoration:none}
</style>
</head>
<body>
${ATREIDES_SAND_CANVAS_HTML}
<main>
<p class="kicker">${lamAlifSvg({ className: 'brand-mark', width: 13, height: 19, strokeWidth: 2.7 })}<span>Langscape Publish</span></p>
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(body)}</p>
<div class="actions"><a class="cta at-orbit-btn" href="/publish">${orbitButtonSvg('notice')}Open Publish Settings</a></div>
</main>
<script nonce="${nonce}">${ATREIDES_SAND_CANVAS_JS}</script>
</body>
</html>`;
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  });
  if (setCookie) headers.set('Set-Cookie', setCookie);
  return new Response(html, { status, headers });
}

function authCompletePage({ providerLabel, displayName, deepLink, authCode, linked, clearCookie }) {
  const nonce = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const heading = linked
    ? `${providerLabel} linked to your Langscape account`
    : `Signed in with ${providerLabel}`;
  const greeting = displayName ? `Welcome, ${displayName}. ` : '';
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(heading)} · Langscape</title>
${ATREIDES_FONT_PRELOADS}
<style>
${ATREIDES_BASE_CSS}
body{display:grid;place-items:center;padding:24px}
main{max-width:500px;width:100%;padding:30px 32px;border-radius:3px;border:1px solid rgba(196,176,139,.24);background:rgba(10,11,12,.95);box-shadow:0 14px 36px rgba(0,0,0,.6)}
.kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:#c4b08b;margin:0 0 10px}
h1{margin:0 0 10px;font-family:"Marcellus",Georgia,serif;font-weight:400;font-size:1.55rem;line-height:1.25;color:#e5ded0}
p{margin:0 0 16px;line-height:1.6;color:#9fa4a0}
.cta{display:inline-block;padding:10px 18px;border-radius:2px;border:1px solid rgba(196,176,139,.45);background:#1a3129;color:#e5ded0;text-decoration:none;font-weight:500;transition:background-color .16s ease,border-color .16s ease,color .16s ease}
.cta:hover{background:#234237;border-color:#e4d7bc;color:#e4d7bc;text-decoration:none}
details{margin-top:20px;border-top:1px solid rgba(196,176,139,.2);padding-top:14px}
summary{cursor:pointer;font-size:.9rem;color:#c4b08b}
.code-row{display:flex;gap:8px;margin-top:10px}
input{flex:1;min-width:0;padding:8px 10px;border-radius:2px;border:1px solid rgba(196,176,139,.28);background:#050607;color:#e5ded0;font:13px "IBM Plex Mono",ui-monospace,SFMono-Regular,monospace}
button{padding:8px 14px;border-radius:2px;border:1px solid rgba(196,176,139,.35);background:#0f1112;color:#e5ded0;cursor:pointer;font-weight:500}
button:hover{border-color:#c4b08b;color:#e4d7bc}
.note{margin-top:8px;font-size:.84rem;color:#9fa4a0}
</style>
</head>
<body>
${ATREIDES_SAND_CANVAS_HTML}
<main>
<p class="kicker">${lamAlifSvg({ className: 'brand-mark', width: 13, height: 19, strokeWidth: 2.7 })}<span>Langscape Publish</span></p>
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(greeting)}Returning you to Obsidian automatically. If Obsidian does not open, click the button below.</p>
<a class="cta at-orbit-btn" id="open-obsidian" href="${escapeHtml(deepLink)}">${orbitButtonSvg('auth')}Open in Obsidian</a>
<details>
<summary>Obsidian didn’t open? Copy a one-time sign-in code</summary>
<div class="code-row">
<input id="auth-code" type="text" readonly value="${escapeHtml(authCode)}" aria-label="One-time sign-in code">
<button id="copy-code" type="button">Copy</button>
</div>
<p class="note" id="copy-status">Paste this one-time code under “Paste sign-in code” in Langscape Publishing settings. Expires in 10 minutes.</p>
</details>
</main>
<script nonce="${nonce}">
(function(){
  var link = document.getElementById('open-obsidian');
  if (link) {
    setTimeout(function(){ window.location.href = link.getAttribute('href'); }, 150);
  }
  var btn = document.getElementById('copy-code');
  var input = document.getElementById('auth-code');
  var status = document.getElementById('copy-status');
  if (btn && input) {
    btn.addEventListener('click', function(){
      input.select();
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(input.value).then(function(){
          if (status) status.textContent = 'Copied. Paste this code into Langscape Publishing settings in Obsidian.';
        });
      }
    });
  }
})();
${ATREIDES_SAND_CANVAS_JS}
</script>
</body>
</html>`;

  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    'X-Robots-Tag': 'noindex',
  });
  if (clearCookie) headers.set('Set-Cookie', clearCookie);
  return new Response(html, { status: 200, headers });
}

export function legalPage(pathname, env) {
  const contact = typeof env?.ABUSE_EMAIL === 'string' && env.ABUSE_EMAIL.trim() ? env.ABUSE_EMAIL.trim() : '';
  const isPrivacy = pathname === '/privacy';
  const isTerms = pathname === '/terms';
  if (!isPrivacy && !isTerms) return new Response('Not found', { status: 404 });

  const title = isPrivacy ? 'Privacy Policy · Langscape' : 'Terms of Service · Langscape';
  const heading = isPrivacy ? 'Langscape Publish Privacy Policy' : 'Langscape Publish Terms of Service';
  const body = isPrivacy
    ? `
<p><strong>Effective date:</strong> December 2026</p>
<h2>What we collect</h2>
<ul>
  <li><strong>Published vault content:</strong> Only the notes, assets, fonts, and settings you explicitly choose to publish or preview from Obsidian. Excluded files are not uploaded.</li>
  <li><strong>Account sign-in (Google or Discord):</strong> Signing in with Google or Discord is required to publish sites. We store your provider user ID, email address (when provided), and display name solely to identify your account, manage your published vaults (1 on Free, up to 10 on Pro), and manage your subscription.</li>
  <li><strong>Billing metadata:</strong> Payments are processed by Stripe. We store your Stripe customer ID, subscription ID, plan status, and renewal date—never your card number.</li>
</ul>
<h2>How we use your data</h2>
<p>We use this data only to build, host, and manage your published Langscape sites and Pro subscription. We do not sell your data, run third-party ad trackers, or use your vault contents for advertising.</p>
<h2>Cookies &amp; sessions</h2>
<p>We use a temporary <code>HttpOnly</code> cookie during Google or Discord OAuth sign-in to prevent CSRF attacks, and an <code>HttpOnly</code> session cookie on <code>api.langscape.dev</code> while you use Publish Settings. Published sites served on <code>langscape.dev</code> set no cookies.</p>
<h2>Retention &amp; deletion</h2>
<p>Unpublishing a site removes it from the public web immediately, and obsolete snapshots are purged automatically. You can delete sites from your account or cancel your Pro subscription anytime from Obsidian.</p>
${contact ? `<h2>Contact</h2><p>Questions or deletion requests: <a href="mailto:${escapeHtml(contact)}">${escapeHtml(contact)}</a>.</p>` : ''}`
    : `
<p><strong>Effective date:</strong> December 2026</p>
<h2>Service overview</h2>
<p>Langscape Publish builds and hosts static web sites exported from your Obsidian vaults on <code>langscape.dev</code>.</p>
<h2>Plans</h2>
<ul>
  <li><strong>Free:</strong> 1 published vault, up to 10 MB per upload, default theme, auto-assigned site address.</li>
  <li><strong>Pro ($3/month or $24/year):</strong> Up to 10 published vaults per account, up to 1 GB per vault, custom site addresses, all theme presets, custom CSS, and optional watermark removal.</li>
</ul>
<h2>Acceptable use</h2>
<p>You retain full ownership of your published content. Do not publish illegal material, malware, phishing pages, or content you do not have the right to share. We may delist or suspend sites that violate these terms or abuse hosting resources.</p>
<h2>Subscriptions &amp; cancellations</h2>
<p>Pro subscriptions renew automatically through Stripe until canceled. You can switch intervals or cancel anytime via <strong>Manage subscription</strong> in Obsidian; Pro features remain active until the end of the current billing period.</p>
${contact ? `<h2>Contact</h2><p>Support or abuse reports: <a href="mailto:${escapeHtml(contact)}">${escapeHtml(contact)}</a>.</p>` : ''}`;

  const nonce = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
${ATREIDES_FONT_PRELOADS}
<style>
${ATREIDES_BASE_CSS}
body{padding:36px 20px}
main{max-width:720px;margin:0 auto;padding:34px 36px;border-radius:3px;background:rgba(10,11,12,.95);border:1px solid rgba(196,176,139,.22);box-shadow:0 14px 36px rgba(0,0,0,.6)}
.kicker{font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:#c4b08b;margin:0 0 10px}
h1{margin:0 0 14px;font-family:"Marcellus",Georgia,serif;font-weight:400;font-size:1.85rem;line-height:1.25;color:#e5ded0}
h2{margin:26px 0 8px;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.78rem;letter-spacing:.16em;text-transform:uppercase;color:#c4b08b;font-weight:400}
p,ul{margin:0 0 12px;color:#d3cec3}
ul{padding-left:20px}
li{margin-bottom:6px}
strong{color:#e5ded0}
footer{margin-top:28px;padding-top:14px;border-top:1px solid rgba(196,176,139,.2);display:flex;flex-wrap:wrap;gap:16px;font-size:.88rem}
</style>
</head>
<body>
${ATREIDES_SAND_CANVAS_HTML}
<main>
<p class="kicker">${lamAlifSvg({ className: 'brand-mark', width: 13, height: 19, strokeWidth: 2.7 })}<span>Langscape Charter</span></p>
<h1>${escapeHtml(heading)}</h1>
${body}
<footer>
  <a href="/publish">Publish Settings</a>
  <a href="/">Catalogue</a>
  <a href="/privacy">Privacy Policy</a>
  <a href="/terms">Terms of Service</a>
</footer>
</main>
<script nonce="${nonce}">${ATREIDES_SAND_CANVAS_JS}</script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
