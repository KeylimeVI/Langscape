import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, createHmac, randomBytes } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { serve, collect } from '../service.mjs';
import { verifyStripeSignature } from '../stripe.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: 'export default {fetch(){return new Response()}}',
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
}));

const WEBHOOK_SECRET = 'whsec_test_secret_1234567890';
const env = {
  CATALOGUE_ORIGIN: 'https://catalogue.example',
  SITES_ORIGIN: 'https://pages.example',
  STRIPE_SECRET_KEY: 'sk_test_12345',
  STRIPE_WEBHOOK_SECRET: WEBHOOK_SECRET,
  STRIPE_PRICE_MONTHLY: 'price_monthly_3usd',
  STRIPE_PRICE_YEARLY: 'price_yearly_24usd',
};

const accountId = 'acct_billing_test_1';
const sessionToken = `lsa_${randomBytes(32).toString('hex')}`;
const auth = { Authorization: `Bearer ${sessionToken}` };
const siteAuth = (slug = 'ls-billing1') => ({ ...auth, 'X-Langscape-Site': slug });

function signStripePayload(payload, secret = WEBHOOK_SECRET, timestamp = Math.floor(Date.now() / 1000)) {
  const digest = createHmac('sha256', secret).update(`${timestamp}.${payload}`).digest('hex');
  return `t=${timestamp},v1=${digest}`;
}

function request(path, options, stripeFetch) {
  return serve(new Request(env.CATALOGUE_ORIGIN + path, options), env, async () => new Response(), stripeFetch);
}

async function sendWebhook(event, opts = {}) {
  const body = typeof event === 'string' ? event : JSON.stringify(event);
  const sig = opts.signature ?? signStripePayload(body, opts.secret ?? WEBHOOK_SECRET, opts.timestamp);
  return request('/api/billing/webhook', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(sig ? { 'Stripe-Signature': sig } : {}),
    },
    body,
  });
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
  const now = Date.now();
  await env.DB.prepare('INSERT INTO accounts(id,email,email_verified,display_name,plan,created,updated) VALUES (?,?,?,?,?,?,?)')
    .bind(accountId, 'billing@example.com', 1, 'Billing User', 'free', now, now).run();
  await env.DB.prepare('INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES (?,?,?,?,?)')
    .bind(createHash('sha256').update(sessionToken).digest('hex'), accountId, now, now, now + 86_400_000).run();
  await env.DB.prepare("INSERT INTO sites(slug,token_hash,plan,account_id) VALUES (?,?,'free',?)")
    .bind('ls-billing1', createHash('sha256').update(randomBytes(32).toString('hex')).digest('hex'), accountId).run();
});

after(async () => { await mf.dispose(); });

test('verifyStripeSignature validates HMAC-SHA256, multiple v1 signatures, and timestamp tolerance', async () => {
  const now = 1_750_000_000;
  const body = '{"id":"evt_1","type":"test"}';
  const goodSig = signStripePayload(body, WEBHOOK_SECRET, now);
  assert.equal(await verifyStripeSignature(body, goodSig, WEBHOOK_SECRET, now), true);

  // Supports secret rotation with multiple v1 values
  const rotated = `t=${now},v1=${'a'.repeat(64)},v1=${goodSig.split('v1=')[1]}`;
  assert.equal(await verifyStripeSignature(body, rotated, WEBHOOK_SECRET, now), true);

  // Rejects tampered payload, wrong secret, stale timestamp, and missing header
  assert.equal(await verifyStripeSignature(body + ' ', goodSig, WEBHOOK_SECRET, now), false);
  assert.equal(await verifyStripeSignature(body, signStripePayload(body, 'whsec_wrong', now), WEBHOOK_SECRET, now), false);
  assert.equal(await verifyStripeSignature(body, signStripePayload(body, WEBHOOK_SECRET, now - 301), WEBHOOK_SECRET, now), false);
  assert.equal(await verifyStripeSignature(body, '', WEBHOOK_SECRET, now), false);
});

