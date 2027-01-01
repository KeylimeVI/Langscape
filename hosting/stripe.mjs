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
import { ATREIDES_FONT_FACES_CSS, ATREIDES_FONT_PRELOADS } from './ui-fonts.mjs';

const STRIPE_API_BASE = 'https://api.stripe.com/v1';
const SIGNATURE_TOLERANCE_SECONDS = 300;
const HEX_64_RE = /^[0-9a-f]{64}$/i;
const PAID_STATUSES = new Set(['active', 'trialing', 'past_due']);
const FREE_STATUSES = new Set(['canceled', 'unpaid', 'incomplete_expired', 'paused']);

export function billingConfigured(env) {
  return Boolean(
    typeof env?.STRIPE_SECRET_KEY === 'string' && env.STRIPE_SECRET_KEY.trim() &&
    typeof env?.STRIPE_PRICE_MONTHLY === 'string' && env.STRIPE_PRICE_MONTHLY.trim() &&
    typeof env?.STRIPE_PRICE_YEARLY === 'string' && env.STRIPE_PRICE_YEARLY.trim()
  );
}

export function priceIdForInterval(env, interval) {
  if (interval === 'month') return typeof env?.STRIPE_PRICE_MONTHLY === 'string' ? env.STRIPE_PRICE_MONTHLY.trim() : '';
  if (interval === 'year') return typeof env?.STRIPE_PRICE_YEARLY === 'string' ? env.STRIPE_PRICE_YEARLY.trim() : '';
  return '';
}

export function billingPayload(site, env) {
  const interval = site.billing_interval === 'month' || site.billing_interval === 'year' ? site.billing_interval : '';
  const periodEnd = Number(site.billing_period_end);
  return {
    enabled: billingConfigured(env),
    status: typeof site.billing_status === 'string' ? site.billing_status : '',
    interval,
    periodEnd: Number.isSafeInteger(periodEnd) && periodEnd > 0 ? periodEnd : 0,
    cancelAtPeriodEnd: Boolean(site.billing_cancel_at_period_end),
    hasCustomer: Boolean(site.stripe_customer_id),
  };
}

export function planForSubscriptionStatus(status, currentPlan) {
  if (PAID_STATUSES.has(status)) return 'paid';
  if (FREE_STATUSES.has(status)) return 'free';
  return currentPlan === 'paid' ? 'paid' : 'free';
}

export function isActiveSubscriptionStatus(status) {
  return PAID_STATUSES.has(status);
}

export function extractId(value) {
  if (typeof value === 'string') return value;
  if (value && typeof value === 'object' && typeof value.id === 'string') return value.id;
  return '';
}

export function extractSubscriptionDetails(sub) {
  const subscriptionId = extractId(sub);
  const customerId = extractId(sub?.customer);
  const status = typeof sub?.status === 'string' ? sub.status : '';
  const firstItem = Array.isArray(sub?.items?.data) ? sub.items.data[0] : undefined;
  const rawPeriodEnd = Number(sub?.current_period_end ?? firstItem?.current_period_end ?? 0);
  const periodEnd = Number.isFinite(rawPeriodEnd) && rawPeriodEnd > 0 ? Math.trunc(rawPeriodEnd * 1000) : 0;
  const rawInterval = firstItem?.price?.recurring?.interval ?? firstItem?.plan?.interval ?? sub?.metadata?.interval ?? '';
  const interval = rawInterval === 'month' || rawInterval === 'year' ? rawInterval : '';
  const cancelAtPeriodEnd = sub?.cancel_at_period_end ? 1 : 0;
  const accountId = typeof sub?.metadata?.account_id === 'string' ? sub.metadata.account_id : '';
  return { subscriptionId, customerId, status, periodEnd, interval, cancelAtPeriodEnd, accountId };
}

function safeHttpsUrl(value) {
  try {
    const parsed = new URL(value);
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) return '';
    return parsed.href;
  } catch {
    return '';
  }
}

