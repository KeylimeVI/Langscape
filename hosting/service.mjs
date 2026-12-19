import { catalogue } from './catalogue.mjs';
import { indexZip, Problem, readLimited } from './archive.mjs';
import { normalizeStoredTheme, THEME_PRESET_SUMMARIES } from './presets.mjs';
import { readSite, siteURL } from './reader.mjs';

const LIMIT = 10_000_000;
const HOUR = 3600_000;
const json = (value, status = 200) => Response.json(value, {status, headers:{'Cache-Control':'no-store'}});

async function owner(request, env) {
  const token = /^Bearer ([a-f0-9]{64})$/.exec(request.headers.get('Authorization') ?? '')?.[1];
  if (!token) throw new Problem(401, 'A personal invitation token is required.');
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(token));
  const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2,'0')).join('');
  const row = await env.DB.prepare('SELECT * FROM sites WHERE token_hash=?').bind(hash).first();
  if (!row) throw new Problem(401, 'Invalid or revoked invitation.');
  if (row.suspended) throw new Problem(403, 'This site is suspended. Contact the operator.');
  return row;
}

function metadata(request) {
  const raw = request.headers.get('X-Langscape-Metadata');
  const invalid = () => { throw new Problem(400, 'Check site title, description, tags and featured folders.'); };
  if (!raw || raw.length > 8192) invalid();
  let input;
  try { input = JSON.parse(decodeURIComponent(raw)); } catch { invalid(); }
  const text = (value, length) => {
    if (typeof value !== 'string' || value.length > length || /[\x00-\x08\x0b\x0c\x0e-\x1f]/.test(value)) invalid();
    return value.trim();
  };
  const list = (values, max, length) => {
    if (!Array.isArray(values) || values.length > max) invalid();
    const items = values.map(item => text(item, length));
    if (items.includes('')) invalid();
    return [...new Set(items)];
  };
  if (typeof input?.listed !== 'boolean') invalid();
  const title = text(input.title, 80);
  if (!title) invalid();
  return {title, description:text(input.description, 400), tags:list(input.tags, 8, 30),
    folders:list(input.folders, 12, 160), listed:input.listed};
}

function describe(site, env) {
  const url = siteURL(env, site.slug);
  return {slug:site.slug, url, title:site.title, description:site.description,
    tags:JSON.parse(site.tags), folders:JSON.parse(site.folders), updated:site.updated,
    folderURLs:Object.fromEntries(Object.entries(JSON.parse(site.folder_links)).map(([name,path]) => [name, url + path]))};
}

async function directory(url, env) {
  const query = (url.searchParams.get('q') ?? '').trim().slice(0,100);
  const page = Math.min(10000, Math.max(1, parseInt(url.searchParams.get('page'),10) || 1));
  const pageSize = 24;
  const {results} = await env.DB.prepare(`SELECT slug,title,description,tags,folders,folder_links,updated FROM sites
    WHERE live IS NOT NULL AND listed=1 AND suspended=0 AND delisted=0
    AND instr(lower(title || ' ' || slug || ' ' || description || ' ' || tags || ' ' || folders),lower(?)) > 0
    ORDER BY updated DESC,slug LIMIT ? OFFSET ?`).bind(query,pageSize+1,(page-1)*pageSize).all();
  const html = catalogue(results.slice(0,pageSize).map(site => describe(site, env)), {
    query, page, more:results.length > pageSize, contact:env.ABUSE_EMAIL,
  });
  return new Response(html, {headers:{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store',
    'Content-Security-Policy':"default-src 'none'; style-src 'unsafe-inline'; form-action 'self'; frame-ancestors 'none'; base-uri 'none'",
    'Referrer-Policy':'no-referrer', 'X-Content-Type-Options':'nosniff'}});
}

async function render(build, url, bytes, title, plan) {
  const base = new URL(url);
  const endpoint = new URL('http://runner/build');
  endpoint.searchParams.set('baseUrl', base.host + base.pathname.replace(/\/$/, ''));
  if (title) endpoint.searchParams.set('title', title);
  endpoint.searchParams.set('plan', plan === 'paid' ? 'paid' : 'free');
  let result;
  try {
    result = await build(new Request(endpoint, {method:'POST', body:bytes, headers:{'Content-Type':'application/zip'}}));
  } catch { throw new Problem(503, 'The builder is unavailable. Please try again later.'); }
  if (!result.ok) {
    const reason = await result.json().catch(() => ({}));
    throw new Problem(result.status >= 500 ? 503 : 422, String(reason?.error || 'Could not build this site.').slice(0,300));
  }
  const output = await readLimited(result, 20 * 1024 * 1024);
  const files = indexZip(output);
  if (!files['index.html']) throw new Problem(502, 'The generated site has no homepage.');
  return {output, files};
}

function extractThemeFromZip(bytes, sourceIndex) {
  const entry = sourceIndex['langscape-theme.json'];
  if (!entry) return normalizeStoredTheme(null);
  const [offset, size] = entry;
  if (size > 32_768) throw new Problem(400, 'Theme configuration is too large.');
  let parsed;
  try {
    parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes.subarray(offset, offset + size)));
  } catch {
    throw new Problem(400, 'Invalid theme configuration.');
  }
  return normalizeStoredTheme(parsed);
}

