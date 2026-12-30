import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { strToU8, zipSync } from 'fflate';
import { serve, collect } from '../service.mjs';
import { readSite, siteURL } from '../reader.mjs';
import { indexZipFromR2, readZipEntryFromR2 } from '../archive.mjs';
import { canonicalPromoCode, generatePromoCode, hashPromoCode } from '../admin.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules:true, script:'export default {fetch(){return new Response()}}', d1Databases:['DB'], r2Buckets:['FILES'],
}));
const env = {CATALOGUE_ORIGIN:'https://catalogue.example', SITES_ORIGIN:'https://pages.example'};
const accountId = 'acct_service_test_1';
const sessionToken = `lsa_${randomBytes(32).toString('hex')}`;
const legacySiteToken = randomBytes(32).toString('hex');
const listing = {title:'Moon grammar', description:'A study', tags:['lunar'], listed:true};
const zip = files => zipSync(Object.fromEntries(Object.entries(files).map(([name,value]) => [name, typeof value === 'string' ? strToU8(value) : value])), {level:0});
const input = zip({'content/index.md':'home', 'content/My Words/Detail.md':'page','content/Other/A.md':'a'});
const output = {'index.html':'home', 'my-words/index.html':'folder', 'my-words/detail.html':'word', 'sound.webm':'abcdef'};
const render = async () => new Response(zip(output));
const get = (url, options) => readSite(new Request(url,options), env);
const request = (path, options, build=render) => serve(new Request(env.CATALOGUE_ORIGIN+path,options), env,build);
const accountAuth = {Authorization:`Bearer ${sessionToken}`};
const auth = {...accountAuth, 'X-Langscape-Site':'alpha'};
const upload = (path, meta=listing, build=render, body=input) => request('/api/'+path, {method:'POST', body,
  headers:{...auth,'Content-Type':'application/zip','X-Langscape-Metadata':encodeURIComponent(JSON.stringify(meta))}}, build);
const remove = () => request('/api/site',{method:'DELETE',headers:auth});
const catalogue = async (query='') => (await request('/catalogue'+query)).text();
const live = siteURL(env,'alpha');

before(async () => {
  Object.assign(env, {DB:await mf.getD1Database('DB'),FILES:await mf.getR2Bucket('FILES')});
  for (const migration of ['0001_catalogue.sql', '0002_themes_and_plans.sql', '0003_claims_and_uploads.sql', '0004_stripe_billing.sql', '0005_accounts_and_oauth.sql', '0006_web_publish_settings.sql', '0007_publish_overhaul.sql']) {
    const schema = await readFile(new URL(`../migrations/${migration}`,import.meta.url),'utf8');
    await env.DB.exec(schema.replace(/^--.*$/gm,'').replaceAll('\n',' ').replaceAll(';',';\n').trim());
  }
  const now = Date.now();
  await env.DB.prepare('INSERT INTO accounts(id,email,email_verified,display_name,plan,created,updated) VALUES (?,?,?,?,?,?,?)')
    .bind(accountId, 'alpha@example.com', 1, 'Alpha Tester', 'free', now, now).run();
  await env.DB.prepare('INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES (?,?,?,?,?)')
    .bind(createHash('sha256').update(sessionToken).digest('hex'), accountId, now, now, now + 86_400_000).run();
  await env.DB.prepare('INSERT INTO sites(slug,token_hash,plan,account_id) VALUES (?,?,?,?)')
    .bind('alpha', createHash('sha256').update(legacySiteToken).digest('hex'), 'free', accountId).run();
});
after(async () => { await mf.dispose(); });

test('account-scoped owner API rejects unauthenticated/token-only calls, bad metadata and file limits before building', async () => {
  assert.equal((await request('/api/site')).status,401);
  assert.equal((await request('/api/site',{headers:{Authorization:`Bearer ${'0'.repeat(64)}`}})).status,401);
  assert.equal((await request('/api/site',{headers:{Authorization:`Bearer ${legacySiteToken}`}})).status,401);
  assert.equal((await request('/api/site',{headers:accountAuth})).status,400);
  assert.equal((await request('/api/claim',{method:'POST'})).status,404);
  assert.equal((await request('/api/site',{headers:auth})).status,200);
  assert.equal((await upload('publish',{...listing,listed:'true'})).status,400);
  assert.equal((await upload('publish',listing,render,new Uint8Array(10_000_001))).status,413);
  assert.equal((await upload('publish',listing,render,zip({'../escape.md':'no'}))).status,400);
  assert.equal((await get(live)).status,404);
});

