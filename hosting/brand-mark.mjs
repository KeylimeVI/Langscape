// Shared outline Langscape lam-alif brand mark and Atreides UI hover motifs
// for api.langscape.dev pages (/publish, /catalogue, /auth, /billing, /privacy, /terms).

export const LAM_ALIF_PATH =
  'M35.591,46.901c1.368,5.273,1.982,9.894,1.846,13.856c-0.217,5.329-0.793,8.281-1.723,8.856' +
  'c-1.2,0.792-5.794,1.585-13.773,2.376c-7.653,0.766-11.562,1.08-11.726,0.943l1.599-11.849' +
  'c1.366-0.218,2.65-0.464,3.854-0.737c2.706-0.792,4.619-1.681,5.741-2.665' +
  'c4.263-3.909,6.942-7.146,8.036-9.717c-2.214-4.264-4.812-7.995-7.79-11.19' +
  'c-3.28-3.471-6.273-6.205-8.979-8.202l-1.926,2.337c-0.492,0-2.296-1.461-5.412-4.386' +
  'c-3.5-3.252-5.275-5.589-5.33-7.011c-0.083-1.201,0.621-3.457,2.112-6.763' +
  'c1.488-3.309,2.767-5.043,3.833-5.208c1.148-0.135,3.539,1.641,7.175,5.331' +
  'c3.198,3.36,5.889,6.573,8.076,9.633c1.148,1.614,3.348,5.166,6.601,10.659' +
  'c2.87,4.837,4.442,7.53,4.713,8.077c0.63-1.612,1.341-5.725,2.136-12.34' +
  'c0.271-7.326-0.044-14.227-0.944-20.704l1.884-2.337c1.587-1.914,2.94-3.867,4.059-5.862' +
  'l2.215,4.141l7.832,8.322l-7.257,9.264l-1.806-1.065c0,4.566-0.531,9.825-1.599,15.784' +
  'C38.519,39.289,37.367,42.772,35.591,46.901z' +
  ' M23.007,61.004l9.716-1.395l0.453-1.803c0.135-0.657,0.093-1.73-0.124-3.218' +
  'c-0.221-1.491-0.536-2.236-0.944-2.236c-0.354,0-0.91,0.465-1.66,1.395' +
  'c-0.751,0.93-1.236,1.491-1.455,1.68C27.844,56.576,25.848,58.436,23.007,61.004z';

export function lamAlifSvg({ className = 'brand-mark', width = 18, height = 26, strokeWidth = 2.6 } = {}) {
  return (
    `<svg class="${className}" viewBox="-1.5 -1.5 52.696 75.965" width="${width}" height="${height}" ` +
    `fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linejoin="round" aria-hidden="true">` +
    `<path d="${LAM_ALIF_PATH}"/></svg>`
  );
}

// Shared Atreides gold-hairline + radial-glow link hover effect (reused from site/assets/site.css).
export const ATREIDES_LINK_HOVER_CSS = `
.at-link {
  position: relative;
  text-decoration: none;
  transition: color 0.28s ease;
}
.at-link::after {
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
    linear-gradient(90deg, transparent, var(--gold-bright, #e4d7bc), transparent) center / 100% 1px no-repeat,
    radial-gradient(ellipse 48% 100% at 50% 50%, rgba(228, 215, 188, 0.34) 0%, transparent 100%);
  transition: width 0.35s ease;
}
.at-link:is(:hover, :focus-visible) {
  color: var(--gold-bright, #e4d7bc);
  text-decoration: none;
}
.at-link:is(:hover, :focus-visible)::after {
  width: 100%;
}
`;

