import {
  ATREIDES_BRAND_SWITCHER_CSS,
  ATREIDES_ORBIT_BTN_CSS,
  ATREIDES_SAND_CANVAS_HTML,
  ATREIDES_SAND_CANVAS_JS,
  ATREIDES_SAND_HAZE_CSS,
  ATREIDES_SAND_TOKENS_DARK_CSS,
  LAM_ALIF_PATH,
  brandSwitcherHtml,
  lamAlifSvg,
  orbitButtonSvg,
} from './brand-mark.mjs';
import { ATREIDES_FONT_FACES_CSS } from './ui-fonts.mjs';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});
const SAFE_SLUG_RE = /^[a-z][a-z0-9-]{1,30}[a-z0-9]$/;
const SAFE_BANNER_URL_RE = /^\/api\/catalogue\/banner\/[a-z][a-z0-9-]{1,30}[a-z0-9](?:\?v=[A-Za-z0-9_-]{1,32})?$/;

const STAR_SVG = '<svg class="star-icon" viewBox="0 0 24 24" width="14" height="14" aria-hidden="true"><path d="M12 2.5l2.9 5.88 6.5.94-4.7 4.58 1.11 6.48L12 17.32 6.19 20.38l1.11-6.48-4.7-4.58 6.5-.94L12 2.5z"/></svg>';

function catalogueLink(query, page, sort = 'top') {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
  if (sort === 'newest') params.set('sort', 'newest');
  if (page) params.set('page', page);
  return params.size ? `/catalogue?${escape(params)}` : '/catalogue';
}

// Escaping the attribute alone doesn't prevent a javascript: URL.
function siteURL(url) {
  try {
    const target = new URL(url);
    const local = ['localhost', '127.0.0.1', '[::1]'].includes(target.hostname) || target.hostname.endsWith('.localhost');
    if (target.username || target.password) return null;
    if (target.protocol === 'https:' || (local && target.protocol === 'http:')) return target;
  } catch { /* A malformed listing still has a readable title. */ }
  return null;
}

function vaultLink(site, label, suffix = '') {
  const text = `<bdi>${escape(label)}</bdi>`;
  return site ? `<a href="${escape(site.href)}" rel="ugc noreferrer">${text}${suffix}</a>` : text;
}

function reportLink(contact, slug) {
  if (!/^[a-z0-9._+-]+@[a-z0-9.-]+\.[a-z]{2,}$/i.test(contact) || !/^[a-z0-9-]+$/i.test(slug)) return '';
  return `<a href="mailto:${contact}?subject=Report%20Langscape%20vault%3A%20${slug}">Report<span class="sr"> ${slug}</span></a>`;
}

function starControl({ slug, starCount, starred, isOwn }, viewer) {
  const count = Number.isSafeInteger(starCount) && starCount >= 0 ? starCount : 0;
  const safeSlug = typeof slug === 'string' && SAFE_SLUG_RE.test(slug) ? slug : '';
  if (!safeSlug) {
    return `<span class="star-btn is-own">${STAR_SVG}<span class="star-count">${count}</span></span>`;
  }
  if (isOwn) {
    return `<button type="button" class="star-btn is-own" disabled aria-label="Your listing (${count} stars)" title="You cannot star your own listing">${STAR_SVG}<span class="star-count">${count}</span></button>`;
  }
  if (viewer) {
    const active = Boolean(starred);
    const label = active ? `Remove star (${count} stars)` : `Star this vault (${count} stars)`;
    return `<button type="button" class="star-btn${active ? ' is-starred' : ''}" data-star-slug="${safeSlug}" data-starred="${active ? '1' : '0'}" aria-pressed="${active ? 'true' : 'false'}" aria-label="${label}" title="${active ? 'Remove star' : 'Star this vault'}">${STAR_SVG}<span class="star-count">${count}</span></button>`;
  }
  return `<button type="button" class="star-btn needs-auth" data-star-slug="${safeSlug}" data-auth-required="1" aria-label="Sign in to star (${count} stars)" title="Sign in to star">${STAR_SVG}<span class="star-count">${count}</span></button>`;
}

