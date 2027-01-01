export type GlossKind = "gloss" | "ngloss";

export interface GlossLineFont {
  font: string;
  content: string;
}

export interface GlossParseOptions {
  resolveFont?: (name: string) => boolean;
}

export interface GlossRenderOptions extends GlossParseOptions {
  renderFont?: (fontName: string, text: string) => string;
}

export interface GlossToken {
  type: "simple" | "quoted";
  value: string;
}

export interface GlossCommandToken {
  lineNo: number;
  name: string;
  star: boolean;
  font: string | null;
  params: GlossToken[];
}

export interface GlossOptionStyles {
  global: string[];
  levelA: string[];
  levelB: string[];
  levelC: string[];
  levelX: string[];
  preamble: string[];
  translation: string[];
  source: string[];
}

export interface GlossOptions {
  useMarkup: boolean;
  altSpaces: boolean;
  styles: GlossOptionStyles;
}

export interface GlossElement {
  levels: string[];
}

export interface GlossFonts {
  number: string | null;
  label: string | null;
  preamble: string | null;
  levelA: string | null;
  levelB: string | null;
  levelC: string | null;
  translation: string | null;
  source: string | null;
}

export interface GlossData {
  nlevel: boolean;
  options: GlossOptions;
  fonts: GlossFonts;
  number: { value: string };
  label: string;
  preamble: string;
  elements: GlossElement[];
  translation: string;
  source: string;
}

export type GlossResult<T> =
  | { success: true; data: T }
  | { success: false; errors: string[] };

export interface GlossRenderResult {
  html: string;
  errors: string[];
}

export interface GlossRow {
  kind: "command" | "comment" | "blank" | "raw";
  command: string;
  star: boolean;
  from: number;
  to: number;
  valueFrom: number;
  value: string;
  raw: string;
  indent: string;
}

export interface GlossCommandSpec {
  readonly command: string;
  readonly modes: readonly GlossKind[];
  readonly group: "tier" | "meta" | "option";
}

export const GLOSS_COMMANDS: readonly GlossCommandSpec[];
export const GLOSS_CSS: string;

export function extractGlossLineFont(
  value: string,
  resolveFont?: (name: string) => boolean
): GlossLineFont | null;

export function wrapGlossLineFont(fontName: string, content?: string): string;

export function tokenizeGloss(
  source: string,
  options?: GlossParseOptions
): GlossResult<GlossCommandToken[]>;

export function parseGloss(
  source: string,
  kind?: GlossKind,
  options?: GlossParseOptions
): GlossResult<GlossData>;

export function renderGloss(
  source: string,
  kind?: GlossKind,
  options?: GlossRenderOptions
): GlossRenderResult;

export function glossRows(source: string): GlossRow[];

export function serializeGlossRow(row: Pick<GlossRow, "kind" | "command" | "star" | "value" | "raw">): string;

export function updateGlossRowValue(
  source: string,
  rowIndex: number,
  nextValue: string
): { text: string; from: number; to: number; insert: string } | null;

export function reorderGlossRows(
  source: string,
  fromRowIndex: number,
  toRowIndex: number,
  kind?: GlossKind
): string;

export function appendGlossRow(
  source: string,
  command: string,
  value?: string
): { text: string; rowIndex: number };

export function deleteGlossRow(source: string, rowIndex: number): string;
