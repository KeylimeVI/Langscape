// @vitest-environment jsdom
import { CompletionContext, startCompletion } from "@codemirror/autocomplete";
import { EditorState } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { describe, expect, it, vi } from "vitest";
import { createLashCompletionSource, type LashCompletionData } from "../../src/lash/autocomplete";
import { LashEditor } from "../../src/lash/editor";
import { createLashHighlightExtension, tokenizeLashLine } from "../../src/lash/language";

const sampleVault: LashCompletionData = {
  mdFiles: ["Protowords/love.md", "Protowords/water.md", "My Notes/entry one.md", "Words/love.md"],
  lscFiles: ["modern.lsc", "Changes/late shift.lsc"],
  lashFiles: ["Scripts/modernize.lash", "Scripts/build all.lash"],
  folders: ["Changes", "My Notes", "Protowords", "Scripts", "Words"],
  propertiesByFile: new Map([
    ["Protowords/love.md", ["gloss", "proto"]],
    ["Protowords/water.md", ["gloss", "proto"]],
    ["My Notes/entry one.md", ["my prop"]],
    ["Words/love.md", ["modern", "old"]],
  ]),
  allProperties: ["gloss", "modern", "my prop", "old", "proto"],
  args: ["love water"],
};

async function complete(doc: string, explicit = false) {
  const pos = doc.indexOf("|");
  const text = doc.slice(0, pos) + doc.slice(pos + 1);
  const state = EditorState.create({ doc: text });
  const source = createLashCompletionSource(() => sampleVault);
  return await source(new CompletionContext(state, pos, explicit));
}

describe("Lash syntax highlighting", () => {
  it("tokenizes operators including ><<, paths with embedded variables, properties, keywords, strings, and comments", () => {
    const line = `Protowords/$file.md ><< { :proto ><< modern.lsc > font("tengwar") > print } # note`;
    const tokens = tokenizeLashLine(line).map((tok) => [tok.tag, line.slice(tok.from, tok.to)]);
    expect(tokens).toEqual([
      ["path", "Protowords/"],
      ["variable", "$file"],
      ["path", ".md"],
      ["operator", "><<"],
      ["punctuation", "{"],
      ["punctuation", ":"],
      ["property", "proto"],
      ["operator", "><<"],
      ["stage", "modern.lsc"],
      ["operator", ">"],
      ["keyword", "font"],
      ["punctuation", "("],
      ["string", '"tengwar"'],
      ["punctuation", ")"],
      ["operator", ">"],
      ["keyword", "print"],
      ["punctuation", "}"],
      ["comment", "# note"],
    ]);
  });

  it("tokenizes strings with escapes, backtick paths, .lash functions, positional path args, and lexer calls", () => {
    const line = `"hi \\"there\\"" > lexer(\`My Notes\`:gloss, \`My Notes\`:\`my prop\`) > Scripts/modernize.lash >> \`Out/$1/*.md\``;
    const tokens = tokenizeLashLine(line).map((tok) => [tok.tag, line.slice(tok.from, tok.to)]);
    expect(tokens).toContainEqual(["string", `"hi \\"there\\""`]);
    expect(tokens).toContainEqual(["keyword", "lexer"]);
    expect(tokens).toContainEqual(["property", "gloss"]);
    expect(tokens).toContainEqual(["property", "`my prop`"]);
    expect(tokens).toContainEqual(["stage", "Scripts/modernize.lash"]);
    expect(tokens).toContainEqual(["variable", "$1"]);
    expect(tokens).toContainEqual(["variable", "*"]);
  });

  it("applies highlight decoration classes in a CodeMirror EditorView", () => {
    const host = document.createElement("div");
    const view = new EditorView({
      parent: host,
      state: EditorState.create({
        doc: `Words/*.md:proto ><< modern.lsc # evolve`,
        extensions: [createLashHighlightExtension()],
      }),
    });
    expect(host.querySelector(".langscape-syntax-operator")?.textContent).toBe("><<");
    expect(host.querySelector(".langscape-syntax-ruleName")?.textContent).toBe("modern.lsc");
    expect(host.querySelector(".langscape-syntax-featureName")?.textContent).toBe("proto");
    expect(host.querySelector(".langscape-syntax-capture")?.textContent).toBe("*");
    expect(host.querySelector(".langscape-syntax-comment")?.textContent).toBe("# evolve");
    view.destroy();
  });
});

