// @vitest-environment jsdom
import { describe, expect, it, vi } from "vitest";
import { TFile } from "obsidian";
import { evaluateLash } from "../../src/lash/engine";
import { parseLash } from "../../src/lash/parser";
import { lashToVisual } from "../../src/lash/visual-model";
import { convertRecipeToLash, nextLashPathForRecipe } from "../../src/recipes/convert";
import { serializeRecipe, type Recipe } from "../../src/recipes/model";
import { runRecipe } from "../../src/recipes/runner";
import { RecipeView } from "../../src/recipes/view";
import { vault as createMemoryVault } from "./memory-vault";

describe("convertRecipeToLash", () => {
  it("converts a multi-stage property recipe into valid, Visual-compatible Lash with identical runtime output", async () => {
    const recipe: Recipe = {
      inputFolder: "Words/Proto",
      property: "word",
      changes: [
        { path: "Changes/Early.lsc", disabledRules: [] },
        { path: "Changes/Late.lsc", disabledRules: [] },
      ],
      outputFolder: "Words/Modern",
    };

    const converted = convertRecipeToLash(recipe);
    expect(converted.warnings).toEqual([]);
    expect(converted.source).toBe(
      [
        "Words/Proto/*.md > {",
        "    :word ><< Changes/Early.lsc > Changes/Late.lsc",
        "} >> Words/Modern/*.md",
        "",
      ].join("\n")
    );

    // Parses cleanly in both Lash parser and Visual builder without any raw fallbacks.
    expect(() => parseLash(converted.source)).not.toThrow();
    const visual = lashToVisual(converted.source);
    expect(visual.pipelines).toHaveLength(1);
    const p = visual.pipelines[0];
    expect(p.sources).toEqual([{ kind: "folder-notes", folder: "Words/Proto", binding: "*" }]);
    expect(p.destinations).toEqual([
      { kind: "folder-notes", folder: "Words/Modern", binding: "*" },
    ]);
    expect(p.steps[0]).toMatchObject({ kind: "update-properties", mode: "pipe" });

    // Running the recipe and running the converted Lash script produce identical output files.
    const initialFiles = {
      "Words/Proto/apa.md": "---\nword: apa\ngloss: father\n---\n# apa\n",
      "Words/Proto/eke.md": "---\nword: eke\ngloss: edge\n---\n# eke\n",
      "Changes/Early.lsc": "stage1:\n  p => b\n",
      "Changes/Late.lsc": "stage2:\n  k => g\n",
    };
    const apply = async (source: string, words: string[]) => ({
      words: words.map((w) =>
        source.includes("p => b") ? w.replace(/p/g, "b") : w.replace(/k/g, "g")
      ),
    });

    const { app: recipeApp, values: recipeValues } = createMemoryVault(initialFiles);
    const recipeOut = await runRecipe({
      app: recipeApp,
      recipe,
      apply,
    });

    const lashResult = await evaluateLash(converted.source, [], {
      files: Object.keys(initialFiles),
      read: async (filePath) => initialFiles[filePath as keyof typeof initialFiles],
      apply,
    });

    expect(recipeOut.paths).toEqual(["Words/Modern/apa.md", "Words/Modern/eke.md"]);
    expect([...lashResult.writes.keys()]).toEqual(recipeOut.paths);
    for (const [writePath, content] of lashResult.writes) {
      const expectedWord = writePath.endsWith("apa.md") ? "word: aba" : "word: ege";
      const expectedGloss = writePath.endsWith("apa.md") ? "gloss: father" : "gloss: edge";
      expect(recipeValues.get(writePath)).toContain(expectedWord);
      expect(content).toContain(expectedWord);
      expect(content).toContain(expectedGloss);
    }
  });

  it("quotes paths and properties with spaces and handles vault root", () => {
    const converted = convertRecipeToLash({
      inputFolder: "/",
      property: "proto form",
      changes: [{ path: "My Changes/Step 1.lsc", disabledRules: [] }],
      outputFolder: "Modern Words",
    });

    expect(converted.warnings).toEqual([]);
    expect(converted.source).toBe(
      [
        "*.md > {",
        "    :`proto form` ><< `My Changes/Step 1.lsc`",
        "} >> `Modern Words/*.md`",
        "",
      ].join("\n")
    );
    expect(() => parseLash(converted.source)).not.toThrow();
    expect(lashToVisual(converted.source).pipelines).toHaveLength(1);
  });

  it("converts same-folder recipes to in-place property transforms", () => {
    const converted = convertRecipeToLash({
      inputFolder: "Words",
      property: "word",
      changes: [{ path: "Changes/a.lsc", disabledRules: [] }],
      outputFolder: "Words",
    });
    expect(converted.warnings).toEqual([]);
    expect(converted.source).toBe("Words/*.md:word ><< Changes/a.lsc\n");
    expect(lashToVisual(converted.source).pipelines).toHaveLength(1);
  });

  it("reports warnings and adds comments for disabled rules and title-target recipes", () => {
    const converted = convertRecipeToLash({
      inputFolder: "Proto",
      property: "",
      target: "title",
      changes: [{ path: "Changes/a.lsc", disabledRules: ["lenition", "syncope"] }],
      outputFolder: "Modern",
    });

    expect(converted.warnings).toHaveLength(2);
    expect(converted.warnings[0]).toContain("Changes/a.lsc");
    expect(converted.warnings[0]).toContain("lenition, syncope");
    expect(converted.warnings[1]).toContain("note titles");
    expect(converted.source).toContain("# Note:");
    expect(converted.source).toContain("Proto/*.md > {");
    expect(() => parseLash(converted.source)).not.toThrow();
  });

  it("picks non-colliding sibling .lash paths", () => {
    const existing = new Set(["Recipes/Evo.lash", "Recipes/Evo 2.lash"]);
    expect(nextLashPathForRecipe("Recipes/Evo.recipe", (p) => existing.has(p))).toBe(
      "Recipes/Evo 3.lash"
    );
    expect(nextLashPathForRecipe("Demo.recipe", () => false)).toBe("Demo.lash");
  });
});

