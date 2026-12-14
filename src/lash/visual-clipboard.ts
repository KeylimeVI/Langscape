import { setIcon } from "obsidian";
import { t } from "../i18n";
import { deepClonePipeline } from "./visual-controls";
import {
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
      return { id: nextVisualId("ms"), kind: "lsc", file: step.file };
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
      return { id: nextVisualId("s"), kind: "lsc", file: stage.file };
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
// Drop Compatibility & Application
// ============================================================================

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
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return false;
      const empty = pipeline.sources.length === 0 && pipeline.steps.length === 0;
      if (empty && payload.outerSources.length === 0) {
        return payload.outerSteps.length > 0 && isStandaloneStep(payload.outerSteps[0]);
      }
      return true;
    }
    case "outer-sources": {
      if (payload.kind === "outer-sources") return true;
      if (payload.kind === "inner-sources") {
        return payload.items.every((src) => miniSourceToOuterSource(src) !== null);
      }
      return false;
    }
    case "outer-steps": {
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return false;
      const empty = pipeline.sources.length === 0 && pipeline.steps.length === 0;
      if (payload.kind === "outer-steps") {
        return !empty || (payload.items.length > 0 && isStandaloneStep(payload.items[0]));
      }
      if (payload.kind === "inner-stages") {
        return !empty || payload.items.every((st) => st.kind === "lash");
      }
      return false;
    }
    case "outer-dests": {
      if (payload.kind !== "outer-dests") return false;
      const pipeline = script.pipelines.find((p) => p.id === target.pipelineId);
      if (!pipeline) return false;
      return pipeline.sources.length > 0 || pipeline.steps.length > 0;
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
      if (payload.kind !== "inner-dests") return false;
      const flows = findFlowsOwner(script, target.pipelineId, target.stepIndex);
      const flow = flows?.find((f) => f.id === target.flowId);
      return !!flow?.source;
    }
  }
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

export function renderGhostPreview(container: HTMLElement, payload: VisualClipboardPayload): void {
  container.empty();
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
    text: t("lash.visual.ghostHint"),
  });
}
