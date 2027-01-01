import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { serve } from '../service.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: 'export default {fetch(){return new Response()}}',
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
}));

const env = {
  CATALOGUE_ORIGIN: 'https://api.langscape.dev',
  LEGACY_CATALOGUE_ORIGIN: 'https://langscape.langscape-beta.workers.dev',
  SITES_ORIGIN: 'https://langscape.dev',
  GOOGLE_CLIENT_ID: 'google-client-id-123',
  GOOGLE_CLIENT_SECRET: 'google-client-secret-xyz',
  DISCORD_CLIENT_ID: 'discord-client-id-456',
  DISCORD_CLIENT_SECRET: 'discord-client-secret-uvw',
  ADMIN_ACCOUNT_IDS: '',
};

const render = async () => new Response('');

function request(path, options = {}, externalFetch, origin = env.CATALOGUE_ORIGIN) {
  return serve(new Request(origin + path, options), env, render, externalFetch);
}

function webHeaders(cookie, extra = {}) {
  return {
    Cookie: cookie,
    Origin: env.CATALOGUE_ORIGIN,
    'X-Langscape-Web': '1',
    ...extra,
  };
}

function extractCookie(res, name) {
  const cookies = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('Set-Cookie') || ''];
  const match = cookies.find(c => c.startsWith(`${name}=`));
  return match ? match.split(';')[0] : '';
}

async function signInViaOAuth(flow, { sub, email, name }) {
  const start = await request(`/auth/google/start?flow=${encodeURIComponent(flow)}`);
  assert.equal(start.status, 302);
  const location = new URL(start.headers.get('Location'));
  const state = location.searchParams.get('state');
  const oauthCookie = extractCookie(start, 'langscape_oauth_state');
  assert.ok(state);
  assert.ok(oauthCookie);

  const mockFetch = async url => {
    if (String(url).includes('oauth2.googleapis.com/token')) {
      return Response.json({ access_token: 'tok-admin-test' });
    }
    if (String(url).includes('openidconnect.googleapis.com/v1/userinfo')) {
      return Response.json({ sub, email, email_verified: true, name });
    }
    throw new Error(`Unexpected fetch: ${url}`);
  };

  const cb = await request(
    `/auth/google/callback?code=authcode&state=${encodeURIComponent(state)}`,
    { headers: { Cookie: oauthCookie } },
    mockFetch,
  );
  return cb;
}

before(async () => {
  Object.assign(env, {
    DB: await mf.getD1Database('DB'),
    FILES: await mf.getR2Bucket('FILES'),
  });
  for (const migration of [
    '0001_catalogue.sql',
    '0002_themes_and_plans.sql',
    '0003_claims_and_uploads.sql',
    '0004_stripe_billing.sql',
    '0005_accounts_and_oauth.sql',
    '0006_web_publish_settings.sql',
    '0007_publish_overhaul.sql',
  ]) {
    const schema = await readFile(new URL(`../migrations/${migration}`, import.meta.url), 'utf8');
    await env.DB.exec(schema.replace(/^--.*$/gm, '').replaceAll('\n', ' ').replaceAll(';', ';\n').trim());
  }
});

after(async () => { await mf.dispose(); });

test('GET /admin serves Atreides dashboard with nonce CSP, valid inline script, and redirects legacy origin', async () => {
  const legacy = await request('/admin', {}, undefined, env.LEGACY_CATALOGUE_ORIGIN);
  assert.equal(legacy.status, 302);
  assert.equal(legacy.headers.get('Location'), 'https://api.langscape.dev/admin');

  const res = await request('/admin');
  assert.equal(res.status, 200);
  assert.equal(res.headers.get('X-Robots-Tag'), 'noindex');
  assert.equal(res.headers.get('Cache-Control'), 'no-store');
  const csp = res.headers.get('Content-Security-Policy') || '';
  const nonceMatch = /script-src 'nonce-([^']+)'/.exec(csp);
  assert.ok(nonceMatch, 'CSP should contain script nonce');

  const html = await res.text();
  assert.match(html, /<title>Langscape Admin — Promo Codes<\/title>/);
  assert.match(html, /#050607/);
  assert.match(html, /#1a3129/);
  assert.match(html, /#c4b08b/);
  const scriptMatch = /<script nonce="([^"]+)">([\s\S]*?)<\/script>/.exec(html);
  assert.ok(scriptMatch);
  assert.equal(scriptMatch[1], nonceMatch[1]);
  // Verify inline script parses cleanly
  new Function(scriptMatch[2]);
});

