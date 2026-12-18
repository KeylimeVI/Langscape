// @vitest-environment jsdom
import { afterEach, describe, expect, it, vi } from "vitest";
import { TFile } from "obsidian";
import {
  analyzeWords,
  formatReportCsv,
  formatReportMarkdown,
} from "../../src/phonstats/analyze";
import {
  collectCorpus,
  extractWordsFromText,
  stripMarkdownForWords,
} from "../../src/phonstats/corpus";
import { extractLexurgyPhonology } from "../../src/phonstats/lexurgy";
import {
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
  it("serializes and parses documents cleanly and parses phoneme lists", () => {
    expect(readPhonemeStatsDoc("")).toEqual(createEmptyPhonemeStatsDoc());
    expect(parsePhonemeList("ch, sh ng\nth, ch\n  tʃ ")).toEqual(["ch", "sh", "ng", "th", "tʃ"]);

    const doc = {
      inputs: [
        { id: "a", kind: "folder-property" as const, folder: "Words/Modern", property: "word" },
        { id: "b", kind: "text" as const, value: "apa eke" },
      ],
      phonology: {
        mode: "lexurgy" as const,
        customPhonemes: ["ch", "sh"],
        lexurgyFile: "Changes/Demo.lsc",
        caseSensitive: false,
      },
    };
    const roundTripped = readPhonemeStatsDoc(serializePhonemeStatsDoc(doc));
    expect(roundTripped.inputs.map(({ id: _id, ...rest }) => rest)).toEqual([
      { kind: "folder-property", folder: "Words/Modern", property: "word" },
      { kind: "text", value: "apa eke" },
    ]);
    expect(roundTripped.phonology).toEqual(doc.phonology);
    expect(() => readPhonemeStatsDoc("{bad")).toThrow(/Invalid phoneme statistics JSON/);
  });
});

describe("extractLexurgyPhonology", () => {
  it("extracts symbols, digraphs, diacritics (segmental vs syllable), and multi-line classes", () => {
    const lsc = [
      "# Sample phonology",
      "Feature +vowel, +consonant, +aspirated, +long",
      "Feature (syllable) +stress",
      "Diacritic ʰ (first) [+aspirated]",
      "Diacritic ː [+long]",
      "Diacritic ˈ (before) [+stress]",
      "Symbol a [+vowel], e [+vowel], i [+vowel]",
      "Symbol p [+consonant], t [+consonant], k [+consonant], tʃ [+consonant], k\\' [+consonant]",
      "Class liquid {",
      "  l, r,",
      "  ʎ",
      "}",
      "Class sonorant { @liquid, m, n }",
    ].join("\n");

    const phon = extractLexurgyPhonology(lsc);
    expect(phon.symbols).toEqual(["a", "e", "i", "p", "t", "k", "tʃ", "k'", "l", "r", "ʎ", "m", "n"]);
    expect(phon.diacritics).toEqual([
      { symbol: "ʰ", position: "after", isSyllable: false },
      { symbol: "ː", position: "after", isSyllable: false },
      { symbol: "ˈ", position: "before", isSyllable: true },
    ]);
    expect(phon.classes.get("liquid")).toEqual(["l", "r", "ʎ"]);
    expect(phon.classes.get("sonorant")).toEqual(["l", "r", "ʎ", "m", "n"]);
    expect(phon.categories.get("a")).toBe("vowel");
    expect(phon.categories.get("tʃ")).toBe("consonant");
  });

  it("ignores indented sound-change rule bodies that start with declaration keywords", () => {
    const lsc = [
      "Symbol a [-consonant], p [+consonant]",
      "Rewrite:",
      "  symbol => simbul",
      "  diacritic => x",
    ].join("\n");

    const phon = extractLexurgyPhonology(lsc);
    expect(phon.symbols).toEqual(["a", "p"]);
    expect(phon.diacritics).toEqual([]);
    expect(phon.categories.get("a")).toBe("vowel");
    expect(phon.categories.get("p")).toBe("consonant");
  });
});