// Shared large-button orbital gold-line & corner loading-spinner 3/4-circle hover animation.
// Unhovered: completely invisible. Hovered: inner & outer rectangular gold tracks emerge
// and orbit clockwise at two speeds around the button perimeter, smoothly fading out/in
// through the top-left & bottom-right 3/4 corner circles via dual radial masks; corner arcs
// sweep clockwise into place like a loading spinner with ends hovering clear of button edges.
export const ATREIDES_ORBIT_BTN_CSS = `
.at-orbit-btn {
  position: relative;
  isolation: isolate;
  overflow: visible;
}
.at-orbit-fx {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: -1;
  overflow: visible;
}
.at-orbit-tracks {
  position: absolute;
  inset: -24px;
  pointer-events: none;
  opacity: 0;
  transform: scale(0.97, 0.92);
  will-change: transform, opacity;
  transition:
    opacity 0.73s ease,
    transform 0.85s cubic-bezier(0.25, 0.1, 0.25, 1);
  mask-image:
    radial-gradient(circle 20px at 24px 24px, transparent 0%, transparent 62%, #000 100%),
    radial-gradient(circle 20px at calc(100% - 24px) calc(100% - 24px), transparent 0%, transparent 62%, #000 100%);
  mask-composite: intersect;
  -webkit-mask-image:
    radial-gradient(circle 20px at 24px 24px, transparent 0%, transparent 62%, #000 100%),
    radial-gradient(circle 20px at calc(100% - 24px) calc(100% - 24px), transparent 0%, transparent 62%, #000 100%);
  -webkit-mask-composite: source-in;
}
.at-orbit-track {
  position: absolute;
  fill: none;
  overflow: visible;
}
.at-orbit-track-inner {
  inset: 21px;
  width: calc(100% - 42px);
  height: calc(100% - 42px);
}
.at-orbit-track-outer {
  inset: 18.5px;
  width: calc(100% - 37px);
  height: calc(100% - 37px);
}
.at-orbit-track-inner rect {
  stroke: var(--gold-bright, #e4d7bc);
  stroke-width: 1.05px;
  stroke-linecap: round;
}
.at-orbit-track-inner .at-orbit-main { stroke-dasharray: 22 28; stroke-dashoffset: -1.5; opacity: 0.86; }
.at-orbit-track-inner .at-orbit-trail-1 { stroke-dasharray: 0.5 49.5; stroke-dashoffset: -0.1; opacity: 0.56; }
.at-orbit-track-inner .at-orbit-trail-2 { stroke-dasharray: 0.25 49.75; stroke-dashoffset: -48.85; opacity: 0.34; }
.at-orbit-track-inner .at-orbit-trail-3 { stroke-dasharray: 0.05 49.95; stroke-dashoffset: -47.7; opacity: 0.16; }
.at-orbit-track-outer rect {
  stroke: var(--gold-companion, #c9aa58);
  stroke-width: 0.7px;
  stroke-linecap: round;
}
.at-orbit-track-outer .at-orbit-main { stroke-dasharray: 12 38; stroke-dashoffset: -6.5; opacity: 0.78; }
.at-orbit-track-outer .at-orbit-trail-1 { stroke-dasharray: 0.45 49.55; stroke-dashoffset: -5.15; opacity: 0.52; }
.at-orbit-track-outer .at-orbit-trail-2 { stroke-dasharray: 0.22 49.78; stroke-dashoffset: -3.93; opacity: 0.31; }
.at-orbit-track-outer .at-orbit-trail-3 { stroke-dasharray: 0.05 49.95; stroke-dashoffset: -2.78; opacity: 0.15; }
.at-orbit-corner {
  position: absolute;
  width: 40px;
  height: 40px;
  overflow: visible;
  pointer-events: none;
}
.at-orbit-corner-tl {
  top: -20px;
  left: -20px;
  clip-path: polygon(0 0, 100% 0, 100% 50%, 50% 50%, 50% 100%, 0 100%);
}
.at-orbit-corner-br {
  bottom: -20px;
  right: -20px;
  clip-path: polygon(50% 0, 100% 0, 100% 100%, 0 100%, 0 50%, 50% 50%);
}
.at-orbit-arc {
  fill: none;
  stroke: var(--gold-bright, #e4d7bc);
  stroke-width: 1.05;
  stroke-linecap: round;
  stroke-dasharray: 64 100;
  stroke-dashoffset: 47;
  opacity: 0;
  filter: drop-shadow(0 0 1.5px rgba(228, 215, 188, 0.35));
  transition: opacity 0.42s ease;
}
.at-orbit-arc-outer {
  fill: none;
  stroke: var(--gold-companion, #c9aa58);
  stroke-width: 0.7;
  stroke-linecap: round;
  stroke-dasharray: 54 100;
  stroke-dashoffset: 37;
  opacity: 0;
  filter: drop-shadow(0 0 1.5px rgba(201, 170, 88, 0.28));
  transition: opacity 0.42s ease;
}
.at-orbit-corner-tl :is(.at-orbit-arc, .at-orbit-arc-outer) {
  transform: rotate(20deg);
}
.at-orbit-corner-br :is(.at-orbit-arc, .at-orbit-arc-outer) {
  transform: rotate(200deg);
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-tracks {
  opacity: 1;
  transform: scale(1);
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner rect {
  animation: at-orbit-rect-cw 18.5s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-main {
  animation-delay: -0.278s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-1 {
  animation-delay: -0.019s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-2 {
  animation-delay: -9.037s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-3 {
  animation-delay: -8.825s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer rect {
  animation: at-orbit-rect-cw 30.8s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-main {
  animation-delay: -2.0s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-1 {
  animation-delay: -1.586s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-2 {
  animation-delay: -1.21s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-3 {
  animation-delay: -0.856s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-arc {
  animation: at-orbit-arc-cycle 8.5s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-arc-outer {
  animation: at-orbit-arc-outer-cycle 8.5s linear 0.38s infinite;
}
@keyframes at-orbit-rect-cw {
  from { stroke-dashoffset: 0; }
  to { stroke-dashoffset: -100; }
}
@keyframes at-orbit-arc-cycle {
  0% { stroke-dashoffset: 47; opacity: 0; animation-timing-function: cubic-bezier(0.25, 0.1, 0.25, 1); }
  4% { opacity: 0.92; }
  26% { stroke-dashoffset: -25; opacity: 0.92; animation-timing-function: linear; }
  54% { stroke-dashoffset: -25; opacity: 0.92; animation-timing-function: cubic-bezier(0.42, 0, 0.35, 1); }
  78% { stroke-dashoffset: -97; opacity: 0.92; animation-timing-function: linear; }
  82%, 99.9% { stroke-dashoffset: -100; opacity: 0; }
  100% { stroke-dashoffset: 47; opacity: 0; }
}
@keyframes at-orbit-arc-outer-cycle {
  0% { stroke-dashoffset: 37; opacity: 0; animation-timing-function: cubic-bezier(0.25, 0.1, 0.25, 1); }
  4% { opacity: 0.82; }
  26% { stroke-dashoffset: -30; opacity: 0.82; animation-timing-function: linear; }
  54% { stroke-dashoffset: -30; opacity: 0.82; animation-timing-function: cubic-bezier(0.42, 0, 0.35, 1); }
  78% { stroke-dashoffset: -97; opacity: 0.82; animation-timing-function: linear; }
  82%, 99.9% { stroke-dashoffset: -100; opacity: 0; }
  100% { stroke-dashoffset: 37; opacity: 0; }
}
@media (prefers-reduced-motion: reduce) {
  .at-orbit-fx { display: none; }
}
`;

