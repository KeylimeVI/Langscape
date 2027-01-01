import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, createHmac } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { serve, collect } from '../service.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: 'export default {fetch(){return new Response()}}',
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
}));

const WEBHOOK_SECRET = 'whsec_auth_test_secret_1234567890';
const env = {
  CATALOGUE_ORIGIN: 'https://api.langscape.dev',
  LEGACY_CATALOGUE_ORIGIN: 'https://langscape.langscape-beta.workers.dev',
  SITES_ORIGIN: 'https://langscape.dev',
  ABUSE_EMAIL: 'abuse@langscape.dev',
  STRIPE_SECRET_KEY: 'sk_test_auth_123',
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_PRICE_MONTHLY: 'price_monthly_3usd',
  STRIPE_PRICE_YEARLY: 'price_yearly_24usd',
  GOOGLE_CLIENT_ID: 'google-client-id-123',
  GOOGLE_CLIENT_SECRET: 'google-client-secret-xyz',
  DISCORD_CLIENT_ID: 'discord-client-id-456',
  DISCORD_CLIENT_SECRET: 'discord-client-secret-uvw',
};

function request(path, options = {}, externalFetch, origin = env.CATALOGUE_ORIGIN) {
  return serve(new Request(origin + path, options), env, async () => new Response(), externalFetch);
}

