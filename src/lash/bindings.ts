import type { Expression, Pipeline } from "./parser";

export type Match = { path: string; capture: string };
export type Bindings = Map<string, Match>;
export interface Row {
  callId: number;
  bindings: Bindings;
}
export interface BindingGroup {
  vars: Set<string>;
  rows: Row[];
}
export type ArgResolver = (name: string, callId: number) => string;

const bindingVariable = /\$[a-zA-Z_][a-zA-Z_0-9]*|\*/g;
const hasBindingVariable = /\$[a-zA-Z_][a-zA-Z_0-9]*|\*/;
const namedVariable = /\$[a-zA-Z_][a-zA-Z_0-9]*/g;
const anyVariable = /\$\d+|\$[a-zA-Z_][a-zA-Z_0-9]*|\*/g;

export function binding(row: Bindings, name: string): Match {
  const found = row.get(name);
  if (!found) throw new Error(`Unbound variable ${name}.`);
  return found;
}

export function pathFor(
  template: string,
  row: Bindings,
  callId = 0,
  resolveArg?: ArgResolver
): string {
  if (row.has(template)) return binding(row, template).path;
  return template.replace(anyVariable, (name) => {
    if (/^\$\d+$/.test(name)) {
      if (!resolveArg) throw new Error(`Missing script argument ${name}.`);
      return resolveArg(name, callId);
    }
    return binding(row, name).capture;
  });
}

function collectNamedVarsInString(text: string, out: Set<string>): void {
  for (const match of text.matchAll(namedVariable)) out.add(match[0]);
}

function collectNamedVarsInExpr(expr: Expression, out: Set<string>): void {
  switch (expr.kind) {
    case "ref":
      collectNamedVarsInString(expr.name, out);
      break;
    case "call":
      collectNamedVarsInString(expr.callee, out);
      for (const arg of expr.args) collectNamedVarsInExpr(arg, out);
      break;
    case "property":
      collectNamedVarsInString(expr.field.owner, out);
      break;
    case "lexer":
      collectNamedVarsInString(expr.keys.owner, out);
      collectNamedVarsInString(expr.values.owner, out);
      break;
    case "merge":
      collectNamedVarsInExpr(expr.left, out);
      collectNamedVarsInExpr(expr.right, out);
      break;
    case "pipe":
      collectNamedVarsInExpr(expr.input, out);
      collectNamedVarsInExpr(expr.stage, out);
      break;
    case "note":
      for (const assignment of expr.assignments) {
        for (const field of assignment.fields ?? [assignment.field]) {
          collectNamedVarsInString(field.owner, out);
        }
        collectNamedVarsInExpr(assignment.value, out);
      }
      break;
  }
}

function referencedNamedVars(pipeline: Pipeline): Set<string> {
  const out = new Set<string>();
  collectNamedVarsInExpr(pipeline.value, out);
  const destinations = pipeline.destinations ?? (pipeline.destination ? [pipeline.destination] : []);
  for (const dest of destinations) {
    if (dest.kind === "file") {
      collectNamedVarsInString(dest.path, out);
    } else {
      collectNamedVarsInString(dest.field.owner, out);
    }
  }
  return out;
}

// Only input paths declare bindings. A destination never enumerates the vault.
function* inputs(expr: Expression): Generator<string> {
  switch (expr.kind) {
    case "ref":
      if (/\.(md|lsc|lash)$/i.test(expr.name)) yield expr.name;
      break;
    case "call":
      for (const arg of expr.args) yield* inputs(arg);
      if (/\.(lsc|lash)$/i.test(expr.callee)) yield expr.callee;
      break;
    case "property": {
      const owner = expr.field.owner;
      if (!owner || owner === "*" || /^\$\w+$/.test(owner)) break;
      if (/\.md$/i.test(owner)) yield owner;
      else if (hasBindingVariable.test(owner)) yield `${owner}.md`;
      break;
    }
    case "merge":
      yield* inputs(expr.left);
      yield* inputs(expr.right);
      break;
    case "pipe":
      yield* inputs(expr.input);
      yield* inputs(expr.stage);
      break;
    case "note":
      for (const assignment of expr.assignments) yield* inputs(assignment.value);
      break;
  }
}

/** Expand one path component per declaration. Repeated names interpolate, not rebind. */
function expandRows(
  expr: Expression,
  previous: Row[],
  files: string[],
  resolveArg?: ArgResolver
): Row[] {
  let rows = previous;
  for (const template of inputs(expr)) {
    const fresh = [...template.matchAll(bindingVariable)].filter(
      (match) => !rows[0].bindings.has(match[0])
    );
    if (!fresh.length) continue;
    if (fresh.length > 1) {
      throw new Error(`Declare only one new variable per input path: ${template}`);
    }
    const name = fresh[0][0];
    const matchIndex = fresh[0].index;
    const start = template.slice(0, matchIndex);
    const end = template.slice(matchIndex + name.length);
    const next: Row[] = [];
    for (const row of rows) {
      const prefix = pathFor(start, row.bindings, row.callId, resolveArg);
      const suffix = pathFor(end, row.bindings, row.callId, resolveArg);
      const count = next.length;
      for (const path of files) {
        if (!path.startsWith(prefix) || !path.endsWith(suffix)) continue;
        const capture = path.slice(prefix.length, path.length - suffix.length);
        if (!capture || capture.includes("/")) continue;
        next.push({
          callId: row.callId,
          bindings: new Map(row.bindings).set(name, { path, capture }),
        });
        if (next.length > 50000) {
          throw new Error("Too many Lash matches. Narrow the input patterns.");
        }
      }
      if (next.length === count) throw new Error(`No files match ${template}.`);
    }
    rows = next;
  }
  return rows;
}

