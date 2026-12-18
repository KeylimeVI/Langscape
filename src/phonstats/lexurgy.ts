export interface LexurgyDiacritic {
  symbol: string;
  position: "after" | "before";
  isSyllable: boolean;
}

export interface LexurgyPhonology {
  /** Base phoneme symbols declared via `Symbol` (and literal `Class` members). */
  symbols: string[];
  /** Declared `Diacritic` entries (segmental and syllable-level). */
  diacritics: LexurgyDiacritic[];
  /** Resolved `Class` definitions mapping class name -> member symbols. */
  classes: Map<string, string[]>;
  /** Coarse category inferred from features or classes (e.g. "vowel", "consonant"). */
  categories: Map<string, string>;
}

/** Strip unescaped `#` comments from a single Lexurgy line. */
function stripComment(line: string): string {
  for (let i = 0; i < line.length; i++) {
    if (line[i] === "\\" && i + 1 < line.length) {
      i++;
      continue;
    }
    if (line[i] === "#") return line.slice(0, i);
  }
  return line;
}

/** Unescape Lexurgy backslash-escaped symbol literals (e.g. `k\'` -> `k'`). */
function unescapeLexurgyToken(raw: string): string {
  return raw
    .trim()
    .replace(/\\(.)/g, "$1")
    .normalize("NFC");
}

/** Split a string on commas outside `[...]` brackets, respecting `\` escapes. */
function splitTopLevelCommas(text: string): string[] {
  const parts: string[] = [];
  let depth = 0;
  let start = 0;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (ch === "\\" && i + 1 < text.length) {
      i++;
      continue;
    }
    if (ch === "[" || ch === "(" || ch === "{") depth++;
    else if ((ch === "]" || ch === ")" || ch === "}") && depth > 0) depth--;
    else if (ch === "," && depth === 0) {
      parts.push(text.slice(start, i));
      start = i + 1;
    }
  }
  parts.push(text.slice(start));
  return parts;
}

function parseFeatureTokens(matrixContent: string): string[] {
  return matrixContent
    .trim()
    .split(/[\s,]+/)
    .map((tok) => tok.trim())
    .filter(Boolean);
}

/**
 * Extract phoneme symbols, diacritics, and classes from a Lexurgy `.lsc` file.
 * Supports `Feature (syllable)`, single and comma-separated `Symbol`,
 * `Diacritic`, and single- or multi-line `Class` declarations.
 */