describe("RecipeView deprecation banner and conversion", () => {
  function setupRecipeView(initialFiles: Record<string, string>, recipePath: string) {
    const { app: baseApp, values } = createMemoryVault(initialFiles);
    const opened: TFile[] = [];
    const app: any = {
      vault: baseApp.vault,
      workspace: {
        getLeaf: () => ({
          openFile: vi.fn(async (file: TFile) => {
            opened.push(file);
          }),
        }),
      },
    };
    const leaf: any = { app };
    const view = new RecipeView(leaf, {} as any);
    view.app = app;
    const recipeFile = baseApp.vault.getAbstractFileByPath(recipePath) as TFile;
    view.file = recipeFile;
    view.save = vi.fn(async () => {});
    return { view, vault: baseApp.vault, values, opened, recipeFile };
  }

  it("shows a deprecation banner and converts the recipe to a sibling .lash script on click", async () => {
    const recipe: Recipe = {
      inputFolder: "Words/Proto",
      property: "word",
      changes: [{ path: "Changes/Demo.lsc", disabledRules: [] }],
      outputFolder: "Words/Modern",
    };
    const recipePath = "Recipes/Demo.recipe";
    const { view, vault, opened } = setupRecipeView(
      {
        [recipePath]: serializeRecipe(recipe),
        "Words/Proto/apa.md": "---\nword: apa\n---\n",
        "Changes/Demo.lsc": "r:\n  p => b\n",
      },
      recipePath
    );

    await view.onOpen();
    view.setViewData(serializeRecipe(recipe), true);

    const banner = view.contentEl.querySelector(".langscape-recipe-deprecated");
    expect(banner?.textContent).toContain("Recipes are deprecated");
    const convertBtn = view.contentEl.querySelector<HTMLButtonElement>(".langscape-recipe-convert");
    expect(convertBtn?.textContent).toContain("Convert to Lash script");

    // Existing recipe controls remain available.
    expect(view.contentEl.querySelector(".langscape-recipe-run")).toBeTruthy();

    convertBtn!.click();
    await vi.waitFor(() => expect(opened).toHaveLength(1));

    expect(opened[0].path).toBe("Recipes/Demo.lash");
    const createdFile = vault.getAbstractFileByPath("Recipes/Demo.lash") as TFile;
    expect(createdFile).toBeInstanceOf(TFile);
    expect(await vault.read(createdFile)).toBe(
      [
        "Words/Proto/*.md > {",
        "    :word ><< Changes/Demo.lsc",
        "} >> Words/Modern/*.md",
        "",
      ].join("\n")
    );
    // Original recipe file is preserved intact.
    expect(vault.getAbstractFileByPath(recipePath)).toBeInstanceOf(TFile);
    expect(view.contentEl.querySelector(".langscape-recipe-converted-status")?.textContent).toContain(
      "Recipes/Demo.lash"
    );
    expect(view.contentEl.querySelector(".langscape-recipe-open-converted")).toBeTruthy();
  });

  it("does not overwrite an existing .lash file when converting", async () => {
    const recipe: Recipe = {
      inputFolder: "Words/Proto",
      property: "word",
      changes: [{ path: "Changes/Demo.lsc", disabledRules: [] }],
      outputFolder: "Words/Modern",
    };
    const recipePath = "Recipes/Demo.recipe";
    const { view, vault, opened } = setupRecipeView(
      {
        [recipePath]: serializeRecipe(recipe),
        "Recipes/Demo.lash": "# existing script\n",
      },
      recipePath
    );

    await view.onOpen();
    view.setViewData(serializeRecipe(recipe), true);
    view.contentEl.querySelector<HTMLButtonElement>(".langscape-recipe-convert")!.click();
    await vi.waitFor(() => expect(opened).toHaveLength(1));

    expect(opened[0].path).toBe("Recipes/Demo 2.lash");
    expect(await vault.read(vault.getAbstractFileByPath("Recipes/Demo.lash") as TFile)).toBe(
      "# existing script\n"
    );
  });

  it("still displays the deprecation notice when a recipe fails to parse", async () => {
    const recipePath = "Recipes/Broken.recipe";
    const { view } = setupRecipeView({ [recipePath]: "{not json" }, recipePath);
    await view.onOpen();
    view.setViewData("{not json", true);

    expect(view.contentEl.querySelector(".langscape-recipe-deprecated")?.textContent).toContain(
      "Recipes are deprecated"
    );
    expect(view.contentEl.querySelector(".langscape-recipe-convert")).toBeNull();
    expect(view.contentEl.querySelector(".langscape-recipe-recovery")).toBeTruthy();
  });
});