test('POST /api/account/billing/checkout creates monthly and yearly Stripe Checkout sessions and guards auth/config', async () => {
  // Requires authentication
  assert.equal((await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'month' }),
  })).status, 401);

  // Legacy per-site billing routes are removed
  assert.equal((await request('/api/billing/checkout', {
    method: 'POST',
    headers: { ...siteAuth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'month' }),
  })).status, 404);
  assert.equal((await request('/api/billing/portal', {
    method: 'POST',
    headers: siteAuth(),
  })).status, 404);

  // Validates interval
  assert.equal((await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'week' }),
  })).status, 400);

  // Monthly checkout sends expected form parameters
  const calls = [];
  const fakeStripe = async (url, init) => {
    calls.push({ url, init, params: new URLSearchParams(init.body) });
    return Response.json({ id: 'cs_test_1', url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
  };
  const monthly = await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'month' }),
  }, fakeStripe);
  assert.equal(monthly.status, 200);
  assert.deepEqual(await monthly.json(), { url: 'https://checkout.stripe.com/c/pay/cs_test_1' });
  assert.equal(calls[0].url, 'https://api.stripe.com/v1/checkout/sessions');
  assert.equal(calls[0].init.headers.Authorization, 'Bearer sk_test_12345');
  assert.equal(calls[0].params.get('line_items[0][price]'), 'price_monthly_3usd');
  assert.equal(calls[0].params.get('client_reference_id'), accountId);
  assert.equal(calls[0].params.get('metadata[account_id]'), accountId);
  assert.equal(calls[0].params.get('subscription_data[metadata][account_id]'), accountId);
  assert.equal(calls[0].params.get('customer_email'), 'billing@example.com');
  assert.equal(calls[0].params.get('allow_promotion_codes'), 'true');
  assert.equal(calls[0].params.get('success_url'), 'https://catalogue.example/billing/success?session_id={CHECKOUT_SESSION_ID}');
  assert.equal(calls[0].params.get('cancel_url'), 'https://catalogue.example/billing/cancel');

  // Yearly checkout selects yearly price
  const yearly = await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'year' }),
  }, fakeStripe);
  assert.equal(yearly.status, 200);
  assert.equal(calls[1].params.get('line_items[0][price]'), 'price_yearly_24usd');
  assert.equal(calls[1].params.get('metadata[interval]'), 'year');

  // Returns 503 when Stripe is not configured
  const unconfigured = await serve(
    new Request(env.CATALOGUE_ORIGIN + '/api/account/billing/checkout', {
      method: 'POST',
      headers: { ...auth, 'Content-Type': 'application/json' },
      body: JSON.stringify({ interval: 'month' }),
    }),
    { ...env, STRIPE_SECRET_KEY: '' },
    async () => new Response(),
    fakeStripe,
  );
  assert.equal(unconfigured.status, 503);
});

