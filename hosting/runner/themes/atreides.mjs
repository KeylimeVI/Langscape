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
  swatches: ['#050607', '#1a3129', '#c4b08b'],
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
  --at-sidebar: rgba(243, 239, 230, 0.86);
  --at-surface: #fbf9f4;
  --at-surface-alt: #ece6d9;
  --at-teal: #1d4538;
  --at-teal-tint: rgba(29, 69, 56, 0.08);
  --at-teal-banner: rgba(29, 69, 56, 0.075);
  --at-gold: #876d3f;
  --at-gold-bright: #a68852;
  --at-gold-pin: rgba(135, 109, 63, 0.3);
  --at-gold-stream-near: rgba(135, 109, 63, 0.42);
  --at-gold-stream-far: rgba(135, 109, 63, 0.24);
  --at-link-glow: rgba(135, 109, 63, 0.24);
  --at-line: rgba(135, 109, 63, 0.26);
  --at-line-strong: rgba(135, 109, 63, 0.5);
  --at-shadow: 0 8px 28px rgba(20, 23, 22, 0.07);
  --at-glow: 0 0 0 1px rgba(135, 109, 63, 0.35), 0 10px 26px rgba(29, 69, 56, 0.1);
  --at-sand-floor: rgba(116, 110, 98, 0.06);
  --at-sand-glow: rgba(116, 110, 98, 0.085);
  --at-sand-glow-mid: rgba(102, 96, 86, 0.042);
  --at-sand-side: rgba(108, 102, 92, 0.052);
  --at-sand-veil-a1: rgba(112, 106, 95, 0.068);
  --at-sand-veil-a2: rgba(98, 92, 82, 0.054);
  --at-sand-veil-a3: rgba(116, 110, 98, 0.048);
  --at-sand-veil-a4: rgba(90, 85, 76, 0.04);
  --at-sand-veil-b1: rgba(120, 114, 102, 0.055);
  --at-sand-veil-b2: rgba(92, 87, 78, 0.042);
  --at-sand-veil-b3: rgba(106, 100, 90, 0.046);
  --at-dust-cloud: rgba(102, 96, 86, 0.052);
  --at-dust-cloud-deep: rgba(90, 85, 76, 0.058);
  --at-dust-wisp: rgba(116, 110, 98, 0.042);
  --at-dust-grain: rgba(90, 85, 76, 0.11);
  --at-dust-grain-mid: rgba(116, 110, 98, 0.09);
  --at-source: #1d4538;
  --at-step: #876d3f;
  --at-stage: #a68852;
  --at-dest: #2c624e;
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  /* House Atreides — very dark charcoal grey, deep Atreides pine-teal & burnished champagne gold */
  --light: #050607;
  --lightgray: #1b1e1d;
  --gray: #9fa4a0;
  --darkgray: #d3cec3;
  --dark: #e5ded0;
  --secondary: #c4b08b;
  --tertiary: #7ea394;
  --highlight: rgba(196, 176, 139, 0.13);
  --textHighlight: rgba(196, 176, 139, 0.24);

  --at-bg-lift: #090a0b;
  --at-sheet: rgba(10, 11, 12, 0.94);
  --at-sidebar: rgba(8, 9, 10, 0.84);
  --at-surface: #0a0b0c;
  --at-surface-alt: #0f1112;
  --at-teal: #1a3129;
  --at-teal-tint: rgba(26, 49, 41, 0.44);
  --at-teal-banner: rgba(21, 41, 34, 0.58);
  --at-gold: #c4b08b;
  --at-gold-bright: #e4d7bc;
  --at-gold-pin: rgba(196, 176, 139, 0.34);
  --at-gold-stream-near: rgba(228, 215, 188, 0.48);
  --at-gold-stream-far: rgba(196, 176, 139, 0.26);
  --at-link-glow: rgba(228, 215, 188, 0.32);
  --at-line: rgba(196, 176, 139, 0.21);
  --at-line-strong: rgba(196, 176, 139, 0.42);
  --at-shadow: 0 12px 34px rgba(0, 0, 0, 0.52);
  --at-glow: 0 0 0 1px rgba(228, 215, 188, 0.38), 0 12px 30px rgba(0, 0, 0, 0.5);
  --at-sand-floor: rgba(61, 59, 56, 0.08);
  --at-sand-glow: rgba(69, 67, 64, 0.095);
  --at-sand-glow-mid: rgba(44, 43, 41, 0.047);
  --at-sand-side: rgba(58, 57, 55, 0.063);
  --at-sand-veil-a1: rgba(74, 72, 69, 0.086);
  --at-sand-veil-a2: rgba(56, 55, 53, 0.07);
  --at-sand-veil-a3: rgba(70, 68, 65, 0.063);
  --at-sand-veil-a4: rgba(52, 51, 49, 0.055);
  --at-sand-veil-b1: rgba(78, 76, 72, 0.07);
  --at-sand-veil-b2: rgba(50, 49, 47, 0.055);
  --at-sand-veil-b3: rgba(68, 66, 63, 0.059);
  --at-dust-cloud: rgba(62, 60, 57, 0.07);
  --at-dust-cloud-deep: rgba(48, 47, 45, 0.08);
  --at-dust-wisp: rgba(76, 74, 70, 0.055);
  --at-dust-grain: rgba(90, 87, 81, 0.14);
  --at-dust-grain-mid: rgba(76, 74, 70, 0.11);
  --at-source: #7ea394;
  --at-step: #c4b08b;
  --at-stage: #e4d7bc;
  --at-dest: #5f9e85;
}