export function extractLexurgyPhonology(source: string): LexurgyPhonology {
  const rawLines = source.split(/\r?\n/);
  const symbols: string[] = [];
  const seenSymbols = new Set<string>();
  const diacritics: LexurgyDiacritic[] = [];
  const seenDiacritics = new Set<string>();
  const rawClasses = new Map<string, string[]>();
  const categories = new Map<string, string>();
  const syllableFeatureTokens = new Set<string>();

const addSymbol = (sym: string, features?: readonly string[]) => {
    const clean = unescapeLexurgyToken(sym);
    if (!clean) return;
    if (!seenSymbols.has(clean)) {
      seenSymbols.add(clean);
      symbols.push(clean);
    }
    if (features && !categories.has(clean)) {
      const lower = features.map((f) => f.toLowerCase());
      const isExplicitConsonant =
        lower.includes("+consonant") ||
        lower.includes("consonant") ||
        lower.includes("+cons") ||
        lower.includes("-vowel") ||
        lower.some((f) =>
          /^(?:\+)?(?:stop|plosive|fricative|affricate|nasal|liquid|glide|approximant|obstruent|sibilant|lateral|rhotic|trill|tap|flap)$/.test(f)
        );
      if (
        lower.includes("+vowel") ||
        lower.includes("vowel") ||
        lower.includes("+syl") ||
        lower.includes("+syllabic") ||
        (!isExplicitConsonant && (lower.includes("-consonant") || lower.includes("-cons")))
      ) {
        categories.set(clean, "vowel");
      } else if (isExplicitConsonant) {
        categories.set(clean, "consonant");
      }
    }
  };

  let i = 0;
  while (i < rawLines.length) {
    const rawLine = rawLines[i];
    i++;
    const uncommented = stripComment(rawLine);
    const stripped = uncommented.trim();
    if (!stripped) continue;
    // Lexurgy declarations are top-level statements and never contain rule arrows (`=>`).
    if (/^[ \t]/.test(uncommented) || /=>/.test(stripped)) continue;

    // Feature (syllable) +stress, tone(high, low)
    const syllableFeatureMatch = /^Feature\s*\(\s*syllable\s*\)\s+(.+)$/i.exec(stripped);
    if (syllableFeatureMatch) {
      for (const part of splitTopLevelCommas(syllableFeatureMatch[1])) {
        const clean = part.trim();
        if (!clean) continue;
        const multi = /^([A-Za-z0-9_-]+)\s*\(([^)]+)\)/.exec(clean);
        if (multi) {
          syllableFeatureTokens.add(multi[1].toLowerCase());
          for (const val of multi[2].split(/[\s,]+/)) {
            const v = val.replace(/^\*/, "").trim().toLowerCase();
            if (v) syllableFeatureTokens.add(v);
          }
        } else {
          const base = clean.replace(/^[+-]/, "").trim().toLowerCase();
          if (base) {
            syllableFeatureTokens.add(base);
            syllableFeatureTokens.add(`+${base}`);
            syllableFeatureTokens.add(`-${base}`);
          }
        }
      }
      continue;
    }

    // Symbol a [+vowel +low], e [+vowel +mid]  OR  Symbol ts, tʃ, dz, dʒ
    const symbolMatch = /^Symbol\s+(.+)$/i.exec(stripped);
    if (symbolMatch) {
      for (const item of splitTopLevelCommas(symbolMatch[1])) {
        const trimmed = item.trim();
        if (!trimmed) continue;
        const bracketIdx = trimmed.indexOf("[");
        if (bracketIdx > 0) {
          const sym = trimmed.slice(0, bracketIdx).trim();
          const closeIdx = trimmed.indexOf("]", bracketIdx);
          const feats =
            closeIdx > bracketIdx
              ? parseFeatureTokens(trimmed.slice(bracketIdx + 1, closeIdx))
              : [];
          addSymbol(sym, feats);
        } else if (bracketIdx < 0) {
          // Could be space-separated? Lexurgy uses commas, so treat whole token as symbol.
          addSymbol(trimmed);
        }
      }
      continue;
    }

    // Diacritic ʰ (first) [+aspirated]  /  Diacritic ˈ (before) [+stress]
    const diacriticMatch = /^Diacritic\s+(.+)$/i.exec(stripped);
    if (diacriticMatch) {
      const rest = diacriticMatch[1].trim();
      const bracketIdx = rest.indexOf("[");
      const head = (bracketIdx >= 0 ? rest.slice(0, bracketIdx) : rest).trim();
      const closeIdx = bracketIdx >= 0 ? rest.indexOf("]", bracketIdx) : -1;
      const feats =
        bracketIdx >= 0 && closeIdx > bracketIdx
          ? parseFeatureTokens(rest.slice(bracketIdx + 1, closeIdx))
          : [];

      const modifiers: string[] = [];
      const headWithoutMods = head
        .replace(/\(([^)]+)\)/g, (_m, mod: string) => {
          modifiers.push(mod.trim().toLowerCase());
          return "";
        })
        .trim();
      const sym = unescapeLexurgyToken(headWithoutMods);
      if (sym && !seenDiacritics.has(sym)) {
        seenDiacritics.add(sym);
        const position: "after" | "before" = modifiers.includes("before") ? "before" : "after";
        const isSyllable =
          feats.length > 0 &&
          feats.every((f) => {
            const lower = f.toLowerCase();
            return (
              syllableFeatureTokens.has(lower) ||
              syllableFeatureTokens.has(lower.replace(/^[+-]/, ""))
            );
          });
        diacritics.push({ symbol: sym, position, isSyllable });
      }
      continue;
    }

    // Class name { a, e, i, o, u }  (may span multiple lines)
    const classStart = /^Class\s+([A-Za-z0-9_-]+)\s*\{(.*)$/i.exec(stripped);
    if (classStart) {
      const className = classStart[1];
      let body = classStart[2];
      while (!body.includes("}") && i < rawLines.length) {
        body += " " + stripComment(rawLines[i]).trim();
        i++;
      }
      const closeBrace = body.indexOf("}");
      const inner = closeBrace >= 0 ? body.slice(0, closeBrace) : body;
      const members = splitTopLevelCommas(inner)
        .map((m) => m.trim())
        .filter(Boolean);
      rawClasses.set(className, members);
      continue;
    }
  }

  // Resolve classes (expanding @ClassRef recursively without cycles) and add literal class members
  // so Class-only .lsc files also supply a full phoneme inventory.
  const classes = new Map<string, string[]>();
  const resolveClass = (name: string, stack = new Set<string>()): string[] => {
    const cached = classes.get(name);
    if (cached) return cached;
    if (stack.has(name)) return [];
    const members = rawClasses.get(name);
    if (!members) return [];
    stack.add(name);
    const resolved: string[] = [];
    const seen = new Set<string>();
    for (const member of members) {
      if (member.startsWith("@")) {
        for (const sub of resolveClass(member.slice(1), stack)) {
          if (!seen.has(sub)) {
            seen.add(sub);
            resolved.push(sub);
          }
        }
      } else {
        const clean = unescapeLexurgyToken(member);
        if (clean && !seen.has(clean)) {
          seen.add(clean);
          resolved.push(clean);
        }
      }
    }
    stack.delete(name);
    classes.set(name, resolved);
    return resolved;
  };

  for (const name of rawClasses.keys()) {
    const members = resolveClass(name);
    const lowerName = name.toLowerCase();
    const inferredCat =
      lowerName === "v" || lowerName.includes("vowel")
        ? "vowel"
        : lowerName === "c" ||
            /(?:consonant|cons|stop|plosive|fricative|affricate|nasal|liquid|glide|approximant|obstruent|sibilant|lateral|rhotic|trill|tap|flap)/.test(
              lowerName
            )
          ? "consonant"
          : undefined;
    for (const member of members) {
      addSymbol(member);
      if (inferredCat && !categories.has(member)) {
        categories.set(member, inferredCat);
      }
    }
  }

  return { symbols, diacritics, classes, categories };
}