describe("Lash IDE autocomplete", () => {
  it("suggests properties from bound notes right after ':'", async () => {
    const res = await complete(`Protowords/$file.md + {\n  $file:|`);
    expect(res).not.toBeNull();
    const labels = res!.options.map((o) => o.label);
    expect(labels.slice(0, 2)).toEqual(["gloss", "proto"]);
    expect(res!.options[0].detail).toBe("property");
  });

  it("suggests implicit base properties inside a piped constructor", async () => {
    const res = await complete(`Protowords/*.md ><< {\n  :|`);
    expect(res).not.toBeNull();
    expect(res!.options.slice(0, 2).map((o) => o.label)).toEqual(["gloss", "proto"]);
  });

  it("suggests built-in and file stages after '>' and '><<'", async () => {
    const res = await complete(`Protowords/*.md:proto ><< |`, true);
    expect(res).not.toBeNull();
    const byLabel = new Map(res!.options.map((o) => [o.label, o]));
    expect(byLabel.has("modern.lsc")).toBe(true);
    expect(byLabel.get("Changes/late shift.lsc")?.apply).toBe("`Changes/late shift.lsc`");
    expect(byLabel.get("Scripts/modernize.lash")?.detail).toBe("Lash (.lash)");
    expect(byLabel.get("Scripts/build all.lash")?.apply).toBe("`Scripts/build all.lash`");
    expect(byLabel.has("print")).toBe(true);
    expect(byLabel.get("font")?.detail).toBe("apply a Langscape font");
    expect(byLabel.has("lexer")).toBe(true);
    expect(byLabel.has("{ ... }")).toBe(true);
  });

  it("suggests .lash scripts in general statement and expression positions", async () => {
    const res = await complete(`Scr|`);
    expect(res).not.toBeNull();
    const byLabel = new Map(res!.options.map((o) => [o.label, o]));
    expect(byLabel.get("Scripts/modernize.lash")?.detail).toBe("Lash (.lash)");
    expect(byLabel.get("Scripts/build all.lash")?.apply).toBe("`Scripts/build all.lash`");
  });

  it("suggests bound output patterns after '>>'", async () => {
    const res = await complete(`Protowords/$file.md >> |`, true);
    expect(res).not.toBeNull();
    const labels = res!.options.map((o) => o.label);
    expect(labels).toContain("Words/$file.md");
  });

  it("suggests declared $variables and script arguments when typing '$'", async () => {
    const res = await complete(`Protowords/$word.md > print\n$|`);
    expect(res).not.toBeNull();
    const byLabel = new Map(res!.options.map((o) => [o.label, o]));
    expect(byLabel.get("$word")?.detail).toBe("binding");
    expect(byLabel.get("$1")?.detail).toContain("love water");
  });

  it("suggests dictionary folders inside lexer(...)", async () => {
    const res = await complete(`$1 > lexer(|`);
    expect(res).not.toBeNull();
    expect(res!.options.map((o) => o.label)).toContain("Protowords:");
    expect(res!.options.find((o) => o.label === "My Notes:")?.apply).toBe("`My Notes`:");
  });

  it("quotes properties and paths with spaces cleanly and skips comments and strings", async () => {
    const propRes = await complete("`My Notes/entry one.md`:|");
    expect(propRes!.options[0].label).toBe("my prop");
    expect(propRes!.options[0].apply).toBe("`my prop`");

    expect(await complete(`# Protowords/|` , true)).toBeNull();
    expect(await complete(`"Protowords/|"`, true)).toBeNull();
  });

  it("accepts completions on both Tab and Enter while still indenting on Tab when closed", async () => {
    if (typeof Range !== "undefined" && !Range.prototype.getClientRects) {
      Range.prototype.getClientRects = () =>
        ({ length: 0, item: () => null, [Symbol.iterator]: function* () {} } as unknown as DOMRectList);
      Range.prototype.getBoundingClientRect = () => new DOMRect(0, 0, 0, 0);
    }

    const createEditor = (doc: string) => {
      const host = document.createElement("div");
      document.body.appendChild(host);
      const editor = new LashEditor({
        parent: host,
        doc,
        onChange: () => {},
        getCompletionData: () => sampleVault,
      });
      editor.view.dispatch({ selection: { anchor: doc.length } });
      return { host, editor };
    };

    // Tab accepts an open completion
    const tabCase = createEditor("Protowords/love.md:pr");
    startCompletion(tabCase.editor.view);
    await vi.waitFor(() => expect(tabCase.host.querySelector(".cm-tooltip-autocomplete")).not.toBeNull());
    // Allow CodeMirror's default 75ms interactionDelay to elapse
    await new Promise((resolve) => setTimeout(resolve, 90));
    tabCase.editor.view.contentDOM.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })
    );
    expect(tabCase.editor.getDoc()).toBe("Protowords/love.md:proto");

    // Tab still indents when no completion popup is open
    tabCase.editor.view.contentDOM.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Tab", bubbles: true, cancelable: true })
    );
    expect(tabCase.editor.getDoc()).toBe("  Protowords/love.md:proto");
    tabCase.editor.destroy();
    tabCase.host.remove();

    // Enter continues to accept an open completion
    const enterCase = createEditor("Protowords/love.md:gl");
    startCompletion(enterCase.editor.view);
    await vi.waitFor(() => expect(enterCase.host.querySelector(".cm-tooltip-autocomplete")).not.toBeNull());
    await new Promise((resolve) => setTimeout(resolve, 90));
    enterCase.editor.view.contentDOM.dispatchEvent(
      new KeyboardEvent("keydown", { key: "Enter", bubbles: true, cancelable: true })
    );
    expect(enterCase.editor.getDoc()).toBe("Protowords/love.md:gloss");
    enterCase.editor.destroy();
    enterCase.host.remove();
  });
});