function rowKey(row: Row, keys?: readonly string[]): string {
  const entries = keys
    ? keys.map((k) => [k, row.bindings.get(k)])
    : [...row.bindings.entries()].sort(([a], [b]) => a.localeCompare(b));
  return JSON.stringify([row.callId, entries]);
}

function projectGroup(group: BindingGroup, neededVars: string[]): Row[] {
  const distinct = new Map<string, Row>();
  for (const row of group.rows) {
    const projected: Bindings = new Map();
    for (const name of neededVars) {
      const value = row.bindings.get(name);
      if (value) projected.set(name, value);
    }
    const candidate: Row = { callId: row.callId, bindings: projected };
    const key = rowKey(candidate, neededVars);
    if (!distinct.has(key)) distinct.set(key, candidate);
  }
  return [...distinct.values()];
}

function joinRowSets(sets: Row[][], invocationCount: number): Row[] {
  if (!sets.length) {
    return Array.from({ length: invocationCount }, (_, callId) => ({
      callId,
      bindings: new Map(),
    }));
  }
  let joined = sets[0];
  for (let i = 1; i < sets.length; i++) {
    const byCallId = new Map<number, Row[]>();
    for (const row of sets[i]) {
      let bucket = byCallId.get(row.callId);
      if (!bucket) {
        bucket = [];
        byCallId.set(row.callId, bucket);
      }
      bucket.push(row);
    }
    const next: Row[] = [];
    for (const left of joined) {
      const rights = byCallId.get(left.callId) ?? [];
      for (const right of rights) {
        const merged = new Map(left.bindings);
        for (const [k, v] of right.bindings) merged.set(k, v);
        next.push({ callId: left.callId, bindings: merged });
        if (next.length > 50000) {
          throw new Error("Too many Lash matches. Narrow the input patterns.");
        }
      }
    }
    joined = next;
  }
  return joined;
}

/** Anonymous iterations must not multiply the following pipeline. */
function carryNamedRows(rows: Row[]): Row[] {
  if (!rows.length || !rows[0].bindings.has("*")) return rows;
  const distinct = new Map<string, Row>();
  for (const row of rows) {
    const next = new Map(row.bindings);
    next.delete("*");
    const candidate: Row = { callId: row.callId, bindings: next };
    const key = rowKey(candidate);
    if (!distinct.has(key)) distinct.set(key, candidate);
  }
  return [...distinct.values()];
}

/**
 * Expand a single pipeline against only the binding groups it actually references,
 * so independent pipelines don't multiply or interfere with one another.
 */
export function expandPipeline(
  pipeline: Pipeline,
  groups: BindingGroup[],
  invocationCount: number,
  files: string[],
  resolveArg?: ArgResolver
): { execRows: Row[]; nextGroups: BindingGroup[] } {
  const used = referencedNamedVars(pipeline);
  const touchedIndices: number[] = [];
  const projectedSets: Row[][] = [];
  const existingVars = new Set<string>();
  for (const [idx, group] of groups.entries()) {
    const needed = [...group.vars].filter((name) => used.has(name));
    if (needed.length) {
      touchedIndices.push(idx);
      projectedSets.push(projectGroup(group, needed));
      for (const name of needed) existingVars.add(name);
    }
  }

  const seedRows = joinRowSets(projectedSets, invocationCount);
  const execRows = expandRows(pipeline.value, seedRows, files, resolveArg);

  const newNamedVars = new Set<string>();
  if (execRows.length) {
    for (const key of execRows[0].bindings.keys()) {
      if (key !== "*" && !existingVars.has(key)) newNamedVars.add(key);
    }
  }
  if (!newNamedVars.size) {
    return { execRows, nextGroups: groups };
  }

  if (!touchedIndices.length) {
    return {
      execRows,
      nextGroups: [...groups, { vars: newNamedVars, rows: carryNamedRows(execRows) }],
    };
  }

  const allTouchedFullyUsed = touchedIndices.every((idx) =>
    [...groups[idx].vars].every((name) => existingVars.has(name))
  );
  const mergedVars = new Set<string>(newNamedVars);
  for (const idx of touchedIndices) {
    for (const name of groups[idx].vars) mergedVars.add(name);
  }
  const mergedRows = allTouchedFullyUsed
    ? carryNamedRows(execRows)
    : carryNamedRows(
        expandRows(
          pipeline.value,
          joinRowSets(
            touchedIndices.map((idx) => groups[idx].rows),
            invocationCount
          ),
          files,
          resolveArg
        )
      );
  const touchedSet = new Set(touchedIndices);
  const nextGroups = groups.filter((_, idx) => !touchedSet.has(idx));
  nextGroups.push({ vars: mergedVars, rows: mergedRows });
  return { execRows, nextGroups };
}
