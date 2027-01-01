import {
  ATREIDES_BRAND_SWITCHER_CSS,
  ATREIDES_ORBIT_BTN_CSS,
  ATREIDES_SAND_CANVAS_HTML,
  ATREIDES_SAND_CANVAS_JS,
  ATREIDES_SAND_HAZE_CSS,
  ATREIDES_SAND_TOKENS_DARK_CSS,
  LANGSCAPE_SITE_LINKS,
  brandSwitcherHtml,
  lamAlifSvg,
  orbitButtonSvg,
} from './brand-mark.mjs';
import { ATREIDES_FONT_FACES_CSS, ATREIDES_FONT_PRELOADS } from './ui-fonts.mjs';

function randomNonce() {
  const bytes = crypto.getRandomValues(new Uint8Array(16));
  let binary = '';
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/g, '');
}

const ADMIN_CSS = `
${ATREIDES_FONT_FACES_CSS}
:root {
  color-scheme: dark;
  --bg: #050607;
  --bg-lift: #090a0b;
  --surface: rgba(10, 11, 12, 0.94);
  --surface-alt: #0f1112;
  --surface-input: #070809;
  --ink: #e5ded0;
  --ink-body: #d3cec3;
  --muted: #9fa4a0;
  --gold: #c4b08b;
  --gold-bright: #e4d7bc;
  --gold-pin: rgba(196, 176, 139, 0.34);
  --teal: #1a3129;
  --teal-hover: #234237;
  --teal-tint: rgba(26, 49, 41, 0.46);
  --teal-banner: rgba(21, 41, 34, 0.52);
  --teal-text: #8bb5a4;
  --line: rgba(196, 176, 139, 0.21);
  --line-strong: rgba(196, 176, 139, 0.44);
  --danger: #d47b70;
  --danger-bg: rgba(155, 44, 44, 0.16);
  --danger-border: rgba(212, 123, 112, 0.42);
  --ok: #8bb5a4;
  --ok-bg: rgba(26, 49, 41, 0.58);
  --warn: #e4c47a;
  --warn-bg: rgba(196, 156, 72, 0.14);
  --shadow: 0 14px 36px rgba(0, 0, 0, 0.58);
  --serif: "Marcellus", Georgia, "Times New Roman", serif;
  --sans: "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --mono: "IBM Plex Mono", ui-monospace, SFMono-Regular, Menlo, monospace;
  ${ATREIDES_SAND_TOKENS_DARK_CSS}
}

* { box-sizing: border-box; }
html, body {
  margin: 0;
  padding: 0;
  min-height: 100vh;
  background-color: var(--bg);
  color: var(--ink-body);
  font: 400 15px/1.6 var(--sans);
  -webkit-font-smoothing: antialiased;
}
body {
  background-image:
    radial-gradient(ellipse 72% 46rem at 24% 0%, var(--bg-lift), var(--bg) 52%, transparent 86%),
    radial-gradient(ellipse 52% 38rem at 82% 8%, rgba(18, 34, 28, 0.38), transparent 74%),
    radial-gradient(ellipse 82% 38rem at 28% 100%, var(--sand-floor), transparent 76%);
  background-attachment: fixed;
}
body::before {
  content: "";
  position: fixed;
  inset: 0 0 auto;
  height: 2px;
  z-index: 60;
  pointer-events: none;
  background: linear-gradient(90deg, #1b342b 0%, rgba(196, 176, 139, 0.65) 22%, #e4d7bc 50%, rgba(196, 176, 139, 0.65) 78%, #1b342b 100%);
}
${ATREIDES_SAND_HAZE_CSS}
${ATREIDES_ORBIT_BTN_CSS}
${ATREIDES_BRAND_SWITCHER_CSS}

.shell {
  position: relative;
  z-index: 1;
  max-width: 1040px;
  margin: 0 auto;
  padding: 26px 20px 64px;
}

.topbar {
  position: relative;
  z-index: 40;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: wrap;
  padding-bottom: 18px;
  margin-bottom: 24px;
  border-bottom: 1px solid var(--line);
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 11px;
  color: var(--ink);
  text-decoration: none;
}
.brand svg { color: var(--gold); flex: 0 0 auto; }
.brand-title {
  font-family: var(--serif);
  font-size: 1.32rem;
  letter-spacing: 0.04em;
  color: var(--ink);
}
.brand-tag {
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
  border: 1px solid var(--line-strong);
  background: var(--teal-tint);
  padding: 2px 7px;
  border-radius: 2px;
}
.top-links {
  display: flex;
  align-items: center;
  gap: 10px;
  flex-wrap: wrap;
}
.nav-link {
  font-family: var(--mono);
  font-size: 0.72rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--gold);
  text-decoration: none;
  padding: 6px 10px;
  border-radius: 2px;
  border: 1px solid transparent;
  transition: color 0.18s ease, border-color 0.18s ease, background-color 0.18s ease;
}
.nav-link:hover {
  color: var(--gold-bright);
  border-color: var(--line);
  background: var(--surface-alt);
}

.badge {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  padding: 3px 8px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  color: var(--muted);
}
.badge.ok {
  border-color: rgba(139, 181, 164, 0.45);
  background: var(--ok-bg);
  color: var(--ok);
}
.badge.warn {
  border-color: rgba(228, 196, 122, 0.4);
  background: var(--warn-bg);
  color: var(--warn);
}
.badge.danger {
  border-color: var(--danger-border);
  background: var(--danger-bg);
  color: var(--danger);
}

.card {
  background: var(--surface);
  border: 1px solid var(--line);
  border-radius: 3px;
  padding: 22px 24px;
  margin-bottom: 20px;
  box-shadow: var(--shadow);
}
.card-head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 16px;
}
.kicker {
  font-family: var(--mono);
  font-size: 0.7rem;
  letter-spacing: 0.16em;
  text-transform: uppercase;
  color: var(--gold);
  margin: 0 0 6px;
}
h1, h2 {
  font-family: var(--serif);
  font-weight: 400;
  color: var(--ink);
  margin: 0;
}
h1 { font-size: 1.55rem; }
h2 { font-size: 1.18rem; }
p.sub {
  margin: 6px 0 0;
  color: var(--muted);
  font-size: 0.9rem;
}

.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  padding: 8px 14px;
  border-radius: 2px;
  border: 1px solid var(--line-strong);
  background: var(--surface-alt);
  color: var(--ink);
  font-family: var(--mono);
  font-size: 0.74rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  text-decoration: none;
  cursor: pointer;
  transition: border-color 0.18s ease, background-color 0.18s ease, color 0.18s ease;
}
.btn:hover:not(:disabled) {
  border-color: var(--gold-bright);
  color: var(--gold-bright);
}
.btn:disabled {
  opacity: 0.48;
  cursor: not-allowed;
}
.btn.primary {
  background: var(--teal);
  border-color: var(--gold);
  color: #f3efe6;
}
.btn.primary:hover:not(:disabled) {
  background: var(--teal-hover);
  border-color: var(--gold-bright);
  color: #fff;
}
.btn.danger {
  border-color: var(--danger-border);
  background: var(--danger-bg);
  color: var(--danger);
}
.btn.danger:hover:not(:disabled) {
  border-color: var(--danger);
  color: #f4b6ae;
}
.btn.sm {
  padding: 4px 9px;
  font-size: 0.68rem;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 14px;
  margin-bottom: 14px;
}
.field {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.field label {
  font-family: var(--mono);
  font-size: 0.69rem;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold);
}
.field input {
  width: 100%;
  padding: 8px 10px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  color: var(--ink);
  font-family: var(--sans);
  font-size: 0.9rem;
}
.field input:focus {
  outline: none;
  border-color: var(--gold);
}
.presets {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  margin-top: 2px;
}
.preset-pill {
  padding: 3px 8px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.68rem;
  cursor: pointer;
}
.preset-pill:hover, .preset-pill.active {
  border-color: var(--gold);
  color: var(--gold-bright);
  background: var(--teal-tint);
}

.notice {
  padding: 12px 14px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-alt);
  margin-bottom: 16px;
  font-size: 0.88rem;
}
.notice.error {
  border-color: var(--danger-border);
  background: var(--danger-bg);
  color: #f3c1ba;
}
.notice.ok {
  border-color: rgba(139, 181, 164, 0.45);
  background: var(--ok-bg);
  color: var(--ink);
}

.created-box {
  border: 1px solid var(--gold);
  background: rgba(26, 49, 41, 0.36);
  border-radius: 3px;
  padding: 16px 18px;
  margin-bottom: 20px;
}
.created-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin: 12px 0;
}
.created-item {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 12px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
}
.code-mono {
  font-family: var(--mono);
  font-size: 0.92rem;
  letter-spacing: 0.08em;
  color: var(--gold-bright);
  user-select: all;
}

.filter-tabs {
  display: inline-flex;
  border: 1px solid var(--line);
  border-radius: 2px;
  overflow: hidden;
  background: var(--surface-input);
}
.filter-tab {
  padding: 6px 12px;
  border: 0;
  border-right: 1px solid var(--line);
  background: transparent;
  color: var(--muted);
  font-family: var(--mono);
  font-size: 0.7rem;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  cursor: pointer;
}
.filter-tab:last-child { border-right: none; }
.filter-tab:hover { color: var(--ink); background: var(--surface-alt); }
.filter-tab.active {
  background: var(--teal);
  color: #f3efe6;
}

.table-wrap {
  overflow-x: auto;
  border: 1px solid var(--line);
  border-radius: 2px;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}
th, td {
  text-align: left;
  padding: 10px 12px;
  border-bottom: 1px solid var(--line);
  vertical-align: top;
}
th {
  font-family: var(--mono);
  font-size: 0.68rem;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--gold);
  background: var(--surface-alt);
  white-space: nowrap;
}
tr:last-child td { border-bottom: none; }
tr:hover td { background: rgba(26, 49, 41, 0.18); }
.muted { color: var(--muted); }
.mono { font-family: var(--mono); font-size: 0.78rem; }
.empty {
  padding: 24px 16px;
  text-align: center;
  color: var(--muted);
  font-size: 0.88rem;
}
.auth-actions {
  display: flex;
  gap: 10px;
  flex-wrap: wrap;
  margin-top: 16px;
}
.code-block {
  font-family: var(--mono);
  font-size: 0.8rem;
  padding: 10px 12px;
  border-radius: 2px;
  border: 1px solid var(--line);
  background: var(--surface-input);
  color: var(--gold-bright);
  overflow-x: auto;
  margin: 10px 0;
}
.row-actions {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}
`;