async function publish(request, env, build, site, preview) {
  const meta = metadata(request);
  const plan = site.plan === 'paid' ? 'paid' : 'free';
  if (site.delisted && meta.listed) throw new Problem(403, 'The operator has disabled listing. Uncheck catalogue listing to publish.');
  if (request.headers.get('Content-Type') !== 'application/zip') throw new Problem(415, 'Expected a ZIP.');
  const hour = Math.floor(Date.now()/HOUR);
  const claim = await env.DB.prepare(`UPDATE sites SET quota_hour=?,builds=CASE WHEN quota_hour=? THEN builds+1 ELSE 1 END
    WHERE slug=? AND revision=? AND (quota_hour<>? OR builds<12)`).bind(hour,hour,site.slug,site.revision,hour).run();
  if (!claim.meta.changes) throw new Problem(429, 'Build limit reached (12 per hour) or site changed. Reconnect and retry later.');
  const bytes = await readLimited(request, LIMIT);
  const sourceIndex = indexZip(bytes);
  const source = Object.keys(sourceIndex);
  for (const folder of meta.folders) {
    if (!source.some(name => name.startsWith(`content/${folder}/`) && /\.(?:md|base|phonstats|lash|lsc)$/i.test(name)))
      throw new Problem(400, 'Only folders containing published notes can appear in the catalogue.');
  }
  const themeJson = plan === 'paid' ? JSON.stringify(extractThemeFromZip(bytes, sourceIndex)) : '{}';
  const id = crypto.randomUUID();
  const url = siteURL(env, preview ? id : site.slug, preview);
  const {output, files} = await render(build, url, bytes, meta.title, plan);
  const folderLinks = Object.create(null);
  for (const folder of meta.folders) {
    const path = folder.toLowerCase().replace(/\s/g,'-');
    if (files[`${path}/index.html`]) folderLinks[folder] = path.split('/').map(encodeURIComponent).join('/') + '/';
  }
  const now = Date.now();
  // Insert a GC candidate before writing to R2. Only the final conditional pointer swap makes it public.
  await env.DB.prepare('INSERT INTO snapshots(id,created,files) VALUES (?,?,?)').bind(id,now,JSON.stringify(files)).run();
  await env.FILES.put(id, output);
  const change = preview
    ? env.DB.prepare('UPDATE sites SET preview=?,preview_until=?,revision=revision+1 WHERE slug=? AND revision=?')
      .bind(id,now+HOUR/2,site.slug,site.revision)
    : env.DB.prepare(`UPDATE sites SET live=?,preview=NULL,title=?,description=?,tags=?,folders=?,folder_links=?,
        listed=?,theme=?,updated=?,revision=revision+1 WHERE slug=? AND revision=?`)
      .bind(id,meta.title,meta.description,JSON.stringify(meta.tags),JSON.stringify(meta.folders),JSON.stringify(folderLinks),
        Number(meta.listed),themeJson,now,site.slug,site.revision);
  if (!(await change.run()).meta.changes) throw new Problem(409, 'Site changed during build. Reconnect before retrying.');
  return json({url});
}

export async function serve(request, env, build) {
  try {
    const url = new URL(request.url);
    if (url.origin !== env.CATALOGUE_ORIGIN) return await readSite(request, env);
    const path = url.pathname;
    if (request.method === 'GET' && (path === '/' || path === '/catalogue')) return await directory(url, env);
    if (!path.startsWith('/api/')) return await readSite(request, env);
    const site = await owner(request, env);
    if (path === '/api/site') {
      if (request.method === 'GET') {
        const plan = site.plan === 'paid' ? 'paid' : 'free';
        const theme = plan === 'paid' ? normalizeStoredTheme(site.theme) : normalizeStoredTheme(null);
        return json({
          ...describe(site,env),
          published:!!site.live,
          listed:!!site.listed,
          limit:LIMIT,
          plan,
          theme,
          presets: THEME_PRESET_SUMMARIES,
        });
      }
      if (request.method === 'DELETE') {
        const result = await env.DB.prepare(`UPDATE sites SET live=NULL,preview=NULL,listed=0,revision=revision+1
          WHERE slug=? AND token_hash=?`).bind(site.slug,site.token_hash).run();
        if (!result.meta.changes) throw new Problem(409,'Please reconnect.');
        return json({ok:true});
      }
    }
    if (request.method === 'POST' && ['/api/publish','/api/preview'].includes(path))
      return await publish(request,env,build,site,path === '/api/preview');
    return json({error:'Unknown endpoint.'},404);
  } catch (error) {
    if (error instanceof Problem) return json({error:error.message},error.status);
    console.error('Hosting request failed', error?.name);
    return json({error:'Unable to complete this request.'},500);
  }
}

export async function collect(env) {
  const now = Date.now();
  const {results} = await env.DB.prepare(`SELECT id FROM snapshots WHERE created<? AND NOT EXISTS
    (SELECT 1 FROM sites WHERE live=id OR (preview=id AND preview_until>?)) LIMIT 100`).bind(now-HOUR,now).all();
  if (!results.length) return;
  const ids = results.map(row => row.id);
  await env.FILES.delete(ids);
  await env.DB.prepare(`DELETE FROM snapshots WHERE id IN (${ids.map(() => '?').join(',')})`).bind(...ids).run();
}
