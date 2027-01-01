import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { strToU8, zipSync } from 'fflate';
import { serve, collect } from '../service.mjs';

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
  STRIPE_SECRET_KEY: 'sk_test_web_123',
  STRIPE_PRICE_MONTHLY: 'price_monthly_3usd',
  STRIPE_PRICE_YEARLY: 'price_yearly_24usd',
};

const zip = files => zipSync(
  Object.fromEntries(Object.entries(files).map(([name, value]) => [name, typeof value === 'string' ? strToU8(value) : value])),
  { level: 0 },
);
const render = async () => new Response(zip({ 'index.html': 'home', 'grammar/index.html': 'grammar' }));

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

function extractSessionCookie(res) {
  const cookies = typeof res.headers.getSetCookie === 'function'
    ? res.headers.getSetCookie()
    : [res.headers.get('Set-Cookie') || ''];
  const match = cookies.find(c => c.startsWith('langscape_web_session='));
  return match ? match.split(';')[0] : '';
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

test('GET /publish serves Atreides dashboard with nonce CSP and redirects legacy origin', async () => {
  const legacy = await request('/publish', {}, undefined, env.LEGACY_CATALOGUE_ORIGIN);
  assert.equal(legacy.status, 302);
  assert.equal(legacy.headers.get('Location'), 'https://api.langscape.dev/publish');

  const page = await request('/publish');
  assert.equal(page.status, 200);
  const csp = page.headers.get('Content-Security-Policy') || '';
  assert.match(csp, /script-src 'nonce-/);
  assert.match(csp, /font-src 'self'/);
  const html = await page.text();
  assert.match(html, /Publish Settings/);
  assert.match(html, /#050607/);
  assert.match(html, /#c4b08b/);
  assert.match(html, /Marcellus/);
  assert.match(html, /@font-face/);
  assert.match(html, /\/assets\/fonts\/marcellus\.woff2/);
  assert.match(html, /class="brand-mark"/);
  assert.match(html, /class="darkmode"/);
  assert.match(html, /class="dayIcon"/);
  assert.match(html, /class="nightIcon"/);
  assert.match(html, /at-orbit-fx/);
  assert.match(html, /theme-preview-pop/);
  assert.match(html, /Obsidian Default/);
  assert.match(html, /Default Color Mode/);
  assert.match(html, /pub-banner-fall-near/);
  assert.match(html, /pub-banner-fall-far/);
  assert.match(html, /class="sand-haze"/);
  assert.match(html, /class="sand-drift"/);
  assert.match(html, /at-sand-veil-a/);
  assert.match(html, /--sand-floor:/);
  assert.match(html, /mkStreak/);
  assert.match(html, /\.save-bar\[hidden\]\s*\{\s*display:\s*none;/);
  assert.match(html, /Visible folders and files/);
  assert.match(html, /Vault root/);
  assert.match(html, /List in the public Langscape Catalogue/);
  assert.match(html, /Catalogue Banner Image/);
  assert.match(html, /Redeem Pro Code/);
  assert.match(html, /\/api\/site\/rebuild/);
  assert.doesNotMatch(html, /#7a342c|122,\s*52,\s*44/);
  assert.doesNotMatch(html, /List in the public Conlang Catalogue|Featured Folders|Visit ↗|text:\s*'Rename'/);
  assert.doesNotMatch(html, /Start free site without an account|Use a site recovery token|Link an existing site token|\/api\/web\/claim|\/api\/web\/token-login|\/api\/account\/sites\/link/);

  for (const fontFile of ['marcellus.woff2', 'inter.woff2', 'ibm-plex-mono.woff2']) {
    const fontRes = await request(`/assets/fonts/${fontFile}`);
    assert.equal(fontRes.status, 200, fontFile);
    assert.equal(fontRes.headers.get('Content-Type'), 'font/woff2');
    assert((await fontRes.arrayBuffer()).byteLength > 10_000);
  }

  const unauthState = await (await request('/api/web/state')).json();
  assert.equal(unauthState.authenticated, false);
  assert.equal(unauthState.providers.google, true);
  assert.equal(unauthState.providers.discord, true);
  assert(unauthState.presets.some(p => p.id === 'atreides'));
});

test('web OAuth flow creates HttpOnly web session, manages sites, persists settings, and enforces CSRF', async () => {
  const start = await request('/auth/google/start?flow=web');
  assert.equal(start.status, 302);
  const authUrl = new URL(start.headers.get('Location'));
  const state = authUrl.searchParams.get('state');
  const challenge = authUrl.searchParams.get('code_challenge');
  const oauthCookie = (start.headers.get('Set-Cookie') || '').split(';')[0];

  const mockFetch = async (url, init) => {
    if (String(url).includes('token')) {
      const params = new URLSearchParams(init.body);
      assert.equal(createHash('sha256').update(params.get('code_verifier')).digest('base64url'), challenge);
      return Response.json({ access_token: 'tok' });
    }
    return Response.json({ sub: 'g-web-1', email: 'paul@caladan.example', email_verified: true, name: 'Paul Atreides' });
  };

  const cb = await request(
    `/auth/google/callback?code=abc&state=${state}`,
    { headers: { Cookie: oauthCookie } },
    mockFetch,
  );
  assert.equal(cb.status, 302);
  assert.equal(cb.headers.get('Location'), 'https://api.langscape.dev/publish');
  const webCookie = extractSessionCookie(cb);
  assert.match(webCookie, /^langscape_web_session=lsw_[a-f0-9]{64}$/);

  const stateRes = await (await request('/api/web/state', { headers: { Cookie: webCookie } })).json();
  assert.equal(stateRes.authenticated, true);
  assert.equal(stateRes.account.displayName, 'Paul Atreides');
  assert.equal(stateRes.sites.length, 0);

  // CSRF checks: missing header or bad origin must be rejected on mutating web requests.
  assert.equal((await request('/api/account/sites', {
    method: 'POST',
    headers: { Cookie: webCookie, Origin: env.CATALOGUE_ORIGIN },
  })).status, 403);
  assert.equal((await request('/api/account/sites', {
    method: 'POST',
    headers: { Cookie: webCookie, Origin: 'https://evil.example', 'X-Langscape-Web': '1' },
  })).status, 403);

  // Create site via web session
  const createdRes = await request('/api/account/sites', {
    method: 'POST',
    headers: webHeaders(webCookie),
  });
  assert.equal(createdRes.status, 201);
  const { site } = await createdRes.json();

  // Save site settings (free plan blocks Pro-only preset/CSS/watermark, allows accent/background/defaultMode)
  const badTheme = await request('/api/site', {
    method: 'PATCH',
    headers: webHeaders(webCookie, { 'Content-Type': 'application/json', 'X-Langscape-Site': site.slug }),
    body: JSON.stringify({ theme: { preset: 'atreides' } }),
  });
  assert.equal(badTheme.status, 403);

  const patchFree = await request('/api/site', {
    method: 'PATCH',
    headers: webHeaders(webCookie, { 'Content-Type': 'application/json', 'X-Langscape-Site': site.slug }),
    body: JSON.stringify({
      title: 'Chakobsa Reference',
      description: 'Field notes from Arrakis',
      tags: ['desert', 'conlang'],
      listed: true,
      homepage: 'Start.md',
      showProperties: false,
      include: ['*'],
      exclude: ['Private/', 'Draft.md'],
      theme: {
        preset: '',
        accentColor: '#2563eb',
        backgroundColor: '#12151c',
        defaultMode: 'light',
      },
    }),
  });
  assert.equal(patchFree.status, 200);
  const freeUpdated = await patchFree.json();
  assert.equal(freeUpdated.title, 'Chakobsa Reference');
  assert.equal(freeUpdated.homepage, 'Start.md');
  assert.equal(freeUpdated.showProperties, false);
  assert.deepEqual(freeUpdated.include, ['*']);
  assert.deepEqual(freeUpdated.exclude, ['Draft.md', 'Private/']);
  assert.equal(freeUpdated.theme.preset, '');
  assert.equal(freeUpdated.theme.accentColor, '#2563eb');
  assert.equal(freeUpdated.theme.backgroundColor, '#12151c');
  assert.equal(freeUpdated.theme.defaultMode, 'light');
  assert(freeUpdated.settingsUpdated > 0);

  // Upgrade account to Pro and save Atreides theme + vault background path + rename slug
  await env.DB.prepare("UPDATE accounts SET plan='paid' WHERE id=?").bind(stateRes.account.id).run();
  await env.DB.prepare("UPDATE sites SET plan='paid' WHERE slug=?").bind(site.slug).run();

  const patchPro = await request('/api/site', {
    method: 'PATCH',
    headers: webHeaders(webCookie, { 'Content-Type': 'application/json', 'X-Langscape-Site': site.slug }),
    body: JSON.stringify({
      slug: 'chakobsa',
      theme: {
        preset: 'atreides',
        accentColor: '#c4b08b',
        backgroundColor: '#0b0c0d',
        backgroundImage: 'Assets/banner.png',
        customCss: 'h1 { letter-spacing: 0.05em; }',
        hideWatermark: true,
      },
    }),
  });
  assert.equal(patchPro.status, 200);
  const proUpdated = await patchPro.json();
  assert.equal(proUpdated.slug, 'chakobsa');
  assert.equal(proUpdated.theme.preset, 'atreides');
  assert.equal(proUpdated.theme.backgroundImage, 'Assets/banner.png');
  assert.equal(proUpdated.theme.hideWatermark, true);

  // Web -> Obsidian handoff (account mode)
  const linkRes = await request('/api/web/obsidian-link', {
    method: 'POST',
    headers: webHeaders(webCookie, { 'Content-Type': 'application/json' }),
    body: JSON.stringify({ slug: 'chakobsa' }),
  });
  assert.equal(linkRes.status, 200);
  const linkData = await linkRes.json();
  assert.match(linkData.deepLink, /^obsidian:\/\/langscape-auth\?handoff=[a-f0-9]{64}&origin=/);
  assert.equal(linkData.slug, 'chakobsa');

  const exchanged = await request('/api/web/handoff/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: linkData.code }),
  });
  assert.equal(exchanged.status, 200);
  const authPayload = await exchanged.json();
  assert.equal(authPayload.mode, 'account');
  assert.equal(authPayload.slug, 'chakobsa');
  assert.match(authPayload.sessionToken, /^lsa_[a-f0-9]{64}$/);

  // Single-use enforced
  const replay = await request('/api/web/handoff/exchange', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: linkData.code }),
  });
  assert.equal(replay.status, 400);

  // Obsidian pushes vault manifest + publishes zip with bundled langscape-theme/bg.png -> vault path preserved!
  const bearerHeaders = { Authorization: `Bearer ${authPayload.sessionToken}`, 'X-Langscape-Site': 'chakobsa' };
  const manifestRes = await request('/api/site/manifest', {
    method: 'PUT',
    headers: { ...bearerHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      notes: ['Start.md', 'Grammar/Nouns.md'],
      folders: ['Grammar'],
      images: ['Assets/banner.png'],
    }),
  });
  assert.equal(manifestRes.status, 200);

  const publishZip = zip({
    'content/index.md': 'home',
    'content/Grammar/Nouns.md': 'nouns',
    'langscape-theme/bg.png': new Uint8Array([1, 2, 3, 4]),
    'langscape-theme.json': JSON.stringify({
      preset: 'atreides',
      accentColor: '#c4b08b',
      backgroundColor: '#0b0c0d',
      backgroundImage: 'langscape-theme/bg.png',
      customCss: 'h1 { letter-spacing: 0.05em; }',
      hideWatermark: true,
    }),
  });
  const pubRes = await request('/api/publish', {
    method: 'POST',
    headers: {
      ...bearerHeaders,
      'Content-Type': 'application/zip',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify({
        title: 'Chakobsa Reference',
        description: 'Field notes from Arrakis',
        tags: ['desert', 'conlang'],
        listed: true,
        folders: ['Grammar'],
      })),
    },
    body: publishZip,
  });
  assert.equal(pubRes.status, 200);

  const afterPub = await (await request('/api/site', { headers: bearerHeaders })).json();
  assert.equal(afterPub.theme.backgroundImage, 'Assets/banner.png');
  assert.deepEqual(afterPub.vaultManifest.notes, ['Grammar/Nouns.md', 'Start.md']);
  assert.deepEqual(afterPub.vaultManifest.images, ['Assets/banner.png']);

  // Obsidian -> Web handoff with updated vault manifest
  const toWebRes = await request('/api/web/handoff', {
    method: 'POST',
    headers: { ...bearerHeaders, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      vaultManifest: {
        notes: ['Start.md', 'Phonology.md'],
        folders: ['Grammar', 'Lexicon'],
        images: ['Assets/banner.png'],
      },
    }),
  });
  assert.equal(toWebRes.status, 200);
  const { url: handoffUrl } = await toWebRes.json();
  assert.match(handoffUrl, /^https:\/\/api\.langscape\.dev\/publish\/handoff\?code=[a-f0-9]{64}$/);

  const handoffPath = new URL(handoffUrl).pathname + new URL(handoffUrl).search;
  const landing = await request(handoffPath);
  assert.equal(landing.status, 302);
  assert.equal(landing.headers.get('Location'), 'https://api.langscape.dev/publish?site=chakobsa');
  const handoffCookie = extractSessionCookie(landing);
  assert.match(handoffCookie, /^langscape_web_session=lsw_[a-f0-9]{64}$/);

  // Replaying handoff link redirects without setting a cookie
  const landingReplay = await request(handoffPath);
  assert.equal(landingReplay.status, 302);
  assert.equal(extractSessionCookie(landingReplay), '');

  const syncedState = await (await request('/api/web/state', { headers: { Cookie: handoffCookie } })).json();
  assert.equal(syncedState.activeSite.slug, 'chakobsa');
  assert.deepEqual(syncedState.activeSite.vaultManifest.folders, ['Grammar', 'Lexicon']);
  assert.equal(syncedState.activeSite.hasSource, true);

  // Second site on same account can copy vault manifest from first site (multi-site vault workflow)
  const site2Res = await request('/api/account/sites', { method: 'POST', headers: webHeaders(webCookie) });
  assert.equal(site2Res.status, 201);
  const site2 = (await site2Res.json()).site;
  const copyRes = await request('/api/site/manifest/copy', {
    method: 'POST',
    headers: webHeaders(webCookie, { 'Content-Type': 'application/json', 'X-Langscape-Site': site2.slug }),
    body: JSON.stringify({ fromSlug: 'chakobsa' }),
  });
  assert.equal(copyRes.status, 200);
  const copied = await copyRes.json();
  assert.deepEqual(copied.vaultManifest.folders, ['Grammar', 'Lexicon']);

  // Catalogue OAuth flow redirects back to /catalogue with HttpOnly web session cookie
  const catStart = await request('/auth/google/start?flow=catalogue');
  assert.equal(catStart.status, 302);
  const catAuthUrl = new URL(catStart.headers.get('Location'));
  const catState = catAuthUrl.searchParams.get('state');
  const catChallenge = catAuthUrl.searchParams.get('code_challenge');
  const catOauthCookie = (catStart.headers.get('Set-Cookie') || '').split(';')[0];
  const catCb = await request(
    `/auth/google/callback?code=catcode&state=${catState}`,
    { headers: { Cookie: catOauthCookie } },
    async (url, init) => {
      if (String(url).includes('token')) {
        const params = new URLSearchParams(init.body);
        assert.equal(createHash('sha256').update(params.get('code_verifier')).digest('base64url'), catChallenge);
        return Response.json({ access_token: 'tok-cat' });
      }
      return Response.json({ sub: 'g-web-1', email: 'paul@caladan.example', email_verified: true, name: 'Paul Atreides' });
    },
  );
  assert.equal(catCb.status, 302);
  assert.equal(catCb.headers.get('Location'), 'https://api.langscape.dev/catalogue');
  assert.match(extractSessionCookie(catCb), /^langscape_web_session=lsw_[a-f0-9]{64}$/);
});

