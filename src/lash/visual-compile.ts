import { formatLashToken } from "./autocomplete";
import { formatLscStage } from "./rules";
import {
  buildFolderNotePattern,
  normalizeBindingName,
  sourceOwnerHint,
  type VisualCompileResult,
  type VisualDestination,
  type VisualMiniExpr,
  type VisualMiniSource,
  type VisualMiniStage,
  type VisualPipeline,
  type VisualPropertyFlow,
  type VisualScript,
  type VisualSource,
} from "./visual-types";

function compileLexerStage(
  folder: string,
  keyProperty: string,
  valueFolder: string | undefined,
  valueProperty: string
): { code: string; incomplete: string | null } {
  const cleanKeyFolder = folder.trim();
  const cleanValFolder = (valueFolder ?? folder).trim();
  const k = keyProperty.trim();
  const v = valueProperty.trim();
  if (!cleanKeyFolder) return { code: "", incomplete: "Choose a dictionary input folder." };
  if (!cleanValFolder) return { code: "", incomplete: "Choose a dictionary output folder." };
  if (!k || !v) return { code: "", incomplete: "Choose dictionary key and value properties." };
  return {
    code: `lexer(${formatLashToken(cleanKeyFolder)}:${formatLashToken(k)}, ${formatLashToken(cleanValFolder)}:${formatLashToken(v)})`,
    incomplete: null,
  };
}

function compileLashCall(
  script: string,
  args: readonly VisualMiniExpr[]
): { code: string; incomplete: string | null } {
  const cleanScript = script.trim();
  if (!cleanScript) return { code: "", incomplete: "Choose a Lash (.lash) script." };
  if (!args.length) return { code: formatLashToken(cleanScript), incomplete: null };
  const compiledArgs: string[] = [];
  for (const arg of args) {
    const compiled = compileMiniExpr(arg);
    if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
    compiledArgs.push(compiled.code);
  }
  return { code: `${formatLashToken(cleanScript)}(${compiledArgs.join(", ")})`, incomplete: null };
}

function compileLscStage(
  file: string,
  disabledRules: readonly string[] | undefined
): { code: string; incomplete: string | null } {
  const cleanFile = file.trim();
  if (!cleanFile) return { code: "", incomplete: "Choose a Lexurgy (.lsc) file." };
  return { code: formatLscStage(cleanFile, disabledRules), incomplete: null };
}

function compileFontStage(name: string): { code: string; incomplete: string | null } {
  const clean = name.trim();
  if (!clean) return { code: "", incomplete: "Choose a font name or nickname." };
  return { code: `font(${JSON.stringify(clean)})`, incomplete: null };
}

function compileTargetOwner(
  targetKind: "folder" | "file" | "binding",
  target: string,
  binding: string,
  labels: { folder: string; file: string; binding?: string }
): { code: string; incomplete: string | null } {
  if (targetKind === "folder") {
    if (!target.trim()) return { code: "", incomplete: labels.folder };
    return { code: formatLashToken(buildFolderNotePattern(target, binding)), incomplete: null };
  }
  if (targetKind === "binding") {
    const name = normalizeBindingName(target);
    if (labels.binding && name === "*") return { code: "", incomplete: labels.binding };
    return { code: name, incomplete: null };
  }
  const file = target.trim();
  if (!file) return { code: "", incomplete: labels.file };
  return { code: formatLashToken(file), incomplete: null };
}

