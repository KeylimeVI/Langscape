import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

// Quartz treats a Git plugin with no subdirectory as installed only when its
// checkout still has a .git directory (it resolves HEAD). The desktop preview
// runtime is distributed without .git, so mark the already prepared plugin as
// a root subdirectory install; Quartz then recognizes it by package.json and
// never tries to clone it inside the permission-restricted build.
const preparedPluginDir = fileURLToPath(new URL('./.engine/.quartz/plugins/langscape-quartz', import.meta.url));
const preparedWithoutGit = existsSync(join(preparedPluginDir, 'package.json')) &&
  !existsSync(join(preparedPluginDir, '.git'));

// Start with the pinned theme and layout, but opt in to plugins individually.
// This excludes remote fonts, analytics, social cards, arbitrary redirects,
// bibliography fetching, executable diagrams, themes and dynamic integrations.
export function configuration(baseUrl, treeAlignment, pageTitle = 'Langscape', { showProperties = true } = {}) {
  const defaults = parse(readFileSync(new URL('./.engine/quartz.config.default.yaml', import.meta.url), 'utf8'));
  const config = defaults.configuration;
  Object.assign(config, {
    baseUrl,
    pageTitle: pageTitle || 'Langscape',
    analytics: null,
    enableSPA: false,
    enablePopovers: false,
    prefetch: 'off',
    fonts: false,
    contentIndex: { enableSiteMap: false, enableRSS: false },
    ignorePatterns: [],
  });
  config.theme.fontOrigin = 'local';
  config.theme.typography = { header: 'system-ui', body: 'system-ui', code: 'monospace' };
  const enabled = [
    'github-flavored-markdown',
    'obsidian-flavored-markdown',
    'table-of-contents',
    'description',
    'content-page',
    'folder-page',
    'tag-page',
    'bases-page',
    'explorer',
    'search',
    'darkmode',
    'backlinks',
    'article-title',
    'page-title',
    'breadcrumbs',
    'tag-list',
    'spacer',
  ];
  if (showProperties) enabled.push('note-properties');
  const plugins = enabled.map((name) => {
    const found = defaults.plugins.find((p) => p.source === `@quartz-community/${name}`);
    const plugin = { ...found, enabled: true };
    if (name === 'obsidian-flavored-markdown') {
      plugin.options = {
        mermaid: false, enableInHtmlEmbed: false, enableYouTubeEmbed: false,
        enableTweetEmbed: false, enableObsidianUri: false,
        enableVideoEmbed: true, foldHeadings: false, foldLists: false,
        parseTags: true, enableCheckbox: true,
      };
    } else if (name === 'explorer') {
      plugin.options = {
        ...(plugin.options ?? {}),
        folderDefaultState: 'collapsed',
        folderClickBehavior: 'collapse',
        useSavedState: false,
      };
    } else if (name === 'note-properties') {
      plugin.options = {
        ...(plugin.options ?? {}),
        includeAll: true,
        // Keep these available to Quartz, but not in the reader's properties panel.
        excludedProperties: ['title', 'modified'],
        hidePropertiesView: false,
      };
    } else if (name === 'search') {
      plugin.options = {
        ...(plugin.options ?? {}),
        enablePreview: false,
      };
    } else if (name === 'darkmode') {
      plugin.layout = { position: 'right', priority: 1 };
    }
    return plugin;
  });
  plugins.push({
    source: preparedWithoutGit
      ? { repo: 'github:KeylimeVI/langscape-quartz', subdir: '.' }
      : 'github:KeylimeVI/langscape-quartz',
    enabled: true, order: 25,
    options: {
      treeAlignment,
      settingsPath: 'langscape.json',
      enablePhonstats: true,
      enableLash: true,
      enableLexurgy: true,
    },
  });
  const layout = structuredClone(defaults.layout ?? {});
  for (const [key, pageType] of Object.entries(layout.byPageType ?? {})) {
    if (Array.isArray(pageType?.exclude)) {
      pageType.exclude = pageType.exclude.filter((item) => item !== 'reader-mode');
    }
    // Keep the right sidebar slot active on folder and tag pages so the top-right darkmode toggle renders there too.
    if ((key === 'folder' || key === 'tag') && pageType?.positions?.right) {
      delete pageType.positions.right;
      if (!Object.keys(pageType.positions).length) delete pageType.positions;
      const excludes = new Set(pageType.exclude ?? []);
      excludes.add('table-of-contents');
      excludes.add('backlinks');
      pageType.exclude = [...excludes];
    }
  }
  return JSON.stringify({ configuration: config, plugins, layout });
}