export function orbitButtonSvg(_uid = 'atbtn1') {
  const trackRects =
    `<rect class="at-orbit-main" x="0" y="0" width="100" height="100" pathLength="100" vector-effect="non-scaling-stroke"/>` +
    `<rect class="at-orbit-trail at-orbit-trail-1" x="0" y="0" width="100" height="100" pathLength="100" vector-effect="non-scaling-stroke"/>` +
    `<rect class="at-orbit-trail at-orbit-trail-2" x="0" y="0" width="100" height="100" pathLength="100" vector-effect="non-scaling-stroke"/>` +
    `<rect class="at-orbit-trail at-orbit-trail-3" x="0" y="0" width="100" height="100" pathLength="100" vector-effect="non-scaling-stroke"/>`;
  return (
    `<span class="at-orbit-fx" aria-hidden="true">` +
      `<span class="at-orbit-tracks">` +
        `<svg class="at-orbit-track at-orbit-track-inner" viewBox="0 0 100 100" preserveAspectRatio="none">` +
          trackRects +
        `</svg>` +
        `<svg class="at-orbit-track at-orbit-track-outer" viewBox="0 0 100 100" preserveAspectRatio="none">` +
          trackRects +
        `</svg>` +
      `</span>` +
      `<svg class="at-orbit-corner at-orbit-corner-tl" viewBox="-20 -20 40 40">` +
        `<circle class="at-orbit-arc" cx="0" cy="0" r="10" pathLength="100"/>` +
        `<circle class="at-orbit-arc-outer" cx="0" cy="0" r="12.5" pathLength="100"/>` +
      `</svg>` +
      `<svg class="at-orbit-corner at-orbit-corner-br" viewBox="-20 -20 40 40">` +
        `<circle class="at-orbit-arc" cx="0" cy="0" r="10" pathLength="100"/>` +
        `<circle class="at-orbit-arc-outer" cx="0" cy="0" r="12.5" pathLength="100"/>` +
      `</svg>` +
    `</span>`
  );
}