const ADMIN_SCRIPT = `
(() => {
  const root = document.getElementById('app');
  const state = {
    loading: true,
    error: '',
    notice: '',
    data: null,
    statusFilter: 'all',
    creating: false,
    revokingHash: '',
    newlyCreated: [],
    form: {
      durationDays: '30',
      count: '1',
      expiresDays: '0',
      note: '',
    },
  };

  function el(tag, props, ...children) {
    const node = document.createElement(tag);
    if (props) {
      for (const [key, val] of Object.entries(props)) {
        if (val === undefined || val === null || val === false) continue;
        if (key === 'className') node.className = val;
        else if (key === 'hidden' || key === 'disabled' || key === 'readOnly' || key === 'required') node[key] = Boolean(val);
        else if (key === 'value') node.value = String(val);
        else if (key.startsWith('on') && typeof val === 'function') node.addEventListener(key.slice(2).toLowerCase(), val);
        else node.setAttribute(key, val === true ? '' : String(val));
      }
    }
    for (const child of children.flat()) {
      if (child === undefined || child === null || child === false) continue;
      node.appendChild(typeof child === 'string' || typeof child === 'number' ? document.createTextNode(String(child)) : child);
    }
    return node;
  }

  function formatDate(ms) {
    if (!ms) return '—';
    try {
      return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(ms));
    } catch {
      return new Date(ms).toISOString().slice(0, 10);
    }
  }

  async function copyText(text, label) {
    try {
      await navigator.clipboard.writeText(text);
      state.notice = label || 'Copied to clipboard.';
      state.error = '';
      render();
    } catch {
      state.error = 'Clipboard copy blocked by browser. Select and copy manually.';
      render();
    }
  }

  async function loadState(status = state.statusFilter) {
    state.loading = true;
    state.error = '';
    render();
    try {
      const qs = new URLSearchParams({ status, limit: '100' });
      const res = await fetch('/api/admin/state?' + qs.toString(), { credentials: 'same-origin' });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Failed to load admin state.');
      state.data = body;
      state.statusFilter = status;
    } catch (err) {
      state.error = err?.message || 'Unable to reach admin API.';
    } finally {
      state.loading = false;
      render();
    }
  }

  async function handleCreate(ev) {
    ev.preventDefault();
    if (state.creating) return;
    state.creating = true;
    state.error = '';
    state.notice = '';
    render();
    try {
      const payload = {
        durationDays: Number.parseInt(state.form.durationDays, 10),
        count: Number.parseInt(state.form.count, 10),
        expiresDays: state.form.expiresDays === '' ? 0 : Number.parseInt(state.form.expiresDays, 10),
        note: state.form.note,
      };
      const res = await fetch('/api/admin/promos', {
        method: 'POST',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json', 'X-Langscape-Web': '1' },
        body: JSON.stringify(payload),
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not create promo codes.');
      state.newlyCreated = Array.isArray(body.created) ? body.created : [];
      if (state.data && Array.isArray(body.promos)) {
        state.data = { ...state.data, promos: body.promos };
        state.statusFilter = 'all';
      }
      state.notice = 'Created ' + state.newlyCreated.length + ' single-use Pro code' + (state.newlyCreated.length === 1 ? '' : 's') + '.';
    } catch (err) {
      state.error = err?.message || 'Could not create promo codes.';
    } finally {
      state.creating = false;
      render();
    }
  }

  async function handleRevoke(promo) {
    if (state.revokingHash) return;
    if (!window.confirm('Revoke unused promo code ••••-' + promo.codeHint + '? This cannot be undone.')) return;
    state.revokingHash = promo.codeHash;
    state.error = '';
    state.notice = '';
    render();
    try {
      const res = await fetch('/api/admin/promos/' + encodeURIComponent(promo.codeHash), {
        method: 'DELETE',
        credentials: 'same-origin',
        headers: { 'X-Langscape-Web': '1' },
      });
      const body = await res.json();
      if (!res.ok) throw new Error(body.error || 'Could not revoke promo code.');
      if (state.data && Array.isArray(state.data.promos)) {
        state.data.promos = state.data.promos.filter(p => p.codeHash !== promo.codeHash);
      }
      state.notice = 'Revoked code ••••-' + promo.codeHint + '.';
    } catch (err) {
      state.error = err?.message || 'Could not revoke promo code.';
    } finally {
      state.revokingHash = '';
      render();
    }
  }

  async function handleSignOut() {
    await fetch('/api/web/logout', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'X-Langscape-Web': '1' },
    }).catch(() => {});
    state.newlyCreated = [];
    await loadState('all');
  }

  function renderAccessBadge(data) {
    if (!data) return null;
    if (data.cfAccessProtected) {
      return el('span', { className: 'badge ok', title: data.cfAccessEmail || 'Cloudflare Access active' },
        'CF Access' + (data.cfAccessEmail ? ': ' + data.cfAccessEmail : ' Active'));
    }
    return el('span', { className: 'badge warn', title: 'Put api.langscape.dev/admin* behind Cloudflare Access for edge protection' },
      'CF Access: Not Detected');
  }

  function renderSignIn(data) {
    const providers = data?.providers || {};
    const buttons = [];
    if (providers.google) {
      buttons.push(el('a', { className: 'btn primary', href: '/auth/google/start?flow=admin' }, 'Sign in with Google'));
    }
    if (providers.discord) {
      buttons.push(el('a', { className: 'btn primary', href: '/auth/discord/start?flow=admin' }, 'Sign in with Discord'));
    }
    if (!buttons.length) {
      buttons.push(el('p', { className: 'muted' }, 'No OAuth providers are configured on this server.'));
    }
    return el('section', { className: 'card' },
      el('p', { className: 'kicker' }, 'Operator Authentication'),
      el('h1', null, 'Sign in to Langscape Admin'),
      el('p', { className: 'sub' }, 'Sign in with an authorized Langscape operator account to create and manage single-use Pro promo codes.'),
      el('div', { className: 'auth-actions' }, buttons),
    );
  }

  function renderUnauthorized(data) {
    const acct = data.account || {};
    const notConfigured = !data.adminConfigured;
    return el('section', { className: 'card' },
      el('p', { className: 'kicker' }, 'Access Denied'),
      el('h1', null, notConfigured ? 'Admin access is not configured yet' : 'This account is not an administrator'),
      el('p', { className: 'sub' },
        'Signed in as ' + (acct.displayName || acct.email || acct.id) + (acct.email ? ' (' + acct.email + ')' : '') + '.'),
      el('div', { className: 'code-block' }, 'Account ID: ' + (acct.id || '')),
      el('div', { className: 'row-actions' },
        el('button', { type: 'button', className: 'btn sm', onClick: () => copyText(acct.id || '', 'Copied account ID.') }, 'Copy account ID'),
        el('button', { type: 'button', className: 'btn sm', onClick: handleSignOut }, 'Sign out'),
      ),
      notConfigured ? el('div', { style: 'margin-top: 16px;' },
        el('p', { className: 'sub' }, 'Set the Worker secret ADMIN_ACCOUNT_IDS to your account ID (comma-separated for multiple admins):'),
        el('div', { className: 'code-block' }, 'npx wrangler secret put ADMIN_ACCOUNT_IDS --config hosting/wrangler.jsonc'),
      ) : null,
    );
  }

  function renderCreatedBanner() {
    if (!state.newlyCreated.length) return null;
    const allCodes = state.newlyCreated.map(item => item.code).join('\\n');
    return el('section', { className: 'created-box' },
      el('div', { className: 'card-head', style: 'margin-bottom: 8px;' },
        el('div', null,
          el('p', { className: 'kicker' }, 'Shown Once Only'),
          el('h2', null, 'New Pro Promo Code' + (state.newlyCreated.length === 1 ? '' : 's')),
          el('p', { className: 'sub' }, 'Copy these now. Langscape only stores the SHA-256 hash, so plaintext codes cannot be recovered after you dismiss this box.'),
        ),
        el('div', { className: 'row-actions' },
          state.newlyCreated.length > 1
            ? el('button', { type: 'button', className: 'btn primary sm', onClick: () => copyText(allCodes, 'Copied all ' + state.newlyCreated.length + ' codes.') }, 'Copy all')
            : null,
          el('button', { type: 'button', className: 'btn sm', onClick: () => { state.newlyCreated = []; render(); } }, 'Dismiss'),
        ),
      ),
      el('div', { className: 'created-list' },
        state.newlyCreated.map(item => el('div', { className: 'created-item' },
          el('code', { className: 'code-mono' }, item.code),
          el('button', { type: 'button', className: 'btn sm', onClick: () => copyText(item.code, 'Copied ' + item.code) }, 'Copy'),
        )),
      ),
    );
  }

  function renderCreateCard() {
    const presets = [
      { label: '7d', days: '7' },
      { label: '30d', days: '30' },
      { label: '90d', days: '90' },
      { label: '1 yr', days: '365' },
    ];
    return el('section', { className: 'card' },
      el('div', { className: 'card-head' },
        el('div', null,
          el('p', { className: 'kicker' }, 'Pro Giveaway Mint'),
          el('h2', null, 'Create Single-Use Promo Codes'),
          el('p', { className: 'sub' }, 'Users redeem codes in Publish Settings (/publish) to unlock Pro for the specified duration.'),
        ),
      ),
      el('form', { onSubmit: handleCreate },
        el('div', { className: 'form-grid' },
          el('div', { className: 'field' },
            el('label', { for: 'promo-days' }, 'Pro duration (days)'),
            el('input', {
              id: 'promo-days',
              type: 'number',
              min: '1',
              max: '3650',
              required: true,
              value: state.form.durationDays,
              onInput: e => { state.form.durationDays = e.target.value; },
            }),
            el('div', { className: 'presets' }, presets.map(p =>
              el('button', {
                type: 'button',
                className: 'preset-pill' + (state.form.durationDays === p.days ? ' active' : ''),
                onClick: () => { state.form.durationDays = p.days; render(); },
              }, p.label)
            )),
          ),
          el('div', { className: 'field' },
            el('label', { for: 'promo-count' }, 'Quantity (1–50)'),
            el('input', {
              id: 'promo-count',
              type: 'number',
              min: '1',
              max: '50',
              required: true,
              value: state.form.count,
              onInput: e => { state.form.count = e.target.value; },
            }),
          ),
          el('div', { className: 'field' },
            el('label', { for: 'promo-expires' }, 'Code expires in (days, 0 = never)'),
            el('input', {
              id: 'promo-expires',
              type: 'number',
              min: '0',
              max: '3650',
              value: state.form.expiresDays,
              onInput: e => { state.form.expiresDays = e.target.value; },
            }),
          ),
          el('div', { className: 'field' },
            el('label', { for: 'promo-note' }, 'Internal note (optional)'),
            el('input', {
              id: 'promo-note',
              type: 'text',
              maxlength: '120',
              placeholder: 'e.g. Discord giveaway',
              value: state.form.note,
              onInput: e => { state.form.note = e.target.value; },
            }),
          ),
        ),
        el('div', { className: 'row-actions' },
          el('button', { type: 'submit', className: 'btn primary', disabled: state.creating },
            state.creating ? 'Generating…' : 'Generate promo code' + (Number(state.form.count) > 1 ? 's' : '')),
        ),
      ),
    );
  }

  function renderStatusBadge(status) {
    if (status === 'available') return el('span', { className: 'badge ok' }, 'Available');
    if (status === 'redeemed') return el('span', { className: 'badge' }, 'Redeemed');
    return el('span', { className: 'badge danger' }, 'Expired');
  }

  function renderPromoTable(promos) {
    const filters = [
      { id: 'all', label: 'All' },
      { id: 'available', label: 'Available' },
      { id: 'redeemed', label: 'Redeemed' },
      { id: 'expired', label: 'Expired' },
    ];
    return el('section', { className: 'card' },
      el('div', { className: 'card-head' },
        el('div', null,
          el('p', { className: 'kicker' }, 'Ledger'),
          el('h2', null, 'Promo Codes (' + promos.length + ')'),
        ),
        el('div', { className: 'row-actions' },
          el('div', { className: 'filter-tabs', role: 'tablist' }, filters.map(f =>
            el('button', {
              type: 'button',
              className: 'filter-tab' + (state.statusFilter === f.id ? ' active' : ''),
              onClick: () => loadState(f.id),
            }, f.label)
          )),
          el('button', { type: 'button', className: 'btn sm', onClick: () => loadState(state.statusFilter) }, 'Refresh'),
        ),
      ),
      promos.length
        ? el('div', { className: 'table-wrap' },
            el('table', null,
              el('thead', null,
                el('tr', null,
                  el('th', null, 'Code'),
                  el('th', null, 'Duration'),
                  el('th', null, 'Status'),
                  el('th', null, 'Note'),
                  el('th', null, 'Created / Expires'),
                  el('th', null, 'Redeemed By'),
                  el('th', null, 'Action'),
                ),
              ),
              el('tbody', null, promos.map(p => el('tr', null,
                el('td', null,
                  el('div', { className: 'mono', style: 'color: var(--gold-bright);' }, '••••-' + (p.codeHint || '????')),
                  el('div', { className: 'mono muted', style: 'font-size: 0.7rem;' }, p.codeHash.slice(0, 10)),
                ),
                el('td', { className: 'mono' }, p.durationDays + 'd'),
                el('td', null, renderStatusBadge(p.status)),
                el('td', null, p.note || el('span', { className: 'muted' }, '—')),
                el('td', { className: 'mono' },
                  el('div', null, formatDate(p.created)),
                  el('div', { className: 'muted', style: 'font-size: 0.72rem;' }, p.expiresAt ? 'Exp ' + formatDate(p.expiresAt) : 'No expiry'),
                ),
                el('td', null, p.redeemedBy
                  ? el('div', null,
                      el('div', null, p.redeemedByName || p.redeemedByEmail || p.redeemedBy),
                      el('div', { className: 'mono muted', style: 'font-size: 0.72rem;' },
                        (p.redeemedByEmail && p.redeemedByName ? p.redeemedByEmail + ' · ' : '') + formatDate(p.redeemedAt)),
                    )
                  : el('span', { className: 'muted' }, '—')),
                el('td', null, p.status === 'redeemed'
                  ? el('span', { className: 'muted mono' }, '—')
                  : el('button', {
                      type: 'button',
                      className: 'btn danger sm',
                      disabled: state.revokingHash === p.codeHash,
                      onClick: () => handleRevoke(p),
                    }, state.revokingHash === p.codeHash ? 'Revoking…' : 'Revoke')),
              ))),
            ),
          )
        : el('div', { className: 'empty' }, 'No promo codes match this filter yet.'),
    );
  }

  function render() {
    root.textContent = '';
    const data = state.data;
    const topRight = el('div', { className: 'top-links' },
      renderAccessBadge(data),
      el('a', { className: 'nav-link', href: '/publish' }, 'Publish'),
      el('a', { className: 'nav-link', href: '/catalogue' }, 'Catalogue'),
      data?.authenticated
        ? el('button', { type: 'button', className: 'btn sm', onClick: handleSignOut }, 'Sign out')
        : null,
    );
    const header = el('header', { className: 'topbar' },
      el('div', { className: 'brand-menu' },
        el('a', { className: 'brand', href: '/admin', 'aria-haspopup': 'true' },
          el('span', { className: 'brand-title' }, 'Langscape'),
          el('span', { className: 'brand-tag' }, 'Admin'),
        ),
        el('div', { className: 'brand-dropdown', role: 'menu', 'aria-label': 'Langscape sites' },
          el('div', { className: 'brand-dropdown-panel' },
            ...${JSON.stringify(LANGSCAPE_SITE_LINKS)}.map((site) =>
              el('a', { className: 'brand-item', role: 'menuitem', href: site.href },
                el('span', { className: 'brand-item-name' }, site.label),
                el('span', { className: 'brand-item-desc' }, site.desc),
              ),
            ),
          ),
        ),
      ),
      topRight,
    );
    root.appendChild(header);

    if (state.error) {
      root.appendChild(el('div', { className: 'notice error', role: 'alert' }, state.error));
    }
    if (state.notice) {
      root.appendChild(el('div', { className: 'notice ok', role: 'status' }, state.notice));
    }
    if (state.loading && !data) {
      root.appendChild(el('section', { className: 'card' }, el('p', { className: 'muted' }, 'Loading admin console…')));
      return;
    }
    if (!data?.authenticated) {
      root.appendChild(renderSignIn(data));
      return;
    }
    if (!data.authorized) {
      root.appendChild(renderUnauthorized(data));
      return;
    }
    const createdBanner = renderCreatedBanner();
    if (createdBanner) root.appendChild(createdBanner);
    root.appendChild(renderCreateCard());
    root.appendChild(renderPromoTable(Array.isArray(data.promos) ? data.promos : []));
  }

  loadState('all');
})();
`;

