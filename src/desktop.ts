import { Notice, TFolder, normalizePath } from "obsidian";
import { registerLashExplorerRunner } from "./lash/explorer-run";
import { LASH_VIEW_TYPE, LashView, NEW_LASH_TEMPLATE } from "./lash/view";
import { LEXURGY_DOCS_VIEW_TYPE, LexurgyDocsView } from "./lexurgy/docs-view";
import { LexurgyService } from "./lexurgy/service";
import type LangscapePlugin from "./main";
import { EMPTY_RECIPE, serializeRecipe } from "./recipes/model";
import { RECIPE_VIEW_TYPE, RecipeView } from "./recipes/view";
import { NEW_LSC_TEMPLATE } from "./soundchange/template";
import { SOUNDCHANGE_VIEW_TYPE, SoundChangeView } from "./soundchange/view";
import { addLangscapeFileMenu } from "./ui/menus";
import { describeError } from "./utils/errors";
import { t } from "./i18n";

export function registerDesktopFeatures(plugin: LangscapePlugin): LexurgyService {
  const lexurgy = new LexurgyService(plugin);
  plugin.registerView(SOUNDCHANGE_VIEW_TYPE, (leaf) => new SoundChangeView(leaf, plugin, lexurgy));
  plugin.registerView(LEXURGY_DOCS_VIEW_TYPE, (leaf) => new LexurgyDocsView(leaf));
  plugin.registerExtensions(["lsc"], SOUNDCHANGE_VIEW_TYPE);
  plugin.registerView(RECIPE_VIEW_TYPE, (leaf) => new RecipeView(leaf, lexurgy));
  plugin.registerExtensions(["recipe"], RECIPE_VIEW_TYPE);
  plugin.registerView(LASH_VIEW_TYPE, (leaf) => new LashView(leaf, lexurgy, plugin));
  plugin.registerExtensions(["lash"], LASH_VIEW_TYPE);

  const { vault, workspace } = plugin.app;
  const createFile = async (folder: TFolder | null | undefined, name: string, extension: string, content: string) => {
    const base = normalizePath(folder && !folder.isRoot() ? `${folder.path}/${name}` : name);
    let path = `${base}.${extension}`;
    let index = 2;
    while (vault.getAbstractFileByPath(path)) path = `${base} ${index++}.${extension}`;
    try {
      const file = await vault.create(path, content);
      await workspace.getLeaf("tab").openFile(file);
    } catch (error) {
      new Notice(
        t("notices.createFileFailed", {
          extension,
          error: describeError(error),
        })
      );
    }
  };
  const createSoundChangeFile = (folder = workspace.getActiveFile()?.parent) =>
    createFile(folder, t("desktop.defaultSoundChangeFileName"), "lsc", NEW_LSC_TEMPLATE);
  const createRecipeFile = (folder = workspace.getActiveFile()?.parent) =>
    createFile(folder, t("desktop.defaultRecipeFileName"), "recipe", serializeRecipe(EMPTY_RECIPE));
  const createLashFile = (folder = workspace.getActiveFile()?.parent) =>
    createFile(folder, t("lash.newScript"), "lash", NEW_LASH_TEMPLATE);

  plugin.addCommand({
    id: "create-sound-change-file",
    name: t("commands.createSoundChangeFile"),
    callback: () => void createSoundChangeFile(),
  });
  plugin.addCommand({
    id: "create-recipe",
    name: t("commands.createRecipe"),
    callback: () => void createRecipeFile(),
  });
  plugin.addCommand({
    id: "create-lash-file",
    name: t("lash.createScript"),
    callback: () => void createLashFile(),
  });
  plugin.addCommand({
    id: "toggle-lash-visual-mode",
    name: t("lash.toggleVisualMode"),
    checkCallback: (checking) => {
      const view = workspace.getActiveViewOfType?.(LashView);
      if (!view) return false;
      if (!checking) view.toggleMode();
      return true;
    },
  });
  // Obsidian passes the vault root for a right-click on blank explorer space.
  plugin.registerEvent(workspace.on("file-menu", (menu, file, source) => {
    if (source !== "file-explorer-context-menu" || !(file instanceof TFolder)) return;
    addLangscapeFileMenu(menu, {
      onNewLexurgyFile: () => void createSoundChangeFile(file),
      onNewRecipe: () => void createRecipeFile(file),
      onNewLashFile: () => void createLashFile(file),
    });
  }));

  const disposeExplorerRunner = registerLashExplorerRunner(plugin, lexurgy);

  const probe = window.setTimeout(() => void lexurgy.getEnvironment().catch(() => undefined), 1500);
  plugin.register(() => {
    window.clearTimeout(probe);
    disposeExplorerRunner();
    void lexurgy.dispose();
  });
  return lexurgy;
}
