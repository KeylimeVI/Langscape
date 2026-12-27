// Atreides-themed Publish Settings web dashboard served at GET /publish on api.langscape.dev.
// Strict CSP: zero inline event handlers, nonce-protected module script, safe DOM construction.
import { ATREIDES_ORBIT_BTN_CSS, lamAlifSvg } from './brand-mark.mjs';
import { ATREIDES_FONT_FACES_CSS, ATREIDES_FONT_PRELOADS } from './ui-fonts.mjs';

function base64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const CSS = `
${ATREIDES_FONT_FACES_CSS}
:root {
  color-scheme: dark;
  --bg: #050607;
  --bg-lift: #0c0e0f;
  --surface: rgba(10, 11, 12, 0.95);
  --surface-alt: #0f1112;
  --surface-input: #070809;
  --ink: #e5ded0;
  --ink-body: #d3cec3;
  --muted: #9fa4a0;
  --gold: #c4b08b;
  --gold-bright: #e4d7bc;
  --gold-pin: rgba(196, 176, 139, 0.34);
  --gold-stream-near: rgba(228, 215, 188, 0.48);
  --gold-stream-far: rgba(196, 176, 139, 0.26);
  --link-glow: rgba(228, 215, 188, 0.34);
  --teal: #1a3129;
  --teal-hover: #234237;
  --teal-tint: rgba(26, 49, 41, 0.45);
  --teal-banner: rgba(21, 41, 34, 0.56);
  --teal-text: #8bb5a4;
  --danger-line: rgba(196, 176, 139, 0.42);
  --danger-bg: rgba(196, 176, 139, 0.1);
  --line: rgba(196, 176, 139, 0.2);
  --line-strong: rgba(196, 176, 139, 0.44);
  --sand-glow: rgba(138, 114, 75, 0.11);
  --sand-veil-a: rgba(142, 118, 78, 0.085);
  --sand-veil-b: rgba(120, 98, 63, 0.07);
  --shadow: 0 14px 36px rgba(0, 0, 0, 0.6);
  --serif: "Marcellus", Georgia, "Times New Roman", serif;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
}

:root[data-theme="light"] {
  color-scheme: light;
  --bg: #f3efe6;
  --bg-lift: #faf7f0;
  --surface: rgba(251, 249, 244, 0.95);
  --surface-alt: #ece6d9;
  --surface-input: #fffdf8;
  --ink: #141716;
  --ink-body: #252b28;
  --muted: #5f6661;
  --gold: #876d3f;
  --gold-bright: #6c552d;
  --gold-pin: rgba(135, 109, 63, 0.28);
  --gold-stream-near: rgba(135, 109, 63, 0.4);
  --gold-stream-far: rgba(135, 109, 63, 0.22);
  --link-glow: rgba(135, 109, 63, 0.24);
  --teal: #1d4538;
  --teal-hover: #16362b;
  --teal-tint: rgba(29, 69, 56, 0.1);
  --teal-banner: rgba(29, 69, 56, 0.075);
  --teal-text: #1d4538;
  --danger-line: rgba(135, 109, 63, 0.48);
  --danger-bg: rgba(135, 109, 63, 0.1);
  --line: rgba(135, 109, 63, 0.26);
  --line-strong: rgba(135, 109, 63, 0.52);
  --sand-glow: rgba(135, 109, 63, 0.055);
  --sand-veil-a: rgba(135, 109, 63, 0.038);
  --sand-veil-b: rgba(166, 136, 82, 0.028);
  --shadow: 0 10px 28px rgba(20, 23, 22, 0.08);
}

* { box-sizing: border-box; }

html, body {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  background-color: var(--bg);
  color: var(--ink-body);
  font-family: var(--sans);
  font-size: 15px;
  line-height: 1.6;
  -webkit-font-smoothing: antialiased;
}

body {
  background-image:
    radial-gradient(ellipse 72% 42rem at 20% 0%, var(--bg-lift), transparent 72%),
    radial-gradient(ellipse 46% 36rem at 84% 8%, var(--teal-banner), transparent 74%),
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
  background-attachment: fixed;
}

body::before {
  content: "";
  position: fixed;
  inset: 0 0 auto;
  height: 2px;
  z-index: 80;
  pointer-events: none;
  background: linear-gradient(90deg, var(--teal) 0%, var(--gold) 22%, var(--gold-bright) 50%, var(--gold) 78%, var(--teal) 100%);
}

@keyframes pub-banner-fall-near {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(0, 280px, 0); }
}
@keyframes pub-banner-fall-far {
  from { transform: translate3d(0, 0, 0); }
  to { transform: translate3d(0, 360px, 0); }
}
@keyframes pub-sand-veil-a {
  from { transform: translate3d(-3.5%, 1.5%, 0); }
  to { transform: translate3d(3.5%, -1.5%, 0); }
}
@keyframes pub-sand-veil-b {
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
.sand-drift { display: block; width: 100%; height: 100%; }
.sand-haze {
  overflow: hidden;
  background: radial-gradient(ellipse 92% 40% at 54% 106%, var(--sand-glow) 0%, transparent 74%);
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
    radial-gradient(ellipse 56% 24% at 24% 72%, var(--sand-veil-a) 0%, transparent 70%),
    linear-gradient(104deg, transparent 14%, var(--sand-veil-a) 42%, transparent 68%);
  animation: pub-sand-veil-a 54s ease-in-out infinite alternate;
}
.sand-haze::after {
  background:
    radial-gradient(ellipse 50% 22% at 72% 82%, var(--sand-veil-b) 0%, transparent 68%),
    linear-gradient(112deg, transparent 22%, var(--sand-veil-b) 50%, transparent 74%);
  animation: pub-sand-veil-b 78s ease-in-out infinite alternate;
}
html::after {
  content: "";
  position: fixed;
  inset: -280px 0 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    linear-gradient(180deg, transparent 0%, var(--gold-stream-near) 18%, transparent 38%, transparent 62%, var(--gold-stream-near) 78%, transparent 94%),
    linear-gradient(180deg, transparent 0%, var(--gold-stream-near) 16%, transparent 34%, transparent 58%, var(--gold-stream-near) 74%, transparent 92%);
  background-repeat: repeat-y;
  background-size: 1px 280px, 1px 280px;
  background-position: calc(68% - 9px) 0, calc(94% + 8px) 140px;
  animation: pub-banner-fall-near 9.5s linear infinite;
}
body::after {
  content: "";
  position: fixed;
  inset: -360px 0 0;
  z-index: 0;
  pointer-events: none;
  background-image:
    linear-gradient(180deg, transparent 0%, var(--gold-stream-far) 14%, transparent 32%, transparent 66%, var(--gold-stream-far) 82%, transparent 96%),
    linear-gradient(180deg, transparent 0%, var(--gold-stream-far) 18%, transparent 36%, transparent 64%, var(--gold-stream-far) 78%, transparent 94%);
  background-repeat: repeat-y;
  background-size: 1px 360px, 1px 360px;
  background-position: calc(68% - 19px) 90px, calc(94% + 18px) 240px;
  animation: pub-banner-fall-far 17.5s linear infinite;
}

a:not(.btn) {
  position: relative;
  color: var(--gold);
  text-decoration: none;
  transition: color 0.28s ease;
}
a:not(.btn)::after {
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
    linear-gradient(90deg, transparent, var(--gold-bright), transparent) center / 100% 1px no-repeat,
    radial-gradient(ellipse 48% 100% at 50% 50%, var(--link-glow) 0%, transparent 100%);
  transition: width 0.35s ease;
}
a:not(.btn):is(:hover, :focus-visible) { color: var(--gold-bright); text-decoration: none; }
a:not(.btn):is(:hover, :focus-visible)::after { width: 100%; }

.shell {
  position: relative;
  z-index: 1;
  max-width: 760px;
  margin: 0 auto;
  padding: 20px 20px 76px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 10px 0 18px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 24px;
}

.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--ink);
  text-decoration: none;
}
.brand:hover { text-decoration: none; color: var(--gold-bright); }
.brand:hover .brand-title { color: var(--gold-bright); }
.brand-mark { color: var(--gold); flex: 0 0 auto; }
.brand-mark-sm { color: var(--gold); flex: 0 0 auto; }
.brand-title {
  font-family: var(--serif);
  font-size: 1.2rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--ink);
  transition: color 0.28s ease;
}
.brand-sub {
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
}

.topbar-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 7px 14px;
  border-radius: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface-alt);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.86rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.16s ease, border-color 0.16s ease, color 0.16s ease;
  text-decoration: none;
}
.btn:hover:not(:disabled) {
  border-color: var(--gold-bright);
  color: var(--gold-bright);
  text-decoration: none;
}
.btn:disabled { opacity: 0.46; cursor: not-allowed; }

.btn-primary {
  background: var(--teal);
  border-color: var(--gold);
  color: #f3efe6;
}
.btn-primary:hover:not(:disabled) {
  background: var(--teal-hover);
  border-color: var(--gold-bright);
  color: #fff;
}

.btn-gold {
  background: rgba(196, 176, 139, 0.12);
  border-color: var(--gold);
  color: var(--gold-bright);
}
.btn-gold:hover:not(:disabled) { background: rgba(196, 176, 139, 0.22); }

.btn-ghost {
  background: transparent;
  border-color: var(--line);
  color: var(--muted);
}
.btn-ghost:hover:not(:disabled) {
  border-color: var(--gold);
  color: var(--ink);
}

.btn-sm { padding: 5px 10px; font-size: 0.8rem; }

/* Published-vault Darkmode toggle button (exact Quartz icon & Atreides turn) */
@keyframes at-seal-turn {
  from { opacity: 0; transform: rotate(-48deg) scale(0.78); }
  to { opacity: 1; transform: rotate(0deg) scale(1); }
}
button.darkmode {
  cursor: pointer;
  padding: 0;
  width: 2.25rem;
  height: 2.25rem;
  border-radius: 999px;
  background: var(--surface-alt);
  border: 1px solid var(--line-strong);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.14);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  flex: 0 0 auto;
  transition: border-color 0.2s ease, transform 0.2s ease, box-shadow 0.2s ease, background-color 0.2s ease;
}
button.darkmode:hover {
  border-color: var(--gold-bright);
  transform: translateY(-1px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.24);
}
button.darkmode svg {
  width: 18px;
  height: 18px;
  fill: var(--muted);
  transition: fill 0.25s ease, transform 0.36s cubic-bezier(0.22, 1, 0.36, 1);
}
button.darkmode:hover svg {
  fill: var(--gold-bright);
  transform: rotate(24deg) scale(1.1);
}
button.darkmode > .dayIcon { display: none; }
button.darkmode > .nightIcon { display: inline; animation: at-seal-turn 0.36s cubic-bezier(0.22, 1, 0.36, 1); }
:root[data-theme="light"] button.darkmode > .dayIcon { display: inline; animation: at-seal-turn 0.36s cubic-bezier(0.22, 1, 0.36, 1); }
:root[data-theme="light"] button.darkmode > .nightIcon { display: none; }

.badge {
  display: inline-flex;
  align-items: center;
  padding: 2px 7px;
  border-radius: 2px;
  font-family: var(--mono);
  font-size: 0.66rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  border: 1px solid var(--line);
  color: var(--muted);
  background: var(--surface-alt);
}
.badge-pro {
  border-color: var(--gold);
  color: var(--gold-bright);
  background: rgba(196, 176, 139, 0.12);
}
.badge-live {
  border-color: rgba(126, 163, 148, 0.45);
  color: var(--teal-text);
  background: var(--teal-tint);
}

.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 22px 24px;
  box-shadow: var(--shadow);
}

.banner {
  padding: 11px 14px;
  border-radius: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface-alt);
  margin-bottom: 18px;
  font-size: 0.88rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.banner-ok { border-color: rgba(126, 163, 148, 0.55); background: var(--teal-tint); color: var(--ink); }
.banner-err { border-color: var(--gold); background: var(--danger-bg); color: var(--ink); }
.banner-info { border-color: var(--line-strong); background: var(--surface-alt); color: var(--ink); }

.welcome-card {
  max-width: 500px;
  margin: 44px auto 0;
  padding: 30px 32px;
}
.welcome-card h1 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.8rem;
  color: var(--ink);
  margin: 0 0 8px;
}
.welcome-card .lead {
  color: var(--muted);
  font-size: 0.94rem;
  margin: 0 0 22px;
}
.auth-stack {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.auth-stack .btn { width: 100%; padding: 11px 16px; }

.site-header {
  display: flex;
  flex-direction: column;
  gap: 14px;
  margin-bottom: 18px;
}
.site-switcher {
  display: flex;
  align-items: center;
  gap: 8px;
}
.site-switcher select {
  flex: 1;
  min-width: 0;
  padding: 7px 10px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.88rem;
}

.site-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
}
.site-heading h1 {
  margin: 0 0 4px;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.55rem;
  color: var(--ink);
  line-height: 1.2;
}
.site-meta {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
  font-family: var(--mono);
  font-size: 0.8rem;
}
.site-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.obsidian-box {
  padding: 12px 14px;
  border: 1px solid var(--line-strong);
  border-radius: 2px;
  background: var(--surface-alt);
}
.obsidian-box p { margin: 0 0 8px; font-size: 0.84rem; color: var(--muted); }
.inline-row { display: flex; gap: 8px; align-items: center; }
.inline-row > input, .inline-row > select { flex: 1; min-width: 0; }

.tabs {
  display: flex;
  gap: 4px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 18px;
}
.tab {
  padding: 9px 14px;
  border: 0;
  border-bottom: 2px solid transparent;
  background: transparent;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  cursor: pointer;
  margin-bottom: -1px;
  transition: color 0.15s ease, border-color 0.15s ease;
}
.tab:hover { color: var(--ink); }
.tab.active {
  color: var(--gold-bright);
  border-bottom-color: var(--gold);
}

.section-block { padding: 18px 0; border-top: 1px solid var(--line); }
.section-block:first-child { padding-top: 0; border-top: none; }
.section-block:last-child { padding-bottom: 0; }

.section-title {
  margin: 0 0 12px;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.08rem;
  color: var(--ink);
}

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 14px;
}
.field:last-child { margin-bottom: 0; }
.field label {
  font-family: var(--mono);
  font-size: 0.7rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
}
.field input[type="text"],
.field input[type="password"],
.field select,
.field textarea {
  width: 100%;
  padding: 8px 10px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.89rem;
}
.field textarea { resize: vertical; min-height: 74px; }
.field textarea.mono { font-family: var(--mono); font-size: 0.8rem; min-height: 112px; }
.field input:focus, .field select:focus, .field textarea:focus {
  outline: none;
  border-color: var(--gold);
}
.field input:disabled, .field select:disabled, .field textarea:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.help { font-size: 0.8rem; color: var(--muted); margin: 2px 0 0; }

.check-row {
  display: flex;
  align-items: center;
  gap: 9px;
  margin: 8px 0;
  cursor: pointer;
  color: var(--ink-body);
  font-size: 0.9rem;
}
.check-row input[type="checkbox"] {
  width: 15px;
  height: 15px;
  accent-color: var(--gold);
  cursor: pointer;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(146px, 1fr));
  gap: 8px;
}
.preset-item {
  position: relative;
  display: flex;
}
.preset-btn {
  flex: 1;
  text-align: left;
  padding: 9px 10px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  color: var(--ink-body);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: border-color 0.15s ease, background-color 0.15s ease;
}
.preset-btn:hover { border-color: var(--gold); }
.preset-btn.selected {
  border-color: var(--gold-bright);
  background: var(--teal-tint);
  box-shadow: inset 2px 0 0 var(--gold-bright);
}
.preset-btn.locked { opacity: 0.62; cursor: not-allowed; }
.preset-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.preset-pro {
  font-family: var(--mono);
  font-size: 0.58rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold);
  border: 1px solid var(--line);
  padding: 0 4px;
  border-radius: 2px;
}
.preset-name { font-size: 0.83rem; font-weight: 500; color: var(--ink); }
.swatches { display: inline-flex; gap: 4px; }
.swatch {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
}

.mode-group {
  display: inline-flex;
  border: 1px solid var(--line);
  border-radius: 2px;
  overflow: hidden;
  background: var(--surface-input);
}
.mode-btn {
  padding: 7px 14px;
  border: 0;
  border-right: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  cursor: pointer;
  transition: background-color 0.15s ease, color 0.15s ease;
}
.mode-btn:last-child { border-right: none; }
.mode-btn:hover { color: var(--ink); background: var(--surface-alt); }
.mode-btn.active {
  background: var(--teal);
  color: #f3efe6;
}

/* Miniature theme screenshot hover preview popover */
.theme-preview-pop {
  position: fixed;
  z-index: 95;
  width: 292px;
  border-radius: 3px;
  border: 1px solid var(--gold);
  background: var(--surface);
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.62);
  pointer-events: none;
  opacity: 0;
  transform: translateY(6px);
  transition: opacity 0.16s ease, transform 0.18s cubic-bezier(0.22, 1, 0.36, 1);
  overflow: hidden;
}
.theme-preview-pop.visible {
  opacity: 1;
  transform: translateY(0);
}
.tp-chrome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
  padding: 5px 8px;
  background: #0b0c0e;
  border-bottom: 1px solid rgba(196, 176, 139, 0.22);
  font-family: var(--mono);
  font-size: 9px;
  color: #9fa4a0;
}
.tp-dots { display: inline-flex; gap: 3px; }
.tp-dots span { width: 5px; height: 5px; border-radius: 999px; background: rgba(255, 255, 255, 0.24); }
.tp-url {
  flex: 1;
  text-align: center;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
  letter-spacing: 0.04em;
}
.tp-stage {
  position: relative;
  height: 162px;
  overflow: hidden;
  display: grid;
  grid-template-columns: 78px 1fr;
  gap: 8px;
  padding: 9px 10px 8px;
  font-size: 8px;
  line-height: 1.35;
}
.tp-topbar {
  position: absolute;
  inset: 0 0 auto;
  height: 2px;
  z-index: 4;
}
.tp-banner {
  position: absolute;
  top: 0;
  bottom: 0;
  left: 5px;
  width: 88px;
  z-index: 0;
}
.tp-sidebar {
  position: relative;
  z-index: 2;
  padding: 6px 5px;
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}
.tp-site-title {
  font-size: 8.5px;
  font-weight: 600;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tp-search {
  height: 11px;
  border-radius: 2px;
  display: flex;
  align-items: center;
  padding: 0 4px;
  font-size: 6.5px;
  opacity: 0.78;
}
.tp-nav { display: flex; flex-direction: column; gap: 2.5px; margin-top: 2px; }
.tp-nav-item {
  font-size: 7px;
  padding: 1.5px 4px;
  border-radius: 2px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}
.tp-sheet {
  position: relative;
  z-index: 2;
  padding: 7px 9px;
  border-radius: 2px;
  display: flex;
  flex-direction: column;
  gap: 5px;
  overflow: hidden;
}
.tp-crumb {
  font-size: 6px;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  opacity: 0.72;
}
.tp-h1 {
  font-size: 12px;
  line-height: 1.1;
  padding-bottom: 4px;
  margin: 0;
}
.tp-tags { display: flex; gap: 4px; }
.tp-tag {
  font-size: 6.2px;
  padding: 1px 4px;
  border-radius: 2px;
}
.tp-lines { display: flex; flex-direction: column; gap: 3px; }
.tp-line { height: 4px; border-radius: 1px; opacity: 0.65; }
.tp-line-row { display: flex; gap: 4px; align-items: center; }
.tp-link { height: 4px; width: 34px; border-radius: 1px; }
.tp-callout {
  margin-top: 2px;
  padding: 4px 6px;
  border-radius: 2px;
  border-left: 2px solid;
  display: flex;
  flex-direction: column;
  gap: 2.5px;
}
.tp-callout-title { font-size: 6.5px; font-weight: 600; letter-spacing: 0.04em; }
.tp-caption {
  padding: 7px 10px;
  border-top: 1px solid var(--line);
  background: var(--surface-alt);
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.tp-cap-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 6px;
}
.tp-cap-name {
  font-family: var(--serif);
  font-size: 0.84rem;
  color: var(--ink);
}
.tp-cap-mode {
  font-family: var(--mono);
  font-size: 0.62rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
}
.tp-cap-tag {
  font-size: 0.72rem;
  line-height: 1.35;
  color: var(--muted);
}

.color-input-row { display: flex; align-items: center; gap: 7px; }
.color-input-row input[type="color"] {
  width: 34px;
  height: 34px;
  padding: 2px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  cursor: pointer;
}
.color-input-row input[type="text"] { font-family: var(--mono); font-size: 0.82rem; }

.chips { display: flex; flex-wrap: wrap; gap: 6px; margin: 4px 0 10px; }
.chip {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 8px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  font-family: var(--mono);
  font-size: 0.76rem;
  color: var(--ink-body);
}
.chip button {
  border: none;
  background: none;
  color: var(--muted);
  cursor: pointer;
  padding: 0 2px;
  font-size: 0.92rem;
  line-height: 1;
}
.chip button:hover { color: var(--gold-bright); }

.folder-checks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(160px, 1fr));
  gap: 4px 10px;
  max-height: 150px;
  overflow-y: auto;
  padding: 8px 10px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: var(--surface-input);
}

details.subtle {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
details.subtle summary {
  cursor: pointer;
  font-family: var(--mono);
  font-size: 0.75rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
}
details.subtle[open] summary { margin-bottom: 12px; }

.kv-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 8px 0;
  border-top: 1px solid var(--line);
  font-size: 0.88rem;
  flex-wrap: wrap;
}
.kv-row:first-of-type { border-top: none; padding-top: 0; }
.kv-label { color: var(--muted); }
.kv-value { color: var(--ink); font-weight: 500; }

.save-bar {
  position: sticky;
  bottom: 14px;
  z-index: 30;
  margin-top: 16px;
  padding: 12px 16px;
  border-radius: 3px;
  border: 1px solid var(--gold);
  background: var(--surface);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.save-hint { font-size: 0.84rem; color: var(--ink-body); }
.save-actions { display: flex; gap: 8px; }

.footer {
  margin-top: 40px;
  padding-top: 14px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.8rem;
  color: var(--muted);
}
.footer-brand { display: inline-flex; align-items: center; gap: 7px; }
.footer-links { display: flex; gap: 14px; flex-wrap: wrap; }
${ATREIDES_ORBIT_BTN_CSS}
@media (max-width: 800px) {
  html::after, body::after { display: none; }
}
@media (prefers-reduced-motion: reduce) {
  html::after, body::after, .sand-haze::before, .sand-haze::after { animation: none !important; }
}
`;