test('removes non-sign-in web publishing routes, handles logout, and cleans up expired web sessions/handoffs', async () => {
  assert.equal((await request('/api/web/claim', {
    method: 'POST',
    headers: { Origin: env.CATALOGUE_ORIGIN, 'X-Langscape-Web': '1', 'CF-Connecting-IP': '198.51.100.77' },
  })).status, 404);

  assert.equal((await request('/api/web/token-login', {
    method: 'POST',
    headers: { Origin: env.CATALOGUE_ORIGIN, 'X-Langscape-Web': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({ token: 'a'.repeat(64) }),
  })).status, 404);

  assert.equal((await request('/api/claim', { method: 'POST' })).status, 404);

  // Unauthenticated /api/web/obsidian-link is rejected with 401
  assert.equal((await request('/api/web/obsidian-link', {
    method: 'POST',
    headers: { Origin: env.CATALOGUE_ORIGIN, 'X-Langscape-Web': '1', 'Content-Type': 'application/json' },
    body: JSON.stringify({}),
  })).status, 401);

  // Legacy non-account web_sessions (account_id NULL) are rejected and purged
  const legacySessionToken = `lsw_${'c'.repeat(64)}`;
  const legacySessionHash = createHash('sha256').update(legacySessionToken).digest('hex');
  await env.DB.prepare(
    'INSERT INTO web_sessions(token_hash, account_id, site_slug, created, last_used, expires) VALUES (?, NULL, ?, ?, ?, ?)'
  ).bind(legacySessionHash, 'chakobsa', Date.now(), Date.now(), Date.now() + 60_000).run();
  const legacyState = await (await request('/api/web/state', {
    headers: { Cookie: `langscape_web_session=${legacySessionToken}` },
  })).json();
  assert.equal(legacyState.authenticated, false);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM web_sessions WHERE token_hash=?').bind(legacySessionHash).first('n'), 0);

  // Logout clears an account web session
  const activeRow = await env.DB.prepare('SELECT account_id FROM web_sessions LIMIT 1').first();
  assert.ok(activeRow?.account_id);
  const freshSession = `lsw_${'d'.repeat(64)}`;
  await env.DB.prepare(
    'INSERT INTO web_sessions(token_hash, account_id, site_slug, created, last_used, expires) VALUES (?, ?, ?, ?, ?, ?)'
  ).bind(createHash('sha256').update(freshSession).digest('hex'), activeRow.account_id, 'chakobsa', Date.now(), Date.now(), Date.now() + 60_000).run();
  const cookie = `langscape_web_session=${freshSession}`;
  const logout = await request('/api/web/logout', { method: 'POST', headers: webHeaders(cookie) });
  assert.equal(logout.status, 200);
  const afterOut = await (await request('/api/web/state', { headers: { Cookie: cookie } })).json();
  assert.equal(afterOut.authenticated, false);

  // Expired web_sessions and web_handoffs are swept by collect()
  await env.DB.prepare('UPDATE web_sessions SET expires=0').run();
  await env.DB.prepare("INSERT INTO web_handoffs(code_hash,direction,created,expires) VALUES ('deadbeef','to-web',0,0)").run();
  await collect(env);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM web_sessions').first('n'), 0);
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM web_handoffs').first('n'), 0);
});
