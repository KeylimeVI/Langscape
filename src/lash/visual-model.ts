import { formatLashToken } from "./autocomplete";
import { parseLash, type Destination, type Expression, type Field, type Pipeline } from "./parser";

export type FlowType = "none" | "note" | "text" | "any";

export type VisualMiniSource =
  | { kind: "base-property"; property: string }
  | { kind: "text"; value: string }
  | { kind: "arg"; index: number }
  | { kind: "file-property"; targetKind: "file" | "binding"; target: string; property: string }
  | { kind: "lash-call"; script: string }
  | { kind: "raw"; code: string };

export type VisualMiniStage =
  | { id: string; kind: "lsc"; file: string }
  | { id: string; kind: "lexer"; folder: string; keyProperty: string; valueProperty: string }
  | { id: string; kind: "lash"; script: string }
  | { id: string; kind: "print" }
  | { id: string; kind: "raw"; code: string };

export interface VisualMiniExpr {
  source: VisualMiniSource;
  stages: VisualMiniStage[];
}

export type VisualPropertyDestination =
  | { kind: "property"; property: string }
  | { kind: "same" };

/** Recursive inner pipeline inside a note C-block: source -> stages -> destination. */
export interface VisualPropertyFlow {
  id: string;
  source: VisualMiniSource | null;
  stages: VisualMiniStage[];
  destination: VisualPropertyDestination | null;
}

export type VisualSource =
  | { kind: "folder-notes"; folder: string; binding: string }
  | { kind: "file"; path: string }
  | {
      kind: "property";
      targetKind: "folder" | "file" | "binding";
      target: string;
      binding: string;
      property: string;
    }
  | { kind: "binding"; name: string }
  | { kind: "new-note"; flows: VisualPropertyFlow[] }
  | { kind: "text"; value: string }
  | { kind: "arg"; index: number }
  | { kind: "lash-call"; script: string; args: VisualMiniExpr[] }
  | { kind: "raw"; code: string };

export type VisualStep =
  | { id: string; kind: "select-property"; property: string }
  | {
      id: string;
      kind: "update-properties";
      mode: "pipe" | "merge";
      owner?: string;
      flows: VisualPropertyFlow[];
    }
  | {
      id: string;
      kind: "merge-note";
      targetKind: "file" | "folder" | "binding" | "raw";
      target: string;
      binding: string;
    }
  | { id: string; kind: "lsc"; file: string }
  | { id: string; kind: "lexer"; folder: string; keyProperty: string; valueProperty: string }
  | { id: string; kind: "lash"; script: string; args: VisualMiniExpr[] }
  | { id: string; kind: "print" }
  | { id: string; kind: "raw-stage"; op: ">" | "+"; code: string };

export type VisualDestination =
  | { kind: "in-place" }
  | { kind: "folder-notes"; folder: string; binding: string }
  | { kind: "file"; path: string }
  | {
      kind: "property";
      targetKind: "folder" | "file" | "binding";
      target: string;
      binding: string;
      property: string;
    }
  | { kind: "raw"; code: string };

export interface VisualPipeline {
  id: string;
  source: VisualSource | null;
  steps: VisualStep[];
  destination: VisualDestination | null;
}

export interface VisualScript {
  pipelines: VisualPipeline[];
}

export type NextStepCategory = "transform" | "save";

export type NextStepActionId =
  | "select-property"
  | "update-properties"
  | "merge-note"
  | "lsc"
  | "lexer"
  | "lash"
  | "print"
  | "dest-in-place"
  | "dest-folder"
  | "dest-file"
  | "dest-property";

export type NextPropertyActionId =
  | "lsc"
  | "lexer"
  | "lash"
  | "dest-property"
  | "dest-same";

export interface NextStepOption {
  id: NextStepActionId;
  category: NextStepCategory;
  icon: string;
  labelKey:
    | "lash.visual.step.selectProperty"
    | "lash.visual.step.updateProperties"
    | "lash.visual.step.mergeNote"
    | "lash.visual.step.lsc"
    | "lash.visual.step.lexer"
    | "lash.visual.step.lash"
    | "lash.visual.step.print"
    | "lash.visual.dest.inPlace"
    | "lash.visual.dest.folder"
    | "lash.visual.dest.file"
    | "lash.visual.dest.property";
}

export interface NextPropertyOption {
  id: NextPropertyActionId;
  category: NextStepCategory;
  icon: string;
  labelKey:
    | "lash.visual.step.lsc"
    | "lash.visual.step.lexer"
    | "lash.visual.step.lash"
    | "lash.visual.dest.property"
    | "lash.visual.dest.sameProperty";
}

export interface VisualCompileResult {
  source: string;
  incomplete: string[];
  pipelineSources: Array<{ code: string; incomplete: string | null }>;
}

let idCounter = 0;

export function nextVisualId(prefix = "v"): string {
  return `${prefix}${++idCounter}`;
}

export function createEmptyPipeline(): VisualPipeline {
  return {
    id: nextVisualId("p"),
    source: null,
    steps: [],
    destination: null,
  };
}

export function createEmptyPropertyFlow(): VisualPropertyFlow {
  return {
    id: nextVisualId("pf"),
    source: null,
    stages: [],
    destination: null,
  };
}

export function normalizeBindingName(raw: string): string {
  const trimmed = raw.trim();
  if (!trimmed || trimmed === "*") return "*";
  const withoutDollar = trimmed.startsWith("$") ? trimmed.slice(1) : trimmed;
  const cleaned = withoutDollar.replace(/[^a-zA-Z0-9_]/g, "");
  if (!cleaned || !/^[a-zA-Z_]/.test(cleaned)) return "*";
  return `$${cleaned}`;
}

const FOLDER_NOTE_PATTERN = /^(?:(.+)\/)?(\*|\$[a-zA-Z_][a-zA-Z_0-9]*)\.md$/i;
const NAMED_VAR_EXACT = /^\$[a-zA-Z_][a-zA-Z_0-9]*$/;
const POSITIONAL_ARG_EXACT = /^\$(\d+)$/;

