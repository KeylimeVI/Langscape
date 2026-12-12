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
    expect(plan.output).toEqual(["ama", "bata", "love", "water", "love", "water", "love", "water"]);
    await expect(previewLash(app, "Proto/*.md > print\n*:proto", [], apply)).rejects.toThrow(/Unbound/);
  });

  it("expands independent names and reuses bound names in other paths", async () => {
    const { app } = vault({ ...lexicon, "B/1.md": "one", "B/2.md": "two", "More/a.md": "A", "More/b.md": "B" });
    const plan = await previewLash(app, `Proto/$word.md + B/$num.md >> Out/$word/$num.md\nMore/$word.md > print`, [], apply);
    expect(plan.writes.map(w => w.path)).toEqual(["Out/a/1.md", "Out/a/2.md", "Out/b/1.md", "Out/b/2.md"]);
    expect(plan.output).toEqual(["A", "A", "B", "B"]);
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

  it("rejects duplicate dictionary keys", async () => {
    const { app } = vault({ ...lexicon, "Proto/c.md": lexicon["Proto/a.md"] });
    await expect(previewLash(app, `"love" > lexer(Proto:gloss, Proto:proto)`, [], apply)).rejects.toThrow(/duplicate lexer/);
  });

  it.each([
    ["Proto/a.md > { :foo << }", /Line 1/],
    ["Proto/a.md\n{ :bad << \"unterminated", /Line 2/],
    ["Proto/a.md > modern.lsc", /Expected text/],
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
});
