import { TFile, normalizePath, parseYaml, type App } from "obsidian";
import { listVaultFiles } from "../utils/vault";
import { extractLexurgyPhonology, type LexurgyPhonology } from "./lexurgy";
import { collectCustomPhonemes, type PhonemeStatsDoc, type PhonStatsInput } from "./model";

export interface ResolvedCorpus {
  words: string[];
  sourceNoteCount: number;
  warnings: string[];
  lexurgyPhonology: LexurgyPhonology | null;
}

const EDGE_PUNCT = new Set([
  ".",
  ",",
  "!",
  "?",
  ";",
  ":",
  "(",
  ")",
  "[",
  "]",
  "{",
  "}",
  '"',
  "'",
  "“",
  "”",
  "‘",
  "’",
  "/",
  "\\",
  "…",
  "—",
  "–",
  "|",
  "*",
  "_",
  "~",
  "`",
]);

function trimEdgePunctuation(token: string, preservedChars: ReadonlySet<string>): string {
  let start = 0;
  let end = token.length;
  while (start < end && EDGE_PUNCT.has(token[start]) && !preservedChars.has(token[start])) {
    start++;
  }
  while (end > start && EDGE_PUNCT.has(token[end - 1]) && !preservedChars.has(token[end - 1])) {
    end--;
  }
  return token.slice(start, end);
}

/** Split text into words while preserving any punctuation characters that appear in the phonology. */
export function extractWordsFromText(
  text: string,
  preservedChars: ReadonlySet<string> = new Set()
): string[] {
  const words: string[] = [];
  // Split on whitespace, plus commas/semicolons unless they are explicitly declared phonemes.
  const splitComma = !preservedChars.has(",");
  const splitSemi = !preservedChars.has(";");
  const pattern =
    splitComma && splitSemi
      ? /[\s,;]+/
      : splitComma
        ? /[\s,]+/
        : splitSemi
          ? /[\s;]+/
          : /\s+/;

  for (const raw of text.split(pattern)) {
    const clean = trimEdgePunctuation(raw.trim(), preservedChars);
    if (clean) words.push(clean);
  }
  return words;
}