test('preview expires and never leaks into the catalogue or live site', async () => {
  const result = await upload('preview');
  const {url} = await result.json();
  assert.match(url,/^https:\/\/pages.example\/preview\//);
  const preview = await get(url);
  assert.match(preview.headers.get('X-Robots-Tag'),/noindex/);
  assert.equal(await preview.text(),'home');
  assert.equal((await get(live)).status,404);
  assert.doesNotMatch(await catalogue(),/Moon grammar/);
  await env.DB.prepare('UPDATE sites SET preview_until=0').run();
  assert.equal((await get(url)).status,404);
});

test('opt-in, search, byte ranges, retained source updates and removal', async () => {
  const result = await upload('publish', listing, async request => {
    assert.equal(new URL(request.url).searchParams.get('baseUrl'),'pages.example/sites/alpha');
    assert.equal(request.headers.has('Authorization'),false);
    return render();
  });
  assert.deepEqual(await result.json(),{url:live});
  assert.match(await catalogue('?q=lunar'),/Moon grammar/);
  assert.doesNotMatch(await catalogue('?q=nonmatch'),/Moon grammar/);
  assert.doesNotMatch(await catalogue(),/Featured folders/);
  assert.doesNotMatch(await catalogue(),/Other/);
  assert.equal(await (await get(live+'my-words/detail')).text(),'word');
  assert.equal(await (await get(live+'my-words/')).text(),'folder');
  const clip = await get(live+'sound.webm',{headers:{Range:'bytes=2-1000'}});
  assert.equal(clip.status,206);
  assert.equal(clip.headers.get('Content-Range'),'bytes 2-5/6');
  assert.equal(await clip.text(),'cdef');
  assert.equal((await get(live+'sound.webm',{headers:{Range:'bytes=7-8'}})).status,416);
  assert.equal((await get(live+'content/index.md')).status,404);
  assert.equal((await upload('publish',{...listing,listed:false})).status,200);
  assert.doesNotMatch(await catalogue(),/Moon grammar/);
  assert.equal((await get(live+'my-words/detail')).status,200);
  const failure = await upload('publish',listing,async () => Response.json({error:'Bad export'},{status:400}));
  assert.equal(failure.status,422);
  assert.equal((await get(live+'my-words/detail')).status,200);
  await upload('publish',{...listing},async () => new Response(zip({'index.html':'updated'})));
  assert.equal((await get(live+'my-words/detail')).status,404);
  assert.equal(await (await get(live)).text(),'updated');
  await env.DB.prepare('UPDATE snapshots SET created=0').run();
  await collect(env);
  // Live snapshot + retained source archive (previous snapshots & source cleaned up).
  assert.equal((await env.FILES.list()).objects.length,2);
  assert.equal((await get(live)).status,200);
  assert.equal((await remove()).status,200);
  assert.equal((await get(live)).status,404);
  assert.doesNotMatch(await catalogue(),/Moon grammar/);
});

test('an in-flight build cannot restore content after unpublishing', async () => {
  const pending = await upload('publish', listing, async () => { await remove(); return render(); });
  assert.equal(pending.status,409);
  assert.equal((await get(live)).status,404);
});

test('moderation, hourly quotas and wildcard host isolation', async () => {
  await env.DB.prepare('UPDATE sites SET builds=0,delisted=1').run();
  assert.equal((await upload('publish')).status,403);
  const oldDomain = env.SITE_DOMAIN;
  env.SITE_DOMAIN = 'example.org';
  const result = await upload('publish',{...listing,listed:false});
  assert.equal((await result.json()).url,'https://alpha.example.org/');
  assert.equal((await get('https://alpha.example.org/')).status,200);
  assert.equal((await get('https://alpha.example.org.attacker.example/')).status,404);
  assert.equal((await get(live)).status,404);
  await env.DB.prepare('UPDATE sites SET builds=12').run();
  assert.equal((await upload('preview',{...listing,listed:false})).status,429);
  await env.DB.prepare('UPDATE sites SET suspended=1').run();
  assert.equal((await request('/api/site',{headers:auth})).status,403);
  assert.equal((await get('https://alpha.example.org/')).status,404);
  env.SITE_DOMAIN = oldDomain;
  await env.DB.prepare('UPDATE sites SET suspended=0,delisted=0,builds=0').run();
});

test('plan tiers enforce free defaults and persist paid theme configuration', async () => {
  const freeInfo = await (await request('/api/site', { headers: auth })).json();
  assert.equal(freeInfo.plan, 'free');
  assert.equal(freeInfo.limit, 10_000_000);
  assert.equal(freeInfo.maxFiles, 750);
  assert.equal(freeInfo.chunkSize, 8 * 1024 * 1024);
  assert.equal(freeInfo.canCustomSlug, false);
  assert.equal(freeInfo.presets.length, 11);
  assert(freeInfo.presets.some(p => p.id === 'atreides' && p.name === 'Atreides'));
  assert.equal(freeInfo.theme.preset, '');

  const themedInput = zip({
    'content/index.md': 'home',
    'content/My Words/Detail.md': 'page',
    'langscape-theme.json': JSON.stringify({
      preset: 'vellum-codex',
      accentColor: '#7c2d12',
      backgroundColor: '#f5efe2',
      backgroundImage: '',
      customCss: 'article h1 { letter-spacing: 0.04em; }',
      hideWatermark: true,
      defaultMode: 'light',
    }),
  });

  // Free plan sends plan=free to runner, keeps free accent/background/defaultMode, and strips paid-only fields.
  let seenPlan = '';
  const freePub = await upload('publish', listing, async req => {
    seenPlan = new URL(req.url).searchParams.get('plan');
    return render();
  }, themedInput);
  assert.equal(freePub.status, 200);
  assert.equal(seenPlan, 'free');
  const afterFree = await (await request('/api/site', { headers: auth })).json();
  assert.equal(afterFree.theme.preset, '');
  assert.equal(afterFree.theme.hideWatermark, false);
  assert.equal(afterFree.theme.customCss, '');
  assert.equal(afterFree.theme.accentColor, '#7c2d12');
  assert.equal(afterFree.theme.backgroundColor, '#f5efe2');
  assert.equal(afterFree.theme.defaultMode, 'light');

  // Upgrade to paid plan: sends plan=paid, returns paid limits, and persists sanitized theme.
  await env.DB.prepare("UPDATE accounts SET plan='paid' WHERE id=?").bind(accountId).run();
  await env.DB.prepare("UPDATE sites SET plan='paid' WHERE slug='alpha'").run();
  const paidInfo = await (await request('/api/site', { headers: auth })).json();
  assert.equal(paidInfo.plan, 'paid');
  assert.equal(paidInfo.limit, 1_073_741_824);
  assert.equal(paidInfo.maxFiles, 10_000);
  assert.equal(paidInfo.canCustomSlug, true);

  const paidPub = await upload('publish', listing, async req => {
    seenPlan = new URL(req.url).searchParams.get('plan');
    return render();
  }, themedInput);
  assert.equal(paidPub.status, 200);
  assert.equal(seenPlan, 'paid');
  const afterPaid = await (await request('/api/site', { headers: auth })).json();
  assert.equal(afterPaid.plan, 'paid');
  assert.equal(afterPaid.theme.preset, 'vellum-codex');
  assert.equal(afterPaid.theme.accentColor, '#7c2d12');
  assert.equal(afterPaid.theme.hideWatermark, true);
  assert.match(afterPaid.theme.customCss, /letter-spacing/);
  await env.DB.prepare("UPDATE accounts SET plan='free' WHERE id=?").bind(accountId).run();
  await env.DB.prepare("UPDATE sites SET plan='free', theme='{}', builds=0 WHERE slug='alpha'").run();
});

test('PATCH /api/site blocks free tier, validates reserved/taken slugs, and renames paid sites', async () => {
  const renameAccountId = 'acct_rename_test';
  const renameSession = `lsa_${randomBytes(32).toString('hex')}`;
  const now = Date.now();
  await env.DB.prepare('INSERT INTO accounts(id,email,email_verified,display_name,plan,created,updated) VALUES (?,?,?,?,?,?,?)')
    .bind(renameAccountId, 'rename@example.com', 1, 'Renamer', 'free', now, now).run();
  await env.DB.prepare('INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES (?,?,?,?,?)')
    .bind(createHash('sha256').update(renameSession).digest('hex'), renameAccountId, now, now, now + 86_400_000).run();

  const createRes = await request('/api/account/sites', {
    method: 'POST',
    headers: { Authorization: `Bearer ${renameSession}` },
  });
  assert.equal(createRes.status, 201);
  const createBody = await createRes.json();
  assert.equal('token' in createBody, false);
  const cSite = createBody.site;
  assert.match(cSite.slug, /^ls-[a-z0-9]{8}$/);
  const cAuth = { Authorization: `Bearer ${renameSession}`, 'X-Langscape-Site': cSite.slug, 'Content-Type': 'application/json' };

  // Blocked on Free tier
  const freePatch = await request('/api/site', {
    method: 'PATCH',
    headers: cAuth,
    body: JSON.stringify({ slug: 'custom-vault' }),
  });
  assert.equal(freePatch.status, 403);
  assert.match((await freePatch.json()).error, /Paid plan/);

  // Upgrade to Paid
  await env.DB.prepare("UPDATE accounts SET plan='paid' WHERE id=?").bind(renameAccountId).run();
  await env.DB.prepare('UPDATE sites SET plan=? WHERE slug=?').bind('paid', cSite.slug).run();

  // Publish something first so we can verify serving moves to the new slug
  const pubRes = await request('/api/publish', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${renameSession}`,
      'X-Langscape-Site': cSite.slug,
      'Content-Type': 'application/zip',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify(listing)),
    },
    body: input,
  }, render);
  assert.equal(pubRes.status, 200);

  // Reserved / invalid slugs return 400
  for (const badSlug of ['p-mine', 'ls-12345678', 'www', 'api', 'admin', 'catalogue', 'preview', 'sites', 'mail', 'assets', 'static', 'ab', 'BadSlug', '-abc']) {
    const res = await request('/api/site', {
      method: 'PATCH',
      headers: cAuth,
      body: JSON.stringify({ slug: badSlug }),
    });
    assert.equal(res.status, 400, `expected 400 for ${badSlug}`);
  }

  // Already taken slug returns 409
  const taken = await request('/api/site', {
    method: 'PATCH',
    headers: cAuth,
    body: JSON.stringify({ slug: 'alpha' }),
  });
  assert.equal(taken.status, 409);

  // No-op rename returns 200
  const noop = await request('/api/site', {
    method: 'PATCH',
    headers: cAuth,
    body: JSON.stringify({ slug: cSite.slug }),
  });
  assert.equal(noop.status, 200);
  assert.equal((await noop.json()).slug, cSite.slug);

  // Valid rename succeeds and moves live site URL
  const renamed = await request('/api/site', {
    method: 'PATCH',
    headers: cAuth,
    body: JSON.stringify({ slug: 'velari-lexicon' }),
  });
  assert.equal(renamed.status, 200);
  const renamedBody = await renamed.json();
  assert.equal(renamedBody.slug, 'velari-lexicon');
  assert.equal(renamedBody.url, siteURL(env, 'velari-lexicon'));
  assert.equal((await get(siteURL(env, cSite.slug))).status, 404);
  assert.equal(await (await get(siteURL(env, 'velari-lexicon'))).text(), 'home');
});

test('chunked R2 multipart uploads build and serve publish and preview sites without buffering', async () => {
  await env.DB.prepare("UPDATE accounts SET plan='paid' WHERE id=?").bind(accountId).run();
  await env.DB.prepare("UPDATE sites SET plan='paid', builds=0, delisted=0 WHERE slug='alpha'").run();

  // Size validation on POST /api/uploads
  assert.equal((await request('/api/uploads', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: 0, kind: 'publish' }),
  })).status, 400);
  assert.equal((await request('/api/uploads', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: 1_073_741_825, kind: 'publish' }),
  })).status, 413);

  // 1. Multi-part upload (> 5 MiB part 1 + remainder part 2) for publish, including paid theme & byte ranges
  const bigAsset = new Uint8Array(5 * 1024 * 1024 + 128);
  bigAsset.fill(0x41);
  const multipartZip = zip({
    'content/index.md': 'home',
    'content/My Words/Detail.md': 'page',
    'content/audio.webm': bigAsset,
    'langscape-theme.json': JSON.stringify({
      preset: 'atlas-cartography',
      accentColor: '#116672',
      backgroundColor: '',
      backgroundImage: '',
      customCss: 'h1 { font-weight: 600; }',
      hideWatermark: false,
    }),
  });

  const initRes = await request('/api/uploads', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: multipartZip.byteLength, kind: 'publish' }),
  });
  assert.equal(initRes.status, 201);
  const { uploadId, chunkSize } = await initRes.json();
  assert.equal(chunkSize, 8 * 1024 * 1024);

  const splitAt = 5 * 1024 * 1024;
  const p1Res = await request(`/api/uploads/${uploadId}/1`, {
    method: 'PUT',
    headers: auth,
    body: multipartZip.subarray(0, splitAt),
  });
  assert.equal(p1Res.status, 200);
  const p1 = await p1Res.json();

  const p2Res = await request(`/api/uploads/${uploadId}/2`, {
    method: 'PUT',
    headers: auth,
    body: multipartZip.subarray(splitAt),
  });
  assert.equal(p2Res.status, 200);
  const p2 = await p2Res.json();

  let receivedStreamBytes = 0;
  const completeRes = await request(`/api/uploads/${uploadId}/complete`, {
    method: 'POST',
    headers: {
      ...auth,
      'Content-Type': 'application/json',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify(listing)),
    },
    body: JSON.stringify({ kind: 'publish', parts: [p1, p2] }),
  }, async req => {
    assert.equal(new URL(req.url).searchParams.get('plan'), 'paid');
    const buf = new Uint8Array(await req.arrayBuffer());
    receivedStreamBytes = buf.byteLength;
    return render();
  });
  assert.equal(completeRes.status, 200);
  assert.equal((await completeRes.json()).url, live);
  assert.equal(receivedStreamBytes, multipartZip.byteLength);

  // Verify temporary upload row was cleaned up and multipart publish archive was retained as source_key
  assert.equal(await env.DB.prepare('SELECT COUNT(*) AS n FROM uploads WHERE id=?').bind(uploadId).first('n'), 0);
  assert.ok(await env.FILES.head(`uploads/${uploadId}`));

  // Verify theme persisted via readZipEntryFromR2
  const siteAfter = await (await request('/api/site', { headers: auth })).json();
  assert.equal(siteAfter.theme.preset, 'atlas-cartography');
  assert.equal(siteAfter.theme.accentColor, '#116672');
  assert.equal(siteAfter.hasSource, true);

  // Verify R2 byte-range serving on the published snapshot
  const clip = await get(live + 'sound.webm', { headers: { Range: 'bytes=1-4' } });
  assert.equal(clip.status, 206);
  assert.equal(clip.headers.get('Content-Range'), 'bytes 1-4/6');
  assert.equal(await clip.text(), 'bcde');

  // 2. Single-part chunked upload for preview
  const prevInit = await (await request('/api/uploads', {
    method: 'POST',
    headers: { ...auth, 'Content-Type': 'application/json' },
    body: JSON.stringify({ size: input.byteLength, kind: 'preview' }),
  })).json();
  const prevPart = await (await request(`/api/uploads/${prevInit.uploadId}/1`, {
    method: 'PUT',
    headers: auth,
    body: input,
  })).json();
  const prevComplete = await request(`/api/uploads/${prevInit.uploadId}/complete`, {
    method: 'POST',
    headers: {
      ...auth,
      'Content-Type': 'application/json',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify(listing)),
    },
    body: JSON.stringify({ kind: 'preview', parts: [prevPart] }),
  }, render);
  assert.equal(prevComplete.status, 200);
  const { url: previewUrl } = await prevComplete.json();
  assert.match(previewUrl, /^https:\/\/pages\.example\/preview\//);
  assert.equal(await (await get(previewUrl)).text(), 'home');
  // Preview multipart archives are NOT retained as source_key and are deleted immediately.
  assert.equal(await env.FILES.head(`uploads/${prevInit.uploadId}`), null);

  // 3. indexZipFromR2 and readZipEntryFromR2 direct verification + collect() cleanup of stale uploads
  const testZip = zip({ 'a.txt': 'hello', 'b/c.txt': 'world!' });
  await env.FILES.put('direct-zip-test', testZip);
  const idx = await indexZipFromR2(env.FILES, 'direct-zip-test', testZip.byteLength, 10);
  assert.deepEqual(Object.keys(idx), ['a.txt', 'b/c.txt']);
  assert.equal(new TextDecoder().decode(await readZipEntryFromR2(env.FILES, 'direct-zip-test', idx['b/c.txt'], 100)), 'world!');
  await env.FILES.delete('direct-zip-test');

  const staleMp = await env.FILES.createMultipartUpload('uploads/stale-upload-1');
  await env.DB.prepare('INSERT INTO uploads(id,r2_upload_id,slug,size,created) VALUES (?,?,?,?,?)')
    .bind('stale-upload-1', staleMp.uploadId, 'alpha', 1234, 0).run();
  await collect(env);
  assert.equal(await env.DB.prepare("SELECT COUNT(*) AS n FROM uploads WHERE id='stale-upload-1'").first('n'), 0);
});

test('web rebuilds, catalogue banners, Pro promo codes, and catalogue stars + Top/Newest sorting', async () => {
  const now = Date.now();
  const userA = 'acct_overhaul_a';
  const userB = 'acct_overhaul_b';
  const tokenA = `lsa_${randomBytes(32).toString('hex')}`;
  const tokenB = `lsa_${randomBytes(32).toString('hex')}`;
  const authA = { Authorization: `Bearer ${tokenA}` };
  const authB = { Authorization: `Bearer ${tokenB}` };

  await env.DB.prepare('INSERT INTO accounts(id,email,email_verified,display_name,plan,created,updated) VALUES (?,?,?,?,?,?,?)')
    .bind(userA, 'a@example.com', 1, 'Author A', 'free', now, now).run();
  await env.DB.prepare('INSERT INTO accounts(id,email,email_verified,display_name,plan,created,updated) VALUES (?,?,?,?,?,?,?)')
    .bind(userB, 'b@example.com', 1, 'Author B', 'free', now, now).run();
  await env.DB.prepare('INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES (?,?,?,?,?)')
    .bind(createHash('sha256').update(tokenA).digest('hex'), userA, now, now, now + 86_400_000).run();
  await env.DB.prepare('INSERT INTO account_sessions(token_hash,account_id,created,last_used,expires) VALUES (?,?,?,?,?)')
    .bind(createHash('sha256').update(tokenB).digest('hex'), userB, now, now, now + 86_400_000).run();

  // 1. Promo code generation & single-use redemption unlocks Pro for duration_days
  const code = generatePromoCode();
  assert.match(code, /^LSPRO-[A-Z2-9]{4}-[A-Z2-9]{4}-[A-Z2-9]{4}$/);
  const codeHash = hashPromoCode(code);
  assert.equal(canonicalPromoCode(code.toLowerCase().replaceAll('-', ' ')), canonicalPromoCode(code));
  await env.DB.prepare(
    'INSERT INTO promo_codes(code_hash,code_hint,duration_days,note,created,expires_at) VALUES (?,?,?,?,?,?)'
  ).bind(codeHash, code.slice(-4), 30, 'Giveaway #1', now, 0).run();

  // Expired code returns 410; invalid code returns 404
  const expiredCode = generatePromoCode();
  await env.DB.prepare(
    'INSERT INTO promo_codes(code_hash,code_hint,duration_days,note,created,expires_at) VALUES (?,?,?,?,?,?)'
  ).bind(hashPromoCode(expiredCode), expiredCode.slice(-4), 7, 'Expired', now - 10_000, now - 1000).run();
  assert.equal((await request('/api/account/redeem', {
    method: 'POST',
    headers: { ...authA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: 'LSPRO-XXXX-YYYY-ZZZZ' }),
  })).status, 404);
  assert.equal((await request('/api/account/redeem', {
    method: 'POST',
    headers: { ...authA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: expiredCode }),
  })).status, 410);

  const redeemRes = await request('/api/account/redeem', {
    method: 'POST',
    headers: { ...authA, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code: code.toLowerCase() }),
  });
  assert.equal(redeemRes.status, 200);
  const redeemed = await redeemRes.json();
  assert.equal(redeemed.durationDays, 30);
  assert.equal(redeemed.account.plan, 'paid');
  assert.equal(redeemed.account.siteLimit, 10);
  assert(redeemed.proGrantedUntil > now + 29 * 86_400_000);

  // Replay returns 409 even from another account
  assert.equal((await request('/api/account/redeem', {
    method: 'POST',
    headers: { ...authB, 'Content-Type': 'application/json' },
    body: JSON.stringify({ code }),
  })).status, 409);

  // 2. User A (Pro via promo) creates a site and tests rebuild + banner
  const siteARes = await (await request('/api/account/sites', { method: 'POST', headers: authA })).json();
  const slugA = siteARes.site.slug;
  const headersA = { ...authA, 'X-Langscape-Site': slugA };
  assert.equal(siteARes.site.hasSource, false);

  // Rebuild before publishing from Obsidian returns 409
  assert.equal((await request('/api/site/rebuild', { method: 'POST', headers: headersA })).status, 409);

  // Banner rejects non-raster bytes (e.g. SVG) and accepts valid PNG
  assert.equal((await request('/api/site/banner', {
    method: 'POST',
    headers: { ...headersA, 'Content-Type': 'image/svg+xml' },
    body: '<svg xmlns="http://www.w3.org/2000/svg"></svg>',
  })).status, 400);
  const fakePng = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 13, 0x49, 0x48, 0x44, 0x52]);
  const bannerUp = await request('/api/site/banner', {
    method: 'POST',
    headers: { ...headersA, 'Content-Type': 'application/octet-stream' },
    body: fakePng,
  });
  assert.equal(bannerUp.status, 200);
  const { bannerUrl } = await bannerUp.json();
  assert.match(bannerUrl, new RegExp(`^/api/catalogue/banner/${slugA}\\?v=`));

  // Unpublished banner is hidden from public (404) but accessible to its owner (200)
  assert.equal((await request(bannerUrl)).status, 404);
  const ownerBanner = await request(bannerUrl, { headers: authA });
  assert.equal(ownerBanner.status, 200);
  assert.equal(ownerBanner.headers.get('Content-Type'), 'image/png');
  assert.equal(ownerBanner.headers.get('X-Content-Type-Options'), 'nosniff');

  // Publish site A from Obsidian, then update include/exclude/theme and trigger POST /api/site/rebuild
  const pubA = await request('/api/publish', {
    method: 'POST',
    headers: {
      ...headersA,
      'Content-Type': 'application/zip',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify({
        title: 'Pro Conlang',
        description: 'Built with promo Pro',
        tags: ['pro-test'],
        listed: true,
      })),
    },
    body: input,
  }, render);
  assert.equal(pubA.status, 200);

  // Now public banner is accessible!
  assert.equal((await request(bannerUrl)).status, 200);
  assert.equal((await request(bannerUrl, { method: 'HEAD' })).status, 200);

  // Patch visible paths + theme + custom slug
  const patchA = await request('/api/site', {
    method: 'PATCH',
    headers: { ...headersA, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      slug: 'pro-conlang',
      include: ['My Words/'],
      exclude: ['My Words/Private.md'],
      homepage: 'My Words/Detail.md',
      showProperties: false,
      theme: { preset: 'atreides', hideWatermark: true },
    }),
  });
  assert.equal(patchA.status, 200);
  const patchedA = await patchA.json();
  assert.equal(patchedA.slug, 'pro-conlang');
  assert.deepEqual(patchedA.include, ['My Words/']);
  assert.deepEqual(patchedA.exclude, ['My Words/Private.md']);

  // Rebuild verifies X-Langscape-Override base64url JSON & new slug baseUrl
  let seenOverride = null;
  let seenBaseUrl = '';
  const rebuildRes = await request('/api/site/rebuild', {
    method: 'POST',
    headers: { ...authA, 'X-Langscape-Site': 'pro-conlang' },
  }, async req => {
    seenBaseUrl = new URL(req.url).searchParams.get('baseUrl');
    const rawHdr = req.headers.get('X-Langscape-Override');
    assert.ok(rawHdr && /^[A-Za-z0-9_-]+$/.test(rawHdr));
    seenOverride = JSON.parse(Buffer.from(rawHdr, 'base64url').toString('utf8'));
    return new Response(zip({ 'index.html': 'rebuilt-from-web' }));
  });
  assert.equal(rebuildRes.status, 200);
  assert.equal(seenBaseUrl, 'pages.example/sites/pro-conlang');
  assert.deepEqual(seenOverride.include, ['My Words/']);
  assert.deepEqual(seenOverride.exclude, ['My Words/Private.md']);
  assert.equal(seenOverride.homepage, 'My Words/Detail.md');
  assert.equal(seenOverride.showProperties, false);
  assert.equal(seenOverride.theme.preset, 'atreides');
  assert.equal(await (await get(siteURL(env, 'pro-conlang'))).text(), 'rebuilt-from-web');

  // 3. User B (Free) publishes a newer site; test starring, self-star rejection, and Top vs Newest sorting
  const siteBRes = await (await request('/api/account/sites', { method: 'POST', headers: authB })).json();
  const slugB = siteBRes.site.slug;
  const pubB = await request('/api/publish', {
    method: 'POST',
    headers: {
      ...authB,
      'X-Langscape-Site': slugB,
      'Content-Type': 'application/zip',
      'X-Langscape-Metadata': encodeURIComponent(JSON.stringify({
        title: 'Free Newer Conlang',
        description: 'Newer free site',
        tags: ['pro-test'],
        listed: true,
      })),
    },
    body: input,
  }, render);
  assert.equal(pubB.status, 200);
  // Make sure B has strictly higher updated timestamp than pro-conlang
  await env.DB.prepare('UPDATE sites SET updated=? WHERE slug=?').bind(now + 60_000, slugB).run();
  await env.DB.prepare('UPDATE sites SET updated=? WHERE slug=?').bind(now + 10_000, 'pro-conlang').run();

  // Own listing cannot be starred (403)
  assert.equal((await request('/api/catalogue/stars/pro-conlang', { method: 'POST', headers: authA })).status, 403);
  assert.equal((await request(`/api/catalogue/stars/${slugB}`, { method: 'POST', headers: authB })).status, 403);
  // Unauthenticated star fails (401)
  assert.equal((await request(`/api/catalogue/stars/${slugB}`, { method: 'POST' })).status, 401);

  // User A stars User B's free site (so Free site has 1 star while Pro site has 0 stars)
  const starB = await request(`/api/catalogue/stars/${slugB}`, { method: 'POST', headers: authA });
  assert.equal(starB.status, 200);
  assert.deepEqual(await starB.json(), { slug: slugB, starred: true, starCount: 1 });

  // Default Top sort prioritizes Pro accounts over Free accounts even when Free has more stars
  const topHtml = await catalogue('?q=pro-test');
  assert(topHtml.indexOf('Pro Conlang') < topHtml.indexOf('Free Newer Conlang'));
  assert.match(topHtml, /\/api\/catalogue\/banner\/pro-conlang\?v=/);

  // Newest sort orders strictly by updated DESC (so Free Newer Conlang comes first)
  const newestHtml = await catalogue('?q=pro-test&sort=newest');
  assert(newestHtml.indexOf('Free Newer Conlang') < newestHtml.indexOf('Pro Conlang'));

  // Unstar decrements starCount back to 0
  const unstarB = await request(`/api/catalogue/stars/${slugB}`, { method: 'DELETE', headers: authA });
  assert.equal(unstarB.status, 200);
  assert.deepEqual(await unstarB.json(), { slug: slugB, starred: false, starCount: 0 });

  // Delete banner cleans up R2 and stops serving
  const delBanner = await request('/api/site/banner', {
    method: 'DELETE',
    headers: { ...authA, 'X-Langscape-Site': 'pro-conlang' },
  });
  assert.equal(delBanner.status, 200);
  assert.equal((await request('/api/catalogue/banner/pro-conlang')).status, 404);

  // When promo grant expires, account drops back to free automatically
  await env.DB.prepare('UPDATE accounts SET pro_granted_until=? WHERE id=?').bind(now - 1000, userA).run();
  const expiredSite = await (await request('/api/site', {
    headers: { ...authA, 'X-Langscape-Site': 'pro-conlang' },
  })).json();
  assert.equal(expiredSite.plan, 'free');
  assert.equal(expiredSite.account.proGrantedUntil, 0);
});
