// Literary, archival, and editorial paid-tier Quartz v5 theme presets (Batch A).
// Every referenced asset lives in ./assets/ with an `a-` prefix and is served at
// `./theme-assets/<filename>` relative to `static/theme.css` under strict CSP
// (`style-src 'self'; img-src 'self' data:; font-src 'self' data:`).

export const PRESETS_A = [
  {
    id: 'vellum-codex',
    name: 'Vellum Codex',
    tagline: 'Warm parchment, rubric crimson accents, and archival serif headings.',
    swatches: ['#f6f0e1', '#2c221a', '#9b2c2c'],
    assets: ['a-marcellus.woff2', 'a-eb-garamond.woff2', 'a-ibm-plex-mono.woff2'],
    sources: [
      {
        file: 'a-marcellus.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fonts.google.com/specimen/Marcellus',
      },
      {
        file: 'a-eb-garamond.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/eb-garamond',
      },
      {
        file: 'a-ibm-plex-mono.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://github.com/IBM/plex',
      },
    ],
    css: `/* Vellum Codex — Illuminated manuscript parchment & deep walnut dark mode */

@font-face {
  font-family: "A-Marcellus";
  src: url("./theme-assets/a-marcellus.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-EBGaramond";
  src: url("./theme-assets/a-eb-garamond.woff2") format("woff2");
  font-weight: 400 800;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-IBMPlexMono";
  src: url("./theme-assets/a-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  color-scheme: light;
  --light: #f6f0e1;
  --lightgray: #dfd2b8;
  --gray: #6b5c49;
  --darkgray: #3a2d22;
  --dark: #2c221a;
  --secondary: #9b2c2c;
  --tertiary: #704d19;
  --highlight: rgba(155, 44, 44, 0.09);
  --textHighlight: rgba(212, 166, 72, 0.34);
  --titleFont: "A-Marcellus", "Palatino Linotype", Georgia, serif;
  --headerFont: "A-Marcellus", "Palatino Linotype", Georgia, serif;
  --bodyFont: "A-EBGaramond", "Iowan Old Style", Georgia, serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --vc-surface: #fbf6ea;
  --vc-surface-alt: #efe6d1;
  --vc-sidebar-bg: rgba(242, 234, 214, 0.78);
  --vc-border-strong: #c9b794;
  --vc-shadow: 0 6px 22px rgba(44, 34, 26, 0.08);
  --vc-shadow-hover: 0 12px 28px rgba(44, 34, 26, 0.14);
  --vc-grain-line: rgba(94, 72, 46, 0.032);
  --vc-grain-chain: rgba(94, 72, 46, 0.045);
  --vc-vignette: rgba(124, 94, 54, 0.14);
  --vc-source: #29597a;
  --vc-step: #704d19;
  --vc-stage: #9b2c2c;
  --vc-dest: #2e6041;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #18130f;
  --lightgray: #32271e;
  --gray: #a89882;
  --darkgray: #e5dac6;
  --dark: #f7efe0;
  --secondary: #e4726b;
  --tertiary: #deb065;
  --highlight: rgba(228, 114, 107, 0.15);
  --textHighlight: rgba(222, 176, 101, 0.28);

  --vc-surface: #211a14;
  --vc-surface-alt: #292018;
  --vc-sidebar-bg: rgba(21, 16, 12, 0.86);
  --vc-border-strong: #4a3a2d;
  --vc-shadow: 0 8px 24px rgba(0, 0, 0, 0.42);
  --vc-shadow-hover: 0 14px 32px rgba(0, 0, 0, 0.56);
  --vc-grain-line: rgba(235, 212, 176, 0.025);
  --vc-grain-chain: rgba(235, 212, 176, 0.038);
  --vc-vignette: rgba(0, 0, 0, 0.46);
  --vc-source: #74a9cf;
  --vc-step: #deb065;
  --vc-stage: #e4726b;
  --vc-dest: #76b88e;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 1.08rem;
  line-height: 1.72;
  font-kerning: normal;
  -webkit-font-smoothing: antialiased;
  /* Archival laid-paper texture & candlelit folio vignette */
  background-image:
    radial-gradient(ellipse 85% 75% at 50% 35%, transparent 55%, var(--vc-vignette) 100%),
    repeating-linear-gradient(
      0deg,
      transparent 0,
      transparent 3px,
      var(--vc-grain-line) 3px,
      var(--vc-grain-line) 4px
    ),
    repeating-linear-gradient(
      90deg,
      transparent 0,
      transparent 34px,
      var(--vc-grain-chain) 34px,
      var(--vc-grain-chain) 35px
    ),
    radial-gradient(circle at 22% 18%, var(--vc-grain-chain) 0 1px, transparent 1.2px),
    radial-gradient(circle at 74% 66%, var(--vc-grain-line) 0 1px, transparent 1.2px);
  background-size: 100% 100%, 100% 4px, 35px 100%, 26px 26px, 37px 37px;
  background-attachment: fixed;
}

@keyframes vc-folio-reveal {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes vc-icon-turn {
  from {
    opacity: 0;
    transform: rotate(-35deg) scale(0.8);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
}

.page > #quartz-body .center {
  box-sizing: border-box;
  padding: 0 1.4rem 3rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: vc-folio-reveal 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.05s;
}

/* Sidebars */
.page > #quartz-body .sidebar.left,
.page > #quartz-body .sidebar.right {
  background-color: var(--vc-sidebar-bg);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    border-right: 1px solid var(--lightgray);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    border-left: 1px solid var(--lightgray);
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--light);
    border-bottom: 1px solid var(--lightgray);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    padding: 0 0.25rem 2.25rem;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Typography & illuminated heading rules */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.55rem;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}

.page-title a {
  color: var(--dark);
  transition: color 0.25s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.95rem, 3.2vw, 2.5rem);
  font-weight: 400;
  letter-spacing: 0.02em;
  line-height: 1.18;
  color: var(--dark);
  padding-bottom: 0.75rem;
  border-bottom: 3px double var(--vc-border-strong);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--headerFont);
  font-weight: 400;
  letter-spacing: 0.015em;
  color: var(--dark);
}

article h2 {
  font-size: 1.5rem;
  padding-bottom: 0.3rem;
  border-bottom: 1px solid var(--lightgray);
}

article h3 {
  font-size: 1.24rem;
  color: var(--secondary);
}

p,
li,
tbody {
  line-height: 1.72;
}

hr {
  position: relative;
  height: 1px;
  border: 0;
  margin: 2.4rem auto;
  background: linear-gradient(90deg, transparent, var(--vc-border-strong) 22%, var(--vc-border-strong) 78%, transparent);
  overflow: visible;
}

hr::after {
  content: "";
  position: absolute;
  left: 50%;
  top: 50%;
  width: 7px;
  height: 7px;
  background: var(--secondary);
  transform: translate(-50%, -50%) rotate(45deg);
}

blockquote,
.transclude {
  background: var(--vc-surface);
  border-left: 3px solid var(--secondary);
  border-radius: 0 6px 6px 0;
  padding: 0.85rem 1.2rem;
  margin: 1.3rem 0;
  box-shadow: inset 0 0 0 1px var(--lightgray);
}

.callout {
  background-color: var(--vc-surface);
  border-radius: 6px;
  box-shadow: var(--vc-shadow);
}

code {
  background: var(--vc-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--dark);
  padding: 0.08rem 0.34rem;
  border-radius: 4px;
  font-size: 0.84em;
}

pre {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-radius: 6px;
  box-shadow: var(--vc-shadow);
}

pre code {
  border: 0;
  background: transparent;
}

/* Ink-underline sweep animation on article links */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  font-weight: 500;
  background-image: linear-gradient(currentColor, currentColor);
  background-position: 0 100%;
  background-repeat: no-repeat;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.24s ease, background-size 0.3s cubic-bezier(0.22, 1, 0.36, 1), background-color 0.24s ease;
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

a.internal {
  background-color: var(--highlight);
  border-radius: 4px;
  padding: 0.04rem 0.28rem;
}

a.internal.tag-link,
span.tag-link {
  background-color: var(--vc-surface-alt);
  border: 1px solid var(--vc-border-strong);
  color: var(--secondary);
  font-family: var(--codeFont);
  font-size: 0.76rem;
  border-radius: 999px;
  padding: 0.16rem 0.58rem;
  transition: border-color 0.2s ease, background-color 0.2s ease, transform 0.2s ease;
}

a.internal.tag-link:hover {
  border-color: var(--secondary);
  background-color: var(--highlight);
  transform: translateY(-1px);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-radius: 6px;
  transition: border-color 0.22s ease, box-shadow 0.22s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--highlight);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--vc-surface);
  color: var(--dark);
  border-color: var(--vc-border-strong);
}

.darkmode {
  border-radius: 6px;
  transition: transform 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover {
  transform: scale(1.1);
}

.darkmode svg {
  fill: var(--darkgray);
  transition: fill 0.22s ease, transform 0.35s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--secondary);
  transform: rotate(-18deg);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: vc-icon-turn 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  font-size: 0.92rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--gray);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 4px;
  padding: 0.14rem 0.42rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease, background-color 0.2s ease, opacity 0.2s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--secondary);
  background-color: var(--highlight);
  transform: translateX(4px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--secondary);
  font-weight: 600;
  background-color: var(--highlight);
  box-shadow: inset 2px 0 0 var(--secondary);
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--vc-border-strong);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.78rem;
  color: var(--gray);
}

/* Bases tables & cards */
.bases-view-tabs button {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  color: var(--darkgray);
  font-family: var(--headerFont);
  letter-spacing: 0.03em;
  transition: background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease, transform 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  transform: translateY(-1px);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-radius: 6px;
  box-shadow: var(--vc-shadow);
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--vc-surface-alt);
  color: var(--dark);
  font-family: var(--headerFont);
  font-weight: 400;
  letter-spacing: 0.04em;
  border-bottom: 3px double var(--vc-border-strong);
}

.bases-table tbody tr {
  transition: background-color 0.18s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--highlight);
}

.bases-table-group-header td {
  background: var(--vc-surface-alt);
  color: var(--dark);
  border-bottom: 1px solid var(--vc-border-strong);
}

.bases-summary-row td {
  background: var(--vc-surface-alt);
  color: var(--darkgray);
}

.bases-card {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-top: 2px solid var(--secondary);
  border-radius: 6px;
  box-shadow: var(--vc-shadow);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.24s ease;
}

.bases-card:hover {
  transform: translateY(-3px);
  box-shadow: var(--vc-shadow-hover);
  border-color: var(--secondary);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-weight: 400;
  font-size: 1.05rem;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--gray);
}

/* Langscape Phonstats & LASH / Lexurgy plates */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-radius: 8px;
  box-shadow: var(--vc-shadow);
}

.langscape-ps-summary,
.langscape-ps-chart-card {
  background: var(--vc-surface);
  border: 1px solid var(--vc-border-strong);
  border-radius: 6px;
}

.langscape-ps-summary {
  background: var(--vc-surface-alt);
}

.langscape-ps-pill {
  background: var(--vc-surface);
  border-color: var(--vc-border-strong);
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--vc-surface);
  border-color: var(--vc-border-strong);
  color: var(--darkgray);
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-bar-rect {
  transition: opacity 0.16s ease, filter 0.16s ease;
}

.langscape-ps-bar-col:hover .langscape-ps-bar-rect {
  filter: brightness(1.08);
}

.langscape-ps-tooltip {
  background: var(--vc-surface);
  border-color: var(--vc-border-strong);
  color: var(--darkgray);
  box-shadow: var(--vc-shadow-hover);
}

.langscape-ps-table th {
  border-bottom: 2px solid var(--vc-border-strong);
  font-family: var(--headerFont);
  font-weight: 400;
}

.langscape-lash-note {
  background: var(--vc-surface-alt);
  border-bottom-color: var(--vc-border-strong);
  color: var(--gray);
}

.langscape-lash-block {
  background: var(--vc-surface-alt);
  border-color: var(--vc-border-strong);
  border-radius: 6px;
  transition: border-color 0.2s ease, transform 0.2s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
}

.langscape-lash-block.is-source { border-left-color: var(--vc-source); }
.langscape-lash-block.is-step { border-left-color: var(--vc-step); }
.langscape-lash-block.is-stage { border-left-color: var(--vc-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--vc-dest); }

.langscape-lash-chip {
  background: var(--vc-surface);
  border-color: var(--vc-border-strong);
  color: var(--dark);
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.18s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  transform: translateY(-1px);
}

:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow > li > a:hover,
  .backlinks > ul.overflow > li > a:hover,
  .bases-card:hover,
  .darkmode:hover,
  .darkmode:hover svg,
  a.internal.tag-link:hover,
  a.langscape-lash-chip:hover,
  .bases-view-tabs button:hover {
    transform: none !important;
  }
}
`,
  },

  {
    id: 'atlas-cartography',
    name: 'Atlas Cartography',
    tagline: 'Ivory fieldwork chart paper, coordinate graticules, and verdigris-copper accents.',
    swatches: ['#f7f5ed', '#132230', '#116672'],
    assets: ['a-source-serif-4.woff2', 'a-inter.woff2', 'a-ibm-plex-mono.woff2'],
    sources: [
      {
        file: 'a-source-serif-4.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/source-serif-4',
      },
      {
        file: 'a-inter.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/inter',
      },
      {
        file: 'a-ibm-plex-mono.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://github.com/IBM/plex',
      },
    ],
    css: `/* Atlas Cartography — Fieldwork linguistic atlas in ivory & maritime navy */

@font-face {
  font-family: "A-SourceSerif4";
  src: url("./theme-assets/a-source-serif-4.woff2") format("woff2");
  font-weight: 200 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-Inter";
  src: url("./theme-assets/a-inter.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-IBMPlexMono";
  src: url("./theme-assets/a-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  color-scheme: light;
  --light: #f7f5ed;
  --lightgray: #dad4c2;
  --gray: #54636e;
  --darkgray: #243545;
  --dark: #132230;
  --secondary: #116672;
  --tertiary: #a54d26;
  --highlight: rgba(17, 102, 114, 0.1);
  --textHighlight: rgba(180, 96, 52, 0.22);
  --titleFont: "A-SourceSerif4", Georgia, serif;
  --headerFont: "A-SourceSerif4", Georgia, serif;
  --bodyFont: "A-Inter", system-ui, -apple-system, sans-serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --ac-sheet: rgba(251, 250, 245, 0.94);
  --ac-surface: #fdfcf8;
  --ac-surface-alt: #f0ede2;
  --ac-grid-major: rgba(19, 54, 72, 0.085);
  --ac-grid-minor: rgba(19, 54, 72, 0.036);
  --ac-border-strong: #c4bea8;
  --ac-shadow: 0 4px 18px rgba(19, 34, 48, 0.06);
  --ac-shadow-hover: 0 12px 28px rgba(19, 34, 48, 0.13);
  --ac-source: #116672;
  --ac-step: #3d5a8c;
  --ac-stage: #a54d26;
  --ac-dest: #2d6a4f;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #0d1824;
  --lightgray: #21364a;
  --gray: #91a8bc;
  --darkgray: #d6e2ec;
  --dark: #f2f7fb;
  --secondary: #59c7cf;
  --tertiary: #e89261;
  --highlight: rgba(89, 199, 207, 0.14);
  --textHighlight: rgba(232, 146, 97, 0.25);

  --ac-sheet: rgba(15, 28, 42, 0.92);
  --ac-surface: #132334;
  --ac-surface-alt: #182c41;
  --ac-grid-major: rgba(105, 196, 208, 0.09);
  --ac-grid-minor: rgba(105, 196, 208, 0.035);
  --ac-border-strong: #2d4862;
  --ac-shadow: 0 6px 24px rgba(0, 0, 0, 0.38);
  --ac-shadow-hover: 0 14px 34px rgba(0, 0, 0, 0.54);
  --ac-source: #59c7cf;
  --ac-step: #84aef2;
  --ac-stage: #e89261;
  --ac-dest: #6bc497;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 0.985rem;
  line-height: 1.68;
  -webkit-font-smoothing: antialiased;
  /* Cartographic graticule coordinate grid */
  background-image:
    radial-gradient(circle at 50% 0%, var(--highlight), transparent 62%),
    linear-gradient(to right, var(--ac-grid-major) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ac-grid-major) 1px, transparent 1px),
    linear-gradient(to right, var(--ac-grid-minor) 1px, transparent 1px),
    linear-gradient(to bottom, var(--ac-grid-minor) 1px, transparent 1px);
  background-size: 100% 100%, 96px 96px, 96px 96px, 24px 24px, 24px 24px;
  background-attachment: fixed;
}

@keyframes ac-plate-enter {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ac-compass-snap {
  from {
    opacity: 0;
    transform: rotate(-45deg) scale(0.85);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
}

/* Framed reading sheet over graticule */
.page > #quartz-body .center {
  box-sizing: border-box;
  background: var(--ac-sheet);
  border: 1px solid var(--ac-border-strong);
  border-radius: 10px;
  margin-block: 1rem;
  padding: 1.25rem 2.2rem 2.75rem;
  box-shadow: var(--ac-shadow);
  backdrop-filter: blur(6px);
  -webkit-backdrop-filter: blur(6px);
}

.page > #quartz-body .page-header {
  margin-top: 0.35rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: ac-plate-enter 0.42s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.05s;
}

/* Floating survey sidebars on desktop/tablet */
@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: var(--ac-sheet);
    border: 1px solid var(--ac-border-strong);
    border-radius: 10px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--ac-shadow);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    background: var(--ac-sheet);
    border: 1px solid var(--ac-border-strong);
    border-radius: 10px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--ac-shadow);
    backdrop-filter: blur(6px);
    -webkit-backdrop-filter: blur(6px);
  }
}

@media all and (max-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: var(--ac-sheet);
    border: 1px solid var(--ac-border-strong);
    border-radius: 10px;
    padding: 1rem 1.25rem;
    margin-bottom: 1rem;
    box-sizing: border-box;
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--light);
    border-bottom: 1px solid var(--ac-border-strong);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    margin-block: 0.75rem;
    padding: 1rem 1.15rem 2rem;
    border-radius: 8px;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Typography */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.55rem;
  font-weight: 700;
  letter-spacing: -0.01em;
}

.page-title a {
  color: var(--dark);
  transition: color 0.2s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.85rem, 3vw, 2.35rem);
  font-weight: 700;
  letter-spacing: -0.015em;
  line-height: 1.18;
  color: var(--dark);
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--ac-border-strong);
  position: relative;
}

.article-title::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -1px;
  width: 3.8rem;
  height: 2px;
  background: var(--tertiary);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--headerFont);
  color: var(--dark);
}

article h2 {
  font-weight: 600;
  padding-bottom: 0.28rem;
  border-bottom: 1px dashed var(--ac-border-strong);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.08em;
  color: var(--gray);
}

blockquote,
.transclude {
  background: var(--ac-surface-alt);
  border-left: 3px solid var(--tertiary);
  border-radius: 0 6px 6px 0;
  padding: 0.85rem 1.15rem;
  margin: 1.25rem 0;
}

.callout {
  background-color: var(--ac-surface);
  border-radius: 6px;
}

code {
  background: var(--ac-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--dark);
  font-size: 0.86em;
  padding: 0.08rem 0.34rem;
  border-radius: 4px;
}

pre {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
}

pre code {
  border: 0;
  background: transparent;
}

/* Link sweep */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  background-image: linear-gradient(var(--tertiary), var(--tertiary));
  background-position: 0 100%;
  background-repeat: no-repeat;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.2s ease, background-size 0.28s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

a.internal.tag-link,
span.tag-link {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  letter-spacing: 0.04em;
  background: var(--ac-surface-alt);
  border: 1px solid var(--ac-border-strong);
  color: var(--secondary);
  border-radius: 4px;
  padding: 0.14rem 0.48rem;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

a.internal.tag-link:hover {
  border-color: var(--tertiary);
  color: var(--tertiary);
  transform: translateY(-1px);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
  font-family: var(--codeFont);
  font-size: 0.82rem;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--highlight);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--ac-surface);
  color: var(--dark);
  border-color: var(--ac-border-strong);
}

.darkmode svg {
  fill: var(--darkgray);
  transition: fill 0.2s ease, transform 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--tertiary);
  transform: rotate(30deg) scale(1.1);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: ac-compass-snap 0.32s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: 0.11em;
  color: var(--gray);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 4px;
  padding: 0.16rem 0.45rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), color 0.18s ease, background-color 0.18s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  transform: translateX(4px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--secondary);
  font-weight: 600;
  background: var(--highlight);
  box-shadow: inset 2px 0 0 var(--tertiary);
}

.explorer-content .folder-outer > ul {
  border-left: 1px dashed var(--ac-border-strong);
}

/* Bases survey matrix & elevated folio cards */
.bases-view-tabs button {
  font-family: var(--codeFont);
  font-size: 0.78rem;
  text-transform: uppercase;
  letter-spacing: 0.05em;
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  color: var(--darkgray);
  border-radius: 4px;
  transition: background-color 0.2s ease, border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  transform: translateY(-1px);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--ac-surface-alt);
  font-family: var(--codeFont);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--dark);
  border-bottom: 2px solid var(--ac-border-strong);
}

.bases-table tbody tr {
  transition: background-color 0.16s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--highlight);
}

.bases-table-group-header td,
.bases-summary-row td {
  background: var(--ac-surface-alt);
  color: var(--dark);
}

.bases-card {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
  box-shadow: var(--ac-shadow);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.22s ease;
}

.bases-card::before {
  content: "";
  position: absolute;
  inset: 0 0 auto 0;
  height: 2px;
  background: linear-gradient(90deg, var(--secondary), var(--tertiary));
  transform: scaleX(0);
  transform-origin: left;
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
  z-index: 3;
}

.bases-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--ac-shadow-hover);
  border-color: var(--secondary);
}

.bases-card:hover::before {
  transform: scaleX(1);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-size: 1rem;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--gray);
}

/* Langscape Phonstats & LASH survey plates */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 8px;
  box-shadow: var(--ac-shadow);
}

.langscape-ps-summary {
  background: var(--ac-surface-alt);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
}

.langscape-ps-summary-label,
.langscape-lash-pipeline-title {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.07em;
  color: var(--gray);
}

.langscape-ps-chart-card {
  background: var(--ac-surface);
  border: 1px solid var(--ac-border-strong);
  border-radius: 6px;
}

.langscape-ps-pill {
  background: var(--ac-surface);
  border-color: var(--ac-border-strong);
  font-family: var(--codeFont);
  font-size: 0.72rem;
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--ac-surface);
  border-color: var(--ac-border-strong);
  color: var(--darkgray);
  font-family: var(--codeFont);
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--ac-surface);
  border-color: var(--ac-border-strong);
  color: var(--darkgray);
  box-shadow: var(--ac-shadow-hover);
}

.langscape-lash-note {
  background: var(--ac-surface-alt);
  border-bottom-color: var(--ac-border-strong);
  font-family: var(--codeFont);
}

.langscape-lash-block {
  background: var(--ac-surface-alt);
  border-color: var(--ac-border-strong);
  border-radius: 6px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
  box-shadow: 0 3px 12px var(--highlight);
}

.langscape-lash-block.is-source { border-left-color: var(--ac-source); }
.langscape-lash-block.is-step { border-left-color: var(--ac-step); }
.langscape-lash-block.is-stage { border-left-color: var(--ac-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--ac-dest); }

.langscape-lash-chip {
  background: var(--ac-surface);
  border-color: var(--ac-border-strong);
  color: var(--dark);
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.18s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--tertiary);
  color: var(--tertiary);
  transform: translateY(-1px);
}

:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow > li > a:hover,
  .backlinks > ul.overflow > li > a:hover,
  .bases-card:hover,
  .darkmode:hover svg,
  a.internal.tag-link:hover,
  a.langscape-lash-chip:hover,
  .bases-view-tabs button:hover {
    transform: none !important;
  }
}
`,
  },

  {
    id: 'botanical-herbarium',
    name: 'Botanical Herbarium',
    tagline: 'Sage-linen journal sheets framed by real mossy forest flora and botanical serifs.',
    swatches: ['#f3f6ef', '#17261b', '#286442'],
    assets: [
      'a-cormorant-garamond.woff2',
      'a-lora.woff2',
      'a-ibm-plex-mono.woff2',
      'a-herbarium-flora.webp',
    ],
    sources: [
      {
        file: 'a-cormorant-garamond.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/cormorant-garamond',
      },
      {
        file: 'a-lora.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/lora',
      },
      {
        file: 'a-ibm-plex-mono.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://github.com/IBM/plex',
      },
      {
        file: 'a-herbarium-flora.webp',
        license: 'Public Domain (PD-USGov-NPS)',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Tree_canopy_mossy_branches_ferns_bark_hoh_rainforest_d_archuleta_march_05_2015_(17115543767).jpg',
      },
    ],
    css: `/* Botanical Herbarium — Naturalist sage-linen & deep forest canopy */

@font-face {
  font-family: "A-CormorantGaramond";
  src: url("./theme-assets/a-cormorant-garamond.woff2") format("woff2");
  font-weight: 300 700;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-Lora";
  src: url("./theme-assets/a-lora.woff2") format("woff2");
  font-weight: 400 700;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-IBMPlexMono";
  src: url("./theme-assets/a-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  color-scheme: light;
  --light: #f3f6ef;
  --lightgray: #d0dccb;
  --gray: #516453;
  --darkgray: #26382a;
  --dark: #17261b;
  --secondary: #286442;
  --tertiary: #864c2b;
  --highlight: rgba(40, 100, 66, 0.11);
  --textHighlight: rgba(196, 174, 88, 0.34);
  --titleFont: "A-CormorantGaramond", Georgia, serif;
  --headerFont: "A-CormorantGaramond", Georgia, serif;
  --bodyFont: "A-Lora", Georgia, serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --bh-sheet: rgba(246, 249, 242, 0.92);
  --bh-sidebar: rgba(243, 247, 239, 0.88);
  --bh-surface: #f9fbf6;
  --bh-surface-alt: #ebf1e5;
  --bh-border-strong: #bcccb6;
  --bh-wash-top: rgba(243, 246, 239, 0.68);
  --bh-wash-bottom: rgba(226, 236, 221, 0.72);
  --bh-shadow: 0 8px 30px rgba(23, 38, 27, 0.09);
  --bh-shadow-hover: 0 14px 34px rgba(23, 38, 27, 0.16);
  --bh-source: #286442;
  --bh-step: #4e6b3a;
  --bh-stage: #864c2b;
  --bh-dest: #266066;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #101a14;
  --lightgray: #25382c;
  --gray: #92aa97;
  --darkgray: #d8e5db;
  --dark: #eef5ef;
  --secondary: #7ecd9b;
  --tertiary: #dfa674;
  --highlight: rgba(126, 205, 155, 0.14);
  --textHighlight: rgba(223, 166, 116, 0.26);

  --bh-sheet: rgba(16, 26, 20, 0.9);
  --bh-sidebar: rgba(15, 24, 19, 0.86);
  --bh-surface: #16231b;
  --bh-surface-alt: #1d2e24;
  --bh-border-strong: #324a3a;
  --bh-wash-top: rgba(13, 22, 17, 0.74);
  --bh-wash-bottom: rgba(10, 17, 13, 0.84);
  --bh-shadow: 0 10px 32px rgba(0, 0, 0, 0.45);
  --bh-shadow-hover: 0 16px 38px rgba(0, 0, 0, 0.6);
  --bh-source: #7ecd9b;
  --bh-step: #a8cf7a;
  --bh-stage: #dfa674;
  --bh-dest: #6fc6c2;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 1.01rem;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
  /* Softly framed mossy forest flora behind translucent reading sheets */
  background-image:
    radial-gradient(ellipse 80% 70% at 50% 45%, transparent 45%, var(--bh-wash-bottom) 100%),
    linear-gradient(180deg, var(--bh-wash-top), var(--bh-wash-bottom)),
    url("./theme-assets/a-herbarium-flora.webp");
  background-size: cover, cover, cover;
  background-position: center, center, center;
  background-repeat: no-repeat, no-repeat, no-repeat;
  background-attachment: fixed;
}

@keyframes bh-leaf-settle {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes bh-bud-reveal {
  from {
    opacity: 0;
    transform: scale(0.75) rotate(-25deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

/* Translucent linen/forest reading sheet */
.page > #quartz-body .center {
  box-sizing: border-box;
  background: var(--bh-sheet);
  border: 1px solid var(--bh-border-strong);
  border-radius: 14px;
  margin-block: 1rem;
  padding: 1.35rem 2.3rem 3rem;
  box-shadow: var(--bh-shadow);
  backdrop-filter: blur(10px) saturate(112%);
  -webkit-backdrop-filter: blur(10px) saturate(112%);
}

.page > #quartz-body .page-header {
  margin-top: 0.35rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: bh-leaf-settle 0.52s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.06s;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: var(--bh-sidebar);
    border: 1px solid var(--bh-border-strong);
    border-radius: 14px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--bh-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    background: var(--bh-sidebar);
    border: 1px solid var(--bh-border-strong);
    border-radius: 14px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--bh-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (max-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: var(--bh-sidebar);
    border: 1px solid var(--bh-border-strong);
    border-radius: 12px;
    padding: 1rem 1.25rem;
    margin-bottom: 1rem;
    box-sizing: border-box;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--light);
    border-bottom: 1px solid var(--bh-border-strong);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    margin-block: 0.75rem;
    padding: 1rem 1.15rem 2.2rem;
    border-radius: 10px;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Naturalist typography */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.85rem;
  font-weight: 600;
  letter-spacing: 0.02em;
}

.page-title a {
  color: var(--dark);
  transition: color 0.25s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(2.15rem, 3.6vw, 2.75rem);
  font-weight: 600;
  line-height: 1.14;
  color: var(--dark);
  padding-bottom: 0.7rem;
  border-bottom: 1px solid var(--bh-border-strong);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--headerFont);
  font-weight: 600;
  color: var(--dark);
}

article h1 { font-size: 2.1rem; }
article h2 {
  font-size: 1.65rem;
  padding-bottom: 0.22rem;
  border-bottom: 1px solid var(--lightgray);
}
article h3 { font-size: 1.35rem; color: var(--secondary); }

blockquote,
.transclude {
  background: var(--bh-surface-alt);
  border-left: 3px solid var(--secondary);
  border-radius: 0 10px 10px 0;
  padding: 0.9rem 1.2rem;
  margin: 1.3rem 0;
}

.callout {
  background-color: var(--bh-surface);
  border-radius: 10px;
}

code {
  background: var(--bh-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--dark);
  font-size: 0.85em;
  padding: 0.08rem 0.34rem;
  border-radius: 5px;
}

pre {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 10px;
}

pre code {
  border: 0;
  background: transparent;
}

/* Organic link underline sweep */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  background-image: linear-gradient(90deg, var(--secondary), var(--tertiary));
  background-position: 0 100%;
  background-repeat: no-repeat;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.25s ease, background-size 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

a.internal.tag-link,
span.tag-link {
  background: var(--bh-surface-alt);
  border: 1px solid var(--bh-border-strong);
  color: var(--secondary);
  font-family: var(--codeFont);
  font-size: 0.75rem;
  border-radius: 999px;
  padding: 0.16rem 0.58rem;
  transition: border-color 0.22s ease, background-color 0.22s ease, transform 0.22s ease;
}

a.internal.tag-link:hover {
  border-color: var(--secondary);
  background: var(--highlight);
  transform: translateY(-1px);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 999px;
  padding-inline: 0.35rem 1rem;
  transition: border-color 0.24s ease, box-shadow 0.24s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--highlight);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--bh-surface);
  color: var(--dark);
  border-color: var(--bh-border-strong);
}

.darkmode svg {
  fill: var(--darkgray);
  transition: fill 0.24s ease, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--secondary);
  transform: rotate(-16deg) scale(1.12);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: bh-bud-reveal 0.34s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gray);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 6px;
  padding: 0.16rem 0.48rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease, background-color 0.2s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  transform: translateX(4px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--secondary);
  font-weight: 600;
  background: var(--highlight);
  box-shadow: inset 2px 0 0 var(--secondary);
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--bh-border-strong);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.76rem;
  color: var(--gray);
}

/* Bases tables & herbarium specimen cards */
.bases-view-tabs button {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  color: var(--darkgray);
  border-radius: 999px;
  transition: background-color 0.22s ease, border-color 0.22s ease, color 0.22s ease, transform 0.22s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  transform: translateY(-1px);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 10px;
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--bh-surface-alt);
  color: var(--dark);
  font-family: var(--codeFont);
  font-size: 0.76rem;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  border-bottom: 1px solid var(--bh-border-strong);
}

.bases-table tbody tr {
  transition: background-color 0.2s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--highlight);
}

.bases-table-group-header td,
.bases-summary-row td {
  background: var(--bh-surface-alt);
  color: var(--dark);
}

.bases-card {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 12px;
  box-shadow: 0 3px 12px rgba(23, 38, 27, 0.07);
  transition: transform 0.3s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.3s ease, border-color 0.24s ease;
}

.bases-card:hover {
  transform: translateY(-4px);
  box-shadow: var(--bh-shadow-hover);
  border-color: var(--secondary);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-size: 1.2rem;
  font-weight: 600;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  color: var(--gray);
}

/* Langscape Phonstats & LASH naturalist plates */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 12px;
  box-shadow: 0 3px 14px rgba(23, 38, 27, 0.07);
}

.langscape-ps-summary {
  background: var(--bh-surface-alt);
  border: 1px solid var(--bh-border-strong);
  border-radius: 10px;
}

.langscape-ps-chart-card {
  background: var(--bh-surface);
  border: 1px solid var(--bh-border-strong);
  border-radius: 10px;
}

.langscape-ps-pill {
  background: var(--bh-surface);
  border-color: var(--bh-border-strong);
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--bh-surface);
  border-color: var(--bh-border-strong);
  color: var(--darkgray);
  border-radius: 8px;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease;
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--bh-surface);
  border-color: var(--bh-border-strong);
  color: var(--darkgray);
  box-shadow: var(--bh-shadow-hover);
}

.langscape-lash-note {
  background: var(--bh-surface-alt);
  border-bottom-color: var(--bh-border-strong);
}

.langscape-lash-block {
  background: var(--bh-surface-alt);
  border-color: var(--bh-border-strong);
  border-radius: 10px;
  transition: border-color 0.22s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
}

.langscape-lash-block.is-source { border-left-color: var(--bh-source); }
.langscape-lash-block.is-step { border-left-color: var(--bh-step); }
.langscape-lash-block.is-stage { border-left-color: var(--bh-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--bh-dest); }

.langscape-lash-chip {
  background: var(--bh-surface);
  border-color: var(--bh-border-strong);
  color: var(--dark);
  border-radius: 999px;
  padding-inline: 0.55rem;
  transition: border-color 0.2s ease, color 0.2s ease, transform 0.2s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  transform: translateY(-1px);
}

:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow > li > a:hover,
  .backlinks > ul.overflow > li > a:hover,
  .bases-card:hover,
  .darkmode:hover svg,
  a.internal.tag-link:hover,
  a.langscape-lash-chip:hover,
  .bases-view-tabs button:hover {
    transform: none !important;
  }
}
`,
  },

  {
    id: 'desert-astrolabe',
    name: 'Desert Astrolabe',
    tagline: 'Warm sandstone and obsidian night-sky codex with dunes and brass glow accents.',
    swatches: ['#f8f0e2', '#22180f', '#8c5712'],
    assets: [
      'a-marcellus.woff2',
      'a-crimson-pro.woff2',
      'a-ibm-plex-mono.woff2',
      'a-desert-dunes.webp',
    ],
    sources: [
      {
        file: 'a-marcellus.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fonts.google.com/specimen/Marcellus',
      },
      {
        file: 'a-crimson-pro.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/crimson-pro',
      },
      {
        file: 'a-ibm-plex-mono.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://github.com/IBM/plex',
      },
      {
        file: 'a-desert-dunes.webp',
        license: 'Public Domain (PD-USGov-NPS)',
        sourceUrl:
          'https://commons.wikimedia.org/wiki/File:Dunes_at_sunset_along_the_southern_edge_of_the_dune_field_in_Great_Sand_Dunes_National_Park._NPS-Debra_Miller_(18659276586).jpg',
      },
    ],
    css: `/* Desert Astrolabe — Warm sandstone & obsidian astronomical codex */

@font-face {
  font-family: "A-Marcellus";
  src: url("./theme-assets/a-marcellus.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-CrimsonPro";
  src: url("./theme-assets/a-crimson-pro.woff2") format("woff2");
  font-weight: 200 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-IBMPlexMono";
  src: url("./theme-assets/a-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  color-scheme: light;
  --light: #f8f0e2;
  --lightgray: #e0cfb2;
  --gray: #6d5943;
  --darkgray: #36281c;
  --dark: #22180f;
  --secondary: #8c5712;
  --tertiary: #1a6266;
  --highlight: rgba(140, 87, 18, 0.11);
  --textHighlight: rgba(218, 160, 56, 0.34);
  --titleFont: "A-Marcellus", Georgia, serif;
  --headerFont: "A-Marcellus", Georgia, serif;
  --bodyFont: "A-CrimsonPro", Georgia, serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --da-sheet: rgba(251, 245, 234, 0.92);
  --da-sidebar: rgba(248, 240, 226, 0.88);
  --da-surface: #fdf9f0;
  --da-surface-alt: #f1e6d2;
  --da-border-strong: #cfb891;
  --da-wash-top: rgba(248, 240, 226, 0.7);
  --da-wash-bottom: rgba(235, 217, 189, 0.76);
  --da-brass-glow: 0 0 0 1px rgba(140, 87, 18, 0.35), 0 10px 28px rgba(140, 87, 18, 0.16);
  --da-shadow: 0 8px 28px rgba(34, 24, 15, 0.09);
  --da-source: #1a6266;
  --da-step: #8c5712;
  --da-stage: #9e4733;
  --da-dest: #3f6a46;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #0f1014;
  --lightgray: #2c2720;
  --gray: #aba08a;
  --darkgray: #eae0cf;
  --dark: #faf3e6;
  --secondary: #e4b35c;
  --tertiary: #6acdc2;
  --highlight: rgba(228, 179, 92, 0.14);
  --textHighlight: rgba(228, 179, 92, 0.28);

  --da-sheet: rgba(16, 17, 22, 0.9);
  --da-sidebar: rgba(15, 16, 21, 0.86);
  --da-surface: #17181e;
  --da-surface-alt: #202128;
  --da-border-strong: #463c2d;
  --da-wash-top: rgba(12, 14, 20, 0.78);
  --da-wash-bottom: rgba(15, 14, 16, 0.82);
  --da-brass-glow: 0 0 0 1px rgba(228, 179, 92, 0.48), 0 12px 32px rgba(228, 179, 92, 0.16);
  --da-shadow: 0 10px 32px rgba(0, 0, 0, 0.5);
  --da-source: #6acdc2;
  --da-step: #e4b35c;
  --da-stage: #e08365;
  --da-dest: #84c78d;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 1.08rem;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
  /* Desert dunes sunset horizon backdrop */
  background-image:
    radial-gradient(circle at 75% 12%, var(--highlight), transparent 52%),
    linear-gradient(180deg, var(--da-wash-top) 0%, var(--da-wash-bottom) 100%),
    url("./theme-assets/a-desert-dunes.webp");
  background-size: cover, cover, cover;
  background-position: center, center, center 72%;
  background-repeat: no-repeat, no-repeat, no-repeat;
  background-attachment: fixed;
}

@keyframes da-zenith-rise {
  from {
    opacity: 0;
    transform: translateY(8px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes da-celestial-spin {
  from {
    opacity: 0;
    transform: rotate(-55deg) scale(0.75);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
}

/* Framed sandstone/obsidian codex reading sheet */
.page > #quartz-body .center {
  box-sizing: border-box;
  background: var(--da-sheet);
  border: 1px solid var(--da-border-strong);
  border-radius: 10px;
  margin-block: 1rem;
  padding: 1.35rem 2.3rem 3rem;
  box-shadow: var(--da-shadow);
  backdrop-filter: blur(10px) saturate(110%);
  -webkit-backdrop-filter: blur(10px) saturate(110%);
}

.page > #quartz-body .page-header {
  margin-top: 0.35rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: da-zenith-rise 0.48s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.05s;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: var(--da-sidebar);
    border: 1px solid var(--da-border-strong);
    border-radius: 10px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--da-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    background: var(--da-sidebar);
    border: 1px solid var(--da-border-strong);
    border-radius: 10px;
    margin-block: 1rem;
    top: 1rem;
    height: calc(100vh - 2rem);
    box-shadow: var(--da-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (max-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: var(--da-sidebar);
    border: 1px solid var(--da-border-strong);
    border-radius: 10px;
    padding: 1rem 1.25rem;
    margin-bottom: 1rem;
    box-sizing: border-box;
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--light);
    border-bottom: 1px solid var(--da-border-strong);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    margin-block: 0.75rem;
    padding: 1rem 1.15rem 2.2rem;
    border-radius: 8px;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Engraved astrolabe typography */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.48rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
}

.page-title a {
  color: var(--dark);
  transition: color 0.24s ease, text-shadow 0.24s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.95rem, 3.2vw, 2.5rem);
  font-weight: 400;
  letter-spacing: 0.03em;
  line-height: 1.18;
  color: var(--dark);
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--da-border-strong);
  position: relative;
}

.article-title::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -4px;
  width: 7px;
  height: 7px;
  background: var(--secondary);
  transform: rotate(45deg);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--headerFont);
  font-weight: 400;
  letter-spacing: 0.025em;
  color: var(--dark);
}

article h2 {
  font-size: 1.48rem;
  padding-bottom: 0.28rem;
  border-bottom: 1px solid var(--lightgray);
}

article h3 {
  color: var(--secondary);
}

hr {
  position: relative;
  height: 1px;
  border: 0;
  margin: 2.3rem auto;
  background: linear-gradient(90deg, transparent, var(--secondary) 30%, var(--secondary) 70%, transparent);
  opacity: 0.55;
}

blockquote,
.transclude {
  background: var(--da-surface-alt);
  border-left: 3px solid var(--secondary);
  border-radius: 0 6px 6px 0;
  padding: 0.85rem 1.2rem;
  margin: 1.25rem 0;
}

.callout {
  background-color: var(--da-surface);
  border-radius: 6px;
}

code {
  background: var(--da-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--dark);
  font-size: 0.84em;
  padding: 0.08rem 0.34rem;
  border-radius: 4px;
}

pre {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 6px;
}

pre code {
  border: 0;
  background: transparent;
}

/* Brass-glint link sweep */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  font-weight: 500;
  background-image: linear-gradient(90deg, var(--secondary), var(--tertiary));
  background-position: 0 100%;
  background-repeat: no-repeat;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.24s ease, background-size 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

a.internal.tag-link,
span.tag-link {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  letter-spacing: 0.05em;
  background: var(--da-surface-alt);
  border: 1px solid var(--da-border-strong);
  color: var(--secondary);
  border-radius: 4px;
  padding: 0.16rem 0.52rem;
  transition: border-color 0.24s ease, box-shadow 0.24s ease, transform 0.2s ease;
}

a.internal.tag-link:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 12px var(--highlight);
  transform: translateY(-1px);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 6px;
  transition: border-color 0.24s ease, box-shadow 0.24s ease;
}

.search > .search-button:hover {
  border-color: var(--secondary);
  box-shadow: var(--da-brass-glow);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--da-surface);
  color: var(--dark);
  border-color: var(--da-border-strong);
}

.darkmode svg {
  fill: var(--darkgray);
  transition: fill 0.24s ease, transform 0.38s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--secondary);
  transform: rotate(24deg) scale(1.12);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: da-celestial-spin 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  font-size: 0.86rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gray);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 4px;
  padding: 0.15rem 0.45rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: transform 0.22s cubic-bezier(0.22, 1, 0.36, 1), color 0.2s ease, background-color 0.2s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  transform: translateX(4px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--secondary);
  font-weight: 600;
  background: var(--highlight);
  box-shadow: inset 2px 0 0 var(--secondary);
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--da-border-strong);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.75rem;
  letter-spacing: 0.06em;
  color: var(--gray);
}

/* Bases tables & brass-glow cards */
.bases-view-tabs button {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  color: var(--darkgray);
  font-family: var(--headerFont);
  letter-spacing: 0.04em;
  transition: border-color 0.24s ease, box-shadow 0.24s ease, background-color 0.22s ease, color 0.22s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  box-shadow: 0 0 12px var(--highlight);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 6px;
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--da-surface-alt);
  color: var(--dark);
  font-family: var(--headerFont);
  font-weight: 400;
  letter-spacing: 0.05em;
  border-bottom: 2px solid var(--da-border-strong);
}

.bases-table tbody tr {
  transition: background-color 0.18s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--highlight);
}

.bases-table-group-header td,
.bases-summary-row td {
  background: var(--da-surface-alt);
  color: var(--dark);
}

.bases-card {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 8px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.08);
  transition: transform 0.28s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.28s ease, border-color 0.24s ease;
}

.bases-card:hover {
  transform: translateY(-4px);
  border-color: var(--secondary);
  box-shadow: var(--da-brass-glow);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-weight: 400;
  font-size: 1.04rem;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--gray);
}

/* Langscape Phonstats & LASH astronomical plates */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 8px;
  box-shadow: var(--da-shadow);
}

.langscape-ps-summary {
  background: var(--da-surface-alt);
  border: 1px solid var(--da-border-strong);
  border-radius: 6px;
}

.langscape-ps-chart-card {
  background: var(--da-surface);
  border: 1px solid var(--da-border-strong);
  border-radius: 6px;
}

.langscape-ps-pill {
  background: var(--da-surface);
  border-color: var(--da-border-strong);
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--da-surface);
  border-color: var(--da-border-strong);
  color: var(--darkgray);
  transition: border-color 0.22s ease, box-shadow 0.22s ease, background-color 0.2s ease, color 0.2s ease;
}

.langscape-view-tab:hover,
.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 10px var(--highlight);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--da-surface);
  border-color: var(--da-border-strong);
  color: var(--darkgray);
  box-shadow: var(--da-brass-glow);
}

.langscape-lash-note {
  background: var(--da-surface-alt);
  border-bottom-color: var(--da-border-strong);
}

.langscape-lash-block {
  background: var(--da-surface-alt);
  border-color: var(--da-border-strong);
  border-radius: 6px;
  transition: border-color 0.24s ease, box-shadow 0.24s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 12px var(--highlight);
}

.langscape-lash-block.is-source { border-left-color: var(--da-source); }
.langscape-lash-block.is-step { border-left-color: var(--da-step); }
.langscape-lash-block.is-stage { border-left-color: var(--da-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--da-dest); }

.langscape-lash-chip {
  background: var(--da-surface);
  border-color: var(--da-border-strong);
  color: var(--dark);
  transition: border-color 0.22s ease, color 0.22s ease, box-shadow 0.22s ease, transform 0.2s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  box-shadow: 0 0 10px var(--highlight);
  transform: translateY(-1px);
}

:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow > li > a:hover,
  .backlinks > ul.overflow > li > a:hover,
  .bases-card:hover,
  .darkmode:hover svg,
  a.internal.tag-link:hover,
  a.langscape-lash-chip:hover {
    transform: none !important;
  }
}
`,
  },

  {
    id: 'nordic-slate',
    name: 'Nordic Slate',
    tagline: 'Cool mist monograph, frosted fjord sidebars, glacial blue accents, and crisp focus motion.',
    swatches: ['#f4f7fa', '#111c29', '#1a5f91'],
    assets: ['a-plus-jakarta-sans.woff2', 'a-inter.woff2', 'a-ibm-plex-mono.woff2'],
    sources: [
      {
        file: 'a-plus-jakarta-sans.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/plus-jakarta-sans',
      },
      {
        file: 'a-inter.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://fontsource.org/fonts/inter',
      },
      {
        file: 'a-ibm-plex-mono.woff2',
        license: 'OFL-1.1',
        sourceUrl: 'https://github.com/IBM/plex',
      },
    ],
    css: `/* Nordic Slate — Editorial linguistics monograph in cool mist & fjord slate */

@font-face {
  font-family: "A-PlusJakartaSans";
  src: url("./theme-assets/a-plus-jakarta-sans.woff2") format("woff2");
  font-weight: 200 800;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-Inter";
  src: url("./theme-assets/a-inter.woff2") format("woff2");
  font-weight: 100 900;
  font-style: normal;
  font-display: swap;
}

@font-face {
  font-family: "A-IBMPlexMono";
  src: url("./theme-assets/a-ibm-plex-mono.woff2") format("woff2");
  font-weight: 400;
  font-style: normal;
  font-display: swap;
}

:root {
  color-scheme: light;
  --light: #f4f7fa;
  --lightgray: #d8e2ec;
  --gray: #546578;
  --darkgray: #243242;
  --dark: #111c29;
  --secondary: #1a5f91;
  --tertiary: #2e73a8;
  --highlight: rgba(26, 95, 145, 0.1);
  --textHighlight: rgba(96, 175, 232, 0.28);
  --titleFont: "A-PlusJakartaSans", system-ui, -apple-system, sans-serif;
  --headerFont: "A-PlusJakartaSans", system-ui, -apple-system, sans-serif;
  --bodyFont: "A-Inter", system-ui, -apple-system, sans-serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --ns-frost: rgba(247, 250, 253, 0.72);
  --ns-surface: #ffffff;
  --ns-surface-alt: #eaf0f6;
  --ns-border-strong: #c3d2e0;
  --ns-focus-ring: rgba(26, 95, 145, 0.26);
  --ns-glow-a: rgba(124, 186, 235, 0.22);
  --ns-glow-b: rgba(182, 212, 236, 0.24);
  --ns-shadow: 0 4px 18px rgba(17, 28, 41, 0.055);
  --ns-shadow-hover: 0 12px 28px rgba(17, 28, 41, 0.12);
  --ns-source: #1a5f91;
  --ns-step: #4d59a6;
  --ns-stage: #8f3f6c;
  --ns-dest: #1e6e5c;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #101720;
  --lightgray: #223041;
  --gray: #90a5bb;
  --darkgray: #d5e1ec;
  --dark: #f1f6fa;
  --secondary: #72b9ec;
  --tertiary: #9fd2f6;
  --highlight: rgba(114, 185, 236, 0.14);
  --textHighlight: rgba(114, 185, 236, 0.25);

  --ns-frost: rgba(20, 30, 42, 0.72);
  --ns-surface: #15202d;
  --ns-surface-alt: #1b293a;
  --ns-border-strong: #2d4057;
  --ns-focus-ring: rgba(114, 185, 236, 0.34);
  --ns-glow-a: rgba(64, 138, 198, 0.16);
  --ns-glow-b: rgba(44, 92, 138, 0.15);
  --ns-shadow: 0 8px 24px rgba(0, 0, 0, 0.36);
  --ns-shadow-hover: 0 14px 34px rgba(0, 0, 0, 0.54);
  --ns-source: #72b9ec;
  --ns-step: #9ea8f5;
  --ns-stage: #e08cb8;
  --ns-dest: #68c9b0;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 0.985rem;
  line-height: 1.68;
  font-feature-settings: "cv02", "cv03", "cv04", "cv11";
  -webkit-font-smoothing: antialiased;
  /* Layered fjord twilight & glacial mist backdrop */
  background-image:
    radial-gradient(ellipse 68% 48% at 14% 0%, var(--ns-glow-a), transparent 70%),
    radial-gradient(ellipse 60% 45% at 88% 12%, var(--ns-glow-b), transparent 68%);
  background-attachment: fixed;
}

@keyframes ns-slide-in {
  from {
    opacity: 0;
    transform: translateY(6px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes ns-mode-pop {
  from {
    opacity: 0;
    transform: scale(0.78) rotate(-20deg);
  }
  to {
    opacity: 1;
    transform: scale(1) rotate(0deg);
  }
}

.page > #quartz-body .center {
  box-sizing: border-box;
  padding: 0 1.6rem 3rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: ns-slide-in 0.38s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.04s;
}

/* Frosted glass sidebars */
.page > #quartz-body .sidebar.left,
.page > #quartz-body .sidebar.right {
  background: var(--ns-frost);
  backdrop-filter: blur(14px) saturate(130%);
  -webkit-backdrop-filter: blur(14px) saturate(130%);
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    border-right: 1px solid var(--lightgray);
    box-shadow: inset -1px 0 0 rgba(255, 255, 255, 0.08);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    border-left: 1px solid var(--lightgray);
    box-shadow: inset 1px 0 0 rgba(255, 255, 255, 0.08);
  }
}

@media all and (max-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    border: 1px solid var(--lightgray);
    border-radius: 10px;
    padding: 1rem 1.2rem;
    margin-bottom: 1rem;
    box-sizing: border-box;
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--ns-frost);
    border-bottom: 1px solid var(--lightgray);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    padding: 0 0.3rem 2.25rem;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Refined monograph typographic scale */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.38rem;
  font-weight: 700;
  letter-spacing: -0.025em;
}

.page-title a {
  color: var(--dark);
  transition: color 0.2s ease;
}

.page-title a:hover {
  color: var(--secondary);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.9rem, 3.1vw, 2.45rem);
  font-weight: 700;
  letter-spacing: -0.03em;
  line-height: 1.15;
  color: var(--dark);
  padding-bottom: 0.75rem;
  border-bottom: 1px solid var(--lightgray);
}

h1,
h2,
h3,
h4,
h5,
h6 {
  font-family: var(--headerFont);
  letter-spacing: -0.02em;
  color: var(--dark);
}

article h2 {
  font-size: 1.42rem;
  font-weight: 650;
  margin-top: 2.2rem;
}

article h3 {
  font-size: 1.15rem;
  font-weight: 600;
}

blockquote,
.transclude {
  background: var(--ns-surface);
  border-left: 3px solid var(--secondary);
  border-radius: 0 8px 8px 0;
  padding: 0.85rem 1.15rem;
  margin: 1.25rem 0;
  box-shadow: var(--ns-shadow);
}

.callout {
  background-color: var(--ns-surface);
  border-radius: 8px;
  box-shadow: var(--ns-shadow);
}

code {
  background: var(--ns-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--dark);
  font-size: 0.85em;
  padding: 0.08rem 0.34rem;
  border-radius: 5px;
}

pre {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  border-radius: 8px;
  box-shadow: var(--ns-shadow);
}

pre code {
  border: 0;
  background: transparent;
}

/* Crisp link underline sweep */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  font-weight: 500;
  background-image: linear-gradient(currentColor, currentColor);
  background-position: 0 100%;
  background-repeat: no-repeat;
  background-size: 0% 1.5px;
  padding-bottom: 1px;
  transition: color 0.18s ease, background-size 0.25s cubic-bezier(0.22, 1, 0.36, 1);
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--tertiary);
  background-size: 100% 1.5px;
}

a.internal.tag-link,
span.tag-link {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  background: var(--ns-surface-alt);
  border: 1px solid var(--lightgray);
  color: var(--secondary);
  border-radius: 999px;
  padding: 0.15rem 0.56rem;
  transition: border-color 0.2s ease, background-color 0.2s ease, box-shadow 0.2s ease;
}

a.internal.tag-link:hover {
  border-color: var(--secondary);
  background: var(--highlight);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  border-radius: 8px;
  transition: border-color 0.2s ease, box-shadow 0.22s ease;
}

.search > .search-button:hover,
.search > .search-button:focus-visible {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--ns-surface);
  color: var(--dark);
  border-color: var(--ns-border-strong);
}

.darkmode {
  border-radius: 8px;
  transition: background-color 0.2s ease, box-shadow 0.2s ease;
}

.darkmode:focus-visible {
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

.darkmode svg {
  fill: var(--darkgray);
  transition: fill 0.2s ease, transform 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--secondary);
  transform: rotate(-16deg) scale(1.1);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: ns-mode-pop 0.3s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--headerFont);
  font-size: 0.74rem;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.1em;
  color: var(--gray);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 6px;
  padding: 0.18rem 0.5rem;
  color: var(--darkgray);
  opacity: 0.86;
  transition: transform 0.2s cubic-bezier(0.22, 1, 0.36, 1), color 0.18s ease, background-color 0.18s ease, box-shadow 0.2s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--secondary);
  background: var(--highlight);
  transform: translateX(3px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--secondary);
  font-weight: 600;
  background: var(--highlight);
  box-shadow: inset 2.5px 0 0 var(--secondary);
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--lightgray);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.74rem;
  color: var(--gray);
}

/* Bases tables & monograph cards */
.bases-view-tabs button {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  color: var(--darkgray);
  border-radius: 8px;
  font-weight: 500;
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

.bases-view-tabs button.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.bases-table {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  border-radius: 10px;
  box-shadow: var(--ns-shadow);
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--ns-surface-alt);
  color: var(--dark);
  font-family: var(--headerFont);
  font-size: 0.8rem;
  font-weight: 600;
  letter-spacing: 0.02em;
  border-bottom: 1px solid var(--ns-border-strong);
}

.bases-table tbody tr {
  transition: background-color 0.16s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--highlight);
}

.bases-table-group-header td,
.bases-summary-row td {
  background: var(--ns-surface-alt);
  color: var(--dark);
}

.bases-card {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  border-radius: 10px;
  box-shadow: var(--ns-shadow);
  transition: transform 0.24s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.24s ease, border-color 0.2s ease;
}

.bases-card:hover {
  transform: translateY(-3px);
  border-color: var(--secondary);
  box-shadow: var(--ns-shadow-hover);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-weight: 600;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--gray);
}

/* Langscape Phonstats & LASH monograph panels */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background: var(--ns-surface);
  border: 1px solid var(--ns-border-strong);
  border-radius: 10px;
  box-shadow: var(--ns-shadow);
}

.langscape-ps-summary {
  background: var(--ns-surface-alt);
  border: 1px solid var(--lightgray);
  border-radius: 8px;
}

.langscape-ps-chart-card {
  background: var(--ns-surface);
  border: 1px solid var(--lightgray);
  border-radius: 8px;
}

.langscape-ps-pill {
  background: var(--ns-surface);
  border-color: var(--ns-border-strong);
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--secondary);
  color: var(--secondary);
  background: var(--highlight);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--ns-surface);
  border-color: var(--ns-border-strong);
  color: var(--darkgray);
  transition: border-color 0.2s ease, background-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

.langscape-view-tab:focus-visible,
.langscape-copy-btn:focus-visible,
.langscape-ps-toggle-btn:focus-visible,
.langscape-ps-select:focus-visible {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--secondary);
  border-color: var(--secondary);
  color: var(--light);
}

.langscape-ps-tooltip {
  background: var(--ns-surface);
  border-color: var(--ns-border-strong);
  color: var(--darkgray);
  box-shadow: var(--ns-shadow-hover);
}

.langscape-lash-note {
  background: var(--ns-surface-alt);
  border-bottom-color: var(--lightgray);
}

.langscape-lash-block {
  background: var(--ns-surface-alt);
  border-color: var(--lightgray);
  border-radius: 8px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.langscape-lash-block:hover {
  border-color: var(--secondary);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

.langscape-lash-block.is-source { border-left-color: var(--ns-source); }
.langscape-lash-block.is-step { border-left-color: var(--ns-step); }
.langscape-lash-block.is-stage { border-left-color: var(--ns-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--ns-dest); }

.langscape-lash-chip {
  background: var(--ns-surface);
  border-color: var(--ns-border-strong);
  color: var(--dark);
  transition: border-color 0.2s ease, color 0.2s ease, box-shadow 0.2s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--secondary);
  color: var(--secondary);
  box-shadow: 0 0 0 3px var(--ns-focus-ring);
}

/* Tactile focus-visible animation */
:focus-visible {
  outline: 2px solid var(--secondary);
  outline-offset: 2px;
  box-shadow: 0 0 0 4px var(--ns-focus-ring);
  transition: box-shadow 0.2s ease, outline-color 0.2s ease;
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }
  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
  }
  .explorer-content ul li > a:hover,
  ul.toc-content.overflow > li > a:hover,
  .backlinks > ul.overflow > li > a:hover,
  .bases-card:hover,
  .darkmode:hover svg {
    transform: none !important;
  }
}
`,
  },
];
