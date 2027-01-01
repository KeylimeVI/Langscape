// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { TFile } from "obsidian";
import {
  analyzeWords,
  formatReportCsv,
  formatReportMarkdown,
  getGroupPaletteColor,
} from "../../src/phonstats/analyze";
import {
  collectCorpus,
  extractWordsFromText,
  stripMarkdownForWords,
} from "../../src/phonstats/corpus";
import {
  extractLexurgyPhonology,
  suggestDefaultLexurgySelectors,
} from "../../src/phonstats/lexurgy";
import {
  collectCustomPhonemes,
  createEmptyPhonemeStatsDoc,
  parsePhonemeList,
  readPhonemeStatsDoc,
  serializePhonemeStatsDoc,
} from "../../src/phonstats/model";
import { PhonemeStatsView } from "../../src/phonstats/view";
import { vault as createMemoryVault } from "./memory-vault";

afterEach(() => {
  document.body.innerHTML = "";
});

describe("phonstats model", () => {
  it("defaults to a Word list input with Consonants/Vowels groups and migrates v1 customPhonemes", () => {
    const empty = readPhonemeStatsDoc("");
    expect(empty.inputs).toHaveLength(1);
    expect(empty.inputs[0]).toMatchObject({ kind: "text", value: "" });
    expect(empty.phonology.groups.map((g) => g.name)).toEqual(["Consonants", "Vowels"]);
    expect(parsePhonemeList("ch, sh ng\nth, ch\n  tʃ ")).toEqual(["ch", "sh", "ng", "th", "tʃ"]);

    // Legacy v1 migration
    const migrated = readPhonemeStatsDoc(
      JSON.stringify({
        inputs: [{ kind: "text", value: "chap" }],
        phonology: { mode: "custom", customPhonemes: ["ch", "a", "p"], lexurgyFile: "" },
      })
    );
    expect(migrated.phonology.groups).toHaveLength(1);
    expect(migrated.phonology.groups[0].phonemes).toEqual(["ch", "a", "p"]);

    const doc = {
      inputs: [
        { id: "a", kind: "folder-property" as const, folder: "Words/Modern", property: "word" },
        { id: "b", kind: "text" as const, value: "apa eke" },
      ],
      phonology: {
        mode: "lexurgy" as const,
        groups: [
          { id: "g1", name: "Consonants", phonemes: ["ch", "sh"], active: true },
          { id: "g2", name: "Vowels", phonemes: ["a", "e"], active: false },
        ],
        lexurgyFile: "Changes/Demo.lsc",
        lexurgySelectors: ["feature:place", "feature:voice"],
        lexurgySelectorsCustomized: true,
        caseSensitive: false,
      },
    };
    const roundTripped = readPhonemeStatsDoc(serializePhonemeStatsDoc(doc));
    expect(roundTripped.inputs.map(({ id: _id, ...rest }) => rest)).toEqual([
      { kind: "folder-property", folder: "Words/Modern", property: "word" },
      { kind: "text", value: "apa eke" },
    ]);
    expect(roundTripped.phonology.groups.map(({ id: _id, ...rest }) => rest)).toEqual([
      { name: "Consonants", phonemes: ["ch", "sh"], active: true },
      { name: "Vowels", phonemes: ["a", "e"], active: false },
    ]);
    expect(roundTripped.phonology.lexurgySelectors).toEqual(["feature:place", "feature:voice"]);
    expect(roundTripped.phonology.caseSensitive).toBe(false);
    expect(collectCustomPhonemes(roundTripped.phonology.groups)).toEqual(["ch", "sh", "a", "e"]);
    expect(() => readPhonemeStatsDoc("{bad")).toThrow(/Invalid phoneme statistics JSON/);
  });
});

