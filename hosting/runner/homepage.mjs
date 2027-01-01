import { slugifyFilePath } from './.engine/node_modules/@quartz-community/utils/dist/path.js';

// Keep the note at its normal Quartz address, so its relative links, embeds and
// backlinks still resolve there. The root is a generated, same-site redirect.
export function createHomepageRedirect(homepage, prefix, pages) {
  if (!homepage) return null;
  const slug = slugifyFilePath(homepage, true);
  if (!slug || slug === 'index' || !pages.includes(`${slug}.html`)) return null;
  const segments = slug.split('/');
  if (segments.some(part => !part || part === '.' || part === '..')) return null;
  const href = `${prefix}/${segments.map(encodeURIComponent).join('/')}`;
  return Buffer.from('<!doctype html><html lang="en"><head><meta charset="utf-8">' +
    '<meta name="viewport" content="width=device-width,initial-scale=1">' +
    `<title>Home</title><link rel="canonical" href="${href}"><meta http-equiv="refresh" content="0; url=${href}"></head>` +
    `<body><p><a href="${href}">Open the homepage</a></p></body></html>`);
}
