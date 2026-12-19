import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { strToU8, zipSync } from 'fflate';
import { serve, collect } from '../service.mjs';
import { readSite, siteURL } from '../reader.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules:true, script:'export default {fetch(){return new Response()}}', d1Databases:['DB'], r2Buckets:['FILES'],
}));
const env = {CATALOGUE_ORIGIN:'https://catalogue.example', SITES_ORIGIN:'https://pages.example'};
const token = randomBytes(32).toString('hex');
const listing = {title:'Moon grammar', description:'A study', tags:['lunar'], listed:true, folders:['My Words']};
const zip = files => zipSync(Object.fromEntries(Object.entries(files).map(([name,value]) => [name,strToU8(value)])), {level:0});
const input = zip({'content/index.md':'home', 'content/My Words/Detail.md':'page','content/Other/A.md':'a'});
const output = {'index.html':'home', 'my-words/index.html':'folder', 'my-words/detail.html':'word', 'sound.webm':'abcdef'};
const render = async () => new Response(zip(output));
const get = (url, options) => readSite(new Request(url,options), env);
const request = (path, options, build=render) => serve(new Request(env.CATALOGUE_ORIGIN+path,options), env,build);
const auth = {Authorization:`Bearer ${token}`};
const upload = (path, meta=listing, build=render, body=input) => request('/api/'+path, {method:'POST', body,
  headers:{...auth,'Content-Type':'application/zip','X-Langscape-Metadata':encodeURIComponent(JSON.stringify(meta))}}, build);
const remove = () => request('/api/site',{method:'DELETE',headers:auth});
const catalogue = async (query='') => (await request('/catalogue'+query)).text();
const live = siteURL(env,'alpha');

before(async () => {
  Object.assign(env, {DB:await mf.getD1Database('DB'),FILES:await mf.getR2Bucket('FILES')});
  for (const migration of ['0001_catalogue.sql', '0002_themes_and_plans.sql']) {
    const schema = await readFile(new URL(`../migrations/${migration}`,import.meta.url),'utf8');
    await env.DB.exec(schema.replace(/^--.*$/gm,'').replaceAll('\n',' ').replaceAll(';',';\n').trim());
  }
  await env.DB.prepare('INSERT INTO sites(slug,token_hash) VALUES (?,?)').bind('alpha', createHash('sha256').update(token).digest('hex')).run();
});
after(async () => { await mf.dispose(); });

test('invite-scoped owner API, metadata and file limits reject bad input before building', async () => {
  assert.equal((await request('/api/site')).status,401);
  assert.equal((await request('/api/site',{headers:{Authorization:`Bearer ${'0'.repeat(64)}`}})).status,401);
  assert.equal((await request('/api/site',{headers:auth})).status,200);
  assert.equal((await upload('publish',{...listing,listed:'true'})).status,400);
  assert.equal((await upload('publish',{...listing,folders:['Missing']})).status,400);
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

test('opt-in, search, verified featured folders, byte ranges, updates and removal', async () => {
  const result = await upload('publish', listing, async request => {
    assert.equal(new URL(request.url).searchParams.get('baseUrl'),'pages.example/sites/alpha');
    assert.equal(request.headers.has('Authorization'),false);
    return render();
  });
  assert.deepEqual(await result.json(),{url:live});
  assert.match(await catalogue('?q=lunar'),/Moon grammar/);
  assert.doesNotMatch(await catalogue('?q=nonmatch'),/Moon grammar/);
  assert.match(await catalogue(),/href="https:\/\/pages.example\/sites\/alpha\/my-words\/"/);
  assert.doesNotMatch(await catalogue(),/Other/);
  assert.equal(await (await get(live+'my-words/detail')).text(),'word');
  assert.equal(await (await get(live+'my-words/')).text(),'folder');
  const clip = await get(live+'sound.webm',{headers:{Range:'bytes=2-1000'}});
  assert.equal(clip.status,206);
  assert.equal(clip.headers.get('Content-Range'),'bytes 2-5/6');
  assert.equal(await clip.text(),'cdef');
  assert.equal((await get(live+'sound.webm',{headers:{Range:'bytes=7-8'}})).status,416);
  assert.equal((await get(live+'content/index.md')).status,404);
  assert.equal((await upload('publish',{...listing,listed:false,folders:[]})).status,200);
  assert.doesNotMatch(await catalogue(),/Moon grammar/);
  assert.equal((await get(live+'my-words/detail')).status,200);
  const failure = await upload('publish',listing,async () => Response.json({error:'Bad export'},{status:400}));
  assert.equal(failure.status,422);
  assert.equal((await get(live+'my-words/detail')).status,200);
  await upload('publish',{...listing,folders:[]},async () => new Response(zip({'index.html':'updated'})));
  assert.equal((await get(live+'my-words/detail')).status,404);
  assert.equal(await (await get(live)).text(),'updated');
  await env.DB.prepare('UPDATE snapshots SET created=0').run();
  await collect(env);
  assert.equal((await env.FILES.list()).objects.length,1);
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
  assert.equal(freeInfo.presets.length, 10);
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
    }),
  });

  // Free plan sends plan=free to runner and does not persist paid theme.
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

  // Upgrade to paid plan: sends plan=paid and persists sanitized theme.
  await env.DB.prepare("UPDATE sites SET plan='paid' WHERE slug='alpha'").run();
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
});