export function parseFolderNotePattern(path: string): { folder: string; binding: string } | null {
  const match = FOLDER_NOTE_PATTERN.exec(path);
  if (!match) return null;
  const folder = match[1] ?? "/";
  if (/[$*]/.test(folder)) return null;
  return { folder, binding: match[2] };
}

export function buildFolderNotePattern(folder: string, binding: string): string {
  const cleanBinding = normalizeBindingName(binding);
  if (folder.trim() === "/") return `${cleanBinding}.md`;
  const cleanFolder = folder.replace(/^\/+|\/+$/g, "");
  return cleanFolder ? `${cleanFolder}/${cleanBinding}.md` : `${cleanBinding}.md`;
}

/** Compute the value type carried by a pipeline after `stepCount` steps (defaults to all steps). */
export function getPipelineFlowType(
  pipeline: VisualPipeline,
  stepCount = pipeline.steps.length
): FlowType {
  if (!pipeline.source) return "none";
  let current: FlowType;
  switch (pipeline.source.kind) {
    case "folder-notes":
    case "file":
    case "binding":
    case "new-note":
      current = "note";
      break;
    case "property":
    case "text":
    case "arg":
      current = "text";
      break;
    case "lash-call":
    case "raw":
      current = "any";
      break;
  }
  const limit = Math.min(stepCount, pipeline.steps.length);
  for (let i = 0; i < limit; i++) {
    const step = pipeline.steps[i];
    switch (step.kind) {
      case "select-property":
      case "lsc":
      case "lexer":
        current = "text";
        break;
      case "update-properties":
      case "merge-note":
        current = "note";
        break;
      case "lash":
      case "raw-stage":
        current = "any";
        break;
      case "print":
        break;
    }
  }
  return current;
}

/** Whether the pipeline's starting source is a vault note/folder/property that can be updated in place. */
export function canUpdateInPlace(pipeline: VisualPipeline): boolean {
  if (!pipeline.source) return false;
  switch (pipeline.source.kind) {
    case "folder-notes":
    case "file":
    case "property":
    case "binding":
      return true;
    default:
      return false;
  }
}

/** Whether this pipeline processes a batch of multiple notes from a folder. */
export function isFolderBatchPipeline(pipeline: VisualPipeline): boolean {
  if (!pipeline.source) return false;
  if (pipeline.source.kind === "folder-notes" || pipeline.source.kind === "binding") return true;
  if (pipeline.source.kind === "property" && pipeline.source.targetKind !== "file") return true;
  return pipeline.steps.some((step) => step.kind === "merge-note" && step.targetKind === "folder");
}

/** Named or anonymous bindings available inside this pipeline. */
export function getAvailableBindingsForPipeline(
  pipeline: VisualPipeline,
  priorBindings: readonly string[]
): string[] {
  const bindings: string[] = [];
  const add = (name: string) => {
    if (name && !bindings.includes(name)) bindings.push(name);
  };
  if (pipeline.source?.kind === "folder-notes") {
    add(normalizeBindingName(pipeline.source.binding));
  } else if (pipeline.source?.kind === "property" && pipeline.source.targetKind === "folder") {
    add(normalizeBindingName(pipeline.source.binding));
  }
  for (const step of pipeline.steps) {
    if (step.kind === "merge-note" && step.targetKind === "folder") {
      add(normalizeBindingName(step.binding));
    }
  }
  for (const name of priorBindings) add(name);
  return bindings;
}

/** Named bindings ($name, excluding *) declared by pipelines strictly before `pipelineIndex`. */
export function getDeclaredBindingsBefore(script: VisualScript, pipelineIndex: number): string[] {
  const declared: string[] = [];
  const add = (name: string) => {
    const norm = normalizeBindingName(name);
    if (norm.startsWith("$") && !declared.includes(norm)) declared.push(norm);
  };
  for (let i = 0; i < Math.min(pipelineIndex, script.pipelines.length); i++) {
    const p = script.pipelines[i];
    if (p.source?.kind === "folder-notes") add(p.source.binding);
    if (p.source?.kind === "property" && p.source.targetKind === "folder") add(p.source.binding);
    for (const step of p.steps) {
      if (step.kind === "merge-note" && step.targetKind === "folder") add(step.binding);
    }
  }
  return declared;
}

function propertyFlowTargetName(flow: VisualPropertyFlow): string | null {
  if (!flow.destination) return null;
  if (flow.destination.kind === "property") {
    return flow.destination.property.trim() || null;
  }
  return flow.source?.kind === "base-property" ? flow.source.property.trim() || null : null;
}

/** Properties created or updated by earlier pipelines, for surfacing as suggestions in later pipelines. */
export function getVirtualPropertiesBefore(script: VisualScript, pipelineIndex: number): string[] {
  const props = new Set<string>();
  const addFlow = (flow: VisualPropertyFlow) => {
    const name = propertyFlowTargetName(flow);
    if (name) props.add(name);
  };
  for (let i = 0; i < Math.min(pipelineIndex, script.pipelines.length); i++) {
    const p = script.pipelines[i];
    if (p.source?.kind === "new-note") {
      for (const f of p.source.flows) addFlow(f);
    }
    for (const step of p.steps) {
      if (step.kind === "update-properties") {
        for (const f of step.flows) addFlow(f);
      }
    }
    if (p.destination?.kind === "property" && p.destination.property.trim()) {
      props.add(p.destination.property.trim());
    }
  }
  return [...props].sort((a, b) => a.localeCompare(b));
}

/**
 * Progressive disclosure for an outer pipeline: compute ONLY the focused, valid next actions
 * given its current source, steps, value type, and whether it is a folder batch.
 */
