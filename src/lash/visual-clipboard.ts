import { setIcon } from "obsidian";
import { t } from "../i18n";
import { deepClonePipeline } from "./visual-controls";
import {
  canUpdateInPlace,
  getAvailableBindingsForPipeline,
  getDeclaredBindingsBefore,
  getPipelineFlowType,
  isFolderBatchPipeline,
} from "./visual-model";
import {
  createEmptyPipeline,
  createEmptyPropertyFlow,
  nextVisualId,
  type VisualDestination,
  type VisualMiniSource,
  type VisualMiniStage,
  type VisualPipeline,
  type VisualPropertyDestination,
  type VisualPropertyFlow,
  type VisualScript,
  type VisualSource,
  type VisualStep,
} from "./visual-types";

// ============================================================================
// Selectable Element Keys
// ============================================================================

export function pipelineSelectKey(pipelineId: string): string {
  return `p:${pipelineId}`;
}

export function outerSourceSelectKey(pipelineId: string, index: number): string {
  return `os:${pipelineId}:${index}`;
}

export function outerStepSelectKey(pipelineId: string, index: number): string {
  return `ost:${pipelineId}:${index}`;
}

export function outerDestSelectKey(pipelineId: string, index: number): string {
  return `od:${pipelineId}:${index}`;
}

export function innerFlowSelectKey(pipelineId: string, stepIndex: number, flowId: string): string {
  return `if:${pipelineId}:${stepIndex}:${flowId}`;
}

export function innerSourceSelectKey(pipelineId: string, stepIndex: number, flowId: string): string {
  return `is:${pipelineId}:${stepIndex}:${flowId}`;
}

export function innerStageSelectKey(
  pipelineId: string,
  stepIndex: number,
  flowId: string,
  stageIndex: number
): string {
  return `ist:${pipelineId}:${stepIndex}:${flowId}:${stageIndex}`;
}

export function innerDestSelectKey(
  pipelineId: string,
  stepIndex: number,
  flowId: string,
  destIndex: number
): string {
  return `id:${pipelineId}:${stepIndex}:${flowId}:${destIndex}`;
}

// ============================================================================
// Clipboard Payload & Drop Target Types
// ============================================================================

export type VisualClipboardPayload =
  | { kind: "pipelines"; items: VisualPipeline[] }
  | { kind: "outer-sources"; items: VisualSource[] }
  | { kind: "outer-steps"; items: VisualStep[] }
  | { kind: "outer-dests"; items: VisualDestination[] }
  | { kind: "inner-flows"; items: VisualPropertyFlow[] }
  | { kind: "inner-sources"; items: VisualMiniSource[] }
  | { kind: "inner-stages"; items: VisualMiniStage[] }
  | { kind: "inner-dests"; items: VisualPropertyDestination[] }
  | {
      kind: "inner-mixed";
      flows: VisualPropertyFlow[];
      sources: VisualMiniSource[];
      stages: VisualMiniStage[];
      dests: VisualPropertyDestination[];
    }
  | {
      kind: "mixed";
      pipelines: VisualPipeline[];
      outerSources: VisualSource[];
      outerSteps: VisualStep[];
      outerDests: VisualDestination[];
      innerFlows: VisualPropertyFlow[];
      innerSources: VisualMiniSource[];
      innerStages: VisualMiniStage[];
      innerDests: VisualPropertyDestination[];
    };

export type VisualDropTarget =
  | { kind: "pipeline-list"; index: number }
  | { kind: "pipeline-merge"; pipelineId: string }
  | { kind: "outer-sources"; pipelineId: string; index: number }
  | { kind: "outer-steps"; pipelineId: string; index: number }
  | { kind: "outer-dests"; pipelineId: string; index: number }
  | { kind: "inner-flows"; pipelineId: string; stepIndex: number; index: number }
  | { kind: "inner-source"; pipelineId: string; stepIndex: number; flowId: string }
  | { kind: "inner-stages"; pipelineId: string; stepIndex: number; flowId: string; index: number }
  | { kind: "inner-dests"; pipelineId: string; stepIndex: number; flowId: string; index: number };

// ============================================================================
// Deep Clone & Conversion Helpers
// ============================================================================

function cloneJson<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T;
}

function clonePropertyFlow(flow: VisualPropertyFlow): VisualPropertyFlow {
  const copy = cloneJson(flow);
  copy.id = nextVisualId("pf");
  for (const st of copy.stages) st.id = nextVisualId("ms");
  return copy;
}

function cloneStep(step: VisualStep): VisualStep {
  const copy = cloneJson(step);
  copy.id = nextVisualId("s");
  if (copy.kind === "update-properties") {
    for (const f of copy.flows) {
      f.id = nextVisualId("pf");
      for (const st of f.stages) st.id = nextVisualId("ms");
    }
  }
  return copy;
}

function cloneSource(source: VisualSource): VisualSource {
  const copy = cloneJson(source);
  if (copy.kind === "new-note") {
    for (const f of copy.flows) {
      f.id = nextVisualId("pf");
      for (const st of f.stages) st.id = nextVisualId("ms");
    }
  }
  return copy;
}

function cloneMiniStage(stage: VisualMiniStage): VisualMiniStage {
  const copy = cloneJson(stage);
  copy.id = nextVisualId("ms");
  return copy;
}

export function stepToMiniStage(step: VisualStep): VisualMiniStage | null {
  switch (step.kind) {
    case "lsc":
      return {
        id: nextVisualId("ms"),
        kind: "lsc",
        file: step.file,
        ...(step.disabledRules?.length ? { disabledRules: [...step.disabledRules] } : {}),
      };
    case "font":
      return { id: nextVisualId("ms"), kind: "font", name: step.name };
    case "lexer":
      return {
        id: nextVisualId("ms"),
        kind: "lexer",
        folder: step.folder,
        keyProperty: step.keyProperty,
        valueFolder: step.valueFolder,
        valueProperty: step.valueProperty,
      };
    case "lash":
      if (step.args.length > 0) return null;
      return { id: nextVisualId("ms"), kind: "lash", script: step.script };
    case "print":
      return { id: nextVisualId("ms"), kind: "print" };
    case "raw-stage":
      return step.op === ">" ? { id: nextVisualId("ms"), kind: "raw", code: step.code } : null;
    default:
      return null;
  }
}

export function miniStageToStep(stage: VisualMiniStage): VisualStep {
  switch (stage.kind) {
    case "lsc":
      return {
        id: nextVisualId("s"),
        kind: "lsc",
        file: stage.file,
        ...(stage.disabledRules?.length ? { disabledRules: [...stage.disabledRules] } : {}),
      };
    case "font":
      return { id: nextVisualId("s"), kind: "font", name: stage.name };
    case "lexer":
      return {
        id: nextVisualId("s"),
        kind: "lexer",
        folder: stage.folder,
        keyProperty: stage.keyProperty,
        valueFolder: stage.valueFolder,
        valueProperty: stage.valueProperty,
      };
    case "lash":
      return { id: nextVisualId("s"), kind: "lash", script: stage.script, args: [] };
    case "print":
      return { id: nextVisualId("s"), kind: "print" };
    case "raw":
      return { id: nextVisualId("s"), kind: "raw-stage", op: ">", code: stage.code };
  }
}

