import {
  nextVisualId,
  normalizeBindingName,
  type FlowType,
  type NextPropertyOption,
  type NextStepOption,
  type VisualPipeline,
  type VisualPropertyFlow,
  type VisualScript,
  type VisualSource,
  type VisualTemplate,
} from "./visual-types";

export * from "./visual-types";
export { astExprToLash, lashToVisual } from "./visual-parse";
export { visualToLash } from "./visual-compile";

function getSourceFlowType(source: VisualSource): Exclude<FlowType, "none"> {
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

/** Compute the value type carried by a pipeline after `stepCount` steps (defaults to all steps). */
export function getPipelineFlowType(
  pipeline: VisualPipeline,
  stepCount = pipeline.steps.length
): FlowType {
  if (!pipeline.sources.length && !pipeline.steps.length) return "none";
  let current: FlowType;
  if (!pipeline.sources.length) {
    current = "any";
  } else {
    const sourceTypes = new Set(pipeline.sources.map(getSourceFlowType));
    current = sourceTypes.size === 1 ? [...sourceTypes][0] : "any";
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

/** Whether every starting source in this pipeline can be updated in place. */
export function canUpdateInPlace(pipeline: VisualPipeline): boolean {
  if (!pipeline.sources.length) return false;
  return pipeline.sources.every((source) => {
    switch (source.kind) {
      case "folder-notes":
      case "file":
      case "property":
      case "binding":
        return true;
      default:
        return false;
    }
  });
}

/** Whether this pipeline processes multiple notes/items (so a single static file output would collide). */
export function isFolderBatchPipeline(pipeline: VisualPipeline): boolean {
  if (!pipeline.sources.length) return false;
  if (pipeline.sources.length > 1) return true;
  const source = pipeline.sources[0];
  if (source.kind === "folder-notes" || source.kind === "binding") return true;
  if (source.kind === "property" && source.targetKind !== "file") return true;
  return pipeline.steps.some((step) => step.kind === "merge-note" && step.targetKind === "folder");
}

function sourceBindings(source: VisualSource): string[] {
  if (source.kind === "folder-notes") return [normalizeBindingName(source.binding)];
  if (source.kind === "property" && source.targetKind === "folder") {
    return [normalizeBindingName(source.binding)];
  }
  return [];
}

/** Named or anonymous bindings guaranteed to be available across every source branch of this pipeline. */
export function getAvailableBindingsForPipeline(
  pipeline: VisualPipeline,
  priorBindings: readonly string[]
): string[] {
  const shared = new Set<string>(priorBindings);
  for (const step of pipeline.steps) {
    if (step.kind === "merge-note" && step.targetKind === "folder") {
      shared.add(normalizeBindingName(step.binding));
    }
  }
  if (!pipeline.sources.length) return [...shared];

  const perSource = pipeline.sources.map((src) => new Set([...sourceBindings(src), ...shared]));
  const common: string[] = [];
  for (const candidate of perSource[0]) {
    if (candidate && perSource.every((set) => set.has(candidate))) {
      common.push(candidate);
    }
  }
  return common;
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
    if (p.sources.length === 1) {
      for (const name of sourceBindings(p.sources[0])) add(name);
      for (const step of p.steps) {
        if (step.kind === "merge-note" && step.targetKind === "folder") add(step.binding);
      }
    }
  }
  return declared;
}

function propertyFlowTargetNames(flow: VisualPropertyFlow): string[] {
  const names: string[] = [];
  for (const dest of flow.destinations) {
    if (dest.kind === "property") {
      const name = dest.property.trim();
      if (name) names.push(name);
    } else if (flow.source?.kind === "base-property") {
      const name = flow.source.property.trim();
      if (name) names.push(name);
    }
  }
  return names;
}

/** Properties created or updated by earlier pipelines, for surfacing as suggestions in later pipelines. */
export function getVirtualPropertiesBefore(script: VisualScript, pipelineIndex: number): string[] {
  const props = new Set<string>();
  const addFlow = (flow: VisualPropertyFlow) => {
    for (const name of propertyFlowTargetNames(flow)) props.add(name);
  };
  for (let i = 0; i < Math.min(pipelineIndex, script.pipelines.length); i++) {
    const p = script.pipelines[i];
    for (const src of p.sources) {
      if (src.kind === "new-note") {
        for (const f of src.flows) addFlow(f);
      }
    }
    for (const step of p.steps) {
      if (step.kind === "update-properties") {
        for (const f of step.flows) addFlow(f);
      }
    }
    for (const dest of p.destinations) {
      if (dest.kind === "property" && dest.property.trim()) {
        props.add(dest.property.trim());
      }
    }
  }
  return [...props].sort((a, b) => a.localeCompare(b));
}

/** Transform / action options valid after the pipeline's current steps (used initially and for `+` on actions). */
export function getTransformStepOptions(pipeline: VisualPipeline): NextStepOption[] {
  if (!pipeline.sources.length && !pipeline.steps.length) return [];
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
      pipeline.sources.length > 0 &&
      pipeline.steps.length === 0 &&
      pipeline.sources.every(
        (s) => s.kind === "folder-notes" || s.kind === "file" || s.kind === "binding"
      )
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

  return options;
}

/** Save destination options valid for the current pipeline state (used both initially and for `+` multi-save). */
export function getSaveDestinationOptions(
  pipeline: VisualPipeline,
  priorBindings: readonly string[]
): NextStepOption[] {
  if (!pipeline.sources.length && !pipeline.steps.length) return [];
  const flow = getPipelineFlowType(pipeline);
  const bindings = getAvailableBindingsForPipeline(pipeline, priorBindings);
  const isBatch = isFolderBatchPipeline(pipeline);
  const hasInPlace = pipeline.destinations.some((d) => d.kind === "in-place");
  const hasPrint = pipeline.destinations.some((d) => d.kind === "print");
  const options: NextStepOption[] = [];

  if (canUpdateInPlace(pipeline) && !hasInPlace) {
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
  if (!hasPrint) {
    options.push({
      id: "dest-print",
      category: "save",
      icon: "printer",
      labelKey: "lash.visual.dest.print",
    });
  }
  return options;
}

/**
 * Progressive disclosure for an outer pipeline: compute ONLY the focused, valid next actions
 * given its current sources, steps, value type, and whether it is a batch.
 */
export function getNextStepOptions(
  pipeline: VisualPipeline,
  priorBindings: readonly string[]
): NextStepOption[] {
  if ((!pipeline.sources.length && !pipeline.steps.length) || pipeline.destinations.length > 0) {
    return [];
  }
  return [
    ...getTransformStepOptions(pipeline),
    ...getSaveDestinationOptions(pipeline, priorBindings),
  ];
}

/** Transform / function options valid inside an inner property flow (used initially and for `+` on inner actions). */
export function getInnerTransformStepOptions(flow: VisualPropertyFlow): NextPropertyOption[] {
  if (!flow.source) return [];
  return [
    { id: "lsc", category: "transform", icon: "file-code", labelKey: "lash.visual.step.lsc" },
    { id: "lexer", category: "transform", icon: "book-open", labelKey: "lash.visual.step.lexer" },
    { id: "lash", category: "transform", icon: "terminal", labelKey: "lash.visual.step.lash" },
  ];
}

/** Save destination options valid inside an inner property flow (supports saving to multiple properties). */
export function getInnerSaveDestinationOptions(flow: VisualPropertyFlow): NextPropertyOption[] {
  if (!flow.source) return [];
  const hasSame = flow.destinations.some((d) => d.kind === "same");
  const options: NextPropertyOption[] = [
    {
      id: "dest-property",
      category: "save",
      icon: "tag",
      labelKey: "lash.visual.dest.property",
    },
  ];
  if (flow.source.kind === "base-property" && flow.stages.length > 0 && !hasSame) {
    options.push({
      id: "dest-same",
      category: "save",
      icon: "refresh-cw",
      labelKey: "lash.visual.dest.sameProperty",
    });
  }
  return options;
}

/**
 * Progressive disclosure for an inner property flow inside an Edit-note C-block:
 * mirrors the exact same Transform | Save pattern recursively.
 */
export function getNextPropertyStepOptions(flow: VisualPropertyFlow): NextPropertyOption[] {
  if (!flow.source || flow.destinations.length > 0) return [];
  return [
    ...getInnerTransformStepOptions(flow),
    ...getInnerSaveDestinationOptions(flow),
  ];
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
          sources: [{ kind: "folder-notes", folder, binding: "*" }],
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
                  destinations: [{ kind: "property", property: "modern" }],
                },
              ],
            },
          ],
          destinations: [
            folder === "Words"
              ? { kind: "in-place" }
              : { kind: "folder-notes", folder: "Words", binding: "*" },
          ],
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
          sources: [
            {
              kind: "property",
              targetKind: "folder",
              target: folder,
              binding: "*",
              property,
            },
          ],
          steps: [{ id: nextVisualId("s"), kind: "lsc", file: lscFile }],
          destinations: [{ kind: "in-place" }],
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
          sources: [{ kind: "arg", index: 1 }],
          steps: [
            {
              id: nextVisualId("s"),
              kind: "lexer",
              folder,
              keyProperty: "gloss",
              valueFolder: folder,
              valueProperty: property,
            },
            ...(lscFile ? [{ id: nextVisualId("s"), kind: "lsc" as const, file: lscFile }] : []),
          ],
          destinations: [{ kind: "print" }],
        },
      ],
    }),
  },
];