html,
body {
  background-color: var(--light);
  overflow-x: clip;
}

.page {
  position: relative;
  z-index: 1;
}

body {
  min-height: 100vh;
  font-size: 1rem;
  line-height: 1.72;
  -webkit-font-smoothing: antialiased;
  /* Deep Atreides charcoal field with subtle pine-teal & charcoal-ash wash */
  background-image:
    radial-gradient(ellipse 72% 46rem at 72% 0%, var(--at-bg-lift), var(--light) 52%, transparent 86%),
    radial-gradient(ellipse 42% 36rem at 16% 12%, var(--at-teal-banner), transparent 74%),
    radial-gradient(ellipse 82% 38rem at 28% 100%, var(--at-sand-floor), transparent 76%);
  background-attachment: fixed;
}

/* Unobtrusive dark charcoal-ash haze & drifting fine dust layers matching site/assets/site.css + sand.js */
@keyframes at-sand-veil-a {
  from { transform: translate3d(-3.5%, 1.5%, 0); }
  to { transform: translate3d(3.5%, -1.5%, 0); }
}

@keyframes at-sand-veil-b {
  from { transform: translate3d(3%, -1.2%, 0); }
  to { transform: translate3d(-3%, 1.8%, 0); }
}

.sand-haze,
canvas.sand-drift {
  position: fixed;
  inset: 0;
  z-index: 0;
  pointer-events: none;
}

canvas.sand-drift {
  display: block;
  width: 100%;
  height: 100%;
}

.sand-haze {
  overflow: hidden;
  background:
    radial-gradient(ellipse 96% 46% at 54% 104%, var(--at-sand-glow) 0%, var(--at-sand-glow-mid) 48%, transparent 76%),
    radial-gradient(ellipse 68% 36% at 14% 64%, var(--at-sand-side) 0%, transparent 72%);
}

.sand-haze::before,
.sand-haze::after {
  content: "";
  position: absolute;
  inset: -24%;
  pointer-events: none;
  will-change: transform;
}

.sand-haze::before {
  background:
    radial-gradient(ellipse 60% 28% at 24% 72%, var(--at-sand-veil-a1) 0%, transparent 70%),
    radial-gradient(ellipse 52% 24% at 76% 34%, var(--at-sand-veil-a2) 0%, transparent 72%),
    linear-gradient(104deg, transparent 10%, var(--at-sand-veil-a3) 36%, transparent 55%, var(--at-sand-veil-a4) 74%, transparent 94%);
  animation: at-sand-veil-a 52s ease-in-out infinite alternate;
}

.sand-haze::after {
  background:
    radial-gradient(ellipse 56% 26% at 68% 82%, var(--at-sand-veil-b1) 0%, transparent 68%),
    radial-gradient(ellipse 50% 24% at 20% 28%, var(--at-sand-veil-b2) 0%, transparent 70%),
    linear-gradient(112deg, transparent 16%, var(--at-sand-veil-b3) 46%, transparent 72%);
  animation: at-sand-veil-b 78s ease-in-out infinite alternate;
}

/* Animated Atreides gold lines streaming down the outsides of the pine-teal banner
   at two distances and two speeds, locked to the left panel's exact coordinate frame. */
