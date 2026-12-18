import { setIcon } from "obsidian";
import { t } from "../i18n";
import { pickPath, type PathOption } from "../ui/path-picker";
import type { LashCompletionData } from "./autocomplete";
import { LASH_TOKEN_CLASS, tokenizeLashLine } from "./language";
import {
  getVirtualPropertiesBefore,
  nextVisualId,
  type VisualPipeline,
  type VisualScript,
  type VisualSource,
} from "./visual-model";

export interface PropertyHint {
  folder?: string;
  file?: string;
}

export function renderHighlightedLash(container: HTMLElement, code: string): void {
  container.empty();
  const lines = code.split("\n");
  lines.forEach((line, idx) => {
    if (idx > 0) container.append("\n");
    const tokens = tokenizeLashLine(line);
    let pos = 0;
    for (const token of tokens) {
      if (token.from > pos) container.append(line.slice(pos, token.from));
      container.createSpan({
        cls: LASH_TOKEN_CLASS[token.tag],
        text: line.slice(token.from, token.to),
      });
      pos = token.to;
    }
    if (pos < line.length) container.append(line.slice(pos));
  });
}

export function deepClonePipeline(pipeline: VisualPipeline): VisualPipeline {
  const copy = JSON.parse(JSON.stringify(pipeline)) as VisualPipeline;
  copy.id = nextVisualId("p");
  for (const step of copy.steps) {
    step.id = nextVisualId("s");
    if (step.kind === "update-properties") {
      for (const f of step.flows) {
        f.id = nextVisualId("pf");
        for (const st of f.stages) st.id = nextVisualId("ms");
      }
    }
  }
  for (const src of copy.sources) {
    if (src.kind === "new-note") {
      for (const f of src.flows) {
        f.id = nextVisualId("pf");
        for (const st of f.stages) st.id = nextVisualId("ms");
      }
    }
  }
  return copy;
}

export function isPipelineEmpty(pipeline: VisualPipeline): boolean {
  return pipeline.sources.length === 0 && pipeline.steps.length === 0;
}

export function isFreshBlankScript(script: VisualScript): boolean {
  return script.pipelines.length === 1 && isPipelineEmpty(script.pipelines[0]);
}

export function nextArgumentIndex(sources: readonly VisualSource[]): number {
  const used = new Set<number>();
  for (const src of sources) {
    if (src.kind === "arg") used.add(src.index);
  }
  let idx = 1;
  while (used.has(idx)) idx++;
  return idx;
}

export function renderArrow(parent: HTMLElement): void {
  const doc = parent.ownerDocument;
  const span = parent.createSpan({ cls: "langscape-f-arrow", attr: { "aria-hidden": "true" } });
  const svg = doc.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 0 16 26");
  svg.setAttribute("width", "16");
  svg.setAttribute("height", "26");
  svg.setAttribute("fill", "none");
  svg.setAttribute("stroke", "currentColor");
  svg.setAttribute("stroke-width", "1.75");
  svg.setAttribute("stroke-linecap", "round");
  svg.setAttribute("stroke-linejoin", "round");
  const stem = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  stem.setAttribute("d", "M8 2V22");
  const head = doc.createElementNS("http://www.w3.org/2000/svg", "path");
  head.setAttribute("d", "M3.75 17.5L8 22.5L12.25 17.5");
  svg.append(stem, head);
  span.appendChild(svg);
}

export async function copyTextToClipboard(text: string, doc: Document): Promise<boolean> {
  const nav = (doc.defaultView ?? window).navigator;
  if (nav?.clipboard?.writeText) {
    try {
      await nav.clipboard.writeText(text);
      return true;
    } catch {
      // Fall back to execCommand below
    }
  }
  const textarea = doc.createElement("textarea");
  textarea.value = text;
  textarea.setAttribute("readonly", "");
  textarea.style.position = "fixed";
  textarea.style.opacity = "0";
  textarea.style.pointerEvents = "none";
  doc.body.appendChild(textarea);
  textarea.select();
  try {
    return doc.execCommand?.("copy") ?? false;
  } catch {
    return false;
  } finally {
    textarea.remove();
  }
}

export function makeAddMoreBtn(
  parent: HTMLElement,
  cls: string,
  dataAttr: string,
  label: string,
  active: boolean,
  onToggle: () => void
): HTMLButtonElement {
  const btn = parent.createEl("button", {
    cls: `langscape-f-add-more-btn ${cls}${active ? " is-active" : ""}`,
    attr: { type: "button", [dataAttr]: "true", "aria-label": label, title: label },
  });
  setIcon(btn, "plus");
  btn.addEventListener("click", onToggle);
  return btn;
}

export function makeOptionBtn(
  parent: HTMLElement,
  variantCls: string,
  icon: string,
  label: string,
  dataAttr: string,
  dataValue: string,
  onClick: () => void
): HTMLButtonElement {
  const btn = parent.createEl("button", {
    cls: `langscape-f-option-btn ${variantCls}`,
    attr: { type: "button", [dataAttr]: dataValue },
  });
  setIcon(
    btn.createSpan({ cls: "langscape-f-chip-icon", attr: { "aria-hidden": "true" } }),
    icon
  );
  btn.createSpan({ text: label });
  btn.addEventListener("click", onClick);
  return btn;
}

export function addChipRemove(
  chip: HTMLElement,
  disabled: boolean,
  onRemove: () => void
): HTMLButtonElement {
  const btn = chip.createEl("button", {
    cls: "langscape-v-chip-remove",
    attr: {
      type: "button",
      "aria-label": t("lash.visual.remove"),
      title: t("lash.visual.remove"),
    },
  });
  btn.disabled = disabled;
  setIcon(btn, "trash-2");
  btn.addEventListener("click", onRemove);
  return btn;
}

