import {
  binding,
  expandPipeline,
  pathFor,
  type BindingGroup,
  type Row,
} from "./bindings";
import { Note } from "./markdown";
import { parseLash, type Destination, type Expression, type Field, type Pipeline } from "./parser";
import { formatFontSpan } from "../fonts/spans";
import { filterRecipeRules } from "../recipes/rules";

export interface LashHost {
  files: string[];
  read(path: string): Promise<string>;
  apply(source: string, words: string[]): Promise<{ words: string[] }>;
}

export interface EvaluateLashOptions {
  scriptPath?: string;
}

type Value = string | Note;
type ScriptMode = "root" | "statement" | "value";

interface EvalContext {
  rows: Row[];
  argColumns: Value[][];
  callStack: string[];
  onPrint?: (rows: Row[], values: Value[], line: number) => void;
}

const MAX_CALL_DEPTH = 64;

function text(value: Value): string {
  if (typeof value !== "string") {
    throw new Error("Expected text, not a note. Select a property with ':'.");
  }
  return value;
}

function note(value: Value): Note {
  if (!(value instanceof Note)) throw new Error("Expected a Markdown note, not text.");
  return value;
}

function render(value: Value): string {
  return typeof value === "string" ? value : value.render();
}

// Match literal keys at word boundaries, longest first, without re-lexing replacements.
function makeLexer(entries: Map<string, string>) {
  const groups = new Map<string, string[]>();
  for (const key of [...entries.keys()].sort((a, b) => b.length - a.length)) {
    if (!groups.has(key[0])) groups.set(key[0], []);
    groups.get(key[0])!.push(key);
  }
  const startsWord = /^[\p{L}\p{N}\p{M}_]/u;
  const endsWord = /[\p{L}\p{N}\p{M}_]$/u;
  return (source: string) => {
    let result = "";
    let previous = "";
    for (let i = 0; i < source.length; ) {
      const match = groups.get(source[i])?.find(
        (key) =>
          source.startsWith(key, i) &&
          !(endsWord.test(previous) && startsWord.test(key)) &&
          !(endsWord.test(key) && startsWord.test(source.slice(i + key.length)))
      );
      previous = match ?? String.fromCodePoint(source.codePointAt(i)!);
      result += match ? entries.get(match)! : previous;
      i += previous.length;
    }
    return result;
  };
}

function exprHasDynamicCall(expr: Expression, staticLashCalls: Set<string>): boolean {
  switch (expr.kind) {
    case "ref":
      if (/\.lash$/i.test(expr.name)) {
        if (/\$|\*/.test(expr.name)) return true;
        staticLashCalls.add(expr.name);
      }
      return false;
    case "call":
      if (expr.args.some((arg) => exprHasDynamicCall(arg, staticLashCalls))) return true;
      if (expr.callee === "print") return false;
      if (/\$|\*/.test(expr.callee)) return true;
      if (/\.lash$/i.test(expr.callee)) staticLashCalls.add(expr.callee);
      return false;
    case "merge":
      return (
        exprHasDynamicCall(expr.left, staticLashCalls) ||
        exprHasDynamicCall(expr.right, staticLashCalls)
      );
    case "pipe": {
      if (exprHasDynamicCall(expr.input, staticLashCalls)) return true;
      if (expr.stage.kind === "ref" && expr.stage.name !== "print" && /\$|\*/.test(expr.stage.name)) {
        return true;
      }
      return exprHasDynamicCall(expr.stage, staticLashCalls);
    }
    case "note":
      return expr.assignments.some((a) => exprHasDynamicCall(a.value, staticLashCalls));
    default:
      return false;
  }
}