@keyframes at-banner-fall-near {
  from { background-position: 12px 0, 404px 140px; }
  to { background-position: 12px 280px, 404px 420px; }
}

@keyframes at-banner-fall-far {
  from { background-position: 3px 90px, 413px 240px; }
  to { background-position: 3px 450px, 413px 600px; }
}

@media all and (min-width: 801px) {
  .page > #quartz-body {
    position: relative;
    min-height: 100vh;
    padding: 0 4rem 0 3rem;
    column-gap: 3.5rem;
  }

  .page > #quartz-body > * {
    position: relative;
    z-index: 1;
  }

  /* Ceremonial pine-teal banner centered behind the 320px left panel (left: 48px..368px, center: 208px).
     Total banner spans 20px..396px (width 376px, center 208px), teal fill spans 30px..386px (18px wider on each side). */
  .page > #quartz-body::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 20px;
    width: 376px;
    z-index: 0;
    pointer-events: none;
    background: linear-gradient(
      90deg,
      var(--at-gold-pin) 0px,
      var(--at-gold-pin) 1.5px,
      transparent 1.5px,
      transparent 9px,
      var(--at-line) 9px,
      var(--at-line) 10px,
      var(--at-teal-banner) 10px,
      var(--at-teal-banner) 366px,
      var(--at-line) 366px,
      var(--at-line) 367px,
      transparent 367px,
      transparent 374.5px,
      var(--at-gold-pin) 374.5px,
      var(--at-gold-pin) 376px
    );
  }

  .page::before {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 420px;
    z-index: 0;
    pointer-events: none;
    background-image:
      linear-gradient(180deg, transparent 0%, var(--at-gold-stream-near) 18%, transparent 38%, transparent 62%, var(--at-gold-stream-near) 78%, transparent 94%),
      linear-gradient(180deg, transparent 0%, var(--at-gold-stream-near) 16%, transparent 34%, transparent 58%, var(--at-gold-stream-near) 74%, transparent 92%);
    background-repeat: repeat-y;
    background-size: 1px 280px, 1px 280px;
    background-position: 12px 0, 404px 140px;
    animation: at-banner-fall-near 9.5s linear infinite;
  }

  .page::after {
    content: "";
    position: absolute;
    top: 0;
    bottom: 0;
    left: 0;
    width: 420px;
    z-index: 0;
    pointer-events: none;
    background-image:
      linear-gradient(180deg, transparent 0%, var(--at-gold-stream-far) 14%, transparent 32%, transparent 66%, var(--at-gold-stream-far) 82%, transparent 96%),
      linear-gradient(180deg, transparent 0%, var(--at-gold-stream-far) 18%, transparent 36%, transparent 64%, var(--at-gold-stream-far) 78%, transparent 94%);
    background-repeat: repeat-y;
    background-size: 1px 360px, 1px 360px;
    background-position: 3px 90px, 413px 240px;
    animation: at-banner-fall-far 17.5s linear infinite;
  }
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
    var(--at-teal) 0%,
    var(--at-gold) 22%,
    var(--at-gold-bright) 50%,
    var(--at-gold) 78%,
    var(--at-teal) 100%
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

@media all and (max-width: 800px) {
  body {
    background-image:
      radial-gradient(ellipse 80% 34rem at 50% 0%, var(--at-teal-banner), transparent 72%),
      radial-gradient(ellipse 72% 44rem at 50% 24%, var(--at-bg-lift), transparent 74%);
  }
  .page::before,
  .page::after,
  .page > #quartz-body::before {
    display: none;
  }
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
  position: relative;
  display: inline-block;
  color: var(--dark);
  transition: color 0.28s ease;
}

.page-title a::after,
.langscape-watermark::after,
.breadcrumb-container a::after {
  content: "";
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: 0;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(90deg, transparent, var(--at-gold-bright), transparent) center / 100% 1px no-repeat,
    radial-gradient(ellipse 48% 100% at 50% 50%, var(--at-link-glow) 0%, transparent 100%);
  transition: width 0.35s ease;
}

.page-title a:is(:hover, :focus-visible),
.langscape-watermark:is(:hover, :focus-visible),
.breadcrumb-container a:is(:hover, :focus-visible) {
  color: var(--at-gold-bright);
  text-decoration: none;
}