export function getNextStepOptions(
  pipeline: VisualPipeline,
  priorBindings: readonly string[]
): NextStepOption[] {
  if (!pipeline.source || pipeline.destination) return [];
  const flow = getPipelineFlowType(pipeline);
  const options: NextStepOption[] = [];

  if (flow === "note" || flow === "any") {
    options.push({
      id: "update-properties",
      category: "transform",
      icon: "sliders-horizontal",
      labelKey: "lash.visual.step.updateProperties",
    });
    if (
      pipeline.steps.length === 0 &&
      (pipeline.source.kind === "folder-notes" ||
        pipeline.source.kind === "file" ||
        pipeline.source.kind === "binding")
    ) {
      options.push({
        id: "select-property",
        category: "transform",
        icon: "tag",
        labelKey: "lash.visual.step.selectProperty",
      });
    }
  }

  if (flow === "text" || flow === "any") {
    options.push(
      {
        id: "lsc",
        category: "transform",
        icon: "file-code",
        labelKey: "lash.visual.step.lsc",
      },
      {
        id: "lexer",
        category: "transform",
        icon: "book-open",
        labelKey: "lash.visual.step.lexer",
      }
    );
  }

  options.push({
    id: "lash",
    category: "transform",
    icon: "terminal",
    labelKey: "lash.visual.step.lash",
  });

  // Save / terminal options
  const bindings = getAvailableBindingsForPipeline(pipeline, priorBindings);
  const isBatch = isFolderBatchPipeline(pipeline);
  if (canUpdateInPlace(pipeline)) {
    options.push({
      id: "dest-in-place",
      category: "save",
      icon: "refresh-cw",
      labelKey: "lash.visual.dest.inPlace",
    });
  }
  if (bindings.length > 0) {
    options.push({
      id: "dest-folder",
      category: "save",
      icon: "folder-output",
      labelKey: "lash.visual.dest.folder",
    });
  }
  if (!isBatch) {
    options.push({
      id: "dest-file",
      category: "save",
      icon: "file-output",
      labelKey: "lash.visual.dest.file",
    });
  }
  if (flow === "text" || flow === "any") {
    options.push({
      id: "dest-property",
      category: "save",
      icon: "tag",
      labelKey: "lash.visual.dest.property",
    });
  }

  return options;
}

/**
 * Progressive disclosure for an inner property flow inside an Edit-note C-block:
 * mirrors the exact same Transform | Save pattern recursively!
 */
export function getNextPropertyStepOptions(flow: VisualPropertyFlow): NextPropertyOption[] {
  if (!flow.source || flow.destination) return [];
  const options: NextPropertyOption[] = [
    { id: "lsc", category: "transform", icon: "file-code", labelKey: "lash.visual.step.lsc" },
    { id: "lexer", category: "transform", icon: "book-open", labelKey: "lash.visual.step.lexer" },
    { id: "lash", category: "transform", icon: "terminal", labelKey: "lash.visual.step.lash" },
    {
      id: "dest-property",
      category: "save",
      icon: "tag",
      labelKey: "lash.visual.dest.property",
    },
  ];
  if (flow.source.kind === "base-property" && flow.stages.length > 0) {
    options.push({
      id: "dest-same",
      category: "save",
      icon: "refresh-cw",
      labelKey: "lash.visual.dest.sameProperty",
    });
  }
  return options;
}

// ============================================================================
// AST -> Lash string (used for lossless fallback on exotic sub-expressions)
// ============================================================================

function formatField(field: Field): string {
  const key = formatLashToken(field.key);
  return field.owner ? `${formatLashToken(field.owner)}:${key}` : `:${key}`;
}

export function astExprToLash(expr: Expression): string {
  switch (expr.kind) {
    case "text":
      return JSON.stringify(expr.value);
    case "ref":
      return formatLashToken(expr.name);
    case "property":
      return formatField(expr.field);
    case "lexer":
      return `lexer(${formatField(expr.keys)}, ${formatField(expr.values)})`;
    case "call":
      return `${formatLashToken(expr.callee)}(${expr.args.map(astExprToLash).join(", ")})`;
    case "note": {
      if (!expr.assignments.length) return "{}";
      const lines = expr.assignments.map((a) => `  ${astExprToLash(a.value)} >> ${formatField(a.field)}`);
      return `{\n${lines.join("\n")}\n}`;
    }
    case "merge": {
      const left = expr.left.kind === "pipe" ? `(${astExprToLash(expr.left)})` : astExprToLash(expr.left);
      const right = expr.right.kind === "pipe" ? `(${astExprToLash(expr.right)})` : astExprToLash(expr.right);
      return `${left} + ${right}`;
    }
    case "pipe": {
      const input = astExprToLash(expr.input);
      const stage = expr.stage.kind === "pipe" ? `(${astExprToLash(expr.stage)})` : astExprToLash(expr.stage);
      return `${input} > ${stage}`;
    }
  }
}

// ============================================================================
// Lash source / AST -> VisualScript
// ============================================================================

function parseMiniExpr(expr: Expression, baseOwner?: string): VisualMiniExpr {
  const stages: VisualMiniStage[] = [];
  let cur: Expression = expr;
  while (cur.kind === "pipe") {
    const st = cur.stage;
    if (st.kind === "ref" && st.name === "print") {
      stages.unshift({ id: nextVisualId("ms"), kind: "print" });
    } else if (st.kind === "ref" && /\.lsc$/i.test(st.name)) {
      stages.unshift({ id: nextVisualId("ms"), kind: "lsc", file: st.name });
    } else if (st.kind === "ref" && /\.lash$/i.test(st.name)) {
      stages.unshift({ id: nextVisualId("ms"), kind: "lash", script: st.name });
    } else if (st.kind === "lexer") {
      stages.unshift({
        id: nextVisualId("ms"),
        kind: "lexer",
        folder: st.keys.owner,
        keyProperty: st.keys.key,
        valueProperty: st.values.key,
      });
    } else {
      stages.unshift({ id: nextVisualId("ms"), kind: "raw", code: astExprToLash(st) });
    }
    cur = cur.input;
  }

  let source: VisualMiniSource;
  if (cur.kind === "text") {
    source = { kind: "text", value: cur.value };
  } else if (cur.kind === "ref" && POSITIONAL_ARG_EXACT.test(cur.name)) {
    source = { kind: "arg", index: Number(cur.name.slice(1)) };
  } else if (cur.kind === "property") {
    const owner = cur.field.owner;
    if (!owner || (baseOwner && owner === baseOwner)) {
      source = { kind: "base-property", property: cur.field.key };
    } else if (owner === "*" || NAMED_VAR_EXACT.test(owner)) {
      source = {
        kind: "file-property",
        targetKind: "binding",
        target: owner,
        property: cur.field.key,
      };
    } else {
      source = {
        kind: "file-property",
        targetKind: "file",
        target: owner,
        property: cur.field.key,
      };
    }
  } else if (cur.kind === "call" && cur.args.length === 0 && /\.lash$/i.test(cur.callee)) {
    source = { kind: "lash-call", script: cur.callee };
  } else if (cur.kind === "ref" && /\.lash$/i.test(cur.name)) {
    source = { kind: "lash-call", script: cur.name };
  } else {
    source = { kind: "raw", code: astExprToLash(cur) };
  }

  return { source, stages };
}