function compileMiniStages(
  stages: readonly VisualMiniStage[]
): { codes: string[]; incomplete: string | null } {
  const codes: string[] = [];
  for (const stage of stages) {
    switch (stage.kind) {
      case "lsc": {
        const compiled = compileLscStage(stage.file, stage.disabledRules);
        if (compiled.incomplete) return { codes: [], incomplete: compiled.incomplete };
        codes.push(compiled.code);
        break;
      }
      case "font": {
        const compiled = compileFontStage(stage.name);
        if (compiled.incomplete) return { codes: [], incomplete: compiled.incomplete };
        codes.push(compiled.code);
        break;
      }
      case "lexer": {
        const compiled = compileLexerStage(
          stage.folder,
          stage.keyProperty,
          stage.valueFolder,
          stage.valueProperty
        );
        if (compiled.incomplete) return { codes: [], incomplete: compiled.incomplete };
        codes.push(compiled.code);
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
    if (!flow.destinations.length) {
      return { code: "", incomplete: "Choose a destination property." };
    }
    let hasSame = false;
    const explicitProps: string[] = [];
    for (const dest of flow.destinations) {
      if (dest.kind === "same") {
        if (flow.source.kind !== "base-property") {
          return { code: "", incomplete: "Choose a destination property." };
        }
        hasSame = true;
      } else {
        const targetProp = dest.property.trim();
        if (!targetProp) return { code: "", incomplete: "Choose a destination property." };
        const rhs = owner
          ? `${formatLashToken(owner)}:${formatLashToken(targetProp)}`
          : `:${formatLashToken(targetProp)}`;
        explicitProps.push(rhs);
      }
    }
    if (hasSame && stages.codes.length) {
      const extra = explicitProps.length ? ` >> ${explicitProps.join(", ")}` : "";
      lines.push(`  ${src.code} ><< ${stages.codes.join(" > ")}${extra}`);
    } else {
      const allTargets = [...(hasSame ? [src.code] : []), ...explicitProps];
      const lhs = stages.codes.length ? `${src.code} > ${stages.codes.join(" > ")}` : src.code;
      lines.push(`  ${lhs} >> ${allTargets.join(", ")}`);
    }
  }
  return { code: `{\n${lines.join("\n")}\n}`, incomplete: null };
}

function compileSingleSource(
  source: VisualSource
): { code: string; inPlaceTarget: string | null; incomplete: string | null } {
  switch (source.kind) {
    case "folder-notes": {
      if (!source.folder.trim()) return { code: "", inPlaceTarget: null, incomplete: "Choose a folder." };
      const pattern = buildFolderNotePattern(source.folder, source.binding);
      const code = formatLashToken(pattern);
      return { code, inPlaceTarget: code, incomplete: null };
    }
    case "file": {
      const path = source.path.trim();
      if (!path) return { code: "", inPlaceTarget: null, incomplete: "Choose a Markdown note." };
      const code = formatLashToken(path);
      return { code, inPlaceTarget: code, incomplete: null };
    }
    case "binding": {
      const name = normalizeBindingName(source.name);
      if (name === "*") return { code: "", inPlaceTarget: null, incomplete: "Choose a named binding." };
      return { code: name, inPlaceTarget: name, incomplete: null };
    }
    case "property": {
      const prop = source.property.trim();
      const owner = compileTargetOwner(source.targetKind, source.target, source.binding, {
        folder: "Choose a folder.",
        file: "Choose a Markdown note.",
        binding: "Choose a named binding.",
      });
      if (owner.incomplete) return { code: "", inPlaceTarget: null, incomplete: owner.incomplete };
      if (!prop) return { code: "", inPlaceTarget: null, incomplete: "Choose a property name." };
      const code = `${owner.code}:${formatLashToken(prop)}`;
      return { code, inPlaceTarget: code, incomplete: null };
    }
    case "new-note": {
      const constructed = compileConstructor(source.flows);
      if (constructed.incomplete) return { code: "", inPlaceTarget: null, incomplete: constructed.incomplete };
      return { code: constructed.code, inPlaceTarget: null, incomplete: null };
    }
    case "text":
      return { code: JSON.stringify(source.value), inPlaceTarget: null, incomplete: null };
    case "arg": {
      const idx = Math.max(1, Math.floor(source.index || 1));
      return { code: `$${idx}`, inPlaceTarget: null, incomplete: null };
    }
    case "lash-call": {
      const compiled = compileLashCall(source.script, source.args);
      if (compiled.incomplete) return { code: "", inPlaceTarget: null, incomplete: compiled.incomplete };
      return { code: compiled.code, inPlaceTarget: null, incomplete: null };
    }
    case "raw": {
      const raw = source.code.trim();
      if (!raw) return { code: "", inPlaceTarget: null, incomplete: "Enter an input expression." };
      return { code: raw, inPlaceTarget: null, incomplete: null };
    }
  }
}

function compileExplicitDestination(
  dest: Exclude<VisualDestination, { kind: "in-place" } | { kind: "print" }>
): { code: string; incomplete: string | null } {
  switch (dest.kind) {
    case "folder-notes": {
      if (!dest.folder.trim()) {
        return { code: "", incomplete: "Choose an output folder." };
      }
      const pattern = buildFolderNotePattern(dest.folder, dest.binding);
      return { code: formatLashToken(pattern), incomplete: null };
    }
    case "file": {
      const path = dest.path.trim();
      if (!path) return { code: "", incomplete: "Choose an output file path." };
      return { code: formatLashToken(path), incomplete: null };
    }
    case "property": {
      const prop = dest.property.trim();
      const owner = compileTargetOwner(dest.targetKind, dest.target, dest.binding, {
        folder: "Choose a destination folder.",
        file: "Choose a destination note.",
      });
      if (owner.incomplete) return { code: "", incomplete: owner.incomplete };
      if (!prop) return { code: "", incomplete: "Choose a destination property name." };
      return { code: `${owner.code}:${formatLashToken(prop)}`, incomplete: null };
    }
    case "raw": {
      const raw = dest.code.trim();
      if (!raw) return { code: "", incomplete: "Enter a destination path." };
      return { code: raw, incomplete: null };
    }
  }
}

function applyStepsToExpression(
  initial: string,
  steps: ReadonlyArray<{ op: ">" | "+"; code: string }>
): string {
  let exprCode = initial;
  let sourceHasPipe = false;
  for (const step of steps) {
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
  return exprCode;
}

function compilePipeline(pipeline: VisualPipeline): { code: string; incomplete: string | null } {
  if (!pipeline.sources.length && !pipeline.steps.length) {
    return { code: "", incomplete: "Choose a starting input." };
  }

  const sourceCodes: string[] = [];
  const inPlaceTargets: Array<string | null> = [];
  let startStep = 0;

  if (pipeline.sources.length === 0) {
    const first = pipeline.steps[0];
    if (first.kind === "lash") {
      const compiled = compileLashCall(first.script, first.args);
      if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
      sourceCodes.push(compiled.code);
      inPlaceTargets.push(null);
      startStep = 1;
    } else if (first.kind === "raw-stage") {
      const raw = first.code.trim();
      if (!raw) return { code: "", incomplete: "Enter a stage expression." };
      sourceCodes.push(raw);
      inPlaceTargets.push(null);
      startStep = 1;
    } else {
      return { code: "", incomplete: "Choose a starting input." };
    }
  } else {
    for (const source of pipeline.sources) {
      const compiled = compileSingleSource(source);
      if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
      sourceCodes.push(compiled.code);
      inPlaceTargets.push(compiled.inPlaceTarget);
    }

    if (pipeline.steps[0]?.kind === "select-property") {
      const prop = pipeline.steps[0].property.trim();
      if (!prop) return { code: "", incomplete: "Choose a property to read." };
      const propToken = formatLashToken(prop);
      for (let i = 0; i < sourceCodes.length; i++) {
        sourceCodes[i] = `${sourceCodes[i]}:${propToken}`;
        if (inPlaceTargets[i]) inPlaceTargets[i] = `${inPlaceTargets[i]}:${propToken}`;
      }
      startStep = 1;
    }
  }

  const remainingSteps = pipeline.steps.slice(startStep);
  const compiledSteps: Array<{ op: ">" | "+"; code: string }> = [];
  const ownerHint = pipeline.sources.length === 1 ? sourceOwnerHint(pipeline.sources[0]) : undefined;

  for (const step of remainingSteps) {
    switch (step.kind) {
      case "select-property":
        return {
          code: "",
          incomplete: "Pick property can only be placed immediately after a note source.",
        };
      case "update-properties": {
        const useMerge = step.mode === "merge" && pipeline.sources.length === 1;
        const useOwner = useMerge ? step.owner ?? ownerHint ?? "*" : undefined;
        const constructed = compileConstructor(step.flows, useOwner);
        if (constructed.incomplete) return { code: "", incomplete: constructed.incomplete };
        compiledSteps.push({ op: useMerge ? "+" : ">", code: constructed.code });
        break;
      }
      case "merge-note": {
        if (step.targetKind === "raw") {
          const raw = step.target.trim();
          if (!raw) return { code: "", incomplete: "Enter a note expression to merge." };
          compiledSteps.push({ op: "+", code: raw });
          break;
        }
        const owner = compileTargetOwner(step.targetKind, step.target, step.binding, {
          folder: "Choose a folder to merge.",
          file: "Choose a note to merge.",
          binding: "Choose a named binding to merge.",
        });
        if (owner.incomplete) return { code: "", incomplete: owner.incomplete };
        compiledSteps.push({ op: "+", code: owner.code });
        break;
      }
      case "lsc": {
        const compiled = compileLscStage(step.file, step.disabledRules);
        if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
        compiledSteps.push({ op: ">", code: compiled.code });
        break;
      }
      case "font": {
        const compiled = compileFontStage(step.name);
        if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
        compiledSteps.push({ op: ">", code: compiled.code });
        break;
      }
      case "lexer": {
        const compiled = compileLexerStage(
          step.folder,
          step.keyProperty,
          step.valueFolder,
          step.valueProperty
        );
        if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
        compiledSteps.push({ op: ">", code: compiled.code });
        break;
      }
      case "lash": {
        const compiled = compileLashCall(step.script, step.args);
        if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
        compiledSteps.push({ op: ">", code: compiled.code });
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

  let hasInPlace = false;
  let hasPrint = false;
  const explicitDestCodes: string[] = [];
  for (const dest of pipeline.destinations) {
    if (dest.kind === "in-place") {
      hasInPlace = true;
    } else if (dest.kind === "print") {
      hasPrint = true;
    } else {
      const compiled = compileExplicitDestination(dest);
      if (compiled.incomplete) return { code: "", incomplete: compiled.incomplete };
      explicitDestCodes.push(compiled.code);
    }
  }

  const effectiveSteps = [...compiledSteps];
  if (
    hasPrint &&
    !(
      effectiveSteps.length > 0 &&
      effectiveSteps[effectiveSteps.length - 1].op === ">" &&
      effectiveSteps[effectiveSteps.length - 1].code === "print"
    )
  ) {
    effectiveSteps.push({ op: ">", code: "print" });
  }

  const lhsSources = sourceCodes.join(", ");

  if (hasInPlace) {
    if (inPlaceTargets.some((t) => !t)) {
      return { code: "", incomplete: "Current source cannot be updated in place." };
    }
    if (effectiveSteps.length > 0 && effectiveSteps.every((s) => s.op === ">")) {
      const chain = effectiveSteps.map((s) => s.code).join(" > ");
      const extra = explicitDestCodes.length ? ` >> ${explicitDestCodes.join(", ")}` : "";
      return { code: `${lhsSources} ><< ${chain}${extra}`, incomplete: null };
    }
    if (sourceCodes.length === 1) {
      const exprCode = applyStepsToExpression(sourceCodes[0], effectiveSteps);
      const targets = [inPlaceTargets[0]!, ...explicitDestCodes];
      return { code: `${exprCode} >> ${targets.join(", ")}`, incomplete: null };
    }
    // Multi-source with `+` merge or no steps and in-place: emit each source line cleanly.
    const lines = sourceCodes.map((srcCode, i) => {
      const exprCode = applyStepsToExpression(srcCode, effectiveSteps);
      const targets = [inPlaceTargets[i]!, ...explicitDestCodes];
      return `${exprCode} >> ${targets.join(", ")}`;
    });
    return { code: lines.join("\n"), incomplete: null };
  }

  const exprCode =
    sourceCodes.length > 1 &&
    effectiveSteps.some(
      (s, idx) => s.op === "+" && idx > 0 && effectiveSteps.slice(0, idx).some((p) => p.op === ">")
    )
      ? sourceCodes
          .map((srcCode) => {
            const perExpr = applyStepsToExpression(srcCode, effectiveSteps);
            return explicitDestCodes.length ? `${perExpr} >> ${explicitDestCodes.join(", ")}` : perExpr;
          })
          .join("\n")
      : (() => {
          const combined = applyStepsToExpression(lhsSources, effectiveSteps);
          return explicitDestCodes.length ? `${combined} >> ${explicitDestCodes.join(", ")}` : combined;
        })();

  return { code: exprCode, incomplete: null };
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
        script.pipelines.length > 1 ? `Step ${i + 1}: ${res.incomplete}` : res.incomplete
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