export function makeIconBtn(
  parent: HTMLElement,
  icon: string,
  label: string,
  disabled: boolean,
  onClick: () => void
): HTMLButtonElement {
  const btn = parent.createEl("button", {
    cls: "langscape-v-icon-btn",
    attr: { type: "button", "aria-label": label, title: label },
  });
  btn.disabled = disabled;
  setIcon(btn, icon);
  btn.addEventListener("click", onClick);
  return btn;
}

export function renderArgPicker(
  parent: HTMLElement,
  currentIndex: number,
  vaultArgs: readonly string[] | undefined,
  editable: boolean,
  onChange: (index: number) => void
): void {
  if (!editable) {
    parent.createSpan({ cls: "langscape-v-static-chip", text: `$${currentIndex}` });
    return;
  }
  const argCount = Math.max(currentIndex, vaultArgs?.length ?? 0, 3);
  const select = parent.createEl("select", { cls: "langscape-v-select" });
  for (let i = 1; i <= argCount; i++) {
    const preview = vaultArgs?.[i - 1];
    const label = preview !== undefined ? `$${i} (${preview.slice(0, 18)})` : `$${i}`;
    const opt = select.createEl("option", { text: label, attr: { value: String(i) } });
    if (i === currentIndex) opt.selected = true;
  }
  select.addEventListener("change", () => onChange(Number(select.value) || 1));
}

export function makeTextField(
  parent: HTMLElement,
  value: string,
  placeholder: string,
  editable: boolean,
  monospace: boolean,
  onInput: (value: string) => void,
  onBlur?: () => void
): HTMLElement {
  if (!editable) {
    return parent.createSpan({
      cls: `langscape-v-static-text${monospace ? " is-mono" : ""}`,
      text: value ? (monospace ? value : JSON.stringify(value)) : placeholder,
    });
  }
  const input = parent.createEl("input", {
    cls: `langscape-v-input${monospace ? " is-mono" : ""}`,
    attr: { type: "text", placeholder, spellcheck: "false" },
  });
  input.value = value;
  input.addEventListener("input", () => onInput(input.value));
  if (onBlur) input.addEventListener("blur", onBlur);
  return input;
}

export function makePickerPill(opts: {
  parent: HTMLElement;
  cls: string;
  icon: string;
  label: string;
  isEmpty: boolean;
  editable: boolean;
  title: string;
  placeholder: string;
  allowCustom: boolean;
  initialValue: string;
  loadVaultData: () => Promise<LashCompletionData>;
  getOptions: (data: LashCompletionData) => PathOption[];
  onPick: (chosen: string) => void;
}): HTMLElement {
  const baseCls = opts.cls ? `langscape-v-pill ${opts.cls}` : "langscape-v-pill";
  const emptyCls = opts.isEmpty ? " is-empty" : "";
  if (!opts.editable) {
    const span = opts.parent.createSpan({
      cls: `${baseCls} langscape-v-pill-static${emptyCls}`,
    });
    setIcon(
      span.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }),
      opts.icon
    );
    span.createSpan({ cls: "langscape-v-pill-text", text: opts.label });
    return span;
  }
  const btn = opts.parent.createEl("button", {
    cls: `${baseCls}${emptyCls}`,
    attr: { type: "button" },
  });
  setIcon(
    btn.createSpan({ cls: "langscape-v-pill-icon", attr: { "aria-hidden": "true" } }),
    opts.icon
  );
  btn.createSpan({ cls: "langscape-v-pill-text", text: opts.label });
  btn.addEventListener("click", async () => {
    const data = await opts.loadVaultData();
    const chosen = await pickPath(
      {
        title: opts.title,
        placeholder: opts.placeholder,
        options: opts.getOptions(data),
        allowCustom: opts.allowCustom,
        initialValue: opts.initialValue,
      },
      btn
    );
    if (chosen !== null) opts.onPick(chosen);
  });
  return btn;
}

export function collectPropertyOptions(
  data: LashCompletionData,
  script: VisualScript,
  hints: readonly PropertyHint[],
  pipelineIndex: number
): PathOption[] {
  const localProps = new Set<string>();
  for (const hint of hints) {
    if (hint.file) {
      for (const p of data.propertiesByFile.get(hint.file) ?? []) localProps.add(p);
    } else if (hint.folder) {
      const prefix = hint.folder === "/" ? "" : `${hint.folder}/`;
      for (const [path, props] of data.propertiesByFile.entries()) {
        if (path.startsWith(prefix) && !path.slice(prefix.length).includes("/")) {
          for (const p of props) localProps.add(p);
        }
      }
    }
  }
  const virtualProps = getVirtualPropertiesBefore(script, pipelineIndex);
  const seen = new Set<string>();
  const options: PathOption[] = [];
  const push = (prop: string, detail?: string) => {
    if (!prop || seen.has(prop)) return;
    seen.add(prop);
    options.push({ path: prop, kind: "file", icon: "tag", detail });
  };
  for (const p of [...localProps].sort((a, b) => a.localeCompare(b))) push(p, "note");
  for (const p of virtualProps) push(p, "earlier step");
  for (const p of data.allProperties) push(p, "vault");
  return options;
}

export function collectPipelinePropertyHints(pipeline: VisualPipeline): PropertyHint[] {
  const hints: PropertyHint[] = [];
  for (const src of pipeline.sources) {
    if (src.kind === "folder-notes") hints.push({ folder: src.folder });
    else if (src.kind === "file") hints.push({ file: src.path });
    else if (src.kind === "property" && src.targetKind === "folder") {
      hints.push({ folder: src.target });
    } else if (src.kind === "property" && src.targetKind === "file") {
      hints.push({ file: src.target });
    }
  }
  return hints;
}