export function miniSourceToOuterSource(source: VisualMiniSource): VisualSource | null {
  switch (source.kind) {
    case "text":
      return { kind: "text", value: source.value };
    case "arg":
      return { kind: "arg", index: source.index };
    case "file-property":
      return {
        kind: "property",
        targetKind: source.targetKind,
        target: source.target,
        binding: source.targetKind === "binding" ? source.target : "*",
        property: source.property,
      };
    case "raw":
      return { kind: "raw", code: source.code };
    default:
      return null;
  }
}

export function outerSourceToMiniSource(source: VisualSource): VisualMiniSource | null {
  switch (source.kind) {
    case "text":
      return { kind: "text", value: source.value };
    case "arg":
      return { kind: "arg", index: source.index };
    case "property":
      if (source.targetKind === "file" || source.targetKind === "binding") {
        return {
          kind: "file-property",
          targetKind: source.targetKind,
          target: source.target,
          property: source.property,
        };
      }
      return null;
    case "raw":
      return { kind: "raw", code: source.code };
    default:
      return null;
  }
}

function isStandaloneStep(step: VisualStep): boolean {
  return step.kind === "lash" || step.kind === "raw-stage";
}

function findFlowsOwner(
  script: VisualScript,
  pipelineId: string,
  stepIndex: number
): VisualPropertyFlow[] | null {
  const pipeline = script.pipelines.find((p) => p.id === pipelineId);
  if (!pipeline) return null;
  if (stepIndex === -1) {
    const src = pipeline.sources[0];
    return src?.kind === "new-note" ? src.flows : null;
  }
  const step = pipeline.steps[stepIndex];
  return step?.kind === "update-properties" ? step.flows : null;
}

// ============================================================================
// Build Clipboard from Selected Keys
// ============================================================================

export function buildClipboardFromSelection(
  script: VisualScript,
  selectedKeys: ReadonlySet<string>
): VisualClipboardPayload | null {
  if (!selectedKeys.size) return null;

  const pipelines: VisualPipeline[] = [];
  const outerSources: VisualSource[] = [];
  const outerSteps: VisualStep[] = [];
  const outerDests: VisualDestination[] = [];
  const innerFlows: VisualPropertyFlow[] = [];
  const innerSources: VisualMiniSource[] = [];
  const innerStages: VisualMiniStage[] = [];
  const innerDests: VisualPropertyDestination[] = [];

  const collectFlows = (pipelineId: string, stepIndex: number, flows: readonly VisualPropertyFlow[]) => {
    for (const flow of flows) {
      if (selectedKeys.has(innerFlowSelectKey(pipelineId, stepIndex, flow.id))) {
        innerFlows.push(clonePropertyFlow(flow));
        continue;
      }
      if (flow.source && selectedKeys.has(innerSourceSelectKey(pipelineId, stepIndex, flow.id))) {
        innerSources.push(cloneJson(flow.source));
      }
      flow.stages.forEach((st, stIdx) => {
        if (selectedKeys.has(innerStageSelectKey(pipelineId, stepIndex, flow.id, stIdx))) {
          innerStages.push(cloneMiniStage(st));
        }
      });
      flow.destinations.forEach((dest, dIdx) => {
        if (selectedKeys.has(innerDestSelectKey(pipelineId, stepIndex, flow.id, dIdx))) {
          innerDests.push(cloneJson(dest));
        }
      });
    }
  };

  for (const pipeline of script.pipelines) {
    if (selectedKeys.has(pipelineSelectKey(pipeline.id))) {
      pipelines.push(deepClonePipeline(pipeline));
      continue;
    }
    pipeline.sources.forEach((src, srcIdx) => {
      if (selectedKeys.has(outerSourceSelectKey(pipeline.id, srcIdx))) {
        outerSources.push(cloneSource(src));
      } else if (src.kind === "new-note" && srcIdx === 0) {
        collectFlows(pipeline.id, -1, src.flows);
      }
    });
    pipeline.steps.forEach((step, stepIdx) => {
      if (selectedKeys.has(outerStepSelectKey(pipeline.id, stepIdx))) {
        outerSteps.push(cloneStep(step));
      } else if (step.kind === "update-properties") {
        collectFlows(pipeline.id, stepIdx, step.flows);
      }
    });
    pipeline.destinations.forEach((dest, destIdx) => {
      if (selectedKeys.has(outerDestSelectKey(pipeline.id, destIdx))) {
        outerDests.push(cloneJson(dest));
      }
    });
  }

  const bucketCount = [
    pipelines.length > 0,
    outerSources.length > 0,
    outerSteps.length > 0,
    outerDests.length > 0,
    innerFlows.length > 0,
    innerSources.length > 0,
    innerStages.length > 0,
    innerDests.length > 0,
  ].filter(Boolean).length;

  if (bucketCount === 0) return null;
  if (bucketCount === 1) {
    if (pipelines.length) return { kind: "pipelines", items: pipelines };
    if (outerSources.length) return { kind: "outer-sources", items: outerSources };
    if (outerSteps.length) return { kind: "outer-steps", items: outerSteps };
    if (outerDests.length) return { kind: "outer-dests", items: outerDests };
    if (innerFlows.length) return { kind: "inner-flows", items: innerFlows };
    if (innerSources.length) return { kind: "inner-sources", items: innerSources };
    if (innerStages.length) return { kind: "inner-stages", items: innerStages };
    return { kind: "inner-dests", items: innerDests };
  }

  const hasOuter =
    pipelines.length > 0 ||
    outerSources.length > 0 ||
    outerSteps.length > 0 ||
    outerDests.length > 0;
  if (!hasOuter) {
    return {
      kind: "inner-mixed",
      flows: innerFlows,
      sources: innerSources,
      stages: innerStages,
      dests: innerDests,
    };
  }

  return {
    kind: "mixed",
    pipelines,
    outerSources,
    outerSteps,
    outerDests,
    innerFlows,
    innerSources,
    innerStages,
    innerDests,
  };
}

export function countClipboardItems(payload: VisualClipboardPayload): number {
  switch (payload.kind) {
    case "pipelines":
    case "outer-sources":
    case "outer-steps":
    case "outer-dests":
    case "inner-flows":
    case "inner-sources":
    case "inner-stages":
    case "inner-dests":
      return payload.items.length;
    case "inner-mixed":
      return (
        payload.flows.length +
        payload.sources.length +
        payload.stages.length +
        payload.dests.length
      );
    case "mixed":
      return (
        payload.pipelines.length +
        payload.outerSources.length +
        payload.outerSteps.length +
        payload.outerDests.length +
        payload.innerFlows.length +
        payload.innerSources.length +
        payload.innerStages.length +
        payload.innerDests.length
      );
  }
}

// ============================================================================
// Drop Compatibility, Deletion, Move, & Application
// ============================================================================

function getSourceFlow(source: VisualSource): "note" | "text" | "any" {
  switch (source.kind) {
    case "folder-notes":
    case "file":
    case "binding":
    case "new-note":
      return "note";
    case "property":
    case "text":
    case "arg":
      return "text";
    case "lash-call":
    case "raw":
      return "any";
  }
}

