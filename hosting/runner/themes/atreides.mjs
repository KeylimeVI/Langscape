// House Atreides & Caladan Imperial Charter paid-tier Quartz v5 theme preset.
// Inspired by Langscape's Atreides website: very dark charcoal grey, deep House
// Atreides pine-teal, burnished champagne-gold foil, and imperial charter hairlines.
// Every referenced asset lives in ./assets/ and is served at
// `./theme-assets/<filename>` relative to `static/theme.css` under strict CSP
// (`style-src 'self'; img-src 'self' data:; font-src 'self' data:`).

export const ATREIDES_PRESET = {
  id: 'atreides',
  name: 'Atreides',
  tagline: 'Charcoal slate, deep House Atreides pine-teal, burnished champagne-gold foil, and imperial charter hairlines.',
  swatches: ['#0b0c0d', '#1a3129', '#c4b08b'],
  assets: ['a-marcellus.woff2', 'a-inter.woff2', 'a-ibm-plex-mono.woff2'],
  sources: [
    {
      file: 'a-marcellus.woff2',
      license: 'OFL-1.1',
      sourceUrl: 'https://fonts.google.com/specimen/Marcellus',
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
  css: `/* Atreides — House Atreides & Caladan Imperial Charter codex */

@font-face {
  font-family: "A-Marcellus";
  src: url("./theme-assets/a-marcellus.woff2") format("woff2");
  font-weight: 400;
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
  /* Caladan Imperial Charter — pale vellum-stone, deep Atreides pine-teal & burnished antique gold */
  --light: #f3efe6;
  --lightgray: #d8cfc0;
  --gray: #5f6661;
  --darkgray: #252b28;
  --dark: #141716;
  --secondary: #876d3f;
  --tertiary: #1d4538;
  --highlight: rgba(135, 109, 63, 0.11);
  --textHighlight: rgba(196, 176, 139, 0.34);
  --titleFont: "A-Marcellus", Georgia, serif;
  --headerFont: "A-Marcellus", Georgia, serif;
  --bodyFont: "A-Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --codeFont: "A-IBMPlexMono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --at-bg-lift: #faf7f0;
  --at-sheet: rgba(249, 246, 239, 0.94);
  --at-sidebar: rgba(243, 239, 230, 0.9);
  --at-surface: #fbf9f4;
  --at-surface-alt: #ece6d9;
  --at-teal: #1d4538;
  --at-teal-tint: rgba(29, 69, 56, 0.08);
  --at-teal-banner: rgba(29, 69, 56, 0.075);
  --at-crimson: #7a342c;
  --at-crimson-pin: rgba(122, 52, 44, 0.22);
  --at-gold: #876d3f;
  --at-gold-bright: #a68852;
  --at-line: rgba(135, 109, 63, 0.26);
  --at-line-strong: rgba(135, 109, 63, 0.5);
  --at-shadow: 0 8px 28px rgba(20, 23, 22, 0.07);
  --at-glow: 0 0 0 1px rgba(135, 109, 63, 0.35), 0 10px 26px rgba(29, 69, 56, 0.1);
  --at-source: #1d4538;
  --at-step: #876d3f;
  --at-stage: #7a342c;
  --at-dest: #2c624e;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  /* House Atreides — very dark charcoal grey, deep Atreides pine-teal & burnished champagne gold */
  --light: #0b0c0d;
  --lightgray: #252826;
  --gray: #9fa4a0;
  --darkgray: #d3cec3;
  --dark: #e5ded0;
  --secondary: #c4b08b;
  --tertiary: #7ea394;
  --highlight: rgba(196, 176, 139, 0.13);
  --textHighlight: rgba(196, 176, 139, 0.24);

  --at-bg-lift: #161819;
  --at-sheet: rgba(17, 19, 20, 0.92);
  --at-sidebar: rgba(15, 17, 18, 0.9);
  --at-surface: #111314;
  --at-surface-alt: #171a1b;
  --at-teal: #1a3129;
  --at-teal-tint: rgba(26, 49, 41, 0.44);
  --at-teal-banner: rgba(21, 41, 34, 0.58);
  --at-crimson: #7a342c;
  --at-crimson-pin: rgba(122, 52, 44, 0.26);
  --at-gold: #c4b08b;
  --at-gold-bright: #e4d7bc;
  --at-line: rgba(196, 176, 139, 0.21);
  --at-line-strong: rgba(196, 176, 139, 0.42);
  --at-shadow: 0 12px 34px rgba(0, 0, 0, 0.52);
  --at-glow: 0 0 0 1px rgba(228, 215, 188, 0.38), 0 12px 30px rgba(0, 0, 0, 0.5);
  --at-source: #7ea394;
  --at-step: #c4b08b;
  --at-stage: #b9695e;
  --at-dest: #5f9e85;
}

html,
body {
  background-color: var(--light);
}

body {
  min-height: 100vh;
  font-size: 1rem;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
  /* Subdued Atreides charcoal field with ceremonial pine-teal banner & faint oxblood/gold pinstripes */
  background-image:
    radial-gradient(ellipse 72% 44rem at 22% 0%, var(--at-bg-lift), transparent 72%),
    radial-gradient(ellipse 46% 36rem at 82% 10%, var(--at-teal-banner), transparent 74%),
    linear-gradient(
      90deg,
      transparent 0%,
      transparent 66%,
      var(--at-crimson-pin) 66%,
      var(--at-crimson-pin) calc(66% + 1.5px),
      transparent calc(66% + 1.5px),
      transparent calc(66% + 9px),
      var(--at-line) calc(66% + 9px),
      var(--at-line) calc(66% + 10px),
      var(--at-teal-banner) calc(66% + 10px),
      var(--at-teal-banner) calc(92% - 10px),
      var(--at-line) calc(92% - 10px),
      var(--at-line) calc(92% - 9px),
      transparent calc(92% - 9px),
      transparent calc(92% - 1.5px),
      var(--at-crimson-pin) calc(92% - 1.5px),
      var(--at-crimson-pin) 92%,
      transparent 92%
    );
  background-attachment: fixed;
}

/* Quiet House Atreides heraldic top trim */
body::before {
  content: "";
  position: fixed;
  inset: 0 0 auto;
  height: 2px;
  z-index: 60;
  pointer-events: none;
  background: linear-gradient(
    90deg,
    #1b342b 0%,
    rgba(122, 52, 44, 0.58) 18%,
    var(--at-gold) 50%,
    rgba(122, 52, 44, 0.58) 82%,
    #1b342b 100%
  );
}

::selection {
  color: var(--light);
  background: var(--at-gold);
}

@keyframes at-charter-reveal {
  from {
    opacity: 0;
    transform: translateY(7px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}

@keyframes at-seal-turn {
  from {
    opacity: 0;
    transform: rotate(-48deg) scale(0.78);
  }
  to {
    opacity: 1;
    transform: rotate(0deg) scale(1);
  }
}

/* Architectural charter reading sheet */
.page > #quartz-body .center {
  box-sizing: border-box;
  position: relative;
  background:
    linear-gradient(var(--at-gold) 0 0) top left / 2.4rem 1px no-repeat,
    linear-gradient(var(--at-gold) 0 0) bottom right / 2.4rem 1px no-repeat,
    var(--at-sheet);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  margin-block: 1.1rem;
  padding: 1.45rem 2.35rem 3rem;
  box-shadow: var(--at-shadow);
  backdrop-filter: blur(10px);
  -webkit-backdrop-filter: blur(10px);
}

.page > #quartz-body .page-header {
  margin-top: 0.35rem;
}

.page > #quartz-body .center > .page-header,
.page > #quartz-body .center > article {
  animation: at-charter-reveal 0.45s cubic-bezier(0.22, 1, 0.36, 1) both;
}

.page > #quartz-body .center > article {
  animation-delay: 0.05s;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background: var(--at-sidebar);
    border: 1px solid var(--at-line);
    border-radius: 2px;
    margin-block: 1.1rem;
    top: 1.1rem;
    height: calc(100vh - 2.2rem);
    box-shadow: var(--at-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (min-width: 1201px) {
  .page > #quartz-body .sidebar.right {
    background: var(--at-sidebar);
    border: 1px solid var(--at-line);
    border-radius: 2px;
    margin-block: 1.1rem;
    top: 1.1rem;
    height: calc(100vh - 2.2rem);
    box-shadow: var(--at-shadow);
    backdrop-filter: blur(10px);
    -webkit-backdrop-filter: blur(10px);
  }
}

@media all and (max-width: 1200px) {
  .page > #quartz-body .sidebar.right {
    background: var(--at-sidebar);
    border: 1px solid var(--at-line);
    border-radius: 2px;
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
    border-bottom: 1px solid var(--at-line);
    padding-inline: 0.9rem;
  }
  .page > #quartz-body .center {
    margin-block: 0.75rem;
    padding: 1.05rem 1.15rem 2.2rem;
  }
  .explorer .explorer-content {
    background-color: var(--light);
  }
}

/* Engraved Imperial Charter typography */
.page-title {
  font-family: var(--titleFont);
  font-size: 1.38rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
}

.page-title a {
  color: var(--dark);
  transition: color 0.28s ease;
}

.page-title a:hover {
  color: var(--at-gold-bright);
}

.article-title {
  font-family: var(--headerFont);
  font-size: clamp(1.95rem, 3.3vw, 2.55rem);
  font-weight: 400;
  letter-spacing: -0.015em;
  line-height: 1.14;
  color: var(--dark);
  padding-bottom: 0.85rem;
  border-bottom: 1px solid var(--at-line);
  position: relative;
}

/* Pinpoint circular terminal node on the article header rule */
.article-title::after {
  content: "";
  position: absolute;
  left: 0;
  bottom: -3px;
  width: 5px;
  height: 5px;
  border-radius: 50%;
  background: var(--at-gold-bright);
  box-shadow: 0 0 0 3px var(--highlight);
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
  position: relative;
  font-size: 1.52rem;
  padding-bottom: 0.35rem;
  border-bottom: 1px solid var(--at-line);
}

article h2::after {
  content: "";
  position: absolute;
  right: 0;
  bottom: -2.5px;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  background: var(--at-gold);
  opacity: 0.72;
}

article h3 {
  color: var(--secondary);
}

hr {
  position: relative;
  overflow: visible;
  height: 1px;
  border: 0;
  margin: 2.4rem auto;
  background: linear-gradient(90deg, transparent, var(--at-line-strong) 24%, var(--at-line-strong) 76%, transparent);
}

hr::after {
  content: "";
  position: absolute;
  top: -2px;
  left: 50%;
  width: 5px;
  height: 5px;
  margin-left: -2.5px;
  border-radius: 50%;
  background: var(--at-gold-bright);
  box-shadow: 0 0 0 3px var(--light);
}

blockquote,
.transclude {
  background: var(--at-teal-tint);
  border-left: 2px solid var(--at-gold);
  border-top: 1px solid var(--at-line);
  border-right: 1px solid var(--at-line);
  border-bottom: 1px solid var(--at-line);
  border-radius: 0 2px 2px 0;
  padding: 0.85rem 1.2rem;
  margin: 1.25rem 0;
}

.callout {
  background-color: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
}

code {
  background: var(--at-surface-alt);
  border: 1px solid var(--at-line);
  color: var(--dark);
  font-size: 0.84em;
  padding: 0.08rem 0.34rem;
  border-radius: 2px;
}

pre {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
}

pre code {
  border: 0;
  background: transparent;
}

article table {
  border-collapse: collapse;
  border: 1px solid var(--at-line);
  background: var(--at-surface);
}

article table th {
  font-family: var(--codeFont);
  font-size: 0.76rem;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.14em;
  color: var(--at-gold);
  background: var(--at-surface-alt);
  border-bottom: 1px solid var(--at-line-strong);
}

article table td {
  border-bottom: 1px solid var(--at-line);
}

/* Smooth centered champagne-gold underline sweep on links */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  color: var(--secondary);
  font-weight: 500;
  background-image: linear-gradient(90deg, transparent, var(--at-gold-bright) 20%, var(--at-gold-bright) 80%, transparent);
  background-position: 50% 100%;
  background-repeat: no-repeat;
  background-size: 0% 1px;
  padding-bottom: 1px;
  transition: color 0.25s ease, background-size 0.32s ease;
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--dark);
  background-size: 100% 1px;
}

a.internal.tag-link,
span.tag-link {
  font-family: var(--codeFont);
  font-size: 0.71rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  background: var(--at-teal-tint);
  border: 1px solid var(--at-line);
  color: var(--secondary);
  border-radius: 2px;
  padding: 0.18rem 0.56rem;
  transition: border-color 0.25s ease, color 0.25s ease, box-shadow 0.25s ease;
}

a.internal.tag-link:hover {
  border-color: var(--at-gold-bright);
  color: var(--dark);
  box-shadow: 0 0 12px var(--highlight);
}

/* Search & Darkmode */
.search > .search-button {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  font-family: var(--codeFont);
  font-size: 0.78rem;
  letter-spacing: 0.08em;
  transition: border-color 0.25s ease, box-shadow 0.25s ease;
}

.search > .search-button:hover {
  border-color: var(--at-gold-bright);
  box-shadow: var(--at-glow);
}

.search > .search-container .search-prompt,
.search > .search-container .search-bar {
  background: var(--at-surface);
  color: var(--dark);
  border-color: var(--at-line-strong);
  border-radius: 2px;
}

.darkmode svg {
  fill: var(--gray);
  transition: fill 0.25s ease, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

.darkmode:hover svg {
  fill: var(--at-gold-bright);
  transform: rotate(24deg) scale(1.1);
}

:root .darkmode > .dayIcon,
:root[saved-theme="dark"] .darkmode > .nightIcon {
  animation: at-seal-turn 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}

/* Explorer, TOC & Backlinks — monospaced charter register headers */
button.desktop-explorer h2,
button.toc-header h3,
.backlinks > h3 {
  font-family: var(--codeFont);
  font-size: 0.72rem;
  font-weight: 400;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--at-gold);
}

.explorer-content ul li > a,
ul.toc-content.overflow > li > a,
.backlinks > ul.overflow > li > a {
  display: inline-block;
  border-radius: 2px;
  padding: 0.16rem 0.48rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: color 0.24s ease, background-color 0.24s ease, transform 0.22s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--at-gold-bright);
  background: var(--at-teal-tint);
  transform: translateX(3px);
}

.explorer-content ul li > a.active,
ul.toc-content.overflow > li > a.in-view {
  opacity: 1;
  color: var(--dark);
  font-weight: 500;
  background: var(--at-teal-tint);
  box-shadow: inset 2px 0 0 var(--at-gold-bright);
}

.explorer-content .folder-outer > ul {
  border-left: 1px solid var(--at-line);
}

.breadcrumb-container {
  font-family: var(--codeFont);
  font-size: 0.72rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--gray);
}

/* Note properties panel */
.note-properties,
.properties {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
}

/* Bases tables & archival cards */
.bases-view-tabs button {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  color: var(--darkgray);
  font-family: var(--codeFont);
  font-size: 0.74rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  transition: border-color 0.25s ease, box-shadow 0.25s ease, background-color 0.22s ease, color 0.22s ease;
}

.bases-view-tabs button:hover {
  border-color: var(--at-gold-bright);
  color: var(--dark);
  box-shadow: 0 0 12px var(--highlight);
}

.bases-view-tabs button.is-active {
  background: var(--at-teal);
  border-color: var(--at-gold);
  color: #f3efe6;
}

.bases-table {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  font-variant-numeric: tabular-nums;
}

.bases-table thead th {
  background: var(--at-surface-alt);
  color: var(--at-gold);
  font-family: var(--codeFont);
  font-size: 0.74rem;
  font-weight: 400;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  border-bottom: 1px solid var(--at-line-strong);
}

.bases-table tbody tr {
  transition: background-color 0.2s ease;
}

.bases-table tbody tr:hover {
  background-color: var(--at-teal-tint);
}

.bases-table-group-header td,
.bases-summary-row td {
  background: var(--at-surface-alt);
  color: var(--dark);
}

.bases-card {
  background:
    linear-gradient(var(--at-gold) 0 0) top left / 1.5rem 1px no-repeat,
    linear-gradient(var(--at-gold) 0 0) bottom right / 1.5rem 1px no-repeat,
    var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.12);
  transition: transform 0.26s cubic-bezier(0.22, 1, 0.36, 1), box-shadow 0.26s ease, border-color 0.25s ease;
}

.bases-card:hover {
  transform: translateY(-3px);
  border-color: var(--at-gold-bright);
  box-shadow: var(--at-glow);
}

.bases-card-title {
  font-family: var(--headerFont);
  font-weight: 400;
  font-size: 1.06rem;
  color: var(--dark);
}

.bases-card-label {
  font-family: var(--codeFont);
  font-size: 0.7rem;
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--gray);
}

/* Langscape Phonstats, LASH, Lexurgy & Interlinear Gloss plates */
.langscape-ps-root.is-embedded,
.langscape-lash-root,
.langscape-lsc-root {
  background:
    linear-gradient(var(--at-gold) 0 0) top left / 2rem 1px no-repeat,
    linear-gradient(var(--at-gold) 0 0) bottom right / 2rem 1px no-repeat,
    var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
  box-shadow: var(--at-shadow);
}

.langscape-view-header {
  border-bottom-color: var(--at-line);
}

.langscape-view-badge {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  background: var(--at-teal-tint);
  border-color: var(--at-line-strong);
  color: var(--at-gold);
}

.langscape-ps-summary {
  background: var(--at-surface-alt);
  border: 1px solid var(--at-line);
  border-radius: 2px;
}

.langscape-ps-summary-value {
  font-family: var(--headerFont);
  color: var(--dark);
}

.langscape-ps-summary-label,
.langscape-lash-pipeline-title {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.12em;
  color: var(--at-gold);
}

.langscape-ps-chart-card {
  background: var(--at-surface);
  border: 1px solid var(--at-line);
  border-radius: 2px;
}

.langscape-ps-pill {
  background: var(--at-surface);
  border-color: var(--at-line);
  border-radius: 2px;
  color: var(--darkgray);
}

.langscape-ps-pill.is-accent {
  border-color: var(--at-gold);
  color: var(--at-gold-bright);
  background: var(--at-teal-tint);
}

.langscape-view-tab,
.langscape-copy-btn,
.langscape-ps-toggle-btn,
.langscape-ps-select {
  background: var(--at-surface);
  border-color: var(--at-line);
  border-radius: 2px;
  color: var(--darkgray);
  font-family: var(--codeFont);
  font-size: 0.76rem;
  letter-spacing: 0.06em;
  transition: border-color 0.24s ease, box-shadow 0.24s ease, background-color 0.22s ease, color 0.22s ease;
}

.langscape-view-tab:hover,
.langscape-copy-btn:hover,
.langscape-ps-toggle-btn:hover {
  border-color: var(--at-gold-bright);
  color: var(--dark);
  box-shadow: 0 0 10px var(--highlight);
}

.langscape-view-tab.is-active,
.langscape-ps-toggle-btn.is-active {
  background: var(--at-teal);
  border-color: var(--at-gold);
  color: #f3efe6;
}

.langscape-ps-tooltip {
  background: var(--at-surface);
  border-color: var(--at-line-strong);
  border-radius: 2px;
  color: var(--darkgray);
  box-shadow: var(--at-glow);
}

.langscape-ps-table th {
  font-family: var(--codeFont);
  text-transform: uppercase;
  letter-spacing: 0.1em;
  background: var(--at-surface-alt);
  color: var(--at-gold);
  border-bottom-color: var(--at-line-strong);
}

.langscape-ps-table td {
  border-bottom-color: var(--at-line);
}

.langscape-lash-note {
  background: var(--at-surface-alt);
  border-bottom-color: var(--at-line);
}

.langscape-lash-block {
  background: var(--at-surface-alt);
  border-color: var(--at-line);
  border-radius: 2px;
  transition: border-color 0.24s ease, box-shadow 0.24s ease;
}

.langscape-lash-block:hover {
  border-color: var(--at-gold-bright);
  box-shadow: 0 0 12px var(--highlight);
}

.langscape-lash-block.is-source { border-left-color: var(--at-source); }
.langscape-lash-block.is-step { border-left-color: var(--at-step); }
.langscape-lash-block.is-stage { border-left-color: var(--at-stage); }
.langscape-lash-block.is-dest { border-left-color: var(--at-dest); }

.langscape-lash-chip {
  background: var(--at-surface);
  border-color: var(--at-line);
  border-radius: 2px;
  color: var(--dark);
  transition: border-color 0.24s ease, color 0.24s ease, box-shadow 0.24s ease;
}

a.langscape-lash-chip:hover {
  border-color: var(--at-gold-bright);
  color: var(--at-gold-bright);
  box-shadow: 0 0 10px var(--highlight);
}

.ling-gloss {
  border-left: 2px solid var(--at-line-strong);
  padding-left: 0.9rem;
}

.ling-gloss-number {
  font-family: var(--codeFont);
  color: var(--at-gold);
}

:focus-visible {
  outline: 1.5px solid var(--at-gold-bright);
  outline-offset: 3px;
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
};
