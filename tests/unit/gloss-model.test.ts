import { describe, expect, it } from "vitest";
import {
  GLOSS_CSS,
  appendGlossRow,
  deleteGlossRow,
  extractGlossLineFont,
  glossRows,
  parseGloss,
  renderGloss,
  reorderGlossRows,
  serializeGlossRow,
  tokenizeGloss,
  updateGlossRowValue,
  wrapGlossLineFont,
} from "../../hosting/runner/gloss/index.mjs";

const resolveKnown = (known: string[]) => {
  const set = new Set(known.map((name) => name.toLowerCase()));
  return (name: string) => set.has(name.toLowerCase());
};

describe("shared gloss core", () => {
  it("parses and renders regular gloss blocks with aligned columns, groups, escapes, and empty cells", () => {
    const source = [
      "# comment ignored",
      "\\num 1a",
      "\\lbl Sindarin",
      "\\ex Elen síla lúmenn' omentielvo.",
      "\\gla elen [] [take away] ^[lit^]",
      "  extra",
      "\\glb star [] remove-INF literal",
      "  more",
      "\\glc N [] V ADJ",
      "\\ft A star shines.",
      "\\src Tolkien 1954",
    ].join("\n");

    const parsed = parseGloss(source, "gloss");
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;

    expect(parsed.data.number.value).toBe("1a");
    expect(parsed.data.label).toBe("Sindarin");
    expect(parsed.data.preamble).toBe("Elen síla lúmenn' omentielvo.");
    expect(parsed.data.elements).toEqual([
      { levels: ["elen", "star", "N"] },
      { levels: ["", "", ""] },
      { levels: ["take away", "remove-INF", "V"] },
      { levels: ["[lit]", "literal", "ADJ"] },
      { levels: ["extra", "more", ""] },
    ]);
    expect(parsed.data.translation).toBe("A star shines.");
    expect(parsed.data.source).toBe("Tolkien 1954");

    const rendered = renderGloss(source, "gloss");
    expect(rendered.errors).toEqual([]);
    expect(rendered.html).toContain('class="ling-gloss"');
    expect(rendered.html).toContain('class="ling-gloss-number">1a</div>');
    expect(rendered.html).toContain('class="ling-gloss-label">Sindarin</div>');
    expect(rendered.html).toContain('class="ling-gloss-level-a">take away</div>');
    expect(rendered.html).toContain('class="ling-gloss-level-a">[lit]</div>');
    expect(rendered.html).toContain('class="ling-gloss-level-a"></div>');
    expect(rendered.html).toContain('class="ling-gloss-translation">A star shines.</div>');
    expect(rendered.html).toContain('class="ling-gloss-source">Tolkien 1954</div>');
  });

  it("parses and renders ngloss blocks with 4+ tiers, empty cells, and glaspaces", () => {
    const source = [
      "\\set glaspaces",
      "\\set glastyle cjk",
      "\\gl a_b[][2SG][EXTRA] c[one][two]",
      "\\ft Translation",
    ].join("\n");

    const rendered = renderGloss(source, "ngloss");
    expect(rendered.errors).toEqual([]);
    expect(rendered.html).toContain('class="ling-gloss-level-a ling-style-cjk">a b</div>');
    expect(rendered.html).toContain('class="ling-gloss-level-b"></div>');
    expect(rendered.html).toContain('class="ling-gloss-level-c">2SG</div>');
    expect(rendered.html).toContain('class="ling-gloss-level-x">EXTRA</div>');
  });

  it("treats font as a line-level property so each word in a fonted line aligns individually", () => {
    const source = [
      "\\gla {rl: hello world [take away] []}",
      "\\glb hi world remove-INF []",
      "\\ft {rl: hello world}",
    ].join("\n");

    const resolveFont = resolveKnown(["rl"]);
    const parsed = parseGloss(source, "gloss", { resolveFont });
    expect(parsed.success).toBe(true);
    if (!parsed.success) return;
    expect(parsed.data.fonts.levelA).toBe("rl");
    expect(parsed.data.fonts.levelB).toBeNull();
    expect(parsed.data.fonts.translation).toBe("rl");
    expect(parsed.data.elements).toEqual([
      { levels: ["hello", "hi"] },
      { levels: ["world", "world"] },
      { levels: ["take away", "remove-INF"] },
      { levels: ["", ""] },
    ]);

    const rendered = renderGloss(source, "gloss", {
      resolveFont,
      renderFont: (font, text) => `<span class="langscape-font" data-font="${font}">${text}</span>`,
    });
    expect(rendered.errors).toEqual([]);
    expect(rendered.html).toContain(
      '<div class="ling-gloss-level-a"><span class="langscape-font" data-font="rl">hello</span></div><div class="ling-gloss-level-b">hi</div>'
    );
    expect(rendered.html).toContain(
      '<div class="ling-gloss-level-a"><span class="langscape-font" data-font="rl">world</span></div><div class="ling-gloss-level-b">world</div>'
    );
    expect(rendered.html).toContain(
      '<div class="ling-gloss-level-a"><span class="langscape-font" data-font="rl">take away</span></div><div class="ling-gloss-level-b">remove-INF</div>'
    );
    expect(rendered.html).toContain('<div class="ling-gloss-level-a"></div>');
    expect(rendered.html).toContain(
      '<div class="ling-gloss-translation"><span class="langscape-font" data-font="rl">hello world</span></div>'
    );
  });

  it("ignores inline or mixed font syntax in raw gloss lines", () => {
    const resolveFont = resolveKnown(["rl", "gothic"]);
    const renderFont = (font: string, text: string) =>
      `<span class="langscape-font" data-font="${font}">${text}</span>`;

    const partial = renderGloss("\\gla hello {rl: world}\n\\glb hi world", "gloss", {
      resolveFont,
      renderFont,
    });
    expect(partial.errors).toEqual([]);
    expect(partial.html).not.toContain("langscape-font");

    const mixed = renderGloss("\\gla {rl: hello} {gothic: world}\n\\glb hi world", "gloss", {
      resolveFont,
      renderFont,
    });
    expect(mixed.errors).toEqual([]);
    expect(mixed.html).not.toContain("langscape-font");

    const repeated = renderGloss("\\gla {rl: hello} {rl: world}\n\\glb hi world", "gloss", {
      resolveFont,
      renderFont,
    });
    expect(repeated.errors).toEqual([]);
    expect(repeated.html).not.toContain("langscape-font");
  });

  it("round-trips extractGlossLineFont and wrapGlossLineFont including empty and trailing-space values", () => {
    const resolve = resolveKnown(["rl"]);
    expect(wrapGlossLineFont("rl", "hello world")).toBe("{rl: hello world}");
    expect(extractGlossLineFont("{rl: hello world}", resolve)).toEqual({
      font: "rl",
      content: "hello world",
    });
    expect(wrapGlossLineFont("rl", "")).toBe("{rl: }");
    expect(extractGlossLineFont("{rl: }", resolve)).toEqual({
      font: "rl",
      content: "",
    });
    expect(wrapGlossLineFont("rl", "hello ")).toBe("{rl: hello }");
    expect(extractGlossLineFont("{rl: hello }", resolve)).toEqual({
      font: "rl",
      content: "hello ",
    });
    expect(extractGlossLineFont("{rl: hello} {rl: world}", resolve)).toBeNull();
    expect(extractGlossLineFont("hello {rl: world}", resolve)).toBeNull();
    expect(extractGlossLineFont("{unknown: hello}", resolve)).toBeNull();
  });

  it("escapes HTML and sanitizes custom CSS classes", () => {
    const source = [
      '\\set style "bad<class>" ok_1',
      "\\gla <script>alert(1)</script>",
      "\\glb <b>bold</b>",
    ].join("\n");
    const rendered = renderGloss(source, "gloss");
    expect(rendered.errors).toEqual([]);
    expect(rendered.html).not.toContain("<script>");
    expect(rendered.html).not.toContain("<b>");
    expect(rendered.html).toContain("&lt;script&gt;alert(1)&lt;/script&gt;");
    expect(rendered.html).toContain("ling-style-ok_1");
  });

  it("reports syntax errors cleanly and tolerates freshly spawned empty lines", () => {
    const emptySpawn = renderGloss("\\gla \n\\glb ", "gloss");
    expect(emptySpawn.errors).toEqual([]);
    expect(emptySpawn.html).toContain("ling-gloss-empty");

    const halfFilled = renderGloss("\\gla elen\n\\glb ", "gloss");
    expect(halfFilled.errors).toEqual([]);
    expect(halfFilled.html).toContain(">elen<");

    const badBracket = tokenizeGloss("\\gla [unclosed");
    expect(badBracket.success).toBe(false);

    const wrongMode = renderGloss("\\gla a b", "ngloss");
    expect(wrongMode.errors.length).toBeGreaterThan(0);
    expect(wrongMode.html).toContain("ling-gloss-error");

    const unknownCmd = renderGloss("\\wat foo", "gloss");
    expect(unknownCmd.errors.length).toBeGreaterThan(0);
  });

  it("extracts offset-preserving rows including continuations, comments, and blanks", () => {
    const source = "# heading\n\\gla a b\n  c d\n\n\\glb 1 2\n\\set* style\nraw line";
    const rows = glossRows(source);
    expect(rows.map((r) => [r.kind, r.command, r.star, r.value])).toEqual([
      ["comment", "", false, "# heading"],
      ["command", "gla", false, "a b\n  c d"],
      ["blank", "", false, ""],
      ["command", "glb", false, "1 2"],
      ["command", "set", true, "style"],
      ["raw", "", false, "raw line"],
    ]);
    for (const row of rows) {
      expect(source.slice(row.from, row.to)).toBe(row.raw);
    }

    const updated = updateGlossRowValue(source, 1, "x y\nz w");
    expect(updated).not.toBeNull();
    expect(updated!.text).toBe("# heading\n\\gla x y\n  z w\n\n\\glb 1 2\n\\set* style\nraw line");
    expect(serializeGlossRow(rows[4])).toBe("\\set* style");
  });

  it("reorders rows losslessly and updates tier tags when dragging gla/glb/glc across each other", () => {
    const source = "\\ex Full\n\\gla elen síla\n\\glb star shines\n\\glc /e.len siː.la/\n\\ft A star shines.";
    // Drag glc (index 3) between gla (1) and glb (2) -> index 2
    const movedTier = reorderGlossRows(source, 3, 2, "gloss");
    expect(movedTier).toBe(
      "\\ex Full\n\\gla elen síla\n\\glb /e.len siː.la/\n\\glc star shines\n\\ft A star shines."
    );

    // Drag ft (index 4) above ex (index 0) -> tier order unchanged, tags preserved
    const movedMeta = reorderGlossRows(source, 4, 0, "gloss");
    expect(movedMeta).toBe(
      "\\ft A star shines.\n\\ex Full\n\\gla elen síla\n\\glb star shines\n\\glc /e.len siː.la/"
    );

    // Preserve comments & continuations on reorder
    const withCont = "# keep me\n\\gla a\n  b\n\\glb 1\n  2";
    expect(reorderGlossRows(withCont, 2, 1, "gloss")).toBe("# keep me\n\\gla 1\n  2\n\\glb a\n  b");
  });

  it("appends and deletes rows cleanly and exports GLOSS_CSS", () => {
    const added = appendGlossRow("\\gla elen\n\\glb star", "ft", "A star.");
    expect(added).toEqual({ text: "\\gla elen\n\\glb star\n\\ft A star.", rowIndex: 2 });
    expect(deleteGlossRow(added.text, 1)).toBe("\\gla elen\n\\ft A star.");
    expect(GLOSS_CSS).toContain(".ling-gloss");
    expect(GLOSS_CSS).toContain(".ling-gloss-elements");
  });
});