// Shared dark charcoal-ash atmospheric haze & windblown dust background matching
// site/assets/site.css and site/assets/sand.js (with Caladan stone-ash light tokens).
export const ATREIDES_SAND_TOKENS_DARK_CSS = `
  --sand-floor: rgba(61, 59, 56, 0.08);
  --sand-glow: rgba(69, 67, 64, 0.095);
  --sand-glow-mid: rgba(44, 43, 41, 0.047);
  --sand-side: rgba(58, 57, 55, 0.063);
  --sand-veil-a1: rgba(74, 72, 69, 0.086);
  --sand-veil-a2: rgba(56, 55, 53, 0.07);
  --sand-veil-a3: rgba(70, 68, 65, 0.063);
  --sand-veil-a4: rgba(52, 51, 49, 0.055);
  --sand-veil-b1: rgba(78, 76, 72, 0.07);
  --sand-veil-b2: rgba(50, 49, 47, 0.055);
  --sand-veil-b3: rgba(68, 66, 63, 0.059);
  --dust-cloud: rgba(62, 60, 57, 0.07);
  --dust-cloud-deep: rgba(48, 47, 45, 0.08);
  --dust-wisp: rgba(76, 74, 70, 0.055);
  --dust-grain: rgba(90, 87, 81, 0.14);
  --dust-grain-mid: rgba(76, 74, 70, 0.11);
`;

export const ATREIDES_SAND_TOKENS_LIGHT_CSS = `
  --sand-floor: rgba(116, 110, 98, 0.06);
  --sand-glow: rgba(116, 110, 98, 0.085);
  --sand-glow-mid: rgba(102, 96, 86, 0.042);
  --sand-side: rgba(108, 102, 92, 0.052);
  --sand-veil-a1: rgba(112, 106, 95, 0.068);
  --sand-veil-a2: rgba(98, 92, 82, 0.054);
  --sand-veil-a3: rgba(116, 110, 98, 0.048);
  --sand-veil-a4: rgba(90, 85, 76, 0.04);
  --sand-veil-b1: rgba(120, 114, 102, 0.055);
  --sand-veil-b2: rgba(92, 87, 78, 0.042);
  --sand-veil-b3: rgba(106, 100, 90, 0.046);
  --dust-cloud: rgba(102, 96, 86, 0.052);
  --dust-cloud-deep: rgba(90, 85, 76, 0.058);
  --dust-wisp: rgba(116, 110, 98, 0.042);
  --dust-grain: rgba(90, 85, 76, 0.11);
  --dust-grain-mid: rgba(116, 110, 98, 0.09);
`;

