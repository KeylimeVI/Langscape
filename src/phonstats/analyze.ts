import type { LexurgyDiacritic } from "./lexurgy";

export interface PhonemeRow {
  phoneme: string;
  count: number;
  /** Fraction of all phoneme tokens (0..1). */
  share: number;
  /** Number of words containing this phoneme at least once. */
  wordCount: number;
  /** Fraction of analyzed words containing this phoneme (0..1). */
  wordShare: number;
  initial: number;
  medial: number;
  final: number;
  category?: string;
}

export interface BigramRow {
  pair: string;
  first: string;
  second: string;
  count: number;
  share: number;
}

export interface LengthBucket {
  length: number;
  words: number;
  share: number;
}

export interface UnmatchedEntry {
  text: string;
  count: number;
}

export interface PhonemeStatsReport {
  inventoryMode: "custom" | "lexurgy" | "auto";
  totalWords: number;
  uniqueWords: number;
  totalTokens: number;
  uniquePhonemes: number;
  inventorySize: number;
  averageWordLength: number;
  phonemes: PhonemeRow[];
  bigrams: BigramRow[];
  lengths: LengthBucket[];
  unusedPhonemes: string[];
  unmatched: UnmatchedEntry[];
}

export interface AnalyzeWordsOptions {
  inventoryMode: "custom" | "lexurgy";
  /** Explicit phonemes/digraphs/trigraphs (empty in custom mode enables automatic grapheme mode). */
  phonemes: readonly string[];
  /** Optional Lexurgy diacritics (segmental diacritics bind to host phonemes; syllable ones are skipped). */
  diacritics?: readonly LexurgyDiacritic[];
  /** Optional category tags per phoneme (e.g. "vowel", "consonant"). */
  categories?: ReadonlyMap<string, string>;
  caseSensitive?: boolean;
}

type SegmenterLike = {
  segment(input: string): Iterable<{ segment: string }>;
};

let cachedSegmenter: SegmenterLike | null | undefined;

function getGraphemeSegmenter(): SegmenterLike | null {
  if (cachedSegmenter !== undefined) return cachedSegmenter;
  const intlAny = Intl as unknown as {
    Segmenter?: new (
      locale?: string,
      options?: { granularity: "grapheme" }
    ) => SegmenterLike;
  };
  cachedSegmenter =
    typeof intlAny?.Segmenter === "function"
      ? new intlAny.Segmenter(undefined, { granularity: "grapheme" })
      : null;
  return cachedSegmenter;
}

function splitGraphemes(text: string): string[] {
  const seg = getGraphemeSegmenter();
  if (seg) {
    return [...seg.segment(text)].map((entry) => entry.segment);
  }
  // Fallback: group base code point + following combining marks.
  const out: string[] = [];
  for (const ch of text) {
    if (out.length > 0 && /\p{M}/u.test(ch)) {
      out[out.length - 1] += ch;
    } else {
      out.push(ch);
    }
  }
  return out;
}

function nextGraphemeLength(text: string, offset: number): number {
  const slice = text.slice(offset);
  const seg = getGraphemeSegmenter();
  if (seg) {
    for (const entry of seg.segment(slice)) {
      return entry.segment.length;
    }
  }
  const first = slice.codePointAt(0);
  let len = first !== undefined && first > 0xffff ? 2 : 1;
  while (offset + len < text.length) {
    const cp = text.codePointAt(offset + len);
    const chLen = cp !== undefined && cp > 0xffff ? 2 : 1;
    const ch = text.slice(offset + len, offset + len + chLen);
    if (!/\p{M}/u.test(ch)) break;
    len += chLen;
  }
  return len;
}

function startsWithCombiningMark(text: string, offset: number): boolean {
  if (offset >= text.length) return false;
  const cp = text.codePointAt(offset);
  if (cp === undefined) return false;
  return /\p{M}/u.test(String.fromCodePoint(cp));
}

interface TokenizeWordResult {
  tokens: Array<string | null>; // null marks an unmatched gap (breaks bigram adjacency)
  unmatched: string[];
}