/** Evaluate pipelines sequentially against a virtual vault, batching .lsc calls per stage. */
export async function evaluateLash(
  source: string,
  args: string[],
  host: LashHost,
  options?: EvaluateLashOptions
) {
  const rootScript = parseLash(source);
  const virtualFiles = [...host.files];
  const virtualFileSet = new Set(host.files);
  const writes = new Map<string, string>();
  const writeKeys = new Map<string, string>();
  const notes = new Map<string, Note>();
  const parsedScripts = new Map<string, Pipeline[]>();
  const output: string[] = [];

  async function readVirtualText(path: string): Promise<string> {
    if (writes.has(path)) return writes.get(path)!;
    return await host.read(path);
  }

  async function readNote(path: string): Promise<Note> {
    if (!/\.md$/i.test(path)) throw new Error(`Expected a Markdown path, got '${path}'.`);
    let item = notes.get(path);
    if (!item) {
      item = Note.read(path, await readVirtualText(path));
      notes.set(path, item);
    }
    return item;
  }

  function commitVirtualWrite(path: string, content: string): void {
    if (!/\.md$/i.test(path)) throw new Error(`Lash can only write .md files: ${path}`);
    const norm = path.normalize("NFC").toLowerCase();
    const existing = writeKeys.get(norm);
    if (existing && existing !== path) {
      throw new Error(`Conflicting output paths: ${path}`);
    }
    writeKeys.set(norm, path);
    writes.set(path, content);
    notes.delete(path);
    if (!virtualFileSet.has(path)) {
      virtualFileSet.add(path);
      virtualFiles.push(path);
      virtualFiles.sort((a, b) => a.localeCompare(b));
    }
  }

  async function loadLashScript(path: string): Promise<Pipeline[]> {
    let parsed = parsedScripts.get(path);
    if (!parsed) {
      const scriptSource = await host.read(path);
      try {
        parsed = parseLash(scriptSource);
      } catch (error) {
        throw new Error(`${path}: ${error instanceof Error ? error.message : error}`);
      }
      parsedScripts.set(path, parsed);
    }
    return parsed;
  }

  async function isScriptPure(
    script: Pipeline[],
    checking: Set<string>
  ): Promise<boolean> {
    const staticLashCalls = new Set<string>();
    for (const pipeline of script) {
      if (pipeline.branches) {
        for (const branch of pipeline.branches) {
          if (branch.destinations.length) return false;
          if (exprHasDynamicCall(branch.value, staticLashCalls)) return false;
        }
      } else {
        if (pipeline.destination || pipeline.destinations?.length) return false;
        if (exprHasDynamicCall(pipeline.value, staticLashCalls)) return false;
      }
    }
    for (const calleePath of staticLashCalls) {
      if (checking.has(calleePath)) return false;
      checking.add(calleePath);
      try {
        const calleeAst = await loadLashScript(calleePath);
        if (!(await isScriptPure(calleeAst, checking))) return false;
      } catch {
        return false;
      } finally {
        checking.delete(calleePath);
      }
    }
    return true;
  }

  function makeArgLookup(argColumns: Value[][]) {
    const getArg = (name: string, callId: number): Value => {
      const idx = Number(name.slice(1)) - 1;
      const col = argColumns[idx];
      if (!col || col[callId] === undefined) {
        throw new Error(`Missing script argument ${name}.`);
      }
      return col[callId];
    };
    const getArgString = (name: string, callId: number): string => {
      const val = getArg(name, callId);
      if (typeof val !== "string") {
        throw new Error(`Cannot interpolate note argument ${name} into a path.`);
      }
      return val;
    };
    return { getArg, getArgString };
  }

  function ownerPath(
    owner: string,
    row: Row,
    getArgString: (name: string, callId: number) => string
  ): string {
    if (owner === "*" || /^\$[a-zA-Z_][a-zA-Z_0-9]*$/.test(owner)) {
      return binding(row.bindings, owner).path;
    }
    if (/^\$\d+$/.test(owner)) {
      throw new Error(`Cannot write to script argument ${owner}.`);
    }
    const resolved = pathFor(owner, row.bindings, row.callId, getArgString);
    return /\.md$/i.test(resolved) ? resolved : `${resolved}.md`;
  }

  async function ownerNote(owner: string, row: Row, ctx: EvalContext): Promise<Note> {
    const { getArg, getArgString } = makeArgLookup(ctx.argColumns);
    if (/^\$\d+$/.test(owner)) {
      const arg = getArg(owner, row.callId);
      if (!(arg instanceof Note)) {
        throw new Error(`Cannot access a property on script argument ${owner}.`);
      }
      return arg;
    }
    return readNote(ownerPath(owner, row, getArgString));
  }

  async function buildFolderLexer(
    keyFolder: string,
    keyField: string,
    valueFolder: string,
    valueField: string
  ) {
    const keyPrefix = keyFolder === "/" ? "" : `${keyFolder}/`;
    const entries = new Map<string, string>();
    if (keyFolder === valueFolder) {
      for (const path of virtualFiles) {
        if (
          !path.startsWith(keyPrefix) ||
          path.slice(keyPrefix.length).includes("/") ||
          !/\.md$/i.test(path)
        ) {
          continue;
        }
        const item = await readNote(path);
        const key = item.get(keyField);
        if (!key.trim() || entries.has(key)) {
          throw new Error(`${path}: empty or duplicate lexer key '${key}'.`);
        }
        entries.set(key, item.get(valueField));
      }
      if (!entries.size) throw new Error(`No dictionary entries in ${keyFolder}.`);
      return makeLexer(entries);
    }

    const valuePrefix = valueFolder === "/" ? "" : `${valueFolder}/`;
    const valueByName = new Map<string, string>();
    for (const path of virtualFiles) {
      if (
        !path.startsWith(valuePrefix) ||
        path.slice(valuePrefix.length).includes("/") ||
        !/\.md$/i.test(path)
      ) {
        continue;
      }
      valueByName.set(path.slice(valuePrefix.length), path);
    }
    if (!valueByName.size) throw new Error(`No dictionary entries in ${valueFolder}.`);

    let sawKeyNote = false;
    for (const path of virtualFiles) {
      if (
        !path.startsWith(keyPrefix) ||
        path.slice(keyPrefix.length).includes("/") ||
        !/\.md$/i.test(path)
      ) {
        continue;
      }
      sawKeyNote = true;
      const valPath = valueByName.get(path.slice(keyPrefix.length));
      if (!valPath) continue;
      const keyItem = await readNote(path);
      const valItem = await readNote(valPath);
      const key = keyItem.get(keyField);
      if (!key.trim() || entries.has(key)) {
        throw new Error(`${path}: empty or duplicate lexer key '${key}'.`);
      }
      entries.set(key, valItem.get(valueField));
    }
    if (!sawKeyNote) throw new Error(`No dictionary entries in ${keyFolder}.`);
    if (!entries.size) {
      throw new Error(`No matching dictionary entries between ${keyFolder} and ${valueFolder}.`);
    }
    return makeLexer(entries);
  }

  async function runLexer(
    keys: Field,
    values: Field,
    input: Value[],
    ctx: EvalContext
  ): Promise<string[]> {
    const { getArgString } = makeArgLookup(ctx.argColumns);
    const groups = new Map<string, { kFolder: string; vFolder: string; indices: number[] }>();
    ctx.rows.forEach((row, index) => {
      const kFolder = keys.owner ? pathFor(keys.owner, row.bindings, row.callId, getArgString) : "";
      const vFolder = values.owner ? pathFor(values.owner, row.bindings, row.callId, getArgString) : "";
      if (!kFolder || !vFolder) {
        throw new Error("Both lexer fields must name a folder.");
      }
      const groupKey = `${kFolder}\0${vFolder}`;
      let bucket = groups.get(groupKey);
      if (!bucket) {
        bucket = { kFolder, vFolder, indices: [] };
        groups.set(groupKey, bucket);
      }
      bucket.indices.push(index);
    });
    const results: string[] = new Array(input.length);
    for (const { kFolder, vFolder, indices } of groups.values()) {
      const lex = await buildFolderLexer(kFolder, keys.key, vFolder, values.key);
      for (const idx of indices) results[idx] = lex(text(input[idx]));
    }
    return results;
  }

  async function runLashFile(
    path: string,
    argCols: Value[][],
    invocationCount: number,
    callStack: string[],
    callMode: "statement" | "value"
  ): Promise<Value[] | null> {
    if (callStack.includes(path)) {
      throw new Error(`Circular Lash script call: ${[...callStack, path].join(" -> ")}.`);
    }
    if (callStack.length >= MAX_CALL_DEPTH) {
      throw new Error(`Maximum Lash call depth (${MAX_CALL_DEPTH}) exceeded.`);
    }
    const calleeAst = await loadLashScript(path);
    const nextStack = [...callStack, path];
    try {
      if (invocationCount > 1 && !(await isScriptPure(calleeAst, new Set([path])))) {
        const results: Value[] | null = callMode === "value" ? new Array(invocationCount) : null;
        for (let i = 0; i < invocationCount; i++) {
          const singleArgs = argCols.map((col) => [col[i]]);
          const out = await runScript(calleeAst, singleArgs, 1, nextStack, callMode);
          if (results && out) results[i] = out[0];
        }
        return results;
      }
      return await runScript(calleeAst, argCols, invocationCount, nextStack, callMode);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (
        message.startsWith(`${path}: `) ||
        message.startsWith("Circular Lash script call:") ||
        message.startsWith("Maximum Lash call depth")
      ) {
        throw error;
      }
      throw new Error(`${path}: ${message}`);
    }
  }

  async function invokeCallable(
    calleeTemplate: string,
    argCols: Value[][],
    ctx: EvalContext,
    callMode: "statement" | "value"
  ): Promise<Value[] | null> {
    if (calleeTemplate === "print") {
      if (argCols.length !== 1) throw new Error("print expects a single argument.");
      for (const val of argCols[0]) output.push(render(val));
      return callMode === "value" ? argCols[0] : null;
    }
    if (calleeTemplate === "font") {
      if (argCols.length !== 2) {
        throw new Error('Pass text and a font name: text > font("name").');
      }
      const [inputs, names] = argCols;
      const results = inputs.map((input, i) => {
        const name = text(names[i]);
        if (!name.trim()) throw new Error("Font name cannot be empty.");
        return formatFontSpan(name, text(input));
      });
      if (callMode === "value") return results;
      for (const result of results) output.push(result);
      return null;
    }

    const { getArgString } = makeArgLookup(ctx.argColumns);
    type CallGroup = { path: string; ignoredRules?: string[]; indices: number[] };
    const groups = new Map<string, CallGroup>();
    ctx.rows.forEach((row, index) => {
      const path = pathFor(calleeTemplate, row.bindings, row.callId, getArgString);
      let ignoredRules: string[] | undefined;
      let key = path;
      if (/\.lsc$/i.test(path) && argCols.length > 1) {
        try {
          ignoredRules = argCols.slice(1).map((column) => text(column[index]));
        } catch (error) {
          throw new Error(
            `${path}: ${error instanceof Error ? error.message : error}`
          );
        }
        key = `${path}\0${JSON.stringify(ignoredRules)}`;
      }
      let bucket = groups.get(key);
      if (!bucket) {
        bucket = { path, ignoredRules, indices: [] };
        groups.set(key, bucket);
      }
      bucket.indices.push(index);
    });

    const results: Value[] | null = callMode === "value" ? new Array(ctx.rows.length) : null;
    for (const { path, ignoredRules, indices } of groups.values()) {
      if (/\.lash$/i.test(path)) {
        const slicedArgs = argCols.map((col) => indices.map((i) => col[i]));
        const out = await runLashFile(path, slicedArgs, indices.length, ctx.callStack, callMode);
        if (results && out) {
          indices.forEach((rowIdx, i) => {
            results[rowIdx] = out[i];
          });
        }
      } else if (/\.lsc$/i.test(path)) {
        if (argCols.length < 1) {
          throw new Error(`${path}: a Lexurgy .lsc file takes a text input.`);
        }
        try {
          const input = indices.map((i) => text(argCols[0][i]));
          let words: string[];
          if (ignoredRules?.length) {
            // Skip selected rules in memory, exactly like a recipe; never rewrite the .lsc file.
            const filtered = filterRecipeRules(await host.read(path), ignoredRules);
            if (filtered.hasCode) {
              ({ words } = await host.apply(filtered.source, input));
            } else {
              words = input;
            }
          } else {
            ({ words } = await host.apply(await host.read(path), input));
          }
          if (words.length !== indices.length || words.some((word) => typeof word !== "string")) {
            throw new Error(`Expected ${indices.length} text results from Lexurgy.`);
          }
          if (results) {
            indices.forEach((rowIdx, i) => {
              results[rowIdx] = words[i];
            });
          } else {
            for (const word of words) output.push(word);
          }
        } catch (error) {
          throw new Error(`${path}: ${error instanceof Error ? error.message : error}`);
        }
      } else {
        throw new Error(`Unknown stage '${path}'. Use a Lexurgy .lsc or Lash .lash file.`);
      }
    }
    return results;
  }

  async function construct(
    expr: Extract<Expression, { kind: "note" }>,
    ctx: EvalContext,
    bases?: Note[]
  ): Promise<Note[]> {
    const columns = ctx.rows.map(() => new Map<string, string>());
    for (const assignment of expr.assignments) {
      const targets = assignment.fields ?? [assignment.field];
      const values = await evaluate(assignment.value, ctx, bases);
      for (const [index, row] of ctx.rows.entries()) {
        const valueText = text(values[index]);
        for (const field of targets) {
          if (field.owner) await ownerNote(field.owner, row, ctx);
          columns[index].set(field.key, valueText);
        }
      }
    }
    return columns.map((fields, i) =>
      (bases?.[i] ?? Note.read("constructor", "")).withFields(fields)
    );
  }

  async function evaluate(
    expr: Expression,
    ctx: EvalContext,
    bases?: Note[]
  ): Promise<Value[]> {
    const { getArg, getArgString } = makeArgLookup(ctx.argColumns);
    try {
      switch (expr.kind) {
        case "text":
          return ctx.rows.map(() => expr.value);
        case "ref": {
          if (/^\$\d+$/.test(expr.name)) {
            return ctx.rows.map((row) => getArg(expr.name, row.callId));
          }
          const resolved = ctx.rows.map((row) =>
            pathFor(expr.name, row.bindings, row.callId, getArgString)
          );
          if (resolved.some((p) => /\.lash$/i.test(p))) {
            return (await invokeCallable(expr.name, [], ctx, "value"))!;
          }
          const result: Note[] = [];
          for (const path of resolved) result.push(await readNote(path));
          return result;
        }
        case "call": {
          const argCols: Value[][] = [];
          for (const arg of expr.args) argCols.push(await evaluate(arg, ctx, bases));
          return (await invokeCallable(expr.callee, argCols, ctx, "value"))!;
        }
        case "property": {
          const { owner, key } = expr.field;
          const values: string[] = [];
          for (const [index, row] of ctx.rows.entries()) {
            const base = owner ? await ownerNote(owner, row, ctx) : bases?.[index];
            if (!base) throw new Error(`:${key} needs a base note.`);
            values.push(base.get(key));
          }
          return values;
        }
        case "note":
          return await construct(expr, ctx);
        case "merge": {
          const left = (await evaluate(expr.left, ctx, bases)).map(note);
          const right = (await evaluate(expr.right, ctx, bases)).map(note);
          return left.map((item, i) => item.merge(right[i]));
        }
        case "lexer":
          throw new Error("Pipe text into lexer(...).");
        case "pipe": {
          const input = await evaluate(expr.input, ctx, bases);
          const stage = expr.stage;
          if (stage.kind === "note") return await construct(stage, ctx, input.map(note));
          if (stage.kind === "lexer") {
            return await runLexer(stage.keys, stage.values, input, ctx);
          }
          if (stage.kind === "call") {
            const extraArgs: Value[][] = [];
            for (const arg of stage.args) extraArgs.push(await evaluate(arg, ctx, bases));
            return (await invokeCallable(stage.callee, [input, ...extraArgs], ctx, "value"))!;
          }
          if (stage.kind !== "ref") {
            throw new Error("Expected a constructor, lexer, font, print, .lsc, or .lash stage.");
          }
          if (stage.name === "print") {
            for (const value of input) output.push(render(value));
            ctx.onPrint?.(ctx.rows, input, expr.line);
            return input;
          }
          return (await invokeCallable(stage.name, [input], ctx, "value"))!;
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Line ")) throw error;
      throw new Error(`Line ${expr.line}: ${error instanceof Error ? error.message : error}`);
    }
  }

  async function evaluateStatement(expr: Expression, ctx: EvalContext): Promise<void> {
    const { getArgString } = makeArgLookup(ctx.argColumns);
    try {
      if (expr.kind === "ref" && !/^\$\d+$/.test(expr.name)) {
        const resolved = ctx.rows.map((row) =>
          pathFor(expr.name, row.bindings, row.callId, getArgString)
        );
        if (resolved.some((p) => /\.lash$/i.test(p))) {
          await invokeCallable(expr.name, [], ctx, "statement");
          return;
        }
      }
      if (expr.kind === "call") {
        const argCols: Value[][] = [];
        for (const arg of expr.args) argCols.push(await evaluate(arg, ctx));
        await invokeCallable(expr.callee, argCols, ctx, "statement");
        return;
      }
      if (expr.kind === "pipe") {
        const stage = expr.stage;
        if (stage.kind === "call") {
          const input = await evaluate(expr.input, ctx);
          const extraArgs: Value[][] = [];
          for (const arg of stage.args) extraArgs.push(await evaluate(arg, ctx));
          await invokeCallable(stage.callee, [input, ...extraArgs], ctx, "statement");
          return;
        }
        if (stage.kind === "ref" && stage.name !== "print") {
          const input = await evaluate(expr.input, ctx);
          await invokeCallable(stage.name, [input], ctx, "statement");
          return;
        }
      }
      const results = await evaluate(expr, ctx);
      if (!(expr.kind === "pipe" && expr.stage.kind === "ref" && expr.stage.name === "print")) {
        for (const result of results) output.push(render(result));
        ctx.onPrint?.(ctx.rows, results, expr.line);
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Line ")) throw error;
      throw new Error(`Line ${expr.line}: ${error instanceof Error ? error.message : error}`);
    }
  }

  async function runScript(
    script: Pipeline[],
    argColumns: Value[][],
    invocationCount: number,
    callStack: string[],
    mode: ScriptMode
  ): Promise<Value[] | null> {
    const { getArgString } = makeArgLookup(argColumns);
    let groups: BindingGroup[] = [];
    let lastPrinted: { rows: Row[]; values: Value[]; line: number } | null = null;
    const onPrint =
      mode === "value"
        ? (rows: Row[], values: Value[], line: number) => {
            lastPrinted = { rows, values, line };
          }
        : undefined;

    function collectSingleReturn(execRows: Row[], results: Value[], line: number): Value[] {
      const returned: Value[] = new Array(invocationCount);
      const counts = new Array<number>(invocationCount).fill(0);
      for (const [index, row] of execRows.entries()) {
        counts[row.callId]++;
        if (counts[row.callId] > 1) {
          throw new Error(
            `Line ${line}: Expected a single return value per call, got more than one.`
          );
        }
        returned[row.callId] = results[index];
      }
      for (let i = 0; i < invocationCount; i++) {
        if (counts[i] !== 1) {
          throw new Error(`Line ${line}: Expected a single return value per call, got ${counts[i]}.`);
        }
      }
      return returned;
    }

    async function runBranch(
      value: Expression,
      destinations: Destination[],
      baseGroups: BindingGroup[],
      wantReturn: boolean
    ): Promise<{ nextGroups: BindingGroup[]; returned: Value[] | null }> {
      let execRows: Row[];
      let nextGroups: BindingGroup[];
      try {
        const expanded = expandPipeline(
          { value, destination: destinations[0], destinations },
          baseGroups,
          invocationCount,
          virtualFiles,
          getArgString
        );
        execRows = expanded.execRows;
        nextGroups = expanded.nextGroups;
      } catch (error) {
        if (error instanceof Error && error.message.startsWith("Line ")) throw error;
        throw new Error(
          `Line ${value.line}: ${error instanceof Error ? error.message : error}`
        );
      }

      const ctx: EvalContext = { rows: execRows, argColumns, callStack, onPrint };

      if (destinations.length) {
        const results = await evaluate(value, ctx);
        const pipelineFileWrites = new Map<string, string>();
        const pipelineProps = new Map<string, Map<string, string>>();
        for (const destination of destinations) {
          try {
            if (destination.kind === "file") {
              if (/^\$\d+$/.test(destination.path)) {
                throw new Error(`Cannot write to script argument ${destination.path}.`);
              }
              for (const [index, row] of execRows.entries()) {
                const path = pathFor(destination.path, row.bindings, row.callId, getArgString);
                if (pipelineFileWrites.has(path) || pipelineProps.has(path)) {
                  throw new Error(`Multiple writes to ${path}.`);
                }
                pipelineFileWrites.set(path, render(results[index]));
              }
            } else {
              if (/^\$\d+$/.test(destination.field.owner)) {
                throw new Error(`Cannot write to script argument ${destination.field.owner}.`);
              }
              for (const [index, row] of execRows.entries()) {
                const path = ownerPath(destination.field.owner, row, getArgString);
                const key = destination.field.key;
                if (pipelineFileWrites.has(path)) {
                  throw new Error(`Multiple writes to ${path}.`);
                }
                let fields = pipelineProps.get(path);
                if (!fields) {
                  fields = new Map();
                  pipelineProps.set(path, fields);
                }
                if (fields.has(key)) throw new Error(`Multiple writes to ${path}:${key}.`);
                fields.set(key, text(results[index]));
              }
            }
          } catch (error) {
            if (error instanceof Error && error.message.startsWith("Line ")) throw error;
            throw new Error(
              `Line ${destination.line}: ${error instanceof Error ? error.message : error}`
            );
          }
        }
        for (const [path, content] of pipelineFileWrites) {
          commitVirtualWrite(path, content);
        }
        for (const [path, fields] of pipelineProps) {
          const base = virtualFileSet.has(path) ? await readNote(path) : Note.read(path, "");
          commitVirtualWrite(path, base.withFields(fields).render());
        }
        return { nextGroups, returned: null };
      }

      if (wantReturn) {
        const results = await evaluate(value, ctx);
        return { nextGroups, returned: collectSingleReturn(execRows, results, value.line) };
      }

      await evaluateStatement(value, ctx);
      return { nextGroups, returned: null };
    }

    for (let stmtIndex = 0; stmtIndex < script.length; stmtIndex++) {
      const pipeline = script[stmtIndex];
      const isLast = stmtIndex === script.length - 1;
      const wantReturn = mode === "value" && isLast;

      if (pipeline.branches && pipeline.branches.length > 1) {
        const baseGroups = groups;
        for (const branch of pipeline.branches) {
          await runBranch(branch.value, branch.destinations, baseGroups, false);
        }
      } else {
        const destinations =
          pipeline.destinations ?? (pipeline.destination ? [pipeline.destination] : []);
        const outcome = await runBranch(pipeline.value, destinations, groups, wantReturn);
        groups = outcome.nextGroups;
        if (outcome.returned) return outcome.returned;
      }
    }

    if (mode === "value") {
      if (lastPrinted !== null) {
        const captured = lastPrinted as { rows: Row[]; values: Value[]; line: number };
        return collectSingleReturn(captured.rows, captured.values, captured.line);
      }
      const last = script[script.length - 1];
      const line = last?.destination?.line ?? last?.value.line ?? 1;
      throw new Error(`Line ${line}: Script does not return a value.`);
    }

    return null;
  }

  const rootArgColumns: Value[][] = args.map((arg) => [arg]);
  const initialCallStack = options?.scriptPath ? [options.scriptPath] : [];
  await runScript(rootScript, rootArgColumns, 1, initialCallStack, "root");
  return { writes, output };
}