/** Strip YAML frontmatter, code blocks, links, and formatting from Markdown body text. */
export function stripMarkdownForWords(source: string): string {
  let text = source.replace(/^\uFEFF/, "");
  const fmOpen = /^---[ \t]*\r?\n/.exec(text);
  if (fmOpen) {
    const rest = text.slice(fmOpen[0].length);
    const fmClose = /^(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/m.exec(rest);
    if (fmClose) {
      text = rest.slice(fmClose.index + fmClose[0].length);
    }
  }
  // Remove fenced code blocks, inline code, HTML tags, and embedded links.
  text = text.replace(/^[ \t]*(?:```|~~~)[\s\S]*?^[ \t]*(?:```|~~~)[ \t]*$/gm, " ");
  text = text.replace(/`[^`\n]+`/g, " ");
  text = text.replace(/!\[\[[^\]]*\]\]/g, " ");
  text = text.replace(/\[\[([^\]|]+)\|([^\]]+)\]\]/g, "$2");
  text = text.replace(/\[\[([^\]]+)\]\]/g, "$1");
  text = text.replace(/\[([^\]]+)\]\([^)]*\)/g, "$1");
  text = text.replace(/<[^>]+>/g, " ");
  // Unwrap Langscape custom-font syntax (`{font:Name|text}`, `'''nick text'''`, `{nick: text}`).
  text = text.replace(/\{font:[^|}]+\|([^}]*)\}/g, "$1");
  text = text.replace(/'''[^\s']+\s+([\s\S]*?)'''/g, "$1");
  text = text.replace(/\{\s*[^{}:\n]+\s*:\s*([^}]*)\}/g, "$1");
  // Strip Markdown heading/blockquote/list markers at line starts.
  text = text.replace(/^[ \t]*(?:#{1,6}\s+|>\s*|[-*+]\s+|\d+\.\s+)/gm, "");
  return text;
}

/** Read text values for a YAML frontmatter property (supports scalar strings and string arrays). */
export function readFrontmatterPropertyStrings(source: string, property: string): string[] {
  const body = source.replace(/^\uFEFF/, "");
  const open = /^---[ \t]*\r?\n/.exec(body);
  if (!open) return [];
  const rest = body.slice(open[0].length);
  const close = /^(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/m.exec(rest);
  if (!close) return [];

  const header = rest.slice(0, close.index);
  let parsed: unknown;
  try {
    parsed = parseYaml(header);
  } catch {
    return [];
  }
  if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return [];
  const val = (parsed as Record<string, unknown>)[property];

  if (typeof val === "string") return [val];
  if (Array.isArray(val)) {
    return val.filter((item): item is string => typeof item === "string");
  }
  return [];
}

function normalizeFolder(folder: string): string {
  const trimmed = folder.trim();
  if (!trimmed || trimmed === "/") return "/";
  const cleaned = normalizePath(trimmed).replace(/^\/+|\/+$/g, "");
  return cleaned || "/";
}

function directFilesInFolder(files: readonly TFile[], folder: string): TFile[] {
  const norm = normalizeFolder(folder);
  const prefix = norm === "/" ? "" : `${norm}/`;
  return files
    .filter((file) => {
      if (!file.path.startsWith(prefix)) return false;
      return !file.path.slice(prefix.length).includes("/");
    })
    .sort((a, b) => a.path.localeCompare(b.path));
}

function collectPreservedChars(
  phonemes: readonly string[],
  lexurgy: LexurgyPhonology | null
): Set<string> {
  const set = new Set<string>();
  const addChars = (s: string) => {
    for (const ch of s) set.add(ch);
  };
  for (const p of phonemes) addChars(p);
  if (lexurgy) {
    for (const s of lexurgy.symbols) addChars(s);
    for (const d of lexurgy.diacritics) addChars(d.symbol);
  }
  return set;
}

async function readVaultText(app: App, file: TFile): Promise<string> {
  if (typeof app.vault.cachedRead === "function") {
    return app.vault.cachedRead(file);
  }
  return app.vault.read(file);
}

/** Load phonology (if Lexurgy mode) and collect all words from configured inputs using safe vault traversal. */
export async function collectCorpus(
  app: App,
  doc: PhonemeStatsDoc
): Promise<ResolvedCorpus> {
  const warnings: string[] = [];
  let lexurgyPhonology: LexurgyPhonology | null = null;

  if (doc.phonology.mode === "lexurgy" && doc.phonology.lexurgyFile.trim()) {
    const lscPath = normalizePath(doc.phonology.lexurgyFile.trim());
    const file = app.vault.getAbstractFileByPath(lscPath);
    if (file instanceof TFile) {
      try {
        const content = await readVaultText(app, file);
        lexurgyPhonology = extractLexurgyPhonology(content);
        if (lexurgyPhonology.symbols.length === 0) {
          warnings.push(`No Symbol or Class declarations found in "${lscPath}".`);
        }
      } catch (error) {
        warnings.push(
          `Could not read "${lscPath}": ${error instanceof Error ? error.message : String(error)}`
        );
      }
    } else {
      warnings.push(`Lexurgy file not found: "${lscPath}".`);
    }
  }

  const preservedChars = collectPreservedChars(
    doc.phonology.mode === "custom" ? collectCustomPhonemes(doc.phonology.groups) : [],
    lexurgyPhonology
  );

  const needsVaultScan = doc.inputs.some(
    (input) => input.kind === "folder-property" || input.kind === "folder-titles"
  );
  const allMarkdownFiles = needsVaultScan
    ? await listVaultFiles(app.vault, (f) => /^md$/i.test(f.extension))
    : [];

  const words: string[] = [];
  let sourceNoteCount = 0;

  const processInput = async (input: PhonStatsInput): Promise<void> => {
    switch (input.kind) {
      case "folder-property": {
        if (!input.folder.trim() || !input.property.trim()) return;
        const files = directFilesInFolder(allMarkdownFiles, input.folder);
        if (files.length === 0) {
          warnings.push(`No Markdown notes found in "${normalizeFolder(input.folder)}".`);
          return;
        }
        let matched = 0;
        for (const file of files) {
          const content = await readVaultText(app, file);
          const values = readFrontmatterPropertyStrings(content, input.property.trim());
          if (values.length === 0) continue;
          matched++;
          for (const v of values) {
            words.push(...extractWordsFromText(v, preservedChars));
          }
        }
        sourceNoteCount += matched;
        if (matched === 0) {
          warnings.push(
            `No notes in "${normalizeFolder(input.folder)}" had a text "${input.property.trim()}" property.`
          );
        }
        break;
      }
      case "folder-titles": {
        if (!input.folder.trim()) return;
        const files = directFilesInFolder(allMarkdownFiles, input.folder);
        if (files.length === 0) {
          warnings.push(`No Markdown notes found in "${normalizeFolder(input.folder)}".`);
          return;
        }
        sourceNoteCount += files.length;
        for (const file of files) {
          words.push(...extractWordsFromText(file.basename, preservedChars));
        }
        break;
      }
      case "note-property": {
        if (!input.file.trim() || !input.property.trim()) return;
        const filePath = normalizePath(input.file.trim());
        const file = app.vault.getAbstractFileByPath(filePath);
        if (!(file instanceof TFile)) {
          warnings.push(`Note not found: "${filePath}".`);
          return;
        }
        const content = await readVaultText(app, file);
        const values = readFrontmatterPropertyStrings(content, input.property.trim());
        if (values.length === 0) {
          warnings.push(`Note "${filePath}" has no text "${input.property.trim()}" property.`);
          return;
        }
        sourceNoteCount++;
        for (const v of values) {
          words.push(...extractWordsFromText(v, preservedChars));
        }
        break;
      }
      case "note-body": {
        if (!input.file.trim()) return;
        const filePath = normalizePath(input.file.trim());
        const file = app.vault.getAbstractFileByPath(filePath);
        if (!(file instanceof TFile)) {
          warnings.push(`Note not found: "${filePath}".`);
          return;
        }
        const content = await readVaultText(app, file);
        sourceNoteCount++;
        words.push(...extractWordsFromText(stripMarkdownForWords(content), preservedChars));
        break;
      }
      case "text": {
        if (!input.value.trim()) return;
        words.push(...extractWordsFromText(input.value, preservedChars));
        break;
      }
    }
  };

  for (const input of doc.inputs) {
    await processInput(input);
  }

  return { words, sourceNoteCount, warnings, lexurgyPhonology };
}