export function analyzeWords(
  words: readonly string[],
  options: AnalyzeWordsOptions
): PhonemeStatsReport {
  const caseSensitive = options.caseSensitive !== false;
  const hasCombiningDiacritic = (options.diacritics ?? []).some((d) => /\p{M}/u.test(d.symbol));
  const matchForm: "NFC" | "NFD" = hasCombiningDiacritic ? "NFD" : "NFC";
  const normalize = (s: string) => {
    const nfc = s.normalize("NFC");
    return caseSensitive ? nfc : nfc.toLocaleLowerCase();
  };
  const normalizeMatch = (s: string) => {
    const norm = s.normalize(matchForm);
    return caseSensitive ? norm : norm.toLocaleLowerCase();
  };

  const useAuto = options.inventoryMode === "custom" && options.phonemes.length === 0;
  const effectiveMode: PhonemeStatsReport["inventoryMode"] = useAuto
    ? "auto"
    : options.inventoryMode;

  // Deduplicate inventory preserving first canonical spelling.
  const canonicalByKey = new Map<string, string>();
  const inventoryKeys: string[] = [];
  const matchEntries: Array<{ matchKey: string; display: string; displayKey: string }> = [];
  for (const raw of options.phonemes) {
    const nfc = raw.normalize("NFC").trim();
    if (!nfc) continue;
    const key = normalize(nfc);
    if (!canonicalByKey.has(key)) {
      canonicalByKey.set(key, nfc);
      inventoryKeys.push(key);
      matchEntries.push({
        matchKey: normalizeMatch(nfc),
        display: nfc,
        displayKey: key,
      });
    }
  }

  // Sort longest first for greedy digraph/trigraph matching.
  matchEntries.sort(
    (a, b) => b.matchKey.length - a.matchKey.length || a.matchKey.localeCompare(b.matchKey)
  );

  const beforeDiacritics: Array<{ key: string; display: string }> = [];
  const afterDiacritics: Array<{ key: string; display: string }> = [];
  const syllableDiacritics: string[] = [];
  for (const d of options.diacritics ?? []) {
    const display = d.symbol.normalize("NFC");
    const key = normalizeMatch(display);
    if (!key) continue;
    if (d.isSyllable) {
      syllableDiacritics.push(key);
    } else if (d.position === "before") {
      beforeDiacritics.push({ key, display });
    } else {
      afterDiacritics.push({ key, display });
    }
  }
  beforeDiacritics.sort((a, b) => b.key.length - a.key.length);
  afterDiacritics.sort((a, b) => b.key.length - a.key.length);
  syllableDiacritics.sort((a, b) => b.length - a.length);

  // Skip `.` (syllable separator) and `-` (morpheme separator) only when not part of any symbol/diacritic.
  const inventoryHasDot =
    matchEntries.some((e) => e.matchKey.includes(".")) ||
    beforeDiacritics.some((d) => d.key.includes(".")) ||
    afterDiacritics.some((d) => d.key.includes("."));
  const inventoryHasHyphen =
    matchEntries.some((e) => e.matchKey.includes("-")) ||
    beforeDiacritics.some((d) => d.key.includes("-")) ||
    afterDiacritics.some((d) => d.key.includes("-"));

  const categoryByKey = new Map<string, string>();
  if (options.categories) {
    for (const [sym, cat] of options.categories) {
      categoryByKey.set(normalize(sym), cat);
    }
  }
  const inferredCategories = new Map<string, string>();

  const tryMatchEntry = (
    norm: string,
    startPos: number,
    leadDisplay: string
  ): { display: string; nextPos: number } | null => {
    for (const entry of matchEntries) {
      if (!norm.startsWith(entry.matchKey, startPos)) continue;
      let endPos = startPos + entry.matchKey.length;
      let display = leadDisplay + entry.display;

      // Greedily bind trailing segmental diacritics and skip trailing syllable diacritics.
      if (afterDiacritics.length > 0 || syllableDiacritics.length > 0) {
        let attached = true;
        while (attached && endPos < norm.length) {
          attached = false;
          for (const d of afterDiacritics) {
            if (norm.startsWith(d.key, endPos)) {
              display += d.display;
              endPos += d.key.length;
              attached = true;
              break;
            }
          }
          if (attached) continue;
          for (const syl of syllableDiacritics) {
            if (norm.startsWith(syl, endPos)) {
              endPos += syl.length;
              attached = true;
              break;
            }
          }
        }
      }

      // Never split a grapheme cluster before an undeclared combining mark.
      if (
        startsWithCombiningMark(norm, endPos) &&
        !matchEntries.some((candidate) => norm.startsWith(candidate.matchKey, endPos))
      ) {
        continue;
      }

      const finalDisplay = display.normalize("NFC");
      if (categoryByKey.size > 0 && !inferredCategories.has(finalDisplay)) {
        const cat =
          categoryByKey.get(normalize(finalDisplay)) ?? categoryByKey.get(entry.displayKey);
        if (cat) inferredCategories.set(finalDisplay, cat);
      }
      return { display: finalDisplay, nextPos: endPos };
    }
    return null;
  };

  const tokenizeExplicit = (word: string): TokenizeWordResult => {
    const norm = normalizeMatch(word);
    const tokens: Array<string | null> = [];
    const unmatched: string[] = [];
    let pos = 0;

    while (pos < norm.length) {
      // Skip declared syllable diacritics (e.g. primary stress ˈ).
      let skipped = false;
      for (const syl of syllableDiacritics) {
        if (norm.startsWith(syl, pos)) {
          pos += syl.length;
          skipped = true;
          break;
        }
      }
      if (skipped) continue;

      const ch = norm[pos];
      if ((ch === "." && !inventoryHasDot) || (ch === "-" && !inventoryHasHyphen)) {
        pos++;
        continue;
      }

      // Check optional leading (before) segmental diacritics + base symbol.
      let leadDisplay = "";
      let afterLead = pos;
      if (beforeDiacritics.length > 0) {
        let matchedLead = true;
        while (matchedLead && afterLead < norm.length) {
          matchedLead = false;
          for (const d of beforeDiacritics) {
            if (norm.startsWith(d.key, afterLead)) {
              leadDisplay += d.display;
              afterLead += d.key.length;
              matchedLead = true;
              break;
            }
          }
        }
      }

      // First try matching directly from `pos` (in case a symbol itself starts with the same char
      // as a before-diacritic), then from `afterLead` if leading diacritics were consumed.
      const matched =
        tryMatchEntry(norm, pos, "") ??
        (afterLead > pos ? tryMatchEntry(norm, afterLead, leadDisplay) : null);

      if (matched) {
        tokens.push(matched.display);
        pos = matched.nextPos;
        continue;
      }

      // No inventory match at `pos`: advance one grapheme cluster and record as unmatched.
      const step = nextGraphemeLength(norm, pos);
      const piece = norm.slice(pos, pos + step).normalize("NFC");
      if (piece.trim() && !/^\p{P}$/u.test(piece)) {
        unmatched.push(piece);
      }
      tokens.push(null);
      pos += step;
    }

    return { tokens, unmatched };
  };

  const tokenizeAuto = (word: string): TokenizeWordResult => {
    const norm = normalize(word);
    const tokens: Array<string | null> = [];
    for (const grapheme of splitGraphemes(norm)) {
      if (!grapheme.trim() || /^[\p{P}\p{Z}]+$/u.test(grapheme)) {
        if (tokens.length > 0 && tokens[tokens.length - 1] !== null) {
          tokens.push(null);
        }
        continue;
      }
      tokens.push(grapheme);
    }
    return { tokens, unmatched: [] };
  };

  const counts = new Map<string, { count: number; words: number; initial: number; medial: number; final: number }>();
  const bigramCounts = new Map<string, { first: string; second: string; count: number }>();
  const lengthCounts = new Map<number, number>();
  const unmatchedCounts = new Map<string, number>();
  const uniqueWordSet = new Set<string>();

  let analyzedWords = 0;
  let totalTokens = 0;
  let totalBigrams = 0;

  for (const rawWord of words) {
    const trimmed = rawWord.trim();
    if (!trimmed) continue;

    const { tokens, unmatched } = useAuto ? tokenizeAuto(trimmed) : tokenizeExplicit(trimmed);
    for (const piece of unmatched) {
      unmatchedCounts.set(piece, (unmatchedCounts.get(piece) ?? 0) + 1);
    }

    const matchedOnly = tokens.filter((tok): tok is string => tok !== null);
    if (matchedOnly.length === 0) continue;

    analyzedWords++;
    uniqueWordSet.add(normalize(trimmed));
    totalTokens += matchedOnly.length;
    lengthCounts.set(matchedOnly.length, (lengthCounts.get(matchedOnly.length) ?? 0) + 1);

    const seenInWord = new Set<string>();
    for (let i = 0; i < matchedOnly.length; i++) {
      const phoneme = matchedOnly[i];
      let bucket = counts.get(phoneme);
      if (!bucket) {
        bucket = { count: 0, words: 0, initial: 0, medial: 0, final: 0 };
        counts.set(phoneme, bucket);
      }
      bucket.count++;
      if (!seenInWord.has(phoneme)) {
        seenInWord.add(phoneme);
        bucket.words++;
      }
      if (i === 0) bucket.initial++;
      else if (i === matchedOnly.length - 1) bucket.final++;
      else bucket.medial++;
    }

    // Count adjacent bigrams only when no unmatched gap sat between them.
    for (let i = 0; i + 1 < tokens.length; i++) {
      const a = tokens[i];
      const b = tokens[i + 1];
      if (!a || !b) continue;
      const key = `${a}\u0000${b}`;
      let entry = bigramCounts.get(key);
      if (!entry) {
        entry = { first: a, second: b, count: 0 };
        bigramCounts.set(key, entry);
      }
      entry.count++;
      totalBigrams++;
    }
  }

  const phonemes: PhonemeRow[] = [...counts.entries()]
    .map(([phoneme, stat]) => {
      const category =
        inferredCategories.get(phoneme) ?? categoryByKey.get(normalize(phoneme));
      return {
        phoneme,
        count: stat.count,
        share: totalTokens > 0 ? stat.count / totalTokens : 0,
        wordCount: stat.words,
        wordShare: analyzedWords > 0 ? stat.words / analyzedWords : 0,
        initial: stat.initial,
        medial: stat.medial,
        final: stat.final,
        category,
      };
    })
    .sort((a, b) => b.count - a.count || a.phoneme.localeCompare(b.phoneme));

  const usedNormalized = new Set(phonemes.map((row) => normalize(row.phoneme)));
  const unusedPhonemes = useAuto
    ? []
    : inventoryKeys
        .filter((key) => !usedNormalized.has(key))
        .map((key) => canonicalByKey.get(key) ?? key);

  const bigrams: BigramRow[] = [...bigramCounts.values()]
    .map((entry) => ({
      pair: `${entry.first} → ${entry.second}`,
      first: entry.first,
      second: entry.second,
      count: entry.count,
      share: totalBigrams > 0 ? entry.count / totalBigrams : 0,
    }))
    .sort((a, b) => b.count - a.count || a.pair.localeCompare(b.pair));

  const lengths: LengthBucket[] = [...lengthCounts.entries()]
    .map(([length, wordCount]) => ({
      length,
      words: wordCount,
      share: analyzedWords > 0 ? wordCount / analyzedWords : 0,
    }))
    .sort((a, b) => a.length - b.length);

  const unmatched: UnmatchedEntry[] = [...unmatchedCounts.entries()]
    .map(([text, count]) => ({ text, count }))
    .sort((a, b) => b.count - a.count || a.text.localeCompare(b.text));

  return {
    inventoryMode: effectiveMode,
    totalWords: analyzedWords,
    uniqueWords: uniqueWordSet.size,
    totalTokens,
    uniquePhonemes: phonemes.length,
    inventorySize: useAuto ? phonemes.length : inventoryKeys.length,
    averageWordLength: analyzedWords > 0 ? totalTokens / analyzedWords : 0,
    phonemes,
    bigrams,
    lengths,
    unusedPhonemes,
    unmatched,
  };
}