async function stripePost(env, path, params, fetchFn = fetch) {
  const key = typeof env?.STRIPE_SECRET_KEY === 'string' ? env.STRIPE_SECRET_KEY.trim() : '';
  if (!key) throw new Problem(503, 'Billing is not configured on this server yet.');

  let response;
  try {
    response = await fetchFn(`${STRIPE_API_BASE}${path}`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${key}`,
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: new URLSearchParams(params).toString(),
    });
  } catch {
    throw new Problem(502, 'Could not reach Stripe. Please try again later.');
  }

  let data;
  try {
    data = await response.json();
  } catch {
    throw new Problem(502, 'Stripe returned an invalid response.');
  }

  if (!response.ok) {
    console.error('Stripe API error', response.status, data?.error?.type, data?.error?.code);
    throw new Problem(502, 'Unable to start billing session. Please try again later.');
  }
  return data;
}

export async function createCheckoutSession(env, { accountId, email, interval, customerId, fromWeb = false, fetchFn = fetch }) {
  if (!accountId) {
    throw new Problem(401, 'Sign in to your Langscape account to upgrade.');
  }
  if (interval !== 'month' && interval !== 'year') {
    throw new Problem(400, 'Choose a monthly or yearly billing interval.');
  }
  const priceId = priceIdForInterval(env, interval);
  if (!priceId || !env?.STRIPE_SECRET_KEY?.trim()) {
    throw new Problem(503, 'Billing is not configured on this server yet.');
  }

  const origin = env.CATALOGUE_ORIGIN.replace(/\/$/, '');
  const params = {
    mode: 'subscription',
    'line_items[0][price]': priceId,
    'line_items[0][quantity]': '1',
    client_reference_id: accountId,
    'metadata[account_id]': accountId,
    'subscription_data[metadata][account_id]': accountId,
    'metadata[interval]': interval,
    'subscription_data[metadata][interval]': interval,
    allow_promotion_codes: 'true',
    success_url: fromWeb ? `${origin}/publish?billing=success` : `${origin}/billing/success?session_id={CHECKOUT_SESSION_ID}`,
    cancel_url: fromWeb ? `${origin}/publish?billing=cancel` : `${origin}/billing/cancel`,
  };
  if (customerId) {
    params.customer = customerId;
  } else if (email) {
    params.customer_email = email;
  }

  const session = await stripePost(env, '/checkout/sessions', params, fetchFn);
  const url = safeHttpsUrl(session?.url);
  if (!url) throw new Problem(502, 'Stripe did not return a valid checkout URL.');
  return { id: String(session.id || ''), url };
}

export async function createPortalSession(env, { customerId, fromWeb = false, fetchFn = fetch }) {
  if (!env?.STRIPE_SECRET_KEY?.trim()) {
    throw new Problem(503, 'Billing is not configured on this server yet.');
  }
  if (!customerId) {
    throw new Problem(400, 'No Stripe billing account is linked to this account yet.');
  }

  const origin = env.CATALOGUE_ORIGIN.replace(/\/$/, '');
  const session = await stripePost(env, '/billing_portal/sessions', {
    customer: customerId,
    return_url: fromWeb ? `${origin}/publish?billing=return` : `${origin}/billing/return`,
  }, fetchFn);
  const url = safeHttpsUrl(session?.url);
  if (!url) throw new Problem(502, 'Stripe did not return a valid billing portal URL.');
  return { url };
}

function hexToBytes(hex) {
  const out = new Uint8Array(hex.length / 2);
  for (let i = 0; i < out.length; i++) {
    out[i] = parseInt(hex.slice(i * 2, i * 2 + 2), 16);
  }
  return out;
}

function constantTimeEqual(a, b) {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

export async function verifyStripeSignature(
  rawBody,
  signatureHeader,
  webhookSecret,
  nowSeconds = Math.floor(Date.now() / 1000),
) {
  if (typeof rawBody !== 'string' || typeof signatureHeader !== 'string' || typeof webhookSecret !== 'string' || !webhookSecret) {
    return false;
  }

  let timestamp = NaN;
  const signatures = [];
  for (const part of signatureHeader.split(',')) {
    const eq = part.indexOf('=');
    if (eq === -1) continue;
    const key = part.slice(0, eq).trim();
    const value = part.slice(eq + 1).trim();
    if (key === 't' && /^\d+$/.test(value)) {
      timestamp = Number(value);
    } else if (key === 'v1' && HEX_64_RE.test(value)) {
      signatures.push(value.toLowerCase());
    }
  }

  if (!Number.isSafeInteger(timestamp) || !signatures.length) return false;
  if (Math.abs(nowSeconds - timestamp) > SIGNATURE_TOLERANCE_SECONDS) return false;

  const encoder = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    encoder.encode(webhookSecret),
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );
  const mac = new Uint8Array(await crypto.subtle.sign('HMAC', cryptoKey, encoder.encode(`${timestamp}.${rawBody}`)));

  let matched = false;
  for (const candidate of signatures) {
    if (constantTimeEqual(mac, hexToBytes(candidate))) matched = true;
  }
  return matched;
}

export function billingLandingPage(pathname) {
  const pages = {
    '/billing/success': {
      title: 'Langscape Publish Pro',
      heading: 'You’re subscribed to Langscape Publish Pro',
      body: 'Your subscription is active. You can close this tab, return to Obsidian, and click Refresh plan (if it has not updated automatically) to unlock up to 10 published vaults, 1 GB storage per vault, custom site addresses, and all themes.',
    },
    '/billing/cancel': {
      title: 'Checkout canceled · Langscape Publish',
      heading: 'Checkout canceled',
      body: 'No charge was made and your account remains on the Free plan. You can close this tab and return to Obsidian anytime.',
    },
    '/billing/return': {
      title: 'Billing updated · Langscape Publish',
      heading: 'Billing settings updated',
      body: 'You can close this tab and return to Obsidian. Click Refresh plan in Publishing settings to sync any subscription changes.',
    },
  };
  const page = pages[pathname];
  if (!page) return new Response('Not found', { status: 404 });

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let bin = '';
  for (const b of bytes) bin += String.fromCharCode(b);
  const nonce = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');

  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>${page.title}</title>
${ATREIDES_FONT_PRELOADS}
<style>
${ATREIDES_FONT_FACES_CSS}
:root{color-scheme:dark;font-family:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;${ATREIDES_SAND_TOKENS_DARK_CSS}}
*{box-sizing:border-box}
body{margin:0;min-height:100vh;display:grid;place-items:center;padding:24px;background:#050607;color:#d3cec3;
background-image:radial-gradient(ellipse 72% 46rem at 24% 0%,#090a0b,#050607 52%,transparent 86%),radial-gradient(ellipse 52% 38rem at 82% 8%,rgba(18,34,28,.38),transparent 74%),radial-gradient(ellipse 82% 38rem at 28% 100%,var(--sand-floor),transparent 76%);background-attachment:fixed}
body::before{content:"";position:fixed;inset:0 0 auto;height:2px;z-index:60;pointer-events:none;background:linear-gradient(90deg,#1b342b 0%,rgba(196,176,139,.65) 22%,#e4d7bc 50%,rgba(196,176,139,.65) 78%,#1b342b 100%)}
main{position:relative;z-index:1;max-width:500px;width:100%;padding:30px 32px;border-radius:3px;border:1px solid rgba(196,176,139,.24);background:rgba(10,11,12,.95);box-shadow:0 14px 36px rgba(0,0,0,.6)}
${ATREIDES_SAND_HAZE_CSS}
.kicker{display:inline-flex;align-items:center;gap:8px;font-family:"IBM Plex Mono",ui-monospace,monospace;font-size:.7rem;letter-spacing:.2em;text-transform:uppercase;color:#c4b08b;margin:0 0 10px}
.kicker svg{color:#c4b08b;flex:0 0 auto}
h1{margin:0 0 12px;font-family:"Marcellus",Georgia,serif;font-weight:400;font-size:1.55rem;line-height:1.25;color:#e5ded0}
p{margin:0;line-height:1.65;color:#9fa4a0}
.actions{margin-top:20px}
.cta{display:inline-block;padding:9px 16px;border-radius:2px;border:1px solid rgba(196,176,139,.42);background:#1a3129;color:#e5ded0;text-decoration:none;font-size:.9rem;font-weight:500;transition:background-color .16s ease,border-color .16s ease,color .16s ease}
.cta:hover{background:#234237;border-color:#e4d7bc;color:#e4d7bc}
${ATREIDES_ORBIT_BTN_CSS}
</style>
</head>
<body>
${ATREIDES_SAND_CANVAS_HTML}
<main>
<p class="kicker">${lamAlifSvg({ className: 'brand-mark', width: 13, height: 19, strokeWidth: 2.7 })}<span>Langscape Publish</span></p>
<h1>${page.heading}</h1>
<p>${page.body}</p>
<div class="actions"><a class="cta at-orbit-btn" href="/publish">${orbitButtonSvg('billing')}Return to Publish Settings</a></div>
</main>
<script nonce="${nonce}">${ATREIDES_SAND_CANVAS_JS}</script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
