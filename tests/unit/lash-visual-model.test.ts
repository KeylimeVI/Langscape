import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { previewLash } from "../../src/lash/vault";
import {
  createEmptyPipeline,
  createEmptyPropertyFlow,
  getDeclaredBindingsBefore,
  getNextPropertyStepOptions,
  getNextStepOptions,
  getPipelineFlowType,
  getVirtualPropertiesBefore,
  lashToVisual,
  nextVisualId,
  VISUAL_TEMPLATES,
  visualToLash,
  type VisualPipeline,
  type VisualScript,
} from "../../src/lash/visual-model";
import { vault } from "./memory-vault";

const rules = "Shift:\na => e\n";
const lateRules = "Shift2:\ne => i\n";
const apply = async (src: string, words: string[]) => ({
  words: src === lateRules
    ? words.map((w) => w.replaceAll("e", "i"))
    : words.map((w) => w.replaceAll("a", "e")),
});
const fields = (source: string) => parse(source.split("---")[1]);

describe("Lash visual model: bidirectional AST conversion", () => {
  it.each([
    ['"Lash is ready." > print'],
    [
      `Protowords/$file.md + {
  $file:modern << ($file:proto > modern.lsc)
  $file:old << $file:proto
} >> Words/$file.md`,
    ],
    [
      `Words/*.md ><< {
  :modern << (:proto > modern.lsc)
  :old << :proto
}`,
    ],
    ["Words/*.md:proto ><< early.lsc > late.lsc"],
    ["$1 > lexer(Protowords:gloss, Protowords:word) > modern.lsc >> Sentences/sentence.md"],
    [
      `{
  :gloss << "love"
  :old << $1
} >> Words/love.md`,
    ],
    ["Base/love.md + Overrides/love.md >> Words/love.md"],
    ['Proto/*.md > Scripts/evolve.lash("noun") >> Out/*.md'],
    ['Scripts/copy.lash("Proto", "Words")\n\nScripts/evolve.lash'],
    ["`My Notes/*.md`:`my prop` ><< `Changes/late shift.lsc`"],
    ["*.md:proto ><< modern.lsc"],
    // Multi-variable exotic destination preserved via raw fallback
    ["Proto/$word.md + B/$num.md >> Out/$word/$num.md"],
  ])("round-trips %s cleanly through visual model and back to valid Lash", (source) => {
    const visual = lashToVisual(source);
    expect(visual.pipelines.length).toBeGreaterThan(0);
    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    // Re-parsing the compiled Lash must also succeed and yield an equivalent visual structure
    const reparsed = lashToVisual(compiled.source);
    expect(visualToLash(reparsed).source).toBe(compiled.source);
  });

  it("parses the two-pipeline screenshot script into two sequential visual pipelines with in-place updates", () => {
    const screenshot = `Test/Input/*.md + {
*:modern << (*:word > LexurgySoundChanges.lsc)
} >> Test/Input/*.md

Test/Input/*.md << Test/Input/*.md + {
    *:modern << (*:word > LexurgySoundChanges.lsc)
}`;
    const visual = lashToVisual(screenshot);
    expect(visual.pipelines).toHaveLength(2);
    expect(visual.pipelines[0].source).toEqual({
      kind: "folder-notes",
      folder: "Test/Input",
      binding: "*",
    });
    expect(visual.pipelines[0].destination).toEqual({ kind: "in-place" });
    expect(visual.pipelines[1].destination).toEqual({ kind: "in-place" });
    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source).toContain("Test/Input/*.md");
  });

  it("preserves operator precedence when merging after a pipe", () => {
    const pipeline: VisualPipeline = {
      id: nextVisualId("p"),
      source: { kind: "file", path: "Base/a.md" },
      steps: [
        { id: nextVisualId("s"), kind: "lash", script: "transform.lash", args: [] },
        { id: nextVisualId("s"), kind: "merge-note", targetKind: "file", target: "Override.md", binding: "*" },
      ],
      destination: { kind: "file", path: "Out/a.md" },
    };
    const compiled = visualToLash({ pipelines: [pipeline] });
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source.trim()).toBe("(Base/a.md > transform.lash) + Override.md >> Out/a.md");
  });
});

