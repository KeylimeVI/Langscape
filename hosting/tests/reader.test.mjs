import { test, after, before } from 'node:test';
import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { createHash, randomBytes } from 'node:crypto';
import { Miniflare, convertV4MiniflareOptions } from 'miniflare';
import { strToU8, zipSync } from 'fflate';
import { readSite } from '../reader.mjs';
import { indexZip } from '../archive.mjs';

const mf = new Miniflare(convertV4MiniflareOptions({
  modules: true,
  script: 'export default {fetch(){return new Response()}}',
  d1Databases: ['DB'],
  r2Buckets: ['FILES'],
}));

const env = {
  SITES_ORIGIN: 'https://langscape.dev',
  LEGACY_SITES_ORIGIN: 'https://langscape-sites.langscape-beta.workers.dev',
};

const previewId = '11111111-2222-3333-4444-555555555555';
const liveId = 'aaaaaaaa-bbbb-cccc-dddd-eeeeeeeeeeee';
const archive = zipSync({
  'index.html': strToU8('home'),
  'notes/my page.html': strToU8('nested'),
}, { level: 0 });
const filesJson = JSON.stringify(indexZip(archive));

before(async () => {
  Object.assign(env, {
    DB: await mf.getD1Database('DB'),
    FILES: await mf.getR2Bucket('FILES'),
  });
  for (const migration of ['0001_catalogue.sql', '0002_themes_and_plans.sql', '0003_claims_and_uploads.sql', '0004_stripe_billing.sql', '0005_accounts_and_oauth.sql']) {
    const schema = await readFile(new URL(`../migrations/${migration}`, import.meta.url), 'utf8');
    await env.DB.exec(schema.replace(/^--.*$/gm, '').replaceAll('\n', ' ').replaceAll(';', ';\n').trim());
  }
  const tokenHash = createHash('sha256').update(randomBytes(32).toString('hex')).digest('hex');
  await env.FILES.put(liveId, archive);
  await env.FILES.put(previewId, archive);
  await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?),(?,?,?)')
    .bind(liveId, Date.now(), filesJson, previewId, Date.now(), filesJson).run();
  await env.DB.prepare('INSERT INTO sites(slug,token_hash,live,preview,preview_until) VALUES (?,?,?,?,?)')
    .bind('alpha', tokenHash, liveId, previewId, Date.now() + 60_000).run();
});

after(async () => { await mf.dispose(); });

test('serves live and preview sites on the custom domain and preserves query on trailing-slash redirect', async () => {
  const live = await readSite(new Request('https://langscape.dev/sites/alpha/'), env);
  assert.equal(live.status, 200);
  assert.equal(await live.text(), 'home');

  const nested = await readSite(new Request('https://langscape.dev/sites/alpha/notes/my%20page'), env);
  assert.equal(nested.status, 200);
  assert.equal(await nested.text(), 'nested');

  const noSlash = await readSite(new Request('https://langscape.dev/sites/alpha?tab=lexicon'), env);
  assert.equal(noSlash.status, 308);
  assert.equal(noSlash.headers.get('Location'), 'https://langscape.dev/sites/alpha/?tab=lexicon');

  const preview = await readSite(new Request(`https://langscape.dev/preview/${previewId}/`), env);
  assert.equal(preview.status, 200);
  assert.match(preview.headers.get('X-Robots-Tag'), /noindex/);
});

test('redirects legacy workers.dev site and preview links to the custom domain preserving path and query', async () => {
  const rootRedirect = await readSite(
    new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/'),
    env,
  );
  assert.equal(rootRedirect.status, 308);
  assert.equal(rootRedirect.headers.get('Location'), 'https://langscape.dev/sites/alpha/');

  const noSlashRedirect = await readSite(
    new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha?q=1'),
    env,
  );
  assert.equal(noSlashRedirect.status, 308);
  assert.equal(noSlashRedirect.headers.get('Location'), 'https://langscape.dev/sites/alpha/?q=1');

  const nestedRedirect = await readSite(
    new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/notes/my%20page?v=2', { method: 'HEAD' }),
    env,
  );
  assert.equal(nestedRedirect.status, 308);
  assert.equal(nestedRedirect.headers.get('Location'), 'https://langscape.dev/sites/alpha/notes/my%20page?v=2');

  const previewRedirect = await readSite(
    new Request(`https://langscape-sites.langscape-beta.workers.dev/preview/${previewId}/notes/my%20page`),
    env,
  );
  assert.equal(previewRedirect.status, 308);
  assert.equal(previewRedirect.headers.get('Location'), `https://langscape.dev/preview/${previewId}/notes/my%20page`);
  assert.match(previewRedirect.headers.get('X-Robots-Tag'), /noindex/);
});

test('rejects invalid paths, unknown origins, and non-GET/HEAD on the legacy origin', async () => {
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/'), env)).status, 404);
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/sites/BAD!'), env)).status, 404);
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/a%5cb'), env)).status, 404);
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/%E0%A4%A'), env)).status, 404);
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/%00'), env)).status, 404);
  assert.equal((await readSite(new Request('https://langscape-sites.langscape-beta.workers.dev/sites/alpha/', { method: 'POST' }), env)).status, 404);
  assert.equal((await readSite(new Request('https://attacker.example/sites/alpha/'), env)).status, 404);
});

test('does not redirect-loop when LEGACY_SITES_ORIGIN matches SITES_ORIGIN', async () => {
  const sameOriginEnv = { ...env, LEGACY_SITES_ORIGIN: 'https://langscape.dev/' };
  const res = await readSite(new Request('https://langscape.dev/sites/alpha/'), sameOriginEnv);
  assert.equal(res.status, 200);
  assert.equal(await res.text(), 'home');
});
