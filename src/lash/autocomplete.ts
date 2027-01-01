import {
  snippetCompletion,
  type Completion,
  type CompletionContext,
  type CompletionResult,
  type CompletionSource,
} from "@codemirror/autocomplete";

export interface LashFontChoice {
  /** Font nickname, or its display name when there is no nickname. */
  name: string;
  /** Font name shown in the picker. */
  label: string;
}

export interface LashCompletionData {
  mdFiles: readonly string[];
  lscFiles: readonly string[];
  lashFiles?: readonly string[];
  folders: readonly string[];
  fonts?: readonly LashFontChoice[];
  propertiesByFile: ReadonlyMap<string, readonly string[]>;
  allProperties: readonly string[];
  args?: readonly string[];
}

const NEEDS_BACKTICKS = /[\s#{}(),:;<>+"`]/;
const DELIMITER_CHAR = /[\s#{}(),:;<>+"`]/;
const VAR_IN_TEMPLATE = /\$[a-zA-Z_][a-zA-Z_0-9]*|\*/g;

export function formatLashToken(value: string): string {
  return NEEDS_BACKTICKS.test(value) ? `\`${value}\`` : value;
}

interface CursorScan {
  inComment: boolean;
  inString: boolean;
  inBacktick: boolean;
  backtickStart: number;
}

function scanLineBefore(text: string): CursorScan {
  let inString = false;
  let inBacktick = false;
  let backtickStart = -1;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === '"') inString = false;
      continue;
    }
    if (inBacktick) {
      if (ch === "`") {
        inBacktick = false;
        backtickStart = -1;
      }
      continue;
    }
    if (ch === "#") return { inComment: true, inString: false, inBacktick: false, backtickStart: -1 };
    if (ch === '"') {
      inString = true;
      continue;
    }
    if (ch === "`") {
      inBacktick = true;
      backtickStart = i;
    }
  }
  return { inComment: false, inString, inBacktick, backtickStart };
}

function stripCommentsAndQuotes(text: string): string {
  let out = "";
  let inString = false;
  let inBacktick = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inString) {
      if (ch === "\\") {
        i++;
        continue;
      }
      if (ch === '"') inString = false;
      out += " ";
      continue;
    }
    if (inBacktick) {
      if (ch === "`") inBacktick = false;
      out += ch;
      continue;
    }
    if (ch === "#") {
      while (i < text.length && text[i] !== "\n") i++;
      if (i < text.length) out += "\n";
      continue;
    }
    if (ch === '"') {
      inString = true;
      out += " ";
      continue;
    }
    if (ch === "`") {
      inBacktick = true;
    }
    out += ch;
  }
  return out;
}

function extractOwnerBeforeColon(beforeColon: string): string {
  const trimmed = beforeColon.replace(/[ \t]+$/, "");
  if (!trimmed) return "";
  if (trimmed.endsWith("`")) {
    const open = trimmed.lastIndexOf("`", trimmed.length - 2);
    return open >= 0 ? trimmed.slice(open + 1, -1) : "";
  }
  let idx = trimmed.length;
  while (idx > 0 && !DELIMITER_CHAR.test(trimmed[idx - 1])) idx--;
  return trimmed.slice(idx);
}