const APP_SCRIPT = `
(() => {
  const root = document.getElementById('app');
  const themeBtn = document.getElementById('theme-toggle');
  const topbarUser = document.getElementById('topbar-user');

  function applyUiTheme(mode) {
    if (mode === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    if (themeBtn) {
      const label = mode === 'light' ? 'Switch to dark mode' : 'Switch to light mode';
      themeBtn.setAttribute('aria-label', label);
      themeBtn.setAttribute('title', label);
    }
  }
  try { applyUiTheme(localStorage.getItem('langscape_publish_ui_theme') || 'dark'); }
  catch { applyUiTheme('dark'); }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyUiTheme(next);
      try { localStorage.setItem('langscape_publish_ui_theme', next); } catch {}
    });
  }

  // Darker, diffuse desert sand & dust background drift matching the main site.
  (function initSandDrift() {
    const canvas = document.querySelector('canvas.sand-drift');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    const DARK_PAL = [[92,78,56],[114,97,69],[136,116,82],[154,132,94]];
    const LIGHT_PAL = [[138,114,72],[124,101,62],[152,126,80],[112,90,54]];
    const WIND = -0.13, WC = Math.cos(WIND), WS = Math.sin(WIND);
    function mkSprite(sz, rgb, k) {
      const c = document.createElement('canvas'); c.width = sz; c.height = sz;
      const g = c.getContext('2d');
      if (g) {
        const r = sz / 2, gr = g.createRadialGradient(r, r, 0, r, r, r);
        gr.addColorStop(0, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + k + ')');
        gr.addColorStop(0.4, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',' + (k * 0.36).toFixed(3) + ')');
        gr.addColorStop(1, 'rgba(' + rgb[0] + ',' + rgb[1] + ',' + rgb[2] + ',0)');
        g.fillStyle = gr; g.fillRect(0, 0, sz, sz);
      }
      return c;
    }
    const sprites = {
      dark: {
        cloud: DARK_PAL.slice(0, 3).map((c) => mkSprite(96, c, 0.82)),
        grain: DARK_PAL.map((c) => mkSprite(14, c, 0.9)),
      },
      light: {
        cloud: LIGHT_PAL.slice(0, 3).map((c) => mkSprite(96, c, 0.78)),
        grain: LIGHT_PAL.map((c) => mkSprite(14, c, 0.85)),
      },
    };
    let w = 0, h = 0, clouds = [], wisps = [], grains = [], raf = 0, last = 0, t = 0;
    const rnd = (a, b) => a + Math.random() * (b - a);
    const wrap = (v, lo, hi) => (v > hi ? lo + ((v - hi) % (hi - lo)) : v < lo ? hi - ((lo - v) % (hi - lo)) : v);
    const by = (pad) => -pad + (Math.random() < 0.6 ? Math.pow(Math.random(), 0.74) : Math.random()) * (h + pad * 2);
    function populate() {
      const area = Math.max(1, w * h);
      const cc = Math.round(Math.min(34, Math.max(14, area / 48000)));
      const wc = Math.round(Math.min(26, Math.max(10, w / 58)));
      const gc = Math.round(Math.min(320, Math.max(120, area / 5800)));
      clouds = Array.from({ length: cc }, () => ({
        x: rnd(-140, w + 140), y: by(140), rx: rnd(68, 170), ry: rnd(32, 82),
        s: rnd(6, 14), a: rnd(0.02, 0.044), ph: rnd(0, 6.28), pf: rnd(0.11, 0.24),
        wf: rnd(0.09, 0.2), wa: rnd(1.6, 4), ci: (Math.random() * 3) | 0,
      }));
      wisps = Array.from({ length: wc }, () => {
        const life = rnd(7.5, 14);
        return {
          x: rnd(-120, w + 120), y: by(120), len: rnd(58, 148), th: rnd(4.5, 11),
          s: rnd(20, 42), a: rnd(0.02, 0.048), age: rnd(0, life), life, tilt: WIND + rnd(-0.04, 0.04),
          wf: rnd(0.18, 0.36), wa: rnd(2.8, 7), ph: rnd(0, 6.28), ci: (Math.random() * 3) | 0,
        };
      });
      grains = Array.from({ length: gc }, () => {
        const mid = Math.random() < 0.36;
        return {
          x: rnd(-40, w + 40), y: by(40), r: mid ? rnd(0.9, 1.45) : rnd(0.58, 1.05),
          st: mid ? rnd(1.25, 1.7) : rnd(1, 1.25), s: mid ? rnd(12, 25) : rnd(5, 12),
          a: mid ? rnd(0.044, 0.088) : rnd(0.024, 0.06),
          ci: mid ? (1 + ((Math.random() * 3) | 0)) : ((Math.random() * 3) | 0),
          ph: rnd(0, 6.28), tf: rnd(0.22, 0.62), wf: rnd(0.16, 0.38), wa: mid ? rnd(2, 5.2) : rnd(0.8, 2.2),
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
      const light = document.documentElement.getAttribute('data-theme') === 'light';
      const sp = light ? sprites.light : sprites.dark;
      const scale = light ? 0.72 : 1;
      const gust = 1 + 0.28 * Math.sin(t * 0.22) + 0.15 * Math.sin(t * 0.095 + 1.8);
      for (let i = 0; i < clouds.length; i++) {
        const m = clouds[i];
        if (dt > 0) {
          const v = m.s * (0.72 + 0.28 * gust);
          m.x = wrap(m.x + v * WC * dt, -140, w + 140);
          m.y = wrap(m.y + (v * WS + Math.sin(t * m.wf + m.ph) * m.wa) * dt, -140, h + 140);
        }
        ctx.save();
        ctx.globalAlpha = m.a * scale * (0.72 + 0.28 * Math.sin(t * m.pf + m.ph));
        ctx.translate(m.x, m.y); ctx.rotate(WIND);
        ctx.drawImage(sp.cloud[m.ci], -m.rx, -m.ry, m.rx * 2, m.ry * 2);
        ctx.restore();
      }
      for (let i = 0; i < wisps.length; i++) {
        const s = wisps[i];
        if (dt > 0) {
          s.age += dt;
          if (s.age >= s.life) { s.age = 0; s.x = rnd(-120, w * 0.65); s.y = by(120); }
          else {
            const v = s.s * gust;
            s.x = wrap(s.x + v * Math.cos(s.tilt) * dt, -120, w + 120);
            s.y = wrap(s.y + (v * Math.sin(s.tilt) + Math.sin(t * s.wf + s.ph) * s.wa) * dt, -120, h + 120);
          }
        }
        const alpha = s.a * scale * Math.sin((s.age / s.life) * Math.PI) * (0.85 + 0.25 * gust);
        if (alpha < 0.003) continue;
        ctx.save();
        ctx.globalAlpha = alpha;
        ctx.translate(s.x, s.y); ctx.rotate(s.tilt);
        ctx.drawImage(sp.cloud[s.ci], -s.len * 0.5, -s.th * 0.5, s.len, s.th);
        ctx.restore();
      }
      for (let i = 0; i < grains.length; i++) {
        const p = grains[i];
        if (dt > 0) {
          const v = p.s * gust;
          p.x = wrap(p.x + v * WC * dt, -40, w + 40);
          p.y = wrap(p.y + (v * WS + Math.sin(t * p.wf + p.ph) * p.wa) * dt, -40, h + 40);
        }
        ctx.globalAlpha = p.a * scale * (0.68 + 0.32 * Math.sin(t * p.tf + p.ph));
        const rw = p.r * p.st, rh = p.r;
        ctx.drawImage(sp.grain[p.ci], p.x - rw, p.y - rh, rw * 2, rh * 2);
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
    document.addEventListener('visibilitychange', () => { if (document.hidden && raf) { cancelAnimationFrame(raf); raf = 0; } else start(); });
    motion.addEventListener('change', start);
    resize(); start();
  })();

  let state = null;
  let selectedSlug = new URLSearchParams(window.location.search).get('site') || '';
  let activeTab = 'site'; // 'site' | 'appearance' | 'account'
  let banner = null;
  let obsidianBridge = null;
  let dirty = false;
  let draft = null;

  const query = new URLSearchParams(window.location.search);
  const billingParam = query.get('billing');
  const linkedParam = query.get('linked');
  if (billingParam === 'success') {
    banner = { kind: 'ok', text: 'Pro is active. 10 vaults, custom addresses, and all themes are unlocked.' };
  } else if (billingParam === 'cancel') {
    banner = { kind: 'info', text: 'Checkout canceled. No charge was made.' };
  } else if (billingParam === 'return') {
    banner = { kind: 'info', text: 'Billing settings synced.' };
  } else if (linkedParam) {
    banner = { kind: 'ok', text: (linkedParam === 'google' ? 'Google' : 'Discord') + ' linked to your account.' };
  }
  if (billingParam || linkedParam) {
    const clean = new URL(window.location.href);
    clean.searchParams.delete('billing');
    clean.searchParams.delete('linked');
    window.history.replaceState({}, '', clean.pathname + clean.search);
  }

  function el(tag, attrs = {}, children = []) {
    const node = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (v === undefined || v === null || v === false) continue;
      if (k === 'class') node.className = v;
      else if (k === 'text') node.textContent = v;
      else if (k === 'checked') node.checked = Boolean(v);
      else if (k === 'disabled') node.disabled = Boolean(v);
      else if (k === 'value') node.value = v;
      else if (k === 'style') node.setAttribute('style', v);
      else if (k.startsWith('on') && typeof v === 'function') node.addEventListener(k.slice(2), v);
      else node.setAttribute(k, String(v));
    }
    for (const child of Array.isArray(children) ? children : [children]) {
      if (child === undefined || child === null || child === false) continue;
      node.appendChild(typeof child === 'string' ? document.createTextNode(child) : child);
    }
    return node;
  }

  function makeOrbitBtn(node) {
    node.classList.add('at-orbit-btn');
    const ns = 'http://www.w3.org/2000/svg';
    const s = (tag, attrs = {}, kids = []) => {
      const n = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      for (const kid of kids) n.appendChild(kid);
      return n;
    };
    const trackRect = (cls) => s('svg', { class: 'at-orbit-track ' + cls, viewBox: '0 0 100 100', preserveAspectRatio: 'none' }, [
      s('rect', { class: 'at-orbit-main', x: 0, y: 0, width: 100, height: 100, pathLength: 100, 'vector-effect': 'non-scaling-stroke' }),
      s('rect', { class: 'at-orbit-trail at-orbit-trail-1', x: 0, y: 0, width: 100, height: 100, pathLength: 100, 'vector-effect': 'non-scaling-stroke' }),
      s('rect', { class: 'at-orbit-trail at-orbit-trail-2', x: 0, y: 0, width: 100, height: 100, pathLength: 100, 'vector-effect': 'non-scaling-stroke' }),
      s('rect', { class: 'at-orbit-trail at-orbit-trail-3', x: 0, y: 0, width: 100, height: 100, pathLength: 100, 'vector-effect': 'non-scaling-stroke' }),
    ]);
    const cornerArc = (cls) => s('svg', { class: 'at-orbit-corner ' + cls, viewBox: '-20 -20 40 40' }, [
      s('circle', { class: 'at-orbit-arc', cx: 0, cy: 0, r: 10, pathLength: 100 }),
      s('circle', { class: 'at-orbit-arc-outer', cx: 0, cy: 0, r: 12.5, pathLength: 100 }),
    ]);
    const fx = el('span', { class: 'at-orbit-fx', 'aria-hidden': 'true' }, [
      el('span', { class: 'at-orbit-tracks' }, [
        trackRect('at-orbit-track-inner'),
        trackRect('at-orbit-track-outer'),
      ]),
      cornerArc('at-orbit-corner-tl'),
      cornerArc('at-orbit-corner-br'),
    ]);
    node.appendChild(fx);
    return node;
  }

  async function api(path, opts = {}) {
    const method = opts.method || 'GET';
    const headers = { ...(opts.headers || {}) };
    if (method !== 'GET' && method !== 'HEAD') headers['X-Langscape-Web'] = '1';
    if (opts.body !== undefined) headers['Content-Type'] = 'application/json';
    const res = await fetch(path, {
      method,
      credentials: 'same-origin',
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || ('Request failed (HTTP ' + res.status + ')'));
    return data;
  }

  function formatDate(ms) {
    if (!ms) return '';
    try { return new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' }).format(new Date(ms)); }
    catch { return new Date(ms).toISOString().slice(0, 10); }
  }

  function initDraft(site) {
    if (!site) { draft = null; dirty = false; return; }
    const theme = site.theme || {};
    draft = {
      slug: site.slug,
      slugInput: site.slug,
      title: site.title || '',
      description: site.description || '',
      tagsText: (site.tags || []).join(', '),
      listed: Boolean(site.listed),
      folders: [...(site.folders || [])],
      homepage: site.homepage || '',
      showProperties: site.showProperties !== false,
      exclude: [...(site.exclude || [])],
      theme: {
        preset: theme.preset || '',
        accentColor: theme.accentColor || '',
        backgroundColor: theme.backgroundColor || '',
        backgroundImage: theme.backgroundImage || '',
        customCss: theme.customCss || '',
        hideWatermark: Boolean(theme.hideWatermark),
        defaultMode: theme.defaultMode === 'light' || theme.defaultMode === 'dark' ? theme.defaultMode : '',
      },
    };
    dirty = false;
  }

  async function loadState(preserveBanner = false) {
    if (!preserveBanner) banner = null;
    try {
      const qs = selectedSlug ? ('?site=' + encodeURIComponent(selectedSlug)) : '';
      state = await api('/api/web/state' + qs);
      if (state.activeSite) {
        selectedSlug = state.activeSite.slug;
        initDraft(state.activeSite);
      } else {
        draft = null;
        dirty = false;
      }
    } catch (err) {
      banner = { kind: 'err', text: err.message || 'Could not load publish settings.' };
    }
    render();
  }

  function setBanner(kind, text) {
    banner = { kind, text };
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function markDirty() {
    if (dirty) return;
    dirty = true;
    const bar = document.getElementById('save-bar');
    if (bar) bar.hidden = false;
  }

  function renderBanner() {
    if (!banner) return null;
    return el('div', { class: 'banner banner-' + banner.kind }, [
      el('span', { text: banner.text }),
      el('button', {
        class: 'btn btn-ghost btn-sm',
        type: 'button',
        text: '×',
        'aria-label': 'Dismiss notice',
        onclick: () => { banner = null; render(); },
      }),
    ]);
  }

  function renderWelcome() {
    const providers = state?.providers || { google: false, discord: false };
    const buttons = [];
    if (providers.google) {
      buttons.push(makeOrbitBtn(el('a', { class: 'btn btn-primary', href: '/auth/google/start?flow=web', text: 'Sign in with Google' })));
    }
    if (providers.discord) {
      buttons.push(makeOrbitBtn(el('a', { class: 'btn btn-primary', href: '/auth/discord/start?flow=web', text: 'Sign in with Discord' })));
    }
    buttons.push(makeOrbitBtn(el('button', {
      class: 'btn btn-gold',
      type: 'button',
      text: 'Start free site without an account',
      onclick: async (e) => {
        e.currentTarget.disabled = true;
        try {
          const res = await api('/api/web/claim', { method: 'POST' });
          selectedSlug = res.site?.slug || '';
          banner = { kind: 'ok', text: 'Free site created. Click Connect to Obsidian to link your vault.' };
          await loadState(true);
        } catch (err) { setBanner('err', err.message); }
      },
    })));

    const tokenInput = el('input', { type: 'password', placeholder: '64-character recovery token', autocomplete: 'off' });
    return el('div', {}, [
      renderBanner(),
      el('section', { class: 'card welcome-card' }, [
        el('h1', { text: 'Publish Settings' }),
        el('p', { class: 'lead', text: 'Configure your published vaults, themes, and site address. Click Update in Obsidian whenever your notes change.' }),
        el('div', { class: 'auth-stack' }, buttons),
        el('details', { class: 'subtle' }, [
          el('summary', { text: 'Use a site recovery token' }),
          el('div', { class: 'inline-row' }, [
            tokenInput,
            el('button', {
              class: 'btn btn-sm',
              type: 'button',
              text: 'Open',
              onclick: async () => {
                try {
                  const res = await api('/api/web/token-login', { method: 'POST', body: { token: tokenInput.value.trim() } });
                  selectedSlug = res.site?.slug || '';
                  banner = { kind: 'ok', text: 'Connected to ' + selectedSlug + '.' };
                  await loadState(true);
                } catch (err) { setBanner('err', err.message); }
              },
            }),
          ]),
        ]),
      ]),
    ]);
  }

  async function saveAllSettings(btn) {
    const site = state.activeSite;
    if (!site || !draft) return;
    const isPro = site.plan === 'paid';
    btn.disabled = true;
    try {
      const tags = draft.tagsText.split(',').map(s => s.trim()).filter(Boolean);
      const body = {
        title: draft.title.trim() || site.slug,
        description: draft.description.trim(),
        tags,
        listed: draft.listed,
        folders: draft.listed ? draft.folders : [],
        homepage: draft.homepage.trim(),
        showProperties: draft.showProperties,
        exclude: draft.exclude,
      };
      if (isPro) {
        body.theme = draft.theme;
      } else {
        body.theme = {
          preset: '',
          accentColor: draft.theme.accentColor || '',
          backgroundColor: draft.theme.backgroundColor || '',
          backgroundImage: '',
          customCss: '',
          hideWatermark: false,
          defaultMode: draft.theme.defaultMode || '',
        };
      }
      const updated = await api('/api/site', {
        method: 'PATCH',
        headers: { 'X-Langscape-Site': site.slug },
        body,
      });
      state.activeSite = updated;
      if (Array.isArray(state.sites)) {
        const item = state.sites.find(s => s.slug === updated.slug);
        if (item) { item.title = updated.title || updated.slug; item.listed = updated.listed; }
      }
      initDraft(updated);
      setBanner('ok', 'Saved. Click Update in Obsidian to publish with these settings.');
    } catch (err) {
      btn.disabled = false;
      setBanner('err', err.message);
    }
  }

  function renderSiteHeader() {
    const account = state.account;
    const sites = state.sites || [];
    const site = state.activeSite;

    const switcherRow = account ? el('div', { class: 'site-switcher' }, [
      sites.length
        ? el('select', {
            'aria-label': 'Select site',
            onchange: async (e) => {
              const next = e.target.value;
              if (!next || (site && next === site.slug)) return;
              if (dirty && !window.confirm('Discard unsaved changes?')) {
                e.target.value = site.slug;
                return;
              }
              selectedSlug = next;
              obsidianBridge = null;
              await loadState();
            },
          }, sites.map(s => el('option', {
            value: s.slug,
            selected: site && site.slug === s.slug ? 'selected' : null,
            text: (s.title || s.slug) + '  (/sites/' + s.slug + ')',
          })))
        : el('span', { class: 'help', style: 'flex:1', text: 'No sites yet.' }),
      el('button', {
        class: 'btn btn-sm',
        type: 'button',
        disabled: account.siteCount >= account.siteLimit,
        text: '+ New site',
        onclick: async (e) => {
          e.currentTarget.disabled = true;
          try {
            const res = await api('/api/account/sites', { method: 'POST' });
            selectedSlug = res.site.slug;
            obsidianBridge = null;
            banner = { kind: 'ok', text: 'Created ' + res.site.slug + '. Click Connect to Obsidian to bind a vault.' };
            await loadState(true);
          } catch (err) { setBanner('err', err.message); }
        },
      }),
    ]) : null;

    if (!site) {
      return el('section', { class: 'card site-header' }, [
        switcherRow,
        el('div', { class: 'site-row' }, [
          el('div', { class: 'site-heading' }, [
            el('h1', { text: 'Create your first site' }),
            el('p', { class: 'help', text: 'Create a site slot, then connect it to Obsidian.' }),
          ]),
          makeOrbitBtn(el('button', {
            class: 'btn btn-primary',
            type: 'button',
            text: '+ New site',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                const res = await api('/api/account/sites', { method: 'POST' });
                selectedSlug = res.site.slug;
                await loadState();
              } catch (err) { setBanner('err', err.message); }
            },
          })),
        ]),
      ]);
    }

    let bridgeNode = null;
    if (obsidianBridge && obsidianBridge.slug === site.slug) {
      const linkInput = el('input', { type: 'text', readonly: 'readonly', value: obsidianBridge.deepLink });
      bridgeNode = el('div', { class: 'obsidian-box' }, [
        el('p', { text: 'If Obsidian did not open, click Open in Obsidian or copy the link.' }),
        el('div', { class: 'inline-row' }, [
          el('a', { class: 'btn btn-sm btn-primary', href: obsidianBridge.deepLink, text: 'Open in Obsidian' }),
          linkInput,
          el('button', {
            class: 'btn btn-sm',
            type: 'button',
            text: 'Copy',
            onclick: async () => {
              try {
                await navigator.clipboard.writeText(obsidianBridge.deepLink);
                setBanner('ok', 'Copied connection link.');
              } catch { linkInput.select(); }
            },
          }),
        ]),
      ]);
    }

    return el('section', { class: 'card site-header' }, [
      switcherRow,
      el('div', { class: 'site-row' }, [
        el('div', { class: 'site-heading' }, [
          el('h1', { text: draft.title || site.slug }),
          el('div', { class: 'site-meta' }, [
            el('span', { class: site.published ? 'badge badge-live' : 'badge', text: site.published ? 'Live' : 'Draft' }),
            el('a', { href: site.url, target: '_blank', rel: 'noopener noreferrer', text: site.url.replace(/^https?:\\/\\//, '') }),
          ]),
        ]),
        el('div', { class: 'site-actions' }, [
          el('button', {
            class: 'btn btn-primary btn-sm',
            type: 'button',
            text: 'Connect to Obsidian',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                const res = await api('/api/web/obsidian-link', { method: 'POST', body: { slug: site.slug } });
                obsidianBridge = res;
                render();
                window.location.href = res.deepLink;
              } catch (err) { setBanner('err', err.message); }
            },
          }),
          site.published ? el('a', { class: 'btn btn-sm', href: site.url, target: '_blank', rel: 'noopener noreferrer', text: 'Visit ↗' }) : null,
        ]),
      ]),
      bridgeNode,
    ]);
  }

  function renderSiteTab() {
    const site = state.activeSite;
    const isPro = site.plan === 'paid';
    const manifest = site.vaultManifest || { notes: [], folders: [], images: [] };
    const manifestNotes = Array.isArray(manifest.notes) ? manifest.notes : [];
    const manifestFolders = Array.isArray(manifest.folders) ? manifest.folders : [];
    const siteHeaders = { 'X-Langscape-Site': site.slug };

    const slugInput = el('input', {
      type: 'text',
      value: draft.slugInput,
      disabled: !isPro,
      placeholder: 'my-language',
      oninput: (e) => { draft.slugInput = e.target.value; },
    });

    const homeOptions = [el('option', { value: '', text: 'Default (index.md)' })];
    for (const notePath of [...new Set([...(draft.homepage ? [draft.homepage] : []), ...manifestNotes])]) {
      homeOptions.push(el('option', { value: notePath, text: notePath, selected: draft.homepage === notePath ? 'selected' : null }));
    }

    const excludeInput = el('input', { type: 'text', placeholder: 'e.g. Private/ or Draft.md' });
    const addExclude = (raw) => {
      const cleaned = raw.trim().replace(/\\\\/g, '/').replace(/^\\.\\//, '').replace(/^\\/+/, '');
      if (!cleaned || draft.exclude.includes(cleaned)) return;
      draft.exclude.push(cleaned);
      draft.exclude.sort();
      dirty = true;
      render();
    };

    const quickPick = (manifestFolders.length || manifestNotes.length)
      ? el('select', {
          style: 'margin-bottom:8px',
          onchange: (e) => {
            if (e.target.value) addExclude(e.target.value);
            e.target.value = '';
          },
        }, [
          el('option', { value: '', text: 'Add from vault…' }),
          ...manifestFolders.map(f => el('option', { value: f + '/', text: f + '/' })),
          ...manifestNotes.map(n => el('option', { value: n, text: n })),
        ])
      : null;

    const folderChoices = [...new Set([...manifestFolders, ...draft.folders])].sort();

    return el('section', { class: 'card' }, [
      el('div', { class: 'section-block' }, [
        el('div', { class: 'field-grid' }, [
          el('div', { class: 'field' }, [
            el('label', { for: 'site-title', text: 'Site Title' }),
            el('input', {
              id: 'site-title',
              type: 'text',
              maxlength: 80,
              value: draft.title,
              placeholder: 'My Conlang Grammar',
              oninput: (e) => { draft.title = e.target.value; markDirty(); },
            }),
          ]),
          el('div', { class: 'field' }, [
            el('label', { text: isPro ? 'Site Address' : 'Site Address (Pro)' }),
            el('div', { class: 'inline-row' }, [
              slugInput,
              el('button', {
                class: 'btn btn-sm',
                type: 'button',
                disabled: !isPro,
                text: 'Rename',
                onclick: async (e) => {
                  const nextSlug = draft.slugInput.trim().toLowerCase();
                  if (!nextSlug || nextSlug === site.slug) return;
                  e.currentTarget.disabled = true;
                  try {
                    const updated = await api('/api/site', { method: 'PATCH', headers: siteHeaders, body: { slug: nextSlug } });
                    selectedSlug = updated.slug;
                    obsidianBridge = null;
                    banner = { kind: 'ok', text: 'Renamed address to ' + updated.url };
                    await loadState(true);
                  } catch (err) {
                    e.currentTarget.disabled = false;
                    setBanner('err', err.message);
                  }
                },
              }),
            ]),
          ]),
        ]),
      ]),

      el('div', { class: 'section-block' }, [
        el('div', { class: 'field' }, [
          el('label', { text: 'Homepage Note' }),
          manifestNotes.length
            ? el('select', { onchange: (e) => { draft.homepage = e.target.value; markDirty(); } }, homeOptions)
            : el('input', {
                type: 'text',
                value: draft.homepage,
                placeholder: 'Default (index.md)',
                oninput: (e) => { draft.homepage = e.target.value.trim(); markDirty(); },
              }),
        ]),
        el('label', { class: 'check-row' }, [
          el('input', {
            type: 'checkbox',
            checked: draft.showProperties,
            onchange: (e) => { draft.showProperties = e.target.checked; markDirty(); },
          }),
          el('span', { text: 'Show frontmatter properties on published notes' }),
        ]),
      ]),

      el('div', { class: 'section-block' }, [
        el('div', { class: 'field' }, [
          el('label', { text: 'Excluded Folders & Files' }),
          draft.exclude.length
            ? el('div', { class: 'chips' }, draft.exclude.map(rule => el('span', { class: 'chip' }, [
                el('span', { text: rule }),
                el('button', {
                  type: 'button',
                  'aria-label': 'Remove ' + rule,
                  text: '×',
                  onclick: () => {
                    draft.exclude = draft.exclude.filter(x => x !== rule);
                    dirty = true;
                    render();
                  },
                }),
              ])))
            : null,
          quickPick,
          el('div', { class: 'inline-row' }, [
            excludeInput,
            el('button', {
              class: 'btn btn-sm',
              type: 'button',
              text: 'Add',
              onclick: () => { addExclude(excludeInput.value); excludeInput.value = ''; },
            }),
          ]),
        ]),
      ]),

      el('div', { class: 'section-block' }, [
        el('label', { class: 'check-row', style: 'margin:0' }, [
          el('input', {
            type: 'checkbox',
            checked: draft.listed,
            onchange: (e) => { draft.listed = e.target.checked; dirty = true; render(); },
          }),
          el('span', { text: 'List in the public Conlang Catalogue' }),
        ]),
        draft.listed ? el('div', { style: 'margin-top:14px' }, [
          el('div', { class: 'field' }, [
            el('label', { text: 'Description' }),
            el('textarea', {
              maxlength: 400,
              value: draft.description,
              placeholder: 'Short summary for catalogue readers.',
              oninput: (e) => { draft.description = e.target.value; markDirty(); },
            }),
          ]),
          el('div', { class: 'field' }, [
            el('label', { text: 'Tags (comma-separated)' }),
            el('input', {
              type: 'text',
              value: draft.tagsText,
              placeholder: 'a-priori, agglutinative, tonal',
              oninput: (e) => { draft.tagsText = e.target.value; markDirty(); },
            }),
          ]),
          el('div', { class: 'field' }, [
            el('label', { text: 'Featured Folders' }),
            folderChoices.length
              ? el('div', { class: 'folder-checks' }, folderChoices.map(folder => el('label', { class: 'check-row', style: 'margin:2px 0;font-size:0.83rem' }, [
                  el('input', {
                    type: 'checkbox',
                    checked: draft.folders.includes(folder),
                    onchange: (e) => {
                      if (e.target.checked) {
                        if (!draft.folders.includes(folder)) draft.folders.push(folder);
                      } else {
                        draft.folders = draft.folders.filter(f => f !== folder);
                      }
                      markDirty();
                    },
                  }),
                  el('span', { text: folder }),
                ])))
              : el('input', {
                  type: 'text',
                  value: draft.folders.join(', '),
                  placeholder: 'Phonology, Grammar, Lexicon',
                  oninput: (e) => {
                    draft.folders = e.target.value.split(',').map(s => s.trim()).filter(Boolean);
                    markDirty();
                  },
                }),
          ]),
        ]) : null,
      ]),
    ]);
  }

  const PREVIEW_THEMES = {
    '': {
      defaultVariant: 'dark',
      font: 'sans',
      light: { bg: '#ffffff', sidebar: '#f6f6f6', sheet: '#ffffff', border: '#e0e0e0', ink: '#111111', body: '#333333', muted: '#666666', accent: '#7a52e5', tagBg: 'rgba(122,82,229,0.12)', callout: '#fafafa' },
      dark: { bg: '#1e1e1e', sidebar: '#262626', sheet: '#1e1e1e', border: '#363636', ink: '#f0f0f0', body: '#d4d4d4', muted: '#999999', accent: '#a882ff', tagBg: 'rgba(138,92,245,0.2)', callout: '#242424' },
    },
    'atreides': {
      defaultVariant: 'dark',
      font: 'serif',
      topTrim: 'linear-gradient(90deg, #1a3129, #c4b08b, #e4d7bc, #c4b08b, #1a3129)',
      banner: true,
      light: { bg: '#f3efe6', sidebar: 'rgba(243,239,230,0.88)', sheet: '#faf7f0', border: 'rgba(135,109,63,0.34)', ink: '#141716', body: '#252b28', muted: '#5f6661', accent: '#876d3f', bannerBg: 'rgba(29,69,56,0.12)', tagBg: 'rgba(29,69,56,0.1)', callout: '#ece6d9' },
      dark: { bg: '#050607', sidebar: 'rgba(8,9,10,0.88)', sheet: '#0a0b0c', border: 'rgba(196,176,139,0.26)', ink: '#e5ded0', body: '#d3cec3', muted: '#9fa4a0', accent: '#c4b08b', bannerBg: 'rgba(21,41,34,0.68)', tagBg: 'rgba(26,49,41,0.52)', callout: '#0f1112' },
    },
    'vellum-codex': {
      defaultVariant: 'light',
      font: 'serif',
      doubleRule: true,
      light: { bg: '#f6f0e1', sidebar: '#efe6d1', sheet: '#fbf6ea', border: '#c9b794', ink: '#2c221a', body: '#3a2d22', muted: '#6b5c49', accent: '#9b2c2c', tagBg: 'rgba(155,44,44,0.1)', callout: '#efe6d1' },
      dark: { bg: '#18130f', sidebar: '#211a14', sheet: '#211a14', border: '#4a3a2d', ink: '#f7efe0', body: '#e5dac6', muted: '#a89882', accent: '#e4726b', tagBg: 'rgba(228,114,107,0.16)', callout: '#292018' },
    },
    'atlas-cartography': {
      defaultVariant: 'light',
      font: 'serif',
      grid: true,
      light: { bg: '#f7f5ed', sidebar: '#efece0', sheet: 'rgba(252,250,244,0.92)', border: '#c8c4b0', ink: '#132230', body: '#273847', muted: '#5c6c78', accent: '#116672', tagBg: 'rgba(17,102,114,0.12)', callout: '#edf2f0' },
      dark: { bg: '#0f1b26', sidebar: '#152432', sheet: 'rgba(19,34,48,0.92)', border: '#2a4358', ink: '#edf3f7', body: '#c8d6e0', muted: '#859db0', accent: '#4bc0cc', tagBg: 'rgba(75,192,204,0.16)', callout: '#182b3a' },
    },
    'botanical-herbarium': {
      defaultVariant: 'light',
      font: 'serif',
      bgWash: 'linear-gradient(135deg, #172e1e 0%, #24452d 50%, #16291c 100%)',
      light: { bg: '#1d3624', sidebar: 'rgba(243,246,239,0.92)', sheet: 'rgba(250,252,247,0.95)', border: '#b8cbb8', ink: '#17261b', body: '#293b2d', muted: '#5a6e5e', accent: '#286442', tagBg: 'rgba(40,100,66,0.12)', callout: '#eaf2ea' },
      dark: { bg: '#0d1a11', sidebar: 'rgba(19,32,23,0.9)', sheet: 'rgba(22,36,26,0.92)', border: '#314d38', ink: '#e9f2ea', body: '#c7d9ca', muted: '#88a38d', accent: '#6ec490', tagBg: 'rgba(110,196,144,0.16)', callout: '#1a2d20' },
    },
    'desert-astrolabe': {
      defaultVariant: 'light',
      font: 'serif',
      bgWash: 'linear-gradient(155deg, #d7b686 0%, #c1945f 55%, #8a5f32 100%)',
      light: { bg: '#c8a16d', sidebar: 'rgba(248,240,226,0.92)', sheet: 'rgba(253,248,239,0.95)', border: '#d8be92', ink: '#22180f', body: '#3b2b1c', muted: '#765e46', accent: '#8c5712', tagBg: 'rgba(140,87,18,0.12)', callout: '#f2e5ce' },
      dark: { bg: '#17110b', sidebar: 'rgba(28,21,14,0.9)', sheet: 'rgba(34,25,16,0.92)', border: '#543f26', ink: '#f7ebd8', body: '#dfd0b8', muted: '#a99375', accent: '#e0a952', tagBg: 'rgba(224,169,82,0.18)', callout: '#2a1f14' },
    },
    'nordic-slate': {
      defaultVariant: 'light',
      font: 'sans',
      light: { bg: '#eef3f8', sidebar: 'rgba(244,247,250,0.9)', sheet: '#ffffff', border: '#cdd9e5', ink: '#111c29', body: '#2c3d4f', muted: '#60748a', accent: '#1a5f91', tagBg: 'rgba(26,95,145,0.1)', callout: '#f2f6fa' },
      dark: { bg: '#0f1722', sidebar: 'rgba(18,28,41,0.9)', sheet: '#15202e', border: '#273a50', ink: '#eef4fa', body: '#cbd8e6', muted: '#859bb3', accent: '#6db5e8', tagBg: 'rgba(109,181,232,0.16)', callout: '#1b293b' },
    },
    'celestial-observatory': {
      defaultVariant: 'dark',
      font: 'serif',
      stars: true,
      bgWash: 'radial-gradient(circle at 22% 18%, rgba(70,108,214,0.45), transparent 55%), radial-gradient(circle at 82% 84%, rgba(236,196,108,0.28), transparent 50%), #090e1d',
      light: { bg: '#dfe4f6', sidebar: 'rgba(244,246,253,0.9)', sheet: 'rgba(250,251,255,0.94)', border: 'rgba(51,78,168,0.24)', ink: '#141a33', body: '#242c49', muted: '#596386', accent: '#334ea8', tagBg: 'rgba(51,78,168,0.12)', callout: '#eef1fb' },
      dark: { bg: '#0b1020', sidebar: 'rgba(10,15,31,0.84)', sheet: 'rgba(14,20,40,0.88)', border: 'rgba(143,176,255,0.26)', ink: '#f4f7ff', body: '#dce4f7', muted: '#9aa7cd', accent: '#8fb0ff', tagBg: 'rgba(143,176,255,0.18)', callout: 'rgba(22,32,62,0.9)' },
    },
    'kyoto-ink': {
      defaultVariant: 'light',
      font: 'serif',
      light: { bg: '#f7f4ec', sidebar: '#efeae0', sheet: '#fbf9f3', border: '#d8d0c0', ink: '#161411', body: '#2f2b25', muted: '#6e675d', accent: '#c23b22', tagBg: 'rgba(194,59,34,0.1)', callout: '#f1ebe0' },
      dark: { bg: '#141210', sidebar: '#1c1916', sheet: '#1a1714', border: '#352f29', ink: '#f4efe6', body: '#d8d1c5', muted: '#9a9184', accent: '#e86850', tagBg: 'rgba(232,104,80,0.18)', callout: '#231f1b' },
    },
    'solarpunk-atelier': {
      defaultVariant: 'light',
      font: 'sans',
      bgWash: 'linear-gradient(145deg, #dff5e7 0%, #f1faf4 52%, #e6f4ea 100%)',
      light: { bg: '#e6f7ec', sidebar: 'rgba(255,255,255,0.74)', sheet: 'rgba(255,255,255,0.88)', border: 'rgba(23,120,86,0.24)', ink: '#0f261e', body: '#1f3f33', muted: '#4f7365', accent: '#177856', tagBg: 'rgba(23,120,86,0.12)', callout: '#eef9f2' },
      dark: { bg: '#0c1f18', sidebar: 'rgba(15,38,30,0.86)', sheet: 'rgba(18,44,35,0.9)', border: 'rgba(94,214,168,0.24)', ink: '#eafaf2', body: '#c8e8d8', muted: '#80b09c', accent: '#5ed6a8', tagBg: 'rgba(94,214,168,0.16)', callout: '#153328' },
    },
    'linguist-terminal': {
      defaultVariant: 'dark',
      font: 'mono',
      dots: true,
      light: { bg: '#f4f7f9', sidebar: '#eaf0f4', sheet: '#ffffff', border: '#c5d4de', ink: '#0d1820', body: '#223440', muted: '#5a7282', accent: '#0b6e78', tagBg: 'rgba(11,110,120,0.12)', callout: '#eef5f7' },
      dark: { bg: '#0b141b', sidebar: '#0f1c25', sheet: '#111f29', border: '#1f394a', ink: '#e5f4f8', body: '#bdd6e0', muted: '#7596a6', accent: '#36c9c6', tagBg: 'rgba(54,201,198,0.16)', callout: '#152733' },
    },
    'terracotta-folio': {
      defaultVariant: 'light',
      font: 'serif',
      bgWash: 'linear-gradient(140deg, #d8c3a5 0%, #c6a584 55%, #b58d6b 100%)',
      light: { bg: '#c9ad8e', sidebar: 'rgba(247,240,228,0.92)', sheet: 'rgba(252,247,239,0.95)', border: '#d6bea1', ink: '#1f140f', body: '#3b2920', muted: '#745a4c', accent: '#b54724', tagBg: 'rgba(181,71,36,0.12)', callout: '#f3e7d6' },
      dark: { bg: '#1b120e', sidebar: 'rgba(31,20,15,0.9)', sheet: 'rgba(37,25,19,0.92)', border: '#573b2d', ink: '#f8eee3', body: '#e0cfc0', muted: '#ab9180', accent: '#e57b55', tagBg: 'rgba(229,123,85,0.18)', callout: '#2d1e17' },
    },
  };

  let previewPop = null;
  function ensurePreviewPop() {
    if (previewPop) return previewPop;
    previewPop = el('div', { class: 'theme-preview-pop', 'aria-hidden': 'true' });
    document.body.appendChild(previewPop);
    return previewPop;
  }

  function hideThemePreview() {
    if (previewPop) previewPop.classList.remove('visible');
  }

  function showThemePreview(preset, anchorEl, locked) {
    const pop = ensurePreviewPop();
    const spec = PREVIEW_THEMES[preset.id] || PREVIEW_THEMES[''];
    const mode = draft?.theme?.defaultMode === 'light' || draft?.theme?.defaultMode === 'dark'
      ? draft.theme.defaultMode
      : spec.defaultVariant;
    const base = { ...(spec[mode] || spec.dark) };
    if (preset.id === '' && draft?.theme?.accentColor && /^#[0-9a-f]{6}$/i.test(draft.theme.accentColor)) {
      base.accent = draft.theme.accentColor;
    }
    if (preset.id === '' && draft?.theme?.backgroundColor && /^#[0-9a-f]{6}$/i.test(draft.theme.backgroundColor)) {
      base.bg = draft.theme.backgroundColor;
      base.sheet = draft.theme.backgroundColor;
    }

    const headFont = spec.font === 'serif' ? 'var(--serif)' : spec.font === 'mono' ? 'var(--mono)' : 'var(--sans)';
    const stageStyles = ['background:' + base.bg, 'color:' + base.body];
    if (spec.bgWash && (mode === 'dark' || preset.id !== 'celestial-observatory')) {
      stageStyles.push('background:' + spec.bgWash);
    }
    if (spec.grid) {
      const gridLine = mode === 'dark' ? 'rgba(75,192,204,0.08)' : 'rgba(17,102,114,0.08)';
      stageStyles.push('background-image:linear-gradient(' + gridLine + ' 1px,transparent 1px),linear-gradient(90deg,' + gridLine + ' 1px,transparent 1px);background-size:14px 14px');
    } else if (spec.dots) {
      const dotColor = mode === 'dark' ? 'rgba(54,201,198,0.16)' : 'rgba(11,110,120,0.14)';
      stageStyles.push('background-image:radial-gradient(' + dotColor + ' 1px,transparent 1px);background-size:10px 10px');
    }

    const stageChildren = [];
    if (spec.topTrim) {
      stageChildren.push(el('div', { class: 'tp-topbar', style: 'background:' + spec.topTrim }));
    }
    if (spec.banner) {
      stageChildren.push(el('div', {
        class: 'tp-banner',
        style: 'background:' + base.bannerBg + ';border-left:1px solid ' + base.border + ';border-right:1px solid ' + base.border,
      }));
    }

    const siteTitle = (draft?.title || state?.activeSite?.slug || 'Conlang Vault').slice(0, 14);
    const sidebar = el('div', {
      class: 'tp-sidebar',
      style: 'background:' + base.sidebar + ';border:1px solid ' + base.border + ';color:' + base.body,
    }, [
      el('div', { class: 'tp-site-title', style: 'color:' + base.ink + ';font-family:' + headFont, text: siteTitle }),
      el('div', { class: 'tp-search', style: 'background:' + base.sheet + ';border:1px solid ' + base.border + ';color:' + base.muted, text: 'Search…' }),
      el('div', { class: 'tp-nav' }, [
        el('div', { class: 'tp-nav-item', style: 'color:' + base.muted, text: '▾ Phonology' }),
        el('div', { class: 'tp-nav-item', style: 'background:' + base.tagBg + ';color:' + base.accent + ';border-left:2px solid ' + base.accent, text: 'Consonants' }),
        el('div', { class: 'tp-nav-item', style: 'color:' + base.body, text: 'Vowels' }),
        el('div', { class: 'tp-nav-item', style: 'color:' + base.muted, text: '▸ Grammar' }),
        el('div', { class: 'tp-nav-item', style: 'color:' + base.muted, text: '▸ Lexicon' }),
      ]),
    ]);

    const h1Border = spec.doubleRule
      ? 'border-bottom:3px double ' + base.border
      : 'border-bottom:1px solid ' + base.border;
    const sheet = el('div', {
      class: 'tp-sheet',
      style: 'background:' + base.sheet + ';border:1px solid ' + base.border + ';color:' + base.body,
    }, [
      el('div', { class: 'tp-crumb', style: 'color:' + base.muted + ';font-family:var(--mono)', text: 'HOME › PHONOLOGY' }),
      el('div', { class: 'tp-h1', style: 'color:' + base.ink + ';font-family:' + headFont + ';' + h1Border, text: 'Consonants' }),
      el('div', { class: 'tp-tags' }, [
        el('span', { class: 'tp-tag', style: 'background:' + base.tagBg + ';color:' + base.accent, text: '#phonology' }),
        el('span', { class: 'tp-tag', style: 'background:' + base.tagBg + ';color:' + base.accent, text: '#ipa' }),
      ]),
      el('div', { class: 'tp-lines' }, [
        el('div', { class: 'tp-line-row' }, [
          el('span', { class: 'tp-line', style: 'width:56%;background:' + base.body }),
          el('span', { class: 'tp-link', style: 'background:' + base.accent }),
        ]),
        el('div', { class: 'tp-line', style: 'width:88%;background:' + base.body }),
        el('div', { class: 'tp-line', style: 'width:70%;background:' + base.muted }),
      ]),
      el('div', {
        class: 'tp-callout',
        style: 'background:' + base.callout + ';border-left-color:' + base.accent,
      }, [
        el('div', { class: 'tp-callout-title', style: 'color:' + base.accent, text: 'Sound Change · Lenition' }),
        el('div', { class: 'tp-line', style: 'width:78%;background:' + base.body }),
        el('div', { class: 'tp-line', style: 'width:52%;background:' + base.muted }),
      ]),
    ]);

    stageChildren.push(sidebar, sheet);

    pop.replaceChildren(
      el('div', { class: 'tp-chrome' }, [
        el('span', { class: 'tp-dots' }, [el('span'), el('span'), el('span')]),
        el('span', { class: 'tp-url', text: 'langscape.dev/sites/' + (state?.activeSite?.slug || 'demo') }),
        el('span', { text: mode === 'light' ? '☀' : '☾' }),
      ]),
      el('div', { class: 'tp-stage', style: stageStyles.join(';') }, stageChildren),
      el('div', { class: 'tp-caption' }, [
        el('div', { class: 'tp-cap-row' }, [
          el('span', { class: 'tp-cap-name', text: preset.name }),
          el('span', { class: 'tp-cap-mode', text: (locked ? 'Pro · ' : '') + (mode === 'light' ? 'Light' : 'Dark') }),
        ]),
        el('div', { class: 'tp-cap-tag', text: preset.tagline || '' }),
      ]),
    );

    const rect = anchorEl.getBoundingClientRect();
    const popW = 292;
    const popH = 248;
    let left = rect.left + (rect.width - popW) / 2;
    left = Math.max(12, Math.min(window.innerWidth - popW - 12, left));
    let top = rect.top - popH - 10;
    if (top < 12) top = Math.min(window.innerHeight - popH - 12, rect.bottom + 10);
    pop.style.left = Math.round(left) + 'px';
    pop.style.top = Math.round(top) + 'px';
    pop.classList.add('visible');
  }

  function renderAppearanceTab() {
    const site = state.activeSite;
    const isPro = site.plan === 'paid';
    const manifest = site.vaultManifest || { images: [] };
    const manifestImages = Array.isArray(manifest.images) ? manifest.images : [];
    const presets = state.presets || site.presets || [];
    const allPresets = [{
      id: '',
      name: 'Obsidian Default',
      tagline: 'Obsidian’s clean built-in workspace theme in dark & light modes, customizable with your own accent and background colors.',
      swatches: ['#1e1e1e', '#262626', '#8a5cf5'],
    }, ...presets];

    function colorField(labelText, key, fallbackHex) {
      const hexVal = draft.theme[key] || '';
      const picker = el('input', {
        type: 'color',
        value: /^#[0-9a-f]{6}$/i.test(hexVal) ? hexVal : fallbackHex,
        oninput: (e) => {
          draft.theme[key] = e.target.value;
          textIn.value = e.target.value;
          markDirty();
        },
      });
      const textIn = el('input', {
        type: 'text',
        value: hexVal,
        placeholder: 'Auto',
        maxlength: 7,
        oninput: (e) => {
          draft.theme[key] = e.target.value.trim();
          if (/^#[0-9a-f]{6}$/i.test(draft.theme[key])) picker.value = draft.theme[key];
          markDirty();
        },
      });
      return el('div', { class: 'field' }, [
        el('label', { text: labelText }),
        el('div', { class: 'color-input-row' }, [
          picker,
          textIn,
          hexVal ? el('button', {
            class: 'btn btn-ghost btn-sm',
            type: 'button',
            text: 'Clear',
            onclick: () => { draft.theme[key] = ''; dirty = true; render(); },
          }) : null,
        ]),
      ]);
    }

    const bgOptions = [el('option', { value: '', text: 'None' })];
    for (const img of [...new Set([...(draft.theme.backgroundImage ? [draft.theme.backgroundImage] : []), ...manifestImages])]) {
      bgOptions.push(el('option', { value: img, text: img, selected: draft.theme.backgroundImage === img ? 'selected' : null }));
    }

    const cssCounter = el('span', { class: 'help', text: new TextEncoder().encode(draft.theme.customCss || '').length + ' / 16,384 bytes' });
    const hasProAdvanced = Boolean(draft.theme.backgroundImage || draft.theme.customCss);

    const modeOptions = [
      { value: '', label: 'System' },
      { value: 'dark', label: 'Dark' },
      { value: 'light', label: 'Light' },
    ];

    return el('section', { class: 'card' }, [
      !isPro ? el('div', { class: 'banner banner-info', style: 'margin-bottom:16px' }, [
        el('span', { text: 'Free sites include Obsidian Default, custom accent & background colors, and default light/dark mode. Hover any theme to preview; upgrade to Pro to unlock all 11 themes.' }),
        el('button', {
          class: 'btn btn-gold btn-sm',
          type: 'button',
          text: 'Upgrade',
          onclick: () => { activeTab = 'account'; render(); },
        }),
      ]) : null,
      el('div', { class: 'section-block' }, [
        el('div', { class: 'field' }, [
          el('label', { text: 'Default Color Mode' }),
          el('div', { class: 'mode-group', role: 'group', 'aria-label': 'Default site color mode' }, modeOptions.map(opt => el('button', {
            type: 'button',
            class: 'mode-btn' + ((draft.theme.defaultMode || '') === opt.value ? ' active' : ''),
            'aria-pressed': (draft.theme.defaultMode || '') === opt.value ? 'true' : 'false',
            text: opt.label,
            onclick: () => { draft.theme.defaultMode = opt.value; dirty = true; render(); },
          }))),
          el('p', { class: 'help', text: 'Sets whether first-time visitors see Light mode, Dark mode, or their device preference.' }),
        ]),
        el('div', { class: 'field-grid', style: 'margin-top:14px' }, [
          colorField('Accent Color', 'accentColor', '#8a5cf5'),
          colorField('Background Color', 'backgroundColor', '#1e1e1e'),
        ]),
      ]),
      el('div', { class: 'section-block' }, [
        el('div', { class: 'field' }, [
          el('label', { text: 'Theme Preset (hover to preview)' }),
          el('div', { class: 'preset-grid' }, allPresets.map(p => {
            const locked = !isPro && p.id !== '';
            const btn = el('button', {
              type: 'button',
              class: 'preset-btn' + (draft.theme.preset === p.id ? ' selected' : '') + (locked ? ' locked' : ''),
              'aria-disabled': locked ? 'true' : null,
              onclick: () => {
                if (locked) {
                  setBanner('info', p.name + ' requires Pro. Upgrade in the Account tab to unlock all 11 designer themes.');
                  return;
                }
                draft.theme.preset = p.id;
                dirty = true;
                render();
              },
              onfocus: (e) => showThemePreview(p, e.currentTarget, locked),
              onblur: hideThemePreview,
            }, [
              el('div', { class: 'preset-head' }, [
                el('span', { class: 'swatches' }, (p.swatches || []).map(c => el('span', { class: 'swatch', style: 'background:' + c }))),
                locked ? el('span', { class: 'preset-pro', text: 'Pro' }) : null,
              ]),
              el('span', { class: 'preset-name', text: p.name }),
            ]);
            return el('div', {
              class: 'preset-item',
              onmouseenter: () => showThemePreview(p, btn, locked),
              onmouseleave: hideThemePreview,
            }, [btn]);
          })),
        ]),
      ]),
      el('div', { class: 'section-block' }, [
        el('label', { class: 'check-row', style: 'margin:0' }, [
          el('input', {
            type: 'checkbox',
            checked: draft.theme.hideWatermark,
            disabled: !isPro,
            onchange: (e) => { draft.theme.hideWatermark = e.target.checked; markDirty(); },
          }),
          el('span', { text: isPro ? 'Hide “Made with Langscape” watermark' : 'Hide “Made with Langscape” watermark (Pro)' }),
        ]),
        el('details', { class: 'subtle', open: hasProAdvanced ? 'open' : null }, [
          el('summary', { text: isPro ? 'Advanced Pro styling (background image, custom CSS)' : 'Advanced Pro styling (background image, custom CSS — Pro)' }),
          el('div', { class: 'field' }, [
            el('label', { text: 'Background Image (from vault)' }),
            el('select', {
              disabled: !isPro,
              onchange: (e) => { draft.theme.backgroundImage = e.target.value; markDirty(); },
            }, bgOptions),
          ]),
          el('div', { class: 'field' }, [
            el('label', { text: 'Custom CSS' }),
            el('textarea', {
              class: 'mono',
              disabled: !isPro,
              value: draft.theme.customCss,
              placeholder: '/* Optional custom CSS rules */',
              oninput: (e) => {
                draft.theme.customCss = e.target.value;
                cssCounter.textContent = new TextEncoder().encode(draft.theme.customCss).length + ' / 16,384 bytes';
                markDirty();
              },
            }),
            cssCounter,
          ]),
        ]),
      ]),
    ]);
  }

  function renderAccountTab() {
    const account = state.account;
    const site = state.activeSite;
    const providers = state.providers || {};
    const blocks = [];

    if (account) {
      const isPro = account.plan === 'paid';
      const provList = (account.providers || []).map(p => p === 'google' ? 'Google' : 'Discord').join(', ') || 'Connected';
      const actions = [];
      if (providers.google && !(account.providers || []).includes('google')) {
        actions.push(el('button', {
          class: 'btn btn-sm',
          type: 'button',
          text: 'Link Google',
          onclick: async () => {
            try {
              const res = await api('/api/account/link-provider', { method: 'POST', body: { provider: 'google', flow: 'web' } });
              window.location.href = res.url;
            } catch (err) { setBanner('err', err.message); }
          },
        }));
      }
      if (providers.discord && !(account.providers || []).includes('discord')) {
        actions.push(el('button', {
          class: 'btn btn-sm',
          type: 'button',
          text: 'Link Discord',
          onclick: async () => {
            try {
              const res = await api('/api/account/link-provider', { method: 'POST', body: { provider: 'discord', flow: 'web' } });
              window.location.href = res.url;
            } catch (err) { setBanner('err', err.message); }
          },
        }));
      }
      actions.push(el('button', {
        class: 'btn btn-ghost btn-sm',
        type: 'button',
        text: 'Sign out',
        onclick: async () => {
          await api('/api/web/logout', { method: 'POST' }).catch(() => {});
          selectedSlug = '';
          obsidianBridge = null;
          await loadState();
        },
      }));

      blocks.push(el('div', { class: 'section-block' }, [
        el('div', { class: 'kv-row' }, [
          el('span', { class: 'kv-label', text: 'Account' }),
          el('span', { class: 'kv-value', text: account.displayName + (account.email ? ' · ' + account.email : '') }),
        ]),
        el('div', { class: 'kv-row' }, [
          el('span', { class: 'kv-label', text: 'Plan' }),
          el('span', { class: isPro ? 'badge badge-pro' : 'badge', text: isPro ? 'Pro' : 'Free' }),
        ]),
        el('div', { class: 'kv-row' }, [
          el('span', { class: 'kv-label', text: 'Vaults' }),
          el('span', { class: 'kv-value', text: account.siteCount + ' / ' + account.siteLimit }),
        ]),
        el('div', { class: 'kv-row' }, [
          el('span', { class: 'kv-label', text: 'Sign-in' }),
          el('span', { class: 'kv-value', text: provList }),
        ]),
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap;margin-top:12px' }, actions),
      ]));

      const billing = account.billing || {};
      if (billing.enabled) {
        if (isPro) {
          const detail = billing.cancelAtPeriodEnd && billing.periodEnd
            ? ('Cancels ' + formatDate(billing.periodEnd))
            : billing.periodEnd
              ? ('Renews ' + formatDate(billing.periodEnd))
              : 'Pro subscription active';
          blocks.push(el('div', { class: 'section-block' }, [
            el('div', { class: 'kv-row' }, [
              el('span', { class: 'kv-label', text: 'Billing · ' + detail }),
              billing.hasCustomer ? el('button', {
                class: 'btn btn-gold btn-sm',
                type: 'button',
                text: 'Manage subscription',
                onclick: async (e) => {
                  e.currentTarget.disabled = true;
                  try {
                    const res = await api('/api/account/billing/portal', { method: 'POST', body: { fromWeb: true } });
                    window.location.href = res.url;
                  } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
                },
              }) : null,
            ]),
          ]));
        } else {
          blocks.push(el('div', { class: 'section-block' }, [
            el('h2', { class: 'section-title', text: 'Upgrade to Pro' }),
            el('p', { class: 'help', style: 'margin-bottom:12px', text: 'Up to 10 vaults, custom URLs, 1 GB per vault, and all 11 themes.' }),
            el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [
              el('button', {
                class: 'btn btn-primary btn-sm',
                type: 'button',
                text: '$3 / month',
                onclick: async (e) => {
                  e.currentTarget.disabled = true;
                  try {
                    const res = await api('/api/account/billing/checkout', { method: 'POST', body: { interval: 'month', fromWeb: true } });
                    window.location.href = res.url;
                  } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
                },
              }),
              el('button', {
                class: 'btn btn-gold btn-sm',
                type: 'button',
                text: '$24 / year (save 33%)',
                onclick: async (e) => {
                  e.currentTarget.disabled = true;
                  try {
                    const res = await api('/api/account/billing/checkout', { method: 'POST', body: { interval: 'year', fromWeb: true } });
                    window.location.href = res.url;
                  } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
                },
              }),
            ]),
          ]));
        }
      }

      const linkTokenInput = el('input', { type: 'password', placeholder: '64-hex site token', autocomplete: 'off' });
      blocks.push(el('div', { class: 'section-block' }, [
        el('details', { class: 'subtle', style: 'margin-top:0;padding-top:0;border-top:none' }, [
          el('summary', { text: 'Link an existing site token' }),
          el('div', { class: 'inline-row' }, [
            linkTokenInput,
            el('button', {
              class: 'btn btn-sm',
              type: 'button',
              text: 'Link',
              onclick: async () => {
                try {
                  const res = await api('/api/account/sites/link', { method: 'POST', body: { siteToken: linkTokenInput.value.trim() } });
                  selectedSlug = res.site.slug;
                  banner = { kind: 'ok', text: 'Linked ' + res.site.slug + '.' };
                  await loadState(true);
                } catch (err) { setBanner('err', err.message); }
              },
            }),
          ]),
        ]),
      ]));
    } else if (site) {
      const isPro = site.plan === 'paid';
      const billing = site.billing || {};
      const authLinks = [];
      if (providers.google) authLinks.push(el('a', { class: 'btn btn-primary btn-sm', href: '/auth/google/start?flow=web', text: 'Sign in with Google' }));
      if (providers.discord) authLinks.push(el('a', { class: 'btn btn-primary btn-sm', href: '/auth/discord/start?flow=web', text: 'Sign in with Discord' }));
      authLinks.push(el('button', {
        class: 'btn btn-ghost btn-sm',
        type: 'button',
        text: 'Sign out',
        onclick: async () => {
          await api('/api/web/logout', { method: 'POST' }).catch(() => {});
          selectedSlug = '';
          obsidianBridge = null;
          await loadState();
        },
      }));
      blocks.push(el('div', { class: 'section-block' }, [
        el('p', { class: 'help', style: 'margin-bottom:12px', text: 'Signed in with a single-site session. Link Google or Discord to manage up to 10 vaults.' }),
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, authLinks),
      ]));
      if (billing.enabled && !isPro) {
        blocks.push(el('div', { class: 'section-block' }, [
          el('h2', { class: 'section-title', text: 'Upgrade This Site' }),
          el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [
            el('button', {
              class: 'btn btn-primary btn-sm',
              type: 'button',
              text: '$3 / month',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/billing/checkout', { method: 'POST', headers: { 'X-Langscape-Site': site.slug }, body: { interval: 'month', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
            el('button', {
              class: 'btn btn-gold btn-sm',
              type: 'button',
              text: '$24 / year (save 33%)',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/billing/checkout', { method: 'POST', headers: { 'X-Langscape-Site': site.slug }, body: { interval: 'year', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
          ]),
        ]));
      }
    }

    if (site) {
      const siteHeaders = { 'X-Langscape-Site': site.slug };
      blocks.push(el('div', { class: 'section-block' }, [
        el('h2', { class: 'section-title', text: 'Site Actions' }),
        el('div', { style: 'display:flex;gap:8px;flex-wrap:wrap' }, [
          el('button', {
            class: 'btn btn-ghost btn-sm',
            type: 'button',
            disabled: !site.published,
            text: 'Unpublish site',
            onclick: async (e) => {
              if (!window.confirm('Take ' + site.url + ' offline?')) return;
              e.currentTarget.disabled = true;
              try {
                await api('/api/site', { method: 'DELETE', headers: siteHeaders });
                banner = { kind: 'info', text: 'Site unpublished.' };
                await loadState(true);
              } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
            },
          }),
          account ? el('button', {
            class: 'btn btn-ghost btn-sm',
            type: 'button',
            text: 'Delete site',
            onclick: async (e) => {
              if (!window.confirm('Permanently delete ' + site.slug + '? This cannot be undone.')) return;
              e.currentTarget.disabled = true;
              try {
                await api('/api/account/sites/' + encodeURIComponent(site.slug), { method: 'DELETE' });
                selectedSlug = '';
                obsidianBridge = null;
                banner = { kind: 'info', text: 'Site deleted.' };
                await loadState(true);
              } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
            },
          }) : null,
        ]),
      ]));
    }

    return el('section', { class: 'card' }, blocks);
  }

  function render() {
    if (topbarUser) {
      topbarUser.replaceChildren();
      if (state?.authenticated) {
        const isPro = (state.account?.plan || state.activeSite?.plan) === 'paid';
        topbarUser.appendChild(el('span', { class: isPro ? 'badge badge-pro' : 'badge', text: isPro ? 'Pro' : 'Free' }));
      }
    }

    root.replaceChildren();
    if (!state) {
      root.appendChild(el('div', { class: 'card welcome-card', style: 'text-align:center' }, [
        el('p', { class: 'help', text: 'Loading publish settings…' }),
      ]));
      return;
    }
    if (!state.authenticated) {
      root.appendChild(renderWelcome());
      return;
    }

    const site = state.activeSite;
    const tabs = [
      { id: 'site', label: 'Site', disabled: !site },
      { id: 'appearance', label: 'Appearance', disabled: !site },
      { id: 'account', label: 'Account', disabled: false },
    ];
    if (!site && activeTab !== 'account') activeTab = 'account';

    const tabBar = el('div', { class: 'tabs', role: 'tablist' }, tabs.map(t => el('button', {
      type: 'button',
      role: 'tab',
      'aria-selected': activeTab === t.id ? 'true' : 'false',
      class: 'tab' + (activeTab === t.id ? ' active' : ''),
      disabled: t.disabled,
      text: t.label,
      onclick: () => { activeTab = t.id; render(); },
    })));

    let tabPanel = null;
    if (activeTab === 'site' && site) tabPanel = renderSiteTab();
    else if (activeTab === 'appearance' && site) tabPanel = renderAppearanceTab();
    else tabPanel = renderAccountTab();

    const saveBar = site ? el('div', { id: 'save-bar', class: 'save-bar', hidden: !dirty }, [
      el('span', { class: 'save-hint', text: 'Unsaved changes' }),
      el('div', { class: 'save-actions' }, [
        el('button', {
          class: 'btn btn-ghost btn-sm',
          type: 'button',
          text: 'Discard',
          onclick: () => { initDraft(site); render(); },
        }),
        el('button', {
          class: 'btn btn-primary btn-sm',
          type: 'button',
          text: 'Save settings',
          onclick: (e) => saveAllSettings(e.currentTarget),
        }),
      ]),
    ]) : null;

    root.appendChild(el('main', {}, [
      renderBanner(),
      renderSiteHeader(),
      tabBar,
      tabPanel,
      saveBar,
    ]));
  }

  render();
  loadState(Boolean(banner));
})();
`;

