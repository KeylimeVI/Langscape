export type PhonStatsInput =
  | { id: string; kind: "folder-property"; folder: string; property: string }
  | { id: string; kind: "folder-titles"; folder: string }
  | { id: string; kind: "note-property"; file: string; property: string }
  | { id: string; kind: "note-body"; file: string }
  | { id: string; kind: "text"; value: string };

export type PhonStatsInputKind = PhonStatsInput["kind"];

export interface PhonologyConfig {
  mode: "custom" | "lexurgy";
  customPhonemes: string[];
  lexurgyFile: string;
  caseSensitive: boolean;
}

export interface PhonemeStatsDoc {
  inputs: PhonStatsInput[];
  phonology: PhonologyConfig;
}

let inputCounter = 0;

export function nextPhonInputId(): string {
  return `ps${++inputCounter}`;
}

export function createEmptyPhonemeStatsDoc(): PhonemeStatsDoc {
  return {
    inputs: [],
    phonology: {
      mode: "custom",
      customPhonemes: [],
      lexurgyFile: "",
      caseSensitive: true,
    },
  };
}

/** Parse a user-entered phoneme/digraph/trigraph list separated by whitespace, commas, or newlines. */
export function parsePhonemeList(raw: string): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const part of raw.split(/[\s,]+/)) {
    const token = part.normalize("NFC").trim();
    if (!token || seen.has(token)) continue;
    seen.add(token);
    out.push(token);
  }
  return out;
}

export function formatPhonemeList(phonemes: readonly string[]): string {
  return phonemes.join(", ");
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function asString(value: unknown): string {
  return typeof value === "string" ? value : "";
}

function parseInput(entry: unknown): PhonStatsInput | null {
  if (!isObject(entry)) return null;
  const id = typeof entry.id === "string" && entry.id.trim() ? entry.id : nextPhonInputId();
  switch (entry.kind) {
    case "folder-property":
      return {
        id,
        kind: "folder-property",
        folder: asString(entry.folder),
        property: asString(entry.property),
      };
    case "folder-titles":
      return {
        id,
        kind: "folder-titles",
        folder: asString(entry.folder),
      };
    case "note-property":
      return {
        id,
        kind: "note-property",
        file: asString(entry.file),
        property: asString(entry.property),
      };
    case "note-body":
      return {
        id,
        kind: "note-body",
        file: asString(entry.file),
      };
    case "text":
      return {
        id,
        kind: "text",
        value: asString(entry.value),
      };
    default:
      return null;
  }
}

export function readPhonemeStatsDoc(source: string): PhonemeStatsDoc {
  const json = source.replace(/^\uFEFF/, "");
  if (!json.trim()) return createEmptyPhonemeStatsDoc();

  let raw: unknown;
  try {
    raw = JSON.parse(json) as unknown;
  } catch (error) {
    throw new Error(
      `Invalid phoneme statistics JSON: ${error instanceof Error ? error.message : String(error)}`
    );
  }
  if (!isObject(raw)) {
    throw new Error("Expected a JSON object in the phoneme statistics file.");
  }

  const inputs: PhonStatsInput[] = [];
  if (Array.isArray(raw.inputs)) {
    for (const item of raw.inputs) {
      const parsed = parseInput(item);
      if (parsed) inputs.push(parsed);
    }
  }

  const rawPhon = isObject(raw.phonology) ? raw.phonology : {};
  const mode = rawPhon.mode === "lexurgy" ? "lexurgy" : "custom";
  const customPhonemes = Array.isArray(rawPhon.customPhonemes)
    ? parsePhonemeList(
        rawPhon.customPhonemes
          .filter((item): item is string => typeof item === "string")
          .join(" ")
      )
    : typeof rawPhon.customPhonemes === "string"
      ? parsePhonemeList(rawPhon.customPhonemes)
      : [];

  return {
    inputs,
    phonology: {
      mode,
      customPhonemes,
      lexurgyFile: asString(rawPhon.lexurgyFile).trim(),
      caseSensitive: rawPhon.caseSensitive !== false,
    },
  };
}

export function serializePhonemeStatsDoc(doc: PhonemeStatsDoc): string {
  const serializedInputs = doc.inputs.map((input) => {
    switch (input.kind) {
      case "folder-property":
        return { kind: input.kind, folder: input.folder, property: input.property };
      case "folder-titles":
        return { kind: input.kind, folder: input.folder };
      case "note-property":
        return { kind: input.kind, file: input.file, property: input.property };
      case "note-body":
        return { kind: input.kind, file: input.file };
      case "text":
        return { kind: input.kind, value: input.value };
    }
  });

  return (
    JSON.stringify(
      {
        inputs: serializedInputs,
        phonology: {
          mode: doc.phonology.mode,
          customPhonemes: doc.phonology.customPhonemes,
          lexurgyFile: doc.phonology.lexurgyFile,
          caseSensitive: doc.phonology.caseSensitive,
        },
      },
      null,
      2
    ) + "\n"
  );
}