test('admin API fails closed when ADMIN_ACCOUNT_IDS is unset, enforces CSRF, and supports full promo lifecycle', async () => {
  // 1. Unauthenticated state + Cloudflare Access header passthrough
  const unauthRes = await request('/api/admin/state', {
    headers: { 'Cf-Access-Authenticated-User-Email': 'owner@example.com' },
  });
  assert.equal(unauthRes.status, 200);
  const unauthBody = await unauthRes.json();
  assert.equal(unauthBody.authenticated, false);
  assert.equal(unauthBody.authorized, false);
  assert.equal(unauthBody.cfAccessProtected, true);
  assert.equal(unauthBody.cfAccessEmail, 'owner@example.com');

  // 2. OAuth flow=admin redirects back to /admin with HttpOnly web session
  const adminCb = await signInViaOAuth('admin', {
    sub: 'google-admin-1',
    email: 'admin@example.com',
    name: 'Admin User',
  });
  assert.equal(adminCb.status, 302);
  assert.equal(adminCb.headers.get('Location'), 'https://api.langscape.dev/admin');
  const adminCookie = extractCookie(adminCb, 'langscape_web_session');
  assert.ok(adminCookie);

  // 3. Fail closed when ADMIN_ACCOUNT_IDS is empty
  const stateUnconfigured = await (await request('/api/admin/state', {
    headers: { Cookie: adminCookie },
  })).json();
  assert.equal(stateUnconfigured.authenticated, true);
  assert.equal(stateUnconfigured.authorized, false);
  assert.equal(stateUnconfigured.adminConfigured, false);
  const adminAccountId = stateUnconfigured.account.id;
  assert.match(adminAccountId, /^acct_/);

  const blockedCreate = await request('/api/admin/promos', {
    method: 'POST',
    headers: webHeaders(adminCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ durationDays: 30 }),
  });
  assert.equal(blockedCreate.status, 403);

  // 4. Configure ADMIN_ACCOUNT_IDS with the admin account ID
  env.ADMIN_ACCOUNT_IDS = `acct_other_admin, ${adminAccountId}`;

  // Sign in a second non-admin user
  const userCb = await signInViaOAuth('web', {
    sub: 'google-user-2',
    email: 'user@example.com',
    name: 'Regular User',
  });
  const userCookie = extractCookie(userCb, 'langscape_web_session');
  assert.ok(userCookie);

  const nonAdminState = await (await request('/api/admin/state', {
    headers: { Cookie: userCookie },
  })).json();
  assert.equal(nonAdminState.authenticated, true);
  assert.equal(nonAdminState.authorized, false);
  assert.equal(nonAdminState.adminConfigured, true);

  const nonAdminCreate = await request('/api/admin/promos', {
    method: 'POST',
    headers: webHeaders(userCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ durationDays: 30 }),
  });
  assert.equal(nonAdminCreate.status, 403);

  // 5. CSRF check on POST /api/admin/promos
  const missingCsrf = await request('/api/admin/promos', {
    method: 'POST',
    headers: { Cookie: adminCookie, Origin: env.CATALOGUE_ORIGIN, 'Content-Type': 'application/json' },
    body: JSON.stringify({ durationDays: 30 }),
  });
  assert.equal(missingCsrf.status, 403);

  const badOrigin = await request('/api/admin/promos', {
    method: 'POST',
    headers: { Cookie: adminCookie, Origin: 'https://evil.example', 'X-Langscape-Web': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({ durationDays: 30 }),
  });
  assert.equal(badOrigin.status, 403);

  // 6. Validation errors
  const badDays = await request('/api/admin/promos', {
    method: 'POST',
    headers: webHeaders(adminCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ durationDays: 0 }),
  });
  assert.equal(badDays.status, 400);

  const badCount = await request('/api/admin/promos', {
    method: 'POST',
    headers: webHeaders(adminCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ durationDays: 30, count: 51 }),
  });
  assert.equal(badCount.status, 400);

  // 7. Create 2 single-use codes as admin
  const createRes = await request('/api/admin/promos', {
    method: 'POST',
    headers: webHeaders(adminCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ durationDays: 30, count: 2, expiresDays: 14, note: 'Discord giveaway' }),
  });
  assert.equal(createRes.status, 201);
  const createdBody = await createRes.json();
  assert.equal(createdBody.created.length, 2);
  const [first, second] = createdBody.created;
  assert.match(first.code, /^LSPRO-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  assert.equal(first.codeHint, first.code.slice(-4));
  assert.equal(first.durationDays, 30);
  assert.equal(first.note, 'Discord giveaway');

  // 8. List never exposes plaintext codes
  const listRes = await request('/api/admin/promos?status=available', {
    headers: { Cookie: adminCookie },
  });
  assert.equal(listRes.status, 200);
  const listBody = await listRes.json();
  assert.equal(listBody.promos.length, 2);
  const rawListText = JSON.stringify(listBody);
  assert.equal(rawListText.includes(first.code), false);
  assert.equal(rawListText.includes(second.code), false);

  // 9. Regular user redeems first code and upgrades to Pro
  const redeemRes = await request('/api/account/redeem', {
    method: 'POST',
    headers: webHeaders(userCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ code: first.code }),
  });
  assert.equal(redeemRes.status, 200);
  const redeemBody = await redeemRes.json();
  assert.equal(redeemBody.ok, true);
  assert.equal(redeemBody.durationDays, 30);
  assert.equal(redeemBody.account.plan, 'paid');

  // Redeemed list shows who redeemed it
  const redeemedList = await (await request('/api/admin/promos?status=redeemed', {
    headers: { Cookie: adminCookie },
  })).json();
  assert.equal(redeemedList.promos.length, 1);
  assert.equal(redeemedList.promos[0].codeHash, first.codeHash);
  assert.equal(redeemedList.promos[0].redeemedByEmail, 'user@example.com');
  assert.equal(redeemedList.promos[0].status, 'redeemed');

  // 10. Revoking a redeemed code returns 409; revoking an unused code succeeds
  const revokeRedeemed = await request(`/api/admin/promos/${first.codeHash}`, {
    method: 'DELETE',
    headers: webHeaders(adminCookie),
  });
  assert.equal(revokeRedeemed.status, 409);

  const revokeUnused = await request(`/api/admin/promos/${second.codeHash}`, {
    method: 'DELETE',
    headers: webHeaders(adminCookie),
  });
  assert.equal(revokeUnused.status, 200);
  assert.equal((await revokeUnused.json()).revoked, second.codeHash);

  // Revoked code can no longer be redeemed
  const redeemRevoked = await request('/api/account/redeem', {
    method: 'POST',
    headers: webHeaders(userCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ code: second.code }),
  });
  assert.equal(redeemRevoked.status, 404);
});
