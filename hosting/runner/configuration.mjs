import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

// Start with the pinned theme and layout, but opt in to plugins individually.
// This excludes remote fonts, analytics, social cards, arbitrary redirects,
// bibliography fetching, executable diagrams, themes and dynamic integrations.
export function configuration(baseUrl, treeAlignment, pageTitle = 'Langscape') {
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
        folderDefaultState: 'open',
        folderClickBehavior: 'link',
        useSavedState: true,
      };
    } else if (name === 'search') {
      plugin.options = {
        ...(plugin.options ?? {}),
        enablePreview: false,
      };
    }
    return plugin;
  });
  plugins.push({
    source: 'github:KeylimeVI/langscape-quartz', enabled: true, order: 25,
    options: {
      treeAlignment,
      settingsPath: 'langscape.json',
      enablePhonstats: true,
      enableLash: true,
      enableLexurgy: true,
    },
  });
  const layout = structuredClone(defaults.layout ?? {});
  for (const pageType of Object.values(layout.byPageType ?? {})) {
    if (Array.isArray(pageType?.exclude)) {
      pageType.exclude = pageType.exclude.filter((item) => item !== 'reader-mode');
    }
  }
  return JSON.stringify({ configuration: config, plugins, layout });
}