function pct(value: number): string {
  return `${(value * 100).toFixed(1)}%`;
}

export function formatReportMarkdown(report: PhonemeStatsReport): string {
  const lines = [
    "| Phoneme | Count | Share | Words | Word % | Initial | Medial | Final |",
    "| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |",
  ];
  for (const row of report.phonemes) {
    const safePhoneme = row.phoneme.replace(/\|/g, "\\|");
    lines.push(
      `| ${safePhoneme} | ${row.count} | ${pct(row.share)} | ${row.wordCount} | ${pct(row.wordShare)} | ${row.initial} | ${row.medial} | ${row.final} |`
    );
  }
  return lines.join("\n") + "\n";
}

function csvCell(value: string | number): string {
  const str = String(value);
  return /[",\r\n]/.test(str) ? `"${str.replace(/"/g, '""')}"` : str;
}

export function formatReportCsv(report: PhonemeStatsReport): string {
  const lines = ["phoneme,count,share_pct,words,word_share_pct,initial,medial,final"];
  for (const row of report.phonemes) {
    lines.push(
      [
        csvCell(row.phoneme),
        row.count,
        (row.share * 100).toFixed(2),
        row.wordCount,
        (row.wordShare * 100).toFixed(2),
        row.initial,
        row.medial,
        row.final,
      ].join(",")
    );
  }
  return lines.join("\n") + "\n";
}