export const ATREIDES_SAND_HAZE_CSS = `
@keyframes at-sand-veil-a {
  from { transform: translate3d(-3.5%, 1.5%, 0); }
  to { transform: translate3d(3.5%, -1.5%, 0); }
}
@keyframes at-sand-veil-b {
  from { transform: translate3d(3%, -1.2%, 0); }
  to { transform: translate3d(-3%, 1.8%, 0); }
}
.sand-haze,
.sand-drift {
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
    radial-gradient(ellipse 96% 46% at 54% 104%, var(--sand-glow, rgba(69, 67, 64, 0.095)) 0%, var(--sand-glow-mid, rgba(44, 43, 41, 0.047)) 48%, transparent 76%),
    radial-gradient(ellipse 68% 36% at 14% 64%, var(--sand-side, rgba(58, 57, 55, 0.063)) 0%, transparent 72%);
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
    radial-gradient(ellipse 60% 28% at 24% 72%, var(--sand-veil-a1, rgba(74, 72, 69, 0.086)) 0%, transparent 70%),
    radial-gradient(ellipse 52% 24% at 76% 34%, var(--sand-veil-a2, rgba(56, 55, 53, 0.07)) 0%, transparent 72%),
    linear-gradient(104deg, transparent 10%, var(--sand-veil-a3, rgba(70, 68, 65, 0.063)) 36%, transparent 55%, var(--sand-veil-a4, rgba(52, 51, 49, 0.055)) 74%, transparent 94%);
  animation: at-sand-veil-a 52s ease-in-out infinite alternate;
}
.sand-haze::after {
  background:
    radial-gradient(ellipse 56% 26% at 68% 82%, var(--sand-veil-b1, rgba(78, 76, 72, 0.07)) 0%, transparent 68%),
    radial-gradient(ellipse 50% 24% at 20% 28%, var(--sand-veil-b2, rgba(50, 49, 47, 0.055)) 0%, transparent 70%),
    linear-gradient(112deg, transparent 16%, var(--sand-veil-b3, rgba(68, 66, 63, 0.059)) 46%, transparent 72%);
  animation: at-sand-veil-b 78s ease-in-out infinite alternate;
}
@media (prefers-reduced-motion: reduce) {
  .sand-haze::before,
  .sand-haze::after {
    animation: none !important;
  }
}
`;