export function adminPage() {
  const nonce = randomNonce();
  const html = `<!doctype html>
<html lang="en"><head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="referrer" content="no-referrer">
  <meta name="theme-color" content="#050607">
  <title>Langscape Admin — Promo Codes</title>
  ${ATREIDES_FONT_PRELOADS}
  <style>${ADMIN_CSS}</style>
</head><body>
  ${ATREIDES_SAND_CANVAS_HTML}
  <main class="shell" id="app">
    <header class="topbar">
      ${brandSwitcherHtml({ href: '/admin', sub: 'Admin', subClass: 'brand-tag', mark: { className: 'brand-mark', width: 20, height: 29, strokeWidth: 2.5 } })}
    </header>
    <section class="card"><p class="muted">Loading admin console…</p></section>
  </main>
  <script nonce="${nonce}">${ATREIDES_SAND_CANVAS_JS}\n${ADMIN_SCRIPT}</script>
</body></html>`;

  return new Response(html, {
    status: 200,
    headers: {
      'Content-Type': 'text/html; charset=utf-8',
      'Cache-Control': 'no-store',
      'Content-Security-Policy': `default-src 'none'; style-src 'unsafe-inline'; font-src 'self'; script-src 'nonce-${nonce}'; connect-src 'self'; frame-ancestors 'none'; base-uri 'none'`,
      'Referrer-Policy': 'no-referrer',
      'X-Content-Type-Options': 'nosniff',
      'X-Robots-Tag': 'noindex',
    },
  });
}
