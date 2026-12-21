import { describe, expect, it, vi } from "vitest";
import { parse } from "yaml";
import { previewLash } from "../../src/lash/vault";
import { vault } from "./memory-vault";

const rules = "Shift:\na => e\n";
const lexicon = {
  "Proto/b.md": "---\nproto: bata\ngloss: water\n---\n# Water\n",
  "Proto/a.md": "---\nproto: ama\ngloss: love\nold: archaic\nkeep: [1, 2] # metadata\n---\n# Love\n",
  "Proto/more/sub.md": "ignored",
  "modern.lsc": rules,
};
const apply = async (_: string, words: string[]) => ({ words: words.map(w => w.replaceAll("a", "e")) });
const fields = (source: string) => parse(source.split("---")[1]);

const program = `Proto/$file.md + {
  $file:modern << ($file:proto > modern.lsc)
  $file:old << $file:proto
} >> Words/$file.md`;

describe("Lash", () => {
  it.each([program, program.replaceAll("$file", "*")])("batches matches without changing their order: %s", async source => {
    const { app, api, values } = vault(lexicon);
    const sca = vi.fn(apply);
    const plan = await previewLash(app, source, [], sca);
    expect(sca.mock.calls).toEqual([[rules, ["ama", "bata"]]]);
    expect(plan.writes.map(w => w.path)).toEqual(["Words/a.md", "Words/b.md"]);
    expect(api.createFolder).not.toHaveBeenCalled();
    expect(api.create).not.toHaveBeenCalled();
    await plan.commit();
    expect(fields(values.get("Words/a.md")!)).toEqual({ proto: "ama", modern: "eme", old: "ama", gloss: "love", keep: [1, 2] });
    expect(values.get("Words/a.md")).toContain("# metadata");
    expect(values.get("Words/a.md")).toMatch(/# Love\n$/);
    expect(fields(values.get("Words/b.md")!).modern).toBe("bete");
    expect(values.get("Proto/a.md")).toBe(lexicon["Proto/a.md"]);
    await expect(plan.commit()).rejects.toThrow(/already applied/);
  });

  it("supports left-facing pipes, right-facing property writes, and in-place updates", async () => {
    const { app, api, values } = vault(lexicon);
    const source = `Proto/*.md << ({
      :proto >> :old
      :modern << (modern.lsc < :proto)
    } < Proto/*.md)`;
    const plan = await previewLash(app, source, [], apply);
    expect(plan.writes[0].before).toBe(lexicon["Proto/a.md"]);
    await plan.commit();
    expect(api.process).toHaveBeenCalledTimes(2);
    expect(fields(values.get("Proto/a.md")!)).toMatchObject({ modern: "eme", old: "ama" });
  });

  it("uses the original base and keeps a CRLF body when assigning properties", async () => {
    const { app } = vault({ "A.md": "---\r\nproto: foo\r\n---\r\nline 1  \r\nline 2\r\n" });
    const plan = await previewLash(app, `A.md > { :proto << "bar"; :old << :proto } >> new.md`, [], apply);
    expect(fields(plan.writes[0].after)).toEqual({ proto: "bar", old: "foo" });
    expect(plan.writes[0].after).toMatch(/---\r\nline 1  \r\nline 2\r\n$/);
  });

  it("distinguishes a folder capture from its full path and carries named bindings only", async () => {
    const { app } = vault(lexicon);
    const script = `Proto/$file.md >> Words/$file.md\n$file:proto > print\nProto/*.md:gloss > print\n$file:gloss > print`;
    const plan = await previewLash(app, script, [], apply);
    expect(plan.output).toEqual(["ama", "bata", "love", "water", "love", "water"]);
    await expect(previewLash(app, "Proto/*.md > print\n*:proto", [], apply)).rejects.toThrow(/Unbound/);
  });

  it("expands independent names and reuses bound names in other paths", async () => {
    const { app, values } = vault({ ...lexicon, "B/1.md": "one", "B/2.md": "two", "More/a.md": "A", "More/b.md": "B" });
    const plan = await previewLash(app, `Proto/$word.md + B/$num.md >> Out/$word/$num.md\nMore/$word.md > print >> Copy/$word.md`, [], apply);
    expect(plan.writes.map(w => w.path)).toEqual(["Out/a/1.md", "Out/a/2.md", "Out/b/1.md", "Out/b/2.md", "Copy/a.md", "Copy/b.md"]);
    expect(plan.output).toEqual(["A", "B"]);
    await plan.commit();
    expect(values.get("Copy/a.md")).toBe("A");
    expect(values.get("Copy/b.md")).toBe("B");
  });

  it("constructs new notes and merges right-biased nested values without touching the originals", async () => {
    const { app } = vault({ ...lexicon, "Override.md": "---\nkeep: {a: b}\n---\nnew body\n" });
    const plan = await previewLash(app, `# a comment\n(Proto/a.md + Override.md) >> merged.md\n{ :old << $1; :new << "true" } >> \`My Notes/one.md\``, ["a: b\nline"], apply);
    expect(fields(plan.writes[0].after)).toMatchObject({ proto: "ama", keep: { a: "b" } });
    expect(plan.writes[0].after).toMatch(/new body\n$/);
    expect(fields(plan.writes[1].after)).toEqual({ old: "a: b\nline", new: "true" });
  });

  it("lexes paired fields, preferring multiword keys, keeping punctuation and not reprocessing output", async () => {
    const { app } = vault({ ...lexicon, "Proto/c.md": "---\ngloss: love water\nproto: love\n---\n" });
    const script = "$1 > lexer(Proto:gloss, Proto:proto) > modern.lsc > print >> Sentence.md";
    const plan = await previewLash(app, script, ["love water, love! water watery."], apply);
    expect(plan.output).toEqual(["love, eme! bete wetery."]);
    expect(plan.writes[0].after).toBe(plan.output[0]);
  });

  it("applies a font to piped text and saves the same markup as it prints", async () => {
    const { app, values } = vault(lexicon);
    const sca = vi.fn(apply);
    const plan = await previewLash(app,
      `Proto/*.md:proto > font("My Font") > print >> Styled/*.md`, [], sca);
    expect(plan.output).toEqual(["{My-Font: ama}", "{My-Font: bata}"]);
    expect(sca).not.toHaveBeenCalled();
    await plan.commit();
    expect(values.get("Styled/a.md")).toBe(plan.output[0]);
    expect(values.get("Styled/b.md")).toBe(plan.output[1]);
  });

  it("supports applying a font in expressions and as the final action", async () => {
    const { app } = vault(lexicon);
    const plan = await previewLash(app,
      `font("elen", $1)\n"water" > font($1)\nProto/a.md > { :styled << (:proto > font($1)) } >> Styled.md`,
      ["tengwar"], apply);
    expect(plan.output).toEqual(["{tengwar: elen}", "{tengwar: water}"]);
    expect(fields(plan.writes[0].after).styled).toBe("{tengwar: ama}");
  });

  it("rejects duplicate dictionary keys", async () => {
    const { app } = vault({ ...lexicon, "Proto/c.md": lexicon["Proto/a.md"] });
    await expect(previewLash(app, `"love" > lexer(Proto:gloss, Proto:proto)`, [], apply)).rejects.toThrow(/duplicate lexer/);
  });

  it.each([
    ["Proto/a.md > { :foo << }", /Line 1/],
    ["Proto/a.md\n{ :bad << \"unterminated", /Line 2/],
    ["Proto/a.md > modern.lsc", /Expected text/],
    ['Proto/a.md > font("tengwar")', /Line 1: Expected text/],
    ['"ama" > font()', /Line 1: Pass text and a font name/],
    ['"ama" > font(" ")', /Line 1: Font name cannot be empty/],
    ["Proto/a.md:proto > modern.lisc", /Lexurgy/],
    ["Proto/$name.md >> Out/$missing.md", /Unbound/],
    ["Proto/*.md >> Out/result.md", /Multiple writes/],
    ["Proto/*.md >> ../outside/*.md", /Invalid vault path/],
    ["Proto/a.md >> .obsidian/settings.md", /Invalid vault path/],
    ["Proto/a.md >> Other.lsc", /only write .md/],
    ["Proto/a.md >> /abs.md", /Invalid vault path/],
    ["Proto/a.md >> Out.md\nProto/b.md >> out.md", /Conflicting/],
    ["Proto/a.md >> Out.md\nProto/b.md >> Out.md/sub.md", /also a folder/],
    ["$1 > print", /Missing script argument/],
    ["No/*.md >> Out/*.md", /No files match/],
    ["Proto/a.md > { :old << :absent }", /Proto\/a.md.*absent/],
  ])("fails safely: %s", async (source, error) => {
    const { app, api } = vault(lexicon);
    await expect(previewLash(app, source, [], apply)).rejects.toThrow(error);
    expect(api.create).not.toHaveBeenCalled();
    expect(api.process).not.toHaveBeenCalled();
  });

  it("rejects incomplete Lexurgy responses before writing anything", async () => {
    const { app, api } = vault(lexicon);
    await expect(previewLash(app, program, [], async () => ({ words: ["partial"] }))).rejects.toThrow(/modern.lsc.*2 text/);
    expect(api.create).not.toHaveBeenCalled();
  });

  it.each(["Proto/b.md", "modern.lsc", "Words/b.md"])("preflights changed %s before the first write", async path => {
    const { app, values, api } = vault({ ...lexicon, "Words/b.md": "existing" });
    const plan = await previewLash(app, program, [], apply);
    values.set(path, "edited");
    await expect(plan.commit()).rejects.toThrow(/changed since preview/);
    expect(api.create).not.toHaveBeenCalled();
    expect(api.process).not.toHaveBeenCalled();
  });

  it("supports X ><< F on files, properties, action chains, and inside constructors", async () => {
    const secondRules = "Shift2:\ne => i\n";
    const applyTwo = async (src: string, words: string[]) => ({
      words: src === secondRules ? words.map(w => w.replaceAll("e", "i")) : words.map(w => w.replaceAll("a", "e")),
    });

    // File in-place with constructor + nested property ><<
    const v1 = vault({ ...lexicon, "late.lsc": secondRules });
    const p1 = await previewLash(
      v1.app,
      `Proto/*.md ><< {\n  :proto ><< modern.lsc > late.lsc\n  :old << :proto\n}`,
      [],
      applyTwo
    );
    await p1.commit();
    expect(fields(v1.values.get("Proto/a.md")!)).toEqual({
      proto: "imi",
      gloss: "love",
      old: "ama",
      keep: [1, 2],
    });
    expect(fields(v1.values.get("Proto/b.md")!)).toMatchObject({ proto: "biti", old: "bata", gloss: "water" });
    expect(v1.values.get("Proto/a.md")).toMatch(/# Love\n$/);

    // Direct property ><< with chained stages (equivalent to X > F >> X)
    const v2 = vault({ ...lexicon, "late.lsc": secondRules });
    const v2Eq = vault({ ...lexicon, "late.lsc": secondRules });
    const p2 = await previewLash(v2.app, "Proto/*.md:proto ><< modern.lsc > late.lsc", [], applyTwo);
    const p2Eq = await previewLash(v2Eq.app, "Proto/*.md:proto > modern.lsc > late.lsc >> Proto/*.md:proto", [], applyTwo);
    expect(p2.writes).toEqual(p2Eq.writes);
    await p2.commit();
    expect(fields(v2.values.get("Proto/a.md")!)).toEqual({
      proto: "imi",
      gloss: "love",
      old: "archaic",
      keep: [1, 2],
    });
    expect(fields(v2.values.get("Proto/b.md")!)).toEqual({ proto: "biti", gloss: "water" });

    // Parenthesized action chain & implicit .md owner (word:proto) & named variable across statements
    const v3 = vault({
      ...lexicon,
      "late.lsc": secondRules,
      "word.md": "---\nproto: ama\n---\nbody\n",
    });
    const p3 = await previewLash(
      v3.app,
      `word:proto ><< (modern.lsc > late.lsc)\nProto/$f.md:proto ><< modern.lsc\n$f:gloss ><< modern.lsc`,
      [],
      applyTwo
    );
    await p3.commit();
    expect(fields(v3.values.get("word.md")!)).toEqual({ proto: "imi" });
    expect(fields(v3.values.get("Proto/a.md")!)).toMatchObject({ proto: "eme", gloss: "love" });
    expect(fields(v3.values.get("Proto/b.md")!)).toMatchObject({ proto: "bete", gloss: "weter" });
  });

  it("executes sequential property and file updates in order while rejecting within-pipeline collisions", async () => {
    const v = vault({
      "word.md": "---\nproto: ama\nold: bata\ngloss: love\n---\n# Body\n",
      "Proto/a.md": lexicon["Proto/a.md"],
      "Proto/b.md": lexicon["Proto/b.md"],
      "modern.lsc": rules,
      "late.lsc": "Shift2:\ne => i\n",
    });
    const applyTwo = async (src: string, words: string[]) => ({
      words: src.includes("e => i") ? words.map(w => w.replaceAll("e", "i")) : words.map(w => w.replaceAll("a", "e")),
    });
    const plan = await previewLash(
      v.app,
      "word:proto ><< (modern.lsc > late.lsc)\nword:old ><< modern.lsc",
      [],
      applyTwo
    );
    await plan.commit();
    expect(fields(v.values.get("word.md")!)).toEqual({ proto: "imi", old: "bete", gloss: "love" });
    expect(v.values.get("word.md")).toMatch(/# Body\n$/);

    // Sequential updates to the same property and file execute one after another
    const vSeq = vault({
      "word.md": "---\nproto: ama\ngloss: love\n---\n# Body\n",
      "modern.lsc": rules,
      "late.lsc": "Shift2:\ne => i\n",
    });
    const seqPlan = await previewLash(
      vSeq.app,
      `word:proto ><< modern.lsc\nword:proto ><< late.lsc\nword.md ><< { :gloss << "x" }`,
      [],
      applyTwo
    );
    await seqPlan.commit();
    expect(fields(vSeq.values.get("word.md")!)).toEqual({ proto: "imi", gloss: "x" });
    expect(vSeq.values.get("word.md")).toMatch(/# Body\n$/);

    // Within-pipeline collision to the same property still fails
    await expect(
      previewLash(v.app, "Proto/*.md:proto >> word.md:proto", [], applyTwo)
    ).rejects.toThrow(/Multiple writes/);
  });

  it("executes multiple sequential pipelines on the same files and propagates virtual writes", async () => {
    // Exact pattern from user screenshot: two pipelines transforming the same folder
    const v1 = vault({
      "Test/Input/good.md": "---\nword: ama\n---\n# Good\n",
      "Test/Input/other.md": "---\nword: bata\n---\n# Other\n",
      "LexurgySoundChanges.lsc": rules,
    });
    const screenshotScript = `Test/Input/*.md + {
*:modern << (*:word > LexurgySoundChanges.lsc)
} >> Test/Input/*.md

Test/Input/*.md << Test/Input/*.md + {
    *:modern << (*:word > LexurgySoundChanges.lsc)
}`;
    const plan1 = await previewLash(v1.app, screenshotScript, [], apply);
    expect(plan1.writes.map(w => w.path)).toEqual(["Test/Input/good.md", "Test/Input/other.md"]);
    await plan1.commit();
    expect(fields(v1.values.get("Test/Input/good.md")!)).toEqual({ word: "ama", modern: "eme" });
    expect(fields(v1.values.get("Test/Input/other.md")!)).toEqual({ word: "bata", modern: "bete" });
    await plan1.undo();
    expect(v1.values.get("Test/Input/good.md")).toBe("---\nword: ama\n---\n# Good\n");
    expect(v1.values.get("Test/Input/other.md")).toBe("---\nword: bata\n---\n# Other\n");

    // Pipeline 1 creates files; Pipeline 2 reads/transforms those virtual files; Pipeline 3 lexes them
    const lateRules = "Shift2:\ne => i\n";
    const applyTwo = async (src: string, words: string[]) => ({
      words: src === lateRules ? words.map(w => w.replaceAll("e", "i")) : words.map(w => w.replaceAll("a", "e")),
    });
    const v2 = vault({
      ...lexicon,
      "Other/x.md": "---\nraw: tata\n---\n",
      "late.lsc": lateRules,
    });
    const multiStep = `
Proto/$file.md + {
  $file:modern << ($file:proto > modern.lsc)
} >> Words/$file.md

Words/*.md + {
  *:latest << (*:modern > late.lsc)
} >> Words/*.md

# Unrelated wildcard pipeline must not collide due to earlier $file binding
Other/*.md:raw ><< modern.lsc

"love water" > lexer(Words:gloss, Words:latest) > print
$file:proto > print
`;
    const plan2 = await previewLash(v2.app, multiStep, [], applyTwo);
    await plan2.commit();
    expect(fields(v2.values.get("Words/a.md")!)).toMatchObject({ proto: "ama", modern: "eme", latest: "imi" });
    expect(fields(v2.values.get("Words/b.md")!)).toMatchObject({ proto: "bata", modern: "bete", latest: "biti" });
    expect(fields(v2.values.get("Other/x.md")!)).toEqual({ raw: "tete" });
    expect(plan2.output).toEqual(["imi biti", "ama", "bata"]);
  });

  it("calls other .lash scripts as functions (piped, with args, direct calls, and standalone)", async () => {
    const lateRules = "Shift2:\ne => i\n";
    const applyTwo = async (src: string, words: string[]) => ({
      words: src === lateRules ? words.map(w => w.replaceAll("e", "i")) : words.map(w => w.replaceAll("a", "e")),
    });
    const sca = vi.fn(applyTwo);

    const v = vault({
      ...lexicon,
      "late.lsc": lateRules,
      "Scripts/step1.lash": "$1 > modern.lsc",
      "Scripts/modernize.lash": "$1 > Scripts/step1.lash > late.lsc",
      "Scripts/evolve-note.lash": "$1 + {\n  $1:modern << ($1:proto > Scripts/modernize.lash)\n  $1:tag << $2\n}",
      "Scripts/make-word.lash": "{\n  :gloss << $1\n  :modern << ($2 > Scripts/modernize.lash)\n}",
      "Scripts/copy-folder.lash": "$1/*.md >> $2/*.md",
      "Scripts/evolve-words.lash": "Words/*.md:proto ><< Scripts/modernize.lash",
      "Scripts/save-entry.lash": "{ :word << $1 } >> Saved/$1.md",
    });

    // 1. Piped pure .lash helper batches Lexurgy across all rows (even through nested .lash calls!)
    const p1 = await previewLash(
      v.app,
      `Proto/*.md > Scripts/evolve-note.lash("noun") >> Out/*.md`,
      [],
      sca
    );
    expect(sca).toHaveBeenCalledTimes(2);
    expect(sca.mock.calls[0]).toEqual([rules, ["ama", "bata"]]);
    expect(sca.mock.calls[1]).toEqual([lateRules, ["eme", "bete"]]);
    await p1.commit();
    expect(fields(v.values.get("Out/a.md")!)).toMatchObject({ proto: "ama", modern: "imi", tag: "noun" });
    expect(fields(v.values.get("Out/b.md")!)).toMatchObject({ proto: "bata", modern: "biti", tag: "noun" });

    // 2. Direct function calls, left-facing pipe, ><< with .lash, standalone script calls, and sink pipes
    const v2 = vault({
      ...lexicon,
      "late.lsc": lateRules,
      "Scripts/step1.lash": "$1 > modern.lsc",
      "Scripts/modernize.lash": "$1 > Scripts/step1.lash > late.lsc",
      "Scripts/make-word.lash": "{\n  :gloss << $1\n  :modern << ($2 > Scripts/modernize.lash)\n}",
      "Scripts/copy-folder.lash": "$1/*.md >> $2/*.md",
      "Scripts/evolve-words.lash": "Words/*.md:proto ><< Scripts/modernize.lash",
      "Scripts/save-entry.lash": "{ :word << $1 } >> Saved/$1.md",
    });
    const script = `
Scripts/copy-folder.lash("Proto", "Words")
Scripts/evolve-words.lash
Scripts/make-word.lash("sky", "ata") >> Extra/sky.md
(Scripts/modernize.lash < "baba") > print
"mama" > Scripts/save-entry.lash
`;
    const p2 = await previewLash(v2.app, script, [], applyTwo);
    await p2.commit();
    expect(fields(v2.values.get("Words/a.md")!)).toMatchObject({ proto: "imi", gloss: "love" });
    expect(fields(v2.values.get("Words/b.md")!)).toMatchObject({ proto: "biti", gloss: "water" });
    expect(fields(v2.values.get("Extra/sky.md")!)).toEqual({ gloss: "sky", modern: "iti" });
    expect(fields(v2.values.get("Saved/mama.md")!)).toEqual({ word: "mama" });
    expect(p2.output).toEqual(["bibi"]);

    // 3. Preflight detects edits to called .lash scripts before commit
    const v3 = vault({
      ...lexicon,
      "helper.lash": "$1 > modern.lsc",
    });
    const p3 = await previewLash(v3.app, `Proto/a.md:proto > helper.lash >> Out.md`, [], apply);
    v3.values.set("helper.lash", "$1");
    await expect(p3.commit()).rejects.toThrow(/helper\.lash changed since preview/);

    // 4. Backtick-quoted .lash paths, ><< with extra args, print pass-through without duplicates, and impure batched calls
    const v4 = vault({
      ...lexicon,
      "Scripts/My Helper.lash": "$1 > modern.lsc > print",
      "Scripts/Tag Note.lash": "$1 + { $1:tag << $2 }",
      "Scripts/Temp Stage.lash": "{ :w << $1 } >> Temp/scratch.md\nTemp/scratch.md:w > modern.lsc",
      "Scripts/Save Entry.lash": "{ :word << $1 } >> Saved/$1.md",
    });
    const p4 = await previewLash(
      v4.app,
      `
"ama" > \`Scripts/My Helper.lash\`
Proto/a.md:proto > \`Scripts/My Helper.lash\` >> Single.md
Proto/*.md ><< \`Scripts/Tag Note.lash\`("v2")
Proto/*.md:proto > \`Scripts/Temp Stage.lash\` >> Evolved/*.md
Proto/*.md:gloss > \`Scripts/Save Entry.lash\`
`,
      [],
      apply
    );
    await p4.commit();
    expect(p4.output).toEqual(["eme", "eme"]);
    expect(v4.values.get("Single.md")).toBe("eme");
    expect(fields(v4.values.get("Proto/a.md")!)).toMatchObject({ proto: "ama", tag: "v2" });
    expect(fields(v4.values.get("Proto/b.md")!)).toMatchObject({ proto: "bata", tag: "v2" });
    expect(v4.values.get("Evolved/a.md")).toBe("eme");
    expect(v4.values.get("Evolved/b.md")).toBe("bete");
    expect(fields(v4.values.get("Saved/love.md")!)).toEqual({ word: "love" });
    expect(fields(v4.values.get("Saved/water.md")!)).toEqual({ word: "water" });
  });

  it("rejects circular .lash calls, missing return values, and multi-value function returns", async () => {
    const v = vault({
      ...lexicon,
      "a.lash": "$1 > b.lash",
      "b.lash": "$1 > a.lash",
      "writer.lash": "Proto/*.md >> Words/*.md",
      "multi.lash": "Proto/*.md:proto",
      "broken.lash": "$1 > missing.lsc",
    });

    // Self-recursion detected via scriptPath
    await expect(
      previewLash(v.app, `"ama" > self.lash`, [], apply, "self.lash")
    ).rejects.toThrow(/Circular Lash script call: self\.lash -> self\.lash/);

    // Mutual recursion
    await expect(
      previewLash(v.app, `"ama" > a.lash`, [], apply)
    ).rejects.toThrow(/Circular Lash script call: a\.lash -> b\.lash -> a\.lash/);

    // Calling a side-effect-only script in value position fails cleanly
    await expect(
      previewLash(v.app, `writer.lash() >> Out.md`, [], apply)
    ).rejects.toThrow(/writer\.lash.*does not return a value/);

    // Returning multiple values per call fails cleanly
    await expect(
      previewLash(v.app, `"ama" > multi.lash >> Out.md`, [], apply)
    ).rejects.toThrow(/multi\.lash.*single return value/);

    // Errors inside a callee include callee path and line number
    await expect(
      previewLash(v.app, `"ama" > broken.lash >> Out.md`, [], apply)
    ).rejects.toThrow(/Line 1: broken\.lash: Line 1:.*missing\.lsc/);
  });

  it("rejects invalid ><< targets", async () => {
    const { app } = vault(lexicon);
    await expect(previewLash(app, '"ama" ><< modern.lsc', [], apply)).rejects.toThrow(/Expected a file or property/);
    await expect(previewLash(app, '$1 ><< modern.lsc', ["ama"], apply)).rejects.toThrow(/Cannot write to script argument/);
    await expect(previewLash(app, ':proto ><< modern.lsc', [], apply)).rejects.toThrow(/Expected a file before ':'/);
    await expect(previewLash(app, 'Proto/a.md ><< modern.lsc', [], apply)).rejects.toThrow(/Expected text/);
  });

  it("safely undoes created files, overwritten files, and empty created folders, and refuses stale undo", async () => {
    const { app, values } = vault({
      ...lexicon,
      "Words/a.md": "original a\n",
    });
    const plan = await previewLash(app, program, [], apply);
    expect(plan.canUndo).toBe(false);
    await expect(plan.undo()).rejects.toThrow(/Nothing to undo/);

    await plan.commit();
    expect(plan.canUndo).toBe(true);
    expect(values.has("Words/b.md")).toBe(true);
    expect(fields(values.get("Words/a.md")!).modern).toBe("eme");

    // Undo restores overwritten file and removes newly created file
    const undone = await plan.undo();
    expect(undone).toHaveLength(2);
    expect(plan.canUndo).toBe(false);
    expect(values.get("Words/a.md")).toBe("original a\n");
    expect(values.has("Words/b.md")).toBe(false);
    await expect(plan.undo()).rejects.toThrow(/already undone/);

    // Newly created folder is cleaned up when empty on undo
    const v2 = vault(lexicon);
    const plan2 = await previewLash(v2.app, program, [], apply);
    await plan2.commit();
    expect(v2.app.vault.getAbstractFileByPath("Words")).not.toBeNull();
    await plan2.undo();
    expect(v2.values.has("Words/a.md")).toBe(false);
    expect(v2.values.has("Words/b.md")).toBe(false);
    expect(v2.app.vault.getAbstractFileByPath("Words")).toBeNull();

    // Refuses to undo if any written file was modified after apply
    const v3 = vault({ ...lexicon, "Words/a.md": "original a\n" });
    const plan3 = await previewLash(v3.app, program, [], apply);
    await plan3.commit();
    v3.values.set("Words/b.md", "user edited after apply");
    await expect(plan3.undo()).rejects.toThrow(/changed since applying/);
    expect(v3.values.get("Words/b.md")).toBe("user edited after apply");
    expect(fields(v3.values.get("Words/a.md")!).modern).toBe("eme");
    expect(plan3.canUndo).toBe(true);
  });

  it("supports multiple save destinations without re-running stages and combines with print and ><<", async () => {
    let applyCalls = 0;
    const countingApply = async (src: string, words: string[]) => {
      applyCalls++;
      return apply(src, words);
    };
    const { app, values } = vault(lexicon);
    const script = `Proto/*.md > {
  :proto > modern.lsc >> :modern, :mirror
} > print >> Words/*.md, Backup/*.md`;

    const plan = await previewLash(app, script, [], countingApply);
    expect(applyCalls).toBe(1);
    expect(plan.output).toHaveLength(2);
    expect(plan.writes.map((w) => w.path)).toEqual([
      "Words/a.md",
      "Words/b.md",
      "Backup/a.md",
      "Backup/b.md",
    ]);
    await plan.commit();
    expect(fields(values.get("Words/a.md")!)).toMatchObject({ modern: "eme", mirror: "eme" });
    expect(fields(values.get("Backup/b.md")!)).toMatchObject({ modern: "bete", mirror: "bete" });

    // ><< with extra destination writes both in-place and to the extra folder
    const v2 = vault(lexicon);
    const plan2 = await previewLash(
      v2.app,
      `Proto/*.md ><< {\n  :proto ><< modern.lsc >> :copy\n} >> Backup/*.md`,
      [],
      apply
    );
    await plan2.commit();
    expect(fields(v2.values.get("Proto/a.md")!)).toMatchObject({ proto: "eme", copy: "eme" });
    expect(fields(v2.values.get("Backup/a.md")!)).toMatchObject({ proto: "eme", copy: "eme" });

    // Left-directed multi-destination also works
    const v3 = vault(lexicon);
    const plan3 = await previewLash(
      v3.app,
      `Words/*.md, Archive/*.md << Proto/*.md`,
      [],
      apply
    );
    expect(plan3.writes.map((w) => w.path)).toEqual([
      "Words/a.md",
      "Words/b.md",
      "Archive/a.md",
      "Archive/b.md",
    ]);

    // Duplicate target across destinations in the same pipeline still rejects
    await expect(
      previewLash(app, `Proto/*.md >> Words/*.md, Words/*.md`, [], apply)
    ).rejects.toThrow(/Multiple writes to Words\/a\.md/);
  });

  it("supports multiple comma-separated load inputs with shared transforms, ><<, and multi-save", async () => {
    const { app, values } = vault({
      "ProtoA/alpha.md": "---\nproto: ama\n---\n",
      "ProtoB/beta.md": "---\nproto: taka\n---\n",
      "modern.lsc": rules,
    });

    // Multi-load -> Edit -> Print + Multi-save
    const plan = await previewLash(
      app,
      `ProtoA/*.md, ProtoB/*.md > {\n  :proto > modern.lsc >> :modern\n} > print >> Out1/*.md, Out2/*.md`,
      [],
      apply
    );
    expect(plan.output).toHaveLength(2);
    expect(plan.writes.map((w) => w.path)).toEqual([
      "Out1/alpha.md",
      "Out2/alpha.md",
      "Out1/beta.md",
      "Out2/beta.md",
    ]);
    await plan.commit();
    expect(fields(values.get("Out1/alpha.md")!).modern).toBe("eme");
    expect(fields(values.get("Out2/beta.md")!).modern).toBe("teke");

    // Multi-load in-place ><< updates each source in its own folder
    const planInPlace = await previewLash(
      app,
      `ProtoA/*.md, ProtoB/*.md ><< {\n  :proto > modern.lsc >> :modern\n}`,
      [],
      apply
    );
    await planInPlace.commit();
    expect(fields(values.get("ProtoA/alpha.md")!).modern).toBe("eme");
    expect(fields(values.get("ProtoB/beta.md")!).modern).toBe("teke");

    // Multi-load text literals piped into .lsc and print
    const textPlan = await previewLash(app, `"ama", "taka" > modern.lsc > print`, [], apply);
    expect(textPlan.output).toEqual(["eme", "teke"]);
  });

  it("treats print as script output when a called .lash script both mutates state and prints", async () => {
    const v = vault({
      ...lexicon,
      "Scripts/evolve-and-log.lash": "$1 > modern.lsc > print >> Logs/last.md",
      "Scripts/print-then-tag.lash": `$1 > modern.lsc > print\nProto/b.md ><< { :tag << "visited" }`,
      "Scripts/zero-arg-getter.lash": "Proto/a.md:proto > modern.lsc > print",
      "Scripts/zero-arg-action.lash": `Proto/*.md ><< { :done << "yes" }`,
    });

    // 1. Callee both writes a file AND prints -> caller receives the printed value as output!
    const p1 = await previewLash(
      v.app,
      `Proto/a.md:proto > Scripts/evolve-and-log.lash >> Out/a.md`,
      [],
      apply
    );
    await p1.commit();
    expect(v.values.get("Logs/last.md")).toBe("eme");
    expect(v.values.get("Out/a.md")).toBe("eme");

    // 2. Multi-block callee prints in block 1 and mutates vault state in block 2 -> still returns printed output!
    const p2 = await previewLash(
      v.app,
      `Proto/a.md:proto > Scripts/print-then-tag.lash >> Out/tagged.md`,
      [],
      apply
    );
    await p2.commit();
    expect(v.values.get("Out/tagged.md")).toBe("eme");
    expect(fields(v.values.get("Proto/b.md")!).tag).toBe("visited");

    // 3. Zero-argument script with print returns its output; zero-argument side-effect script runs standalone
    const p3 = await previewLash(
      v.app,
      `Scripts/zero-arg-action.lash\nScripts/zero-arg-getter.lash >> Out/zero.md`,
      [],
      apply
    );
    await p3.commit();
    expect(fields(v.values.get("Proto/a.md")!).done).toBe("yes");
    expect(v.values.get("Out/zero.md")).toBe("eme");
  });

  it("merges quoted/spaced frontmatter property keys without duplicating them", async () => {
    const v = vault({
      "A.md": '---\n"2C form": old\nkeep: yes\n---\nBody A\n',
      "B.md": '---\n"2C form": new\n"extra key": added\n---\n',
    });

    const plan = await previewLash(v.app, "A.md + B.md >> Merged.md", [], apply);
    await plan.commit();
    const merged = v.values.get("Merged.md")!;
    expect(fields(merged)).toEqual({
      "2C form": "new",
      keep: "yes",
      "extra key": "added",
    });
    expect(merged).toContain("Body A");
  });

  it("supports separate input and output folders in lexer(...) paired by filename", async () => {
    const v = vault({
      "Proto/love.md": "---\ngloss: love\n---\n",
      "Proto/water.md": "---\ngloss: water\n---\n",
      "Proto/only-proto.md": "---\ngloss: lonely\n---\n",
      "Modern/love.md": "---\nword: eme\n---\n",
      "Modern/water.md": "---\nword: ekwe\n---\n",
      "Modern/only-modern.md": "---\nword: extra\n---\n",
      "Empty/other.md": "---\nword: nope\n---\n",
    });

    const plan = await previewLash(
      v.app,
      `"love water lonely" > lexer(Proto:gloss, Modern:word) > print`,
      [],
      apply
    );
    expect(plan.output).toEqual(["eme ekwe lonely"]);

    await expect(
      previewLash(v.app, `"love" > lexer(Proto:gloss, Empty:word) > print`, [], apply)
    ).rejects.toThrow(/No matching dictionary entries/);
  });
});

describe("Lash .lsc rule selection", () => {
  const changes = "# keep header\nFirst:\na => e\n# keep me\nSecond:\ne => i\n";
  const transform = async (source: string, words: string[]) => ({
    words: words.map((word) =>
      source.includes("Second:")
        ? word.replaceAll("a", "e").replaceAll("e", "i")
        : word.replaceAll("a", "e")
    ),
  });

  it("skips named rules in memory without changing the .lsc file", async () => {
    const v = vault({ "modern.lsc": changes });
    const apply = vi.fn(transform);
    const plan = await previewLash(v.app, `"a" > modern.lsc("Second") > print`, [], apply);
    expect(plan.output).toEqual(["e"]);
    expect(apply).toHaveBeenCalledTimes(1);
    const [filtered] = apply.mock.calls[0];
    expect(filtered).toContain("# keep header");
    expect(filtered).toContain("First:\na => e");
    expect(filtered).toContain("# keep me");
    expect(filtered).not.toContain("Second:");
    expect(filtered).not.toContain("e => i");
    expect(v.values.get("modern.lsc")).toBe(changes);
  });

  it("skips several named rules and keeps the others", async () => {
    const v = vault({ "modern.lsc": changes });
    const apply = vi.fn(transform);
    const plan = await previewLash(v.app, `"a" > modern.lsc("First", "Second") > print`, [], apply);
    expect(plan.output).toEqual(["a"]);
    expect(apply).not.toHaveBeenCalled();
    expect(v.values.get("modern.lsc")).toBe(changes);
  });

  it("rejects an unknown rule before calling Lexurgy", async () => {
    const v = vault({ "modern.lsc": changes });
    const apply = vi.fn(transform);
    await expect(
      previewLash(v.app, `"a" > modern.lsc("Nope") > print`, [], apply)
    ).rejects.toThrow(/modern\.lsc.*Nope/);
    expect(apply).not.toHaveBeenCalled();
    expect(v.api.create).not.toHaveBeenCalled();
  });

  it("batches rows with the same ignored rules and reports missing files", async () => {
    const v = vault({
      "modern.lsc": changes,
      "Proto/a.md": "---\nproto: a\n---\n",
      "Proto/b.md": "---\nproto: b\n---\n",
    });
    const apply = vi.fn(transform);
    const plan = await previewLash(v.app, `Proto/*.md:proto > modern.lsc("Second")`, [], apply);
    expect(plan.output).toEqual(["e", "b"]);
    expect(apply).toHaveBeenCalledTimes(1);
    expect(apply.mock.calls[0][1]).toEqual(["a", "b"]);
    await expect(
      previewLash(v.app, `"a" > missing.lsc("First")`, [], apply)
    ).rejects.toThrow(/missing\.lsc/);
  });
});