function extractPreviousToken(docBeforeToken: string): string {
  const cleaned = stripCommentsAndQuotes(docBeforeToken).trimEnd();
  if (!cleaned) return "";
  for (const op of ["><<", ">>", "<<", ">", "<", "+", "{", "(", ",", ";"]) {
    if (cleaned.endsWith(op)) return op;
  }
  const match = /([^\s#{}(),:;<>+"`]+)$/.exec(cleaned);
  return match?.[1] ?? "";
}

function isInsideLexerCall(docBeforeCursor: string): boolean {
  const cleaned = stripCommentsAndQuotes(docBeforeCursor);
  const idx = cleaned.lastIndexOf("lexer(");
  if (idx < 0) return false;
  let depth = 0;
  for (let i = idx + 5; i < cleaned.length; i++) {
    if (cleaned[i] === "(") depth++;
    else if (cleaned[i] === ")") {
      depth--;
      if (depth === 0) return false;
    }
  }
  return depth > 0;
}

function isInsideConstructor(docBeforeCursor: string): { inside: boolean; baseBeforeBrace: string } {
  const cleaned = stripCommentsAndQuotes(docBeforeCursor);
  let depth = 0;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    if (cleaned[i] === "}") depth++;
    else if (cleaned[i] === "{") {
      if (depth === 0) {
        return { inside: true, baseBeforeBrace: cleaned.slice(0, i) };
      }
      depth--;
    }
  }
  return { inside: false, baseBeforeBrace: "" };
}

/** Collect declared $variable names and the path templates that declared them. */
function extractDeclaredBindings(docText: string): Map<string, string[]> {
  const cleaned = stripCommentsAndQuotes(docText);
  const bindings = new Map<string, string[]>();
  const tokenPattern = /`[^`\n]+`|[^\s#{}(),:;<>+"`]+/g;
  for (const match of cleaned.matchAll(tokenPattern)) {
    const raw = match[0];
    const template = raw.startsWith("`") ? raw.slice(1, -1) : raw;
    if (!/\.(md|lsc|lash)$/i.test(template) && !template.includes("/")) continue;
    for (const varMatch of template.matchAll(VAR_IN_TEMPLATE)) {
      const name = varMatch[0];
      if (!bindings.has(name)) bindings.set(name, []);
      const list = bindings.get(name)!;
      if (!list.includes(template)) list.push(template);
    }
  }
  return bindings;
}

