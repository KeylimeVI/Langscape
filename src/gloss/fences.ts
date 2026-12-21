import type { GlossKind } from "../../hosting/runner/gloss/index.mjs";

export interface GlossFence {
  kind: GlossKind;
  /** UTF-16 offset of the opening fence line start. */
  from: number;
  /** UTF-16 offset of the closing fence line end (excluding its newline). */
  to: number;
  /** UTF-16 offset where the body content starts (after the opening fence newline). */
  bodyFrom: number;
  /** UTF-16 offset where the body content ends (before the newline preceding the closing fence). */
  bodyTo: number;
  /** True when the fence has zero body lines (` ```gloss\n``` `). */
  emptyBody: boolean;
  /** Raw body source text. */
  source: string;
}

const OPEN_FENCE_RE = /^ {0,3}(`{3,}|~{3,})([^\r\n]*)$/;
const GLOSS_INFO_RE = /^(gloss|ngloss)$/;

/**
 * Scan a Markdown document for closed, top-level fenced code blocks with info
 * string `gloss` or `ngloss`. Nested fences inside outer code blocks (such as
 * a 4-backtick markdown example) are ignored.
 */
export function findGlossFences(docText: string): GlossFence[] {
  const fences: GlossFence[] = [];
  let active: {
    char: string;
    len: number;
    kind: GlossKind | null;
    from: number;
    bodyFrom: number;
  } | null = null;

  let offset = 0;
  while (offset <= docText.length) {
    let lineEnd = docText.indexOf("\n", offset);
    const hasNewline = lineEnd >= 0;
    if (!hasNewline) lineEnd = docText.length;
    const rawLine = docText.slice(offset, lineEnd);
    const line = rawLine.endsWith("\r") ? rawLine.slice(0, -1) : rawLine;
    const nextOffset = hasNewline ? lineEnd + 1 : docText.length + 1;

    if (!active) {
      const open = OPEN_FENCE_RE.exec(line);
      if (open) {
        const marker = open[1];
        const info = open[2].trim();
        // CommonMark forbids backticks in the info string of a backtick fence.
        if (!(marker[0] === "`" && info.includes("`"))) {
          const langMatch = GLOSS_INFO_RE.exec(info);
          active = {
            char: marker[0],
            len: marker.length,
            kind: langMatch ? (langMatch[1] as GlossKind) : null,
            from: offset,
            bodyFrom: hasNewline ? lineEnd + 1 : docText.length,
          };
        }
      }
    } else {
      const closeRe = new RegExp(`^ {0,3}${active.char}{${active.len},}[ \\t]*$`);
      if (closeRe.test(line)) {
        if (active.kind) {
          const emptyBody = active.bodyFrom >= offset;
          let bodyTo = emptyBody ? active.bodyFrom : offset - 1;
          if (!emptyBody && bodyTo > active.bodyFrom && docText[bodyTo - 1] === "\r") {
            bodyTo -= 1;
          }
          fences.push({
            kind: active.kind,
            from: active.from,
            to: lineEnd,
            bodyFrom: active.bodyFrom,
            bodyTo,
            emptyBody,
            source: emptyBody ? "" : docText.slice(active.bodyFrom, bodyTo),
          });
        }
        active = null;
      }
    }

    if (!hasNewline) break;
    offset = nextOffset;
  }

  return fences;
}