function stepOutputFlow(
  step: VisualStep,
  flowBefore: "none" | "note" | "text" | "any"
): "none" | "note" | "text" | "any" {
  switch (step.kind) {
    case "select-property":
    case "lsc":
    case "font":
    case "lexer":
      return "text";
    case "update-properties":
    case "merge-note":
      return "note";
    case "lash":
    case "raw-stage":
      return "any";
    case "print":
      return flowBefore;
  }
}

function isPipelineStateLegal(
  pipeline: VisualPipeline,
  script: VisualScript,
  pipelineIndex: number
): boolean {
  if (pipeline.sources.some((s) => s.kind === "new-note") && pipeline.sources.length > 1) {
    return false;
  }

  const empty = pipeline.sources.length === 0 && pipeline.steps.length === 0;
  if (empty) return pipeline.destinations.length === 0;

  let flow: "none" | "note" | "text" | "any";
  const sourceHasNote = pipeline.sources.some((s) => getSourceFlow(s) === "note");
  const sourceHasText = pipeline.sources.some((s) => getSourceFlow(s) === "text");
  if (pipeline.sources.length === 0) {
    flow = "none";
  } else {
    flow = getPipelineFlowType({ ...pipeline, steps: [] }, 0);
  }

  for (let i = 0; i < pipeline.steps.length; i++) {
    const step = pipeline.steps[i];
    if (flow === "none") {
      if (!isStandaloneStep(step)) return false;
      flow = "any";
      continue;
    }
    switch (step.kind) {
      case "select-property":
        if (
          i !== 0 ||
          pipeline.sources.length === 0 ||
          sourceHasText ||
          !pipeline.sources.every(
            (s) => s.kind === "folder-notes" || s.kind === "file" || s.kind === "binding"
          )
        ) {
          return false;
        }
        break;
      case "update-properties":
      case "merge-note":
        if (i === 0 && pipeline.sources.length > 0 && sourceHasText) return false;
        if (flow !== "note" && flow !== "any") return false;
        break;
      case "lsc":
      case "font":
      case "lexer":
        if (i === 0 && pipeline.sources.length > 0 && sourceHasNote) return false;
        if (flow !== "text" && flow !== "any") return false;
        break;
      case "lash":
      case "print":
      case "raw-stage":
        break;
    }
    flow = stepOutputFlow(step, flow);
  }

  const priorBindings = getDeclaredBindingsBefore(script, pipelineIndex);
  const bindings = getAvailableBindingsForPipeline(pipeline, priorBindings);
  const isBatch = isFolderBatchPipeline(pipeline);
  let seenInPlace = false;
  let seenPrint = false;

  for (const dest of pipeline.destinations) {
    switch (dest.kind) {
      case "in-place":
        if (seenInPlace || !canUpdateInPlace(pipeline)) return false;
        seenInPlace = true;
        break;
      case "folder-notes":
        if (bindings.length === 0) return false;
        break;
      case "file":
        if (isBatch) return false;
        break;
      case "property":
        if (flow !== "text" && flow !== "any") return false;
        break;
      case "print":
        if (seenPrint) return false;
        seenPrint = true;
        break;
      case "raw":
        break;
    }
  }
  return true;
}

export function canDropOnTarget(
  payload: VisualClipboardPayload,
  target: VisualDropTarget,
  script: VisualScript
): boolean {
  switch (target.kind) {
    case "pipeline-list": {
      if (payload.kind === "pipelines" || payload.kind === "outer-sources") return true;
      if (payload.kind === "outer-steps") return payload.items.every(isStandaloneStep);
      if (payload.kind === "inner-stages") return payload.items.every((st) => st.kind === "lash");
      if (payload.kind === "mixed") {
        return (
          payload.pipelines.length > 0 ||
          payload.outerSources.length > 0 ||
          (payload.outerSteps.length > 0 && payload.outerSteps.every(isStandaloneStep))
        );
      }
      return false;
    }
    case "pipeline-merge": {
      if (payload.kind !== "mixed") return false;
      const hasOuterParts =
        payload.outerSources.length > 0 ||
        payload.outerSteps.length > 0 ||
        payload.outerDests.length > 0;
      if (!hasOuterParts) return false;
      const pipelineIndex = script.pipelines.findIndex((p) => p.id === target.pipelineId);
      if (pipelineIndex < 0) return false;
      const pipeline = script.pipelines[pipelineIndex];
      const mergedDests = [...pipeline.destinations];
      insertOuterDestsDeduplicated(mergedDests, mergedDests.length, payload.outerDests);
      const candidate: VisualPipeline = {
        ...pipeline,
        sources: [...pipeline.sources, ...payload.outerSources],
        steps: [...pipeline.steps, ...payload.outerSteps],
        destinations: mergedDests,
      };
      return isPipelineStateLegal(candidate, script, pipelineIndex);
    }
    case "outer-sources": {
      const pipelineIndex = script.pipelines.findIndex((p) => p.id === target.pipelineId);
      if (pipelineIndex < 0) return false;
      const pipeline = script.pipelines[pipelineIndex];
      let incoming: VisualSource[];
      if (payload.kind === "outer-sources") {
        incoming = payload.items;
      } else if (payload.kind === "inner-sources") {
        const converted = payload.items.map(miniSourceToOuterSource);
        if (converted.some((s) => s === null)) return false;
        incoming = converted as VisualSource[];
      } else {
        return false;
      }
      if (!incoming.length) return false;
      const idx = Math.max(0, Math.min(target.index, pipeline.sources.length));
      const candidate: VisualPipeline = {
        ...pipeline,
        sources: [...pipeline.sources.slice(0, idx), ...incoming, ...pipeline.sources.slice(idx)],
      };
      return isPipelineStateLegal(candidate, script, pipelineIndex);
    }
    case "outer-steps": {
      const pipelineIndex = script.pipelines.findIndex((p) => p.id === target.pipelineId);
      if (pipelineIndex < 0) return false;
      const pipeline = script.pipelines[pipelineIndex];
      const incoming =
        payload.kind === "outer-steps"
          ? payload.items
          : payload.kind === "inner-stages"
            ? payload.items.map(miniStageToStep)
            : null;
      if (!incoming?.length) return false;
      const idx = Math.max(0, Math.min(target.index, pipeline.steps.length));
      const candidate: VisualPipeline = {
        ...pipeline,
        steps: [...pipeline.steps.slice(0, idx), ...incoming, ...pipeline.steps.slice(idx)],
      };
      return isPipelineStateLegal(candidate, script, pipelineIndex);
    }
    case "outer-dests": {
      if (payload.kind !== "outer-dests" || !payload.items.length) return false;
      const pipelineIndex = script.pipelines.findIndex((p) => p.id === target.pipelineId);
      if (pipelineIndex < 0) return false;
      const pipeline = script.pipelines[pipelineIndex];
      if (pipeline.sources.length === 0 && pipeline.steps.length === 0) return false;
      const idx = Math.max(0, Math.min(target.index, pipeline.destinations.length));
      const candidate: VisualPipeline = {
        ...pipeline,
        destinations: [
          ...pipeline.destinations.slice(0, idx),
          ...payload.items,
          ...pipeline.destinations.slice(idx),
        ],
      };
      return isPipelineStateLegal(candidate, script, pipelineIndex);
    }
    case "inner-flows": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      if (!flows) return false;
      return (
        payload.kind === "inner-flows" ||
        payload.kind === "inner-sources" ||
        payload.kind === "inner-mixed"
      );
    }
    case "inner-source": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      if (!flows?.some((f) => f.id === target.flowId)) return false;
      if (payload.kind === "inner-sources") return payload.items.length === 1;
      if (payload.kind === "outer-sources") {
        return payload.items.length === 1 && outerSourceToMiniSource(payload.items[0]) !== null;
      }
      return false;
    }
    case "inner-stages": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      if (!flow?.source) return false;
      if (payload.kind === "inner-stages") return true;
      if (payload.kind === "outer-steps") {
        return payload.items.every((st) => stepToMiniStage(st) !== null);
      }
      return false;
    }
    case "inner-dests": {
      if (payload.kind !== "inner-dests" || !payload.items.length) return false;
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      if (!flow?.source) return false;
      const canUseSame = flow.source.kind === "base-property" && flow.stages.length > 0;
      let seenSame = flow.destinations.some((d) => d.kind === "same");
      for (const dest of payload.items) {
        if (dest.kind === "same") {
          if (!canUseSame || seenSame) return false;
          seenSame = true;
        }
      }
      return true;
    }
  }
}

