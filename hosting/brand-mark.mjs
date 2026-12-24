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

// Shared large-button orbital gold-line & clockwise 3/4-circle hover animation.
// Unhovered: completely invisible. Hovered: inner & outer lines sprout outward and
// rotate clockwise at two speeds, fading smoothly as they pass through each 3/4 circle
// via an SVG radial mask; 3/4 circles draw clockwise without touching the button.
export const ATREIDES_ORBIT_BTN_CSS = `
.at-orbit-btn {
  position: relative;
  isolation: isolate;
  overflow: visible;
}
.at-orbit-svg {
  position: absolute;
  left: 50%;
  top: 50%;
  width: 300px;
  height: 184px;
  transform: translate(-50%, -50%);
  pointer-events: none;
  overflow: visible;
  z-index: -1;
}
.at-orbit-svg .orbit-arc {
  fill: none;
  stroke: var(--gold-bright, #e4d7bc);
  stroke-width: 1;
  stroke-linecap: round;
  stroke-dasharray: 100 104;
  stroke-dashoffset: 100;
  opacity: 0;
  transition:
    stroke-dashoffset 0.56s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.26s ease;
}
.at-orbit-svg .orbit-arc-outer {
  stroke: var(--gold, #c4b08b);
  stroke-width: 0.9;
  transition-delay: 0.06s;
}
.at-orbit-svg .orbit-spin-inner,
.at-orbit-svg .orbit-spin-outer {
  transform-origin: 0px 0px;
}
.at-orbit-svg .orbit-lines-inner line {
  stroke: var(--gold-bright, #e4d7bc);
  stroke-width: 0.85;
  stroke-linecap: round;
  stroke-dasharray: 100 104;
  stroke-dashoffset: 100;
  opacity: 0;
  transition:
    stroke-dashoffset 0.44s cubic-bezier(0.22, 1, 0.36, 1),
    opacity 0.25s ease;
}
.at-orbit-svg .orbit-lines-outer line {
  stroke: var(--gold, #c4b08b);
  stroke-width: 0.72;
  stroke-linecap: round;
  stroke-dasharray: 100 104;
  stroke-dashoffset: 100;
  opacity: 0;
  transition:
    stroke-dashoffset 0.54s cubic-bezier(0.22, 1, 0.36, 1) 0.08s,
    opacity 0.3s ease 0.08s;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-arc {
  stroke-dashoffset: 0;
  opacity: 0.88;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-arc-outer {
  opacity: 0.72;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-lines-inner line {
  stroke-dashoffset: 0;
  opacity: 0.76;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-lines-outer line {
  stroke-dashoffset: 0;
  opacity: 0.56;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-spin-inner {
  animation: at-btn-orbit-cw 22s linear infinite;
}
.at-orbit-btn:is(:hover, :focus-visible):not(:disabled) .orbit-spin-outer {
  animation: at-btn-orbit-cw 44s linear infinite;
}
@keyframes at-btn-orbit-cw {
  from { transform: rotate(0deg); }
  to { transform: rotate(360deg); }
}
@media (prefers-reduced-motion: reduce) {
  .at-orbit-svg { display: none; }
}
`;

export function orbitButtonSvg(uid = 'atbtn1') {
  const maskId = `orbit-mask-${uid}`;
  const gradId = `orbit-fade-${uid}`;
  // 12 inner rays (r: 28 -> 62) crossing inner 3/4 circles at r ≈ 55.3
  const innerAngles = [12, 42, 72, 102, 132, 162, 192, 222, 252, 282, 312, 342];
  const innerLines = innerAngles.map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    const r1 = 26;
    const r2 = idx % 2 === 0 ? 61 : 55;
    const x1 = (Math.cos(rad) * r1).toFixed(1);
    const y1 = (Math.sin(rad) * r1).toFixed(1);
    const x2 = (Math.cos(rad) * r2).toFixed(1);
    const y2 = (Math.sin(rad) * r2).toFixed(1);
    return `<line pathLength="100" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');
  // 16 outer rays (r: 56 -> 82) crossing outer 3/4 circles at r ≈ 70.9
  const outerAngles = [6, 28.5, 51, 73.5, 96, 118.5, 141, 163.5, 186, 208.5, 231, 253.5, 276, 298.5, 321, 343.5];
  const outerLines = outerAngles.map((deg, idx) => {
    const rad = (deg * Math.PI) / 180;
    const r1 = 55;
    const r2 = idx % 2 === 0 ? 82 : 76;
    const x1 = (Math.cos(rad) * r1).toFixed(1);
    const y1 = (Math.sin(rad) * r1).toFixed(1);
    const x2 = (Math.cos(rad) * r2).toFixed(1);
    const y2 = (Math.sin(rad) * r2).toFixed(1);
    return `<line pathLength="100" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
  }).join('');

  return (
    `<svg class="at-orbit-svg" viewBox="-150 -92 300 184" aria-hidden="true">` +
    `<defs>` +
      `<radialGradient id="${gradId}">` +
        `<stop offset="0%" stop-color="#000"/>` +
        `<stop offset="52%" stop-color="#000"/>` +
        `<stop offset="100%" stop-color="#fff"/>` +
      `</radialGradient>` +
      `<mask id="${maskId}" maskUnits="userSpaceOnUse" x="-150" y="-92" width="300" height="184">` +
        `<rect x="-150" y="-92" width="300" height="184" fill="#fff"/>` +
        `<circle cx="36" cy="-42" r="13" fill="url(#${gradId})"/>` +
        `<circle cx="-36" cy="42" r="13" fill="url(#${gradId})"/>` +
        `<circle cx="-54" cy="-46" r="15" fill="url(#${gradId})"/>` +
        `<circle cx="54" cy="46" r="15" fill="url(#${gradId})"/>` +
      `</mask>` +
    `</defs>` +
    `<g mask="url(#${maskId})">` +
      `<g class="orbit-spin-inner"><g class="orbit-lines-inner">${innerLines}</g></g>` +
      `<g class="orbit-spin-outer"><g class="orbit-lines-outer">${outerLines}</g></g>` +
    `</g>` +
    `<path class="orbit-arc" pathLength="100" d="M28.3,-38.4 A8.5,8.5 0 1,1 39.6,-34.3"/>` +
    `<path class="orbit-arc" pathLength="100" d="M-28.3,38.4 A8.5,8.5 0 1,1 -39.6,34.3"/>` +
    `<path class="orbit-arc orbit-arc-outer" pathLength="100" d="M-56.6,-36.3 A10,10 0 1,1 -44.3,-43.4"/>` +
    `<path class="orbit-arc orbit-arc-outer" pathLength="100" d="M56.6,36.3 A10,10 0 1,1 44.3,43.4"/>` +
    `</svg>`
  );
}