describe("extractLexurgyPhonology", () => {
  it("extracts binary & multivalued features, defaults, diacritic features, symbols, and classes", () => {
    const lsc = [
      "# Sample phonology",
      "Feature type (*consonant, vowel)",
      "Feature place (labial, alveolar, velar)",
      "Feature +voice, +aspirated, +long",
      "Feature (syllable) +stress",
      "Diacritic ʰ (first) [+aspirated]",
      "Diacritic ː [+long]",
      "Diacritic ˈ (before) [+stress]",
      "Symbol a [vowel], e [vowel]",
      "Symbol p [-voice labial], b [+voice labial], t [-voice alveolar], k\\' [-voice velar]",
      "Class liquid {",
      "  l, r,",
      "  ʎ",
      "}",
      "Class sonorant { @liquid, m, n }",
    ].join("\n");

    const phon = extractLexurgyPhonology(lsc);
    expect(phon.symbols).toEqual(["a", "e", "p", "b", "t", "k'", "l", "r", "ʎ", "m", "n"]);
    expect(phon.features.map((f) => f.name)).toEqual(["type", "place", "voice", "aspirated", "long"]);
    expect(phon.symbolFeatures.get("a")).toEqual({ type: "vowel" });
    expect(phon.symbolFeatures.get("p")).toEqual({
      type: "consonant",
      voice: "-voice",
      place: "labial",
    });
    expect(phon.diacritics).toEqual([
      { symbol: "ʰ", position: "after", isSyllable: false, features: { aspirated: "+aspirated" } },
      { symbol: "ː", position: "after", isSyllable: false, features: { long: "+long" } },
      { symbol: "ˈ", position: "before", isSyllable: true, features: {} },
    ]);
    expect(phon.diacriticFeatures.has("aspirated")).toBe(true);
    expect(phon.classes.get("sonorant")).toEqual(["l", "r", "ʎ", "m", "n"]);
    expect(suggestDefaultLexurgySelectors(phon)).toEqual(["feature:type"]);
  });

  it("ignores indented rule bodies that start with declaration keywords", () => {
    const lsc = [
      "Feature +vowel, +consonant",
      "Symbol a [+vowel], p [+consonant]",
      "Rewrite:",
      "  symbol => simbul",
      "  diacritic => x",
    ].join("\n");

    const phon = extractLexurgyPhonology(lsc);
    expect(phon.symbols).toEqual(["a", "p"]);
    expect(phon.diacritics).toEqual([]);
  });
});