export function publishSettingsPage() {
  const nonce = base64Url(crypto.getRandomValues(new Uint8Array(16)));
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>Publish Settings · Langscape</title>
${ATREIDES_FONT_PRELOADS}
<style>${CSS}</style>
</head>
<body>
<div class="sand-haze" aria-hidden="true"></div>
<canvas class="sand-drift" aria-hidden="true"></canvas>
<div class="shell">
  <header class="topbar">
    <a class="brand" href="/publish">
      ${lamAlifSvg({ className: 'brand-mark', width: 18, height: 26, strokeWidth: 2.5 })}
      <span class="brand-title">Langscape</span>
      <span class="brand-sub">Publish</span>
    </a>
    <div class="topbar-right">
      <span id="topbar-user"></span>
      <button id="theme-toggle" class="darkmode" type="button" aria-label="Switch to light mode" title="Switch to light mode">
        <svg class="dayIcon" viewBox="0 0 35 35" aria-hidden="true"><path d="M6,17.5C6,16.672,5.328,16,4.5,16h-3C0.672,16,0,16.672,0,17.5 S0.672,19,1.5,19h3C5.328,19,6,18.328,6,17.5z M7.5,26c-0.414,0-0.789,0.168-1.061,0.439l-2,2C4.168,28.711,4,29.086,4,29.5 C4,30.328,4.671,31,5.5,31c0.414,0,0.789-0.168,1.06-0.44l2-2C8.832,28.289,9,27.914,9,27.5C9,26.672,8.329,26,7.5,26z M17.5,6 C18.329,6,19,5.328,19,4.5v-3C19,0.672,18.329,0,17.5,0S16,0.672,16,1.5v3C16,5.328,16.671,6,17.5,6z M27.5,9 c0.414,0,0.789-0.168,1.06-0.439l2-2C30.832,6.289,31,5.914,31,5.5C31,4.672,30.329,4,29.5,4c-0.414,0-0.789,0.168-1.061,0.44 l-2,2C26.168,6.711,26,7.086,26,7.5C26,8.328,26.671,9,27.5,9z M6.439,8.561C6.711,8.832,7.086,9,7.5,9C8.328,9,9,8.328,9,7.5 c0-0.414-0.168-0.789-0.439-1.061l-2-2C6.289,4.168,5.914,4,5.5,4C4.672,4,4,4.672,4,5.5c0,0.414,0.168,0.789,0.439,1.06 L6.439,8.561z M33.5,16h-3c-0.828,0-1.5,0.672-1.5,1.5s0.672,1.5,1.5,1.5h3c0.828,0,1.5-0.672,1.5-1.5S34.328,16,33.5,16z M28.561,26.439C28.289,26.168,27.914,26,27.5,26c-0.828,0-1.5,0.672-1.5,1.5c0,0.414,0.168,0.789,0.439,1.06l2,2 C28.711,30.832,29.086,31,29.5,31c0.828,0,1.5-0.672,1.5-1.5c0-0.414-0.168-0.789-0.439-1.061L28.561,26.439z M17.5,29 c-0.829,0-1.5,0.672-1.5,1.5v3c0,0.828,0.671,1.5,1.5,1.5s1.5-0.672,1.5-1.5v-3C19,29.672,18.329,29,17.5,29z M17.5,7 C11.71,7,7,11.71,7,17.5S11.71,28,17.5,28S28,23.29,28,17.5S23.29,7,17.5,7z M17.5,25c-4.136,0-7.5-3.364-7.5-7.5 c0-4.136,3.364-7.5,7.5-7.5c4.136,0,7.5,3.364,7.5,7.5C25,21.636,21.636,25,17.5,25z"/></svg>
        <svg class="nightIcon" viewBox="0 0 100 100" aria-hidden="true"><path d="M96.76,66.458c-0.853-0.852-2.15-1.064-3.23-0.534c-6.063,2.991-12.858,4.571-19.655,4.571 C62.022,70.495,50.88,65.88,42.5,57.5C29.043,44.043,25.658,23.536,34.076,6.47c0.532-1.08,0.318-2.379-0.534-3.23 c-0.851-0.852-2.15-1.064-3.23-0.534c-4.918,2.427-9.375,5.619-13.246,9.491c-9.447,9.447-14.65,22.008-14.65,35.369 c0,13.36,5.203,25.921,14.65,35.368s22.008,14.65,35.368,14.65c13.361,0,25.921-5.203,35.369-14.65 c3.872-3.871,7.064-8.328,9.491-13.246C97.826,68.608,97.611,67.309,96.76,66.458z"/></svg>
      </button>
    </div>
  </header>
  <div id="app"></div>
  <footer class="footer">
    <span class="footer-brand">${lamAlifSvg({ className: 'brand-mark-sm', width: 12, height: 18, strokeWidth: 2.7 })}<span>Langscape Publish</span></span>
    <span class="footer-links">
      <a href="/catalogue">Catalogue</a>
      <a href="/privacy">Privacy</a>
      <a href="/terms">Terms</a>
    </span>
  </footer>
</div>
<script nonce="${nonce}">${APP_SCRIPT}</script>
</body>
</html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
