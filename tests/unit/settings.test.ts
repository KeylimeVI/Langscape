import { describe, expect, it } from "vitest";
import { DEFAULT_SETTINGS, mergeSettings } from "../../src/settings";

describe("settings", () => {
  it("returns defaults for an empty data file", () => {
    expect(mergeSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it("merges nested maps without losing defaults", () => {
    const settings = mergeSettings({
      fontNicknames: { "Fonts/a.ttf": "a" },
      fontAliases: { "Fonts/a.ttf": "A" },
      fontDirections: {
        "Fonts/a.ttf": "rtl",
        "Fonts/a2.ttf": "rtl-native",
        "Fonts/b.ttf": "vertical-rl",
        "Fonts/c.ttf": "vertical-lr",
        "Fonts/d.ttf": "ltr",
        "Fonts/e.ttf": "upside-down",
      },
      fontDisableHeaderBold: {
        "Fonts/a.ttf": true,
        "Fonts/b.ttf": false,
        "Fonts/c.ttf": "yes" as any,
      },
      testWords: { "Changes/a.lsc": "apa" },
    });
    expect(settings.fontNicknames["Fonts/a.ttf"]).toBe("a");
    expect(settings.fontAliases["Fonts/a.ttf"]).toBe("A");
    expect(settings.fontDirections).toEqual({
      "Fonts/a.ttf": "rtl",
      "Fonts/a2.ttf": "rtl-native",
      "Fonts/b.ttf": "vertical-rl",
      "Fonts/c.ttf": "vertical-lr",
    });
    expect(settings.fontDisableHeaderBold).toEqual({
      "Fonts/a.ttf": true,
    });
    expect(settings.testWords["Changes/a.lsc"]).toBe("apa");
    expect(settings.traceByDefault).toBe(DEFAULT_SETTINGS.traceByDefault);
  });

  it("sanitizes malformed custom font entries", () => {
    const settings = mergeSettings({
      customFonts: [
        { id: "a", name: "A", path: "Fonts/a.ttf", enabled: false },
        null as any,
        { name: 42 },
      ],
    });
    expect(settings.customFonts).toHaveLength(2);
    expect(settings.customFonts[0]).toMatchObject({ id: "a", enabled: false });
    expect(settings.customFonts[1]).toMatchObject({ id: "font-1", name: "", enabled: true });
  });

  it("merges and deduplicates Lash explorer overwrite confirmation settings", () => {
    const settings = mergeSettings({
      lashSkipOverwriteWarning: true,
      lashConfirmedScripts: ["Scripts/a.lash", "Scripts/a.lash", "", 123 as any, "Scripts/b.lash"],
    });
    expect(settings.lashSkipOverwriteWarning).toBe(true);
    expect(settings.lashConfirmedScripts).toEqual(["Scripts/a.lash", "Scripts/b.lash"]);
  });

  it("defaults audioFolder to Audio and preserves custom or blank values", () => {
    expect(DEFAULT_SETTINGS.audioFolder).toBe("Audio");
    expect(mergeSettings({}).audioFolder).toBe("Audio");
    expect(mergeSettings({ audioFolder: "  Media/Recordings  " }).audioFolder).toBe("Media/Recordings");
    expect(mergeSettings({ audioFolder: "" }).audioFolder).toBe("");
  });
});
