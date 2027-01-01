import { describe, expect, it } from "vitest";
import {
  applyFontDirectionAttribute,
  applyFontHeaderBoldAttribute,
  fontFaceSource,
  fontFamilyAttribute,
  fontDirection,
  fontDirectionAttributes,
  fontHeaderBoldAttributes,
  classNameForId,
  escapeCssString,
  fontFormatFromPath,
  isRtlDirection,
  isVerticalDirection,
  makeFontId,
  normalizeFontDirection,
  slugify,
  type FontRecord,
} from "../../src/fonts/css";

function record(overrides: Partial<FontRecord> = {}): FontRecord {
  return {
    id: "tengwar-abc",
    family: "Tengwar",
    displayName: "Tengwar",
    className: "langscape-font-tengwar-abc",
    source: "vault",
    path: "Fonts/tengwar.ttf",
    format: "truetype",
    ...overrides,
  };
}

describe("font CSS generation", () => {
  it("builds a FontFace source with an optional format", () => {
    expect(fontFaceSource('app://local/Fonts/tengwar.ttf', 'truetype'))
      .toBe('url("app://local/Fonts/tengwar.ttf") format("truetype")');
    expect(fontFaceSource('x.ttf')).toBe('url("x.ttf")');
  });

  it("escapes family and source strings", () => {
    expect(escapeCssString('Foo"Bar\\Baz\nQux')).toBe('Foo\\"Bar\\\\Baz Qux');
    expect(fontFamilyAttribute(record({ family: 'Bad"Font' }))).toBe('--langscape-font-family: "Bad\\"Font"');
  });

  it("maps extensions and builds stable, safe ids", () => {
    expect(fontFormatFromPath("a.ttf")).toBe("truetype");
    expect(fontFormatFromPath("a.OTF")).toBe("opentype");
    expect(fontFormatFromPath("a.woff2")).toBe("woff2");
    expect(fontFormatFromPath("a.png")).toBeUndefined();
    expect(makeFontId("Fonts/Foo.ttf", "Foo Bar")).toBe(makeFontId("Fonts/Foo.ttf", "Foo Bar"));
    expect(makeFontId("a", "Foo")).not.toBe(makeFontId("b", "Foo"));
    expect(classNameForId("Foo Bar!")).toBe("langscape-font-foo-bar-");
    expect(slugify("Þingvellir — 2026")).toBe("ingvellir-2026");
  });

  it("normalizes writing directions and builds direction attributes", () => {
    expect(normalizeFontDirection(undefined)).toBe("ltr");
    expect(normalizeFontDirection("bogus")).toBe("ltr");
    expect(normalizeFontDirection("rtl")).toBe("rtl");
    expect(normalizeFontDirection("rtl-native")).toBe("rtl-native");
    expect(normalizeFontDirection("vertical-rl")).toBe("vertical-rl");
    expect(normalizeFontDirection("vertical-lr")).toBe("vertical-lr");
    expect(fontDirection(record())).toBe("ltr");
    expect(fontDirection(record({ direction: "vertical-rl" }))).toBe("vertical-rl");
    expect(isRtlDirection("ltr")).toBe(false);
    expect(isRtlDirection("rtl")).toBe(true);
    expect(isRtlDirection("rtl-native")).toBe(true);
    expect(isRtlDirection("vertical-rl")).toBe(false);
    expect(isVerticalDirection("ltr")).toBe(false);
    expect(isVerticalDirection("rtl")).toBe(false);
    expect(isVerticalDirection("vertical-rl")).toBe(true);
    expect(isVerticalDirection("vertical-lr")).toBe(true);
    expect(fontDirectionAttributes(record())).toEqual({});
    expect(fontDirectionAttributes(record({ direction: "rtl" }))).toEqual({
      "data-langscape-dir": "rtl",
    });
    expect(fontDirectionAttributes(record({ direction: "rtl-native" }))).toEqual({
      "data-langscape-dir": "rtl-native",
    });

    const attrs = new Map<string, string>();
    const fakeEl = {
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      removeAttribute: (k: string) => attrs.delete(k),
    } as unknown as HTMLElement;
    applyFontDirectionAttribute(fakeEl, record({ direction: "vertical-lr" }));
    expect(attrs.get("data-langscape-dir")).toBe("vertical-lr");
    applyFontDirectionAttribute(fakeEl, record({ direction: "ltr" }));
    expect(attrs.has("data-langscape-dir")).toBe(false);
  });

  it("builds and applies header bolding attributes", () => {
    expect(fontHeaderBoldAttributes(record())).toEqual({});
    expect(fontHeaderBoldAttributes(record({ disableHeaderBold: true }))).toEqual({
      "data-langscape-no-header-bold": "true",
    });

    const attrs = new Map<string, string>();
    const fakeEl = {
      setAttribute: (k: string, v: string) => attrs.set(k, v),
      removeAttribute: (k: string) => attrs.delete(k),
    } as unknown as HTMLElement;
    applyFontHeaderBoldAttribute(fakeEl, record({ disableHeaderBold: true }));
    expect(attrs.get("data-langscape-no-header-bold")).toBe("true");
    applyFontHeaderBoldAttribute(fakeEl, record({ disableHeaderBold: false }));
    expect(attrs.has("data-langscape-no-header-bold")).toBe(false);
  });
});
