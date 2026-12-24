// Atreides-themed Publish Settings web dashboard served at GET /publish on api.langscape.dev.
// Strict CSP: zero inline event handlers, nonce-protected module script, safe DOM construction.

function base64Url(bytes) {
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const CSS = `
:root {
  color-scheme: dark;
  --bg: #0b0c0d;
  --bg-lift: #161819;
  --surface: rgba(17, 19, 20, 0.94);
  --surface-alt: #141718;
  --surface-input: #0e1011;
  --ink: #e5ded0;
  --ink-body: #d3cec3;
  --muted: #9fa4a0;
  --gold: #c4b08b;
  --gold-bright: #e4d7bc;
  --teal: #1a3129;
  --teal-hover: #234237;
  --teal-tint: rgba(26, 49, 41, 0.45);
  --teal-banner: rgba(21, 41, 34, 0.52);
  --teal-text: #8bb5a4;
  --crimson: #7a342c;
  --crimson-soft: rgba(122, 52, 44, 0.24);
  --crimson-text: #d98d82;
  --line: rgba(196, 176, 139, 0.21);
  --line-strong: rgba(196, 176, 139, 0.44);
  --shadow: 0 14px 36px rgba(0, 0, 0, 0.52);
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
  --teal: #1d4538;
  --teal-hover: #16362b;
  --teal-tint: rgba(29, 69, 56, 0.1);
  --teal-banner: rgba(29, 69, 56, 0.075);
  --teal-text: #1d4538;
  --crimson: #7a342c;
  --crimson-soft: rgba(122, 52, 44, 0.14);
  --crimson-text: #7a342c;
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
      var(--crimson-soft) 68%,
      var(--crimson-soft) calc(68% + 1.5px),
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
      var(--crimson-soft) calc(94% - 1.5px),
      var(--crimson-soft) 94%,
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
  background: linear-gradient(90deg, #1b342b 0%, rgba(122, 52, 44, 0.62) 18%, var(--gold) 50%, rgba(122, 52, 44, 0.62) 82%, #1b342b 100%);
}

a { color: var(--gold); text-decoration: none; }
a:hover { color: var(--gold-bright); text-decoration: underline; }

.shell {
  max-width: 1180px;
  margin: 0 auto;
  padding: 20px 22px 64px;
}

.topbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  padding: 14px 0 22px;
  border-bottom: 1px solid var(--line);
  margin-bottom: 26px;
  flex-wrap: wrap;
}

.brand {
  display: flex;
  align-items: center;
  gap: 12px;
  color: var(--ink);
  text-decoration: none;
}
.brand:hover { text-decoration: none; color: var(--gold-bright); }
.brand-mark {
  width: 34px;
  height: 34px;
  display: grid;
  place-items: center;
  border: 1px solid var(--line-strong);
  background: var(--teal);
  color: #e4d7bc;
  border-radius: 2px;
  flex-shrink: 0;
}
.brand-title {
  font-family: var(--serif);
  font-size: 1.25rem;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--ink);
  line-height: 1.1;
}
.brand-sub {
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.18em;
  text-transform: uppercase;
  color: var(--gold);
  display: block;
  margin-top: 2px;
}

.topbar-nav {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.nav-link {
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--muted);
  padding: 6px 10px;
  border-radius: 2px;
}
.nav-link:hover { color: var(--gold-bright); background: var(--teal-tint); text-decoration: none; }

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 8px 15px;
  border-radius: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface-alt);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.88rem;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.18s ease, border-color 0.18s ease, color 0.18s ease;
  text-decoration: none;
}
.btn:hover:not(:disabled) {
  border-color: var(--gold-bright);
  color: var(--gold-bright);
  text-decoration: none;
}
.btn:disabled { opacity: 0.48; cursor: not-allowed; }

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
  background: rgba(196, 176, 139, 0.14);
  border-color: var(--gold);
  color: var(--gold-bright);
}
.btn-gold:hover:not(:disabled) {
  background: rgba(196, 176, 139, 0.24);
}

.btn-danger {
  background: transparent;
  border-color: rgba(185, 105, 94, 0.45);
  color: var(--crimson-text);
}
.btn-danger:hover:not(:disabled) {
  background: var(--crimson-soft);
  border-color: var(--crimson-text);
  color: #f4d6d1;
}

.btn-sm { padding: 5px 11px; font-size: 0.8rem; }
.btn-icon { padding: 6px 9px; font-family: var(--mono); font-size: 0.74rem; letter-spacing: 0.1em; text-transform: uppercase; }

.kicker {
  font-family: var(--mono);
  font-size: 0.7rem;
  letter-spacing: 0.2em;
  text-transform: uppercase;
  color: var(--gold);
  margin: 0 0 8px;
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 2px 8px;
  border-radius: 2px;
  font-family: var(--mono);
  font-size: 0.68rem;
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
  border-color: rgba(126, 163, 148, 0.5);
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
.card + .card { margin-top: 18px; }
.card-head {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  margin-bottom: 16px;
  border-bottom: 1px solid var(--line);
  flex-wrap: wrap;
}
.card-title {
  margin: 0;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.24rem;
  color: var(--ink);
  letter-spacing: 0.02em;
}

.banner {
  padding: 12px 16px;
  border-radius: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface-alt);
  margin-bottom: 18px;
  font-size: 0.9rem;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
}
.banner-ok { border-color: rgba(126, 163, 148, 0.6); background: var(--teal-tint); color: var(--ink); }
.banner-err { border-color: rgba(185, 105, 94, 0.65); background: var(--crimson-soft); color: var(--ink); }
.banner-info { border-color: var(--gold); background: rgba(196, 176, 139, 0.09); color: var(--ink); }

.welcome-wrap {
  max-width: 780px;
  margin: 28px auto 0;
}
.welcome-hero {
  text-align: left;
  padding: 34px 36px;
}
.welcome-hero h1 {
  font-family: var(--serif);
  font-weight: 400;
  font-size: clamp(1.75rem, 3.2vw, 2.35rem);
  line-height: 1.2;
  color: var(--ink);
  margin: 0 0 10px;
}
.welcome-hero p.lead {
  color: var(--muted);
  font-size: 1rem;
  margin: 0 0 24px;
  max-width: 58ch;
}
.auth-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-bottom: 20px;
}
.plan-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 14px;
  margin-top: 24px;
  padding-top: 22px;
  border-top: 1px solid var(--line);
}
.plan-box {
  padding: 16px 18px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: var(--surface-alt);
}
.plan-box.pro { border-color: var(--line-strong); }
.plan-box h3 {
  margin: 0 0 6px;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.1rem;
  color: var(--ink);
}
.plan-box ul {
  margin: 10px 0 0;
  padding-left: 18px;
  color: var(--muted);
  font-size: 0.86rem;
}
.plan-box li { margin-bottom: 4px; }

.dashboard {
  display: grid;
  grid-template-columns: 300px minmax(0, 1fr);
  gap: 22px;
  align-items: start;
}
@media (max-width: 900px) {
  .dashboard { grid-template-columns: 1fr; }
}

.rail .card { padding: 18px 20px; }

.account-name {
  font-family: var(--serif);
  font-size: 1.15rem;
  color: var(--ink);
  margin: 0 0 2px;
}
.account-email {
  font-size: 0.84rem;
  color: var(--muted);
  margin: 0 0 12px;
  word-break: break-all;
}
.meta-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  font-size: 0.84rem;
  color: var(--muted);
  padding: 6px 0;
  border-top: 1px solid var(--line);
}
.meta-row strong { color: var(--ink); font-weight: 500; }

.site-list {
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin: 12px 0;
}
.site-item {
  width: 100%;
  text-align: left;
  padding: 10px 12px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  color: var(--ink-body);
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.site-item:hover { border-color: var(--gold); }
.site-item.active {
  background: var(--teal-tint);
  border-color: var(--gold);
  box-shadow: inset 2px 0 0 var(--gold-bright);
}
.site-item-title {
  font-weight: 500;
  color: var(--ink);
  display: block;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.site-item-slug {
  font-family: var(--mono);
  font-size: 0.74rem;
  color: var(--muted);
  display: block;
}

.site-hero {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  gap: 16px;
  flex-wrap: wrap;
}
.site-hero h1 {
  margin: 0 0 6px;
  font-family: var(--serif);
  font-weight: 400;
  font-size: 1.7rem;
  color: var(--ink);
  line-height: 1.2;
}
.site-url-row {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
  font-family: var(--mono);
  font-size: 0.84rem;
}
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.obsidian-box {
  margin-top: 16px;
  padding: 14px 16px;
  border: 1px solid var(--line-strong);
  border-radius: 2px;
  background: var(--surface-alt);
}
.obsidian-box p { margin: 0 0 10px; font-size: 0.88rem; color: var(--muted); }
.code-row { display: flex; gap: 8px; align-items: center; flex-wrap: wrap; }

.field-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(230px, 1fr));
  gap: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 5px;
  margin-bottom: 14px;
}
.field:last-child { margin-bottom: 0; }
.field label, .field-label {
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
}
.field input[type="text"],
.field input[type="password"],
.field select,
.field textarea {
  width: 100%;
  padding: 9px 11px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.9rem;
}
.field textarea { resize: vertical; min-height: 82px; }
.field textarea.mono { font-family: var(--mono); font-size: 0.82rem; min-height: 130px; }
.field input:focus, .field select:focus, .field textarea:focus {
  outline: none;
  border-color: var(--gold);
}
.field input:disabled, .field select:disabled, .field textarea:disabled {
  opacity: 0.52;
  cursor: not-allowed;
}
.help {
  font-size: 0.8rem;
  color: var(--muted);
  margin: 2px 0 0;
}

.inline-row {
  display: flex;
  gap: 8px;
  align-items: center;
}
.inline-row > input, .inline-row > select { flex: 1; min-width: 0; }

.check-row {
  display: flex;
  align-items: center;
  gap: 10px;
  margin: 10px 0;
  cursor: pointer;
  color: var(--ink-body);
  font-size: 0.92rem;
}
.check-row input[type="checkbox"] {
  width: 16px;
  height: 16px;
  accent-color: var(--gold);
  cursor: pointer;
}

.preset-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(152px, 1fr));
  gap: 9px;
  margin-bottom: 16px;
}
.preset-btn {
  text-align: left;
  padding: 10px 11px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  color: var(--ink-body);
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 6px;
  transition: border-color 0.16s ease, background-color 0.16s ease;
}
.preset-btn:hover:not(:disabled) { border-color: var(--gold); }
.preset-btn.selected {
  border-color: var(--gold-bright);
  background: var(--teal-tint);
  box-shadow: inset 2px 0 0 var(--gold-bright);
}
.preset-btn:disabled { opacity: 0.52; cursor: not-allowed; }
.preset-name { font-size: 0.84rem; font-weight: 500; color: var(--ink); }
.swatches { display: inline-flex; gap: 4px; }
.swatch {
  width: 13px;
  height: 13px;
  border-radius: 999px;
  border: 1px solid rgba(255, 255, 255, 0.24);
}

.color-input-row {
  display: flex;
  align-items: center;
  gap: 8px;
}
.color-input-row input[type="color"] {
  width: 38px;
  height: 36px;
  padding: 2px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  cursor: pointer;
}
.color-input-row input[type="text"] {
  font-family: var(--mono);
  font-size: 0.84rem;
}

.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
  margin: 8px 0 12px;
}
.chip {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 9px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  font-family: var(--mono);
  font-size: 0.78rem;
  color: var(--ink-body);
}
.chip button {
  border: none;
  background: none;
  color: var(--muted);
  cursor: pointer;
  padding: 0 2px;
  font-size: 0.95rem;
  line-height: 1;
}
.chip button:hover { color: var(--crimson-text); }

.folder-checks {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
  gap: 6px 12px;
  max-height: 180px;
  overflow-y: auto;
  padding: 10px 12px;
  border: 1px solid var(--line);
  border-radius: 2px;
  background: var(--surface-input);
}

.save-bar {
  position: sticky;
  bottom: 14px;
  z-index: 30;
  margin-top: 20px;
  padding: 14px 18px;
  border-radius: 3px;
  border: 1px solid var(--line-strong);
  background: var(--surface);
  box-shadow: var(--shadow);
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
}
.save-hint { font-size: 0.85rem; color: var(--muted); }

details.subtle {
  margin-top: 14px;
  padding-top: 12px;
  border-top: 1px solid var(--line);
}
details.subtle summary {
  cursor: pointer;
  font-size: 0.84rem;
  color: var(--gold);
  font-family: var(--mono);
  letter-spacing: 0.08em;
}
details.subtle[open] summary { margin-bottom: 10px; }

.danger-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  padding: 12px 0;
  border-top: 1px solid var(--line);
  flex-wrap: wrap;
}
.danger-row:first-of-type { border-top: none; padding-top: 0; }
.danger-row h4 { margin: 0 0 2px; font-size: 0.94rem; color: var(--ink); font-weight: 500; }
.danger-row p { margin: 0; font-size: 0.83rem; color: var(--muted); }

.footer {
  margin-top: 44px;
  padding-top: 16px;
  border-top: 1px solid var(--line);
  display: flex;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  font-size: 0.82rem;
  color: var(--muted);
}
.footer-links { display: flex; gap: 16px; flex-wrap: wrap; }
.hidden { display: none !important; }
`;

const APP_SCRIPT = `
(() => {
  const root = document.getElementById('app');
  const themeBtn = document.getElementById('theme-toggle');

  function applyUiTheme(mode) {
    if (mode === 'light') document.documentElement.setAttribute('data-theme', 'light');
    else document.documentElement.removeAttribute('data-theme');
    if (themeBtn) themeBtn.textContent = mode === 'light' ? 'Dark' : 'Light';
  }
  try {
    applyUiTheme(localStorage.getItem('langscape_publish_ui_theme') || 'dark');
  } catch { applyUiTheme('dark'); }
  if (themeBtn) {
    themeBtn.addEventListener('click', () => {
      const next = document.documentElement.getAttribute('data-theme') === 'light' ? 'dark' : 'light';
      applyUiTheme(next);
      try { localStorage.setItem('langscape_publish_ui_theme', next); } catch {}
    });
  }

  let state = null;
  let selectedSlug = new URLSearchParams(window.location.search).get('site') || '';
  let banner = null; // { kind: 'ok'|'err'|'info', text: string }
  let obsidianBridge = null; // { deepLink, code, slug, mode }
  let dirty = false;
  let draft = null;

  const query = new URLSearchParams(window.location.search);
  const billingParam = query.get('billing');
  const linkedParam = query.get('linked');
  if (billingParam === 'success') {
    banner = { kind: 'ok', text: 'Langscape Publish Pro is active. Up to 10 vaults, custom addresses, and all themes are unlocked.' };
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
    dirty = true;
    const hint = document.getElementById('save-hint');
    if (hint) hint.textContent = 'Unsaved changes · click Save settings, then click Update in Obsidian.';
  }

  function renderBanner() {
    if (!banner) return null;
    return el('div', { class: 'banner banner-' + banner.kind }, [
      el('span', { text: banner.text }),
      el('button', {
        class: 'btn btn-sm',
        type: 'button',
        text: 'Dismiss',
        onclick: () => { banner = null; render(); },
      }),
    ]);
  }

  function renderWelcome() {
    const providers = state?.providers || { google: false, discord: false };
    const authButtons = [];
    if (providers.google) {
      authButtons.push(el('a', { class: 'btn btn-primary', href: '/auth/google/start?flow=web', text: 'Sign in with Google' }));
    }
    if (providers.discord) {
      authButtons.push(el('a', { class: 'btn btn-primary', href: '/auth/discord/start?flow=web', text: 'Sign in with Discord' }));
    }
    authButtons.push(el('button', {
      class: 'btn btn-gold',
      type: 'button',
      text: 'Start free site (no account)',
      onclick: async (e) => {
        e.currentTarget.disabled = true;
        try {
          const res = await api('/api/web/claim', { method: 'POST' });
          selectedSlug = res.site?.slug || '';
          banner = { kind: 'ok', text: 'Free site created. Click “Connect to Obsidian” below to link your vault.' };
          await loadState(true);
        } catch (err) {
          setBanner('err', err.message);
        }
      },
    }));

    const tokenInput = el('input', { type: 'password', placeholder: '64-character recovery token', autocomplete: 'off' });
    const tokenDetails = el('details', { class: 'subtle' }, [
      el('summary', { text: 'Have an existing site recovery token?' }),
      el('div', { class: 'inline-row' }, [
        tokenInput,
        el('button', {
          class: 'btn',
          type: 'button',
          text: 'Open site',
          onclick: async () => {
            try {
              const res = await api('/api/web/token-login', { method: 'POST', body: { token: tokenInput.value.trim() } });
              selectedSlug = res.site?.slug || '';
              banner = { kind: 'ok', text: 'Connected to ' + selectedSlug + '.' };
              await loadState(true);
            } catch (err) {
              setBanner('err', err.message);
            }
          },
        }),
      ]),
    ]);

    return el('div', { class: 'welcome-wrap' }, [
      renderBanner(),
      el('section', { class: 'card welcome-hero' }, [
        el('p', { class: 'kicker', text: 'Langscape Publish' }),
        el('h1', { text: 'Configure & publish your conlang vaults' }),
        el('p', { class: 'lead', text: 'Manage your site address, Atreides and codex themes, catalogue listing, exclusions, and Pro subscription here—then click Update in Obsidian whenever your vault changes.' }),
        el('div', { class: 'auth-actions' }, authButtons),
        tokenDetails,
        el('div', { class: 'plan-grid' }, [
          el('div', { class: 'plan-box' }, [
            el('span', { class: 'badge', text: 'Free' }),
            el('h3', { text: 'Single Vault' }),
            el('ul', {}, [
              el('li', { text: '1 published vault on langscape.dev' }),
              el('li', { text: 'Up to 10 MB per upload' }),
              el('li', { text: 'SPA navigation, Search, Bases, Phonstats, Lash & Glosses' }),
            ]),
          ]),
          el('div', { class: 'plan-box pro' }, [
            el('span', { class: 'badge badge-pro', text: 'Pro · $3/mo or $24/yr' }),
            el('h3', { text: 'Multi-Vault Charter' }),
            el('ul', {}, [
              el('li', { text: 'Up to 10 published vaults per account' }),
              el('li', { text: 'Custom site addresses & up to 1 GB per vault' }),
              el('li', { text: 'All 11 themes (including Atreides), custom CSS & watermark toggle' }),
            ]),
          ]),
        ]),
      ]),
    ]);
  }

  function renderRail() {
    const account = state.account;
    const sites = state.sites || [];
    const active = state.activeSite;
    const providers = state.providers || {};
    const railChildren = [];

    if (account) {
      const isPro = account.plan === 'paid';
      const provList = (account.providers || []).map(p => p === 'google' ? 'Google' : 'Discord').join(', ') || 'Connected';
      const linkActions = [];
      if (providers.google && !(account.providers || []).includes('google')) {
        linkActions.push(el('button', {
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
        linkActions.push(el('button', {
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
      linkActions.push(el('button', {
        class: 'btn btn-sm',
        type: 'button',
        text: 'Sign out',
        onclick: async () => {
          await api('/api/web/logout', { method: 'POST' }).catch(() => {});
          selectedSlug = '';
          obsidianBridge = null;
          await loadState();
        },
      }));

      railChildren.push(el('section', { class: 'card' }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px' }, [
          el('p', { class: 'kicker', style: 'margin:0', text: 'Account' }),
          el('span', { class: isPro ? 'badge badge-pro' : 'badge', text: isPro ? 'Pro' : 'Free' }),
        ]),
        el('p', { class: 'account-name', text: account.displayName }),
        account.email ? el('p', { class: 'account-email', text: account.email }) : null,
        el('div', { class: 'meta-row' }, [el('span', { text: 'Vaults' }), el('strong', { text: account.siteCount + ' / ' + account.siteLimit })]),
        el('div', { class: 'meta-row' }, [el('span', { text: 'Sign-in' }), el('strong', { text: provList })]),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px;margin-top:14px' }, linkActions),
      ]));

      // Billing card
      const billing = account.billing || {};
      if (billing.enabled) {
        const billingBody = [];
        if (isPro) {
          const detail = billing.cancelAtPeriodEnd && billing.periodEnd
            ? ('Cancels on ' + formatDate(billing.periodEnd))
            : billing.periodEnd
              ? ('Renews ' + formatDate(billing.periodEnd) + (billing.interval ? ' (' + billing.interval + 'ly)' : ''))
              : 'Pro subscription active';
          billingBody.push(el('p', { class: 'help', style: 'margin-bottom:12px', text: detail }));
          if (billing.hasCustomer) {
            billingBody.push(el('button', {
              class: 'btn btn-gold',
              style: 'width:100%',
              type: 'button',
              text: 'Manage subscription',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/account/billing/portal', { method: 'POST', body: { fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }));
          }
        } else {
          billingBody.push(el('p', { class: 'help', style: 'margin-bottom:12px', text: 'Unlock 10 vaults, custom URLs, 1 GB storage, and all 11 themes.' }));
          billingBody.push(el('div', { style: 'display:flex;flex-direction:column;gap:8px' }, [
            el('button', {
              class: 'btn btn-primary',
              type: 'button',
              text: 'Upgrade · $3/month',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/account/billing/checkout', { method: 'POST', body: { interval: 'month', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
            el('button', {
              class: 'btn btn-gold',
              type: 'button',
              text: 'Upgrade · $24/year (save 33%)',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/account/billing/checkout', { method: 'POST', body: { interval: 'year', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
          ]));
        }
        railChildren.push(el('section', { class: 'card' }, [
          el('p', { class: 'kicker', text: 'Plan & Billing' }),
          ...billingBody,
        ]));
      }

      // Sites list
      const canCreate = account.siteCount < account.siteLimit;
      const siteButtons = sites.map(s => el('button', {
        type: 'button',
        class: 'site-item' + (active && active.slug === s.slug ? ' active' : ''),
        onclick: async () => {
          if (active && active.slug === s.slug) return;
          if (dirty && !window.confirm('Discard unsaved changes to ' + active.slug + '?')) return;
          selectedSlug = s.slug;
          obsidianBridge = null;
          await loadState();
        },
      }, [
        el('div', { style: 'min-width:0' }, [
          el('span', { class: 'site-item-title', text: s.title || s.slug }),
          el('span', { class: 'site-item-slug', text: '/sites/' + s.slug }),
        ]),
        el('span', { class: s.published ? 'badge badge-live' : 'badge', text: s.published ? 'Live' : 'Draft' }),
      ]));

      const linkTokenInput = el('input', { type: 'password', placeholder: 'Existing 64-hex site token', autocomplete: 'off' });
      railChildren.push(el('section', { class: 'card' }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px' }, [
          el('p', { class: 'kicker', style: 'margin:0', text: 'Your Sites' }),
          el('button', {
            class: 'btn btn-sm btn-primary',
            type: 'button',
            disabled: !canCreate,
            text: '+ New site',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                const res = await api('/api/account/sites', { method: 'POST' });
                selectedSlug = res.site.slug;
                obsidianBridge = null;
                banner = { kind: 'ok', text: 'Created site ' + res.site.slug + '. Click “Connect to Obsidian” to bind a vault.' };
                await loadState(true);
              } catch (err) { setBanner('err', err.message); }
            },
          }),
        ]),
        siteButtons.length
          ? el('div', { class: 'site-list' }, siteButtons)
          : el('p', { class: 'help', style: 'margin:12px 0', text: 'No sites yet. Click + New site to create your first published site.' }),
        el('details', { class: 'subtle' }, [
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
                  banner = { kind: 'ok', text: 'Linked ' + res.site.slug + ' to your account.' };
                  await loadState(true);
                } catch (err) { setBanner('err', err.message); }
              },
            }),
          ]),
        ]),
      ]));
    } else if (active) {
      // Anonymous site-token web session
      const isPro = active.plan === 'paid';
      const billing = active.billing || {};
      const upgradeLinks = [];
      if (providers.google) upgradeLinks.push(el('a', { class: 'btn btn-sm btn-primary', href: '/auth/google/start?flow=web', text: 'Sign in with Google' }));
      if (providers.discord) upgradeLinks.push(el('a', { class: 'btn btn-sm btn-primary', href: '/auth/discord/start?flow=web', text: 'Sign in with Discord' }));

      railChildren.push(el('section', { class: 'card' }, [
        el('div', { style: 'display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:8px' }, [
          el('p', { class: 'kicker', style: 'margin:0', text: 'Site Session' }),
          el('span', { class: isPro ? 'badge badge-pro' : 'badge', text: isPro ? 'Pro' : 'Free' }),
        ]),
        el('p', { class: 'account-name', text: active.title || active.slug }),
        el('p', { class: 'account-email', text: '/sites/' + active.slug }),
        el('p', { class: 'help', style: 'margin-bottom:12px', text: 'Sign in with Google or Discord to manage up to 10 vaults under one Pro subscription.' }),
        el('div', { style: 'display:flex;flex-wrap:wrap;gap:8px' }, [
          ...upgradeLinks,
          el('button', {
            class: 'btn btn-sm',
            type: 'button',
            text: 'Sign out',
            onclick: async () => {
              await api('/api/web/logout', { method: 'POST' }).catch(() => {});
              selectedSlug = '';
              obsidianBridge = null;
              await loadState();
            },
          }),
        ]),
      ]));

      if (billing.enabled && !isPro) {
        railChildren.push(el('section', { class: 'card' }, [
          el('p', { class: 'kicker', text: 'Upgrade This Site' }),
          el('div', { style: 'display:flex;flex-direction:column;gap:8px;margin-top:8px' }, [
            el('button', {
              class: 'btn btn-primary',
              type: 'button',
              text: 'Upgrade · $3/month',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/billing/checkout', { method: 'POST', headers: { 'X-Langscape-Site': active.slug }, body: { interval: 'month', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
            el('button', {
              class: 'btn btn-gold',
              type: 'button',
              text: 'Upgrade · $24/year (save 33%)',
              onclick: async (e) => {
                e.currentTarget.disabled = true;
                try {
                  const res = await api('/api/billing/checkout', { method: 'POST', headers: { 'X-Langscape-Site': active.slug }, body: { interval: 'year', fromWeb: true } });
                  window.location.href = res.url;
                } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
              },
            }),
          ]),
        ]));
      }
    }

    return el('aside', { class: 'rail' }, railChildren);
  }

  function renderWorkspace() {
    const site = state.activeSite;
    if (!site || !draft) {
      return el('main', {}, [
        renderBanner(),
        el('section', { class: 'card' }, [
          el('p', { class: 'kicker', text: 'No Site Selected' }),
          el('h2', { class: 'card-title', text: 'Create your first Langscape site' }),
          el('p', { class: 'help', style: 'margin:10px 0 18px', text: 'Create a site to configure its theme, address, and catalogue settings, then connect it to Obsidian.' }),
          el('button', {
            class: 'btn btn-primary',
            type: 'button',
            text: '+ Create site',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                const res = await api('/api/account/sites', { method: 'POST' });
                selectedSlug = res.site.slug;
                await loadState();
              } catch (err) { setBanner('err', err.message); }
            },
          }),
        ]),
      ]);
    }

    const isPro = site.plan === 'paid';
    const manifest = site.vaultManifest || { notes: [], folders: [], images: [] };
    const manifestNotes = Array.isArray(manifest.notes) ? manifest.notes : [];
    const manifestFolders = Array.isArray(manifest.folders) ? manifest.folders : [];
    const manifestImages = Array.isArray(manifest.images) ? manifest.images : [];
    const presets = state.presets || site.presets || [];

    const siteHeaders = { 'X-Langscape-Site': site.slug };

    // 1. Site Banner & Obsidian Bridge
    const bridgeNodes = [];
    if (obsidianBridge && obsidianBridge.slug === site.slug) {
      const linkInput = el('input', { type: 'text', readonly: 'readonly', value: obsidianBridge.deepLink });
      bridgeNodes.push(el('div', { class: 'obsidian-box' }, [
        el('p', { text: 'If Obsidian did not open automatically, click Open in Obsidian or copy the connection link below.' }),
        el('div', { class: 'code-row' }, [
          el('a', { class: 'btn btn-sm btn-primary', href: obsidianBridge.deepLink, text: 'Open in Obsidian' }),
          linkInput,
          el('button', {
            class: 'btn btn-sm',
            type: 'button',
            text: 'Copy link',
            onclick: async () => {
              try {
                await navigator.clipboard.writeText(obsidianBridge.deepLink);
                setBanner('ok', 'Copied obsidian:// connection link.');
              } catch { linkInput.select(); }
            },
          }),
        ]),
      ]));
    }

    const heroCard = el('section', { class: 'card' }, [
      el('div', { class: 'site-hero' }, [
        el('div', {}, [
          el('p', { class: 'kicker', text: isPro ? 'Pro Site' : 'Free Site' }),
          el('h1', { text: draft.title || site.slug }),
          el('div', { class: 'site-url-row' }, [
            el('span', { class: site.published ? 'badge badge-live' : 'badge', text: site.published ? 'Live' : 'Not published yet' }),
            el('a', { href: site.url, target: '_blank', rel: 'noopener noreferrer', text: site.url }),
          ]),
        ]),
        el('div', { class: 'hero-actions' }, [
          el('button', {
            class: 'btn btn-primary',
            type: 'button',
            text: 'Connect to Obsidian',
            onclick: async (e) => {
              e.currentTarget.disabled = true;
              try {
                const res = await api('/api/web/obsidian-link', { method: 'POST', body: { slug: site.slug } });
                obsidianBridge = res;
                render();
                window.location.href = res.deepLink;
              } catch (err) {
                setBanner('err', err.message);
              }
            },
          }),
          site.published ? el('a', { class: 'btn', href: site.url, target: '_blank', rel: 'noopener noreferrer', text: 'Visit site ↗' }) : null,
        ]),
      ]),
      el('p', { class: 'help', style: 'margin-top:14px', text: 'Save your changes here, then click Update in Obsidian → Settings → Langscape → Publish to push your vault.' }),
      ...bridgeNodes,
    ]);

    // 2. Identity & Address Card
    const slugInput = el('input', {
      type: 'text',
      value: draft.slugInput,
      disabled: !isPro,
      placeholder: 'my-language',
      oninput: (e) => { draft.slugInput = e.target.value; },
    });
    const identityCard = el('section', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { class: 'card-title', text: 'Identity & Address' }),
        !isPro ? el('span', { class: 'badge badge-pro', text: 'Custom URL · Pro' }) : null,
      ]),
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
        el('label', { text: 'Site Address (slug)' }),
        el('div', { class: 'inline-row' }, [
          slugInput,
          el('button', {
            class: 'btn',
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
                banner = { kind: 'ok', text: 'Renamed site address to ' + updated.url };
                await loadState(true);
              } catch (err) {
                e.currentTarget.disabled = false;
                setBanner('err', err.message);
              }
            },
          }),
        ]),
        el('p', {
          class: 'help',
          text: isPro
            ? '3–32 lowercase letters, numbers, or internal hyphens. Existing visitors must use the new URL after renaming.'
            : 'Upgrade to Pro to replace ' + site.slug + ' with a custom address.',
        }),
      ]),
    ]);

    // 3. Appearance & Theme Card
    const allPresets = [
      { id: '', name: 'Default', swatches: ['#faf8f8', '#284b63', '#84a59d'] },
      ...presets,
    ];
    const presetGrid = el('div', { class: 'preset-grid' }, allPresets.map(p => el('button', {
      type: 'button',
      class: 'preset-btn' + (draft.theme.preset === p.id ? ' selected' : ''),
      disabled: !isPro,
      title: p.tagline || p.name,
      onclick: () => {
        draft.theme.preset = p.id;
        markDirty();
        render();
      },
    }, [
      el('span', { class: 'swatches' }, (p.swatches || []).map(c => el('span', { class: 'swatch', style: 'background:' + c }))),
      el('span', { class: 'preset-name', text: p.name }),
    ])));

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
          el('button', {
            class: 'btn btn-sm',
            type: 'button',
            disabled: !isPro || !hexVal,
            text: 'Clear',
            onclick: () => { draft.theme[key] = ''; markDirty(); render(); },
          }),
        ]),
      ]);
    }

    const bgSelectOptions = [el('option', { value: '', text: 'None (use background color / preset)' })];
    const imageChoices = [...new Set([...(draft.theme.backgroundImage ? [draft.theme.backgroundImage] : []), ...manifestImages])];
    for (const img of imageChoices) {
      bgSelectOptions.push(el('option', { value: img, text: img, selected: draft.theme.backgroundImage === img ? 'selected' : null }));
    }
    const bgSelect = el('select', {
      disabled: !isPro,
      onchange: (e) => { draft.theme.backgroundImage = e.target.value; markDirty(); },
    }, bgSelectOptions);

    const cssCounter = el('span', { class: 'help', text: new TextEncoder().encode(draft.theme.customCss || '').length + ' / 16,384 bytes' });
    const appearanceCard = el('section', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { class: 'card-title', text: 'Appearance & Theme' }),
        el('span', { class: isPro ? 'badge badge-live' : 'badge badge-pro', text: isPro ? 'Pro unlocked' : 'Pro feature' }),
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Theme Preset' }),
        presetGrid,
      ]),
      el('div', { class: 'field-grid' }, [
        colorField('Accent Color', 'accentColor', '#c4b08b'),
        colorField('Background Color', 'backgroundColor', '#0b0c0d'),
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Background Image (from vault)' }),
        bgSelect,
        el('p', { class: 'help', text: manifestImages.length ? 'Synced from your Obsidian vault.' : 'Open Publish settings from Obsidian or click Update once to populate vault images.' }),
      ]),
      el('label', { class: 'check-row' }, [
        el('input', {
          type: 'checkbox',
          checked: draft.theme.hideWatermark,
          disabled: !isPro,
          onchange: (e) => { draft.theme.hideWatermark = e.target.checked; markDirty(); },
        }),
        el('span', { text: 'Hide “Made with Langscape” watermark' }),
      ]),
      el('div', { class: 'field', style: 'margin-top:12px' }, [
        el('label', { text: 'Custom CSS' }),
        el('textarea', {
          class: 'mono',
          disabled: !isPro,
          value: draft.theme.customCss,
          placeholder: '/* Optional custom CSS rules (sanitized on build) */',
          oninput: (e) => {
            draft.theme.customCss = e.target.value;
            cssCounter.textContent = new TextEncoder().encode(draft.theme.customCss).length + ' / 16,384 bytes';
            markDirty();
          },
        }),
        cssCounter,
      ]),
    ]);

    // 4. Content & Vault Options Card
    const homeSelectOptions = [el('option', { value: '', text: 'Default (index.md or generated home)' })];
    const homeChoices = [...new Set([...(draft.homepage ? [draft.homepage] : []), ...manifestNotes])];
    for (const notePath of homeChoices) {
      homeSelectOptions.push(el('option', { value: notePath, text: notePath, selected: draft.homepage === notePath ? 'selected' : null }));
    }
    const homeSelect = el('select', {
      onchange: (e) => { draft.homepage = e.target.value; markDirty(); },
    }, homeSelectOptions);

    const excludeInput = el('input', { type: 'text', placeholder: 'Add folder/ or file.md to exclude (e.g. Private/)' });
    const addExcludePath = (raw) => {
      const cleaned = raw.trim().replace(/\\\\/g, '/').replace(/^\\.\\//, '').replace(/^\\/+/, '');
      if (!cleaned || draft.exclude.includes(cleaned)) return;
      draft.exclude.push(cleaned);
      draft.exclude.sort();
      markDirty();
      render();
    };
    const quickExcludeOptions = [
      el('option', { value: '', text: 'Pick from vault folders or notes…' }),
      ...manifestFolders.map(f => el('option', { value: f + '/', text: 'Folder: ' + f + '/' })),
      ...manifestNotes.map(n => el('option', { value: n, text: 'Note: ' + n })),
    ];
    const quickExcludeSelect = el('select', {
      onchange: (e) => {
        if (e.target.value) addExcludePath(e.target.value);
        e.target.value = '';
      },
    }, quickExcludeOptions);

    const contentCard = el('section', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { class: 'card-title', text: 'Content & Vault' }),
        manifestNotes.length ? el('span', { class: 'badge', text: manifestNotes.length + ' synced notes' }) : null,
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Homepage Note' }),
        manifestNotes.length
          ? homeSelect
          : el('input', {
              type: 'text',
              value: draft.homepage,
              placeholder: 'Leave blank for index.md, or enter e.g. Start.md',
              oninput: (e) => { draft.homepage = e.target.value.trim(); markDirty(); },
            }),
        el('p', { class: 'help', text: 'Opens this note at your site root while keeping its normal links intact.' }),
      ]),
      el('label', { class: 'check-row' }, [
        el('input', {
          type: 'checkbox',
          checked: draft.showProperties,
          onchange: (e) => { draft.showProperties = e.target.checked; markDirty(); },
        }),
        el('span', { text: 'Show note frontmatter properties on published pages' }),
      ]),
      el('div', { class: 'field', style: 'margin-top:14px' }, [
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
                  markDirty();
                  render();
                },
              }),
            ])))
          : el('p', { class: 'help', style: 'margin-bottom:8px', text: 'No exclusions. All portable notes in your vault will be published.' }),
        manifestFolders.length || manifestNotes.length
          ? el('div', { style: 'margin-bottom:8px' }, [quickExcludeSelect])
          : null,
        el('div', { class: 'inline-row' }, [
          excludeInput,
          el('button', {
            class: 'btn',
            type: 'button',
            text: 'Add',
            onclick: () => { addExcludePath(excludeInput.value); excludeInput.value = ''; },
          }),
        ]),
      ]),
    ]);

    // 5. Conlang Catalogue Card
    const folderChoices = [...new Set([...manifestFolders, ...draft.folders])].sort();
    const catalogueCard = el('section', { class: 'card' }, [
      el('div', { class: 'card-head' }, [
        el('h2', { class: 'card-title', text: 'Conlang Catalogue' }),
        el('a', { class: 'nav-link', href: '/catalogue', target: '_blank', rel: 'noopener noreferrer', text: 'Browse Catalogue ↗' }),
      ]),
      el('label', { class: 'check-row' }, [
        el('input', {
          type: 'checkbox',
          checked: draft.listed,
          onchange: (e) => { draft.listed = e.target.checked; markDirty(); render(); },
        }),
        el('span', { text: 'List this site in the public Conlang Catalogue' }),
      ]),
      el('div', { class: 'field', style: 'margin-top:10px' }, [
        el('label', { text: 'Description' }),
        el('textarea', {
          maxlength: 400,
          value: draft.description,
          placeholder: 'A short summary of your language or setting for catalogue readers.',
          oninput: (e) => { draft.description = e.target.value; markDirty(); },
        }),
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Tags (comma-separated, up to 8)' }),
        el('input', {
          type: 'text',
          value: draft.tagsText,
          placeholder: 'a-priori, agglutinative, tonal',
          oninput: (e) => { draft.tagsText = e.target.value; markDirty(); },
        }),
      ]),
      el('div', { class: 'field' }, [
        el('label', { text: 'Featured Folders (up to 12)' }),
        folderChoices.length
          ? el('div', { class: 'folder-checks' }, folderChoices.map(folder => el('label', { class: 'check-row', style: 'margin:2px 0;font-size:0.84rem' }, [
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
    ]);

    // 6. Save Bar
    async function saveAllSettings(btn) {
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
        const updated = await api('/api/site', { method: 'PATCH', headers: siteHeaders, body });
        state.activeSite = updated;
        if (Array.isArray(state.sites)) {
          const item = state.sites.find(s => s.slug === updated.slug);
          if (item) { item.title = updated.title || updated.slug; item.listed = updated.listed; }
        }
        initDraft(updated);
        setBanner('ok', 'Settings saved. Click Update in Obsidian to publish your latest vault with these settings.');
      } catch (err) {
        btn.disabled = false;
        setBanner('err', err.message);
      }
    }

    const saveBar = el('div', { class: 'save-bar' }, [
      el('span', {
        id: 'save-hint',
        class: 'save-hint',
        text: dirty
          ? 'Unsaved changes · click Save settings, then click Update in Obsidian.'
          : 'All settings synced with server.',
      }),
      el('button', {
        class: 'btn btn-primary',
        type: 'button',
        text: 'Save settings',
        onclick: (e) => saveAllSettings(e.currentTarget),
      }),
    ]);

    // 7. Danger Zone
    const dangerRows = [
      el('div', { class: 'danger-row' }, [
        el('div', {}, [
          el('h4', { text: 'Unpublish site' }),
          el('p', { text: 'Takes your public pages offline immediately while keeping your site address and settings.' }),
        ]),
        el('button', {
          class: 'btn btn-danger btn-sm',
          type: 'button',
          disabled: !site.published,
          text: 'Unpublish',
          onclick: async (e) => {
            if (!window.confirm('Take ' + site.url + ' offline?')) return;
            e.currentTarget.disabled = true;
            try {
              await api('/api/site', { method: 'DELETE', headers: siteHeaders });
              banner = { kind: 'info', text: 'Site unpublished. You can republish anytime from Obsidian.' };
              await loadState(true);
            } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
          },
        }),
      ]),
    ];

    if (state.account) {
      dangerRows.push(el('div', { class: 'danger-row' }, [
        el('div', {}, [
          el('h4', { text: 'Delete site' }),
          el('p', { text: 'Permanently deletes this site slot and releases its address.' }),
        ]),
        el('button', {
          class: 'btn btn-danger btn-sm',
          type: 'button',
          text: 'Delete site',
          onclick: async (e) => {
            if (!window.confirm('Permanently delete ' + site.slug + '? This cannot be undone.')) return;
            e.currentTarget.disabled = true;
            try {
              await api('/api/account/sites/' + encodeURIComponent(site.slug), { method: 'DELETE' });
              selectedSlug = '';
              obsidianBridge = null;
              banner = { kind: 'info', text: 'Site ' + site.slug + ' deleted.' };
              await loadState(true);
            } catch (err) { e.currentTarget.disabled = false; setBanner('err', err.message); }
          },
        }),
      ]));
    }

    const dangerCard = el('section', { class: 'card' }, [
      el('div', { class: 'card-head' }, [el('h2', { class: 'card-title', text: 'Site Lifecycle' })]),
      ...dangerRows,
    ]);

    return el('main', {}, [
      renderBanner(),
      heroCard,
      identityCard,
      appearanceCard,
      contentCard,
      catalogueCard,
      saveBar,
      dangerCard,
    ]);
  }

  function render() {
    root.replaceChildren();
    if (!state) {
      root.appendChild(el('div', { class: 'card', style: 'max-width:520px;margin:40px auto;text-align:center' }, [
        el('p', { class: 'kicker', text: 'Langscape Publish' }),
        el('p', { text: 'Loading publish settings…' }),
      ]));
      return;
    }
    if (!state.authenticated) {
      root.appendChild(renderWelcome());
      return;
    }
    root.appendChild(el('div', { class: 'dashboard' }, [
      renderRail(),
      renderWorkspace(),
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
<style>${CSS}</style>
</head>
<body>
<div class="shell">
  <header class="topbar">
    <a class="brand" href="/publish">
      <span class="brand-mark" aria-hidden="true">
        <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6">
          <circle cx="12" cy="12" r="9"/>
          <path d="M12 3v18M3 12h18"/>
          <path d="m12 6 2 4 4 2-4 2-2 4-2-4-4-2 4-2Z" fill="currentColor" stroke="none"/>
        </svg>
      </span>
      <span>
        <span class="brand-title">Langscape</span>
        <span class="brand-sub">Publish Settings</span>
      </span>
    </a>
    <nav class="topbar-nav" aria-label="Publish navigation">
      <a class="nav-link" href="/catalogue">Catalogue</a>
      <a class="nav-link" href="/privacy">Privacy</a>
      <a class="nav-link" href="/terms">Terms</a>
      <button id="theme-toggle" class="btn btn-icon" type="button" aria-label="Toggle light or dark theme">Light</button>
    </nav>
  </header>
  <div id="app"></div>
  <footer class="footer">
    <span>Langscape Publish · House Atreides Charter</span>
    <span class="footer-links">
      <a href="/catalogue">Conlang Catalogue</a>
      <a href="/privacy">Privacy Policy</a>
      <a href="/terms">Terms of Service</a>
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
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; script-src 'nonce-${nonce}'; connect-src 'self'; img-src 'self' data:; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