export function dedupeSelectedKeys(selectedKeys: ReadonlySet<string>): Set<string> {
  const deduped = new Set(selectedKeys);
  const selectedPipelineIds = new Set<string>();
  const selectedCBlocks = new Set<string>();
  const selectedFlows = new Set<string>();

  for (const key of deduped) {
    if (key.startsWith("p:")) selectedPipelineIds.add(key.slice(2));
    else if (key.startsWith("ost:")) {
      const [, pid, stepIdx] = key.split(":");
      selectedCBlocks.add(`${pid}:${stepIdx}`);
    } else if (key.startsWith("os:")) {
      const [, pid, srcIdx] = key.split(":");
      if (srcIdx === "0") selectedCBlocks.add(`${pid}:-1`);
    } else if (key.startsWith("if:")) {
      selectedFlows.add(key.slice(3));
    }
  }

  for (const key of [...deduped]) {
    const parts = key.split(":");
    if (parts[0] !== "p" && selectedPipelineIds.has(parts[1])) {
      deduped.delete(key);
      continue;
    }
    if (parts[0] === "if" || parts[0] === "is" || parts[0] === "ist" || parts[0] === "id") {
      if (selectedCBlocks.has(`${parts[1]}:${parts[2]}`)) {
        deduped.delete(key);
        continue;
      }
      if (parts[0] !== "if" && selectedFlows.has(`${parts[1]}:${parts[2]}:${parts[3]}`)) {
        deduped.delete(key);
      }
    }
  }
  return deduped;
}

function isContiguousNoOp(indices: number[], targetIndex: number): boolean {
  if (!indices.length) return false;
  indices.sort((a, b) => a - b);
  const first = indices[0];
  const last = indices[indices.length - 1];
  return last - first === indices.length - 1 && targetIndex >= first && targetIndex <= last + 1;
}