describe("Lash visual model: type-aware progressive next steps", () => {
  it("filters next-step options dynamically based on Note vs Text vs Any flow type", () => {
    // 1. Blank pipeline has no next steps yet
    const p = createEmptyPipeline();
    expect(getPipelineFlowType(p)).toBe("none");
    expect(getNextStepOptions(p, [])).toEqual([]);

    // 2. Folder of notes -> carries Note (focused options only, no single-file write on a multi-note folder)
    p.source = { kind: "folder-notes", folder: "Protowords", binding: "$file" };
    expect(getPipelineFlowType(p)).toBe("note");
    const noteNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(noteNext).toEqual([
      "update-properties",
      "select-property",
      "lash",
      "dest-in-place",
      "dest-folder",
    ]);
    // Text-only steps and single-file write must NOT appear while flowing a folder of notes
    expect(noteNext).not.toContain("lsc");
    expect(noteNext).not.toContain("lexer");
    expect(noteNext).not.toContain("dest-file");
    expect(noteNext).not.toContain("dest-property");

    // 3. Selecting a property switches flow from Note -> Text!
    p.steps.push({ id: nextVisualId("s"), kind: "select-property", property: "proto" });
    expect(getPipelineFlowType(p)).toBe("text");
    const textNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(textNext).toEqual([
      "lsc",
      "lexer",
      "lash",
      "dest-in-place",
      "dest-folder",
      "dest-property",
    ]);
    // Note-only steps must NOT be shown while carrying Text
    expect(textNext).not.toContain("update-properties");
    expect(textNext).not.toContain("select-property");

    // 4. Piping into a .lash script yields Any -> unlocks both note and text stages
    p.steps.push({ id: nextVisualId("s"), kind: "lash", script: "helper.lash", args: [] });
    expect(getPipelineFlowType(p)).toBe("any");
    const anyNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(anyNext).toContain("lsc");
    expect(anyNext).toContain("update-properties");
    expect(anyNext).toContain("dest-in-place");

    // 5. Adding a terminal destination closes the next-step selector
    p.destination = { kind: "in-place" };
    expect(getNextStepOptions(p, [])).toEqual([]);
  });

  it("hides Update in place and Write to folder when not applicable", () => {
    const p: VisualPipeline = {
      id: nextVisualId("p"),
      source: { kind: "text", value: "hello" },
      steps: [],
      destination: null,
    };
    const next = getNextStepOptions(p, []).map((o) => o.id);
    expect(next).not.toContain("dest-in-place");
    expect(next).not.toContain("dest-folder");
    expect(next).toContain("lsc");
    expect(next).toContain("dest-file");
    expect(next).toContain("dest-property");
  });

  it("provides recursive left-to-right progressive next steps inside Edit-note property flows", () => {
    const flow = createEmptyPropertyFlow();
    expect(getNextPropertyStepOptions(flow)).toEqual([]);

    // Pick a source property -> offers transforms and Save to property (not Same property until a stage is added)
    flow.source = { kind: "base-property", property: "word" };
    expect(getNextPropertyStepOptions(flow).map((o) => o.id)).toEqual([
      "lsc",
      "lexer",
      "lash",
      "dest-property",
    ]);

    // Add a sound change stage -> unlocks Same property (in-place :word ><< file.lsc)
    flow.stages.push({ id: nextVisualId("ms"), kind: "lsc", file: "modern.lsc" });
    expect(getNextPropertyStepOptions(flow).map((o) => o.id)).toEqual([
      "lsc",
      "lexer",
      "lash",
      "dest-property",
      "dest-same",
    ]);

    // Picking a destination closes the inner next-step choices
    flow.destination = { kind: "same" };
    expect(getNextPropertyStepOptions(flow)).toEqual([]);
  });

  it("tracks named bindings and virtual properties across sequential pipelines", () => {
    const script: VisualScript = lashToVisual(`
Protowords/$word.md > {
  :proto > modern.lsc >> :modern
} >> Words/$word.md

Words/$word.md:latest << "done"
`);
    expect(getDeclaredBindingsBefore(script, 0)).toEqual([]);
    expect(getDeclaredBindingsBefore(script, 1)).toEqual(["$word"]);
    expect(getVirtualPropertiesBefore(script, 1)).toEqual(["modern"]);
    expect(getVirtualPropertiesBefore(script, 2)).toEqual(["latest", "modern"]);
  });
});

