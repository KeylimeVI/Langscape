import { describe, expect, it } from "vitest";
import { parse } from "yaml";
import { previewLash } from "../../src/lash/vault";
import {
  createEmptyPipeline,
  createEmptyPropertyFlow,
  getDeclaredBindingsBefore,
  getInnerSaveDestinationOptions,
  getInnerTransformStepOptions,
  getNextPropertyStepOptions,
  getNextStepOptions,
  getPipelineFlowType,
  getSaveDestinationOptions,
  getTransformStepOptions,
  getVirtualPropertiesBefore,
  lashToVisual,
  nextVisualId,
  visualToLash,
  type VisualPipeline,
  type VisualScript,
} from "../../src/lash/visual-model";
import {
  applyDropToScript,
  applyMoveToScript,
  buildClipboardFromSelection,
  canDropOnTarget,
  canMoveToTarget,
  deleteSelectedFromScript,
  innerStageSelectKey,
  outerSourceSelectKey,
  outerStepSelectKey,
  pipelineSelectKey,
} from "../../src/lash/visual-clipboard";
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
    ['"hello" > font("tengwar")'],
    ['font("hello", "tengwar")'],
    ['Words/*.md:proto > font("tengwar") > print'],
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
    ['Words/*.md:proto > modern.lsc("Syncope", "Lenition") > print'],
    [
      `Protowords/$file.md + {
  $file:modern << ($file:proto > modern.lsc("Syncope"))
} >> Words/$file.md`,
    ],
    // Multi-variable exotic destination preserved via raw fallback
    ["Proto/$word.md + B/$num.md >> Out/$word/$num.md"],
    // Multi-save and Print combinations
    ["Proto/*.md > {\n  :proto > modern.lsc >> :modern, :backup\n} > print >> Words/*.md, Archive/*.md"],
    ["Proto/*.md ><< {\n  :proto > modern.lsc >> :modern\n} > print >> Backup/*.md"],
    // Multi-load with multi-save and in-place
    ["ProtoA/*.md, ProtoB/*.md > {\n  :proto > modern.lsc >> :modern\n} > print >> Words/*.md, Backup/*.md"],
    ["ProtoA/*.md, ProtoB/*.md ><< {\n  :proto > modern.lsc >> :modern\n}"],
  ])("round-trips %s cleanly through visual model and back to valid Lash", (source) => {
    const visual = lashToVisual(source);
    expect(visual.pipelines.length).toBeGreaterThan(0);
    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    // Re-parsing the compiled Lash must also succeed and yield an equivalent visual structure
    const reparsed = lashToVisual(compiled.source);
    expect(visualToLash(reparsed).source).toBe(compiled.source);
  });

  it("stores ignored rules on .lsc stages and leaves dynamic rule arguments as raw code", () => {
    const visual = lashToVisual('Words/*.md:proto > modern.lsc("Syncope", "Lenition") > print');
    expect(visual.pipelines[0].steps[0]).toMatchObject({
      kind: "lsc",
      file: "modern.lsc",
      disabledRules: ["Syncope", "Lenition"],
    });
    const dynamic = lashToVisual("Words/*.md:proto > modern.lsc($1)");
    expect(dynamic.pipelines[0].steps[0]).toMatchObject({ kind: "raw-stage" });
  });

  it("parses font stages in pipes, property flows, and direct font(text, \"name\") calls", () => {
    const pipe = lashToVisual('"hello" > font("tengwar")');
    expect(pipe.pipelines[0].sources).toMatchObject([{ kind: "text", value: "hello" }]);
    expect(pipe.pipelines[0].steps).toMatchObject([{ kind: "font", name: "tengwar" }]);
    expect(visualToLash(pipe).source).toBe('"hello" > font("tengwar")\n');

    const direct = lashToVisual('font("hello", "tengwar")');
    expect(direct.pipelines[0].sources).toMatchObject([{ kind: "text", value: "hello" }]);
    expect(direct.pipelines[0].steps).toMatchObject([{ kind: "font", name: "tengwar" }]);
    expect(visualToLash(direct).source).toBe('"hello" > font("tengwar")\n');

    const property = lashToVisual('Words/*.md:proto > font("tengwar") > print');
    expect(property.pipelines[0].steps).toMatchObject([{ kind: "font", name: "tengwar" }]);
    expect(visualToLash(property).source).toBe('Words/*.md:proto > font("tengwar") > print\n');

    const cblock = lashToVisual('Words/*.md > {\n  :proto > font("tengwar") >> :modern\n}');
    const cStep = cblock.pipelines[0].steps[0];
    if (cStep.kind !== "update-properties") throw new Error("Expected update-properties step");
    expect(cStep.flows[0].stages).toMatchObject([{ kind: "font", name: "tengwar" }]);
    expect(visualToLash(cblock).incomplete).toEqual([]);
    expect(visualToLash(cblock).source).toContain(':proto > font("tengwar") >>');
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
    expect(visual.pipelines[0].sources).toEqual([
      {
        kind: "folder-notes",
        folder: "Test/Input",
        binding: "*",
      },
    ]);
    expect(visual.pipelines[0].destinations).toEqual([{ kind: "in-place" }]);
    expect(visual.pipelines[1].destinations).toEqual([{ kind: "in-place" }]);
    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source).toContain("Test/Input/*.md");
  });

  it("preserves operator precedence when merging after a pipe", () => {
    const pipeline: VisualPipeline = {
      id: nextVisualId("p"),
      sources: [{ kind: "file", path: "Base/a.md" }],
      steps: [
        { id: nextVisualId("s"), kind: "lash", script: "transform.lash", args: [] },
        { id: nextVisualId("s"), kind: "merge-note", targetKind: "file", target: "Override.md", binding: "*" },
      ],
      destinations: [{ kind: "file", path: "Out/a.md" }],
    };
    const compiled = visualToLash({ pipelines: [pipeline] });
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source.trim()).toBe("(Base/a.md > transform.lash) + Override.md >> Out/a.md");
  });
});

