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
    opacity 0.95s ease,
    transform 1.1s cubic-bezier(0.25, 0.1, 0.25, 1);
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
  transition: opacity 0.55s ease;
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
  transition: opacity 0.55s ease;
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
  animation: at-orbit-rect-cw 24s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-main {
  animation-delay: -0.36s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-1 {
  animation-delay: -0.024s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-2 {
  animation-delay: -11.724s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-inner .at-orbit-trail-3 {
  animation-delay: -11.448s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer rect {
  animation: at-orbit-rect-cw 40s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-main {
  animation-delay: -2.6s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-1 {
  animation-delay: -2.06s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-2 {
  animation-delay: -1.572s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-track-outer .at-orbit-trail-3 {
  animation-delay: -1.112s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-arc {
  animation: at-orbit-arc-cycle 11s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .at-orbit-arc-outer {
  animation: at-orbit-arc-outer-cycle 11s linear 0.5s infinite;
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