.page-title a:is(:hover, :focus-visible)::after,
.langscape-watermark:is(:hover, :focus-visible)::after,
.breadcrumb-container a:is(:hover, :focus-visible)::after {
  width: 100%;
}

.langscape-watermark,
.breadcrumb-container a {
  position: relative;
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

/* Smooth centered champagne-gold hairline + radial glow hover effect on links */
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]) {
  position: relative;
  color: var(--secondary);
  font-weight: 500;
  text-decoration: none;
  transition: color 0.28s ease;
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"])::after {
  content: "";
  position: absolute;
  bottom: -2px;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: 0;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(90deg, transparent, var(--at-gold-bright), transparent) center / 100% 1px no-repeat,
    radial-gradient(ellipse 48% 100% at 50% 50%, var(--at-link-glow) 0%, transparent 100%);
  transition: width 0.35s ease;
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):hover,
article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):focus-visible {
  color: var(--at-gold-bright);
}

article a:not(.tag-link):not(.bases-card-link):not(.langscape-lash-chip):not([role="anchor"]):is(:hover, :focus-visible)::after {
  width: 100%;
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
  position: relative;
  display: inline-block;
  border-radius: 2px;
  padding: 0.16rem 0.48rem;
  color: var(--darkgray);
  opacity: 0.88;
  transition: color 0.24s ease, background-color 0.24s ease, transform 0.22s ease;
}

.explorer-content ul li > a::after,
ul.toc-content.overflow > li > a::after,
.backlinks > ul.overflow > li > a::after {
  content: "";
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  margin-inline: auto;
  width: 0;
  height: 3px;
  pointer-events: none;
  background:
    linear-gradient(90deg, transparent, var(--at-gold-bright), transparent) center / 100% 1px no-repeat,
    radial-gradient(ellipse 48% 100% at 50% 50%, var(--at-link-glow) 0%, transparent 100%);
  transition: width 0.35s ease;
}

.explorer-content ul li > a:hover,
ul.toc-content.overflow > li > a:hover,
.backlinks > ul.overflow > li > a:hover {
  opacity: 1;
  color: var(--at-gold-bright);
  background: var(--at-teal-tint);
}