describe("analyzeWords", () => {
  it("uses greedy longest-match for digraphs/trigraphs and tracks positions, bigrams, and unmatched chars", () => {
    const report = analyzeWords(["scha", "shach", "chat", "zzz"], {
      inventoryMode: "custom",
      phonemes: ["s", "c", "h", "sh", "ch", "sch", "a", "t", "p"],
      caseSensitive: true,
    });

    // scha -> [sch, a], shach -> [sh, a, ch], chat -> [ch, a, t], zzz -> unmatched
    expect(report.totalWords).toBe(3);
    expect(report.totalTokens).toBe(8);
    expect(report.averageWordLength).toBeCloseTo(8 / 3, 5);
    expect(report.unusedPhonemes).toEqual(["s", "c", "h", "p"]);
    expect(report.unmatched).toEqual([{ text: "z", count: 3 }]);

    const byPhoneme = new Map(report.phonemes.map((r) => [r.phoneme, r]));
    expect(byPhoneme.get("a")).toMatchObject({
      count: 3,
      wordCount: 3,
      initial: 0,
      medial: 2,
      final: 1,
    });
    expect(byPhoneme.get("sch")).toMatchObject({ count: 1, initial: 1, medial: 0, final: 0 });
    expect(byPhoneme.get("ch")).toMatchObject({ count: 2, initial: 1, medial: 0, final: 1 });
    expect(byPhoneme.get("sh")).toMatchObject({ count: 1, initial: 1, medial: 0, final: 0 });
    expect(byPhoneme.get("t")).toMatchObject({ count: 1, initial: 0, medial: 0, final: 1 });

    expect(report.bigrams.find((b) => b.pair === "sch → a")?.count).toBe(1);
    expect(report.lengths).toEqual([
      { length: 2, words: 1, share: 1 / 3 },
      { length: 3, words: 2, share: 2 / 3 },
    ]);

    const md = formatReportMarkdown(report);
    expect(md).toContain("| a | 3 | 37.5% | 3 | 100.0% | 0 | 2 | 1 |");
    const csv = formatReportCsv(report);
    expect(csv).toContain("a,3,37.50,3,100.00,0,2,1");
  });

  it("binds Lexurgy segmental diacritics to host symbols while skipping syllable stress marks", () => {
    const phon = extractLexurgyPhonology(
      [
        "Feature +vowel, +consonant, +aspirated, +long",
        "Feature (syllable) +stress",
        "Diacritic ʰ [+aspirated]",
        "Diacritic ː [+long]",
        "Diacritic ˈ (before) [+stress]",
        "Symbol a [+vowel], p [+consonant], t [+consonant]",
      ].join("\n")
    );
    const report = analyzeWords(["ˈpʰaː.ta", "pata"], {
      inventoryMode: "lexurgy",
      phonemes: phon.symbols,
      diacritics: phon.diacritics,
      categories: phon.categories,
    });

    const tokens = new Map(report.phonemes.map((r) => [r.phoneme, r]));
    expect(tokens.get("pʰ")?.count).toBe(1);
    expect(tokens.get("pʰ")?.initial).toBe(1);
    expect(tokens.get("pʰ")?.category).toBe("consonant");
    expect(tokens.get("aː")?.count).toBe(1);
    expect(tokens.get("aː")?.category).toBe("vowel");
    expect(tokens.get("p")?.count).toBe(1);
    expect(report.unmatched).toEqual([]);
  });

  it("handles combining-mark Lexurgy diacritics on NFC words and preserves before-diacritic categories", () => {
    const phon = extractLexurgyPhonology(
      [
        "Feature +vowel, +consonant, +nasal, +prenasal",
        "Feature (syllable) +stress",
        "Diacritic \u0303 (floating) [+nasal]",
        "Diacritic \u0301 (floating) [+stress]",
        "Diacritic ⁿ (before) [+prenasal]",
        "Symbol a [+vowel], d [+consonant], p [+consonant], t [+consonant]",
      ].join("\n")
    );
    // pátã -> [p, a (stress stripped), t, ã (nasal bound)]; ⁿda -> [ⁿd, a]; pà -> [p, unmatched à]
    const report = analyzeWords(["pátã", "ⁿda", "pà"], {
      inventoryMode: "lexurgy",
      phonemes: phon.symbols,
      diacritics: phon.diacritics,
      categories: phon.categories,
    });

    const tokens = new Map(report.phonemes.map((r) => [r.phoneme, r]));
    expect(tokens.get("a")?.count).toBe(2);
    expect(tokens.get("ã")?.count).toBe(1);
    expect(tokens.get("ã")?.category).toBe("vowel");
    expect(tokens.get("ⁿd")?.count).toBe(1);
    expect(tokens.get("ⁿd")?.category).toBe("consonant");
    expect(report.unmatched).toEqual([{ text: "à", count: 1 }]);
  });

  it("falls back to automatic grapheme segmentation when custom phonemes are empty and supports case-insensitivity", () => {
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
  it("preserves punctuation characters declared as phonemes and strips Markdown syntax cleanly", () => {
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

  it("collects words across folder-property, folder-titles, note-property, note-body, and text inputs", async () => {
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
        customPhonemes: [],
        lexurgyFile: "Changes/Demo.lsc",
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

  it("analyzes inputs with custom digraphs, quick-adds unmatched phonemes, and pulls phonology from .lsc", async () => {
    const initialDoc = serializePhonemeStatsDoc({
      inputs: [
        { id: "1", kind: "folder-property", folder: "Words", property: "word" },
      ],
      phonology: {
        mode: "custom",
        customPhonemes: ["ch", "a", "p"],
        lexurgyFile: "Changes/Demo.lsc",
        caseSensitive: true,
      },
    });

    const { view } = await openView(
      {
        "Stats/Test.phonstats": initialDoc,
        "Words/a.md": "---\nword: chap\n---\n",
        "Words/b.md": "---\nword: chaka\n---\n",
        "Changes/Demo.lsc": [
          "Feature +vowel, +consonant",
          "Symbol a [+vowel], ch [+consonant], p [+consonant], k [+consonant]",
        ].join("\n"),
      },
      "Stats/Test.phonstats"
    );

    await vi.waitFor(() => {
      expect(view.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(3);
    });

    // Unmatched 'k' chip is clickable in Custom mode and adds 'k' to customPhonemes.
    const addK = view.contentEl.querySelector<HTMLButtonElement>('[data-ps-add-unmatched="k"]');
    expect(addK).toBeTruthy();
    addK!.click();

    await vi.waitFor(() => {
      expect(view.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(4);
      expect(view.contentEl.querySelector('[data-ps-add-unmatched="k"]')).toBeNull();
    });

    // Switch to Bigrams and Word lengths tabs.
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-tab="bigrams"]')!.click();
    expect(view.contentEl.textContent).toContain("ch → a");

    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-tab="lengths"]')!.click();
    expect(view.contentEl.textContent).toContain("3 phonemes");

    // Switch back to Phonemes and toggle Lexurgy mode -> pulls Vowel/Consonant categories!
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-tab="phonemes"]')!.click();
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-mode="lexurgy"]')!.click();

    await vi.waitFor(() => {
      expect(view.contentEl.querySelector('[data-ps-cat="vowel"]')).toBeTruthy();
    });
    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-cat="vowel"]')!.click();
    expect(view.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(1);
    expect(view.contentEl.querySelector(".langscape-ps-phoneme-token")?.textContent).toBe("a");

    // Clearing the .lsc file shows the pick hint instead of flagging the whole corpus as unmatched.
    view.contentEl.querySelector<HTMLButtonElement>(".langscape-ps-lsc-row .langscape-v-chip-remove")!.click();
    await vi.waitFor(() => {
      expect(view.contentEl.querySelector(".langscape-ps-empty")?.textContent).toContain(".lsc");
      expect(view.contentEl.querySelector(".langscape-ps-subcard.is-warning")).toBeNull();
    });

    await view.onClose();
  });

  it("adds inputs via Lash-style option buttons and recovers cleanly from malformed JSON", async () => {
    const { view } = await openView({ "Stats/Empty.phonstats": "" }, "Stats/Empty.phonstats");
    const folderPropBtn = view.contentEl.querySelector('[data-ps-input-kind="folder-property"]');
    expect(folderPropBtn?.classList.contains("langscape-f-opt-input")).toBe(true);
    expect(view.contentEl.querySelector('[data-ps-input-kind="text"]')).toBeTruthy();

    view.contentEl.querySelector<HTMLButtonElement>('[data-ps-input-kind="text"]')!.click();
    const chip = view.contentEl.querySelector(".langscape-ps-input-chip");
    expect(chip?.classList.contains("langscape-f-chip-input")).toBe(true);
    const textInput = view.contentEl.querySelector<HTMLInputElement>(".langscape-ps-text-input");
    expect(textInput).toBeTruthy();
    textInput!.value = "apa eke";
    textInput!.dispatchEvent(new Event("input", { bubbles: true }));

    await vi.waitFor(() => {
      expect(view.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(4);
    });

    // Verify switching to uncategorized Lexurgy mode resets any active vowel/consonant filter cleanly.
    const { view: filterView } = await openView(
      {
        "Stats/Filter.phonstats": serializePhonemeStatsDoc({
          inputs: [{ id: "1", kind: "text", value: "apa" }],
          phonology: {
            mode: "lexurgy",
            customPhonemes: [],
            lexurgyFile: "Changes/Typed.lsc",
            caseSensitive: true,
          },
        }),
        "Changes/Typed.lsc": "Symbol a [+vowel], p [+consonant]\n",
        "Changes/Plain.lsc": "Symbol a, p\n",
      },
      "Stats/Filter.phonstats"
    );
    await vi.waitFor(() => {
      expect(filterView.contentEl.querySelector('[data-ps-cat="vowel"]')).toBeTruthy();
    });
    filterView.contentEl.querySelector<HTMLButtonElement>('[data-ps-cat="vowel"]')!.click();
    expect(filterView.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(1);

    // Reload with Plain.lsc (no categories): filter resets to "all" so both 'a' and 'p' appear.
    filterView.setViewData(
      serializePhonemeStatsDoc({
        inputs: [{ id: "1", kind: "text", value: "apa" }],
        phonology: {
          mode: "lexurgy",
          customPhonemes: [],
          lexurgyFile: "Changes/Plain.lsc",
          caseSensitive: true,
        },
      }),
      false
    );
    await vi.waitFor(() => {
      expect(filterView.contentEl.querySelectorAll(".langscape-ps-table tbody tr")).toHaveLength(2);
    });
    await filterView.onClose();

    // Malformed JSON shows recovery view.
    view.setViewData("{not valid json", true);
    expect(view.contentEl.querySelector(".langscape-ps-recovery")).toBeTruthy();

    await view.onClose();
  });
});
