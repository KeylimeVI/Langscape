// The public content origin has no API, cookies, catalogue, directory listing or raw source route.
export function siteURL(env, key, preview = false) {
  if (env.SITE_DOMAIN) return `https://${preview ? 'p-' : ''}${key}.${env.SITE_DOMAIN}/`;
  return `${env.SITES_ORIGIN}/${preview ? 'preview' : 'sites'}/${key}/`;
}

const types = {
  html:'text/html; charset=utf-8', css:'text/css; charset=utf-8', js:'text/javascript; charset=utf-8',
  json:'application/json', xml:'application/xml', txt:'text/plain; charset=utf-8', webmanifest:'application/manifest+json',
  svg:'image/svg+xml', png:'image/png', jpg:'image/jpeg', jpeg:'image/jpeg', ico:'image/x-icon',
  webp:'image/webp', gif:'image/gif', avif:'image/avif', bmp:'image/bmp',
  ttf:'font/ttf', ttc:'font/collection', otf:'font/otf', woff:'font/woff', woff2:'font/woff2',
  mp3:'audio/mpeg', wav:'audio/wav', webm:'audio/webm', ogg:'audio/ogg', m4a:'audio/mp4', flac:'audio/flac', '3gp':'audio/3gpp',
};
const missing = () => new Response('Page not found', {status:404, headers:{'Cache-Control':'no-store'}});

export async function readSite(request, env) {
  if (!['GET','HEAD'].includes(request.method)) return missing();
  const url = new URL(request.url);
  let key, preview, path;
  if (env.SITE_DOMAIN) {
    const prefix = url.hostname.split('.')[0];
    preview = prefix.startsWith('p-');
    key = preview ? prefix.slice(2) : prefix;
    path = url.pathname.slice(1);
  } else {
    const match = /^\/(sites|preview)\/([^/]+)(?:\/(.*))?$/.exec(url.pathname);
    if (!match) return missing();
    preview = match[1] === 'preview';
    key = match[2];
    path = match[3];
  }
  if (!(preview ? /^[0-9a-f-]{36}$/ : /^[a-z][a-z0-9-]{1,30}[a-z0-9]$/).test(key)) return missing();
  const base = siteURL(env, key, preview);
  if (url.origin !== new URL(base).origin) return missing();
  if (path === undefined) return Response.redirect(base, 308);
  try { path = decodeURIComponent(path); } catch { return missing(); }
  if (/\\|[\0-\x1f]/.test(path) || path.split('/').some(p => p === '.' || p === '..')) return missing();
  const sql = preview
    ? 'SELECT id,files FROM sites JOIN snapshots ON id=preview WHERE preview=? AND preview_until>? AND suspended=0'
    : 'SELECT id,files FROM sites JOIN snapshots ON id=live WHERE slug=? AND suspended=0';
  const row = await env.DB.prepare(sql).bind(...(preview ? [key, Date.now()] : [key])).first();
  if (!row) return missing();
  const files = JSON.parse(row.files);
  const file = [path, `${path}.html`, `${path}${path && !path.endsWith('/') ? '/' : ''}index.html`]
    .find(name => Object.hasOwn(files, name));
  if (!file) return missing();
  const [offset, size] = files[file];
  const extension = file.split('.').pop().toLowerCase();
  const headers = new Headers({
    'Content-Type': Object.hasOwn(types, extension) ? types[extension] : 'application/octet-stream',
    'Accept-Ranges':'bytes', 'Cache-Control':'no-store', 'X-Content-Type-Options':'nosniff',
    'Referrer-Policy':'no-referrer',
    'Content-Security-Policy': "default-src 'none'; script-src 'self'; style-src 'self'; img-src 'self' data:; font-src 'self' data:; media-src 'self'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'; form-action 'none'; worker-src 'none'",
  });
  if (preview) headers.set('X-Robots-Tag', 'noindex, nofollow, noarchive');
  // A browser can seek in a recording, but never read an adjacent ZIP record.
  const range = request.headers.get('Range');
  let start = 0, end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    if (match?.[1]) start = Number(match[1]);
    else if (match?.[2]) start = Math.max(0, size - Number(match[2]));
    if (match?.[1] && match[2]) end = Math.min(end, Number(match[2]));
    if ((!match?.[1] && !match?.[2]) || start > end) {
      headers.set('Content-Range', `bytes */${size}`);
      return new Response(null, {status:416, headers});
    }
    headers.set('Content-Range', `bytes ${start}-${end}/${size}`);
  }
  const length = end - start + 1;
  headers.set('Content-Length', String(length));
  const init = {status:range ? 206 : 200, headers};
  if (request.method === 'HEAD' || !length) return new Response(null, init);
  const object = await env.FILES.get(row.id, {range:{offset:offset + start, length}});
  return object ? new Response(object.body, init) : missing();
}

export default { fetch: readSite };