.explorer-content ul li > a:is(:hover, :focus-visible)::after,
ul.toc-content.overflow > li > a:is(:hover, :focus-visible)::after,
.backlinks > ul.overflow > li > a:is(:hover, :focus-visible)::after {
  width: 100%;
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
  .sand-haze::before,
  .sand-haze::after {
    animation: none !important;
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
  script: `(function initAtreidesSandDrift() {
  if (window.__langscapeSandDriftInit) return;
  function ensureLayers() {
    if (!document.body) return null;
    let haze = document.querySelector('.sand-haze');
    if (!haze) {
      haze = document.createElement('div');
      haze.className = 'sand-haze';
      haze.setAttribute('aria-hidden', 'true');
      document.body.prepend(haze);
    }
    let canvas = document.querySelector('canvas.sand-drift');
    if (!canvas) {
      canvas = document.createElement('canvas');
      canvas.className = 'sand-drift';
      canvas.setAttribute('aria-hidden', 'true');
      haze.after(canvas);
    }
    return canvas;
  }
  let canvas = ensureLayers();
  if (!canvas) return;
  let ctx = canvas.getContext('2d');
  if (!ctx) return;
  window.__langscapeSandDriftInit = true;
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const DARK_PAL = [[48,47,45],[62,60,57],[76,74,70],[90,87,81]];
  const LIGHT_PAL = [[116,110,98],[102,96,86],[128,121,108],[90,85,76]];
  const WIND = -0.13, WC = Math.cos(WIND), WS = Math.sin(WIND);
  function mkCloud(rgb, k) {
    const c = document.createElement('canvas'); c.width = 128; c.height = 128;
    const g = c.getContext('2d');
    if (g) {
      const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64);
      gr.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + k + ')');
      gr.addColorStop(0.35, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (k * 0.42).toFixed(3) + ')');
      gr.addColorStop(0.7, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (k * 0.095).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 128, 128);
    }
    return c;
  }
  function mkStreak(rgb, k) {
    const c = document.createElement('canvas'); c.width = 96; c.height = 24;
    const g = c.getContext('2d');
    if (g) {
      g.save(); g.translate(48, 12); g.scale(4, 1);
      const gr = g.createRadialGradient(0, 0, 0, 0, 0, 12);
      gr.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + k + ')');
      gr.addColorStop(0.45, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (k * 0.36).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
      g.fillStyle = gr; g.beginPath(); g.arc(0, 0, 12, 0, Math.PI * 2); g.fill();
      g.restore();
    }
    return c;
  }
  function mkGrain(rgb, k) {
    const c = document.createElement('canvas'); c.width = 16; c.height = 16;
    const g = c.getContext('2d');
    if (g) {
      const gr = g.createRadialGradient(8, 8, 0, 8, 8, 8);
      gr.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + k + ')');
      gr.addColorStop(0.4, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (k * 0.35).toFixed(3) + ')');
      gr.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
      g.fillStyle = gr; g.fillRect(0, 0, 16, 16);
    }
    return c;
  }
  const sprites = {
    dark: {
      cloud: DARK_PAL.slice(0, 3).map((c) => mkCloud(c, 0.85)),
      streak: DARK_PAL.slice(1, 4).map((c) => mkStreak(c, 0.9)),
      grain: DARK_PAL.map((c) => mkGrain(c, 0.92)),
    },
    light: {
      cloud: LIGHT_PAL.slice(0, 3).map((c) => mkCloud(c, 0.78)),
      streak: LIGHT_PAL.slice(1, 4).map((c) => mkStreak(c, 0.82)),
      grain: LIGHT_PAL.map((c) => mkGrain(c, 0.85)),
    },
  };
  let w = 0, h = 0, clouds = [], wisps = [], grains = [], raf = 0, last = 0, t = 0, scrollY = window.scrollY || 0;
  const rnd = (a, b) => a + Math.random() * (b - a);
  const wrap = (v, lo, hi) => (v > hi ? lo + ((v - hi) % (hi - lo)) : v < lo ? hi - ((lo - v) % (hi - lo)) : v);
  const by = (pad) => -pad + (Math.random() < 0.6 ? Math.pow(Math.random(), 0.74) : Math.random()) * (h + pad * 2);
  function populate() {
    const area = Math.max(1, w * h);
    const cc = Math.round(Math.min(44, Math.max(18, area / 40000)));
    const wc = Math.round(Math.min(36, Math.max(14, w / 46)));
    const gc = Math.round(Math.min(420, Math.max(160, area / 4500)));
    clouds = Array.from({ length: cc }, () => ({
      x: rnd(-160, w + 160), y: by(160), rx: rnd(75, 190), ry: rnd(36, 92),
      s: rnd(6, 15), a: rnd(0.02, 0.046), ph: rnd(0, 6.28), pf: rnd(0.11, 0.24),
      wf: rnd(0.09, 0.2), wa: rnd(1.8, 4.5), px: 0.09, ci: (Math.random() * 3) | 0,
    }));
    wisps = Array.from({ length: wc }, () => {
      const life = rnd(7.5, 14);
      return {
        x: rnd(-140, w + 140), y: by(140), len: rnd(64, 165), th: rnd(5, 13),
        s: rnd(22, 46), a: rnd(0.02, 0.048), age: rnd(0, life), life, tilt: WIND + rnd(-0.04, 0.04),
        wf: rnd(0.18, 0.36), wa: rnd(3, 7.5), ph: rnd(0, 6.28), px: 0.14, ci: (Math.random() * 3) | 0,
      };
    });
    grains = Array.from({ length: gc }, () => {
      const mid = Math.random() < 0.36;
      return {
        x: rnd(-40, w + 40), y: by(40), r: mid ? rnd(0.95, 1.55) : rnd(0.6, 1.1),
        st: mid ? rnd(1.25, 1.75) : rnd(1, 1.25), s: mid ? rnd(13, 27) : rnd(5, 12.5),
        a: mid ? rnd(0.042, 0.084) : rnd(0.022, 0.056),
        ci: mid ? (1 + ((Math.random() * 3) | 0)) : ((Math.random() * 3) | 0),
        ph: rnd(0, 6.28), tf: rnd(0.22, 0.62), wf: rnd(0.16, 0.4), wa: mid ? rnd(2.2, 5.8) : rnd(0.9, 2.4),
        px: mid ? 0.13 : 0.06,
      };
    });
  }
  function resize() {
    if (!canvas.isConnected) {
      const next = ensureLayers();
      if (!next) return;
      canvas = next;
      ctx = canvas.getContext('2d');
      if (!ctx) return;
    }
    w = window.innerWidth; h = window.innerHeight;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.floor(w * dpr)); canvas.height = Math.max(1, Math.floor(h * dpr));
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    populate();
    if (motion.matches) draw(0);
  }
  function draw(dt) {
    if (!canvas.isConnected) {
      resize();
      if (!canvas.isConnected || !ctx) return;
    }
    t += dt;
    ctx.clearRect(0, 0, w, h);
    const light = document.documentElement.getAttribute('saved-theme') === 'light' || document.documentElement.getAttribute('data-theme') === 'light';
    const sp = light ? sprites.light : sprites.dark;
    const scale = light ? 0.72 : 1;
    const gust = 1 + 0.3 * Math.sin(t * 0.22) + 0.16 * Math.sin(t * 0.095 + 1.8);
    const wb = 0.85 + 0.25 * gust;
    for (let i = 0; i < clouds.length; i++) {
      const m = clouds[i];
      if (dt > 0) {
        const v = m.s * (0.72 + 0.28 * gust);
        m.x = wrap(m.x + v * WC * dt, -160, w + 160);
        m.y = wrap(m.y + (v * WS + Math.sin(t * m.wf + m.ph) * m.wa) * dt, -160, h + 160);
      }
      const py = wrap(m.y - scrollY * m.px, -160, h + 160);
      ctx.save();
      ctx.globalAlpha = m.a * scale * (0.72 + 0.28 * Math.sin(t * m.pf + m.ph));
      ctx.translate(m.x, py); ctx.rotate(WIND);
      ctx.drawImage(sp.cloud[m.ci], -m.rx, -m.ry, m.rx * 2, m.ry * 2);
      ctx.restore();
    }
    for (let i = 0; i < wisps.length; i++) {
      const s = wisps[i];
      if (dt > 0) {
        s.age += dt;
        if (s.age >= s.life) { s.age = 0; s.x = rnd(-140, w * 0.65); s.y = by(140); }
        else {
          const v = s.s * gust;
          s.x = wrap(s.x + v * Math.cos(s.tilt) * dt, -140, w + 140);
          s.y = wrap(s.y + (v * Math.sin(s.tilt) + Math.sin(t * s.wf + s.ph) * s.wa) * dt, -140, h + 140);
        }
      }
      const alpha = s.a * scale * Math.sin((s.age / s.life) * Math.PI) * wb;
      if (alpha < 0.003) continue;
      const py = wrap(s.y - scrollY * s.px, -140, h + 140);
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(s.x, py); ctx.rotate(s.tilt);
      ctx.drawImage(sp.streak[s.ci], -s.len * 0.5, -s.th * 0.5, s.len, s.th);
      ctx.restore();
    }
    for (let i = 0; i < grains.length; i++) {
      const p = grains[i];
      if (dt > 0) {
        const v = p.s * gust;
        p.x = wrap(p.x + v * WC * dt, -40, w + 40);
        p.y = wrap(p.y + (v * WS + Math.sin(t * p.wf + p.ph) * p.wa) * dt, -40, h + 40);
      }
      const py = wrap(p.y - scrollY * p.px, -40, h + 40);
      ctx.globalAlpha = p.a * scale * (0.68 + 0.32 * Math.sin(t * p.tf + p.ph));
      const rw = p.r * p.st, rh = p.r;
      ctx.drawImage(sp.grain[p.ci], p.x - rw, py - rh, rw * 2, rh * 2);
    }
    ctx.globalAlpha = 1;
  }
  function tick(now) {
    if (document.hidden || motion.matches) { raf = 0; return; }
    const dt = last ? Math.min((now - last) / 1000, 0.05) : 0.016;
    last = now; draw(dt); raf = requestAnimationFrame(tick);
  }
  function start() {
    if (motion.matches) { if (raf) cancelAnimationFrame(raf); raf = 0; draw(0); return; }
    if (!raf && !document.hidden) { last = 0; raf = requestAnimationFrame(tick); }
  }
  let timer = 0;
  window.addEventListener('resize', () => { clearTimeout(timer); timer = setTimeout(resize, 160); }, { passive: true });
  window.addEventListener('scroll', () => { scrollY = window.scrollY || 0; if (motion.matches) draw(0); }, { passive: true });
  document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else start(); });
  document.addEventListener('nav', () => { resize(); start(); });
  motion.addEventListener('change', start);
  resize(); start();
})();
`,
};
