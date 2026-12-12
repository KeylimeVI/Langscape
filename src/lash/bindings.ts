import type { Expression } from "./parser";

type Match = { path: string; capture: string };
export type Bindings = Map<string, Match>;
const variable = /\$[a-zA-Z_][a-zA-Z_0-9]*|\*/g;
const hasVariable = /\$[a-zA-Z_][a-zA-Z_0-9]*|\*/;

export function binding(row: Bindings, name: string): Match {
  const found = row.get(name);
  if (!found) throw new Error(`Unbound variable ${name}.`);
  return found;
}

export function pathFor(template: string, row: Bindings): string {
  if (row.has(template)) return binding(row, template).path;
  return template.replace(variable, name => binding(row, name).capture);
}

// Only input paths declare bindings. A destination never enumerates the vault.
function* inputs(expr: Expression): Generator<string> {
  switch (expr.kind) {
    case "ref": if (/\.(md|lsc)$/i.test(expr.name)) yield expr.name; break;
    case "property": {
      const owner = expr.field.owner;
      if (!owner || owner === "*" || /^\$\w+$/.test(owner)) break;
      if (/\.md$/i.test(owner)) yield owner;
      else if (hasVariable.test(owner)) yield `${owner}.md`;
      break;
    }
    case "merge": yield* inputs(expr.left); yield* inputs(expr.right); break;
    case "pipe": yield* inputs(expr.input); yield* inputs(expr.stage); break;
    case "note": for (const assignment of expr.assignments) yield* inputs(assignment.value); break;
  }
}

/** Expand one path component per declaration. Repeated names interpolate, not rebind. */
export function expand(expr: Expression, previous: Bindings[], files: string[]): Bindings[] {
  let rows = previous;
  for (const template of inputs(expr)) {
    const fresh = [...template.matchAll(variable)].filter(match => !rows[0].has(match[0]));
    if (!fresh.length) continue;
    if (fresh.length > 1) throw new Error(`Declare only one new variable per input path: ${template}`);
    const name = fresh[0][0];
    const start = template.slice(0, fresh[0].index);
    const end = template.slice(fresh[0].index! + name.length);
    const next: Bindings[] = [];
    for (const row of rows) {
      const prefix = start.replace(variable, key => binding(row, key).capture);
      const suffix = end.replace(variable, key => binding(row, key).capture);
      const count = next.length;
      for (const path of files) {
        if (!path.startsWith(prefix) || !path.endsWith(suffix)) continue;
        const capture = path.slice(prefix.length, path.length - suffix.length);
        if (!capture || capture.includes("/")) continue;
        next.push(new Map(row).set(name, { path, capture }));
        if (next.length > 50000) throw new Error("Too many Lash matches. Narrow the input patterns.");
      }
      if (next.length === count) throw new Error(`No files match ${template}.`);
    }
    rows = next;
  }
  return rows;
}

/** Anonymous iterations must not multiply the following pipeline. */
export function carryNamed(rows: Bindings[]): Bindings[] {
  if (!rows[0].has("*")) return rows;
  const distinct = new Map<string, Bindings>();
  for (const row of rows) {
    row.delete("*");
    distinct.set(JSON.stringify([...row]), row);
  }
  return [...distinct.values()];
}