describe("analyzeWords", () => {
  it("matches digraphs/trigraphs greedily, assigns custom group colors, and handles overlapping groups", () => {
    const groups = [
      { id: "c", name: "Consonants", phonemes: ["s", "c", "h", "sh", "ch", "sch", "t", "p"], active: true },
      { id: "v", name: "Vowels", phonemes: ["a"], active: true },
      { id: "sib", name: "Sibilants", phonemes: ["sh", "sch"], active: true },
    ];
    const report = analyzeWords(["scha", "shach", "chat", "zzz"], {
      inventoryMode: "custom",
      phonemes: collectCustomPhonemes(groups),
      customGroups: groups,
      caseSensitive: true,
    });

    expect(report.totalWords).toBe(3);
    expect(report.totalTokens).toBe(8);
    expect(report.unusedPhonemes).toEqual(["s", "c", "h", "p"]);
    expect(report.unmatched).toEqual([{ text: "z", count: 3 }]);

    const byPhoneme = new Map(report.phonemes.map((r) => [r.phoneme, r]));
    expect(byPhoneme.get("ch")?.color).toBe(getGroupPaletteColor(0));
    expect(byPhoneme.get("a")?.color).toBe(getGroupPaletteColor(1));
    // 'sh' and 'sch' belong to both Consonants and Sibilants -> combo color!
    expect(byPhoneme.get("sch")?.groupLabel).toBe("Consonants · Sibilants");
    expect(byPhoneme.get("sch")?.color).toBe(byPhoneme.get("sh")?.color);
    expect(byPhoneme.get("sch")?.color).not.toBe(getGroupPaletteColor(0));

    expect(formatReportMarkdown(report)).toContain("| a | 3 | 37.5% | 3 | 100.0% | 0 | 2 | 1 |");
    expect(formatReportCsv(report)).toContain("a,3,37.50,3,100.00,0,2,1");
  });

  it("builds a Lexurgy feature tensor with distinct colors per feature combination and diacritic features", () => {
    const phon = extractLexurgyPhonology(
      [
        "Feature place (labial, alveolar)",
        "Feature +voice, +aspirated, +nasal",
        "Feature (syllable) +stress",
        "Diacritic ʰ [+aspirated]",
        "Diacritic \u0303 (floating) [+nasal]",
        "Diacritic \u0301 (floating) [+stress]",
        "Symbol p [-voice labial], b [+voice labial], t [-voice alveolar], d [+voice alveolar], a",
      ].join("\n")
    );

    const report = analyzeWords(["pátã", "bada", "pʰa"], {
      inventoryMode: "lexurgy",
      phonemes: phon.symbols,
      lexurgy: phon,
      lexurgySelectors: ["feature:place", "feature:voice", "feature:aspirated"],
    });

    const byP = new Map(report.phonemes.map((r) => [r.phoneme, r]));
    expect(byP.get("p")?.groupLabel).toBe("labial · -voice · -aspirated");
    expect(byP.get("pʰ")?.groupLabel).toBe("labial · -voice · +aspirated");
    expect(byP.get("b")?.groupLabel).toBe("labial · +voice · -aspirated");
    expect(byP.get("t")?.groupLabel).toBe("alveolar · -voice · -aspirated");
    expect(byP.get("d")?.groupLabel).toBe("alveolar · +voice · -aspirated");
    // All five combinations have distinct colors!
    const distinctColors = new Set(
      ["p", "pʰ", "b", "t", "d"].map((sym) => byP.get(sym)?.color)
    );
    expect(distinctColors.size).toBe(5);
    // Combining stress acute stripped from á -> a; combining tilde kept -> ã
    expect(byP.get("a")?.count).toBe(4);
    expect(byP.get("ã")?.count).toBe(1);
    expect(report.unmatched).toEqual([]);
  });

  it("falls back to automatic grapheme segmentation when all custom groups are empty", () => {
    const autoReport = analyzeWords(["Apa", "eke"], {
      inventoryMode: "custom",
      phonemes: [],
      caseSensitive: false,
    });
    expect(autoReport.inventoryMode).toBe("auto");
    expect(autoReport.phonemes.find((r) => r.phoneme === "a")?.count).toBe(2);
    expect(autoReport.phonemes.find((r) => r.phoneme === "e")?.count).toBe(2);
  });
});

describe("corpus extraction", () => {
  it("preserves phonology punctuation and unwraps Markdown & Langscape font spans", () => {
    expect(extractWordsFromText("q'alu, k'a:ta!", new Set(["'", ":"]))).toEqual([
      "q'alu",
      "k'a:ta",
    ]);
    const cleaned = stripMarkdownForWords(
      "---\nword: hidden\n---\n# Heading\nSee [[Words/apa|apa]], {gothic: eke}, {font:Tengwar|mel}, and '''runic taka''' `code`."
    );
    expect(extractWordsFromText(cleaned)).toEqual([
      "Heading",
      "See",
      "apa",
      "eke",
      "mel",
      "and",
      "taka",
    ]);
  });

  it("collects words across all five Lash-compatible input kinds", async () => {
    const { app } = createMemoryVault({
      "Words/apa.md": "---\nword: apa\nforms:\n  - aba\n  - afa\n---\nBody text",
      "Words/eke.md": "---\nword: eke\n---\n",
      "Notes/Sample.md": "---\ntitle: sample\n---\npataka {tengwar: mel}",
      "Changes/Demo.lsc": "Symbol a, e, p, b, f, k, t, m, l\n",
    });

    const corpus = await collectCorpus(app, {
      inputs: [
        { id: "1", kind: "folder-property", folder: "Words", property: "word" },
        { id: "2", kind: "folder-titles", folder: "Words" },
        { id: "3", kind: "note-property", file: "Words/apa.md", property: "forms" },
        { id: "4", kind: "note-body", file: "Notes/Sample.md" },
        { id: "5", kind: "text", value: "taka" },
      ],
      phonology: {
        mode: "lexurgy",
        groups: [],
        lexurgyFile: "Changes/Demo.lsc",
        lexurgySelectors: [],
        caseSensitive: true,
      },
    });

    expect(corpus.warnings).toEqual([]);
    expect(corpus.lexurgyPhonology?.symbols).toEqual(["a", "e", "p", "b", "f", "k", "t", "m", "l"]);
    expect(corpus.words).toEqual(["apa", "eke", "apa", "eke", "aba", "afa", "pataka", "mel", "taka"]);
  });
});