function isNoOpMove(
  script: VisualScript,
  deduped: ReadonlySet<string>,
  target: VisualDropTarget
): boolean {
  const keys = [...deduped];
  switch (target.kind) {
    case "pipeline-list": {
      if (!keys.every((k) => k.startsWith("p:"))) return false;
      const indices = keys
        .map((k) => script.pipelines.findIndex((p) => p.id === k.slice(2)))
        .filter((i) => i >= 0);
      return indices.length === keys.length && isContiguousNoOp(indices, target.index);
    }
    case "pipeline-merge":
      return keys.every((k) => k.split(":")[1] === target.pipelineId);
    case "outer-sources": {
      const prefix = `os:${target.pipelineId}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      return isContiguousNoOp(
        keys.map((k) => Number(k.slice(prefix.length))),
        target.index
      );
    }
    case "outer-steps": {
      const prefix = `ost:${target.pipelineId}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      return isContiguousNoOp(
        keys.map((k) => Number(k.slice(prefix.length))),
        target.index
      );
    }
    case "outer-dests": {
      const prefix = `od:${target.pipelineId}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      return isContiguousNoOp(
        keys.map((k) => Number(k.slice(prefix.length))),
        target.index
      );
    }
    case "inner-flows": {
      const prefix = `if:${target.pipelineId}:${target.stepIndex}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      if (!flows) return false;
      const indices = keys
        .map((k) => flows.findIndex((f) => f.id === k.slice(prefix.length)))
        .filter((i) => i >= 0);
      return indices.length === keys.length && isContiguousNoOp(indices, target.index);
    }
    case "inner-source":
      return (
        keys.length === 1 &&
        keys[0] === innerSourceSelectKey(target.pipelineId, target.stepIndex, target.flowId)
      );
    case "inner-stages": {
      const prefix = `ist:${target.pipelineId}:${target.stepIndex}:${target.flowId}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      return isContiguousNoOp(
        keys.map((k) => Number(k.slice(prefix.length))),
        target.index
      );
    }
    case "inner-dests": {
      const prefix = `id:${target.pipelineId}:${target.stepIndex}:${target.flowId}:`;
      if (!keys.every((k) => k.startsWith(prefix))) return false;
      return isContiguousNoOp(
        keys.map((k) => Number(k.slice(prefix.length))),
        target.index
      );
    }
  }
}

export function canMoveToTarget(
  script: VisualScript,
  sourceKeys: ReadonlySet<string>,
  payload: VisualClipboardPayload,
  target: VisualDropTarget
): boolean {
  const deduped = dedupeSelectedKeys(sourceKeys);
  if (!deduped.size) return false;

  // Forbid dropping a container into itself or its own descendants
  for (const key of deduped) {
    const parts = key.split(":");
    if (parts[0] === "p") {
      const pid = parts[1];
      if (target.kind !== "pipeline-list" && target.pipelineId === pid) return false;
    } else if (parts[0] === "ost") {
      const [, pid, stepIdxStr] = parts;
      if (
        (target.kind === "inner-flows" ||
          target.kind === "inner-source" ||
          target.kind === "inner-stages" ||
          target.kind === "inner-dests") &&
        target.pipelineId === pid &&
        String(target.stepIndex) === stepIdxStr
      ) {
        return false;
      }
    } else if (parts[0] === "os" && parts[2] === "0") {
      const pid = parts[1];
      if (
        (target.kind === "inner-flows" ||
          target.kind === "inner-source" ||
          target.kind === "inner-stages" ||
          target.kind === "inner-dests") &&
        target.pipelineId === pid &&
        target.stepIndex === -1
      ) {
        return false;
      }
    } else if (parts[0] === "if") {
      const [, pid, stepIdxStr, flowId] = parts;
      if (
        (target.kind === "inner-source" ||
          target.kind === "inner-stages" ||
          target.kind === "inner-dests") &&
        target.pipelineId === pid &&
        String(target.stepIndex) === stepIdxStr &&
        target.flowId === flowId
      ) {
        return false;
      }
    }
  }

  if (isNoOpMove(script, deduped, target)) return false;

  const preview = cloneJson(script);
  const adjustedTarget = adjustTargetForRemoval(script, deduped, target);
  const preserveTargetPipelineId =
    adjustedTarget.kind === "pipeline-list" ? "__list__" : adjustedTarget.pipelineId;
  const preserveTargetFlowOwner =
    adjustedTarget.kind === "inner-flows"
      ? `${adjustedTarget.pipelineId}:${adjustedTarget.stepIndex}`
      : undefined;
  removeKeysFromScript(preview, deduped, {
    clearDependentOnLastSource: false,
    preserveTargetPipelineId,
    preserveTargetFlowOwner,
  });

  return canDropOnTarget(payload, adjustedTarget, preview);
}

function removeKeysFromScript(
  script: VisualScript,
  keys: ReadonlySet<string>,
  options: {
    clearDependentOnLastSource: boolean;
    preserveTargetPipelineId?: string;
    preserveTargetFlowOwner?: string;
  }
): boolean {
  const deduped = dedupeSelectedKeys(keys);
  if (!deduped.size) return false;

  let changed = false;
  const removePipelineIds = new Set<string>();
  const outerSourceIdxByPipe = new Map<string, number[]>();
  const outerStepIdxByPipe = new Map<string, number[]>();
  const outerDestIdxByPipe = new Map<string, number[]>();
  const innerFlowIdsByOwner = new Map<string, Set<string>>();
  const innerSourceKeys = new Set<string>();
  const innerStageIdxByFlow = new Map<string, number[]>();
  const innerDestIdxByFlow = new Map<string, number[]>();

  const pushMap = (map: Map<string, number[]>, k: string, v: number) => {
    const arr = map.get(k) ?? [];
    arr.push(v);
    map.set(k, arr);
  };

  for (const key of deduped) {
    const parts = key.split(":");
    switch (parts[0]) {
      case "p":
        removePipelineIds.add(parts[1]);
        break;
      case "os":
        pushMap(outerSourceIdxByPipe, parts[1], Number(parts[2]));
        break;
      case "ost":
        pushMap(outerStepIdxByPipe, parts[1], Number(parts[2]));
        break;
      case "od":
        pushMap(outerDestIdxByPipe, parts[1], Number(parts[2]));
        break;
      case "if": {
        const ownerKey = `${parts[1]}:${parts[2]}`;
        const set = innerFlowIdsByOwner.get(ownerKey) ?? new Set<string>();
        set.add(parts[3]);
        innerFlowIdsByOwner.set(ownerKey, set);
        break;
      }
      case "is":
        innerSourceKeys.add(`${parts[1]}:${parts[2]}:${parts[3]}`);
        break;
      case "ist":
        pushMap(innerStageIdxByFlow, `${parts[1]}:${parts[2]}:${parts[3]}`, Number(parts[4]));
        break;
      case "id":
        pushMap(innerDestIdxByFlow, `${parts[1]}:${parts[2]}:${parts[3]}`, Number(parts[4]));
        break;
    }
  }

  // 1. Inner edits first (before outer indices shift)
  for (const [flowKey, indices] of innerDestIdxByFlow.entries()) {
    const [pid, stepIdxStr, flowId] = flowKey.split(":");
    const flows = findFlowsOwner(script, pid, Number(stepIdxStr));
    const flow = flows?.find((f) => f.id === flowId);
    if (!flow) continue;
    for (const idx of [...indices].sort((a, b) => b - a)) {
      if (idx >= 0 && idx < flow.destinations.length) {
        flow.destinations.splice(idx, 1);
        changed = true;
      }
    }
  }

  for (const [flowKey, indices] of innerStageIdxByFlow.entries()) {
    const [pid, stepIdxStr, flowId] = flowKey.split(":");
    const flows = findFlowsOwner(script, pid, Number(stepIdxStr));
    const flow = flows?.find((f) => f.id === flowId);
    if (!flow) continue;
    for (const idx of [...indices].sort((a, b) => b - a)) {
      if (idx >= 0 && idx < flow.stages.length) {
        flow.stages.splice(idx, 1);
        changed = true;
      }
    }
    if (flow.stages.length === 0) {
      flow.destinations = flow.destinations.filter((d) => d.kind !== "same");
    }
  }

  for (const srcKey of innerSourceKeys) {
    const [pid, stepIdxStr, flowId] = srcKey.split(":");
    const flows = findFlowsOwner(script, pid, Number(stepIdxStr));
    const flow = flows?.find((f) => f.id === flowId);
    if (!flow || !flow.source) continue;
    flow.source = null;
    flow.stages = [];
    flow.destinations = [];
    changed = true;
  }

  for (const [ownerKey, flowIds] of innerFlowIdsByOwner.entries()) {
    const [pid, stepIdxStr] = ownerKey.split(":");
    const flows = findFlowsOwner(script, pid, Number(stepIdxStr));
    if (!flows) continue;
    for (let i = flows.length - 1; i >= 0; i--) {
      if (flowIds.has(flows[i].id)) {
        flows.splice(i, 1);
        changed = true;
      }
    }
    if (flows.length === 0 && ownerKey !== options.preserveTargetFlowOwner) {
      flows.push(createEmptyPropertyFlow());
    }
  }

  // 2. Outer dests, steps, sources
  for (const [pid, indices] of outerDestIdxByPipe.entries()) {
    const pipeline = script.pipelines.find((p) => p.id === pid);
    if (!pipeline) continue;
    for (const idx of [...indices].sort((a, b) => b - a)) {
      if (idx >= 0 && idx < pipeline.destinations.length) {
        pipeline.destinations.splice(idx, 1);
        changed = true;
      }
    }
  }

  for (const [pid, indices] of outerStepIdxByPipe.entries()) {
    const pipeline = script.pipelines.find((p) => p.id === pid);
    if (!pipeline) continue;
    for (const idx of [...indices].sort((a, b) => b - a)) {
      if (idx >= 0 && idx < pipeline.steps.length) {
        pipeline.steps.splice(idx, 1);
        changed = true;
      }
    }
    if (
      pipeline.sources.length === 0 &&
      pipeline.steps.length === 0 &&
      pipeline.id !== options.preserveTargetPipelineId
    ) {
      pipeline.destinations = [];
    }
  }

  for (const [pid, indices] of outerSourceIdxByPipe.entries()) {
    const pipeline = script.pipelines.find((p) => p.id === pid);
    if (!pipeline) continue;
    for (const idx of [...indices].sort((a, b) => b - a)) {
      if (idx >= 0 && idx < pipeline.sources.length) {
        pipeline.sources.splice(idx, 1);
        changed = true;
      }
    }
    if (pipeline.sources.length === 0 && pipeline.id !== options.preserveTargetPipelineId) {
      if (options.clearDependentOnLastSource) {
        pipeline.steps = [];
        pipeline.destinations = [];
      } else if (pipeline.steps.length === 0 || !isStandaloneStep(pipeline.steps[0])) {
        pipeline.steps = [];
        pipeline.destinations = [];
      }
    }
  }

  // 3. Whole pipelines
  if (removePipelineIds.size > 0) {
    for (let i = script.pipelines.length - 1; i >= 0; i--) {
      if (removePipelineIds.has(script.pipelines[i].id)) {
        script.pipelines.splice(i, 1);
        changed = true;
      }
    }
    if (script.pipelines.length === 0 && !options.preserveTargetPipelineId) {
      script.pipelines.push(createEmptyPipeline());
    }
  }

  return changed;
}

export function deleteSelectedFromScript(
  script: VisualScript,
  selectedKeys: ReadonlySet<string>
): boolean {
  return removeKeysFromScript(script, selectedKeys, { clearDependentOnLastSource: true });
}

function adjustTargetForRemoval(
  script: VisualScript,
  deduped: ReadonlySet<string>,
  target: VisualDropTarget
): VisualDropTarget {
  const countRemovedBefore = (prefix: string, beforeIdx: number): number => {
    let count = 0;
    for (const key of deduped) {
      if (!key.startsWith(prefix)) continue;
      const idx = Number(key.slice(prefix.length));
      if (!Number.isNaN(idx) && idx < beforeIdx) count++;
    }
    return count;
  };

  if (target.kind === "pipeline-list") {
    let removedBefore = 0;
    script.pipelines.forEach((p, idx) => {
      if (idx < target.index && deduped.has(pipelineSelectKey(p.id))) removedBefore++;
    });
    return { ...target, index: Math.max(0, target.index - removedBefore) };
  }

  if (target.kind === "outer-sources") {
    const removed = countRemovedBefore(`os:${target.pipelineId}:`, target.index);
    return { ...target, index: Math.max(0, target.index - removed) };
  }

  if (target.kind === "outer-steps") {
    const removed = countRemovedBefore(`ost:${target.pipelineId}:`, target.index);
    return { ...target, index: Math.max(0, target.index - removed) };
  }

  if (target.kind === "outer-dests") {
    const removed = countRemovedBefore(`od:${target.pipelineId}:`, target.index);
    return { ...target, index: Math.max(0, target.index - removed) };
  }

  if (target.kind === "pipeline-merge") {
    return target;
  }

  // Inner targets: adjust stepIndex if an outer step before it in the same pipeline was removed
  const adjustedStepIndex =
    target.stepIndex >= 0
      ? Math.max(0, target.stepIndex - countRemovedBefore(`ost:${target.pipelineId}:`, target.stepIndex))
      : -1;

  if (target.kind === "inner-flows") {
    const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
    let removedBefore = 0;
    flows?.forEach((f, idx) => {
      if (idx < target.index && deduped.has(innerFlowSelectKey(target.pipelineId, target.stepIndex, f.id))) {
        removedBefore++;
      }
    });
    return {
      ...target,
      stepIndex: adjustedStepIndex,
      index: Math.max(0, target.index - removedBefore),
    };
  }

  if (target.kind === "inner-source") {
    return { ...target, stepIndex: adjustedStepIndex };
  }

  if (target.kind === "inner-stages") {
    const removed = countRemovedBefore(
      `ist:${target.pipelineId}:${target.stepIndex}:${target.flowId}:`,
      target.index
    );
    return {
      ...target,
      stepIndex: adjustedStepIndex,
      index: Math.max(0, target.index - removed),
    };
  }

  const removed = countRemovedBefore(
    `id:${target.pipelineId}:${target.stepIndex}:${target.flowId}:`,
    target.index
  );
  return {
    ...target,
    stepIndex: adjustedStepIndex,
    index: Math.max(0, target.index - removed),
  };
}

export function applyMoveToScript(
  script: VisualScript,
  sourceKeys: ReadonlySet<string>,
  payload: VisualClipboardPayload,
  target: VisualDropTarget
): { targetPipelineId: string | null } | null {
  if (!canMoveToTarget(script, sourceKeys, payload, target)) return null;
  const deduped = dedupeSelectedKeys(sourceKeys);
  const adjustedTarget = adjustTargetForRemoval(script, deduped, target);
  const preserveTargetPipelineId =
    adjustedTarget.kind === "pipeline-list" ? "__list__" : adjustedTarget.pipelineId;
  const preserveTargetFlowOwner =
    adjustedTarget.kind === "inner-flows"
      ? `${adjustedTarget.pipelineId}:${adjustedTarget.stepIndex}`
      : undefined;

  removeKeysFromScript(script, deduped, {
    clearDependentOnLastSource: false,
    preserveTargetPipelineId,
    preserveTargetFlowOwner,
  });

  const result = insertPayloadAtTarget(script, payload, adjustedTarget);
  if (script.pipelines.length === 0) {
    script.pipelines.push(createEmptyPipeline());
  }
  return result;
}

function insertOuterDestsDeduplicated(
  existing: VisualDestination[],
  index: number,
  incoming: readonly VisualDestination[]
): void {
  const toInsert: VisualDestination[] = [];
  for (const dest of incoming) {
    if (dest.kind === "in-place" && existing.some((d) => d.kind === "in-place")) continue;
    if (dest.kind === "print" && existing.some((d) => d.kind === "print")) continue;
    if (dest.kind === "in-place" && toInsert.some((d) => d.kind === "in-place")) continue;
    if (dest.kind === "print" && toInsert.some((d) => d.kind === "print")) continue;
    toInsert.push(cloneJson(dest));
  }
  existing.splice(Math.max(0, Math.min(index, existing.length)), 0, ...toInsert);
}

function insertInnerDestsDeduplicated(
  existing: VisualPropertyDestination[],
  index: number,
  incoming: readonly VisualPropertyDestination[],
  canUseSame: boolean
): void {
  const toInsert: VisualPropertyDestination[] = [];
  for (const dest of incoming) {
    if (dest.kind === "same") {
      if (!canUseSame) continue;
      if (existing.some((d) => d.kind === "same") || toInsert.some((d) => d.kind === "same")) {
        continue;
      }
    }
    toInsert.push(cloneJson(dest));
  }
  existing.splice(Math.max(0, Math.min(index, existing.length)), 0, ...toInsert);
}

export function applyDropToScript(
  script: VisualScript,
  payload: VisualClipboardPayload,
  target: VisualDropTarget
): { targetPipelineId: string | null } | null {
  if (!canDropOnTarget(payload, target, script)) return null;
  return insertPayloadAtTarget(script, payload, target);
}

function insertPayloadAtTarget(
  script: VisualScript,
  payload: VisualClipboardPayload,
  target: VisualDropTarget
): { targetPipelineId: string | null } | null {
  switch (target.kind) {
    case "pipeline-list": {
      const insertAt = Math.max(0, Math.min(target.index, script.pipelines.length));
      const created: VisualPipeline[] = [];
      if (payload.kind === "pipelines") {
        for (const p of payload.items) created.push(deepClonePipeline(p));
      } else if (payload.kind === "outer-sources") {
        created.push({
          id: nextVisualId("p"),
          sources: payload.items.map(cloneSource),
          steps: [],
          destinations: [],
        });
      } else if (payload.kind === "outer-steps") {
        created.push({
          id: nextVisualId("p"),
          sources: [],
          steps: payload.items.map(cloneStep),
          destinations: [],
        });
      } else if (payload.kind === "inner-stages") {
        created.push({
          id: nextVisualId("p"),
          sources: [],
          steps: payload.items.map(miniStageToStep),
          destinations: [],
        });
      } else if (payload.kind === "mixed") {
        for (const p of payload.pipelines) created.push(deepClonePipeline(p));
        if (
          payload.outerSources.length > 0 ||
          payload.outerSteps.length > 0 ||
          payload.outerDests.length > 0
        ) {
          const p: VisualPipeline = {
            id: nextVisualId("p"),
            sources: payload.outerSources.map(cloneSource),
            steps: payload.outerSteps.map(cloneStep),
            destinations: [],
          };
          insertOuterDestsDeduplicated(p.destinations, 0, payload.outerDests);
          created.push(p);
        }
      }
      if (!created.length) return null;
      script.pipelines.splice(insertAt, 0, ...created);
      return { targetPipelineId: created[0].id };
    }

    case "pipeline-merge": {
      if (payload.kind !== "mixed") return null;
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return null;
      pipeline.sources.push(...payload.outerSources.map(cloneSource));
      pipeline.steps.push(...payload.outerSteps.map(cloneStep));
      insertOuterDestsDeduplicated(
        pipeline.destinations,
        pipeline.destinations.length,
        payload.outerDests
      );
      return { targetPipelineId: pipeline.id };
    }

    case "outer-sources": {
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return null;
      const incoming: VisualSource[] =
        payload.kind === "outer-sources"
          ? payload.items.map(cloneSource)
          : payload.kind === "inner-sources"
            ? payload.items
                .map(miniSourceToOuterSource)
                .filter((s): s is VisualSource => s !== null)
            : [];
      if (!incoming.length) return null;
      const idx = Math.max(0, Math.min(target.index, pipeline.sources.length));
      pipeline.sources.splice(idx, 0, ...incoming);
      return { targetPipelineId: pipeline.id };
    }

    case "outer-steps": {
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return null;
      const incoming: VisualStep[] =
        payload.kind === "outer-steps"
          ? payload.items.map(cloneStep)
          : payload.kind === "inner-stages"
            ? payload.items.map(miniStageToStep)
            : [];
      if (!incoming.length) return null;
      const idx = Math.max(0, Math.min(target.index, pipeline.steps.length));
      pipeline.steps.splice(idx, 0, ...incoming);
      return { targetPipelineId: pipeline.id };
    }

    case "outer-dests": {
      if (payload.kind !== "outer-dests") return null;
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return null;
      insertOuterDestsDeduplicated(pipeline.destinations, target.index, payload.items);
      return { targetPipelineId: pipeline.id };
    }

    case "inner-flows": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      if (!flows) return null;
      const created: VisualPropertyFlow[] = [];
      if (payload.kind === "inner-flows") {
        for (const f of payload.items) created.push(clonePropertyFlow(f));
      } else if (payload.kind === "inner-sources") {
        for (const src of payload.items) {
          created.push({
            id: nextVisualId("pf"),
            source: cloneJson(src),
            stages: [],
            destinations: [],
          });
        }
      } else if (payload.kind === "inner-mixed") {
        for (const f of payload.flows) created.push(clonePropertyFlow(f));
        if (payload.sources.length || payload.stages.length || payload.dests.length) {
          const src = payload.sources[0] ? cloneJson(payload.sources[0]) : null;
          const stages = payload.stages.map(cloneMiniStage);
          const flow: VisualPropertyFlow = {
            id: nextVisualId("pf"),
            source: src,
            stages,
            destinations: [],
          };
          insertInnerDestsDeduplicated(
            flow.destinations,
            0,
            payload.dests,
            src?.kind === "base-property" && stages.length > 0
          );
          created.push(flow);
        }
      }
      if (!created.length) return null;
      const idx = Math.max(0, Math.min(target.index, flows.length));
      flows.splice(idx, 0, ...created);
      return { targetPipelineId: target.pipelineId };
    }

    case "inner-source": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      if (!flow) return null;
      const incoming =
        payload.kind === "inner-sources"
          ? cloneJson(payload.items[0])
          : payload.kind === "outer-sources"
            ? outerSourceToMiniSource(payload.items[0])
            : null;
      if (!incoming) return null;
      flow.source = incoming;
      if (incoming.kind !== "base-property") {
        flow.destinations = flow.destinations.filter((d) => d.kind !== "same");
      }
      return { targetPipelineId: target.pipelineId };
    }

    case "inner-stages": {
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      if (!flow) return null;
      const incoming: VisualMiniStage[] =
        payload.kind === "inner-stages"
          ? payload.items.map(cloneMiniStage)
          : payload.kind === "outer-steps"
            ? payload.items
                .map(stepToMiniStage)
                .filter((st): st is VisualMiniStage => st !== null)
            : [];
      if (!incoming.length) return null;
      const idx = Math.max(0, Math.min(target.index, flow.stages.length));
      flow.stages.splice(idx, 0, ...incoming);
      return { targetPipelineId: target.pipelineId };
    }

    case "inner-dests": {
      if (payload.kind !== "inner-dests") return null;
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      if (!flow) return null;
      insertInnerDestsDeduplicated(
        flow.destinations,
        target.index,
        payload.items,
        flow.source?.kind === "base-property" && flow.stages.length > 0
      );
      return { targetPipelineId: target.pipelineId };
    }
  }
}

// ============================================================================
// Miniature Floating Ghost Preview Rendering
// ============================================================================

interface GhostBadge {
  role: "input" | "action" | "dest" | "block";
  icon: string;
  label: string;
}

function summarizeSource(src: VisualSource): GhostBadge {
  switch (src.kind) {
    case "folder-notes":
      return { role: "input", icon: "folder", label: src.folder || t("lash.visual.source.folder") };
    case "file":
      return { role: "input", icon: "file-text", label: src.path || t("lash.visual.source.file") };
    case "property":
      return {
        role: "input",
        icon: "tag",
        label: src.target ? `${src.target}:${src.property || "?"}` : src.property || t("lash.visual.source.property"),
      };
    case "binding":
      return { role: "input", icon: "link", label: src.name };
    case "new-note":
      return { role: "input", icon: "file-plus", label: t("lash.visual.source.newNote") };
    case "text":
      return { role: "input", icon: "type", label: src.value ? JSON.stringify(src.value) : '""' };
    case "arg":
      return { role: "input", icon: "variable", label: `$${src.index}` };
    case "lash-call":
      return { role: "action", icon: "terminal", label: src.script || t("lash.visual.step.lash") };
    case "raw":
      return { role: "input", icon: "code-2", label: src.code || "…" };
  }
}

function summarizeStep(step: VisualStep): GhostBadge {
  switch (step.kind) {
    case "select-property":
      return { role: "action", icon: "tag", label: step.property ? `:${step.property}` : t("lash.visual.step.selectProperty") };
    case "update-properties":
      return {
        role: "action",
        icon: "sliders-horizontal",
        label: `${t("lash.visual.step.updateProperties")} (${step.flows.length})`,
      };
    case "merge-note":
      return { role: "action", icon: "plus", label: step.target || "merge" };
    case "lsc":
      return { role: "action", icon: "file-code", label: step.file || t("lash.visual.step.lsc") };
    case "font":
      return { role: "action", icon: "type", label: step.name || t("lash.visual.step.font") };
    case "lexer": {
      const outFolder = step.valueFolder ?? step.folder;
      const label =
        step.folder && outFolder && step.folder !== outFolder
          ? `${step.folder}:${step.keyProperty} → ${outFolder}:${step.valueProperty}`
          : `${step.folder || "?"}:${step.keyProperty} → ${step.valueProperty}`;
      return { role: "action", icon: "book-open", label };
    }
    case "lash":
      return { role: "action", icon: "terminal", label: step.script || t("lash.visual.step.lash") };
    case "print":
      return { role: "action", icon: "printer", label: t("lash.visual.step.print") };
    case "raw-stage":
      return { role: "action", icon: "code-2", label: step.code || "…" };
  }
}

function summarizeDest(dest: VisualDestination): GhostBadge {
  switch (dest.kind) {
    case "in-place":
      return { role: "dest", icon: "refresh-cw", label: t("lash.visual.dest.inPlace") };
    case "print":
      return { role: "dest", icon: "printer", label: t("lash.visual.dest.print") };
    case "folder-notes":
      return { role: "dest", icon: "folder-output", label: dest.folder || t("lash.visual.dest.folder") };
    case "file":
      return { role: "dest", icon: "file-output", label: dest.path || t("lash.visual.dest.file") };
    case "property":
      return {
        role: "dest",
        icon: "tag",
        label: dest.target ? `${dest.target}:${dest.property || "?"}` : dest.property || t("lash.visual.dest.property"),
      };
    case "raw":
      return { role: "dest", icon: "code-2", label: dest.code || "…" };
  }
}

function summarizeMiniSource(src: VisualMiniSource): GhostBadge {
  switch (src.kind) {
    case "base-property":
      return { role: "input", icon: "tag", label: src.property || "?" };
    case "text":
      return { role: "input", icon: "type", label: src.value ? JSON.stringify(src.value) : '""' };
    case "arg":
      return { role: "input", icon: "variable", label: `$${src.index}` };
    case "file-property":
      return { role: "input", icon: "tag", label: `${src.target || "?"}:${src.property || "?"}` };
    case "lash-call":
      return { role: "action", icon: "terminal", label: src.script || t("lash.visual.step.lash") };
    case "raw":
      return { role: "input", icon: "code-2", label: src.code || "…" };
  }
}

function summarizeMiniStage(stage: VisualMiniStage): GhostBadge {
  switch (stage.kind) {
    case "lsc":
      return { role: "action", icon: "file-code", label: stage.file || t("lash.visual.step.lsc") };
    case "font":
      return { role: "action", icon: "type", label: stage.name || t("lash.visual.step.font") };
    case "lexer": {
      const outFolder = stage.valueFolder ?? stage.folder;
      const label =
        stage.folder && outFolder && stage.folder !== outFolder
          ? `${stage.folder}:${stage.keyProperty} → ${outFolder}:${stage.valueProperty}`
          : `${stage.folder || "?"}:${stage.keyProperty} → ${stage.valueProperty}`;
      return { role: "action", icon: "book-open", label };
    }
    case "lash":
      return { role: "action", icon: "terminal", label: stage.script || t("lash.visual.step.lash") };
    case "print":
      return { role: "action", icon: "printer", label: t("lash.visual.step.print") };
    case "raw":
      return { role: "action", icon: "code-2", label: stage.code || "…" };
  }
}

function summarizeInnerDest(dest: VisualPropertyDestination): GhostBadge {
  if (dest.kind === "same") {
    return { role: "dest", icon: "refresh-cw", label: t("lash.visual.dest.sameProperty") };
  }
  return { role: "dest", icon: "tag", label: dest.property || t("lash.visual.dest.property") };
}

function summarizeInnerFlow(flow: VisualPropertyFlow): GhostBadge {
  const parts: string[] = [];
  if (flow.source) parts.push(summarizeMiniSource(flow.source).label);
  for (const st of flow.stages) parts.push(summarizeMiniStage(st).label);
  if (flow.destinations.length) {
    parts.push(flow.destinations.map((d) => summarizeInnerDest(d).label).join(" + "));
  }
  return { role: "block", icon: "sliders-horizontal", label: parts.join(" → ") || "property" };
}

function summarizePipeline(p: VisualPipeline): GhostBadge {
  const parts: string[] = [];
  if (p.sources.length) parts.push(p.sources.map((s) => summarizeSource(s).label).join(" + "));
  if (p.steps.length) parts.push(p.steps.map((s) => summarizeStep(s).label).join(" → "));
  if (p.destinations.length) parts.push(p.destinations.map((d) => summarizeDest(d).label).join(" + "));
  return { role: "block", icon: "workflow", label: parts.join(" → ") || "Step" };
}

function collectGhostBadges(payload: VisualClipboardPayload): GhostBadge[] {
  switch (payload.kind) {
    case "pipelines":
      return payload.items.map(summarizePipeline);
    case "outer-sources":
      return payload.items.map(summarizeSource);
    case "outer-steps":
      return payload.items.map(summarizeStep);
    case "outer-dests":
      return payload.items.map(summarizeDest);
    case "inner-flows":
      return payload.items.map(summarizeInnerFlow);
    case "inner-sources":
      return payload.items.map(summarizeMiniSource);
    case "inner-stages":
      return payload.items.map(summarizeMiniStage);
    case "inner-dests":
      return payload.items.map(summarizeInnerDest);
    case "inner-mixed":
      return [
        ...payload.flows.map(summarizeInnerFlow),
        ...payload.sources.map(summarizeMiniSource),
        ...payload.stages.map(summarizeMiniStage),
        ...payload.dests.map(summarizeInnerDest),
      ];
    case "mixed":
      return [
        ...payload.pipelines.map(summarizePipeline),
        ...payload.outerSources.map(summarizeSource),
        ...payload.outerSteps.map(summarizeStep),
        ...payload.outerDests.map(summarizeDest),
        ...payload.innerFlows.map(summarizeInnerFlow),
        ...payload.innerSources.map(summarizeMiniSource),
        ...payload.innerStages.map(summarizeMiniStage),
        ...payload.innerDests.map(summarizeInnerDest),
      ];
  }
}

export function renderGhostPreview(
  container: HTMLElement,
  payload: VisualClipboardPayload,
  mode: "copy" | "move" = "copy"
): void {
  container.empty();
  container.classList.toggle("is-move", mode === "move");
  const chipsRow = container.createDiv({ cls: "langscape-v-ghost-chips" });
  const badges = collectGhostBadges(payload);
  const maxShown = 4;
  const shown = badges.slice(0, maxShown);
  const isSequence =
    payload.kind === "outer-steps" ||
    payload.kind === "inner-stages" ||
    payload.kind === "mixed" ||
    payload.kind === "inner-mixed";

  shown.forEach((badge, idx) => {
    if (idx > 0) {
      chipsRow.createSpan({
        cls: "langscape-v-ghost-sep",
        text: isSequence ? "→" : "+",
      });
    }
    const el = chipsRow.createSpan({
      cls: `langscape-v-ghost-chip langscape-v-ghost-${badge.role}`,
    });
    setIcon(
      el.createSpan({ cls: "langscape-v-ghost-icon", attr: { "aria-hidden": "true" } }),
      badge.icon
    );
    el.createSpan({ cls: "langscape-v-ghost-text", text: badge.label });
  });

  if (badges.length > maxShown) {
    chipsRow.createSpan({
      cls: "langscape-v-ghost-more",
      text: `+${badges.length - maxShown}`,
    });
  }

  container.createDiv({
    cls: "langscape-v-ghost-hint",
    text: t(mode === "move" ? "lash.visual.moveGhostHint" : "lash.visual.ghostHint"),
  });
}