function entry({ slug, url, title, description, tags = [], updated, bannerUrl = '', starCount = 0, starred = false, isOwn = false }, contact, sort, viewer) {
  const site = siteURL(url);
  const date = new Date(updated);
  const links = tags.map(tag => `<a href="${catalogueLink(tag, 0, sort)}" dir="auto">${escape(tag)}</a>`);
  const safeBanner = typeof bannerUrl === 'string' && SAFE_BANNER_URL_RE.test(bannerUrl) ? bannerUrl : '';
  const bannerHtml = safeBanner
    ? `<div class="card-banner">${site ? `<a href="${escape(site.href)}" rel="ugc noreferrer" tabindex="-1" aria-hidden="true">` : ''}<img src="${escape(safeBanner)}" alt="" loading="lazy" decoding="async">${site ? '</a>' : ''}</div>`
    : '';
  return `<article${safeBanner ? ' class="has-banner"' : ''}>
    ${bannerHtml}
    <div class="card-body">
      <h3>${vaultLink(site, title || slug, '<span aria-hidden="true">↗</span>')}</h3>
      ${description ? `<p class="desc" dir="auto">${escape(description)}</p>` : ''}
      ${links.length ? `<div class="tags">${links.join(' ')}</div>` : ''}
      <div class="meta">
        ${starControl({ slug, starCount, starred, isOwn }, viewer)}
        ${Number.isFinite(date.getTime()) ? `<time datetime="${date.toISOString()}">Updated ${dateFormat.format(date)}</time>` : ''}
        ${reportLink(contact, slug)}
      </div>
    </div>
  </article>`;
}

function pagination(query, page, more, sort) {
  if (page === 1 && !more) return '';
  return `<nav aria-label="Catalogue pages">
    ${page > 1 ? `<a rel="prev" href="${catalogueLink(query, page - 1, sort)}">← Previous</a>` : ''}
    <span aria-current="page">Page ${page}</span>
    ${more ? `<a rel="next" href="${catalogueLink(query, page + 1, sort)}">Next →</a>` : ''}
  </nav>`;
}

function authHeaderControl(viewer, providers) {
  if (viewer && viewer.displayName) {
    return `<span class="viewer-pill" title="Signed in to Langscape">${escape(viewer.displayName)}</span>`;
  }
  const hasGoogle = Boolean(providers?.google);
  const hasDiscord = Boolean(providers?.discord);
  if (!hasGoogle && !hasDiscord) return '';
  return `<details class="signin-menu" id="cat-signin"><summary>Sign in</summary>
    <div class="signin-panel">
      <p>Sign in with your Langscape account to star vaults in the catalogue.</p>
      <div class="signin-links">
        ${hasGoogle ? '<a class="signin-btn" href="/auth/google/start?flow=catalogue">Sign in with Google</a>' : ''}
        ${hasDiscord ? '<a class="signin-btn" href="/auth/discord/start?flow=catalogue">Sign in with Discord</a>' : ''}
      </div>
    </div>
  </details>`;
}

const STAR_SCRIPT = `(() => {
  document.addEventListener('click', async (event) => {
    const btn = event.target && event.target.closest ? event.target.closest('.star-btn[data-star-slug]') : null;
    if (!btn || btn.disabled) return;
    if (btn.dataset.authRequired === '1') {
      const menu = document.getElementById('cat-signin');
      if (menu) {
        menu.open = true;
        const summary = menu.querySelector('summary');
        if (summary) summary.focus();
      } else {
        window.location.href = '/publish';
      }
      return;
    }
    const slug = btn.dataset.starSlug;
    if (!slug) return;
    const isStarred = btn.dataset.starred === '1';
    btn.disabled = true;
    try {
      const res = await fetch('/api/catalogue/stars/' + encodeURIComponent(slug), {
        method: isStarred ? 'DELETE' : 'POST',
        credentials: 'same-origin',
        headers: { 'X-Langscape-Web': '1' },
      });
      const data = await res.json().catch(() => ({}));
      if (res.status === 401) {
        btn.dataset.authRequired = '1';
        const menu = document.getElementById('cat-signin');
        if (menu) menu.open = true;
        return;
      }
      if (!res.ok) return;
      const nextStarred = Boolean(data.starred);
      const nextCount = Number.isSafeInteger(data.starCount) ? data.starCount : 0;
      btn.dataset.starred = nextStarred ? '1' : '0';
      btn.classList.toggle('is-starred', nextStarred);
      btn.setAttribute('aria-pressed', nextStarred ? 'true' : 'false');
      btn.setAttribute('aria-label', (nextStarred ? 'Remove star' : 'Star this vault') + ' (' + nextCount + ' stars)');
      btn.setAttribute('title', nextStarred ? 'Remove star' : 'Star this vault');
      const countEl = btn.querySelector('.star-count');
      if (countEl) countEl.textContent = String(nextCount);
    } finally {
      btn.disabled = false;
    }
  });
})();`;

