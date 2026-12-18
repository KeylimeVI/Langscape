import { normalizePath } from "obsidian";
import { formatLashToken } from "../lash/autocomplete";
import { buildFolderNotePattern } from "../lash/visual-types";
import { t } from "../i18n";
import type { Recipe } from "./model";

export interface RecipeConversionResult {
  /** Generated Lash script source (empty only when the recipe has nothing to convert). */
  source: string;
  /** Migration notes explaining any differences or incomplete fields. */
  warnings: string[];
}

function cleanFolder(folder: string | null): string | null {
  if (!folder || !folder.trim()) return null;
  const parts = normalizePath(folder)
    .split("/")
    .filter((part) => part && part !== ".");
  return parts.length ? parts.join("/") : "/";
}

function cleanFilePath(filePath: string): string {
  const parts = normalizePath(filePath)
    .split("/")
    .filter((part) => part && part !== ".");
  return parts.join("/");
}

/**
 * Convert a legacy `.recipe` definition into an equivalent `.lash` script that
 * runs on the Lash engine and opens cleanly in both Visual and Code modes.
 */
export function convertRecipeToLash(recipe: Recipe): RecipeConversionResult {
  const warnings: string[] = [];
  const inputFolder = cleanFolder(recipe.inputFolder);
  const outputFolder = cleanFolder(recipe.outputFolder);
  const evolveTitle = recipe.target === "title";
  const property = evolveTitle ? "word" : recipe.property.trim();

  const lscPaths: string[] = [];
  for (const change of recipe.changes) {
    const cleaned = cleanFilePath(change.path);
    if (!cleaned) continue;
    lscPaths.push(formatLashToken(cleaned));
    if (change.disabledRules.length > 0) {
      warnings.push(
        t("recipe.convert.warnDisabledRules", {
          path: cleaned,
          rules: change.disabledRules.join(", "),
        })
      );
    }
  }

  if (evolveTitle) {
    warnings.push(t("recipe.convert.warnTitleTarget"));
  } else if (!property) {
    warnings.push(t("recipe.convert.warnMissingProperty"));
  }
  if (!inputFolder) {
    warnings.push(t("recipe.convert.warnMissingInput"));
  }
  if (!lscPaths.length) {
    warnings.push(t("recipe.convert.warnMissingChanges"));
  }
  if (!outputFolder) {
    warnings.push(t("recipe.convert.warnMissingOutput"));
  }

  const headerLines = warnings.map((warning) => `# Note: ${warning}`);
  const bodyLines: string[] = [];

  if (inputFolder) {
    const inputPattern = formatLashToken(buildFolderNotePattern(inputFolder, "*"));
    const outputPattern = outputFolder
      ? formatLashToken(buildFolderNotePattern(outputFolder, "*"))
      : null;
    const sameFolder =
      outputFolder !== null && inputFolder.toLowerCase() === outputFolder.toLowerCase();

    if (lscPaths.length > 0 && property) {
      const propToken = formatLashToken(property);
      const stages = lscPaths.join(" > ");
      if (sameFolder && !evolveTitle) {
        bodyLines.push(`${inputPattern}:${propToken} ><< ${stages}`);
      } else if (outputPattern) {
        bodyLines.push(`${inputPattern} > {`);
        bodyLines.push(`    :${propToken} ><< ${stages}`);
        bodyLines.push(`} >> ${outputPattern}`);
      } else {
        bodyLines.push(`${inputPattern} > {`);
        bodyLines.push(`    :${propToken} ><< ${stages}`);
        bodyLines.push("}");
      }
    } else if (outputPattern && !sameFolder) {
      bodyLines.push(`${inputPattern} >> ${outputPattern}`);
    } else {
      bodyLines.push(inputPattern);
    }
  } else if (lscPaths.length > 0) {
    const propToken = formatLashToken(property || "word");
    const outputPattern = outputFolder
      ? formatLashToken(buildFolderNotePattern(outputFolder, "*"))
      : "Output/*.md";
    bodyLines.push(`# Input/*.md > {`);
    bodyLines.push(`#     :${propToken} ><< ${lscPaths.join(" > ")}`);
    bodyLines.push(`# } >> ${outputPattern}`);
  }

  const sections = [headerLines.join("\n"), bodyLines.join("\n")].filter(Boolean);
  return {
    source: sections.length ? `${sections.join("\n\n")}\n` : "",
    warnings,
  };
}

/** Pick a non-colliding `.lash` path alongside the `.recipe` file. */
export function nextLashPathForRecipe(
  recipePath: string | undefined,
  exists: (vaultPath: string) => boolean
): string {
  const clean = recipePath ? normalizePath(recipePath) : "";
  const base = clean
    ? clean.replace(/\.recipe$/i, "")
    : "Converted recipe";
  let candidate = `${base}.lash`;
  let index = 2;
  while (exists(candidate)) {
    candidate = `${base} ${index++}.lash`;
  }
  return candidate;
}
