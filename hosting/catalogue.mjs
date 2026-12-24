import { lamAlifSvg } from './brand-mark.mjs';
import { ATREIDES_FONT_FACES_CSS } from './ui-fonts.mjs';

const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => entities[char]);
const dateFormat = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC',
});

function catalogueLink(query, page) {
  const params = new URLSearchParams();
  if (query) params.set('q', query);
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

function entry({ slug, url, title, description, tags, folders, folderURLs, updated }, contact) {
  const site = siteURL(url);
  const date = new Date(updated);
  const links = tags.map(tag => `<a href="${catalogueLink(tag)}" dir="auto">${escape(tag)}</a>`);
  const highlights = folders.map(folder => {
    const target = folderURLs && Object.hasOwn(folderURLs, folder) ? siteURL(folderURLs[folder]) : null;
    return vaultLink(target && target.origin === site?.origin ? target : null, folder);
  });
  return `<article>
    <h3>${vaultLink(site, title || slug, '<span aria-hidden="true">↗</span>')}</h3>
    ${description ? `<p dir="auto">${escape(description)}</p>` : ''}
    ${links.length ? `<div class="tags">${links.join(' ')}</div>` : ''}
    ${highlights.length ? `<p class="folders"><strong>Featured folders</strong> ${highlights.join(' · ')}</p>` : ''}
    <div class="meta">${Number.isFinite(date.getTime()) ? `<time datetime="${date.toISOString()}">Updated ${dateFormat.format(date)}</time>` : ''}
      ${reportLink(contact, slug)}</div>
  </article>`;
}

function pagination(query, page, more) {
  if (page === 1 && !more) return '';
  return `<nav aria-label="Catalogue pages">
    ${page > 1 ? `<a rel="prev" href="${catalogueLink(query, page - 1)}">← Previous</a>` : ''}
    <span aria-current="page">Page ${page}</span>
    ${more ? `<a rel="next" href="${catalogueLink(query, page + 1)}">Next →</a>` : ''}
  </nav>`;
}

// The Worker handles filtering and pagination before rendering this page.
export function catalogue(sites, { query = '', page = 1, more = false, contact } = {}) {
  if (!Number.isSafeInteger(page) || page < 1) page = 1;
  const heading = query ? `Results for “<bdi>${escape(query)}</bdi>”` : 'Public vaults';
  const empty = page > 1 ? 'No more vaults on this page.' : query ? 'No matches. Try another name or tag.' : 'No vaults are listed yet.';
  return `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <title>${query ? `${escape(query)} · ` : ''}The Conlang Catalogue · Langscape${page > 1 ? ` · Page ${escape(page)}` : ''}</title>
  <style>${styles}</style>
</head><body id="top">
  <a href="#results" class="skip">Skip to vaults</a>
  <header>
    <a class="brand" href="/catalogue">${lamAlifSvg({ className: 'brand-mark', width: 22, height: 32, strokeWidth: 2.5 })}<span>Langscape</span></a>
    <details><summary>For publishers</summary>
      <p>In Langscape, choose the notes and folders to publish. Turn on catalogue listing and select any folders to feature here. To keep a folder private, exclude it from publishing. Hiding it here won’t remove it from your website.</p>
    </details>
  </header>
  <main>
    <div class="intro">
      <div><h1>The Conlang <em>Catalogue</em></h1>
        <p>Explore constructed languages in vaults shared by their creators.</p>
      </div>
      ${illustration}
      <form role="search" action="/catalogue" method="get">
        <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/></svg>
        <label class="sr" for="query">Search vaults or tags</label>
        <input type="search" id="query" name="q" value="${escape(query)}" dir="auto" placeholder="Vaults or tags">
        <button type="submit">Search</button>
      </form>
    </div>
    <section id="results" aria-labelledby="heading">
      <div class="heading"><h2 id="heading">${heading}</h2>${query || page > 1 ? '<a href="/catalogue">All vaults</a>' : ''}</div>
      ${sites.length ? `<div class="grid">${sites.map(site => entry(site, contact)).join('')}</div>` : `<p class="empty">${empty}</p>`}
      ${pagination(query, page, more)}
    </section>
  </main>
  <footer><span class="footer-brand">${lamAlifSvg({ className: 'brand-mark-sm', width: 13, height: 19, strokeWidth: 2.7 })}<span>Langscape Catalogue</span></span><span><a href="/privacy">Privacy</a> · <a href="/terms">Terms</a> · <a href="#top">Back to top ↑</a></span></footer>
</body></html>`;
}

// A miniature landscape rising from the leaves of an open book.
const illustration = `<svg class="plate" viewBox="0 0 320 204" aria-hidden="true" fill="none" stroke="currentColor" stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5">
  <g stroke="#ad632f">
    <circle cx="174" cy="89" r="53" stroke-dasharray="1 4"/><circle cx="174" cy="89" r="42"/>
    <circle cx="174" cy="89" r="35" fill="#efd4a1"/>
    <path d="M174 25V6m-4 14h8M112 41l13 10m-5-1 4-5m91 1 14-14m-5 10-5-5M88 85l5-3 3-7 2 7 6 3-6 2-2 7-3-7Zm165-23 7-2 2-8 2 8 7 2-7 2-2 8-2-8Z"/>
  </g>
  <path d="M56 136Q91 119 120 87l6 2 11-13 31 34 22-16 11 5 17-18q24 25 49 46" fill="var(--paper)"/>
  <path d="m101 107 16-8-3 8 20-17-9 17 13-7 8 3-10-19m44 24 10-9-3 10 28-20-9 18 12-10 8 5-7-13M48 129q33-9 65-8t54-11q36 12 65-3l11 4"/>
  <path d="M64 133q40-10 75-7c44 4 42-5 29-10-6-3 1-6 6-6m-10 35c-17-4-43-8-26-12 14-3 80-3 36-17m25 14q22-12 48-11m-111-4-20 3m46-10-20 4m85-3-20 4M68 96h19m135-27h15m-9 4h15M71 53h22m-14 5h30" stroke-width="1.1"/>
  <g fill="var(--paper)">
    <path d="M30 115q60 44 130 64 51-12 130-64l10 17q-89 40-129 54-11 14-22 0-59-17-129-54Z" fill="currentColor"/>
    <path d="M33 111q55 34 127 58 62-24 127-58l7 17q-66 31-125 53-10 12-18 0-60-20-125-53Z"/>
    <path d="M43 108q23 24 63 29 33 5 54 20 20-15 54-20 37-5 63-29l6 11q-29 30-75 36-31 4-48 25-16-21-48-25-47-6-75-36Z"/>
  </g>
  <path d="M160 157v23m-119-62q33 26 71 30 29 4 43 20m10 0q18-16 43-20 41-5 71-30M34 126q35 19 62 25m128 0q32-9 62-25M94 141q33 4 57 17m18 0q23-12 58-17" stroke-width="1.1"/>
</svg>`;

const styles = `
${ATREIDES_FONT_FACES_CSS}
*{box-sizing:border-box}
:root{--paper:#f8f5eb;--ink:#172e2b;--green:#18564a;--rust:#876d3f;--gold-bright:#a68852;--muted:#53625d;--line:#c6c7b8;--serif:"Marcellus",Georgia,'Times New Roman',serif;--sans:"Inter",system-ui,sans-serif;--mono:"IBM Plex Mono",ui-monospace,monospace}
body{margin:auto;padding:0 5%;max-width:83rem;background:var(--paper);color:var(--ink);font:1rem/1.55 var(--sans);overflow-wrap:anywhere}
h1,h2,h3,p{margin:0}h1,h2,h3,.brand{font:normal 1em/1.1 var(--serif)}
a,summary{color:var(--green);text-decoration:none;transition:color .28s ease}summary,button{cursor:pointer}
.brand,footer a,.heading a,h3 a,.meta a,nav a,.folders a{position:relative}
.brand::after,footer a::after,.heading a::after,h3 a::after,.meta a::after,nav a::after,.folders a::after{content:'';position:absolute;bottom:-2px;left:0;right:0;margin-inline:auto;width:0;height:3px;pointer-events:none;background:linear-gradient(90deg,transparent,var(--gold-bright),transparent) center/100% 1px no-repeat,radial-gradient(ellipse 48% 100% at 50% 50%,rgba(166,136,82,.32) 0%,transparent 100%);transition:width .35s ease}
a:hover,summary:hover,.brand:is(:hover,:focus-visible){color:var(--rust);text-decoration:none}
.brand:is(:hover,:focus-visible)::after,footer a:is(:hover,:focus-visible)::after,.heading a:is(:hover,:focus-visible)::after,h3 a:is(:hover,:focus-visible)::after,.meta a:is(:hover,:focus-visible)::after,nav a:is(:hover,:focus-visible)::after,.folders a:is(:hover,:focus-visible)::after{width:100%}
:focus-visible{outline:3px solid var(--rust);outline-offset:3px}
.sr,.skip:not(:focus){position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%);white-space:nowrap}
header,footer,.brand,.footer-brand,form,.heading,h3 a,.meta,nav{display:flex;align-items:center;gap:.75rem}
.footer-brand{gap:.45rem}
header,footer,.heading,h3 a,.meta{justify-content:space-between}
header{padding:1.2rem 0;border-bottom:1px solid var(--line);align-items:baseline}
.brand{color:var(--ink);text-decoration:none;font-size:1.45rem;letter-spacing:.14em;text-transform:uppercase;gap:.65rem;align-items:center}
.brand svg,.footer-brand svg{align-self:center;color:var(--rust);flex:0 0 auto}
details{font-size:.91rem;max-width:35rem}summary{width:fit-content;margin-left:auto;font-weight:550}details p{margin-top:.8rem}
.intro{display:grid;grid-template-columns:minmax(0,1fr) 29%;gap:1.8rem 2%;align-items:center;margin:clamp(2rem,4vw,3.5rem) 0}
.plate{grid-column:2;grid-row:1/3;width:100%;color:var(--green)}
h1{font-size:clamp(2.5rem,5.5vw,4.45rem);letter-spacing:-.05em}em{color:var(--green)}
.intro p{margin-top:.6rem;color:var(--muted);font:1.28rem/1.4 var(--serif)}
form{max-width:41rem;padding:.3rem .3rem .3rem 1rem;border:1px solid #87958b;border-radius:.35rem;background:#fffef9;color:var(--muted)}
input,button{font:inherit;min-width:0;border:0;border-radius:.2rem;color:inherit;background:none}input{flex:1;padding:.35rem 0}input::placeholder{color:var(--muted)}
button{padding:.6rem 1.4rem;color:white;background:var(--green);font-weight:550}button:hover{background:var(--ink)}
.heading{margin-bottom:1rem}.heading:after{content:'';flex:1;border-top:1px solid var(--line)}.heading a{order:1;flex:none}
h2{font-size:1.55rem}.grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:1.4rem}
article{display:flex;flex-direction:column;gap:.85rem;padding:1.4rem 1.6rem 1rem;background:#fffdf6;border:1px solid #d9d8ca;border-top:2px solid var(--green)}
h3{font-size:1.85rem;letter-spacing:-.025em}h3 a{text-decoration:none;color:var(--ink);align-items:baseline}h3 span{color:var(--green);font:1.3rem system-ui,sans-serif}
.tags{display:flex;gap:.45rem;flex-wrap:wrap}.tags a{padding:.16rem .57rem;background:#e9efe6;border-radius:.25rem;font-size:.85rem;text-decoration:none}.tags a:hover{text-decoration:underline}
.folders{color:var(--muted);font-size:.9rem}.folders strong{font-size:.8rem;color:var(--rust);margin-right:.4rem}
.meta,footer{font-size:.85rem;color:var(--muted);border-top:1px solid var(--line)}.meta{padding-top:.78rem;margin-top:auto}.meta a{margin-left:auto;color:inherit}
.empty{text-align:center;padding:3.5rem 0;color:var(--muted);font:1.35rem var(--serif)}
nav{justify-content:center;gap:1.5rem;margin-top:2rem}footer{padding:1.5rem 0;margin-top:3rem}
@media(max-width:46rem){
  .grid{grid-template-columns:100%}.intro{grid-template-columns:1fr 30%;gap:1.3rem 0}.plate{grid-row:1}form{grid-column:1/-1}
  h1{font-size:clamp(2.1rem,7.7vw,3rem)}.intro p{font-size:1.1rem}article{padding:1.2rem}h3{font-size:clamp(1.6rem,7.6vw,1.85rem)}
  header{flex-wrap:wrap}.brand{font-size:1.35rem}.brand svg{width:1.7rem;height:1.7rem}details{font-size:.85rem}details[open]{max-width:none}
}
@media(max-width:31rem){
  .intro>div{display:contents}.intro p{grid-column:1/-1;margin:0}form{gap:.45rem;padding-left:.5rem}form svg{display:none}button{padding:.6rem .85rem}
  nav{gap:.8rem}.meta,footer{font-size:.8rem}
}`;