function parsePropertyFlows(
  expr: Extract<Expression, { kind: "note" }>,
  baseOwner?: string
): { owner?: string; flows: VisualPropertyFlow[] } {
  const owners = new Set(expr.assignments.map((a) => a.field.owner).filter(Boolean));
  const commonOwner = owners.size === 1 ? [...owners][0] : baseOwner;
  const flows: VisualPropertyFlow[] = expr.assignments.map((a) => {
    const mini = parseMiniExpr(a.value, commonOwner);
    const isSameInPlace =
      mini.source.kind === "base-property" &&
      mini.source.property === a.field.key &&
      mini.stages.length > 0;
    return {
      id: nextVisualId("pf"),
      source: mini.source,
      stages: mini.stages,
      destination: isSameInPlace
        ? { kind: "same" }
        : { kind: "property", property: a.field.key },
    };
  });
  return { owner: owners.size === 1 ? [...owners][0] : undefined, flows };
}

function parseVisualSource(expr: Expression): VisualSource {
  if (expr.kind === "text") return { kind: "text", value: expr.value };
  if (expr.kind === "ref") {
    if (POSITIONAL_ARG_EXACT.test(expr.name)) {
      return { kind: "arg", index: Number(expr.name.slice(1)) };
    }
    if (NAMED_VAR_EXACT.test(expr.name)) {
      return { kind: "binding", name: expr.name };
    }
    if (/\.lash$/i.test(expr.name)) {
      return { kind: "lash-call", script: expr.name, args: [] };
    }
    const folderMatch = parseFolderNotePattern(expr.name);
    if (folderMatch) {
      return { kind: "folder-notes", folder: folderMatch.folder, binding: folderMatch.binding };
    }
    if (!/[$*]/.test(expr.name) && /\.md$/i.test(expr.name)) {
      return { kind: "file", path: expr.name };
    }
    return { kind: "raw", code: astExprToLash(expr) };
  }
  if (expr.kind === "call" && /\.lash$/i.test(expr.callee)) {
    return {
      kind: "lash-call",
      script: expr.callee,
      args: expr.args.map((arg) => parseMiniExpr(arg)),
    };
  }
  if (expr.kind === "property") {
    const { owner, key } = expr.field;
    if (NAMED_VAR_EXACT.test(owner)) {
      return { kind: "property", targetKind: "binding", target: owner, binding: owner, property: key };
    }
    const folderMatch = parseFolderNotePattern(owner);
    if (folderMatch) {
      return {
        kind: "property",
        targetKind: "folder",
        target: folderMatch.folder,
        binding: folderMatch.binding,
        property: key,
      };
    }
    if (owner && !/[$*]/.test(owner)) {
      return { kind: "property", targetKind: "file", target: owner, binding: "*", property: key };
    }
    return { kind: "raw", code: astExprToLash(expr) };
  }
  if (expr.kind === "note") {
    const { flows } = parsePropertyFlows(expr);
    return { kind: "new-note", flows };
  }
  return { kind: "raw", code: astExprToLash(expr) };
}

function sourceOwnerHint(source: VisualSource): string | undefined {
  if (source.kind === "folder-notes") return normalizeBindingName(source.binding);
  if (source.kind === "binding") return source.name;
  if (source.kind === "file") return source.path;
  return undefined;
}

function sourceTargetSpec(
  source: VisualSource,
  steps: readonly VisualStep[]
): { kind: "file"; path: string } | { kind: "property"; owner: string; key: string } | null {
  const firstProp = steps[0]?.kind === "select-property" ? steps[0].property : null;
  if (source.kind === "folder-notes") {
    const path = buildFolderNotePattern(source.folder, source.binding);
    return firstProp ? { kind: "property", owner: path, key: firstProp } : { kind: "file", path };
  }
  if (source.kind === "file") {
    return firstProp
      ? { kind: "property", owner: source.path, key: firstProp }
      : { kind: "file", path: source.path };
  }
  if (source.kind === "binding") {
    return firstProp
      ? { kind: "property", owner: source.name, key: firstProp }
      : { kind: "file", path: source.name };
  }
  if (source.kind === "property") {
    const owner =
      source.targetKind === "folder"
        ? buildFolderNotePattern(source.target, source.binding)
        : source.target;
    return { kind: "property", owner, key: source.property };
  }
  return null;
}