describe("Lash visual model: type-aware progressive next steps", () => {
  it("filters next-step options dynamically based on Note vs Text vs Any flow type and includes Print", () => {
    // 1. Blank pipeline has no next steps yet
    const p = createEmptyPipeline();
    expect(getPipelineFlowType(p)).toBe("none");
    expect(getNextStepOptions(p, [])).toEqual([]);

    // 2. Folder of notes -> carries Note (includes Print save option, no single-file write on a multi-note folder)
    p.sources = [{ kind: "folder-notes", folder: "Protowords", binding: "$file" }];
    expect(getPipelineFlowType(p)).toBe("note");
    const noteNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(noteNext).toEqual([
      "update-properties",
      "select-property",
      "lash",
      "dest-in-place",
      "dest-folder",
      "dest-print",
    ]);
    // Text-only steps and single-file write must NOT appear while flowing a folder of notes
    expect(noteNext).not.toContain("lsc");
    expect(noteNext).not.toContain("font");
    expect(noteNext).not.toContain("lexer");
    expect(noteNext).not.toContain("dest-file");
    expect(noteNext).not.toContain("dest-property");

    // 3. Selecting a property switches flow from Note -> Text!
    p.steps.push({ id: nextVisualId("s"), kind: "select-property", property: "proto" });
    expect(getPipelineFlowType(p)).toBe("text");
    const textNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(textNext).toEqual([
      "lsc",
      "font",
      "lexer",
      "lash",
      "dest-in-place",
      "dest-folder",
      "dest-property",
      "dest-print",
    ]);
    // Note-only steps must NOT be shown while carrying Text
    expect(textNext).not.toContain("update-properties");
    expect(textNext).not.toContain("select-property");

    // 4. Piping into a .lash script yields Any -> unlocks both note and text stages
    p.steps.push({ id: nextVisualId("s"), kind: "lash", script: "helper.lash", args: [] });
    expect(getPipelineFlowType(p)).toBe("any");
    const anyNext = getNextStepOptions(p, []).map((o) => o.id);
    expect(anyNext).toContain("lsc");
    expect(anyNext).toContain("font");
    expect(anyNext).toContain("update-properties");
    expect(anyNext).toContain("dest-in-place");
    expect(anyNext).toContain("dest-print");

    // 5. Adding a terminal destination closes the next-step selector, while additional save options remain available
    p.destinations = [{ kind: "in-place" }];
    expect(getNextStepOptions(p, [])).toEqual([]);
    const moreSaves = getSaveDestinationOptions(p, []).map((o) => o.id);
    expect(moreSaves).not.toContain("dest-in-place");
    expect(moreSaves).toContain("dest-folder");
    expect(moreSaves).toContain("dest-print");
  });

  it("hides Update in place and Write to folder when not applicable, while still offering Print", () => {
    const p: VisualPipeline = {
      id: nextVisualId("p"),
      sources: [{ kind: "text", value: "hello" }],
      steps: [],
      destinations: [],
    };
    const next = getNextStepOptions(p, []).map((o) => o.id);
    expect(next).not.toContain("dest-in-place");
    expect(next).not.toContain("dest-folder");
    expect(next).toContain("lsc");
    expect(next).toContain("dest-file");
    expect(next).toContain("dest-property");
    expect(next).toContain("dest-print");
  });

  it("provides recursive left-to-right progressive next steps and multi-save inside Edit-note property flows", () => {
    const flow = createEmptyPropertyFlow();
    expect(getNextPropertyStepOptions(flow)).toEqual([]);

    // Pick a source property -> offers transforms and Save to property (not Same property until a stage is added)
    flow.source = { kind: "base-property", property: "word" };
    expect(getNextPropertyStepOptions(flow).map((o) => o.id)).toEqual([
      "lsc",
      "font",
      "lexer",
      "lash",
      "dest-property",
    ]);

    // Add a sound change stage -> unlocks Same property (in-place :word ><< file.lsc)
    flow.stages.push({ id: nextVisualId("ms"), kind: "lsc", file: "modern.lsc" });
    expect(getNextPropertyStepOptions(flow).map((o) => o.id)).toEqual([
      "lsc",
      "font",
      "lexer",
      "lash",
      "dest-property",
      "dest-same",
    ]);

    // Picking a destination closes the inner next-step choices while still allowing additional property saves and stages
    flow.destinations = [{ kind: "same" }];
    expect(getNextPropertyStepOptions(flow)).toEqual([]);
    expect(getInnerSaveDestinationOptions(flow).map((o) => o.id)).toEqual(["dest-property"]);
    expect(getInnerTransformStepOptions(flow).map((o) => o.id)).toEqual([
      "lsc",
      "font",
      "lexer",
      "lash",
    ]);
  });

  it("represents standalone zero-input .lash scripts as action steps and exposes transform options after destinations", () => {
    const visual = lashToVisual("Scripts/evolve.lash\n\nScripts/evolve.lash > print");
    expect(visual.pipelines).toHaveLength(2);
    expect(visual.pipelines[0].sources).toEqual([]);
    expect(visual.pipelines[0].steps).toEqual([
      expect.objectContaining({ kind: "lash", script: "Scripts/evolve.lash", args: [] }),
    ]);
    expect(visual.pipelines[0].destinations).toEqual([]);
    expect(getPipelineFlowType(visual.pipelines[0])).toBe("any");
    expect(getTransformStepOptions(visual.pipelines[0]).map((o) => o.id)).toEqual([
      "update-properties",
      "lsc",
      "font",
      "lexer",
      "lash",
    ]);

    expect(visual.pipelines[1].sources).toEqual([]);
    expect(visual.pipelines[1].steps).toHaveLength(1);
    expect(visual.pipelines[1].destinations).toEqual([{ kind: "print" }]);
    expect(visualToLash(visual).source).toBe("Scripts/evolve.lash\n\nScripts/evolve.lash > print\n");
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
          sources: [{ kind: "folder-notes", folder: "Proto", binding: "$file" }],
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
                  destinations: [{ kind: "property", property: "modern" }],
                },
                {
                  id: nextVisualId("pf"),
                  source: { kind: "base-property", property: "proto" },
                  stages: [],
                  destinations: [{ kind: "property", property: "old" }],
                },
              ],
            },
          ],
          destinations: [{ kind: "folder-notes", folder: "Words", binding: "$file" }],
        },
        // Pipeline 2: Folder -> Pick property -> Apply Lexurgy -> Save in place
        {
          id: nextVisualId("p"),
          sources: [{ kind: "folder-notes", folder: "Words", binding: "*" }],
          steps: [
            { id: nextVisualId("s"), kind: "select-property", property: "modern" },
            { id: nextVisualId("s"), kind: "lsc", file: "late.lsc" },
          ],
          destinations: [{ kind: "in-place" }],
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

  it("compiles and executes multi-load + multi-save + Print visually end to end", async () => {
    const visual: VisualScript = {
      pipelines: [
        {
          id: nextVisualId("p"),
          sources: [
            { kind: "folder-notes", folder: "ProtoA", binding: "*" },
            { kind: "folder-notes", folder: "ProtoB", binding: "*" },
          ],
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
                  destinations: [
                    { kind: "property", property: "modern" },
                    { kind: "property", property: "backup" },
                  ],
                },
              ],
            },
          ],
          destinations: [
            { kind: "folder-notes", folder: "Out1", binding: "*" },
            { kind: "folder-notes", folder: "Out2", binding: "*" },
            { kind: "print" },
          ],
        },
      ],
    };
    const compiled = visualToLash(visual);
    expect(compiled.incomplete).toEqual([]);
    expect(compiled.source).toContain("ProtoA/*.md, ProtoB/*.md >");
    expect(compiled.source).toContain("> print >> Out1/*.md, Out2/*.md");

    const v = vault({
      "ProtoA/a.md": "---\nproto: ama\n---\n",
      "ProtoB/b.md": "---\nproto: taka\n---\n",
      "modern.lsc": rules,
    });
    const plan = await previewLash(v.app, compiled.source, [], apply);
    expect(plan.output).toHaveLength(2);
    await plan.commit();
    expect(fields(v.values.get("Out1/a.md")!)).toMatchObject({ modern: "eme", backup: "eme" });
    expect(fields(v.values.get("Out2/b.md")!)).toMatchObject({ modern: "teke", backup: "teke" });
  });

  it("round-trips dual-folder lexer stages in both outer pipelines and inner C-blocks", () => {
    const dualScript = `$1 > lexer(Protowords:gloss, Words:modern) > print\n\nProtowords/*.md > {\n  :gloss > lexer(Protowords:gloss, Words:modern) >> :translated\n} >> Out/*.md\n`;
    const visual = lashToVisual(dualScript);
    expect(visual.pipelines[0].steps[0]).toMatchObject({
      kind: "lexer",
      folder: "Protowords",
      keyProperty: "gloss",
      valueFolder: "Words",
      valueProperty: "modern",
    });
    const cStep = visual.pipelines[1].steps[0];
    expect(cStep.kind === "update-properties" && cStep.flows[0].stages[0]).toMatchObject({
      kind: "lexer",
      folder: "Protowords",
      keyProperty: "gloss",
      valueFolder: "Words",
      valueProperty: "modern",
    });
    const recompiled = visualToLash(visual);
    expect(recompiled.incomplete).toEqual([]);
    expect(recompiled.source).toBe(dualScript);
  });

  it("copies and drops elements across outer pipelines and inner C-blocks with fresh cloned IDs", () => {
    const script = lashToVisual(`
$1 > lexer(Protowords:gloss, Words:word) > modern.lsc > print

Protowords/*.md > {
  :proto >> :modern
} >> Words/*.md
`);
    const p0 = script.pipelines[0];
    const p1 = script.pipelines[1];
    const cStep = p1.steps[0];
    if (cStep.kind !== "update-properties") throw new Error("Expected update-properties step");
    const innerFlow = cStep.flows[0];

    // Copy both outer stages (lexer + modern.lsc) from pipeline 0 and drop into pipeline 1's C-block row!
    const selectedStages = new Set([
      outerStepSelectKey(p0.id, 0),
      outerStepSelectKey(p0.id, 1),
    ]);
    const payload = buildClipboardFromSelection(script, selectedStages);
    expect(payload?.kind).toBe("outer-steps");

    const innerTarget = {
      kind: "inner-stages" as const,
      pipelineId: p1.id,
      stepIndex: 0,
      flowId: innerFlow.id,
      index: 0,
    };
    expect(canDropOnTarget(payload!, innerTarget, script)).toBe(true);
    const res = applyDropToScript(script, payload!, innerTarget);
    expect(res?.targetPipelineId).toBe(p1.id);
    expect(innerFlow.stages.map((s) => s.kind)).toEqual(["lexer", "lsc"]);
    expect(innerFlow.stages[0]).toMatchObject({
      kind: "lexer",
      folder: "Protowords",
      valueFolder: "Words",
    });

    // Copy inner stage back out onto pipeline 0 at index 0
    const innerPayload = buildClipboardFromSelection(
      script,
      new Set([innerStageSelectKey(p1.id, 0, innerFlow.id, 1)])
    );
    expect(innerPayload?.kind).toBe("inner-stages");
    applyDropToScript(script, innerPayload!, {
      kind: "outer-steps",
      pipelineId: p0.id,
      index: 0,
    });
    expect(p0.steps.map((s) => s.kind)).toEqual(["lsc", "lexer", "lsc"]);
    expect(p0.steps[0].id).not.toBe(p0.steps[2].id);

    // Selecting both a pipeline and one of its child chips deduplicates to just the pipeline
    const dedupPayload = buildClipboardFromSelection(
      script,
      new Set([pipelineSelectKey(p0.id), outerSourceSelectKey(p0.id, 0)])
    );
    expect(dedupPayload?.kind).toBe("pipelines");
    if (dedupPayload?.kind === "pipelines") {
      expect(dedupPayload.items).toHaveLength(1);
    }
  });

  it("carries font stages through clipboard clones and accepts them as text transforms", () => {
    const script = lashToVisual(`
$1 > font("tengwar")

Protowords/*.md > {
  :proto >> :modern
} >> Words/*.md
`);
    const p0 = script.pipelines[0];
    const p1 = script.pipelines[1];
    const cStep = p1.steps[0];
    if (cStep.kind !== "update-properties") throw new Error("Expected update-properties step");
    const flow = cStep.flows[0];

    const payload = buildClipboardFromSelection(script, new Set([outerStepSelectKey(p0.id, 0)]));
    expect(payload?.kind).toBe("outer-steps");
    const innerTarget = {
      kind: "inner-stages" as const,
      pipelineId: p1.id,
      stepIndex: 0,
      flowId: flow.id,
      index: 0,
    };
    expect(canDropOnTarget(payload!, innerTarget, script)).toBe(true);
    applyDropToScript(script, payload!, innerTarget);
    expect(flow.stages).toMatchObject([{ kind: "font", name: "tengwar" }]);

    const innerPayload = buildClipboardFromSelection(
      script,
      new Set([innerStageSelectKey(p1.id, 0, flow.id, 0)])
    );
    expect(innerPayload?.kind).toBe("inner-stages");
    expect(
      canDropOnTarget(innerPayload!, { kind: "outer-steps", pipelineId: p0.id, index: 1 }, script)
    ).toBe(true);
    applyDropToScript(script, innerPayload!, { kind: "outer-steps", pipelineId: p0.id, index: 1 });
    expect(p0.steps.map((s) => s.kind)).toEqual(["font", "font"]);
  });

  it("enforces legal pipeline drop/move targets, reorders steps, and deletes selected elements cleanly", () => {
    const script = lashToVisual(`
$1 > modern.lsc > helper.lash > print

Protowords/*.md > {
  :proto ><< modern.lsc
} >> Words/*.md
`);
    const p0 = script.pipelines[0];
    const p1 = script.pipelines[1];
    const cStep = p1.steps[0];
    if (cStep.kind !== "update-properties") throw new Error("Expected update-properties step");
    const flow = cStep.flows[0];

    const lscKey = new Set([outerStepSelectKey(p0.id, 0)]);
    const lscPayload = buildClipboardFromSelection(script, lscKey)!;

    // Legal move: reorder modern.lsc after helper.lash in p0 (index 2), while adjacent no-op slots 0/1 are rejected
    expect(canMoveToTarget(script, lscKey, lscPayload, { kind: "outer-steps", pipelineId: p0.id, index: 0 })).toBe(false);
    expect(canMoveToTarget(script, lscKey, lscPayload, { kind: "outer-steps", pipelineId: p0.id, index: 1 })).toBe(false);
    expect(canMoveToTarget(script, lscKey, lscPayload, { kind: "outer-steps", pipelineId: p0.id, index: 2 })).toBe(true);

    // Illegal move: cannot drop a text-only .lsc stage onto a note-flow pipeline (Protowords/*.md)
    expect(canMoveToTarget(script, lscKey, lscPayload, { kind: "outer-steps", pipelineId: p1.id, index: 0 })).toBe(false);
    expect(canMoveToTarget(script, lscKey, lscPayload, { kind: "outer-steps", pipelineId: p1.id, index: 1 })).toBe(false);
    // Legal move: CAN drop .lsc stage inside the C-block's property flow!
    expect(
      canMoveToTarget(script, lscKey, lscPayload, {
        kind: "inner-stages",
        pipelineId: p1.id,
        stepIndex: 0,
        flowId: flow.id,
        index: 1,
      })
    ).toBe(true);

    // Cannot drop a container (C-block) into its own inner mouth
    const cBlockKey = new Set([outerStepSelectKey(p1.id, 0)]);
    const cBlockPayload = buildClipboardFromSelection(script, cBlockKey)!;
    expect(
      canMoveToTarget(script, cBlockKey, cBlockPayload, {
        kind: "inner-flows",
        pipelineId: p1.id,
        stepIndex: 0,
        index: 0,
      })
    ).toBe(false);

    // Apply reorder of modern.lsc after helper.lash
    const moved = applyMoveToScript(script, lscKey, lscPayload, {
      kind: "outer-steps",
      pipelineId: p0.id,
      index: 2,
    });
    expect(moved?.targetPipelineId).toBe(p0.id);
    expect(p0.steps.map((s) => s.kind)).toEqual(["lash", "lsc"]);

    // Deleting the inner .lsc stage removes the dependent "same" (><<) destination cleanly
    expect(deleteSelectedFromScript(script, new Set([innerStageSelectKey(p1.id, 0, flow.id, 0)]))).toBe(true);
    expect(flow.stages).toHaveLength(0);
    expect(flow.destinations).toEqual([]);

    // Deleting both pipelines resets script cleanly to a single blank pipeline
    expect(
      deleteSelectedFromScript(script, new Set([pipelineSelectKey(p0.id), pipelineSelectKey(p1.id)]))
    ).toBe(true);
    expect(script.pipelines).toHaveLength(1);
    expect(script.pipelines[0].sources).toEqual([]);
    expect(script.pipelines[0].steps).toEqual([]);
  });
});
