// Default Obsidian theme for Langscape published sites (free & paid default).
// Mirrors Obsidian's built-in Default theme in both Dark and Light modes while
// staying strictly compatible with Quartz v5 layout and Langscape writing-system
// font overrides (.langscape-font / .langscape-note-font).

export const OBSIDIAN_DEFAULT_COLORS = {
  lightMode: {
    light: '#ffffff',
    lightgray: '#e0e0e0',
    gray: '#666666',
    darkgray: '#222222',
    dark: '#111111',
    secondary: '#7a52e5',
    tertiary: '#6338d4',
    highlight: 'rgba(122, 82, 229, 0.11)',
    textHighlight: 'rgba(255, 208, 0, 0.42)',
  },
  darkMode: {
    light: '#1e1e1e',
    lightgray: '#363636',
    gray: '#999999',
    darkgray: '#dadada',
    dark: '#f0f0f0',
    secondary: '#a882ff',
    tertiary: '#c0a2ff',
    highlight: 'rgba(138, 92, 245, 0.18)',
    textHighlight: 'rgba(255, 208, 0, 0.32)',
  },
};

export const OBSIDIAN_DEFAULT_CSS = `/* Langscape default theme: obsidian */
:root {
  color-scheme: light;
  --light: #ffffff;
  --lightgray: #e0e0e0;
  --gray: #666666;
  --darkgray: #222222;
  --dark: #111111;
  --secondary: #7a52e5;
  --tertiary: #6338d4;
  --highlight: rgba(122, 82, 229, 0.11);
  --textHighlight: rgba(255, 208, 0, 0.42);
  --titleFont: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  --headerFont: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  --bodyFont: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Inter, sans-serif;
  --codeFont: ui-monospace, SFMono-Regular, "SF Mono", Menlo, Consolas, monospace;

  --obs-sidebar-bg: #f6f6f6;
  --obs-surface-alt: #fafafa;
  --obs-border: #e0e0e0;
  --obs-border-subtle: rgba(0, 0, 0, 0.08);
  --obs-hover: rgba(0, 0, 0, 0.05);
}

:root[saved-theme="dark"] {
  color-scheme: dark;
  --light: #1e1e1e;
  --lightgray: #363636;
  --gray: #999999;
  --darkgray: #dadada;
  --dark: #f0f0f0;
  --secondary: #a882ff;
  --tertiary: #c0a2ff;
  --highlight: rgba(138, 92, 245, 0.18);
  --textHighlight: rgba(255, 208, 0, 0.32);

  --obs-sidebar-bg: #262626;
  --obs-surface-alt: #242424;
  --obs-border: #363636;
  --obs-border-subtle: rgba(255, 255, 255, 0.08);
  --obs-hover: rgba(255, 255, 255, 0.06);
}

html,
body {
  background-color: var(--light);
  color: var(--darkgray);
  -webkit-font-smoothing: antialiased;
}

@media all and (min-width: 801px) {
  .page > #quartz-body .sidebar.left {
    background-color: var(--obs-sidebar-bg);
    border-right: 1px solid var(--obs-border);
  }
}

@media all and (max-width: 800px) {
  .page > #quartz-body .sidebar.left:has(.explorer) {
    background-color: var(--obs-sidebar-bg);
    border-bottom: 1px solid var(--obs-border);
  }
}

.page-title {
  font-weight: 600;
  letter-spacing: -0.015em;
}

.page-title a {
  color: var(--dark);
}

.article-title {
  font-weight: 700;
  letter-spacing: -0.02em;
  color: var(--dark);
}

h1, h2, h3, h4, h5, h6 {
  font-weight: 600;
  letter-spacing: -0.012em;
  color: var(--dark);
}

article a.internal {
  color: var(--secondary);
  background-color: transparent;
  padding: 0;
  text-decoration: underline;
  text-decoration-color: color-mix(in srgb, var(--secondary) 45%, transparent);
  text-underline-offset: 0.16em;
}

article a.internal:hover {
  color: var(--tertiary);
  text-decoration-color: var(--tertiary);
}

a.internal.tag-link,
span.tag-link {
  background-color: var(--highlight);
  color: var(--secondary);
  border-radius: 999px;
  padding: 0.1rem 0.55rem;
  font-size: 0.85em;
  text-decoration: none;
}

blockquote {
  border-left: 2px solid var(--secondary);
  background: transparent;
  color: var(--darkgray);
  padding-left: 1rem;
}

pre,
code {
  background-color: var(--obs-surface-alt);
  border-radius: 4px;
}

pre {
  border: 1px solid var(--obs-border-subtle);
}

.search > .search-button {
  background-color: var(--light);
  border: 1px solid var(--obs-border);
  border-radius: 6px;
}

.search > .search-button:hover {
  border-color: var(--secondary);
}

.explorer-content ul li > a {
  border-radius: 5px;
  padding: 0.16rem 0.45rem;
  color: var(--darkgray);
}

.explorer-content ul li > a:hover {
  background-color: var(--obs-hover);
  color: var(--dark);
}

.explorer-content ul li > a.active {
  background-color: var(--highlight);
  color: var(--secondary);
  font-weight: 500;
}

.note-properties,
.properties {
  background-color: var(--obs-surface-alt);
  border: 1px solid var(--obs-border-subtle);
  border-radius: 6px;
}

.page table {
  border-color: var(--obs-border);
}

.page table th,
.page table td {
  border-color: var(--obs-border);
}

.page table thead th {
  background-color: var(--obs-surface-alt);
  border-bottom-color: var(--obs-border);
  color: var(--dark);
}
`;
