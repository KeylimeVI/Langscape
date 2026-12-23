import { Problem } from './archive.mjs';
import { siteURL } from './reader.mjs';
import { billingPayload } from './stripe.mjs';

export const MAX_FREE_SITES = 1;
export const MAX_PRO_SITES = 10;
export const SESSION_PREFIX = 'lsa_';

const STATE_TTL_MS = 15 * 60 * 1000;
const AUTH_CODE_TTL_MS = 10 * 60 * 1000;
const LINK_TOKEN_TTL_MS = 10 * 60 * 1000;
const SESSION_TTL_MS = 180 * 24 * 60 * 60 * 1000;
const OAUTH_COOKIE_NAME = 'langscape_oauth_state';
const PROVIDERS = new Set(['google', 'discord']);
const HEX_64_RE = /^[a-f0-9]{64}$/;
const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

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

export function extractSessionToken(request) {
  const match = /^Bearer (lsa_[a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '');
  return match ? match[1] : null;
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
    'SELECT slug, title, live, listed, updated FROM sites WHERE account_id = ? ORDER BY updated DESC, slug ASC'
  ).bind(accountId).all();
  return results.map(row => ({
    slug: row.slug,
    url: siteURL(env, row.slug),
    title: row.title || row.slug,
    published: Boolean(row.live),
    listed: Boolean(row.listed),
    updated: Number(row.updated || 0),
  }));
}

export async function countAccountSites(env, accountId) {
  const row = await env.DB.prepare('SELECT COUNT(*) AS count FROM sites WHERE account_id = ?')
    .bind(accountId).first();
  return Number(row?.count || 0);
}

export async function accountPayload(env, account, { sites, providers } = {}) {
  const plan = account.plan === 'paid' ? 'paid' : 'free';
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
    siteCount,
    siteLimit: siteLimitForPlan(plan),
    billing: billingPayload(account, env),
  };
}