describe("PhonemeStatsView UI", () => {
  async function openView(files: Record<string, string>, statsPath: string) {
    const { app, values } = createMemoryVault(files);
    const leaf: any = { app };
    const view = new PhonemeStatsView(leaf);
    view.app = app;
    view.file = app.vault.getAbstractFileByPath(statsPath) as TFile;
    view.requestSave = vi.fn();
    document.body.appendChild(view.contentEl);
    await view.onOpen();
    view.setViewData(values.get(statsPath) ?? "", true);
    return { view, app };
  }

  it("defaults to Word list textarea + Consonants/Vowels groups, renders bar chart with hover tooltip, and hides extra options in 3-dots menu", async () => {
    const { view } = await openView({ "Stats/New.phonstats": "" }, "Stats/New.phonstats");

    // Defaults to Word list select + multiline textarea + Consonants & Vowels groups
    const select = view.contentEl.querySelector<HTMLSelectElement>("[data-ps-input-kind]");
    expect(select?.value).toBe("text");
    const textarea = view.contentEl.querySelector<HTMLTextAreaElement>(".langscape-ps-word-input");
    expect(textarea).toBeTruthy();
    const groupNames = [...view.contentEl.querySelectorAll<HTMLInputElement>(".langscape-ps-group-name")].map(
      (el) => el.value
    );
    expect(groupNames).toEqual(["Consonants", "Vowels"]);

    // No header or top toolbar clutter
    expect(view.contentEl.querySelector(".langscape-ps-header")).toBeNull();
    expect(view.contentEl.querySelector(".langscape-ps-toolbar")).toBeNull();

    // Enter words into multiline textarea
    textarea!.value = "apa\neke\npataka";
    textarea!.dispatchEvent(new Event("input", { bubbles: true }));

    await vi.waitFor(() => {
      expect(view.contentEl.querySelectorAll("[data-ps-bar]").length).toBe(5);
    });

    // 3-dots menu button lives inside the graph panel
    expect(view.contentEl.querySelector(".langscape-ps-chart-card [data-ps-menu]")).toBeTruthy();

    // Mouse wheel over the graph scrolls the plot container sideways
    const chartWrap = view.contentEl.querySelector<HTMLElement>(".langscape-ps-chart")!;
    const plotScroll = view.contentEl.querySelector<HTMLElement>(".langscape-ps-plot-scroll")!;
    Object.defineProperty(plotScroll, "scrollWidth", { value: 900, configurable: true });
    Object.defineProperty(plotScroll, "clientWidth", { value: 300, configurable: true });
    plotScroll.scrollLeft = 0;
    const wheelEvent = new WheelEvent("wheel", { deltaY: 120, cancelable: true, bubbles: true });
    chartWrap.dispatchEvent(wheelEvent);
    expect(wheelEvent.defaultPrevented).toBe(true);
    expect(plotScroll.scrollLeft).toBe(120);

    // Single compact summary panel
    expect(view.contentEl.querySelectorAll(".langscape-ps-summary-panel")).toHaveLength(1);
    expect(view.contentEl.querySelector(".langscape-ps-summary-panel")?.textContent).toContain("3");

    // Hovering a bar reveals tooltip with specific stats
    const aBar = view.contentEl.querySelector<HTMLButtonElement>('[data-ps-bar="a"]');
    expect(aBar).toBeTruthy();
    aBar!.dispatchEvent(new MouseEvent("mouseenter", { bubbles: true }));
    const tooltip = view.contentEl.querySelector(".langscape-ps-tooltip");
    expect(tooltip?.classList.contains("is-hidden")).toBe(false);
    expect(tooltip?.textContent).toContain("Initial");
    expect(tooltip?.textContent).toContain("Words");

    // Extra stats & views live inside the 3-dots menu
    const menu = view.buildOptionsMenu();
    const titles = (menu as any).items
      .filter((item: any) => item !== "separator")
      .map((item: any) => item.title);
    expect(titles).toContain("Bigrams");
    expect(titles).toContain("Word lengths");
    expect(titles).toContain("Initial");
    expect(titles).toContain("Word coverage");
    expect(titles).toContain("Show stats table");
    expect(titles).toContain("Copy Markdown");
    expect(titles).toContain("Copy CSV");

    // Switching to Initial metric via menu updates bars to word-initial phonemes only (a, e, p)
    const initialItem = (menu as any).items.find((i: any) => i.title === "Initial");
    initialItem.handler();
    const initialBars = [...view.contentEl.querySelectorAll("[data-ps-bar]")].map((el) =>
      el.getAttribute("data-ps-bar")
    );
    expect(initialBars.sort()).toEqual(["a", "e", "p"]);

    // Switching to Show stats table renders the details table
    const tableItem = (menu as any).items.find((i: any) => i.title === "Show stats table");
    tableItem.handler();
    expect(view.contentEl.querySelector(".langscape-ps-table")).toBeTruthy();

    await view.onClose();
  });

  it("supports Lexurgy feature tensors, group filtering, custom group coloring, and recovery from invalid JSON", async () => {
    const initialDoc = serializePhonemeStatsDoc({
      inputs: [{ id: "1", kind: "folder-property", folder: "Words", property: "word" }],
      phonology: {
        mode: "lexurgy",
        groups: createEmptyPhonemeStatsDoc().phonology.groups,
        lexurgyFile: "Changes/Demo.lsc",
        lexurgySelectors: [],
        caseSensitive: true,
      },
    });

    const { view } = await openView(
      {
        "Stats/Test.phonstats": initialDoc,
        "Words/a.md": "---\nword: paba\n---\n",
        "Words/b.md": "---\nword: tada\n---\n",
        "Changes/Demo.lsc": [
          "Feature type (*consonant, vowel)",
          "Feature place (labial, alveolar)",
          "Feature +voice",
          "Symbol a [vowel]",
          "Symbol p [-voice labial], b [+voice labial], t [-voice alveolar], d [+voice alveolar]",
        ].join("\n"),
      },
      "Stats/Test.phonstats"
    );

    // Default Lexurgy selector auto-picks `type` -> 2 legend groups (consonant, vowel)
    await vi.waitFor(() => {
      expect(view.contentEl.querySelectorAll("[data-ps-bar]").length).toBe(5);
      expect(view.contentEl.querySelectorAll("[data-ps-legend]").length).toBe(2);
    });

    // Toggle off `type`, turn on `place` + `voice` -> 4 tensor combinations + Other (`a`)
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-lsc-sel="feature:type"]')!.click();
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-lsc-sel="feature:place"]')!.click();
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-lsc-sel="feature:voice"]')!.click();

    await vi.waitFor(() => {
      const legends = [...view.contentEl.querySelectorAll("[data-ps-legend]")].map((el) =>
        el.getAttribute("data-ps-legend")
      );
      expect(legends).toContain("labial · -voice");
      expect(legends).toContain("labial · +voice");
      expect(legends).toContain("alveolar · -voice");
      expect(legends).toContain("alveolar · +voice");
    });

    // Filter to show ONLY `labial · -voice` (only `p`)
    const filterSelect = view.contentEl.querySelector<HTMLSelectElement>("[data-ps-group-filter]");
    expect(filterSelect).toBeTruthy();
    filterSelect!.value = "labial · -voice";
    filterSelect!.dispatchEvent(new Event("change", { bubbles: true }));
    expect([...view.contentEl.querySelectorAll("[data-ps-bar]")].map((e) => e.getAttribute("data-ps-bar"))).toEqual(["p"]);

    // Malformed JSON shows recovery view
    view.setViewData("{not valid json", true);
    expect(view.contentEl.querySelector(".langscape-ps-recovery")).toBeTruthy();

    await view.onClose();
  });
});
