import { readFileSync } from 'node:fs';
import { parse } from 'yaml';

// Start with the pinned theme and layout, but opt in to plugins individually.
// This excludes remote fonts, analytics, social cards, arbitrary redirects,
// bibliography fetching, executable diagrams, themes and dynamic integrations.
export function configuration(baseUrl, treeAlignment) {
  const defaults = parse(readFileSync(new URL('./.engine/quartz.config.default.yaml', import.meta.url), 'utf8'));
  const config = defaults.configuration;
  Object.assign(config, {
    baseUrl, pageTitle: 'Langscape', analytics: null, enableSPA: false,
    enablePopovers: false, prefetch: 'off', fonts: false, contentIndex: false,
    ignorePatterns: [],
  });
  config.theme.fontOrigin = 'local';
  config.theme.typography = { header: 'system-ui', body: 'system-ui', code: 'monospace' };
  const enabled = [
    'github-flavored-markdown', 'obsidian-flavored-markdown', 'content-page',
    'folder-page', 'article-title', 'page-title', 'breadcrumbs',
  ];
  const plugins = enabled.map((name) => {
    const plugin = defaults.plugins.find((p) => p.source === `@quartz-community/${name}`);
    if (name === 'obsidian-flavored-markdown') {
      plugin.options = {
        mermaid: false, enableInHtmlEmbed: false, enableYouTubeEmbed: false,
        enableTweetEmbed: false, enableObsidianUri: false,
        enableVideoEmbed: true, foldHeadings: false, foldLists: false,
        parseTags: false, enableCheckbox: false,
      };
    }
    return plugin;
  });
  plugins.push({
    source: 'github:KeylimeVI/langscape-quartz', enabled: true, order: 25,
    options: { treeAlignment, settingsPath: 'langscape.json' },
  });
  return JSON.stringify({ configuration: config, plugins });
}