test('Stripe webhooks upgrade, survive slug renames, handle portal, deduplicate, and downgrade on cancel', async () => {
  const nowSec = Math.floor(Date.now() / 1000);

  // Reject unsigned webhook
  assert.equal((await sendWebhook({ id: 'evt_bad', type: 'checkout.session.completed', data: { object: {} } }, { signature: 't=1,v1=bad' })).status, 400);

  // Portal fails before a Stripe customer exists
  assert.equal((await request('/api/account/billing/portal', { method: 'POST', headers: auth })).status, 400);

  // 1. checkout.session.completed unlocks Paid tier immediately
  const completedRes = await sendWebhook({
    id: 'evt_checkout_1',
    type: 'checkout.session.completed',
    created: nowSec,
    data: {
      object: {
        mode: 'subscription',
        payment_status: 'paid',
        client_reference_id: accountId,
        customer: 'cus_123',
        subscription: 'sub_123',
        metadata: { account_id: accountId, interval: 'year' },
      },
    },
  });
  assert.equal(completedRes.status, 200);
  assert.deepEqual(await completedRes.json(), { received: true });

  // Duplicate event is ignored cleanly
  const dupRes = await sendWebhook({
    id: 'evt_checkout_1',
    type: 'checkout.session.completed',
    created: nowSec,
    data: { object: { mode: 'subscription' } },
  });
  assert.equal(dupRes.status, 200);
  assert.deepEqual(await dupRes.json(), { received: true, duplicate: true });

  // Verify GET /api/site reflects Paid plan & billing metadata
  const siteAfterCheckout = await (await request('/api/site', { headers: siteAuth() })).json();
  assert.equal(siteAfterCheckout.plan, 'paid');
  assert.equal(siteAfterCheckout.canCustomSlug, true);
  assert.equal(siteAfterCheckout.limit, 1_073_741_824);
  assert.deepEqual(siteAfterCheckout.billing, {
    enabled: true,
    status: 'active',
    interval: 'year',
    periodEnd: 0,
    cancelAtPeriodEnd: false,
    hasCustomer: true,
  });

  // Duplicate checkout is blocked with 409 while active
  assert.equal((await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'month' }),
  })).status, 409);

  // 2. Rename custom slug — future webhooks must still match by subscription/customer ID
  const renameRes = await request('/api/site', {
    method: 'PATCH',
    headers: { ...siteAuth(), 'Content-Type': 'application/json' },
    body: JSON.stringify({ slug: 'kestrel-lang' }),
  });
  assert.equal(renameRes.status, 200);

  // 3. customer.subscription.updated (including Basil item-level current_period_end + cancel_at_period_end)
  const periodEndSec = nowSec + 365 * 86400;
  const subUpdated = await sendWebhook({
    id: 'evt_sub_upd_1',
    type: 'customer.subscription.updated',
    created: nowSec + 5,
    data: {
      object: {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'active',
        cancel_at_period_end: true,
        metadata: { account_id: accountId },
        items: {
          data: [{
            current_period_end: periodEndSec,
            price: { recurring: { interval: 'year' } },
          }],
        },
      },
    },
  });
  assert.equal(subUpdated.status, 200);

  const siteAfterUpdate = await (await request('/api/site', { headers: siteAuth('kestrel-lang') })).json();
  assert.equal(siteAfterUpdate.slug, 'kestrel-lang');
  assert.equal(siteAfterUpdate.plan, 'paid');
  assert.equal(siteAfterUpdate.billing.periodEnd, periodEndSec * 1000);
  assert.equal(siteAfterUpdate.billing.cancelAtPeriodEnd, true);

  // 4. Customer Portal session works with stored customer ID
  let portalParams;
  const portalRes = await request('/api/account/billing/portal', { method: 'POST', headers: auth }, async (url, init) => {
    assert.equal(url, 'https://api.stripe.com/v1/billing_portal/sessions');
    portalParams = new URLSearchParams(init.body);
    return Response.json({ url: 'https://billing.stripe.com/p/session/test_1' });
  });
  assert.equal(portalRes.status, 200);
  assert.deepEqual(await portalRes.json(), { url: 'https://billing.stripe.com/p/session/test_1' });
  assert.equal(portalParams.get('customer'), 'cus_123');
  assert.equal(portalParams.get('return_url'), 'https://catalogue.example/billing/return');

  // 5. customer.subscription.deleted downgrades back to Free while keeping customer ID for resubscribing
  const subDeleted = await sendWebhook({
    id: 'evt_sub_del_1',
    type: 'customer.subscription.deleted',
    created: nowSec + 10,
    data: {
      object: {
        id: 'sub_123',
        customer: 'cus_123',
        status: 'canceled',
        current_period_end: periodEndSec,
        metadata: { account_id: accountId },
      },
    },
  });
  assert.equal(subDeleted.status, 200);

  const siteAfterCancel = await (await request('/api/site', { headers: siteAuth('kestrel-lang') })).json();
  assert.equal(siteAfterCancel.plan, 'free');
  assert.equal(siteAfterCancel.canCustomSlug, false);
  assert.equal(siteAfterCancel.limit, 10_000_000);
  assert.equal(siteAfterCancel.billing.status, 'canceled');
  assert.equal(siteAfterCancel.billing.hasCustomer, true);

  // Resubscribing reuses the existing Stripe customer ID
  let resubParams;
  const resubRes = await request('/api/account/billing/checkout', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ interval: 'month' }),
  }, async (_url, init) => {
    resubParams = new URLSearchParams(init.body);
    return Response.json({ id: 'cs_resub', url: 'https://checkout.stripe.com/c/pay/cs_resub' });
  });
  assert.equal(resubRes.status, 200);
  assert.equal(resubParams.get('customer'), 'cus_123');

  // 6. collect() sweeps old stripe_events rows
  await env.DB.prepare('UPDATE stripe_events SET created=0').run();
  await collect(env);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM stripe_events').first('n'), 0);
});

test('billing landing pages render on CATALOGUE_ORIGIN with noindex and strict CSP', async () => {
  for (const path of ['/billing/success', '/billing/cancel', '/billing/return']) {
    const res = await request(path, { method: 'GET' });
    assert.equal(res.status, 200);
    assert.match(res.headers.get('Content-Type'), /text\/html/);
    assert.match(res.headers.get('X-Robots-Tag'), /noindex/);
    assert.match(res.headers.get('Content-Security-Policy'), /default-src 'none'/);
    const html = await res.text();
    assert.match(html, /Obsidian/);
    assert.match(html, /class="sand-haze"/);
    assert.match(html, /class="sand-drift"/);
  }
  // Never exposed on SITES_ORIGIN
  const onSites = await serve(new Request(env.SITES_ORIGIN + '/billing/success'), env, async () => new Response());
  assert.equal(onSites.status, 404);
});