function signStripe(payload, timestamp = Math.floor(Date.now() / 1000)) {
  const digest = createHmac('sha256', WEBHOOK_SECRET).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${digest}`;
}

async function completeOAuthFlow(provider, profile, startQuery = '') {
  const start = await request(`/auth/${provider}/start${startQuery}`);
  assert.equal(start.status, 302);
  const authUrl = new URL(start.headers.get('Location'));
  const state = authUrl.searchParams.get('state');
  const challenge = authUrl.searchParams.get('code_challenge');
  assert.ok(state && state.length === 64);
  assert.ok(challenge);
  assert.equal(authUrl.searchParams.get('code_challenge_method'), 'S256');
  assert.equal(authUrl.searchParams.get('redirect_uri'), `${env.CATALOGUE_ORIGIN}/auth/${provider}/callback`);

  const setCookie = start.headers.get('Set-Cookie') || '';
  const cookiePair = setCookie.split(';')[0];
  assert.match(cookiePair, /^langscape_oauth_state=/);

  const mockFetch = async (url, init) => {
    if (String(url).includes('token')) {
      const params = new URLSearchParams(init.body);
      assert.equal(params.get('code'), 'provider-code-123');
      const verifier = params.get('code_verifier');
      const expectedChallenge = createHash('sha256').update(verifier).digest('base64url');
      assert.equal(expectedChallenge, challenge);
      return Response.json({ access_token: 'provider-access-token' });
    }
    assert.equal(init.headers.Authorization, 'Bearer provider-access-token');
    return Response.json(profile);
  };

  const callback = await request(
    `/auth/${provider}/callback?code=provider-code-123&state=${state}`,
    { headers: { Cookie: cookiePair } },
    mockFetch,
  );
  assert.equal(callback.status, 200);
  const html = await callback.text();
  const codeMatch = /obsidian:\/\/langscape-auth\?code=([a-f0-9]{64})&amp;origin=/.exec(html);
  assert.ok(codeMatch, 'Expected obsidian:// deep link with 64-hex code');
  return { authCode: codeMatch[1], html, state, cookiePair };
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

test('reports configured providers, serves legal pages, and redirects legacy /auth start to primary origin', async () => {
  const providersRes = await request('/api/auth/providers');
  assert.equal(providersRes.status, 200);
  assert.deepEqual(await providersRes.json(), {
    google: true,
    discord: true,
    origin: 'https://api.langscape.dev',
  });

  // Legacy workers.dev origin still serves API/catalogue and redirects OAuth start to primary origin
  const legacyProviders = await request('/api/auth/providers', {}, undefined, env.LEGACY_CATALOGUE_ORIGIN);
  assert.equal(legacyProviders.status, 200);
  const legacyStart = await request('/auth/google/start', {}, undefined, env.LEGACY_CATALOGUE_ORIGIN);
  assert.equal(legacyStart.status, 302);
  assert.equal(legacyStart.headers.get('Location'), 'https://api.langscape.dev/auth/google/start');

  // Privacy and Terms pages
  const privacy = await request('/privacy');
  assert.equal(privacy.status, 200);
  const privacyHtml = await privacy.text();
  assert.match(privacyHtml, /Langscape Publish Privacy Policy/);
  assert.match(privacyHtml, /abuse@langscape\.dev/);
  assert.match(privacyHtml, /class="sand-haze"/);
  assert.match(privacyHtml, /class="sand-drift"/);

  const terms = await request('/terms');
  assert.equal(terms.status, 200);
  const termsHtml = await terms.text();
  assert.match(termsHtml, /Up to 10 published vaults/);
  assert.match(termsHtml, /class="sand-haze"/);
  assert.match(termsHtml, /class="sand-drift"/);

  // Catalogue footer links to Privacy and Terms
  const catalogueRes = await request('/');
  assert.equal(catalogueRes.status, 200);
  const catHtml = await catalogueRes.text();
  assert.match(catHtml, /href="\/privacy"/);
  assert.match(catHtml, /href="\/terms"/);
});

test('Google OAuth PKCE, CSRF state-cookie validation, one-time code exchange, and Discord verified-email auto-merge', async () => {
  // Missing cookie fails CSRF check
  const start = await request('/auth/google/start');
  const state = new URL(start.headers.get('Location')).searchParams.get('state');
  const badCallback = await request(`/auth/google/callback?code=abc&state=${state}`);
  assert.equal(badCallback.status, 400);

  // Full Google login flow
  const { authCode } = await completeOAuthFlow('google', {
    sub: 'google-sub-1',
    email: 'Alice@Example.com',
    email_verified: true,
    name: 'Alice Conlanger',
  });

  const exchanged = await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: authCode }),
  });
  assert.equal(exchanged.status, 200);
  const data = await exchanged.json();
  assert.match(data.sessionToken, /^lsa_[a-f0-9]{64}$/);
  assert.equal(data.account.email, 'alice@example.com');
  assert.equal(data.account.displayName, 'Alice Conlanger');
  assert.deepEqual(data.account.providers, ['google']);
  assert.equal(data.account.plan, 'free');
  assert.equal(data.account.siteLimit, 1);

  // One-time code cannot be replayed
  const replay = await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: authCode }),
  });
  assert.equal(replay.status, 400);

  // Discord with the SAME verified email merges into the same account
  const discordFlow = await completeOAuthFlow('discord', {
    id: 'discord-user-1',
    username: 'alice_lang',
    global_name: 'Alice',
    email: 'alice@example.com',
    verified: true,
  });
  const discordExchange = await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: discordFlow.authCode }),
  });
  const discordData = await discordExchange.json();
  assert.equal(discordData.account.id, data.account.id);
  assert.deepEqual(discordData.account.providers, ['discord', 'google']);

  // Discord with UNVERIFIED matching email MUST NOT hijack Alice's account
  const unverifiedFlow = await completeOAuthFlow('discord', {
    id: 'discord-unverified-999',
    username: 'spoof',
    email: 'alice@example.com',
    verified: false,
  });
  const unverifiedExchange = await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: unverifiedFlow.authCode }),
  });
  const unverifiedData = await unverifiedExchange.json();
  assert.notEqual(unverifiedData.account.id, data.account.id);
});

test('multi-vault quotas (1 free, 10 pro), account session site auth, and account-level Stripe webhooks', async () => {
  const { authCode } = await completeOAuthFlow('google', {
    sub: 'google-pro-user',
    email: 'pro@example.com',
    email_verified: true,
    name: 'Pro Builder',
  });
  const { sessionToken, account } = await (await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: authCode }),
  })).json();
  const authHeaders = { Authorization: `Bearer ${sessionToken}` };

  // Legacy anonymous claim and token-linking routes are removed
  assert.equal((await request('/api/claim', { method: 'POST' })).status, 404);
  assert.equal((await request('/api/account/sites/link', {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ siteToken: 'a'.repeat(64) }),
  })).status, 404);

  // Create the first free site on the account (no site token returned)
  const firstRes = await request('/api/account/sites', { method: 'POST', headers: authHeaders });
  assert.equal(firstRes.status, 201);
  const first = await firstRes.json();
  assert.equal('token' in first, false);
  assert.equal(first.account.siteCount, 1);

  // Legacy site token rotation endpoint is removed
  assert.equal((await request(`/api/account/sites/${first.site.slug}/token`, {
    method: 'POST',
    headers: authHeaders,
  })).status, 404);

  // Free account cannot create a 2nd vault
  const secondFree = await request('/api/account/sites', { method: 'POST', headers: authHeaders });
  assert.equal(secondFree.status, 403);

  // Start account checkout for $24/year
  const stripeCalls = [];
  const fakeStripe = async (url, init) => {
    stripeCalls.push({ url, params: new URLSearchParams(init.body) });
    return Response.json({ id: 'cs_acct_1', url: 'https://checkout.stripe.com/c/pay/cs_acct_1' });
  };
  const checkoutRes = await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...authHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'year' }),
  }, fakeStripe);
  assert.equal(checkoutRes.status, 200);
  assert.equal(stripeCalls[0].params.get('metadata[account_id]'), account.id);
  assert.equal(stripeCalls[0].params.get('customer_email'), 'pro@example.com');

  // Webhook activates Pro on the account AND upgrades existing linked site
  const subEvent = JSON.stringify({
    id: 'evt_acct_sub_active',
    type: 'customer.subscription.created',
    created: Math.floor(Date.now() / 1000),
    data: {
      object: {
        id: 'sub_acct_1',
        customer: 'cus_acct_1',
        status: 'active',
        current_period_end: Math.floor(Date.now() / 1000) + 86400 * 365,
        cancel_at_period_end: false,
        metadata: { account_id: account.id, interval: 'year' },
        items: { data: [{ price: { recurring: { interval: 'year' } } }] },
      },
    },
  });
  const hookRes = await request('/api/billing/webhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': signStripe(subEvent) },
    body: subEvent,
  });
  assert.equal(hookRes.status, 200);

  // Account site now reports paid plan via account session + X-Langscape-Site
  const viaSession = await (await request('/api/site', {
    headers: { ...authHeaders, 'X-Langscape-Site': first.site.slug },
  })).json();
  assert.equal(viaSession.plan, 'paid');
  assert.equal(viaSession.canCustomSlug, true);
  assert.equal(viaSession.account.siteLimit, 10);

  // Pro account can create 9 more sites (total 10), and the 11th is rejected
  const createdSlugs = [first.site.slug];
  for (let i = 2; i <= 10; i++) {
    const res = await request('/api/account/sites', { method: 'POST', headers: authHeaders });
    assert.equal(res.status, 201, `expected site #${i} to succeed`);
    const body = await res.json();
    assert.equal(body.site.plan, 'paid');
    assert.equal(body.account.siteCount, i);
    createdSlugs.push(body.site.slug);
  }
  const eleventh = await request('/api/account/sites', { method: 'POST', headers: authHeaders });
  assert.equal(eleventh.status, 403);

  // Deleting one site frees a slot
  const delRes = await request(`/api/account/sites/${createdSlugs[9]}`, {
    method: 'DELETE',
    headers: authHeaders,
  });
  assert.equal(delRes.status, 200);
  const delBody = await delRes.json();
  assert.equal(delBody.account.siteCount, 9);

  // Account Customer Portal works
  const portalRes = await request('/api/account/billing/portal', {
    method: 'POST',
    headers: authHeaders,
  }, async (url, init) => {
    const params = new URLSearchParams(init.body);
    assert.equal(params.get('customer'), 'cus_acct_1');
    return Response.json({ url: 'https://billing.stripe.com/p/session/test_acct' });
  });
  assert.equal(portalRes.status, 200);
  assert.deepEqual(await portalRes.json(), { url: 'https://billing.stripe.com/p/session/test_acct' });

  // Subscription deletion downgrades account AND all remaining sites to free
  const cancelEvent = JSON.stringify({
    id: 'evt_acct_sub_deleted',
    type: 'customer.subscription.deleted',
    created: Math.floor(Date.now() / 1000) + 10,
    data: {
      object: {
        id: 'sub_acct_1',
        customer: 'cus_acct_1',
        status: 'canceled',
        current_period_end: Math.floor(Date.now() / 1000) + 10,
        metadata: { account_id: account.id },
      },
    },
  });
  assert.equal((await request('/api/billing/webhook', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'Stripe-Signature': signStripe(cancelEvent) },
    body: cancelEvent,
  })).status, 200);

  const afterCancel = await (await request('/api/site', {
    headers: { ...authHeaders, 'X-Langscape-Site': createdSlugs[1] },
  })).json();
  assert.equal(afterCancel.plan, 'free');
  assert.equal(afterCancel.account.siteLimit, 1);

  // Logout revokes session
  assert.equal((await request('/api/account/logout', { method: 'POST', headers: authHeaders })).status, 200);
  assert.equal((await request('/api/account', { headers: authHeaders })).status, 401);
});