function parseVisualDestination(
  dest: Destination,
  source: VisualSource,
  steps: readonly VisualStep[]
): VisualDestination {
  const srcSpec = sourceTargetSpec(source, steps);
  if (dest.kind === "file") {
    if (srcSpec?.kind === "file" && srcSpec.path === dest.path) {
      return { kind: "in-place" };
    }
    const folderMatch = parseFolderNotePattern(dest.path);
    if (folderMatch) {
      return { kind: "folder-notes", folder: folderMatch.folder, binding: folderMatch.binding };
    }
    if (!/[$*]/.test(dest.path)) {
      return { kind: "file", path: dest.path };
    }
    return { kind: "raw", code: formatLashToken(dest.path) };
  }

  if (
    srcSpec?.kind === "property" &&
    srcSpec.owner === dest.field.owner &&
    srcSpec.key === dest.field.key
  ) {
    return { kind: "in-place" };
  }
  const { owner, key } = dest.field;
  if (NAMED_VAR_EXACT.test(owner) || owner === "*") {
    return { kind: "property", targetKind: "binding", target: owner, binding: owner, property: key };
  }
  const folderMatch = parseFolderNotePattern(owner);
  if (folderMatch) {
    return {
      kind: "property",
      targetKind: "folder",
      target: folderMatch.folder,
      binding: folderMatch.binding,
      property: key,
    };
  }
  if (owner && !/[$*]/.test(owner)) {
    return { kind: "property", targetKind: "file", target: owner, binding: "*", property: key };
  }
  return { kind: "raw", code: formatField(dest.field) };
}

function pipelineAstToVisual(pipeline: Pipeline): VisualPipeline {
  const chain: Array<{ op: ">" | "+"; expr: Expression }> = [];
  let cur: Expression = pipeline.value;
  while (cur.kind === "pipe" || cur.kind === "merge") {
    if (cur.kind === "pipe") {
      chain.unshift({ op: ">", expr: cur.stage });
      cur = cur.input;
    } else {
      chain.unshift({ op: "+", expr: cur.right });
      cur = cur.left;
    }
  }

  const source = parseVisualSource(cur);
  const ownerHint = sourceOwnerHint(source);
  const steps: VisualStep[] = [];

  for (const item of chain) {
    if (item.op === "+") {
      if (item.expr.kind === "note") {
        const { owner, flows } = parsePropertyFlows(item.expr, ownerHint);
        steps.push({
          id: nextVisualId("s"),
          kind: "update-properties",
          mode: "merge",
          owner: owner ?? ownerHint,
          flows,
        });
      } else if (item.expr.kind === "ref") {
        if (NAMED_VAR_EXACT.test(item.expr.name)) {
          steps.push({
            id: nextVisualId("s"),
            kind: "merge-note",
            targetKind: "binding",
            target: item.expr.name,
            binding: item.expr.name,
          });
        } else {
          const folderMatch = parseFolderNotePattern(item.expr.name);
          if (folderMatch) {
            steps.push({
              id: nextVisualId("s"),
              kind: "merge-note",
              targetKind: "folder",
              target: folderMatch.folder,
              binding: folderMatch.binding,
            });
          } else if (!/[$*]/.test(item.expr.name)) {
            steps.push({
              id: nextVisualId("s"),
              kind: "merge-note",
              targetKind: "file",
              target: item.expr.name,
              binding: "*",
            });
          } else {
            steps.push({
              id: nextVisualId("s"),
              kind: "raw-stage",
              op: "+",
              code: astExprToLash(item.expr),
            });
          }
        }
      } else {
        steps.push({
          id: nextVisualId("s"),
          kind: "raw-stage",
          op: "+",
          code: astExprToLash(item.expr),
        });
      }
      continue;
    }

    const stage = item.expr;
    if (stage.kind === "note") {
      const { owner, flows } = parsePropertyFlows(stage);
      steps.push({
        id: nextVisualId("s"),
        kind: "update-properties",
        mode: "pipe",
        owner,
        flows,
      });
    } else if (stage.kind === "lexer") {
      steps.push({
        id: nextVisualId("s"),
        kind: "lexer",
        folder: stage.keys.owner,
        keyProperty: stage.keys.key,
        valueProperty: stage.values.key,
      });
    } else if (stage.kind === "ref" && stage.name === "print") {
      steps.push({ id: nextVisualId("s"), kind: "print" });
    } else if (stage.kind === "ref" && /\.lsc$/i.test(stage.name)) {
      steps.push({ id: nextVisualId("s"), kind: "lsc", file: stage.name });
    } else if (stage.kind === "ref" && /\.lash$/i.test(stage.name)) {
      steps.push({ id: nextVisualId("s"), kind: "lash", script: stage.name, args: [] });
    } else if (stage.kind === "call" && /\.lash$/i.test(stage.callee)) {
      steps.push({
        id: nextVisualId("s"),
        kind: "lash",
        script: stage.callee,
        args: stage.args.map((arg) => parseMiniExpr(arg)),
      });
    } else {
      steps.push({
        id: nextVisualId("s"),
        kind: "raw-stage",
        op: ">",
        code: astExprToLash(stage),
      });
    }
  }

  const destination = pipeline.destination
    ? parseVisualDestination(pipeline.destination, source, steps)
    : null;

  return {
    id: nextVisualId("p"),
    source,
    steps,
    destination,
  };
}

/** Convert Lash source text into an editable VisualScript. Throws if Lash syntax is invalid. */
export function lashToVisual(source: string): VisualScript {
  if (!source.trim()) return { pipelines: [] };
  const ast = parseLash(source);
  return { pipelines: ast.map(pipelineAstToVisual) };
}

// ============================================================================
// VisualScript -> Lash source text (consistently left-to-right!)
// ============================================================================

function compileMiniStages(
  stages: readonly VisualMiniStage[]
): { codes: string[]; incomplete: string | null } {
  const codes: string[] = [];
  for (const stage of stages) {
    switch (stage.kind) {
      case "lsc": {
        const file = stage.file.trim();
        if (!file) return { codes: [], incomplete: "Choose a Lexurgy (.lsc) file." };
        codes.push(formatLashToken(file));
        break;
      }
      case "lexer": {
        const folder = stage.folder.trim();
        const k = stage.keyProperty.trim();
        const v = stage.valueProperty.trim();
        if (!folder) return { codes: [], incomplete: "Choose a dictionary folder." };
        if (!k || !v) return { codes: [], incomplete: "Choose dictionary key and value properties." };
        codes.push(
          `lexer(${formatLashToken(folder)}:${formatLashToken(k)}, ${formatLashToken(folder)}:${formatLashToken(v)})`
        );
        break;
      }
      case "lash": {
        const script = stage.script.trim();
        if (!script) return { codes: [], incomplete: "Choose a Lash (.lash) script." };
        codes.push(formatLashToken(script));
        break;
      }
      case "print":
        codes.push("print");
        break;
      case "raw": {
        const raw = stage.code.trim();
        if (!raw) return { codes: [], incomplete: "Enter a stage." };
        codes.push(raw);
        break;
      }
    }
  }
  return { codes, incomplete: null };
}