export async function createProviderLinkToken(env, accountId, provider) {
  if (!PROVIDERS.has(provider)) throw new Problem(400, 'Unsupported sign-in provider.');
  const cfg = providerConfig(env, provider);
  if (!cfg?.configured) throw new Problem(503, `${provider === 'google' ? 'Google' : 'Discord'} sign-in is not configured on this server yet.`);
  const linkToken = `link_${randomHex(24)}`;
  const now = Date.now();
  await env.DB.prepare(
    'INSERT INTO oauth_states(state, provider, code_verifier, account_id, created, expires) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(linkToken, provider, 'link-intent', accountId, now, now + LINK_TOKEN_TTL_MS).run();
  const origin = env.CATALOGUE_ORIGIN.replace(/\/$/, '');
  return { url: `${origin}/auth/${provider}/start?link=${encodeURIComponent(linkToken)}` };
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
  let linkAccountId = null;
  if (linkToken) {
    const now = Date.now();
    const row = await env.DB.prepare(
      "SELECT account_id, expires FROM oauth_states WHERE state = ? AND provider = ? AND code_verifier = 'link-intent'"
    ).bind(linkToken, provider).first();
    if (!row || Number(row.expires) <= now || !row.account_id) {
      return htmlNoticePage('Link expired', 'This account-linking link has expired. Return to Obsidian and try again.', 400);
    }
    const consumed = await env.DB.prepare('DELETE FROM oauth_states WHERE state = ?').bind(linkToken).run();
    if (!consumed.meta.changes) {
      return htmlNoticePage('Link expired', 'This account-linking link has already been used. Return to Obsidian and try again.', 400);
    }
    linkAccountId = row.account_id;
  }

  const state = randomHex(32);
  const codeVerifier = base64Url(crypto.getRandomValues(new Uint8Array(32)));
  const codeChallenge = base64Url(await sha256Bytes(codeVerifier));
  const now = Date.now();

  await env.DB.prepare(
    'INSERT INTO oauth_states(state, provider, code_verifier, account_id, created, expires) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(state, provider, codeVerifier, linkAccountId, now, now + STATE_TTL_MS).run();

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

  const account = await env.DB.prepare('SELECT * FROM accounts WHERE id = ?').bind(row.account_id).first();
  if (!account) throw new Problem(404, 'Account not found.');

  const sessionToken = `${SESSION_PREFIX}${randomHex(32)}`;
  const sessionHash = await sha256Hex(sessionToken);
  await env.DB.prepare(
    'INSERT INTO account_sessions(token_hash, account_id, created, last_used, expires) VALUES (?, ?, ?, ?, ?)'
  ).bind(sessionHash, account.id, now, now, now + SESSION_TTL_MS).run();

  const sites = await listAccountSites(env, account.id);
  const payload = await accountPayload(env, account, { sites });
  return { sessionToken, account: payload, sites };
}

function htmlNoticePage(heading, body, status = 200, setCookie = '') {
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${escapeHtml(heading)} · Langscape</title>
<style>
:root{color-scheme:light dark;font-family:system-ui,-apple-system,sans-serif}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#faf8f8;color:#1b1b1f}
main{max-width:480px;width:100%;padding:28px;border-radius:14px;border:1px solid rgba(128,128,128,.25);background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.06)}
h1{margin:0 0 12px;font-size:1.35rem;line-height:1.3}
p{margin:0;line-height:1.6;color:#4a4a55}
@media (prefers-color-scheme:dark){body{background:#161618;color:#ececf1}main{background:#1e1e22;box-shadow:none}p{color:#b6b6c2}}
</style>
</head>
<body>
<main>
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(body)}</p>
</main>
</body>
</html>`;
  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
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
<style>
:root{color-scheme:light dark;font-family:system-ui,-apple-system,sans-serif}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#faf8f8;color:#1b1b1f}
main{max-width:480px;width:100%;padding:28px;border-radius:14px;border:1px solid rgba(128,128,128,.25);background:#fff;box-shadow:0 6px 24px rgba(0,0,0,.06)}
h1{margin:0 0 10px;font-size:1.35rem;line-height:1.3}
p{margin:0 0 16px;line-height:1.55;color:#4a4a55}
.cta{display:inline-block;padding:10px 18px;border-radius:8px;background:#18564a;color:#fff;text-decoration:none;font-weight:600}
.cta:hover{background:#123f37}
details{margin-top:20px;border-top:1px solid rgba(128,128,128,.2);padding-top:14px}
summary{cursor:pointer;font-size:.92rem;color:#4a4a55}
.code-row{display:flex;gap:8px;margin-top:10px}
input{flex:1;min-width:0;padding:8px 10px;border-radius:6px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;font:13px ui-monospace,SFMono-Regular,monospace}
button{padding:8px 12px;border-radius:6px;border:1px solid rgba(128,128,128,.35);background:transparent;color:inherit;cursor:pointer;font-weight:500}
.note{margin-top:8px;font-size:.85rem;color:#5f5f6b}
@media (prefers-color-scheme:dark){body{background:#161618;color:#ececf1}main{background:#1e1e22;box-shadow:none}p,summary,.note{color:#b6b6c2}}
</style>
</head>
<body>
<main>
<h1>${escapeHtml(heading)}</h1>
<p>${escapeHtml(greeting)}Returning you to Obsidian automatically. If Obsidian does not open, click the button below.</p>
<a class="cta" id="open-obsidian" href="${escapeHtml(deepLink)}">Open in Obsidian</a>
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
</script>
</body>
</html>`;

  const headers = new Headers({
    'Content-Type': 'text/html; charset=utf-8',
    'Cache-Control': 'no-store',
    'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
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
  <li><strong>Optional account sign-in (Google or Discord):</strong> If you sign in with Google or Discord, we store your provider user ID, email address (when provided), and display name solely to identify your account, link up to 10 published vaults on Pro, and manage your subscription.</li>
  <li><strong>Billing metadata:</strong> Payments are processed by Stripe. We store your Stripe customer ID, subscription ID, plan status, and renewal date—never your card number.</li>
  <li><strong>Abuse prevention:</strong> Anonymous site claims store a one-way SHA-256 hash of the requesting IP address for 24 hours to enforce daily rate limits.</li>
</ul>
<h2>How we use your data</h2>
<p>We use this data only to build, host, and manage your published Langscape sites and Pro subscription. We do not sell your data, run third-party ad trackers, or use your vault contents for advertising.</p>
<h2>Cookies &amp; sessions</h2>
<p>We use a single temporary <code>HttpOnly</code> cookie during Google or Discord OAuth sign-in to prevent CSRF attacks. It expires immediately after sign-in completes. Published sites served on <code>langscape.dev</code> set no cookies.</p>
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

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escapeHtml(title)}</title>
<style>
:root{color-scheme:light dark;font-family:system-ui,-apple-system,sans-serif}
body{margin:0;padding:32px 20px;background:#f8f5eb;color:#172e2b;line-height:1.6}
main{max-width:680px;margin:0 auto;padding:32px;border-radius:12px;background:#fffdf6;border:1px solid #d9d8ca}
h1{margin:0 0 12px;font-size:1.75rem;line-height:1.25}
h2{margin:24px 0 8px;font-size:1.15rem}
p,ul{margin:0 0 12px}
ul{padding-left:20px}
li{margin-bottom:6px}
a{color:#18564a}
footer{margin-top:28px;padding-top:14px;border-top:1px solid rgba(128,128,128,.25);display:flex;gap:16px;font-size:.9rem}
@media (prefers-color-scheme:dark){body{background:#161618;color:#ececf1}main{background:#1e1e22;border-color:#2e2e36}a{color:#6ec4b4}}
</style>
</head>
<body>
<main>
<h1>${escapeHtml(heading)}</h1>
${body}
<footer>
  <a href="/">Catalogue</a>
  <a href="/privacy">Privacy Policy</a>
  <a href="/terms">Terms of Service</a>
</footer>
</main>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'public, max-age=300',
      'Content-Security-Policy': "default-src 'none'; style-src 'unsafe-inline'; frame-ancestors 'none'; base-uri 'none'",
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
    },
  });
}