// Zero-JS CSS drifting dust plumes, wind wisps, and fine suspended silt grains
// rotated along the -7.5deg wind vector with exact divisor tile widths for seamless wrap.
export const ATREIDES_SAND_CSS_PARTICLES_CSS = `
@keyframes at-dust-plumes {
  from { transform: rotate(-7.5deg) translate3d(0, 0, 0); }
  to { transform: rotate(-7.5deg) translate3d(560px, 0, 0); }
}
@keyframes at-dust-grains {
  from { transform: rotate(-7.5deg) translate3d(0, 0, 0); }
  to { transform: rotate(-7.5deg) translate3d(420px, 0, 0); }
}
div.sand-drift {
  overflow: hidden;
}
div.sand-drift::before,
div.sand-drift::after {
  content: "";
  position: absolute;
  inset: -34%;
  pointer-events: none;
  will-change: transform;
  background-repeat: repeat;
}
div.sand-drift::before {
  background-image:
    radial-gradient(ellipse 140px 58px at 18% 72%, var(--dust-cloud, rgba(62, 60, 57, 0.07)) 0%, transparent 70%),
    radial-gradient(ellipse 110px 44px at 74% 38%, var(--dust-cloud-deep, rgba(48, 47, 45, 0.08)) 0%, transparent 72%),
    radial-gradient(ellipse 72px 7px at 42% 62%, var(--dust-wisp, rgba(76, 74, 70, 0.055)) 0%, transparent 70%),
    radial-gradient(ellipse 56px 5px at 84% 81%, var(--dust-wisp, rgba(76, 74, 70, 0.055)) 0%, transparent 70%);
  background-size: 560px 347px, 280px 251px, 280px 193px, 140px 157px;
  animation: at-dust-plumes 34s linear infinite;
}
div.sand-drift::after {
  background-image:
    radial-gradient(circle 1.4px at 17% 23%, var(--dust-grain, rgba(90, 87, 81, 0.14)) 0%, transparent 100%),
    radial-gradient(circle 1.1px at 63% 71%, var(--dust-grain-mid, rgba(76, 74, 70, 0.11)) 0%, transparent 100%),
    radial-gradient(circle 1.6px at 39% 54%, var(--dust-grain, rgba(90, 87, 81, 0.14)) 0%, transparent 100%),
    radial-gradient(circle 1.0px at 82% 19%, var(--dust-grain-mid, rgba(76, 74, 70, 0.11)) 0%, transparent 100%),
    radial-gradient(circle 1.3px at 28% 86%, var(--dust-grain, rgba(90, 87, 81, 0.14)) 0%, transparent 100%),
    radial-gradient(circle 1.2px at 71% 41%, var(--dust-grain-mid, rgba(76, 74, 70, 0.11)) 0%, transparent 100%),
    radial-gradient(ellipse 2.2px 1.1px at 51% 14%, var(--dust-grain, rgba(90, 87, 81, 0.14)) 0%, transparent 100%),
    radial-gradient(ellipse 1.8px 0.9px at 11% 67%, var(--dust-grain-mid, rgba(76, 74, 70, 0.11)) 0%, transparent 100%);
  background-size: 420px 263px, 210px 197px, 210px 149px, 140px 173px, 140px 127px, 105px 113px, 420px 229px, 210px 163px;
  animation: at-dust-grains 21s linear infinite;
}
@media (prefers-reduced-motion: reduce) {
  div.sand-drift::before,
  div.sand-drift::after {
    animation: none !important;
  }
}
`;

export const ATREIDES_SAND_HTML =
  '<div class="sand-haze" aria-hidden="true"></div><div class="sand-drift" aria-hidden="true"></div>';

export const ATREIDES_SAND_CANVAS_HTML =
  '<div class="sand-haze" aria-hidden="true"></div><canvas class="sand-drift" aria-hidden="true"></canvas>';