function compileMiniSource(
  source: VisualMiniSource,
  implicitOwner?: string
): { code: string; incomplete: string | null } {
  switch (source.kind) {
    case "base-property": {
      const prop = source.property.trim();
      if (!prop) return { code: "", incomplete: "Choose a source property." };
      return {
        code: implicitOwner
          ? `${formatLashToken(implicitOwner)}:${formatLashToken(prop)}`
          : `:${formatLashToken(prop)}`,
        incomplete: null,
      };
    }
    case "text":
      return { code: JSON.stringify(source.value), incomplete: null };
    case "arg": {
      const idx = Math.max(1, Math.floor(source.index || 1));
      return { code: `$${idx}`, incomplete: null };
    }
    case "file-property": {
      const target = source.target.trim();
      const prop = source.property.trim();
      if (!target) return { code: "", incomplete: "Choose a source note." };
      if (!prop) return { code: "", incomplete: "Choose a source property." };
      return { code: `${formatLashToken(target)}:${formatLashToken(prop)}`, incomplete: null };
    }
    case "lash-call": {
      const script = source.script.trim();
      if (!script) return { code: "", incomplete: "Choose a Lash script." };
      return { code: formatLashToken(script), incomplete: null };
    }
    case "raw": {
      const raw = source.code.trim();
      if (!raw) return { code: "", incomplete: "Enter an expression." };
      return { code: raw, incomplete: null };
    }
  }
}

function compileMiniExpr(
  expr: VisualMiniExpr,
  implicitOwner?: string
): { code: string; incomplete: string | null } {
  const src = compileMiniSource(expr.source, implicitOwner);
  if (src.incomplete) return { code: "", incomplete: src.incomplete };
  const stages = compileMiniStages(expr.stages);
  if (stages.incomplete) return { code: "", incomplete: stages.incomplete };
  const code = stages.codes.length ? `${src.code} > ${stages.codes.join(" > ")}` : src.code;
  return { code, incomplete: null };
}

function compileConstructor(
  flows: readonly VisualPropertyFlow[],
  owner?: string
): { code: string; incomplete: string | null } {
  if (!flows.length) {
    return { code: "", incomplete: "Add at least one property step." };
  }
  const lines: string[] = [];
  for (const flow of flows) {
    if (!flow.source) {
      return { code: "", incomplete: "Choose a starting input inside Edit each note." };
    }
    const src = compileMiniSource(flow.source, owner);
    if (src.incomplete) return { code: "", incomplete: src.incomplete };
    const stages = compileMiniStages(flow.stages);
    if (stages.incomplete) return { code: "", incomplete: stages.incomplete };
    if (!flow.destination) {
      return { code: "", incomplete: "Choose a destination property." };
    }
    if (flow.destination.kind === "same") {
      if (flow.source.kind !== "base-property") {
        return { code: "", incomplete: "Choose a destination property." };
      }
      if (stages.codes.length) {
        lines.push(`  ${src.code} ><< ${stages.codes.join(" > ")}`);
      } else {
        lines.push(`  ${src.code} >> ${src.code}`);
      }
    } else {
      const targetProp = flow.destination.property.trim();
      if (!targetProp) return { code: "", incomplete: "Choose a destination property." };
      const rhs = owner
        ? `${formatLashToken(owner)}:${formatLashToken(targetProp)}`
        : `:${formatLashToken(targetProp)}`;
      const lhs = stages.codes.length ? `${src.code} > ${stages.codes.join(" > ")}` : src.code;
      lines.push(`  ${lhs} >> ${rhs}`);
    }
  }
  return { code: `{\n${lines.join("\n")}\n}`, incomplete: null };
}

