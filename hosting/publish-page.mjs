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
.btn-icon {
  padding: 5px 9px;
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
}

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
.preset-btn {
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
.preset-btn:hover:not(:disabled) { border-color: var(--gold); }
.preset-btn.selected {
  border-color: var(--gold-bright);
  background: var(--teal-tint);
  box-shadow: inset 2px 0 0 var(--gold-bright);
}
.preset-btn:disabled { opacity: 0.48; cursor: not-allowed; }
.preset-name { font-size: 0.83rem; font-weight: 500; color: var(--ink); }
.swatches { display: inline-flex; gap: 4px; }
.swatch {
  width: 12px;
  height: 12px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.22);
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
  html::after, body::after { animation: none !important; }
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
    if (themeBtn) themeBtn.textContent = mode === 'light' ? 'Dark' : 'Light';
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

  let orbitUid = 0;
  function makeOrbitBtn(node) {
    node.classList.add('at-orbit-btn');
    const ns = 'http://www.w3.org/2000/svg';
    const s = (tag, attrs = {}, kids = []) => {
      const n = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
      for (const kid of kids) n.appendChild(kid);
      return n;
    };
    const uid = 'pub-' + (++orbitUid);
    const maskId = 'orbit-mask-' + uid;
    const gradId = 'orbit-fade-' + uid;
    const innerAngles = [12, 42, 72, 102, 132, 162, 192, 222, 252, 282, 312, 342];
    const outerAngles = [6, 28.5, 51, 73.5, 96, 118.5, 141, 163.5, 186, 208.5, 231, 253.5, 276, 298.5, 321, 343.5];
    const makeRays = (angles, r1, r2a, r2b) => angles.map((deg, idx) => {
      const rad = (deg * Math.PI) / 180;
      const r2 = idx % 2 === 0 ? r2a : r2b;
      return s('line', {
        pathLength: 100,
        x1: (Math.cos(rad) * r1).toFixed(1),
        y1: (Math.sin(rad) * r1).toFixed(1),
        x2: (Math.cos(rad) * r2).toFixed(1),
        y2: (Math.sin(rad) * r2).toFixed(1),
      });
    });
    const svg = s('svg', { class: 'at-orbit-svg', viewBox: '-150 -92 300 184', 'aria-hidden': 'true' }, [
      s('defs', {}, [
        s('radialGradient', { id: gradId }, [
          s('stop', { offset: '0%', 'stop-color': '#000' }),
          s('stop', { offset: '52%', 'stop-color': '#000' }),
          s('stop', { offset: '100%', 'stop-color': '#fff' }),
        ]),
        s('mask', { id: maskId, maskUnits: 'userSpaceOnUse', x: -150, y: -92, width: 300, height: 184 }, [
          s('rect', { x: -150, y: -92, width: 300, height: 184, fill: '#fff' }),
          s('circle', { cx: 36, cy: -42, r: 13, fill: 'url(#' + gradId + ')' }),
          s('circle', { cx: -36, cy: 42, r: 13, fill: 'url(#' + gradId + ')' }),
          s('circle', { cx: -54, cy: -46, r: 15, fill: 'url(#' + gradId + ')' }),
          s('circle', { cx: 54, cy: 46, r: 15, fill: 'url(#' + gradId + ')' }),
        ]),
      ]),
      s('g', { mask: 'url(#' + maskId + ')' }, [
        s('g', { class: 'orbit-spin-inner' }, [s('g', { class: 'orbit-lines-inner' }, makeRays(innerAngles, 26, 61, 55))]),
        s('g', { class: 'orbit-spin-outer' }, [s('g', { class: 'orbit-lines-outer' }, makeRays(outerAngles, 55, 82, 76))]),
      ]),
      s('path', { class: 'orbit-arc', pathLength: 100, d: 'M28.3,-38.4 A8.5,8.5 0 1,1 39.6,-34.3' }),
      s('path', { class: 'orbit-arc', pathLength: 100, d: 'M-28.3,38.4 A8.5,8.5 0 1,1 -39.6,34.3' }),
      s('path', { class: 'orbit-arc orbit-arc-outer', pathLength: 100, d: 'M-56.6,-36.3 A10,10 0 1,1 -44.3,-43.4' }),
      s('path', { class: 'orbit-arc orbit-arc-outer', pathLength: 100, d: 'M56.6,36.3 A10,10 0 1,1 44.3,43.4' }),
    ]);
    node.appendChild(svg);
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
      if (isPro) body.theme = draft.theme;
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

  function renderAppearanceTab() {
    const site = state.activeSite;
    const isPro = site.plan === 'paid';
    const manifest = site.vaultManifest || { images: [] };
    const manifestImages = Array.isArray(manifest.images) ? manifest.images : [];
    const presets = state.presets || site.presets || [];
    const allPresets = [{ id: '', name: 'Default', swatches: ['#faf8f8', '#284b63', '#84a59d'] }, ...presets];

    function colorField(labelText, key, fallbackHex) {
      const hexVal = draft.theme[key] || '';
      const picker = el('input', {
        type: 'color',
        value: /^#[0-9a-f]{6}$/i.test(hexVal) ? hexVal : fallbackHex,
        disabled: !isPro,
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
        disabled: !isPro,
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
            disabled: !isPro,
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
    const hasAdvanced = Boolean(draft.theme.accentColor || draft.theme.backgroundColor || draft.theme.backgroundImage || draft.theme.customCss);

    return el('section', { class: 'card' }, [
      !isPro ? el('div', { class: 'banner banner-info', style: 'margin-bottom:16px' }, [
        el('span', { text: 'Themes, custom CSS, and watermark removal require Pro.' }),
        el('button', {
          class: 'btn btn-gold btn-sm',
          type: 'button',
          text: 'Upgrade',
          onclick: () => { activeTab = 'account'; render(); },
        }),
      ]) : null,
      el('div', { class: 'field' }, [
        el('label', { text: 'Theme Preset' }),
        el('div', { class: 'preset-grid' }, allPresets.map(p => el('button', {
          type: 'button',
          class: 'preset-btn' + (draft.theme.preset === p.id ? ' selected' : ''),
          disabled: !isPro,
          title: p.tagline || p.name,
          onclick: () => { draft.theme.preset = p.id; dirty = true; render(); },
        }, [
          el('span', { class: 'swatches' }, (p.swatches || []).map(c => el('span', { class: 'swatch', style: 'background:' + c }))),
          el('span', { class: 'preset-name', text: p.name }),
        ]))),
      ]),
      el('label', { class: 'check-row', style: 'margin-top:14px' }, [
        el('input', {
          type: 'checkbox',
          checked: draft.theme.hideWatermark,
          disabled: !isPro,
          onchange: (e) => { draft.theme.hideWatermark = e.target.checked; markDirty(); },
        }),
        el('span', { text: 'Hide “Made with Langscape” watermark' }),
      ]),
      el('details', { class: 'subtle', open: hasAdvanced ? 'open' : null }, [
        el('summary', { text: 'Advanced styling (colors, background, CSS)' }),
        el('div', { class: 'field-grid' }, [
          colorField('Accent Color', 'accentColor', '#c4b08b'),
          colorField('Background Color', 'backgroundColor', '#050607'),
        ]),
        el('div', { class: 'field', style: 'margin-top:14px' }, [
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
<div class="shell">
  <header class="topbar">
    <a class="brand" href="/publish">
      ${lamAlifSvg({ className: 'brand-mark', width: 18, height: 26, strokeWidth: 2.5 })}
      <span class="brand-title">Langscape</span>
      <span class="brand-sub">Publish</span>
    </a>
    <div class="topbar-right">
      <span id="topbar-user"></span>
      <button id="theme-toggle" class="btn btn-icon" type="button" aria-label="Toggle light or dark theme">Light</button>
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
