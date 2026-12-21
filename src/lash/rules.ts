import { TFile, type App } from "obsidian";
import { t } from "../i18n";
import { listRecipeRules } from "../recipes/rules";
import { formatLashToken } from "./autocomplete";

/** Format a stage invocation; its pipeline supplies the text input. */
export function formatLscStage(path: string, ignoredRules: readonly string[] = []): string {
  const file = formatLashToken(path);
  return ignoredRules.length ? `${file}(${ignoredRules.map((name) => JSON.stringify(name)).join(", ")})` : file;
}

/** Read the named rules of a .lsc file without changing it. */
export async function readLscRuleNames(app: App, path: string): Promise<string[]> {
  const file = app.vault.getAbstractFileByPath(path);
  if (!(file instanceof TFile) || file.extension.toLowerCase() !== "lsc") {
    throw new Error(t("lash.visual.lscNotFound"));
  }
  return listRecipeRules(await app.vault.cachedRead(file));
}