function compilePipeline(pipeline: VisualPipeline): { code: string; incomplete: string | null } {
  if (!pipeline.source) {
    return { code: "", incomplete: "Choose a starting input." };
  }

  let sourceCode = "";
  let inPlaceTarget: string | null = null;
  let sourceHasPipe = false;

  switch (pipeline.source.kind) {
    case "folder-notes": {
      if (!pipeline.source.folder.trim()) return { code: "", incomplete: "Choose a folder." };
      const pattern = buildFolderNotePattern(pipeline.source.folder, pipeline.source.binding);
      sourceCode = formatLashToken(pattern);
      inPlaceTarget = sourceCode;
      break;
    }
    case "file": {
      const path = pipeline.source.path.trim();
      if (!path) return { code: "", incomplete: "Choose a Markdown note." };
      sourceCode = formatLashToken(path);
      inPlaceTarget = sourceCode;
      break;
    }
    case "binding": {
      const name = normalizeBindingName(pipeline.source.name);
      if (name === "*") return { code: "", incomplete: "Choose a named binding." };
      sourceCode = name;
      inPlaceTarget = name;
      break;
    }
    case "property": {
      const prop = pipeline.source.property.trim();
      let ownerToken = "";
      if (pipeline.source.targetKind === "folder") {
        if (!pipeline.source.target.trim()) return { code: "", incomplete: "Choose a folder." };
        ownerToken = formatLashToken(
          buildFolderNotePattern(pipeline.source.target, pipeline.source.binding)
        );
      } else if (pipeline.source.targetKind === "binding") {
        const name = normalizeBindingName(pipeline.source.target);
        if (name === "*") return { code: "", incomplete: "Choose a named binding." };
        ownerToken = name;
      } else {
        const file = pipeline.source.target.trim();
        if (!file) return { code: "", incomplete: "Choose a Markdown note." };
        ownerToken = formatLashToken(file);
      }
      if (!prop) return { code: "", incomplete: "Choose a property name." };
      sourceCode = `${ownerToken}:${formatLashToken(prop)}`;
      inPlaceTarget = sourceCode;
      break;
    }
    case "new-note": {
      const constructed = compileConstructor(pipeline.source.flows);
      if (constructed.incomplete) return { code: "", incomplete: constructed.incomplete };
      sourceCode = constructed.code;
      break;
    }
    case "text":
      sourceCode = JSON.stringify(pipeline.source.value);
      break;
    case "arg": {
      const idx = Math.max(1, Math.floor(pipeline.source.index || 1));
      sourceCode = `$${idx}`;
      break;
    }
    case "lash-call": {
      const script = pipeline.source.script.trim();
      if (!script) return { code: "", incomplete: "Choose a Lash (.lash) script." };
      if (!pipeline.source.args.length) {
        sourceCode = formatLashToken(script);
      } else {
        const compiledArgs: string[] = [];
        for (const arg of pipeline.source.args) {
          const compiled = compileMiniExpr(arg);
          if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
          compiledArgs.push(compiled.code);
        }
        sourceCode = `${formatLashToken(script)}(${compiledArgs.join(", ")})`;
      }
      break;
    }
    case "raw": {
      const raw = pipeline.source.code.trim();
      if (!raw) return { code: "", incomplete: "Enter an input expression." };
      sourceCode = raw;
      break;
    }
  }

  let startStep = 0;
  if (pipeline.steps[0]?.kind === "select-property") {
    const prop = pipeline.steps[0].property.trim();
    if (!prop) return { code: "", incomplete: "Choose a property to read." };
    sourceCode = `${sourceCode}:${formatLashToken(prop)}`;
    if (inPlaceTarget) inPlaceTarget = `${inPlaceTarget}:${formatLashToken(prop)}`;
    startStep = 1;
  }

  const remainingSteps = pipeline.steps.slice(startStep);
  const compiledSteps: Array<{ op: ">" | "+"; code: string }> = [];
  const ownerHint = sourceOwnerHint(pipeline.source);

  for (const step of remainingSteps) {
    switch (step.kind) {
      case "select-property":
        return {
          code: "",
          incomplete: "Pick property can only be placed immediately after a note source.",
        };
      case "update-properties": {
        const useOwner = step.mode === "merge" ? step.owner ?? ownerHint ?? "*" : undefined;
        const constructed = compileConstructor(step.flows, useOwner);
        if (constructed.incomplete) return { code: "", incomplete: constructed.incomplete };
        compiledSteps.push({ op: step.mode === "merge" ? "+" : ">", code: constructed.code });
        break;
      }
      case "merge-note": {
        let right = "";
        if (step.targetKind === "folder") {
          if (!step.target.trim()) return { code: "", incomplete: "Choose a folder to merge." };
          right = formatLashToken(buildFolderNotePattern(step.target, step.binding));
        } else if (step.targetKind === "binding") {
          const name = normalizeBindingName(step.target);
          if (name === "*") return { code: "", incomplete: "Choose a named binding to merge." };
          right = name;
        } else if (step.targetKind === "file") {
          const file = step.target.trim();
          if (!file) return { code: "", incomplete: "Choose a note to merge." };
          right = formatLashToken(file);
        } else {
          const raw = step.target.trim();
          if (!raw) return { code: "", incomplete: "Enter a note expression to merge." };
          right = raw;
        }
        compiledSteps.push({ op: "+", code: right });
        break;
      }
      case "lsc": {
        const file = step.file.trim();
        if (!file) return { code: "", incomplete: "Choose a Lexurgy (.lsc) file." };
        compiledSteps.push({ op: ">", code: formatLashToken(file) });
        break;
      }
      case "lexer": {
        const folder = step.folder.trim();
        const k = step.keyProperty.trim();
        const v = step.valueProperty.trim();
        if (!folder) return { code: "", incomplete: "Choose a dictionary folder." };
        if (!k || !v) return { code: "", incomplete: "Choose dictionary key and value properties." };
        compiledSteps.push({
          op: ">",
          code: `lexer(${formatLashToken(folder)}:${formatLashToken(k)}, ${formatLashToken(folder)}:${formatLashToken(v)})`,
        });
        break;
      }
      case "lash": {
        const script = step.script.trim();
        if (!script) return { code: "", incomplete: "Choose a Lash (.lash) script." };
        if (!step.args.length) {
          compiledSteps.push({ op: ">", code: formatLashToken(script) });
        } else {
          const argCodes: string[] = [];
          for (const arg of step.args) {
            const compiled = compileMiniExpr(arg);
            if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
            argCodes.push(compiled.code);
          }
          compiledSteps.push({
            op: ">",
            code: `${formatLashToken(script)}(${argCodes.join(", ")})`,
          });
        }
        break;
      }
      case "print":
        compiledSteps.push({ op: ">", code: "print" });
        break;
      case "raw-stage": {
        const raw = step.code.trim();
        if (!raw) return { code: "", incomplete: "Enter a stage expression." };
        compiledSteps.push({ op: step.op, code: raw });
        break;
      }
    }
  }

  if (
    pipeline.destination?.kind === "in-place" &&
    inPlaceTarget &&
    compiledSteps.length > 0 &&
    compiledSteps.every((s) => s.op === ">")
  ) {
    const chain = compiledSteps.map((s) => s.code).join(" > ");
    return { code: `${inPlaceTarget} ><< ${chain}`, incomplete: null };
  }

  let exprCode = sourceCode;
  for (const step of compiledSteps) {
    if (step.op === "+") {
      if (sourceHasPipe) {
        exprCode = `(${exprCode})`;
        sourceHasPipe = false;
      }
      exprCode = `${exprCode} + ${step.code}`;
    } else {
      exprCode = `${exprCode} > ${step.code}`;
      sourceHasPipe = true;
    }
  }

  if (!pipeline.destination) {
    return { code: exprCode, incomplete: null };
  }

  switch (pipeline.destination.kind) {
    case "in-place": {
      if (!inPlaceTarget) {
        return { code: "", incomplete: "Current source cannot be updated in place." };
      }
      return { code: `${exprCode} >> ${inPlaceTarget}`, incomplete: null };
    }
    case "folder-notes": {
      if (!pipeline.destination.folder.trim()) {
        return { code: "", incomplete: "Choose an output folder." };
      }
      const pattern = buildFolderNotePattern(
        pipeline.destination.folder,
        pipeline.destination.binding
      );
      return { code: `${exprCode} >> ${formatLashToken(pattern)}`, incomplete: null };
    }
    case "file": {
      const path = pipeline.destination.path.trim();
      if (!path) return { code: "", incomplete: "Choose an output file path." };
      return { code: `${exprCode} >> ${formatLashToken(path)}`, incomplete: null };
    }
    case "property": {
      const prop = pipeline.destination.property.trim();
      let ownerToken = "";
      if (pipeline.destination.targetKind === "folder") {
        if (!pipeline.destination.target.trim()) {
          return { code: "", incomplete: "Choose a destination folder." };
        }
        ownerToken = formatLashToken(
          buildFolderNotePattern(pipeline.destination.target, pipeline.destination.binding)
        );
      } else if (pipeline.destination.targetKind === "binding") {
        ownerToken = normalizeBindingName(pipeline.destination.target);
      } else {
        const file = pipeline.destination.target.trim();
        if (!file) return { code: "", incomplete: "Choose a destination note." };
        ownerToken = formatLashToken(file);
      }
      if (!prop) return { code: "", incomplete: "Choose a destination property name." };
      return {
        code: `${exprCode} >> ${ownerToken}:${formatLashToken(prop)}`,
        incomplete: null,
      };
    }
    case "raw": {
      const raw = pipeline.destination.code.trim();
      if (!raw) return { code: "", incomplete: "Enter a destination path." };
      return { code: `${exprCode} >> ${raw}`, incomplete: null };
    }
  }
}

