import { describe, expect, it } from "vitest";
import {
  findFontSpans,
  formatFontSpan,
  parseFontSpanSegments,
} from "../../src/fonts/spans";

describe("font span syntax", () => {
  it("finds inline nickname spans", () => {
    const text = "Say {tengwar: elen síla} and {runic: ᚠᚢ}.";
    const spans = findFontSpans(text);
    expect(spans).toHaveLength(2);
    expect(spans[0]).toMatchObject({ name: "tengwar", content: "elen síla" });
    expect(text.slice(spans[0].contentStart, spans[0].contentEnd)).toBe("elen síla");
    expect(spans[1].name).toBe("runic");
    expect(text.slice(spans[1].start, spans[1].end)).toBe("{runic: ᚠᚢ}");
  });

  it("still supports the earlier triple-quote form", () => {
    const text = "Say '''tengwar elen síla'''.";
    const spans = findFontSpans(text);
    expect(spans[0]).toMatchObject({ name: "tengwar", content: "elen síla" });
  });

  it("still supports legacy {font:Name|text} spans", () => {
    const text = "Say {font:Tengwar|elen síla}.";
    const spans = findFontSpans(text);
    expect(spans[0]).toMatchObject({ name: "Tengwar", content: "elen síla" });
  });

  it("ignores malformed spans", () => {
    expect(findFontSpans("{tengwar}")).toEqual([]);
    expect(findFontSpans("{: x}")).toEqual([]);
    expect(findFontSpans("{tengwar: }")).toEqual([]);
    expect(findFontSpans("{tengwar:\n  \n}")).toEqual([]);
    expect(findFontSpans("{tengwar: x")).toEqual([]);
    expect(findFontSpans("{teng\nwar: x}")).toEqual([]);
    expect(findFontSpans("'''tengwar'''")).toEqual([]);
    expect(findFontSpans("'''tengwar elen")).toEqual([]);
    expect(findFontSpans("{font:Tengwar}")).toEqual([]);
  });

  it("supports newlines and multi-line paragraphs inside font blocks", () => {
    const multi = findFontSpans("{tengwar: line one\nline two\n\nparagraph two}");
    expect(multi).toHaveLength(1);
    expect(multi[0]).toMatchObject({
      name: "tengwar",
      content: "line one\nline two\n\nparagraph two",
    });

    const block = findFontSpans("{tengwar:\nline one\nline two\n}");
    expect(block).toHaveLength(1);
    expect(block[0]).toMatchObject({
      name: "tengwar",
      content: "line one\nline two",
    });

    // Live editing preserves leading/trailing newlines inside contentStart..contentEnd.
    const liveBlock = findFontSpans("{tengwar: \nline one\n}", { includeEmpty: true });
    expect(liveBlock).toHaveLength(1);
    expect(liveBlock[0]).toMatchObject({
      name: "tengwar",
      content: "\nline one\n",
    });
  });

  it("does not let an unclosed unknown brace opener swallow a later known span", () => {
    const text = "JSON {unknown: oops\n\nLater {tengwar: elen}";
    const spans = findFontSpans(text, { resolve: (name) => name === "tengwar" });
    expect(spans).toHaveLength(1);
    expect(spans[0]).toMatchObject({ name: "tengwar", content: "elen" });
  });

  it("supports escaping the opening marker", () => {
    expect(findFontSpans("\\{tengwar: x}")).toEqual([]);
    expect(findFontSpans("\\'''tengwar x'''")).toEqual([]);
    expect(parseFontSpanSegments("\\{tengwar: x}", () => true)).toEqual([
      { type: "text", text: "{tengwar: x}" },
    ]);
    expect(parseFontSpanSegments("\\'''tengwar x'''", () => true)).toEqual([
      { type: "text", text: "'''tengwar x'''" },
    ]);
  });

  it("leaves unknown fonts as visible text", () => {
    expect(parseFontSpanSegments("a {missing: x} b", () => false)).toEqual([
      { type: "text", text: "a {missing: x} b" },
    ]);
    expect(parseFontSpanSegments("a '''missing x''' b", () => false)).toEqual([
      { type: "text", text: "a '''missing x''' b" },
    ]);
  });

  it("splits known spans into segments", () => {
    expect(parseFontSpanSegments("a {foo: x} b", (name) => name === "foo")).toEqual([
      { type: "text", text: "a " },
      { type: "span", text: "x", name: "foo" },
      { type: "text", text: " b" },
    ]);
    expect(parseFontSpanSegments("a '''foo x''' b", (name) => name === "foo")).toEqual([
      { type: "text", text: "a " },
      { type: "span", text: "x", name: "foo" },
      { type: "text", text: " b" },
    ]);
  });

  it("matches empty brace spans when includeEmpty is enabled", () => {
    expect(findFontSpans("{tengwar: }", { includeEmpty: true })).toEqual([
      {
        start: 0,
        end: 11,
        contentStart: 10,
        contentEnd: 10,
        name: "tengwar",
        content: "",
      },
    ]);
    expect(findFontSpans("{tengwar:}", { includeEmpty: true })).toEqual([
      {
        start: 0,
        end: 10,
        contentStart: 9,
        contentEnd: 9,
        name: "tengwar",
        content: "",
      },
    ]);
    expect(findFontSpans("{tengwar:  }", { includeEmpty: true })).toEqual([
      {
        start: 0,
        end: 12,
        contentStart: 10,
        contentEnd: 11,
        name: "tengwar",
        content: " ",
      },
    ]);
  });

  it("formats the preferred brace span for insertion without default placeholder text", () => {
    expect(formatFontSpan("Noto Sans", "hello")).toBe("{Noto-Sans: hello}");
    expect(formatFontSpan("Noto Sans", "")).toBe("{Noto-Sans: }");
    expect(formatFontSpan("Noto Sans", "   ")).toBe("{Noto-Sans: }");
    expect(formatFontSpan("Bad|Name", "a'b\nc")).toBe("{BadName: a'b\nc}");
    expect(formatFontSpan("Noto Sans", "para 1\n\npara 2")).toBe("{Noto-Sans: para 1\n\npara 2}");
  });
});