// Full canvas particle engine matching site/assets/sand.js (clouds + elongated streaks + grains + scroll parallax).
export const ATREIDES_SAND_CANVAS_JS = `
  (function initSandDrift() {
    if (window.__langscapeSandDriftInit) return;
    let canvas = document.querySelector('canvas.sand-drift');
    if (!canvas && document.body) {
      if (!document.querySelector('.sand-haze')) {
        const haze = document.createElement('div');
        haze.className = 'sand-haze';
        haze.setAttribute('aria-hidden', 'true');
        document.body.prepend(haze);
      }
      canvas = document.createElement('canvas');
      canvas.className = 'sand-drift';
      canvas.setAttribute('aria-hidden', 'true');
      const hazeEl = document.querySelector('.sand-haze');
      if (hazeEl && hazeEl.parentNode) hazeEl.after(canvas);
      else document.body.prepend(canvas);
    }
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    window.__langscapeSandDriftInit = true;
    const intensity = Math.max(0.25, Math.min(1.5, Number(canvas.dataset.sandIntensity) || 1));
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
        s: rnd(6, 15), a: rnd(0.02, 0.046) * intensity, ph: rnd(0, 6.28), pf: rnd(0.11, 0.24),
        wf: rnd(0.09, 0.2), wa: rnd(1.8, 4.5), px: 0.09, ci: (Math.random() * 3) | 0,
      }));
      wisps = Array.from({ length: wc }, () => {
        const life = rnd(7.5, 14);
        return {
          x: rnd(-140, w + 140), y: by(140), len: rnd(64, 165), th: rnd(5, 13),
          s: rnd(22, 46), a: rnd(0.02, 0.048) * intensity, age: rnd(0, life), life, tilt: WIND + rnd(-0.04, 0.04),
          wf: rnd(0.18, 0.36), wa: rnd(3, 7.5), ph: rnd(0, 6.28), px: 0.14, ci: (Math.random() * 3) | 0,
        };
      });
      grains = Array.from({ length: gc }, () => {
        const mid = Math.random() < 0.36;
        return {
          x: rnd(-40, w + 40), y: by(40), r: mid ? rnd(0.95, 1.55) : rnd(0.6, 1.1),
          st: mid ? rnd(1.25, 1.75) : rnd(1, 1.25), s: mid ? rnd(13, 27) : rnd(5, 12.5),
          a: (mid ? rnd(0.042, 0.084) : rnd(0.022, 0.056)) * intensity,
          ci: mid ? (1 + ((Math.random() * 3) | 0)) : ((Math.random() * 3) | 0),
          ph: rnd(0, 6.28), tf: rnd(0.22, 0.62), wf: rnd(0.16, 0.4), wa: mid ? rnd(2.2, 5.8) : rnd(0.9, 2.4),
          px: mid ? 0.13 : 0.06,
        };
      });
    }
    function resize() {
      w = window.innerWidth; h = window.innerHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(w * dpr)); canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      populate();
      if (motion.matches) draw(0);
    }
    function draw(dt) {
      t += dt;
      ctx.clearRect(0, 0, w, h);
      const light =
        document.documentElement.getAttribute('data-theme') === 'light' ||
        document.documentElement.getAttribute('saved-theme') === 'light';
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
    motion.addEventListener('change', start);
    resize(); start();
  })();
`;

// Shared top-left "Langscape" hover dropdown across all Langscape sites
// (Langscape, Langscape Publish, Langscape Catalogue, Documentation).
export const LANGSCAPE_SITE_LINKS = [
  { id: 'home', label: 'Langscape', desc: 'Plugin & overview', href: 'https://langscape.dev/' },
  { id: 'publish', label: 'Langscape Publish', desc: 'Publish & account settings', href: '/publish' },
  { id: 'catalogue', label: 'Langscape Catalogue', desc: 'Public conlang vaults', href: '/catalogue' },
  { id: 'docs', label: 'Documentation', desc: 'Guides & Lash reference', href: 'https://langscape.dev/docs/' },
];