test('explicit provider linking and cron cleanup of expired OAuth artifacts', async () => {
  const { authCode } = await completeOAuthFlow('google', {
    sub: 'google-linker-1',
    email: 'one@example.com',
    email_verified: true,
    name: 'One',
  });
  const { sessionToken, account } = await (await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: authCode }),
  })).json();

  // Request explicit link URL for Discord with a DIFFERENT email
  const linkIntent = await request('/api/account/link-provider', {
    method: 'POST',
    headers: { Authorization: `Bearer ${sessionToken}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ provider: 'discord' }),
  });
  assert.equal(linkIntent.status, 200);
  const linkUrl = new URL((await linkIntent.json()).url);
  assert.equal(linkUrl.pathname, '/auth/discord/start');

  const discordFlow = await completeOAuthFlow('discord', {
    id: 'discord-linked-different-email',
    username: 'other_handle',
    email: 'two@example.org',
    verified: true,
  }, linkUrl.search);

  const linkedExchange = await (await request('/api/auth/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: discordFlow.authCode }),
  })).json();
  assert.equal(linkedExchange.account.id, account.id);
  assert.deepEqual(linkedExchange.account.providers, ['discord', 'google']);

  // Seed expired OAuth rows and verify collect() sweeps them
  await env.DB.prepare("INSERT INTO oauth_states(state,provider,code_verifier,created,expires) VALUES ('old_state','google','v',0,1)").run();
  await env.DB.prepare("INSERT INTO auth_codes(code_hash,account_id,created,expires) VALUES ('old_code',?,0,1)").bind(account.id).run();
  await env.DB.prepare("INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES ('old_sess',?,0,0,1)").bind(account.id).run();
  await collect(env);
  assert.equal(await env.DB.prepare("SELECT state FROM oauth_states WHERE state='old_state'").first(), null);
  assert.equal(await env.DB.prepare("SELECT code_hash FROM auth_codes WHERE code_hash='old_code'").first(), null);
  assert.equal(await env.DB.prepare("SELECT token_hash FROM account_sessions WHERE token_hash='old_sess'").first(), null);
});