/** Compile a VisualScript into Lash source code plus per-pipeline completion status. */
export function visualToLash(script: VisualScript): VisualCompileResult {
  const incomplete: string[] = [];
  const pipelineSources: Array<{ code: string; incomplete: string | null }> = [];
  const validCodes: string[] = [];

  for (let i = 0; i < script.pipelines.length; i++) {
    const res = compilePipeline(script.pipelines[i]);
    pipelineSources.push(res);
    if (res.incomplete) {
      incomplete.push(
        script.pipelines.length > 1
          ? `Step ${i + 1}: ${res.incomplete}`
          : res.incomplete
      );
    } else if (res.code) {
      validCodes.push(res.code);
    }
  }

  return {
    source: validCodes.length ? `${validCodes.join("\n\n")}\n` : "",
    incomplete,
    pipelineSources,
  };
}

export interface VisualTemplate {
  id: string;
  titleKey:
    | "lash.visual.template.evolveFolder"
    | "lash.visual.template.transformProperty"
    | "lash.visual.template.glossLexer";
  descKey:
    | "lash.visual.template.evolveFolderDesc"
    | "lash.visual.template.transformPropertyDesc"
    | "lash.visual.template.glossLexerDesc";
  icon: string;
  create: (defaults: {
    folder?: string;
    lscFile?: string;
    property?: string;
  }) => VisualScript;
}

export const VISUAL_TEMPLATES: readonly VisualTemplate[] = [
  {
    id: "evolve-folder",
    titleKey: "lash.visual.template.evolveFolder",
    descKey: "lash.visual.template.evolveFolderDesc",
    icon: "folders",
    create: ({ folder = "Protowords", lscFile = "", property = "proto" }) => ({
      pipelines: [
        {
          id: nextVisualId("p"),
          source: { kind: "folder-notes", folder, binding: "*" },
          steps: [
            {
              id: nextVisualId("s"),
              kind: "update-properties",
              mode: "pipe",
              flows: [
                {
                  id: nextVisualId("pf"),
                  source: { kind: "base-property", property },
                  stages: [{ id: nextVisualId("ms"), kind: "lsc", file: lscFile }],
                  destination: { kind: "property", property: "modern" },
                },
              ],
            },
          ],
          destination:
            folder === "Words"
              ? { kind: "in-place" }
              : { kind: "folder-notes", folder: "Words", binding: "*" },
        },
      ],
    }),
  },
  {
    id: "transform-property",
    titleKey: "lash.visual.template.transformProperty",
    descKey: "lash.visual.template.transformPropertyDesc",
    icon: "refresh-cw",
    create: ({ folder = "Words", lscFile = "", property = "proto" }) => ({
      pipelines: [
        {
          id: nextVisualId("p"),
          source: {
            kind: "property",
            targetKind: "folder",
            target: folder,
            binding: "*",
            property,
          },
          steps: [{ id: nextVisualId("s"), kind: "lsc", file: lscFile }],
          destination: { kind: "in-place" },
        },
      ],
    }),
  },
  {
    id: "gloss-lexer",
    titleKey: "lash.visual.template.glossLexer",
    descKey: "lash.visual.template.glossLexerDesc",
    icon: "book-open",
    create: ({ folder = "Protowords", lscFile = "", property = "word" }) => ({
      pipelines: [
        {
          id: nextVisualId("p"),
          source: { kind: "arg", index: 1 },
          steps: [
            {
              id: nextVisualId("s"),
              kind: "lexer",
              folder,
              keyProperty: "gloss",
              valueProperty: property,
            },
            ...(lscFile ? [{ id: nextVisualId("s"), kind: "lsc" as const, file: lscFile }] : []),
          ],
          destination: null,
        },
      ],
    }),
  },
];
