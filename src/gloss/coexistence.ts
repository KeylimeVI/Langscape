import type { App } from "obsidian";

export const LING_GLOSS_PLUGIN_ID = "ling-gloss";

interface ObsidianPluginManager {
  enabledPlugins?: Set<string> | Iterable<string>;
  plugins?: Record<string, unknown>;
  getPlugin?: (id: string) => unknown;
}

/**
 * Obsidian has no public safe API to disable another community plugin without
 * mutating user preferences. When `ling-gloss` is enabled or loaded, Langscape
 * yields live rendering and post-processing to it to avoid conflicts, while
 * keeping compatible insertion and publishing active.
 */
export function isLingGlossActive(app: App | undefined): boolean {
  const raw: unknown = app ? Reflect.get(app, "plugins") : undefined;
  const manager = raw && typeof raw === "object" ? (raw as ObsidianPluginManager) : undefined;
  if (!manager) return false;
  if (manager.enabledPlugins) {
    if (manager.enabledPlugins instanceof Set) {
      if (manager.enabledPlugins.has(LING_GLOSS_PLUGIN_ID)) return true;
    } else {
      for (const id of manager.enabledPlugins) {
        if (id === LING_GLOSS_PLUGIN_ID) return true;
      }
    }
  }
  if (manager.plugins && Boolean(manager.plugins[LING_GLOSS_PLUGIN_ID])) return true;
  if (typeof manager.getPlugin === "function" && Boolean(manager.getPlugin(LING_GLOSS_PLUGIN_ID))) {
    return true;
  }
  return false;
}