describe("Lash visual model: end-to-end execution on the Lash backend", () => {
  it("compiles a visually constructed multi-pipeline workflow left-to-right and executes preview, commit, and undo", async () => {
    const visual: VisualScript = {
      pipelines: [
        // Pipeline 1: Folder -> Edit each note (proto -> modern.lsc -> modern; proto -> old) -> Words
        {
          id: nextVisualId("p"),
          source: { kind: "folder-notes", folder: "Proto", binding: "$file" },
          steps: [
            {
              id: nextVisualId("s"),
              kind: "update-properties",
              mode: "pipe",
              flows: [
                {
                  id: nextVisualId("pf"),
                  source: { kind: "base-property", property: "proto" },
                  stages: [{ id: nextVisualId("ms"), kind: "lsc", file: "modern.lsc" }],
                  destination: { kind: "property", property: "modern" },
                },
                {
                  id: nextVisualId("pf"),
                  source: { kind: "base-property", property: "proto" },
                  stages: [],
                  destination: { kind: "property", property: "old" },
                },
              ],
            },
          ],
          destination: { kind: "folder-notes", folder: "Words", binding: "$file" },
        },
        // Pipeline 2: Folder -> Pick property -> Apply Lexurgy -> Save in place
        {
          id: nextVisualId("p"),
          source: { kind: "folder-notes", folder: "Words", binding: "*" },
          steps: [
            { id: nextVisualId("s"), kind: "select-property", property: "modern" },
            { id: nextVisualId("s"), kind: "lsc", file: "late.lsc" },
          ],
          destination: { kind: "in-place" },
        },
      ],
    };

    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source).toContain(":proto > modern.lsc >> :modern");
    expect(compiled.source).toContain(":proto >> :old");
    expect(compiled.source).toContain("Words/*.md:modern ><< late.lsc");

    const v = vault({
      "Proto/a.md": "---\nproto: ama\ngloss: love\n---\n# Love\n",
      "Proto/b.md": "---\nproto: bata\ngloss: water\n---\n# Water\n",
      "modern.lsc": rules,
      "late.lsc": lateRules,
    });

    const plan = await previewLash(v.app, compiled.source, [], apply);
    expect(plan.writes.map((w) => w.path)).toEqual(["Words/a.md", "Words/b.md"]);
    await plan.commit();
    expect(fields(v.values.get("Words/a.md")!)).toEqual({
      proto: "ama",
      gloss: "love",
      modern: "imi",
      old: "ama",
    });
    expect(fields(v.values.get("Words/b.md")!)).toEqual({
      proto: "bata",
      gloss: "water",
      modern: "biti",
      old: "bata",
    });

    await plan.undo();
    expect(v.values.has("Words/a.md")).toBe(false);
    expect(v.values.has("Words/b.md")).toBe(false);
  });

  it("produces runnable Lash from built-in starter templates", async () => {
    const v = vault({
      "Protowords/a.md": "---\nproto: ama\ngloss: love\nword: ama\n---\n",
      "modern.lsc": rules,
    });
    for (const tpl of VISUAL_TEMPLATES) {
      const script = tpl.create({ folder: "Protowords", lscFile: "modern.lsc", property: "proto" });
      const compiled = visualToLash(script);
      expect(compiled.incomplete).toEqual([]);
      const plan = await previewLash(v.app, compiled.source, ["love"], apply);
      expect(plan).toBeDefined();
    }
  });
});