// The Worker handles filtering, sorting, auth lookup, and pagination before rendering this page.
export function catalogue(sites, {
  query = '',
  page = 1,
  more = false,
  sort = 'top',
  contact,
  viewer = null,
  providers = null,
  nonce = '',
} = {}) {
  if (!Number.isSafeInteger(page) || page < 1) page = 1;
  const activeSort = sort === 'newest' ? 'newest' : 'top';
  const heading = query ? `Results for “<bdi>${escape(query)}</bdi>”` : 'Public vaults';
  const empty = page > 1 ? 'No more vaults on this page.' : query ? 'No matches. Try another name or tag.' : 'No vaults are listed yet.';
  const safeNonce = typeof nonce === 'string' && /^[A-Za-z0-9_-]{8,64}$/.test(nonce) ? nonce : '';
  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#050607">
  <title>${query ? `${escape(query)} · ` : ''}Langscape Catalogue${page > 1 ? ` · Page ${escape(page)}` : ''}</title>
  <style>${styles}</style>
</head><body id="top">
  ${ATREIDES_SAND_CANVAS_HTML}
  <a href="#results" class="skip">Skip to vaults</a>
  <div class="shell">
    <header>
      ${brandSwitcherHtml({ current: 'catalogue', href: '/catalogue', sub: 'Catalogue', mark: { className: 'brand-mark', width: 20, height: 29, strokeWidth: 2.5 } })}
      <div class="header-actions">
        ${authHeaderControl(viewer, providers)}
        <a class="header-link" href="/publish">Publish Settings</a>
        <details><summary>For publishers</summary>
          <p>In Langscape, choose which folders and files are visible on your site, turn on Langscape Catalogue listing, and add an optional banner image, description, and tags.</p>
        </details>
      </div>
    </header>
    <main>
      <div class="intro">
        <div class="intro-copy">
          <p class="eyebrow">Public Archive</p>
          <h1>Langscape <em>Catalogue</em></h1>
          <p class="lede">Explore constructed languages in vaults shared by their creators.</p>
        </div>
        ${illustration}
        <form role="search" action="/catalogue" method="get">
          <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
          <label class="sr" for="query">Search vaults or tags</label>
          <input type="search" id="query" name="q" value="${escape(query)}" dir="auto" placeholder="Search vaults or tags">
          ${activeSort === 'newest' ? '<input type="hidden" name="sort" value="newest">' : ''}
          <button type="submit" class="at-orbit-btn">${orbitButtonSvg('cat-search')}Search</button>
        </form>
      </div>
      <section id="results" aria-labelledby="heading">
        <div class="heading">
          <h2 id="heading">${heading}</h2>
          <div class="heading-rule" aria-hidden="true"></div>
          <div class="heading-controls">
            <div class="sort-tabs" role="group" aria-label="Sort listings">
              <a class="sort-tab${activeSort === 'top' ? ' active' : ''}" href="${catalogueLink(query, 0, 'top')}"${activeSort === 'top' ? ' aria-current="true"' : ''}>Top</a>
              <a class="sort-tab${activeSort === 'newest' ? ' active' : ''}" href="${catalogueLink(query, 0, 'newest')}"${activeSort === 'newest' ? ' aria-current="true"' : ''}>Newest</a>
            </div>
            ${query || page > 1 ? '<a class="all-link" href="/catalogue">All vaults</a>' : ''}
          </div>
        </div>
        ${sites.length ? `<div class="grid">${sites.map(site => entry(site, contact, activeSort, viewer)).join('')}</div>` : `<p class="empty">${empty}</p>`}
        ${pagination(query, page, more, activeSort)}
      </section>
    </main>
    <footer><span class="footer-brand">${lamAlifSvg({ className: 'brand-mark-sm', width: 12, height: 18, strokeWidth: 2.7 })}<span>Langscape Catalogue</span></span><span class="footer-links"><a href="/publish">Publish Settings</a><a href="/privacy">Privacy</a><a href="/terms">Terms</a><a href="#top">Back to top ↑</a></span></footer>
  </div>
  ${safeNonce ? `<script nonce="${safeNonce}">${ATREIDES_SAND_CANVAS_JS}\n${STAR_SCRIPT}</script>` : ''}
</body></html>`;
}

// House Atreides astrolabe & imperial charter crest framing the Langscape lam-alif glyph.
const illustration = `<svg class="plate" viewBox="0 0 280 280" aria-hidden="true" fill="none" stroke-linecap="round" stroke-linejoin="round">
  <defs>
    <radialGradient id="cat-seal-glow" cx="50%" cy="50%" r="50%">
      <stop offset="0%" stop-color="#1a3129" stop-opacity="0.72"/>
      <stop offset="56%" stop-color="#0a0b0c" stop-opacity="0.88"/>
      <stop offset="100%" stop-color="#050607" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <circle cx="140" cy="140" r="126" fill="url(#cat-seal-glow)"/>
  <g class="plate-ring-outer" stroke="#c4b08b" stroke-opacity="0.34">
    <circle cx="140" cy="140" r="118" stroke-width="0.85"/>
    <circle cx="140" cy="140" r="110" stroke-width="0.9" stroke-dasharray="2 7"/>
    <path d="M140 12v14M140 254v14M12 140h14M254 140h14" stroke-width="1.1" stroke="#e4d7bc" stroke-opacity="0.62"/>
    <path d="M56 56l9 9M215 215l9 9M224 56l-9 9M65 215l-9 9" stroke-width="0.9" stroke-opacity="0.44"/>
  </g>
  <g class="plate-ring-inner" stroke="#c4b08b">
    <circle cx="140" cy="140" r="88" stroke-width="1" stroke-opacity="0.48"/>
    <circle cx="140" cy="140" r="76" stroke-width="0.85" stroke-dasharray="18 8 3 8" stroke-opacity="0.64"/>
    <circle cx="140" cy="52" r="2.6" fill="#e4d7bc" stroke="none"/>
    <circle cx="228" cy="140" r="2" fill="#c4b08b" stroke="none" fill-opacity="0.8"/>
    <circle cx="140" cy="228" r="2" fill="#c4b08b" stroke="none" fill-opacity="0.8"/>
    <circle cx="52" cy="140" r="2" fill="#c4b08b" stroke="none" fill-opacity="0.8"/>
  </g>
  <circle cx="140" cy="140" r="56" fill="#0a0b0c" fill-opacity="0.92" stroke="#c4b08b" stroke-opacity="0.52" stroke-width="1.1"/>
  <circle cx="140" cy="140" r="49" fill="#1a3129" fill-opacity="0.34" stroke="#e4d7bc" stroke-opacity="0.22" stroke-width="0.8"/>
  <g transform="translate(115 104) scale(0.98)" stroke="#e4d7bc" stroke-width="2.2" fill="none">
    <path d="${LAM_ALIF_PATH}"/>
  </g>
</svg>`;

const styles = `
${ATREIDES_FONT_FACES_CSS}
*{box-sizing:border-box}
:root{
  color-scheme:dark;
  --bg:#050607;
  --bg-lift:#090a0b;
  --surface:rgba(10,11,12,.94);
  --surface-alt:#0f1112;
  --surface-input:#070809;
  --ink:#e5ded0;
  --ink-body:#d3cec3;
  --muted:#9fa4a0;
  --gold:#c4b08b;
  --gold-bright:#e4d7bc;
  --gold-companion:#c9aa58;
  --gold-pin:rgba(196,176,139,.34);
  --gold-stream-near:rgba(228,215,188,.42);
  --gold-stream-far:rgba(196,176,139,.22);
  --link-glow:rgba(228,215,188,.34);
  --teal:#1a3129;
  --teal-hover:#234237;
  --teal-tint:rgba(26,49,41,.46);
  --teal-banner:rgba(21,41,34,.52);
  --teal-text:#8bb5a4;
  --line:rgba(196,176,139,.21);
  --line-strong:rgba(196,176,139,.44);
${ATREIDES_SAND_TOKENS_DARK_CSS}
  --shadow:0 14px 36px rgba(0,0,0,.58);
  --serif:"Marcellus",Georgia,"Times New Roman",serif;
  --sans:"Inter",-apple-system,BlinkMacSystemFont,"Segoe UI",sans-serif;
  --mono:"IBM Plex Mono",ui-monospace,SFMono-Regular,Menlo,monospace;
}
html,body{margin:0;padding:0;min-height:100vh;background-color:var(--bg);color:var(--ink-body);font:400 15.5px/1.62 var(--sans);overflow-wrap:anywhere;-webkit-font-smoothing:antialiased}
body{
  background-image:
    radial-gradient(ellipse 72% 46rem at 24% 0%,var(--bg-lift),var(--bg) 52%,transparent 86%),
    radial-gradient(ellipse 52% 38rem at 82% 8%,rgba(18,34,28,.38),transparent 74%),
    radial-gradient(ellipse 82% 38rem at 28% 100%,var(--sand-floor),transparent 76%),
    linear-gradient(
      90deg,
      transparent 0%,
      transparent 68%,
      var(--gold-pin) 68%,
      var(--gold-pin) calc(68% + 1.5px),
      transparent calc(68% + 1.5px),
      transparent calc(68% + 9px),
      var(--line) calc(68% + 9px),
      var(--line) calc(68% + 10px),
      var(--teal-banner) calc(68% + 10px),
      var(--teal-banner) calc(94% - 10px),
      var(--line) calc(94% - 10px),
      var(--line) calc(94% - 9px),
      transparent calc(94% - 9px),
      transparent calc(94% - 1.5px),
      var(--gold-pin) calc(94% - 1.5px),
      var(--gold-pin) 94%,
      transparent 94%
    );
  background-attachment:fixed;
}
body::before{content:"";position:fixed;inset:0 0 auto;height:2px;z-index:80;pointer-events:none;background:linear-gradient(90deg,#1b342b 0%,rgba(196,176,139,.62) 22%,rgba(228,215,188,.72) 50%,rgba(196,176,139,.62) 78%,#1b342b 100%)}
@keyframes cat-banner-fall-near{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,280px,0)}}
@keyframes cat-banner-fall-far{from{transform:translate3d(0,0,0)}to{transform:translate3d(0,360px,0)}}
@keyframes cat-ring-cw{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}
@keyframes cat-ring-ccw{from{transform:rotate(360deg)}to{transform:rotate(0deg)}}
${ATREIDES_SAND_HAZE_CSS}
html::after{
  content:"";position:fixed;inset:-280px 0 0;z-index:0;pointer-events:none;
  background-image:
    linear-gradient(180deg,transparent 0%,var(--gold-stream-near) 18%,transparent 38%,transparent 62%,var(--gold-stream-near) 78%,transparent 94%),
    linear-gradient(180deg,transparent 0%,var(--gold-stream-near) 16%,transparent 34%,transparent 58%,var(--gold-stream-near) 74%,transparent 92%);
  background-repeat:repeat-y;background-size:1px 280px,1px 280px;background-position:calc(68% - 9px) 0,calc(94% + 8px) 140px;
  animation:cat-banner-fall-near 9.5s linear infinite;
}
body::after{
  content:"";position:fixed;inset:-360px 0 0;z-index:0;pointer-events:none;
  background-image:
    linear-gradient(180deg,transparent 0%,var(--gold-stream-far) 14%,transparent 32%,transparent 66%,var(--gold-stream-far) 82%,transparent 96%),
    linear-gradient(180deg,transparent 0%,var(--gold-stream-far) 18%,transparent 36%,transparent 64%,var(--gold-stream-far) 78%,transparent 94%);
  background-repeat:repeat-y;background-size:1px 360px,1px 360px;background-position:calc(68% - 19px) 90px,calc(94% + 18px) 240px;
  animation:cat-banner-fall-far 17.5s linear infinite;
}
::selection{color:var(--bg);background:var(--gold)}
.shell{position:relative;z-index:1;margin:0 auto;padding:0 5% 3rem;max-width:78rem;min-height:100vh;display:flex;flex-direction:column}
main{flex:1}
h1,h2,h3,p{margin:0}
h1,h2,h3,.brand-title{font-family:var(--serif);font-weight:400;color:var(--ink)}
a,summary{color:var(--gold);text-decoration:none;transition:color .28s ease}
summary,button{cursor:pointer}
.brand,.header-link,footer a,.all-link,h3 a,.meta a,nav a{position:relative}
.brand::after,.header-link::after,footer a::after,.all-link::after,h3 a::after,.meta a::after,nav a::after{content:"";position:absolute;bottom:-2px;left:0;right:0;margin-inline:auto;width:0;height:3px;pointer-events:none;background:linear-gradient(90deg,transparent,var(--gold-bright),transparent) center/100% 1px no-repeat,radial-gradient(ellipse 48% 100% at 50% 50%,var(--link-glow) 0%,transparent 100%);transition:width .35s ease}
a:hover,summary:hover,.brand:is(:hover,:focus-visible){color:var(--gold-bright);text-decoration:none}
.brand:is(:hover,:focus-visible)::after,.header-link:is(:hover,:focus-visible)::after,footer a:is(:hover,:focus-visible)::after,.all-link:is(:hover,:focus-visible)::after,h3 a:is(:hover,:focus-visible)::after,.meta a:is(:hover,:focus-visible)::after,nav a:is(:hover,:focus-visible)::after{width:100%}
:focus-visible{outline:1.5px solid var(--gold-bright);outline-offset:3px}
.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
.skip:focus{position:fixed;top:12px;left:12px;z-index:90;padding:.55rem .9rem;background:var(--bg);color:var(--gold-bright);border:1px solid var(--line-strong);border-radius:2px}
header,footer,.brand,.header-actions,.footer-brand,.footer-links,form,.heading,.heading-controls,.sort-tabs,h3 a,.meta,nav{display:flex;align-items:center;gap:.75rem}
.footer-brand{gap:.45rem}
.footer-links{gap:1.1rem;flex-wrap:wrap}
header,footer,.heading,h3 a{justify-content:space-between}
header{padding:1.35rem 0 1.05rem;border-bottom:1px solid var(--line);position:relative;z-index:20}
.brand{color:var(--ink);gap:.65rem;align-items:center}
.brand-title{font-size:1.25rem;letter-spacing:.14em;text-transform:uppercase}
.brand-sub{font:400 .68rem/1 var(--mono);letter-spacing:.18em;text-transform:uppercase;color:var(--gold);padding-left:.65rem;border-left:1px solid var(--line)}
.brand svg,.footer-brand svg{align-self:center;color:var(--gold);flex:0 0 auto}
.header-actions{gap:1rem;flex-wrap:wrap;justify-content:flex-end}
.header-link,summary{font:400 .72rem/1.4 var(--mono);letter-spacing:.16em;text-transform:uppercase}
.viewer-pill{font:400 .72rem/1.4 var(--mono);letter-spacing:.08em;color:var(--ink);padding:.3rem .65rem;border:1px solid var(--line);border-radius:2px;background:var(--teal-tint)}
details{position:relative;font-size:.88rem}
summary{list-style:none;display:inline-flex;align-items:center;gap:.4rem;color:var(--gold);padding:.35rem .65rem;border:1px solid var(--line);border-radius:2px;background:rgba(10,11,12,.72);transition:border-color .22s ease,color .22s ease,background-color .22s ease}
summary::-webkit-details-marker{display:none}
summary:hover,details[open] summary{border-color:var(--line-strong);color:var(--gold-bright);background:var(--teal-tint)}
details>p,.signin-panel{position:absolute;right:0;top:calc(100% + 10px);width:min(24rem,86vw);padding:1rem 1.15rem;background:rgba(10,11,12,.97);border:1px solid var(--line-strong);border-radius:3px;box-shadow:var(--shadow);color:var(--ink-body);line-height:1.6;z-index:30}
.signin-panel{width:min(20rem,86vw);display:flex;flex-direction:column;gap:.8rem}
.signin-panel p{color:var(--muted);font-size:.86rem}
.signin-links{display:flex;flex-direction:column;gap:.5rem}
.signin-btn{display:flex;align-items:center;justify-content:center;padding:.55rem .9rem;border:1px solid var(--line-strong);border-radius:2px;background:var(--teal);color:var(--ink);font:400 .72rem/1.2 var(--mono);letter-spacing:.12em;text-transform:uppercase;transition:background-color .18s ease,border-color .18s ease,color .18s ease}
.signin-btn:hover{background:var(--teal-hover);border-color:var(--gold-bright);color:var(--gold-bright)}
.eyebrow{display:flex;gap:.9rem;align-items:center;margin-bottom:1rem;font:400 .72rem/1.4 var(--mono);text-transform:uppercase;letter-spacing:.22em;color:var(--gold)}
.eyebrow::before{content:"";width:3rem;height:1px;background:linear-gradient(90deg,var(--gold-bright),var(--line-strong))}
.eyebrow::after{content:"";order:-1;width:5px;height:5px;border-radius:50%;background:var(--gold-bright);margin-right:-.9rem;box-shadow:0 0 0 3px rgba(196,176,139,.14)}
.intro{display:grid;grid-template-columns:minmax(0,1fr) clamp(11rem,24vw,15.5rem);gap:1.7rem 2.5rem;align-items:center;margin:clamp(2.2rem,4.5vw,3.8rem) 0 clamp(2.2rem,4vw,3.2rem)}
.plate{grid-column:2;grid-row:1/3;width:100%;max-width:15.5rem;justify-self:center;filter:drop-shadow(0 12px 30px rgba(0,0,0,.55))}
.plate-ring-outer{transform-origin:140px 140px;animation:cat-ring-cw 110s linear infinite}
.plate-ring-inner{transform-origin:140px 140px;animation:cat-ring-ccw 76s linear infinite}
h1{font-size:clamp(2.4rem,5vw,4.15rem);line-height:1.06;letter-spacing:-.025em}
em{font-style:normal;color:var(--gold-bright)}
.intro .lede{margin-top:.85rem;max-width:36rem;color:var(--muted);font-size:clamp(.98rem,1.25vw,1.1rem);line-height:1.68}
form{max-width:40rem;padding:.32rem .32rem .32rem .95rem;border:1px solid var(--line-strong);border-radius:3px;background:rgba(7,8,9,.92);color:var(--muted);box-shadow:inset 0 1px 0 rgba(228,215,188,.05),0 10px 28px rgba(0,0,0,.42);transition:border-color .2s ease,box-shadow .2s ease}
form:focus-within{border-color:var(--gold-bright);box-shadow:0 0 0 1px rgba(228,215,188,.24),0 12px 30px rgba(0,0,0,.5)}
form svg{color:var(--gold);flex:0 0 auto}
input,button{font:inherit;min-width:0;border:0;border-radius:2px;color:inherit;background:none}
input{flex:1;padding:.45rem 0;color:var(--ink)}
input:focus{outline:none}
input::placeholder{color:var(--muted)}
form button{padding:.62rem 1.3rem;border:1px solid rgba(196,176,139,.44);background:var(--teal);color:var(--ink);font:400 .74rem/1 var(--mono);letter-spacing:.16em;text-transform:uppercase;transition:background-color .18s ease,border-color .18s ease,color .18s ease}
form button:hover{background:var(--teal-hover);border-color:var(--gold-bright);color:var(--gold-bright)}
.heading{margin-bottom:1.25rem;gap:1rem;flex-wrap:wrap}
.heading-rule{flex:1;min-width:2rem;height:1px;background:linear-gradient(90deg,var(--line-strong),var(--line) 70%,transparent)}
.heading-controls{gap:.9rem;flex-wrap:wrap}
.sort-tabs{gap:0;border:1px solid var(--line);border-radius:2px;background:rgba(7,8,9,.85);padding:2px}
.sort-tab{padding:.34rem .78rem;border-radius:2px;font:400 .7rem/1.2 var(--mono);letter-spacing:.14em;text-transform:uppercase;color:var(--muted);transition:background-color .18s ease,color .18s ease}
.sort-tab:hover{color:var(--gold-bright)}
.sort-tab.active{background:var(--teal);color:var(--gold-bright);box-shadow:inset 0 0 0 1px var(--line-strong)}
.all-link{flex:none;font:400 .72rem/1.4 var(--mono);letter-spacing:.15em;text-transform:uppercase}
h2{font-size:clamp(1.35rem,2.2vw,1.7rem);letter-spacing:.01em}
.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.35rem}
article{display:flex;flex-direction:column;background:var(--surface);border:1px solid var(--line);border-top:2px solid var(--teal-hover);border-radius:3px;box-shadow:var(--shadow);overflow:hidden;transition:border-color .22s ease,transform .22s ease,box-shadow .22s ease}
article:hover{border-color:var(--line-strong);border-top-color:var(--gold);transform:translateY(-2px);box-shadow:0 18px 42px rgba(0,0,0,.66)}
.card-banner{position:relative;width:100%;aspect-ratio:16/7;background:var(--surface-alt);border-bottom:1px solid var(--line);overflow:hidden}
.card-banner a{display:block;width:100%;height:100%}
.card-banner img{display:block;width:100%;height:100%;object-fit:cover;transition:transform .38s ease}
article:hover .card-banner img{transform:scale(1.02)}
.card-banner::after{content:"";position:absolute;inset:auto 0 0;height:36%;pointer-events:none;background:linear-gradient(180deg,transparent,rgba(5,6,7,.65))}
.card-body{display:flex;flex-direction:column;gap:.85rem;padding:1.4rem 1.55rem 1.1rem;flex:1}
article.has-banner .card-body{padding-top:1.15rem}
h3{font-size:1.55rem;line-height:1.2;letter-spacing:-.01em}
h3 a{color:var(--ink);align-items:baseline;width:100%}
h3 span{color:var(--gold);font:400 1.05rem var(--sans);flex:0 0 auto;transition:transform .22s ease,color .22s ease}
h3 a:hover span{color:var(--gold-bright);transform:translate(2px,-2px)}
.desc{color:var(--ink-body);font-size:.94rem;line-height:1.62}
.tags{display:flex;gap:.45rem;flex-wrap:wrap}
.tags a{padding:.18rem .56rem;background:var(--teal-tint);border:1px solid var(--line);border-radius:2px;font:400 .72rem/1.4 var(--mono);letter-spacing:.08em;color:var(--gold-bright);transition:background-color .2s ease,border-color .2s ease,color .2s ease}
.tags a:hover{background:var(--teal-hover);border-color:var(--gold);color:var(--ink)}
.meta,footer{font:400 .76rem/1.5 var(--mono);letter-spacing:.06em;color:var(--muted);border-top:1px solid var(--line)}
.meta{padding-top:.8rem;margin-top:auto;font-size:.73rem;gap:.75rem;flex-wrap:wrap}
.meta a{margin-left:auto;color:var(--muted)}
.meta a:hover{color:var(--gold-bright)}
.star-btn{display:inline-flex;align-items:center;gap:.38rem;padding:.24rem .58rem;border:1px solid var(--line);border-radius:2px;background:rgba(15,17,18,.88);color:var(--muted);font:400 .73rem/1 var(--mono);letter-spacing:.06em;transition:border-color .18s ease,color .18s ease,background-color .18s ease}
.star-btn .star-icon{fill:none;stroke:var(--gold);stroke-width:1.8;transition:fill .18s ease,stroke .18s ease}
.star-btn:not(:disabled):hover{border-color:var(--gold);color:var(--gold-bright);background:var(--teal-tint)}
.star-btn.is-starred{border-color:var(--gold);background:rgba(196,176,139,.14);color:var(--gold-bright)}
.star-btn.is-starred .star-icon{fill:var(--gold-bright);stroke:var(--gold-bright)}
.star-btn.is-own,.star-btn:disabled{cursor:default;opacity:.72}
.empty{text-align:center;padding:3.8rem 1.5rem;background:var(--surface);border:1px solid var(--line);border-radius:3px;color:var(--muted);font:400 1.25rem/1.45 var(--serif)}
nav{justify-content:center;gap:1.5rem;margin-top:2.2rem;font:400 .76rem/1.4 var(--mono);letter-spacing:.14em;text-transform:uppercase}
nav span[aria-current]{color:var(--muted)}
footer{padding:1.4rem 0 0;margin-top:3.2rem;font-size:.74rem;letter-spacing:.08em;text-transform:uppercase}
${ATREIDES_ORBIT_BTN_CSS}
${ATREIDES_BRAND_SWITCHER_CSS}
@media(max-width:800px){
  html::after,body::after{display:none}
}
@media(prefers-reduced-motion:reduce){
  html::after,body::after,.plate-ring-outer,.plate-ring-inner{animation:none!important}
}
@media(max-width:46rem){
  .grid{grid-template-columns:100%}.intro{grid-template-columns:1fr 32%;gap:1.35rem 1rem}.plate{grid-row:1;max-width:9.5rem}form{grid-column:1/-1}
  h1{font-size:clamp(2rem,7.4vw,2.9rem)}.intro .lede{font-size:.98rem}.card-body{padding:1.2rem}h3{font-size:clamp(1.4rem,6.5vw,1.65rem)}
  header{flex-wrap:wrap}.brand-title{font-size:1.12rem}
}
@media(max-width:31rem){
  .intro{grid-template-columns:1fr}.plate{display:none}form{gap:.45rem;padding-left:.65rem}form svg{display:none}form button{padding:.6rem .9rem}
  footer{flex-direction:column;align-items:flex-start}
}
`;
