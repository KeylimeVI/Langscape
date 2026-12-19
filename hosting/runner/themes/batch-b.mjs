// Paid-tier Quartz v5 theme presets (Batch B: Expressive & Atmospheric).
// Every asset is open-license (Public Domain / CC0 / OFL-1.1) and bundled under
// hosting/runner/themes/assets/ with a `b-` prefix. All CSS is strict-CSP safe
// (no external URLs; bundled assets are referenced via url("./theme-assets/...")).

const SOURCES = {
  carinaNebula: {
    file: 'b-carina-nebula.webp',
    license: 'Public Domain (NASA, ESA and the Hubble SM4 ERO Team)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Carina_Nebula_in_visible_light_(captured_by_the_Hubble_Space_Telescope).jpg',
  },
  limestone: {
    file: 'b-limestone.webp',
    license: 'Public Domain (Coyau, Wikimedia Commons)',
    sourceUrl: 'https://commons.wikimedia.org/wiki/File:Limestone_wall_tileable.jpg',
  },
  marcellus: {
    file: 'b-marcellus.woff2',
    license: 'OFL-1.1 (Astigmatic / Google Fonts)',
    sourceUrl: 'https://fonts.google.com/specimen/Marcellus',
  },
  ibmPlexMono400: {
    file: 'b-ibm-plex-mono.woff2',
    license: 'OFL-1.1 (IBM Plex Mono)',
    sourceUrl: 'https://github.com/IBM/plex',
  },
  ibmPlexMono600: {
    file: 'b-ibm-plex-mono-600.woff2',
    license: 'OFL-1.1 (IBM Plex Mono via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-mono/files/ibm-plex-mono-latin-600-normal.woff2',
  },
  ibmPlexSans400: {
    file: 'b-ibm-plex-sans-400.woff2',
    license: 'OFL-1.1 (IBM Plex Sans via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-400-normal.woff2',
  },
  ibmPlexSans600: {
    file: 'b-ibm-plex-sans-600.woff2',
    license: 'OFL-1.1 (IBM Plex Sans via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/ibm-plex-sans/files/ibm-plex-sans-latin-600-normal.woff2',
  },
  shipporiMincho400: {
    file: 'b-shippori-mincho-400.woff2',
    license: 'OFL-1.1 (Shippori Mincho via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/shippori-mincho/files/shippori-mincho-latin-400-normal.woff2',
  },
  shipporiMincho600: {
    file: 'b-shippori-mincho-600.woff2',
    license: 'OFL-1.1 (Shippori Mincho via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/shippori-mincho/files/shippori-mincho-latin-600-normal.woff2',
  },
  fraunces600: {
    file: 'b-fraunces-600.woff2',
    license: 'OFL-1.1 (Fraunces via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/fraunces/files/fraunces-latin-600-normal.woff2',
  },
  plusJakartaSans400: {
    file: 'b-plus-jakarta-sans-400.woff2',
    license: 'OFL-1.1 (Plus Jakarta Sans via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-400-normal.woff2',
  },
  plusJakartaSans600: {
    file: 'b-plus-jakarta-sans-600.woff2',
    license: 'OFL-1.1 (Plus Jakarta Sans via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/plus-jakarta-sans/files/plus-jakarta-sans-latin-600-normal.woff2',
  },
  cormorantGaramond600: {
    file: 'b-cormorant-garamond-600.woff2',
    license: 'OFL-1.1 (Cormorant Garamond via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/cormorant-garamond/files/cormorant-garamond-latin-600-normal.woff2',
  },
  lora400: {
    file: 'b-lora-400.woff2',
    license: 'OFL-1.1 (Lora via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/lora/files/lora-latin-400-normal.woff2',
  },
  lora400Italic: {
    file: 'b-lora-400-italic.woff2',
    license: 'OFL-1.1 (Lora via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/lora/files/lora-latin-400-italic.woff2',
  },
  lora600: {
    file: 'b-lora-600.woff2',
    license: 'OFL-1.1 (Lora via Fontsource)',
    sourceUrl: 'https://cdn.jsdelivr.net/npm/@fontsource/lora/files/lora-latin-600-normal.woff2',
  },
};

