import { binding, carryNamed, expand, pathFor, type Bindings } from "./bindings";
import { Note } from "./markdown";
import { parseLash, type Expression, type Field } from "./parser";

export interface LashHost {
  files: string[];
  read(path: string): Promise<string>;
  apply(source: string, words: string[]): Promise<{ words: string[] }>;
}

type Value = string | Note;
function text(value: Value): string {
  if (typeof value !== "string") throw new Error("Expected text, not a note. Select a property with ':'.");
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
    for (let i = 0; i < source.length;) {
      const match = groups.get(source[i])?.find(key => source.startsWith(key, i) &&
        !(endsWord.test(previous) && startsWord.test(key)) &&
        !(endsWord.test(key) && startsWord.test(source.slice(i + key.length))));
      previous = match ?? String.fromCodePoint(source.codePointAt(i)!);
      result += match ? entries.get(match)! : previous;
      i += previous.length;
    }
    return result;
  };
}

/** Evaluate one column at a time so a single .lsc stage can process a whole lexicon. */
export async function evaluateLash(source: string, args: string[], host: LashHost) {
  const script = parseLash(source);
  const fileSet = new Set(host.files);
  const notes = new Map<string, Note>();
  const writes = new Map<string, string>();
  const pendingProps = new Map<string, Map<string, string>>();
  const output: string[] = [];
  let rows: Bindings[] = [new Map()];

  async function readNote(path: string) {
    if (!/\.md$/i.test(path)) throw new Error(`Expected a Markdown path, got '${path}'.`);
    let item = notes.get(path);
    if (!item) {
      item = Note.read(path, await host.read(path));
      notes.set(path, item);
    }
    return item;
  }

  function ownerPath(owner: string, row: Bindings): string {
    if (owner === "*" || /^\$[a-zA-Z_][a-zA-Z_0-9]*$/.test(owner)) return binding(row, owner).path;
    if (/^\$\d+$/.test(owner)) throw new Error(`Cannot access a property on script argument ${owner}.`);
    return pathFor(/\.md$/i.test(owner) ? owner : `${owner}.md`, row);
  }

  async function ownerNote(owner: string, row: Bindings) {
    return readNote(ownerPath(owner, row));
  }

  async function dictionary(keys: Field, values: Field) {
    if (!keys.owner || keys.owner !== values.owner) throw new Error("Both lexer fields must use the same folder.");
    const prefix = keys.owner === "/" ? "" : `${keys.owner}/`;
    const entries = new Map<string, string>();
    for (const path of host.files) {
      if (!path.startsWith(prefix) || path.slice(prefix.length).includes("/") || !/\.md$/i.test(path)) continue;
      const item = await readNote(path);
      const key = item.get(keys.key);
      if (!key.trim() || entries.has(key)) throw new Error(`${path}: empty or duplicate lexer key '${key}'.`);
      entries.set(key, item.get(values.key));
    }
    if (!entries.size) throw new Error(`No dictionary entries in ${keys.owner}.`);
    return makeLexer(entries);
  }

  async function soundChange(stage: string, input: Value[]): Promise<string[]> {
    const groups = new Map<string, number[]>();
    rows.forEach((row, index) => {
      const path = pathFor(stage, row);
      if (!groups.has(path)) groups.set(path, []);
      groups.get(path)!.push(index);
    });
    const results: string[] = [];
    for (const [path, indices] of groups) {
      if (!/\.lsc$/i.test(path)) throw new Error(`Unknown stage '${path}'. Use a Lexurgy .lsc file.`);
      try {
        const { words } = await host.apply(await host.read(path), indices.map(i => text(input[i])));
        if (words.length !== indices.length || words.some(word => typeof word !== "string")) {
          throw new Error(`Expected ${indices.length} text results from Lexurgy.`);
        }
        indices.forEach((index, i) => { results[index] = words[i]; });
      } catch (error) {
        throw new Error(`${path}: ${error instanceof Error ? error.message : error}`);
      }
    }
    return results;
  }

  async function construct(expr: Extract<Expression, { kind: "note" }>, bases?: Note[]): Promise<Note[]> {
    const columns = rows.map(() => new Map<string, string>());
    for (const { field, value } of expr.assignments) {
      const values = await evaluate(value, bases);
      for (const [index, row] of rows.entries()) {
        if (field.owner) await ownerNote(field.owner, row);
        columns[index].set(field.key, text(values[index]));
      }
    }
    return columns.map((fields, i) => (bases?.[i] ?? Note.read("constructor", "")).withFields(fields));
  }

  async function evaluate(expr: Expression, bases?: Note[]): Promise<Value[]> {
    try {
      switch (expr.kind) {
        case "text": return rows.map(() => expr.value);
        case "ref": {
          if (/^\$\d+$/.test(expr.name)) {
            const arg = args[Number(expr.name.slice(1)) - 1];
            if (arg === undefined) throw new Error(`Missing script argument ${expr.name}.`);
            return rows.map(() => arg);
          }
          const result: Note[] = [];
          for (const row of rows) result.push(await readNote(pathFor(expr.name, row)));
          return result;
        }
        case "property": {
          const { owner, key } = expr.field;
          const values: string[] = [];
          for (const [index, row] of rows.entries()) {
            const base = owner ? await ownerNote(owner, row) : bases?.[index];
            if (!base) throw new Error(`:${key} needs a base note.`);
            values.push(base.get(key));
          }
          return values;
        }
        case "note": return await construct(expr);
        case "merge": {
          const left = (await evaluate(expr.left, bases)).map(note);
          const right = (await evaluate(expr.right, bases)).map(note);
          return left.map((item, i) => item.merge(right[i]));
        }
        case "lexer": throw new Error("Pipe text into lexer(...).");
        case "pipe": {
          const input = await evaluate(expr.input, bases);
          const stage = expr.stage;
          if (stage.kind === "note") return await construct(stage, input.map(note));
          if (stage.kind === "lexer") {
            const lex = await dictionary(stage.keys, stage.values);
            return input.map(value => lex(text(value)));
          }
          if (stage.kind !== "ref") throw new Error("Expected a constructor, lexer, print, or .lsc stage.");
          if (stage.name === "print") {
            for (const value of input) output.push(render(value));
            return input;
          }
          return await soundChange(stage.name, input);
        }
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("Line ")) throw error;
      throw new Error(`Line ${expr.line}: ${error instanceof Error ? error.message : error}`);
    }
  }

  for (const { value, destination } of script) {
    rows = expand(value, rows, host.files);
    const results = await evaluate(value);
    if (destination) {
      try {
        if (destination.kind === "file") {
          if (/^\$\d+$/.test(destination.path)) {
            throw new Error(`Cannot write to script argument ${destination.path}.`);
          }
          for (const [index, row] of rows.entries()) {
            const path = pathFor(destination.path, row);
            if (writes.has(path) || pendingProps.has(path)) throw new Error(`Multiple writes to ${path}.`);
            writes.set(path, render(results[index]));
          }
        } else {
          for (const [index, row] of rows.entries()) {
            const path = ownerPath(destination.field.owner, row);
            const key = destination.field.key;
            if (writes.has(path)) throw new Error(`Multiple writes to ${path}.`);
            let fields = pendingProps.get(path);
            if (!fields) {
              fields = new Map();
              pendingProps.set(path, fields);
            }
            if (fields.has(key)) throw new Error(`Multiple writes to ${path}:${key}.`);
            fields.set(key, text(results[index]));
          }
        }
      } catch (error) {
        if (error instanceof Error && error.message.startsWith("Line ")) throw error;
        throw new Error(`Line ${destination.line}: ${error instanceof Error ? error.message : error}`);
      }
    } else if (!(value.kind === "pipe" && value.stage.kind === "ref" && value.stage.name === "print")) {
      for (const result of results) output.push(render(result));
    }
    rows = carryNamed(rows);
  }
  for (const [path, fields] of pendingProps) {
    const base = fileSet.has(path) ? await readNote(path) : Note.read(path, "");
    writes.set(path, base.withFields(fields).render());
  }
  return { writes, output };
}