export const ATREIDES_BRAND_SWITCHER_CSS = `
.brand-menu {
  position: relative;
  display: inline-flex;
  align-items: center;
  z-index: 60;
}
.brand-caret {
  width: 10px;
  height: 10px;
  margin-left: 2px;
  color: var(--gold, #c4b08b);
  opacity: 0.72;
  transition: transform 0.2s ease, color 0.2s ease, opacity 0.2s ease;
  flex: 0 0 auto;
}
.brand-menu:is(:hover, :focus-within) .brand-caret {
  transform: rotate(180deg);
  color: var(--gold-bright, #e4d7bc);
  opacity: 1;
}
.brand-dropdown {
  position: absolute;
  top: 100%;
  left: 0;
  padding-top: 10px;
  min-width: 15.75rem;
  opacity: 0;
  visibility: hidden;
  transform: translateY(-4px);
  pointer-events: none;
  transition: opacity 0.18s ease, transform 0.18s ease, visibility 0s linear 0.18s;
  z-index: 70;
}
.brand-menu:is(:hover, :focus-within) .brand-dropdown {
  opacity: 1;
  visibility: visible;
  transform: translateY(0);
  pointer-events: auto;
  transition: opacity 0.18s ease, transform 0.18s ease, visibility 0s;
}
.brand-dropdown-panel {
  position: relative;
  display: grid;
  gap: 2px;
  padding: 6px;
  background: var(--surface, rgba(10, 11, 12, 0.97));
  border: 1px solid var(--line-strong, rgba(196, 176, 139, 0.44));
  border-radius: 3px;
  box-shadow: var(--shadow, 0 18px 42px rgba(0, 0, 0, 0.68));
  backdrop-filter: blur(12px);
}
.brand-dropdown-panel::before {
  content: "";
  position: absolute;
  inset: 0 0 auto;
  height: 1px;
  background: linear-gradient(90deg, transparent, var(--gold-bright, #e4d7bc), transparent);
  opacity: 0.65;
  pointer-events: none;
}
.brand-dropdown a.brand-item {
  position: relative;
  display: grid;
  gap: 2px;
  padding: 9px 12px 9px 14px;
  border-radius: 2px;
  text-decoration: none;
  color: var(--ink, #e5ded0);
  transition: background-color 0.16s ease, color 0.16s ease;
}
.brand-dropdown a.brand-item::after {
  display: none;
}
.brand-dropdown a.brand-item:is(:hover, :focus-visible) {
  background: var(--teal-tint, rgba(26, 49, 41, 0.52));
  color: var(--gold-bright, #e4d7bc);
  text-decoration: none;
}
.brand-dropdown a.brand-item[aria-current="page"] {
  background: var(--teal-tint, rgba(26, 49, 41, 0.36));
}
.brand-dropdown a.brand-item[aria-current="page"]::before {
  content: "";
  position: absolute;
  left: 5px;
  top: 50%;
  width: 4px;
  height: 4px;
  border-radius: 50%;
  transform: translateY(-50%);
  background: var(--gold-bright, #e4d7bc);
}
.brand-item-name {
  font-family: var(--mono, "IBM Plex Mono", monospace);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: inherit;
  line-height: 1.3;
}
.brand-dropdown a.brand-item[aria-current="page"] .brand-item-name {
  color: var(--gold-bright, #e4d7bc);
}
.brand-item-desc {
  font-family: var(--sans, Inter, sans-serif);
  font-size: 0.76rem;
  letter-spacing: 0;
  text-transform: none;
  color: var(--muted, #9fa4a0);
  line-height: 1.35;
}
@media (prefers-reduced-motion: reduce) {
  .brand-caret, .brand-dropdown, .brand-dropdown a.brand-item { transition: none !important; }
}
`;

export function brandSwitcherHtml({
  current = '',
  href = '/',
  sub = '',
  subClass = 'brand-sub',
  mark = { className: 'brand-mark', width: 18, height: 26, strokeWidth: 2.5 },
} = {}) {
  const caret = '<svg class="brand-caret" viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2.5 4.5 6 8l3.5-3.5"/></svg>';
  const items = LANGSCAPE_SITE_LINKS.map(item =>
    `<a class="brand-item" role="menuitem" href="${item.href}"${item.id === current ? ' aria-current="page"' : ''}>` +
      `<span class="brand-item-name">${item.label}</span>` +
      `<span class="brand-item-desc">${item.desc}</span>` +
    `</a>`
  ).join('');
  return (
    `<div class="brand-menu">` +
      `<a class="brand" href="${href}" aria-haspopup="true">` +
        `${lamAlifSvg(mark)}` +
        `<span class="brand-title">Langscape</span>` +
        `${sub ? `<span class="${subClass}">${sub}</span>` : ''}` +
        `${caret}` +
      `</a>` +
      `<div class="brand-dropdown" role="menu" aria-label="Langscape sites">` +
        `<div class="brand-dropdown-panel">${items}</div>` +
      `</div>` +
    `</div>`
  );
}