export const PRESETS_B = [
  {
    id: 'celestial-observatory',
    name: 'Celestial Observatory',
    tagline: 'Starlight indigo, astrolabe gold, and a real Hubble Carina Nebula backdrop.',
    swatches: ['#f4f5fb', '#141a33', '#334ea8'],
    assets: [
      'b-carina-nebula.webp',
      'b-marcellus.woff2',
      'b-ibm-plex-sans-400.woff2',
      'b-ibm-plex-sans-600.woff2',
      'b-ibm-plex-mono.woff2',
    ],
    sources: [
      SOURCES.carinaNebula,
      SOURCES.marcellus,
      SOURCES.ibmPlexSans400,
      SOURCES.ibmPlexSans600,
      SOURCES.ibmPlexMono400,
    ],
    css: `
@font-face {
  font-family: "CelestialMarcellus";
  src: url("./theme-assets/b-marcellus.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "CelestialSans";
  src: url("./theme-assets/b-ibm-plex-sans-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "CelestialSans";
  src: url("./theme-assets/b-ibm-plex-sans-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "CelestialMono";
  src: url("./theme-assets/b-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  --light: #f4f5fb;
  --lightgray: #d7dcf0;
  --gray: #596386;
  --darkgray: #242c49;
  --dark: #141a33;
  --secondary: #334ea8;
  --tertiary: #966814;
  --highlight: rgba(51, 78, 168, 0.11);
  --textHighlight: rgba(214, 168, 66, 0.34);
  --titleFont: "CelestialMarcellus", Georgia, "Times New Roman", serif;
  --headerFont: "CelestialMarcellus", Georgia, "Times New Roman", serif;
  --bodyFont: "CelestialSans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --codeFont: "CelestialMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --co-pane-bg: rgba(248, 249, 254, 0.89);
  --co-sidebar-bg: rgba(244, 246, 253, 0.84);
  --co-card-bg: rgba(252, 253, 255, 0.94);
  --co-border: rgba(51, 78, 168, 0.20);
  --co-gold: #a5731a;
  --co-glow: rgba(165, 115, 26, 0.22);
  --co-shadow: 0 12px 36px rgba(20, 28, 64, 0.10);
  --co-card-shadow: 0 4px 16px rgba(24, 34, 78, 0.08);
}

:root[saved-theme="dark"] {
  --light: #0b1020;
  --lightgray: #243052;
  --gray: #9aa7cd;
  --darkgray: #dce4f7;
  --dark: #f4f7ff;
  --secondary: #8fb0ff;
  --tertiary: #ecc46c;
  --highlight: rgba(143, 176, 255, 0.16);
  --textHighlight: rgba(236, 196, 108, 0.26);

  --co-pane-bg: rgba(11, 16, 32, 0.83);
  --co-sidebar-bg: rgba(10, 15, 31, 0.78);
  --co-card-bg: rgba(16, 24, 46, 0.88);
  --co-border: rgba(143, 176, 255, 0.22);
  --co-gold: #ecc46c;
  --co-glow: rgba(236, 196, 108, 0.28);
  --co-shadow: 0 18px 48px rgba(2, 5, 14, 0.58);
  --co-card-shadow: 0 6px 22px rgba(3, 6, 18, 0.45);
}

@keyframes co-page-rise {
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
}

@keyframes co-starlight-shimmer {
  0%, 100% { opacity: 0.58; }
  50% { opacity: 1; }
}

html {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  background-color: var(--light);
  background-image:
    radial-gradient(ellipse 80% 55% at 18% 8%, rgba(51, 78, 168, 0.12), transparent 62%),
    radial-gradient(ellipse 65% 45% at 85% 92%, rgba(165, 115, 26, 0.12), transparent 60%),
    linear-gradient(165deg, rgba(244, 245, 251, 0.86) 0%, rgba(239, 242, 252, 0.78) 48%, rgba(246, 244, 251, 0.88) 100%),
    url("./theme-assets/b-carina-nebula.webp");
  background-size: cover, cover, cover, cover;
  background-position: center, center, center, center;
  background-attachment: fixed;
  background-repeat: no-repeat;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
}

:root[saved-theme="dark"] body {
  background-image:
    radial-gradient(ellipse 75% 50% at 20% 6%, rgba(70, 108, 214, 0.24), transparent 60%),
    radial-gradient(ellipse 60% 45% at 82% 90%, rgba(236, 196, 108, 0.14), transparent 58%),
    linear-gradient(180deg, rgba(8, 12, 24, 0.58) 0%, rgba(10, 15, 30, 0.72) 52%, rgba(7, 10, 21, 0.84) 100%),
    url("./theme-assets/b-carina-nebula.webp");
}

.page > #quartz-body {
  column-gap: 1.1rem;
}

.page > #quartz-body > .center {
  box-sizing: border-box;
  margin-top: 1rem;
  margin-bottom: 2rem;
  padding: 1.65rem 2.25rem 2.5rem;
  background: var(--co-pane-bg);
  backdrop-filter: blur(16px) saturate(125%);
  -webkit-backdrop-filter: blur(16px) saturate(125%);
  border: 1px solid var(--co-border);
  border-radius: 16px;
  box-shadow: var(--co-shadow);
  position: relative;
  animation: co-page-rise 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body > .center::before {
  content: "";
  position: absolute;
  top: 0;
  left: 1.75rem;
  right: 1.75rem;
  height: 2px;
  border-radius: 0 0 4px 4px;
  background: linear-gradient(90deg, transparent 0%, var(--secondary) 28%, var(--co-gold) 50%, var(--secondary) 72%, transparent 100%);
  animation: co-starlight-shimmer 7s ease-in-out infinite;
  pointer-events: none;
}

.page > #quartz-body .page-header {
  margin-top: 0.25rem;
}

/* Keep .sidebar.left free of backdrop-filter so .search-container stays viewport-fixed */
@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: transparent;
    padding: 1.6rem 1.35rem 1.75rem 1.35rem;
  }

  .page > #quartz-body .sidebar.left::before {
    content: "";
    position: absolute;
    inset: 1rem 0.35rem 1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 14px;
    background: var(--co-sidebar-bg);
    border: 1px solid var(--co-border);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: var(--co-card-shadow);
  }
}

@media all and (min-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: transparent;
    padding: 1.6rem 1.35rem 1.75rem 1.35rem;
  }

  .page > #quartz-body .sidebar.right::before {
    content: "";
    position: absolute;
    inset: 1rem 0.35rem 1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 14px;
    background: var(--co-sidebar-bg);
    border: 1px solid var(--co-border);
    backdrop-filter: blur(14px);
    -webkit-backdrop-filter: blur(14px);
    box-shadow: var(--co-card-shadow);
  }
}

@media all and (max-width: 800px) {
  body {
    background-attachment: scroll;
  }
  .page > #quartz-body > .center {
    margin-top: 0.6rem;
    padding: 1.15rem 1.1rem 1.85rem;
    border-radius: 12px;
  }
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background: var(--co-pane-bg);
    border-bottom: 1px solid var(--co-border);
    padding: 0.8rem 0.75rem;
  }
}

.page-title {
  letter-spacing: 0.04em;
  line-height: 1.2;
}

.page-title a {
  color: var(--dark);
  transition: color 0.22s ease, text-shadow 0.25s ease;
}

.page-title a:hover {
  color: var(--secondary);
  text-shadow: 0 0 14px var(--co-glow);
}

.article-title {
  font-size: clamp(1.9rem, 3vw, 2.45rem);
  letter-spacing: 0.02em;
  line-height: 1.18;
  color: var(--dark);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--headerFont);
  letter-spacing: 0.015em;
  color: var(--dark);
}

article h2 {
  padding-bottom: 0.38rem;
  border-bottom: 1px solid var(--co-border);
  position: relative;
}

article h2::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 3.2rem;
  height: 2px;
  background: linear-gradient(90deg, var(--co-gold), transparent);
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip) {
  color: var(--secondary);
  background-image: linear-gradient(90deg, var(--co-gold), var(--secondary));
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.22s ease, background-size 0.28s cubic-bezier(0.22, 1, 0.36, 1), text-shadow 0.25s ease;
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip):hover {
  color: var(--tertiary);
  background-size: 100% 1.5px;
  text-shadow: 0 0 12px var(--co-glow);
}

article a.internal {
  background-color: var(--highlight);
  padding: 0.05rem 0.28rem;
  border-radius: 5px;
}

blockquote,
.transclude {
  border-left: 3px solid var(--co-gold);
  background: color-mix(in srgb, var(--highlight) 70%, transparent);
  border-radius: 0 10px 10px 0;
  padding: 0.7rem 1.15rem;
}

hr {
  border: 0;
  height: 1px;
  margin: 2rem 0;
  background: linear-gradient(90deg, transparent, var(--co-border) 22%, var(--co-gold) 50%, var(--co-border) 78%, transparent);
}

pre {
  background: color-mix(in srgb, var(--light) 70%, var(--lightgray));
  border: 1px solid var(--co-border);
  border-radius: 10px;
}

code {
  font-family: var(--codeFont);
  border-radius: 4px;
}

.callout {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  border-radius: 10px;
  box-shadow: var(--co-card-shadow);
}

.breadcrumb-container {
  font-size: 0.84rem;
  color: var(--gray);
}

a.internal.tag-link,
span.tag-link {
  border: 1px solid var(--co-border);
  background: var(--highlight);
  color: var(--secondary);
  border-radius: 999px;
  padding: 0.16rem 0.62rem;
  font-size: 0.82rem;
  transition: border-color 0.2s ease, box-shadow 0.22s ease, transform 0.22s ease;
}

a.internal.tag-link:hover {
  border-color: var(--co-gold);
  box-shadow: 0 0 12px var(--co-glow);
  transform: translateY(-1px);
}

.search > .search-button {
  background: var(--co-card-bg);
  border: 1px solid var(--co-border);
  border-radius: 9px;
  transition: border-color 0.2s ease, box-shadow 0.25s ease;
}

.search > .search-button:hover {
  border-color: var(--co-gold);
  box-shadow: 0 0 14px var(--co-glow);
}

.search > .search-container > .search-space > .search-prompt > input {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  box-shadow: var(--co-shadow);
}

.darkmode {
  border-radius: 8px;
  transition: transform 0.22s ease;
}

.darkmode:hover {
  transform: scale(1.08);
}

.darkmode svg {
  fill: var(--darkgray);
}

.explorer button.desktop-explorer h2,
.toc button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  text-transform: uppercase;
  font-size: 0.82rem;
  letter-spacing: 0.1em;
  color: var(--co-gold);
}

.explorer-content ul li > a {
  display: inline-block;
  padding: 0.14rem 0.45rem;
  border-radius: 6px;
  border-left: 2px solid transparent;
  color: var(--darkgray);
  opacity: 0.86;
  transition: color 0.18s ease, background-color 0.18s ease, border-color 0.18s ease, transform 0.22s cubic-bezier(0.22, 1, 0.36, 1);
}

.explorer-content ul li > a:hover {
  opacity: 1;
  color: var(--dark);
  background: var(--highlight);
  border-left-color: var(--co-gold);
  transform: translateX(4px);
}

.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  border-left-color: var(--secondary);
  font-weight: 600;
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--co-border);
}

.folder-container {
  color: var(--dark);
  font-family: var(--bodyFont);
  font-size: 0.92rem;
  transition: color 0.2s ease, transform 0.2s ease;
}

.folder-container:hover {
  color: var(--co-gold);
}

ul.toc-content.overflow a {
  color: var(--gray);
  transition: color 0.18s ease, transform 0.2s ease;
  display: inline-block;
}

ul.toc-content.overflow a:hover,
ul.toc-content.overflow a.in-view {
  color: var(--secondary);
  transform: translateX(3px);
}

/* Bases table & cards */
.bases-view-tabs button {
  background: var(--co-card-bg);
  border: 1px solid var(--co-border);
  color: var(--darkgray);
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.24s ease, transform 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--co-gold);
  box-shadow: 0 0 12px var(--co-glow);
  transform: translateY(-1px);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
  box-shadow: 0 0 16px color-mix(in srgb, var(--secondary) 35%, transparent);
}

.bases-table {
  background: var(--co-card-bg);
  border: 1px solid var(--co-border);
  border-radius: 10px;
  box-shadow: var(--co-card-shadow);
}

.bases-table thead th {
  background: color-mix(in srgb, var(--secondary) 9%, var(--co-card-bg));
  color: var(--dark);
  border-bottom: 1px solid var(--co-border);
  font-family: var(--headerFont);
  letter-spacing: 0.03em;
}

.bases-table th,
.bases-table td {
  border-bottom: 1px solid var(--co-border);
  color: var(--darkgray);
}

.bases-table tbody tr {
  transition: background-color 0.18s ease;
}

.bases-table tbody tr:hover {
  background: var(--highlight);
}

.bases-table-group-header td {
  background: color-mix(in srgb, var(--secondary) 14%, var(--co-card-bg));
  border-bottom-color: var(--co-gold);
  color: var(--dark);
}

.bases-summary-row td {
  background: color-mix(in srgb, var(--co-gold) 8%, var(--co-card-bg));
}

.bases-card {
  background: var(--co-card-bg);
  border: 1px solid var(--co-border);
  border-radius: 12px;
  box-shadow: var(--co-card-shadow);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.28s ease;
}

.bases-card:hover {
  transform: translateY(-3px);
  border-color: var(--co-gold);
  box-shadow: 0 10px 28px rgba(12, 18, 44, 0.22), 0 0 18px var(--co-glow);
}

.bases-card-title {
  font-family: var(--headerFont);
  color: var(--dark);
}

/* Langscape Phonstats & Lash widgets */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--co-card-bg);
  border: 1px solid var(--co-border);
  border-radius: 12px;
  box-shadow: var(--co-card-shadow);
}

.langscape-ps-summary {
  background: color-mix(in srgb, var(--secondary) 9%, var(--co-card-bg));
  border: 1px solid var(--co-border);
  border-radius: 10px;
}

.langscape-ps-summary-value {
  font-family: var(--headerFont);
  color: var(--dark);
}

.langscape-ps-pill {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--co-gold);
  color: var(--co-gold);
}

.langscape-ps-chart-card {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  border-radius: 10px;
}

.langscape-ps-select,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-view-tab {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  color: var(--darkgray);
  transition: border-color 0.18s ease, color 0.18s ease, box-shadow 0.22s ease;
}

.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  border-color: var(--co-gold);
  color: var(--dark);
  box-shadow: 0 0 10px var(--co-glow);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--co-card-bg);
  border-color: var(--co-gold);
  box-shadow: var(--co-shadow);
}

.langscape-ps-table th {
  border-bottom: 1px solid var(--co-border);
  color: var(--dark);
  font-family: var(--headerFont);
}

.langscape-ps-table td {
  border-bottom: 1px solid color-mix(in srgb, var(--co-border) 60%, transparent);
}

.langscape-lash-block {
  background: color-mix(in srgb, var(--secondary) 7%, var(--co-card-bg));
  border-color: var(--co-border);
  transition: transform 0.22s ease, border-color 0.22s ease, box-shadow 0.24s ease;
}

.langscape-lash-block:hover {
  transform: translateY(-1px);
  box-shadow: 0 4px 14px var(--co-glow);
}

.langscape-lash-chip {
  background: var(--co-card-bg);
  border-color: var(--co-border);
  color: var(--dark);
}

a.langscape-lash-chip:hover {
  border-color: var(--co-gold);
  color: var(--co-gold);
}

.langscape-view-header {
  border-bottom: 1px solid var(--co-border);
  background: color-mix(in srgb, var(--secondary) 7%, var(--co-card-bg));
}

@media (prefers-reduced-motion: reduce) {
  .page > #quartz-body > .center,
  .page > #quartz-body > .center::before {
    animation: none !important;
  }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .bases-card:hover,
  .explorer-content ul li > a:hover,
  .langscape-lash-block:hover,
  a.internal.tag-link:hover,
  .bases-view-tabs button:hover,
  ul.toc-content.overflow a:hover,
  .darkmode:hover {
    transform: none !important;
  }
}
`.trim(),
  },

  {
    id: 'kyoto-ink',
    name: 'Kyoto Ink',
    tagline: 'Warm washi rice-paper, deep sumi charcoal, vermilion hanko-seal accents, and brush-stroke links.',
    swatches: ['#f7f4ec', '#161411', '#c23b22'],
    assets: [
      'b-shippori-mincho-400.woff2',
      'b-shippori-mincho-600.woff2',
      'b-ibm-plex-mono.woff2',
    ],
    sources: [
      SOURCES.shipporiMincho400,
      SOURCES.shipporiMincho600,
      SOURCES.ibmPlexMono400,
    ],
    css: `
@font-face {
  font-family: "KyotoMincho";
  src: url("./theme-assets/b-shippori-mincho-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "KyotoMincho";
  src: url("./theme-assets/b-shippori-mincho-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "KyotoMono";
  src: url("./theme-assets/b-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  --light: #f7f4ec;
  --lightgray: #dfd8c8;
  --gray: #686155;
  --darkgray: #2b2722;
  --dark: #161411;
  --secondary: #c23b22;
  --tertiary: #8f2614;
  --highlight: rgba(194, 59, 34, 0.09);
  --textHighlight: rgba(214, 166, 74, 0.28);
  --titleFont: "KyotoMincho", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", Georgia, serif;
  --headerFont: "KyotoMincho", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", Georgia, serif;
  --bodyFont: "KyotoMincho", "Hiragino Mincho ProN", "Yu Mincho", "Noto Serif CJK JP", Georgia, serif;
  --codeFont: "KyotoMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --ki-surface: #fbf9f2;
  --ki-surface-alt: #f1ece0;
  --ki-hairline: rgba(43, 39, 34, 0.14);
  --ki-fiber-a: rgba(138, 121, 93, 0.045);
  --ki-fiber-b: rgba(88, 76, 58, 0.03);
  --ki-shadow: 0 2px 14px rgba(22, 20, 17, 0.05);
}

:root[saved-theme="dark"] {
  --light: #161513;
  --lightgray: #34302b;
  --gray: #a59d90;
  --darkgray: #e2dcd0;
  --dark: #f6f2e8;
  --secondary: #e86248;
  --tertiary: #f38c76;
  --highlight: rgba(232, 98, 72, 0.15);
  --textHighlight: rgba(224, 174, 82, 0.24);

  --ki-surface: #1d1b18;
  --ki-surface-alt: #24211d;
  --ki-hairline: rgba(246, 242, 232, 0.13);
  --ki-fiber-a: rgba(246, 242, 232, 0.028);
  --ki-fiber-b: rgba(232, 98, 72, 0.02);
  --ki-shadow: 0 6px 24px rgba(0, 0, 0, 0.34);
}

@keyframes ki-ink-settle {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

html {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  background-color: var(--light);
  /* Subtle pure-CSS kozo washi paper fibers */
  background-image:
    radial-gradient(ellipse 90% 60% at 50% 0%, var(--ki-fiber-b), transparent 68%),
    repeating-linear-gradient(0deg, transparent 0, transparent 27px, var(--ki-fiber-a) 27px, var(--ki-fiber-a) 28px),
    repeating-linear-gradient(90deg, transparent 0, transparent 41px, var(--ki-fiber-b) 41px, var(--ki-fiber-b) 42px);
  line-height: 1.86;
  hanging-punctuation: allow-end;
  font-feature-settings: "kern" 1, "liga" 1, "palt" 1;
  text-underline-offset: 0.24em;
  -webkit-font-smoothing: antialiased;
}

.page > #quartz-body > .center {
  box-sizing: border-box;
  padding-inline: 1.75rem;
  padding-bottom: 2.5rem;
  animation: ki-ink-settle 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    border-inline-end: 1px solid var(--ki-hairline);
    padding-inline: 1.5rem;
  }
}

@media all and (min-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    border-inline-start: 1px solid var(--ki-hairline);
    padding-inline: 1.5rem;
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body > .center {
    padding-inline: 0.75rem;
  }
}

/* Vermilion hanko-seal stamp emblem beside the site title */
.page-title {
  font-weight: 600;
  letter-spacing: 0.06em;
  line-height: 1.3;
}

.page-title a {
  display: inline-flex;
  align-items: center;
  gap: 0.55rem;
  color: var(--dark);
  transition: color 0.22s ease;
}

.page-title a::before {
  content: "";
  display: inline-block;
  width: 0.72rem;
  height: 0.72rem;
  flex-shrink: 0;
  border-radius: 2px;
  background: var(--secondary);
  box-shadow: inset 0 0 0 2px var(--light), 0 0 0 1.5px var(--secondary);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

.page-title a:hover {
  color: var(--secondary);
}

.page-title a:hover::before {
  transform: rotate(-6deg) scale(1.06);
}

.article-title {
  font-size: clamp(1.85rem, 2.8vw, 2.35rem);
  font-weight: 600;
  letter-spacing: 0.04em;
  line-height: 1.32;
  color: var(--dark);
  padding-block-end: 0.65rem;
  border-block-end: 1px solid var(--ki-hairline);
  position: relative;
}

.article-title::after {
  content: "";
  position: absolute;
  inset-inline-start: 0;
  inset-block-end: -1px;
  width: 2.2rem;
  height: 2px;
  background: var(--secondary);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--headerFont);
  font-weight: 600;
  letter-spacing: 0.03em;
  color: var(--dark);
}

article h2 {
  margin-block-start: 2.25rem;
  padding-inline-start: 0.7rem;
  border-inline-start: 2px solid var(--secondary);
}

/* Calligraphic brush-stroke link underline sweep */
article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip) {
  color: var(--secondary);
  background-image: linear-gradient(90deg, var(--secondary) 0%, var(--secondary) 78%, transparent 100%);
  background-repeat: no-repeat;
  background-position: 0 96%;
  background-size: 0% 2px;
  padding-block-end: 2px;
  transition: color 0.22s ease, background-size 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip):hover {
  color: var(--tertiary);
  background-size: 100% 2px;
}

article a.internal {
  background-color: var(--highlight);
  border-radius: 2px;
  padding-inline: 0.24rem;
}

/* Graceful vertical writing support for vertical-rl blocks/notes */
[style*="vertical-rl"],
.vertical-rl,
[data-langscape-writing="vertical"] {
  writing-mode: vertical-rl;
  text-orientation: mixed;
  line-height: 2;
  letter-spacing: 0.08em;
}

blockquote,
.transclude {
  border-left: 0;
  border-inline-start: 2px solid var(--secondary);
  padding-inline-start: 1.15rem;
  padding-block: 0.45rem;
  background: color-mix(in srgb, var(--ki-surface-alt) 60%, transparent);
  color: var(--darkgray);
}

hr {
  border: 0;
  height: 1px;
  margin-block: 2.2rem;
  background: linear-gradient(90deg, transparent, var(--ki-hairline) 20%, var(--secondary) 50%, var(--ki-hairline) 80%, transparent);
}

pre {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  border-radius: 4px;
}

code {
  font-family: var(--codeFont);
  border-radius: 2px;
}

.callout {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  border-radius: 4px;
  box-shadow: var(--ki-shadow);
}

.breadcrumb-container {
  font-size: 0.84rem;
  letter-spacing: 0.03em;
  color: var(--gray);
}

a.internal.tag-link,
span.tag-link {
  border: 1px solid color-mix(in srgb, var(--secondary) 38%, transparent);
  background: var(--highlight);
  color: var(--secondary);
  border-radius: 2px;
  padding: 0.1rem 0.5rem;
  font-size: 0.8rem;
  letter-spacing: 0.03em;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease;
}

a.internal.tag-link:hover {
  background: var(--secondary);
  color: var(--light);
  border-color: var(--secondary);
}

.search > .search-button {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  border-radius: 3px;
  transition: border-color 0.2s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
}

.search > .search-container > .search-space > .search-prompt > input {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  border-radius: 4px;
}

.explorer button.desktop-explorer h2,
.toc button.toc-header h3,
.backlinks > h3 {
  font-size: 0.86rem;
  letter-spacing: 0.12em;
  color: var(--gray);
  font-weight: 600;
}

.explorer-content ul li > a {
  display: inline-block;
  padding: 0.14rem 0.4rem;
  border-inline-start: 2px solid transparent;
  color: var(--darkgray);
  opacity: 0.84;
  transition: color 0.2s ease, border-color 0.2s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.explorer-content ul li > a:hover {
  opacity: 1;
  color: var(--secondary);
  border-inline-start-color: var(--secondary);
  transform: translateX(4px);
}

.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--secondary);
  border-inline-start-color: var(--secondary);
  font-weight: 600;
}

.explorer-content .folder-outer > ul {
  border-left: 0;
  border-inline-start: 1px solid var(--ki-hairline);
}

.folder-container {
  color: var(--dark);
  font-size: 0.94rem;
}

.folder-container:hover {
  color: var(--secondary);
}

ul.toc-content.overflow a {
  color: var(--gray);
  transition: color 0.18s ease, transform 0.2s ease;
  display: inline-block;
}

ul.toc-content.overflow a:hover,
ul.toc-content.overflow a.in-view {
  color: var(--secondary);
  transform: translateX(3px);
}

/* Bases table & cards */
.bases-view-tabs button {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  color: var(--darkgray);
  border-radius: 2px;
  font-family: var(--bodyFont);
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  border-radius: 3px;
}

.bases-table thead th {
  background: var(--ki-surface-alt);
  color: var(--dark);
  border-bottom: 1.5px solid var(--dark);
  letter-spacing: 0.04em;
}

.bases-table th,
.bases-table td {
  border-bottom: 1px solid var(--ki-hairline);
  color: var(--darkgray);
}

.bases-table tbody tr {
  transition: background-color 0.18s ease;
}

.bases-table tbody tr:hover {
  background: var(--highlight);
}

.bases-table-group-header td {
  background: var(--ki-surface-alt);
  border-bottom-color: var(--secondary);
  color: var(--dark);
}

.bases-summary-row td {
  background: var(--ki-surface-alt);
}

.bases-card {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  border-radius: 3px;
  box-shadow: var(--ki-shadow);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.26s ease;
}

.bases-card:hover {
  transform: translateY(-2px);
  border-color: var(--secondary);
  box-shadow: 0 8px 22px rgba(22, 20, 17, 0.10);
}

/* Langscape Phonstats & Lash widgets */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--ki-surface);
  border: 1px solid var(--ki-hairline);
  border-radius: 4px;
  box-shadow: var(--ki-shadow);
}

.langscape-ps-summary {
  background: var(--ki-surface-alt);
  border: 1px solid var(--ki-hairline);
  border-radius: 3px;
}

.langscape-ps-pill {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  border-radius: 2px;
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
}

.langscape-ps-chart-card {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  border-radius: 3px;
}

.langscape-ps-select,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-view-tab {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  color: var(--darkgray);
  border-radius: 2px;
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.langscape-view-tabs {
  border-radius: 2px;
  border-color: var(--ki-hairline);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--ki-surface);
  border-color: var(--secondary);
  border-radius: 3px;
}

.langscape-ps-table th {
  border-bottom: 1.5px solid var(--dark);
  color: var(--dark);
}

.langscape-ps-table td {
  border-bottom: 1px solid var(--ki-hairline);
}

.langscape-lash-block {
  background: var(--ki-surface-alt);
  border-color: var(--ki-hairline);
  border-radius: 3px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
  transform: translateX(2px);
}

.langscape-lash-chip {
  background: var(--ki-surface);
  border-color: var(--ki-hairline);
  border-radius: 2px;
}

.langscape-view-header {
  background: var(--ki-surface-alt);
  border-bottom: 1px solid var(--ki-hairline);
}

@media (prefers-reduced-motion: reduce) {
  .page > #quartz-body > .center {
    animation: none !important;
  }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .page-title a:hover::before,
  .explorer-content ul li > a:hover,
  .bases-card:hover,
  .langscape-lash-block:hover,
  ul.toc-content.overflow a:hover {
    transform: none !important;
  }
}
`.trim(),
  },

  {
    id: 'solarpunk-atelier',
    name: 'Solarpunk Atelier',
    tagline: 'Sunlit botanical greenhouse gradients, frosted translucent glass, and spring-eased motion.',
    swatches: ['#f1faf4', '#0f261e', '#177856'],
    assets: [
      'b-fraunces-600.woff2',
      'b-plus-jakarta-sans-400.woff2',
      'b-plus-jakarta-sans-600.woff2',
      'b-ibm-plex-mono.woff2',
    ],
    sources: [
      SOURCES.fraunces600,
      SOURCES.plusJakartaSans400,
      SOURCES.plusJakartaSans600,
      SOURCES.ibmPlexMono400,
    ],
    css: `
@font-face {
  font-family: "SolarFraunces";
  src: url("./theme-assets/b-fraunces-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "SolarJakarta";
  src: url("./theme-assets/b-plus-jakarta-sans-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "SolarJakarta";
  src: url("./theme-assets/b-plus-jakarta-sans-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "SolarMono";
  src: url("./theme-assets/b-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  --light: #f1faf4;
  --lightgray: #cde4d6;
  --gray: #486b5b;
  --darkgray: #1c3a2f;
  --dark: #0f261e;
  --secondary: #177856;
  --tertiary: #8f5c0c;
  --highlight: rgba(23, 120, 86, 0.11);
  --textHighlight: rgba(244, 200, 88, 0.42);
  --titleFont: "SolarFraunces", Georgia, serif;
  --headerFont: "SolarFraunces", Georgia, serif;
  --bodyFont: "SolarJakarta", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --codeFont: "SolarMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --sp-glass: rgba(252, 255, 253, 0.80);
  --sp-glass-card: rgba(254, 255, 254, 0.88);
  --sp-sidebar: rgba(248, 254, 250, 0.76);
  --sp-border: rgba(23, 120, 86, 0.18);
  --sp-specular: rgba(255, 255, 255, 0.78);
  --sp-sun: rgba(250, 212, 108, 0.34);
  --sp-leaf: rgba(74, 198, 146, 0.24);
  --sp-sky: rgba(122, 216, 208, 0.24);
  --sp-shadow: 0 14px 40px rgba(18, 68, 48, 0.10);
  --sp-card-shadow: 0 6px 20px rgba(18, 68, 48, 0.08);
  --sp-spring: cubic-bezier(0.22, 1.4, 0.36, 1);
}

:root[saved-theme="dark"] {
  --light: #0a1813;
  --lightgray: #1f3c31;
  --gray: #90baa8;
  --darkgray: #d8f0e4;
  --dark: #effaf4;
  --secondary: #52d9a3;
  --tertiary: #f0c25d;
  --highlight: rgba(82, 217, 163, 0.15);
  --textHighlight: rgba(240, 194, 93, 0.26);

  --sp-glass: rgba(12, 30, 24, 0.78);
  --sp-glass-card: rgba(16, 38, 30, 0.86);
  --sp-sidebar: rgba(11, 27, 21, 0.76);
  --sp-border: rgba(82, 217, 163, 0.22);
  --sp-specular: rgba(154, 242, 206, 0.16);
  --sp-sun: rgba(240, 194, 93, 0.15);
  --sp-leaf: rgba(48, 178, 128, 0.22);
  --sp-sky: rgba(44, 152, 148, 0.18);
  --sp-shadow: 0 18px 46px rgba(2, 10, 7, 0.54);
  --sp-card-shadow: 0 8px 24px rgba(2, 10, 7, 0.42);
}

@keyframes sp-sunlight-drift {
  0%, 100% { background-position: 0% 0%, 100% 100%, 50% 45%; }
  50% { background-position: 100% 15%, 0% 85%, 45% 55%; }
}

@keyframes sp-card-bloom {
  from { opacity: 0; transform: translateY(10px) scale(0.992); }
  to { opacity: 1; transform: translateY(0) scale(1); }
}

html {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  background-color: var(--light);
  background-image:
    radial-gradient(ellipse 68% 58% at 86% 10%, var(--sp-sun), transparent 62%),
    radial-gradient(ellipse 72% 62% at 12% 88%, var(--sp-leaf), transparent 64%),
    radial-gradient(ellipse 58% 52% at 48% 42%, var(--sp-sky), transparent 66%);
  background-size: 135% 135%, 135% 135%, 120% 120%;
  background-attachment: fixed;
  animation: sp-sunlight-drift 26s ease-in-out infinite;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
}

.page > #quartz-body {
  column-gap: 1.15rem;
}

.page > #quartz-body > .center {
  box-sizing: border-box;
  margin-top: 1rem;
  margin-bottom: 2rem;
  padding: 1.75rem 2.35rem 2.5rem;
  background: var(--sp-glass);
  backdrop-filter: blur(20px) saturate(140%);
  -webkit-backdrop-filter: blur(20px) saturate(140%);
  border: 1px solid var(--sp-border);
  box-shadow: inset 0 1px 0 var(--sp-specular), var(--sp-shadow);
  border-radius: 22px;
  animation: sp-card-bloom 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .page-header {
  margin-top: 0.25rem;
}

/* Frosted glass on ::before keeps .search-container viewport-fixed */
@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: transparent;
    padding: 1.65rem 1.35rem 1.75rem 1.35rem;
  }

  .page > #quartz-body .sidebar.left::before {
    content: "";
    position: absolute;
    inset: 1rem 0.35rem 1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 20px;
    background: var(--sp-sidebar);
    border: 1px solid var(--sp-border);
    box-shadow: inset 0 1px 0 var(--sp-specular), var(--sp-card-shadow);
    backdrop-filter: blur(18px) saturate(135%);
    -webkit-backdrop-filter: blur(18px) saturate(135%);
  }
}

@media all and (min-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: transparent;
    padding: 1.65rem 1.35rem 1.75rem 1.35rem;
  }

  .page > #quartz-body .sidebar.right::before {
    content: "";
    position: absolute;
    inset: 1rem 0.35rem 1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 20px;
    background: var(--sp-sidebar);
    border: 1px solid var(--sp-border);
    box-shadow: inset 0 1px 0 var(--sp-specular), var(--sp-card-shadow);
    backdrop-filter: blur(18px) saturate(135%);
    -webkit-backdrop-filter: blur(18px) saturate(135%);
  }
}

@media all and (max-width: 800px) {
  body {
    background-attachment: scroll;
  }
  .page > #quartz-body > .center {
    margin-top: 0.65rem;
    padding: 1.2rem 1.15rem 1.85rem;
    border-radius: 16px;
  }
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background: var(--sp-glass);
    border-bottom: 1px solid var(--sp-border);
    padding: 0.8rem 0.75rem;
  }
}

.page-title {
  letter-spacing: -0.015em;
  line-height: 1.18;
}

.page-title a {
  color: var(--dark);
  transition: color 0.22s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-size: clamp(1.95rem, 3vw, 2.5rem);
  letter-spacing: -0.02em;
  line-height: 1.16;
  color: var(--dark);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--headerFont);
  letter-spacing: -0.015em;
  color: var(--dark);
}

article h2 {
  padding-bottom: 0.35rem;
  border-bottom: 1px solid var(--sp-border);
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip) {
  color: var(--secondary);
  background-image: linear-gradient(90deg, var(--secondary), var(--tertiary));
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 0% 2px;
  padding-bottom: 1px;
  transition: color 0.22s ease, background-size 0.3s var(--sp-spring);
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip):hover {
  color: var(--tertiary);
  background-size: 100% 2px;
}

article a.internal {
  background-color: var(--highlight);
  padding: 0.06rem 0.34rem;
  border-radius: 999px;
}

blockquote,
.transclude {
  border-left: 3px solid var(--secondary);
  background: color-mix(in srgb, var(--highlight) 80%, var(--sp-glass-card));
  border-radius: 0 14px 14px 0;
  padding: 0.75rem 1.2rem;
}

hr {
  border: 0;
  height: 1px;
  margin: 2rem 0;
  background: linear-gradient(90deg, transparent, var(--sp-border) 25%, var(--secondary) 50%, var(--sp-border) 75%, transparent);
}

pre {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  border-radius: 14px;
}

code {
  font-family: var(--codeFont);
  border-radius: 6px;
}

.callout {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  border-radius: 14px;
  box-shadow: var(--sp-card-shadow);
}

a.internal.tag-link,
span.tag-link {
  border: 1px solid var(--sp-border);
  background: var(--sp-glass-card);
  color: var(--secondary);
  border-radius: 999px;
  padding: 0.18rem 0.68rem;
  font-size: 0.82rem;
  transition: transform 0.32s var(--sp-spring), border-color 0.2s ease, background-color 0.2s ease;
}

a.internal.tag-link:hover {
  transform: translateY(-2px);
  border-color: var(--secondary);
  background: var(--highlight);
}

.search > .search-button {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  border-radius: 999px;
  padding-inline-start: 0.25rem;
  transition: border-color 0.2s ease, box-shadow 0.24s ease, transform 0.28s var(--sp-spring);
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 4px 14px var(--highlight);
  transform: translateY(-1px);
}

.search > .search-container > .search-space > .search-prompt > input {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  border-radius: 14px;
}

.explorer button.desktop-explorer h2,
.toc button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  font-size: 0.96rem;
  color: var(--secondary);
}

.explorer-content ul li > a {
  display: block;
  padding: 0.22rem 0.6rem;
  border-radius: 10px;
  color: var(--darkgray);
  opacity: 0.86;
  transition: transform 0.34s var(--sp-spring), background-color 0.2s ease, color 0.2s ease, box-shadow 0.22s ease;
}

.explorer-content ul li > a:hover {
  opacity: 1;
  color: var(--dark);
  background: var(--sp-glass-card);
  box-shadow: 0 3px 10px rgba(18, 68, 48, 0.08);
  transform: translateX(5px);
}

.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  font-weight: 600;
}

.explorer-content .folder-outer > ul {
  border-left: 1.5px solid var(--sp-border);
}

.folder-container {
  color: var(--dark);
  font-family: var(--bodyFont);
  font-size: 0.92rem;
  transition: color 0.2s ease, transform 0.3s var(--sp-spring);
}

.folder-container:hover {
  color: var(--secondary);
  transform: translateX(3px);
}

ul.toc-content.overflow a {
  display: inline-block;
  color: var(--gray);
  transition: color 0.2s ease, transform 0.3s var(--sp-spring);
}

ul.toc-content.overflow a:hover,
ul.toc-content.overflow a.in-view {
  color: var(--secondary);
  transform: translateX(4px);
}

/* Bases table & cards */
.bases-view-tabs button {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  color: var(--darkgray);
  border-radius: 999px;
  transition: transform 0.32s var(--sp-spring), border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.24s ease;
}

.bases-view-tabs button:hover {
  transform: translateY(-2px);
  border-color: var(--secondary);
  box-shadow: 0 5px 14px var(--highlight);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  border-radius: 14px;
  box-shadow: var(--sp-card-shadow);
}

.bases-table thead th {
  background: color-mix(in srgb, var(--secondary) 10%, var(--sp-glass-card));
  color: var(--dark);
  border-bottom: 1px solid var(--sp-border);
  font-family: var(--headerFont);
}

.bases-table th,
.bases-table td {
  border-bottom: 1px solid var(--sp-border);
  color: var(--darkgray);
}

.bases-table tbody tr {
  transition: background-color 0.2s ease;
}

.bases-table tbody tr:hover {
  background: var(--highlight);
}

.bases-table-group-header td {
  background: color-mix(in srgb, var(--secondary) 14%, var(--sp-glass-card));
  border-bottom-color: var(--secondary);
  color: var(--dark);
}

.bases-summary-row td {
  background: color-mix(in srgb, var(--tertiary) 8%, var(--sp-glass-card));
}

.bases-card {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  border-radius: 16px;
  box-shadow: inset 0 1px 0 var(--sp-specular), var(--sp-card-shadow);
  transition: transform 0.36s var(--sp-spring), border-color 0.22s ease, box-shadow 0.3s ease;
}

.bases-card:hover {
  transform: translateY(-5px);
  border-color: var(--secondary);
  box-shadow: inset 0 1px 0 var(--sp-specular), 0 14px 30px rgba(18, 80, 56, 0.16);
}

.bases-card-title {
  font-family: var(--headerFont);
  color: var(--dark);
}

/* Langscape Phonstats & Lash widgets */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--sp-glass-card);
  border: 1px solid var(--sp-border);
  border-radius: 16px;
  box-shadow: inset 0 1px 0 var(--sp-specular), var(--sp-card-shadow);
}

.langscape-ps-summary {
  background: color-mix(in srgb, var(--secondary) 9%, var(--sp-glass-card));
  border: 1px solid var(--sp-border);
  border-radius: 12px;
}

.langscape-ps-summary-value {
  font-family: var(--headerFont);
  color: var(--dark);
}

.langscape-ps-pill {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  border-radius: 999px;
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
}

.langscape-ps-chart-card {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  border-radius: 14px;
}

.langscape-ps-select,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-view-tab {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  color: var(--darkgray);
  transition: transform 0.28s var(--sp-spring), border-color 0.2s ease, background-color 0.2s ease;
}

.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  transform: translateY(-1px);
  border-color: var(--secondary);
  color: var(--dark);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--sp-glass-card);
  border-color: var(--secondary);
  border-radius: 12px;
  box-shadow: var(--sp-shadow);
}

.langscape-ps-table th {
  border-bottom: 1px solid var(--sp-border);
  color: var(--dark);
}

.langscape-ps-table td {
  border-bottom: 1px solid color-mix(in srgb, var(--sp-border) 60%, transparent);
}

.langscape-lash-block {
  background: color-mix(in srgb, var(--secondary) 7%, var(--sp-glass-card));
  border-color: var(--sp-border);
  border-radius: 12px;
  transition: transform 0.34s var(--sp-spring), border-color 0.22s ease, box-shadow 0.26s ease;
}

.langscape-lash-block:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(18, 76, 54, 0.12);
}

.langscape-lash-chip {
  background: var(--sp-glass-card);
  border-color: var(--sp-border);
  border-radius: 8px;
}

.langscape-view-header {
  background: color-mix(in srgb, var(--secondary) 8%, var(--sp-glass-card));
  border-bottom: 1px solid var(--sp-border);
}

@media (prefers-reduced-motion: reduce) {
  body,
  .page > #quartz-body > .center {
    animation: none !important;
  }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .bases-card:hover,
  .explorer-content ul li > a:hover,
  .folder-container:hover,
  .bases-view-tabs button:hover,
  a.internal.tag-link:hover,
  .search > .search-button:hover,
  .langscape-copy-btn:hover,
  .langscape-ps-toggle-btn:hover,
  .langscape-lash-block:hover,
  ul.toc-content.overflow a:hover {
    transform: none !important;
  }
}
`.trim(),
  },

  {
    id: 'linguist-terminal',
    name: 'Linguist’s Terminal',
    tagline: 'Precision phonology workbench with IBM Plex Mono, dot-grid backdrop, and phosphor focus glow.',
    swatches: ['#f4f7f9', '#0d1820', '#0b6e78'],
    assets: [
      'b-ibm-plex-mono.woff2',
      'b-ibm-plex-mono-600.woff2',
      'b-ibm-plex-sans-400.woff2',
      'b-ibm-plex-sans-600.woff2',
    ],
    sources: [
      SOURCES.ibmPlexMono400,
      SOURCES.ibmPlexMono600,
      SOURCES.ibmPlexSans400,
      SOURCES.ibmPlexSans600,
    ],
    css: `
@font-face {
  font-family: "TermMono";
  src: url("./theme-assets/b-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "TermMono";
  src: url("./theme-assets/b-ibm-plex-mono-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "TermSans";
  src: url("./theme-assets/b-ibm-plex-sans-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "TermSans";
  src: url("./theme-assets/b-ibm-plex-sans-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}

:root {
  --light: #f4f7f9;
  --lightgray: #cad6df;
  --gray: #4b616e;
  --darkgray: #1c2c36;
  --dark: #0d1820;
  --secondary: #0b6e78;
  --tertiary: #a65206;
  --highlight: rgba(11, 110, 120, 0.11);
  --textHighlight: rgba(235, 168, 42, 0.34);
  --titleFont: "TermMono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --headerFont: "TermMono", ui-monospace, SFMono-Regular, Menlo, monospace;
  --bodyFont: "TermSans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --codeFont: "TermMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --lt-surface: rgba(252, 254, 255, 0.94);
  --lt-surface-alt: #eaf0f4;
  --lt-border: #c5d3dd;
  --lt-dot: rgba(14, 44, 58, 0.14);
  --lt-focus-ring: rgba(11, 110, 120, 0.32);
  --lt-amber: #a65206;
  --lt-shadow: 0 2px 12px rgba(13, 24, 32, 0.06);
}

:root[saved-theme="dark"] {
  --light: #0b0f14;
  --lightgray: #202d38;
  --gray: #8aa0b2;
  --darkgray: #d5e4ee;
  --dark: #f0f8fd;
  --secondary: #38e2f5;
  --tertiary: #ffb347;
  --highlight: rgba(56, 226, 245, 0.14);
  --textHighlight: rgba(255, 179, 71, 0.25);

  --lt-surface: rgba(14, 20, 27, 0.93);
  --lt-surface-alt: #121b24;
  --lt-border: #233443;
  --lt-dot: rgba(56, 226, 245, 0.14);
  --lt-focus-ring: rgba(56, 226, 245, 0.38);
  --lt-amber: #ffb347;
  --lt-shadow: 0 8px 28px rgba(0, 0, 0, 0.45);
}

@keyframes lt-focus-pulse {
  0%, 100% { box-shadow: 0 0 0 2px var(--secondary), 0 0 10px var(--lt-focus-ring); }
  50% { box-shadow: 0 0 0 3px var(--secondary), 0 0 18px var(--lt-focus-ring); }
}

@keyframes lt-caret-blink {
  0%, 49% { opacity: 1; }
  50%, 100% { opacity: 0.15; }
}

@keyframes lt-panel-enter {
  from { opacity: 0; transform: translateY(6px); }
  to { opacity: 1; transform: translateY(0); }
}

html {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  background-color: var(--light);
  background-image:
    radial-gradient(ellipse 75% 42% at 50% 0%, color-mix(in srgb, var(--secondary) 9%, transparent), transparent 65%),
    radial-gradient(circle, var(--lt-dot) 1px, transparent 1px);
  background-size: 100% 100%, 22px 22px;
  background-attachment: fixed;
  line-height: 1.68;
  -webkit-font-smoothing: antialiased;
}

.page > #quartz-body {
  column-gap: 1rem;
}

.page > #quartz-body > .center {
  box-sizing: border-box;
  margin-top: 0.9rem;
  margin-bottom: 1.8rem;
  padding: 1.45rem 2rem 2.25rem;
  background: var(--lt-surface);
  border: 1px solid var(--lt-border);
  border-top: 2px solid var(--secondary);
  border-radius: 6px;
  box-shadow: var(--lt-shadow);
  animation: lt-panel-enter 0.35s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .page-header {
  margin-top: 0.2rem;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: transparent;
    padding: 1.45rem 1.25rem 1.6rem 1.25rem;
  }

  .page > #quartz-body .sidebar.left::before {
    content: "";
    position: absolute;
    inset: 0.9rem 0.3rem 0.9rem 0.3rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 6px;
    background: var(--lt-surface);
    border: 1px solid var(--lt-border);
    box-shadow: var(--lt-shadow);
  }
}

@media all and (min-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: transparent;
    padding: 1.45rem 1.25rem 1.6rem 1.25rem;
  }

  .page > #quartz-body .sidebar.right::before {
    content: "";
    position: absolute;
    inset: 0.9rem 0.3rem 0.9rem 0.3rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 6px;
    background: var(--lt-surface);
    border: 1px solid var(--lt-border);
    box-shadow: var(--lt-shadow);
  }
}

@media all and (max-width: 800px) {
  body {
    background-attachment: scroll;
  }
  .page > #quartz-body > .center {
    margin-top: 0.5rem;
    padding: 1.05rem 1rem 1.6rem;
  }
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background: var(--lt-surface);
    border-bottom: 1px solid var(--lt-border);
    padding: 0.75rem;
  }
}

/* Precision focus-ring glow animation */
a:focus-visible,
button:focus-visible,
input:focus-visible,
select:focus-visible {
  outline: none;
  border-radius: 4px;
  animation: lt-focus-pulse 1.8s ease-in-out infinite;
}

.page-title {
  font-family: var(--headerFont);
  font-size: 1.32rem;
  font-weight: 600;
  letter-spacing: -0.02em;
}

.page-title a {
  color: var(--dark);
  display: inline-flex;
  align-items: center;
  gap: 0.32rem;
}

.page-title a::after {
  content: "";
  display: inline-block;
  width: 0.48rem;
  height: 1.02rem;
  background: var(--secondary);
  animation: lt-caret-blink 1.5s step-end infinite;
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.55rem, 2.6vw, 2.05rem);
  font-weight: 600;
  letter-spacing: -0.02em;
  color: var(--dark);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--headerFont);
  font-weight: 600;
  letter-spacing: -0.015em;
  color: var(--dark);
}

article h2 {
  font-size: 1.25rem;
  padding-bottom: 0.3rem;
  border-bottom: 1px dashed var(--lt-border);
}

article h2::before {
  content: "// ";
  color: var(--secondary);
  opacity: 0.8;
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip) {
  color: var(--secondary);
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--secondary) 40%, transparent);
  text-underline-offset: 0.2em;
  transition: color 0.16s ease, text-decoration-color 0.18s ease, text-shadow 0.2s ease;
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip):hover {
  color: var(--tertiary);
  text-decoration-color: var(--tertiary);
  text-shadow: 0 0 10px var(--lt-focus-ring);
}

article a.internal {
  background-color: var(--highlight);
  padding: 0.04rem 0.28rem;
  border-radius: 3px;
  border: 1px solid color-mix(in srgb, var(--secondary) 24%, transparent);
}

blockquote,
.transclude {
  border-left: 3px solid var(--lt-amber);
  background: var(--lt-surface-alt);
  border-radius: 0 4px 4px 0;
  padding: 0.65rem 1rem;
}

hr {
  border: 0;
  border-top: 1px dashed var(--lt-border);
  margin: 1.75rem 0;
}

pre {
  background: var(--lt-surface-alt);
  border: 1px solid var(--lt-border);
  border-radius: 4px;
}

code {
  font-family: var(--codeFont);
  font-size: 0.9em;
  border-radius: 3px;
}

.callout {
  background: var(--lt-surface-alt);
  border-color: var(--lt-border);
  border-radius: 4px;
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.78rem;
  color: var(--gray);
}

a.internal.tag-link,
span.tag-link {
  font-family: var(--codeFont);
  font-size: 0.76rem;
  border: 1px solid color-mix(in srgb, var(--secondary) 38%, transparent);
  background: var(--highlight);
  color: var(--secondary);
  border-radius: 3px;
  padding: 0.1rem 0.45rem;
  transition: border-color 0.16s ease, box-shadow 0.2s ease;
}

a.internal.tag-link:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 10px var(--lt-focus-ring);
}

.search > .search-button {
  font-family: var(--codeFont);
  font-size: 0.82rem;
  background: var(--lt-surface-alt);
  border: 1px solid var(--lt-border);
  border-radius: 4px;
  transition: border-color 0.18s ease, box-shadow 0.22s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 12px var(--lt-focus-ring);
}

.search > .search-container > .search-space > .search-prompt > input {
  font-family: var(--codeFont);
  background: var(--lt-surface);
  border: 1px solid var(--secondary);
  border-radius: 4px;
  box-shadow: 0 0 24px var(--lt-focus-ring);
}

.explorer button.desktop-explorer h2,
.toc button.toc-header h3,
.backlinks > h3 {
  font-family: var(--codeFont);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--secondary);
}

.explorer-content ul li > a {
  font-family: var(--codeFont);
  font-size: 0.82rem;
  display: block;
  padding: 0.16rem 0.45rem;
  border-left: 2px solid transparent;
  border-radius: 3px;
  color: var(--darkgray);
  opacity: 0.84;
  transition: color 0.16s ease, background-color 0.16s ease, border-color 0.16s ease, transform 0.18s ease;
}

.explorer-content ul li > a:hover {
  opacity: 1;
  color: var(--dark);
  background: var(--highlight);
  border-left-color: var(--secondary);
  transform: translateX(3px);
}

.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  border-left-color: var(--lt-amber);
  font-weight: 600;
}

.explorer-content ul li > a.active::before {
  content: "> ";
  color: var(--lt-amber);
}

.explorer-content .folder-outer > ul {
  border-left: 1px dashed var(--lt-border);
}

.folder-container {
  font-family: var(--codeFont);
  font-size: 0.83rem;
  color: var(--dark);
}

.folder-container:hover {
  color: var(--secondary);
}

ul.toc-content.overflow a {
  font-family: var(--codeFont);
  font-size: 0.8rem;
  color: var(--gray);
  display: inline-block;
  transition: color 0.16s ease, transform 0.16s ease;
}

ul.toc-content.overflow a:hover,
ul.toc-content.overflow a.in-view {
  color: var(--secondary);
  transform: translateX(3px);
}

/* Bases table & cards */
.bases-view-tabs button {
  font-family: var(--codeFont);
  font-size: 0.8rem;
  background: var(--lt-surface-alt);
  border: 1px solid var(--lt-border);
  color: var(--darkgray);
  border-radius: 4px;
  transition: border-color 0.18s ease, box-shadow 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 10px var(--lt-focus-ring);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
  font-weight: 600;
}

.bases-table {
  background: var(--lt-surface);
  border: 1px solid var(--lt-border);
  border-radius: 4px;
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  font-family: var(--codeFont);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--lt-surface-alt);
  color: var(--dark);
  border-bottom: 1px solid var(--secondary);
}

.bases-table th,
.bases-table td {
  border-bottom: 1px solid var(--lt-border);
  color: var(--darkgray);
}

.bases-table tbody tr {
  transition: background-color 0.14s ease;
}

.bases-table tbody tr:hover {
  background: var(--highlight);
}

.bases-table-group-header td {
  font-family: var(--codeFont);
  background: var(--lt-surface-alt);
  border-bottom-color: var(--lt-amber);
  color: var(--dark);
}

.bases-summary-row td {
  font-family: var(--codeFont);
  background: var(--lt-surface-alt);
}

.bases-card {
  background: var(--lt-surface);
  border: 1px solid var(--lt-border);
  border-radius: 4px;
  box-shadow: var(--lt-shadow);
  transition: transform 0.2s ease, border-color 0.18s ease, box-shadow 0.22s ease;
}

.bases-card:hover {
  transform: translateY(-2px);
  border-color: var(--secondary);
  box-shadow: 0 0 0 1px var(--secondary), 0 8px 22px var(--lt-focus-ring);
}

.bases-card-title {
  font-family: var(--codeFont);
  font-size: 0.92rem;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.04em;
}

/* Langscape Phonstats & Lash widgets */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--lt-surface);
  border: 1px solid var(--lt-border);
  border-radius: 5px;
  box-shadow: var(--lt-shadow);
}

.langscape-view-header {
  background: var(--lt-surface-alt);
  border-bottom: 1px solid var(--lt-border);
}

.langscape-view-badge {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--secondary);
}

.langscape-ps-summary {
  background: var(--lt-surface-alt);
  border: 1px solid var(--lt-border);
  border-radius: 4px;
}

.langscape-ps-summary-value {
  font-family: var(--codeFont);
  color: var(--secondary);
}

.langscape-ps-summary-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  font-size: 0.72rem;
}

.langscape-ps-pill {
  font-family: var(--codeFont);
  background: var(--lt-surface);
  border-color: var(--lt-border);
  border-radius: 3px;
}

.langscape-ps-pill.is-accent {
  border-color: var(--lt-amber);
  color: var(--lt-amber);
}

.langscape-ps-chart-card {
  background: var(--lt-surface);
  border-color: var(--lt-border);
  border-radius: 4px;
}

.langscape-ps-select,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-view-tab {
  font-family: var(--codeFont);
  background: var(--lt-surface);
  border-color: var(--lt-border);
  color: var(--darkgray);
  border-radius: 3px;
  transition: border-color 0.16s ease, box-shadow 0.2s ease, color 0.16s ease;
}

.langscape-view-tabs {
  border-radius: 3px;
  border-color: var(--lt-border);
}

.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  border-color: var(--secondary);
  color: var(--dark);
  box-shadow: 0 0 10px var(--lt-focus-ring);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
  font-weight: 600;
}

.langscape-ps-tooltip {
  font-family: var(--codeFont);
  background: var(--lt-surface);
  border-color: var(--secondary);
  border-radius: 4px;
  box-shadow: 0 0 18px var(--lt-focus-ring);
}

.langscape-ps-table th {
  font-family: var(--codeFont);
  font-size: 0.76rem;
  text-transform: uppercase;
  border-bottom: 1px solid var(--secondary);
  color: var(--dark);
}

.langscape-ps-table td {
  border-bottom: 1px solid var(--lt-border);
}

.langscape-ps-cell-phoneme {
  color: var(--secondary);
}

.langscape-lash-block {
  background: var(--lt-surface-alt);
  border-color: var(--lt-border);
  border-radius: 4px;
  transition: border-color 0.16s ease, box-shadow 0.2s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 12px var(--lt-focus-ring);
}

.langscape-lash-block-kind,
.langscape-lash-pipeline-title,
.langscape-lash-tag {
  font-family: var(--codeFont);
}

.langscape-lash-chip {
  background: var(--lt-surface);
  border-color: var(--lt-border);
  border-radius: 3px;
}

.langscape-lsc-rule-pill {
  border: 1px solid color-mix(in srgb, var(--secondary) 30%, transparent);
  border-radius: 3px;
}

@media (prefers-reduced-motion: reduce) {
  .page > #quartz-body > .center,
  .page-title a::after,
  a:focus-visible,
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    animation: none !important;
  }
  a:focus-visible,
  button:focus-visible,
  input:focus-visible,
  select:focus-visible {
    outline: 2px solid var(--secondary);
    outline-offset: 2px;
  }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .bases-card:hover,
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow a:hover {
    transform: none !important;
  }
}
`.trim(),
  },

  {
    id: 'terracotta-folio',
    name: 'Terracotta Folio',
    tagline: 'Sun-baked linen, burnt sienna & cobalt accents, framed by real Mediterranean limestone.',
    swatches: ['#f7f0e4', '#1f140f', '#b54724'],
    assets: [
      'b-limestone.webp',
      'b-cormorant-garamond-600.woff2',
      'b-lora-400.woff2',
      'b-lora-400-italic.woff2',
      'b-lora-600.woff2',
      'b-ibm-plex-mono.woff2',
    ],
    sources: [
      SOURCES.limestone,
      SOURCES.cormorantGaramond600,
      SOURCES.lora400,
      SOURCES.lora400Italic,
      SOURCES.lora600,
      SOURCES.ibmPlexMono400,
    ],
    css: `
@font-face {
  font-family: "FolioCormorant";
  src: url("./theme-assets/b-cormorant-garamond-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "FolioLora";
  src: url("./theme-assets/b-lora-400.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "FolioLora";
  src: url("./theme-assets/b-lora-400-italic.woff2") format("woff2");
  font-weight: 400;
  font-style: italic;
  font-display: swap;
}
@font-face {
  font-family: "FolioLora";
  src: url("./theme-assets/b-lora-600.woff2") format("woff2");
  font-weight: 600;
  font-style: normal;
  font-display: swap;
}
@font-face {
  font-family: "FolioMono";
  src: url("./theme-assets/b-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  --light: #f7f0e4;
  --lightgray: #ded0bc;
  --gray: #6e5a4c;
  --darkgray: #32231b;
  --dark: #1f140f;
  --secondary: #b54724;
  --tertiary: #1f538c;
  --highlight: rgba(181, 71, 36, 0.11);
  --textHighlight: rgba(218, 158, 66, 0.34);
  --titleFont: "FolioCormorant", Georgia, "Times New Roman", serif;
  --headerFont: "FolioCormorant", Georgia, "Times New Roman", serif;
  --bodyFont: "FolioLora", Georgia, "Times New Roman", serif;
  --codeFont: "FolioMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --tf-folio: rgba(251, 247, 239, 0.94);
  --tf-sidebar: rgba(248, 242, 232, 0.90);
  --tf-card: rgba(253, 250, 244, 0.96);
  --tf-border: rgba(138, 92, 60, 0.24);
  --tf-cobalt: #1f538c;
  --tf-shadow: 0 14px 38px rgba(54, 30, 14, 0.12);
  --tf-card-shadow: 0 4px 16px rgba(54, 30, 14, 0.08);
}

:root[saved-theme="dark"] {
  --light: #1a120f;
  --lightgray: #3d2c24;
  --gray: #b59e8e;
  --darkgray: #eadfd2;
  --dark: #fbf3e8;
  --secondary: #e57a52;
  --tertiary: #7cb2ec;
  --highlight: rgba(229, 122, 82, 0.16);
  --textHighlight: rgba(232, 174, 88, 0.25);

  --tf-folio: rgba(28, 19, 16, 0.92);
  --tf-sidebar: rgba(25, 17, 14, 0.88);
  --tf-card: rgba(36, 25, 21, 0.94);
  --tf-border: rgba(229, 122, 82, 0.24);
  --tf-cobalt: #7cb2ec;
  --tf-shadow: 0 18px 46px rgba(0, 0, 0, 0.50);
  --tf-card-shadow: 0 6px 20px rgba(0, 0, 0, 0.38);
}

@keyframes tf-folio-open {
  from { opacity: 0; transform: translateY(8px); }
  to { opacity: 1; transform: translateY(0); }
}

html {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  background-color: var(--light);
  background-image:
    radial-gradient(ellipse 80% 55% at 15% 10%, rgba(226, 152, 92, 0.18), transparent 62%),
    radial-gradient(ellipse 70% 50% at 88% 88%, rgba(31, 83, 140, 0.10), transparent 60%),
    linear-gradient(180deg, rgba(247, 240, 228, 0.74) 0%, rgba(243, 234, 219, 0.80) 100%),
    url("./theme-assets/b-limestone.webp");
  background-size: cover, cover, cover, 460px 460px;
  background-repeat: no-repeat, no-repeat, no-repeat, repeat;
  background-attachment: fixed;
  line-height: 1.78;
  -webkit-font-smoothing: antialiased;
}

:root[saved-theme="dark"] body {
  background-image:
    radial-gradient(ellipse 75% 55% at 18% 8%, rgba(229, 122, 82, 0.16), transparent 60%),
    radial-gradient(ellipse 68% 50% at 86% 90%, rgba(124, 178, 236, 0.11), transparent 58%),
    linear-gradient(180deg, rgba(26, 18, 15, 0.82) 0%, rgba(22, 15, 12, 0.89) 100%),
    url("./theme-assets/b-limestone.webp");
}

.page > #quartz-body {
  column-gap: 1.15rem;
}

.page > #quartz-body > .center {
  box-sizing: border-box;
  margin-top: 1.1rem;
  margin-bottom: 2.2rem;
  padding: 1.85rem 2.45rem 2.65rem;
  background: var(--tf-folio);
  border: 1px solid var(--tf-border);
  border-radius: 10px;
  box-shadow: var(--tf-shadow);
  position: relative;
  animation: tf-folio-open 0.5s cubic-bezier(0.22, 1, 0.36, 1) both;
}

/* Archival Mediterranean terracotta-and-cobalt folio rule */
.page > #quartz-body > .center::before {
  content: "";
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  height: 4px;
  border-radius: 10px 10px 0 0;
  background: linear-gradient(90deg, var(--secondary) 0%, var(--secondary) 68%, var(--tf-cobalt) 68%, var(--tf-cobalt) 100%);
  pointer-events: none;
}

.page > #quartz-body .page-header {
  margin-top: 0.3rem;
}

/* Keep .sidebar.left free of backdrop-filter so .search-container stays viewport-fixed */
@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: transparent;
    padding: 1.65rem 1.4rem 1.75rem 1.4rem;
  }

  .page > #quartz-body .sidebar.left::before {
    content: "";
    position: absolute;
    inset: 1.1rem 0.35rem 1.1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 10px;
    background: var(--tf-sidebar);
    border: 1px solid var(--tf-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    box-shadow: var(--tf-card-shadow);
  }
}

@media all and (min-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: transparent;
    padding: 1.65rem 1.4rem 1.75rem 1.4rem;
  }

  .page > #quartz-body .sidebar.right::before {
    content: "";
    position: absolute;
    inset: 1.1rem 0.35rem 1.1rem 0.35rem;
    z-index: -1;
    pointer-events: none;
    border-radius: 10px;
    background: var(--tf-sidebar);
    border: 1px solid var(--tf-border);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
    box-shadow: var(--tf-card-shadow);
  }
}

@media all and (max-width: 800px) {
  body {
    background-attachment: scroll;
  }
  .page > #quartz-body > .center {
    margin-top: 0.65rem;
    padding: 1.25rem 1.15rem 1.9rem;
  }
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background: var(--tf-folio);
    border-bottom: 1px solid var(--tf-border);
    padding: 0.8rem 0.75rem;
  }
}

.page-title {
  font-family: var(--titleFont);
  font-size: 2rem;
  font-weight: 600;
  letter-spacing: 0.015em;
  line-height: 1.1;
}

.page-title a {
  color: var(--dark);
  transition: color 0.22s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(2.15rem, 3.4vw, 2.85rem);
  font-weight: 600;
  line-height: 1.1;
  letter-spacing: 0.005em;
  color: var(--dark);
}

h1, h2, h3, h4, h5, h6 {
  font-family: var(--headerFont);
  font-weight: 600;
  color: var(--dark);
}

article h2 {
  font-size: 1.75rem;
  line-height: 1.2;
  padding-bottom: 0.3rem;
  border-bottom: 1px solid var(--tf-border);
}

article h3 {
  font-size: 1.4rem;
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip) {
  color: var(--secondary);
  background-image: linear-gradient(90deg, var(--secondary), var(--tertiary));
  background-repeat: no-repeat;
  background-position: 0 100%;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.22s ease, background-size 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.bases-card-link):not(.tag-link):not([role="anchor"]):not(.langscape-lash-chip):hover {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

article a.internal {
  background-color: var(--highlight);
  padding: 0.04rem 0.26rem;
  border-radius: 4px;
}

blockquote,
.transclude {
  border-left: 3px solid var(--tf-cobalt);
  background: color-mix(in srgb, var(--secondary) 6%, var(--tf-card));
  border-radius: 0 8px 8px 0;
  padding: 0.75rem 1.2rem;
  font-style: italic;
}

hr {
  border: 0;
  height: 1px;
  margin: 2.2rem 0;
  background: linear-gradient(90deg, transparent, var(--tf-border) 22%, var(--secondary) 50%, var(--tf-border) 78%, transparent);
}

pre {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  border-radius: 8px;
}

code {
  font-family: var(--codeFont);
  font-size: 0.88em;
  border-radius: 4px;
}

.callout {
  background: var(--tf-card);
  border-color: var(--tf-border);
  border-radius: 8px;
  box-shadow: var(--tf-card-shadow);
}

.breadcrumb-container {
  font-size: 0.86rem;
  color: var(--gray);
}

a.internal.tag-link,
span.tag-link {
  border: 1px solid color-mix(in srgb, var(--tf-cobalt) 35%, transparent);
  background: color-mix(in srgb, var(--tf-cobalt) 10%, var(--tf-card));
  color: var(--tf-cobalt);
  border-radius: 999px;
  padding: 0.14rem 0.6rem;
  font-size: 0.8rem;
  transition: transform 0.22s ease, border-color 0.2s ease, background-color 0.2s ease;
}

a.internal.tag-link:hover {
  transform: translateY(-1px);
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.search > .search-button {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  border-radius: 8px;
  transition: border-color 0.2s ease, box-shadow 0.22s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 3px 12px var(--highlight);
}

.search > .search-container > .search-space > .search-prompt > input {
  background: var(--tf-card);
  border-color: var(--tf-border);
  border-radius: 8px;
}

.explorer button.desktop-explorer h2,
.toc button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  font-size: 1.15rem;
  letter-spacing: 0.03em;
  color: var(--secondary);
}

.explorer-content ul li > a {
  display: inline-block;
  padding: 0.15rem 0.45rem;
  border-left: 2px solid transparent;
  border-radius: 4px;
  color: var(--darkgray);
  opacity: 0.86;
  transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease, transform 0.24s cubic-bezier(0.22, 1, 0.36, 1);
}

.explorer-content ul li > a:hover {
  opacity: 1;
  color: var(--dark);
  background: var(--highlight);
  border-left-color: var(--secondary);
  transform: translateX(4px);
}

.explorer-content ul li > a.active {
  opacity: 1;
  color: var(--tf-cobalt);
  background: color-mix(in srgb, var(--tf-cobalt) 10%, transparent);
  border-left-color: var(--tf-cobalt);
  font-weight: 600;
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--tf-border);
}

.folder-container {
  color: var(--dark);
  font-family: var(--headerFont);
  font-size: 1.1rem;
  transition: color 0.2s ease;
}

.folder-container:hover {
  color: var(--secondary);
}

ul.toc-content.overflow a {
  display: inline-block;
  color: var(--gray);
  transition: color 0.18s ease, transform 0.2s ease;
}

ul.toc-content.overflow a:hover,
ul.toc-content.overflow a.in-view {
  color: var(--secondary);
  transform: translateX(3px);
}

/* Bases table & cards */
.bases-view-tabs button {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  color: var(--darkgray);
  font-family: var(--bodyFont);
  transition: transform 0.22s ease, border-color 0.2s ease, background-color 0.2s ease;
}

.bases-view-tabs button:hover {
  transform: translateY(-1px);
  border-color: var(--secondary);
  color: var(--secondary);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  border-radius: 8px;
  box-shadow: var(--tf-card-shadow);
}

.bases-table thead th {
  background: color-mix(in srgb, var(--secondary) 9%, var(--tf-card));
  color: var(--dark);
  border-bottom: 1.5px solid var(--secondary);
  font-family: var(--headerFont);
  font-size: 1.05rem;
}

.bases-table th,
.bases-table td {
  border-bottom: 1px solid var(--tf-border);
  color: var(--darkgray);
}

.bases-table tbody tr {
  transition: background-color 0.18s ease;
}

.bases-table tbody tr:hover {
  background: var(--highlight);
}

.bases-table-group-header td {
  background: color-mix(in srgb, var(--tf-cobalt) 11%, var(--tf-card));
  border-bottom-color: var(--tf-cobalt);
  color: var(--dark);
}

.bases-summary-row td {
  background: color-mix(in srgb, var(--secondary) 7%, var(--tf-card));
}

.bases-card {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  border-radius: 10px;
  box-shadow: var(--tf-card-shadow);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), border-color 0.22s ease, box-shadow 0.28s ease;
}

.bases-card:hover {
  transform: translateY(-3px);
  border-color: var(--secondary);
  box-shadow: 0 10px 26px rgba(54, 30, 14, 0.16);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-size: 1.2rem;
  color: var(--dark);
}

/* Langscape Phonstats & Lash widgets */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--tf-card);
  border: 1px solid var(--tf-border);
  border-radius: 10px;
  box-shadow: var(--tf-card-shadow);
}

.langscape-view-header {
  background: color-mix(in srgb, var(--secondary) 7%, var(--tf-card));
  border-bottom: 1px solid var(--tf-border);
}

.langscape-ps-summary {
  background: color-mix(in srgb, var(--secondary) 7%, var(--tf-card));
  border: 1px solid var(--tf-border);
  border-radius: 8px;
}

.langscape-ps-summary-value {
  font-family: var(--headerFont);
  font-size: 1.25rem;
  color: var(--dark);
}

.langscape-ps-pill {
  background: var(--tf-card);
  border-color: var(--tf-border);
}

.langscape-ps-pill.is-accent {
  border-color: var(--tf-cobalt);
  color: var(--tf-cobalt);
}

.langscape-ps-chart-card {
  background: var(--tf-card);
  border-color: var(--tf-border);
  border-radius: 8px;
}

.langscape-ps-select,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-view-tab {
  background: var(--tf-card);
  border-color: var(--tf-border);
  color: var(--darkgray);
  transition: border-color 0.18s ease, color 0.18s ease, background-color 0.18s ease;
}

.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  border-color: var(--secondary);
  color: var(--secondary);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--tf-card);
  border-color: var(--secondary);
  border-radius: 8px;
  box-shadow: var(--tf-shadow);
}

.langscape-ps-table th {
  font-family: var(--headerFont);
  font-size: 1rem;
  border-bottom: 1.5px solid var(--secondary);
  color: var(--dark);
}

.langscape-ps-table td {
  border-bottom: 1px solid var(--tf-border);
}

.langscape-lash-block {
  background: color-mix(in srgb, var(--secondary) 6%, var(--tf-card));
  border-color: var(--tf-border);
  border-radius: 8px;
  transition: transform 0.22s ease, border-color 0.2s ease, box-shadow 0.22s ease;
}

.langscape-lash-block:hover {
  transform: translateY(-1px);
  border-color: var(--tf-cobalt);
  box-shadow: var(--tf-card-shadow);
}

.langscape-lash-chip {
  background: var(--tf-card);
  border-color: var(--tf-border);
}

a.langscape-lash-chip:hover {
  border-color: var(--tf-cobalt);
  color: var(--tf-cobalt);
}

@media (prefers-reduced-motion: reduce) {
  .page > #quartz-body > .center {
    animation: none !important;
  }
  *, *::before, *::after {
    transition-duration: 0.01ms !important;
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
  }
  .bases-card:hover,
  .explorer-content ul li > a:hover,
  .bases-view-tabs button:hover,
  a.internal.tag-link:hover,
  .langscape-lash-block:hover,
  ul.toc-content.overflow a:hover {
    transform: none !important;
  }
}
`.trim(),
  },
];