function matchFilesForTemplate(template: string, mdFiles: readonly string[]): string[] {
  const normalized = /\.md$/i.test(template) ? template : `${template}.md`;
  const varMatches = [...normalized.matchAll(VAR_IN_TEMPLATE)];
  if (!varMatches.length) {
    return mdFiles.filter((file) => file === normalized);
  }
  const parts: string[] = [];
  let last = 0;
  for (const m of varMatches) {
    const idx = m.index ?? 0;
    parts.push(escapeRegex(normalized.slice(last, idx)));
    parts.push("[^/]+");
    last = idx + m[0].length;
  }
  parts.push(escapeRegex(normalized.slice(last)));
  const regex = new RegExp(`^${parts.join("")}$`);
  return mdFiles.filter((file) => regex.test(file));
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function resolveCandidateFiles(
  owner: string,
  docBeforeCursor: string,
  fullDoc: string,
  data: LashCompletionData
): string[] {
  if (owner === "") {
    const { inside, baseBeforeBrace } = isInsideConstructor(docBeforeCursor);
    if (!inside) return [];
    const trimmed = baseBeforeBrace.trimEnd();
    const pipeMatch = /(?:><<|[>+])\s*$/.exec(trimmed);
    if (!pipeMatch) return [];
    const leftSide = trimmed.slice(0, pipeMatch.index).trimEnd();
    const baseToken = extractOwnerBeforeColon(leftSide);
    if (!baseToken) return [];
    return resolveCandidateFiles(baseToken, leftSide, fullDoc, data);
  }
  if (owner === "*" || /^\$[a-zA-Z_][a-zA-Z_0-9]*$/.test(owner)) {
    const source = owner === "*" ? currentPipelineSlice(docBeforeCursor) : fullDoc;
    const bindings = extractDeclaredBindings(source);
    const templates = bindings.get(owner) ?? [];
    const files = new Set<string>();
    for (const template of templates) {
      for (const file of matchFilesForTemplate(template, data.mdFiles)) files.add(file);
    }
    return [...files];
  }
  // Exact folder name (e.g. lexer(Protowords:gloss, ...))
  if (data.folders.includes(owner)) {
    const prefix = `${owner}/`;
    return data.mdFiles.filter((file) => file.startsWith(prefix) && !file.slice(prefix.length).includes("/"));
  }
  return matchFilesForTemplate(owner, data.mdFiles);
}

function currentPipelineSlice(docBeforeCursor: string): string {
  const cleaned = stripCommentsAndQuotes(docBeforeCursor);
  // Rough current-statement slice: from last semicolon or blank/statement boundary outside braces.
  let depth = 0;
  for (let i = cleaned.length - 1; i >= 0; i--) {
    const ch = cleaned[i];
    if (ch === "}" || ch === ")") depth++;
    else if (ch === "{" || ch === "(") depth = Math.max(0, depth - 1);
    else if (depth === 0 && ch === ";") return cleaned.slice(i + 1);
  }
  return cleaned;
}

function collectProperties(files: readonly string[], data: LashCompletionData): string[] {
  const keys = new Set<string>();
  for (const file of files) {
    const props = data.propertiesByFile.get(file);
    if (props) for (const key of props) keys.add(key);
  }
  return [...keys].sort((a, b) => a.localeCompare(b));
}

function makePathCompletion(
  value: string,
  type: string,
  detail: string,
  boost: number,
  inBacktick: boolean
): Completion {
  const apply = inBacktick ? `${value}\`` : formatLashToken(value);
  return { label: value, apply, type, detail, boost };
}

export function createLashCompletionSource(
  getData: () => Promise<LashCompletionData> | LashCompletionData
): CompletionSource {
  return async (context: CompletionContext): Promise<CompletionResult | null> => {
    const line = context.state.doc.lineAt(context.pos);
    const before = line.text.slice(0, context.pos - line.from);
    const scan = scanLineBefore(before);
    if (scan.inComment || scan.inString) return null;

    const fullDoc = context.state.doc.toString();
    const docBeforeCursor = fullDoc.slice(0, context.pos);
    const hasTrailingTick = scan.inBacktick && line.text[context.pos - line.from] === "`";
    const to = hasTrailingTick ? context.pos + 1 : context.pos;

    let tokenStartOffset: number;
    let completionFromOffset: number;
    let rawPrefix: string;
    if (scan.inBacktick) {
      tokenStartOffset = scan.backtickStart;
      completionFromOffset = scan.backtickStart + 1;
      rawPrefix = before.slice(scan.backtickStart + 1);
    } else {
      let idx = before.length;
      while (idx > 0 && !DELIMITER_CHAR.test(before[idx - 1])) idx--;
      tokenStartOffset = idx;
      completionFromOffset = idx;
      rawPrefix = before.slice(idx);
    }
    const from = line.from + completionFromOffset;
    const beforeTokenOnLine = before.slice(0, tokenStartOffset);
    const docBeforeToken = fullDoc.slice(0, line.from + tokenStartOffset);

    const data = await getData();

    // 1. Property completion right after ':'
    if (beforeTokenOnLine.endsWith(":")) {
      const owner = extractOwnerBeforeColon(beforeTokenOnLine.slice(0, -1));
      const matchedFiles = resolveCandidateFiles(owner, docBeforeCursor, fullDoc, data);
      const localProps = collectProperties(matchedFiles, data);
      const localSet = new Set(localProps);
      const options: Completion[] = [];
      for (const prop of localProps) {
        options.push(makePathCompletion(prop, "property", "property", 30, scan.inBacktick));
      }
      for (const prop of data.allProperties) {
        if (localSet.has(prop)) continue;
        options.push(makePathCompletion(prop, "property", "vault property", 10, scan.inBacktick));
      }
      if (!options.length) return null;
      return { from, to, options, validFor: scan.inBacktick ? /^[^`\n]*$/ : /^[^\s#{}(),:;<>+"`]*$/ };
    }

    // 2. Variable completion when typing '$' (standalone or embedded inside a path)
    const varMatch = /^(.*?)(\$[a-zA-Z_0-9]*)$/.exec(rawPrefix);
    if (varMatch && !scan.inBacktick) {
      const pathPrefix = varMatch[1];
      const varFrom = from + pathPrefix.length;
      const declared = extractDeclaredBindings(fullDoc);
      const options: Completion[] = [];
      for (const name of declared.keys()) {
        if (!name.startsWith("$")) continue;
        options.push({ label: name, type: "variable", detail: "binding", boost: 35 });
      }
      if (pathPrefix) {
        if (!declared.has("$file")) {
          options.push({ label: "$file", type: "variable", detail: "new binding", boost: 25 });
        }
      } else {
        const argCount = Math.max(2, data.args?.length ?? 0);
        for (let i = 1; i <= argCount; i++) {
          const val = data.args?.[i - 1];
          const detail = val !== undefined ? `arg: ${JSON.stringify(val.slice(0, 24))}` : "script argument";
          options.push({ label: `$${i}`, type: "variable", detail, boost: 20 - i });
        }
      }
      if (!options.length) return null;
      return { from: varFrom, to: context.pos, options, validFor: /^\$[a-zA-Z_0-9]*$/ };
    }

    // 3. Inside lexer(...) — suggest dictionary folders
    if (isInsideLexerCall(docBeforeToken)) {
      if (!rawPrefix && !context.explicit && !/[,(]\s*$/.test(beforeTokenOnLine)) return null;
      const options: Completion[] = data.folders.map((folder) => {
        const formatted = formatLashToken(folder);
        return {
          label: `${folder}:`,
          apply: scan.inBacktick ? `${folder}\`:` : `${formatted}:`,
          type: "namespace",
          detail: "dictionary folder",
          boost: 30,
        };
      });
      if (!options.length) return null;
      return { from, to, options };
    }

    const prevToken = extractPreviousToken(docBeforeToken);
    const inStagePos = prevToken === ">" || prevToken === "><<";
    const inDestPos = prevToken === ">>";

    if (!rawPrefix && !context.explicit && !scan.inBacktick) {
      return null;
    }

    const options: Completion[] = [];
    const seen = new Set<string>();
    const add = (completion: Completion): void => {
      const key = `${completion.label}|${completion.detail ?? ""}`;
      if (seen.has(key)) return;
      seen.add(key);
      options.push(completion);
    };

    const declared = extractDeclaredBindings(fullDoc);
    const namedVars = [...declared.keys()].filter((name) => name.startsWith("$"));
    const pipelineHasStar = extractDeclaredBindings(currentPipelineSlice(docBeforeCursor)).has("*");

    const lashFiles = data.lashFiles ?? [];

    if (inStagePos) {
      for (const lsc of data.lscFiles) {
        add(makePathCompletion(lsc, "function", "Lexurgy (.lsc)", 40, scan.inBacktick));
      }
      for (const lash of lashFiles) {
        add(makePathCompletion(lash, "function", "Lash (.lash)", 38, scan.inBacktick));
      }
      if (!scan.inBacktick) {
        add({ label: "print", type: "keyword", detail: "display & pass through", boost: 30 });
        add(snippetCompletion('font("${name}")', {
          label: "font", type: "function", detail: "apply a Langscape font", boost: 28,
        }));
        add(
          snippetCompletion("lexer(${Folder}:${gloss}, ${Folder}:${word})", {
            label: "lexer",
            type: "function",
            detail: "dictionary lookup stage",
            boost: 28,
          })
        );
        add(
          snippetCompletion("{\n  :${prop} << ${value}\n}", {
            label: "{ ... }",
            type: "keyword",
            detail: "Markdown constructor",
            boost: 24,
          })
        );
      }
      return options.length ? { from, to, options } : null;
    }

    if (inDestPos) {
      for (const folder of data.folders) {
        for (const name of namedVars) {
          add(makePathCompletion(`${folder}/${name}.md`, "file", "bound output", 38, scan.inBacktick));
        }
        if (pipelineHasStar) {
          add(makePathCompletion(`${folder}/*.md`, "file", "wildcard output", 36, scan.inBacktick));
        }
        add(makePathCompletion(`${folder}/`, "namespace", "folder", 22, scan.inBacktick));
      }
      for (const md of data.mdFiles) {
        add(makePathCompletion(md, "text", "note", 20, scan.inBacktick));
      }
      return options.length ? { from, to, options } : null;
    }

    // General expression / input context
    const { inside: inConstructor } = isInsideConstructor(docBeforeCursor);
    if (inConstructor && !scan.inBacktick) {
      const baseFiles = resolveCandidateFiles("", docBeforeCursor, fullDoc, data);
      for (const prop of collectProperties(baseFiles, data)) {
        add({
          label: `:${prop}`,
          apply: `:${formatLashToken(prop)}`,
          type: "property",
          detail: "base property",
          boost: 36,
        });
      }
    }

    if (!scan.inBacktick) {
      for (const name of namedVars) {
        add({ label: name, type: "variable", detail: "binding", boost: 34 });
      }
      if (pipelineHasStar) {
        add({ label: "*", type: "variable", detail: "pipeline match", boost: 32 });
      }
      const argCount = Math.max(1, data.args?.length ?? 0);
      for (let i = 1; i <= argCount; i++) {
        const val = data.args?.[i - 1];
        const detail = val !== undefined ? `arg: ${JSON.stringify(val.slice(0, 24))}` : "script argument";
        add({ label: `$${i}`, type: "variable", detail, boost: 22 });
      }
    }

    for (const folder of data.folders) {
      add(makePathCompletion(`${folder}/*.md`, "file", "all notes in folder", 28, scan.inBacktick));
      add(makePathCompletion(`${folder}/$file.md`, "file", "bind notes in folder", 27, scan.inBacktick));
      add(makePathCompletion(`${folder}/`, "namespace", "folder", 20, scan.inBacktick));
    }

    for (const md of data.mdFiles) {
      add(makePathCompletion(md, "text", "note", 24, scan.inBacktick));
    }

    for (const lsc of data.lscFiles) {
      add(makePathCompletion(lsc, "function", "Lexurgy (.lsc)", 18, scan.inBacktick));
    }

    for (const lash of lashFiles) {
      add(makePathCompletion(lash, "function", "Lash (.lash)", 22, scan.inBacktick));
    }

    if (!scan.inBacktick) {
      add({ label: "print", type: "keyword", detail: "display & pass through", boost: 16 });
      add(snippetCompletion('font(${text}, "${name}")', {
        label: "font", type: "function", detail: "apply a Langscape font", boost: 16,
      }));
      add(
        snippetCompletion("lexer(${Folder}:${gloss}, ${Folder}:${word})", {
          label: "lexer",
          type: "function",
          detail: "dictionary lookup stage",
          boost: 16,
        })
      );
      add(
        snippetCompletion("{\n  :${prop} << ${value}\n}", {
          label: "{ ... }",
          type: "keyword",
          detail: "Markdown constructor",
          boost: 14,
        })
      );
      if (context.explicit && prevToken && !/^(?:><<|>>|<<|>|<|\+|\{|\(|,|;)$/.test(prevToken)) {
        add({ label: "><<", type: "operator", detail: "transform in place (X > F >> X)", boost: 35 });
        add({ label: ">", type: "operator", detail: "pipe into stage", boost: 34 });
        add({ label: ">>", type: "operator", detail: "write to destination", boost: 33 });
        add({ label: "<<", type: "operator", detail: "write from right", boost: 32 });
        add({ label: "<", type: "operator", detail: "pipe from right", boost: 31 });
        add({ label: "+", type: "operator", detail: "merge notes", boost: 30 });
      }
    }

    return options.length ? { from, to, options } : null;
  };
}
