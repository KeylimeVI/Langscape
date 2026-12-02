export interface SyntaxTreeNode {
  label: string;
  children: SyntaxTreeNode[];
}

/**
 * A syntax tree is a complete Markdown line:
 *
 *   {tree: VP(NP(I), V(see), NP(Det(the), Adj(blue), N(sky)))}
 *
 * Labels may contain font spans. The outer brace matcher is balanced, so
 * `{tengwar: text}` inside a label does not terminate the tree.
 */
export function parseSyntaxTreeLine(line: string): SyntaxTreeNode | null {
  const trimmed = line.trim();
  if (!trimmed.startsWith("{tree:")) return null;

  let depth = 0;
  let close = -1;
  for (let i = 0; i < trimmed.length; i++) {
    const char = trimmed[i];
    if (char === "{") depth++;
    else if (char === "}") {
      depth--;
      if (depth === 0) {
        close = i;
        break;
      }
      if (depth < 0) return null;
    }
  }
  if (close !== trimmed.length - 1) return null;

  const body = trimmed.slice(6, close);
  const parser = new TreeParser(body);
  const root = parser.parseNode();
  parser.skipWhitespace();
  if (!root || parser.position !== body.length) return null;
  return root;
}

class TreeParser {
  position = 0;

  constructor(private readonly text: string) {}

  parseNode(): SyntaxTreeNode | null {
    this.skipWhitespace();
    const label = this.readLabel();
    if (label === null) return null;

    const children: SyntaxTreeNode[] = [];
    this.skipWhitespace();
    if (this.peek() !== "(") return { label, children };

    this.position++;
    this.skipWhitespace();
    if (this.peek() === ")") {
      this.position++;
      return { label, children };
    }

    while (this.position < this.text.length) {
      const child = this.parseNode();
      if (!child) return null;
      children.push(child);
      this.skipWhitespace();
      const separator = this.peek();
      if (separator === ",") {
        this.position++;
        this.skipWhitespace();
        continue;
      }
      if (separator === ")") {
        this.position++;
        return { label, children };
      }
      return null;
    }
    return null;
  }

  skipWhitespace(): void {
    while (this.position < this.text.length && /\s/.test(this.text[this.position])) {
      this.position++;
    }
  }

  private peek(): string | undefined {
    return this.text[this.position];
  }

  private readLabel(): string | null {
    if (this.peek() === '"') {
      this.position++;
      let value = "";
      while (this.position < this.text.length) {
        const char = this.text[this.position];
        if (char === "\\") {
          const next = this.text[this.position + 1];
          if (next === undefined) return null;
          value += next;
          this.position += 2;
          continue;
        }
        if (char === '"') {
          this.position++;
          return value;
        }
        value += char;
        this.position++;
      }
      return null;
    }

    const start = this.position;
    let braces = 0;
    let brackets = 0;
    while (this.position < this.text.length) {
      const char = this.text[this.position];
      if (braces === 0 && char === "\\" && this.position + 1 < this.text.length) {
        const next = this.text[this.position + 1];
        if (next === "[" || next === "]" || next === "\\") {
          this.position += 2;
          continue;
        }
      }
      if (char === "{") {
        braces++;
        this.position++;
        continue;
      }
      if (char === "}") {
        if (braces === 0) break;
        braces--;
        this.position++;
        continue;
      }
      if (braces === 0) {
        if (char === "[") {
          brackets++;
          this.position++;
          continue;
        }
        if (char === "]") {
          if (brackets > 0) brackets--;
          this.position++;
          continue;
        }
        if (brackets === 0 && (char === "(" || char === "," || char === ")")) break;
      }
      this.position++;
    }
    if (this.position === start || braces !== 0 || brackets !== 0) return null;
    const value = this.text.slice(start, this.position).trim();
    return value || null;
  }
}

export interface SyntaxTreeLabelSegment {
  type: "text" | "subtext";
  text: string;
  /** Raw start offset in the node label string (including `[` for subtext). */
  start: number;
  /** Raw end offset (exclusive) in the node label string (including `]` for subtext). */
  end: number;
}

/**
 * Split a node label into plain text and `[...]` subtext (feature) segments.
 * Brackets inside `{font: ...}` spans are left untouched; `\[` / `\]` escape
 * literal brackets in node text.
 */
export function parseSyntaxTreeLabel(label: string): SyntaxTreeLabelSegment[] {
  const segments: SyntaxTreeLabelSegment[] = [];
  let textBuffer = "";
  let textStart = 0;
  let i = 0;
  let braces = 0;

  const flushText = (end: number) => {
    if (textBuffer.length > 0) {
      segments.push({ type: "text", text: textBuffer, start: textStart, end });
      textBuffer = "";
    }
  };

  while (i < label.length) {
    const char = label[i];
    if (braces === 0 && char === "\\" && i + 1 < label.length) {
      const next = label[i + 1];
      if (next === "[" || next === "]" || next === "\\") {
        if (textBuffer.length === 0) textStart = i;
        textBuffer += next;
        i += 2;
        continue;
      }
    }
    if (char === "{") {
      if (textBuffer.length === 0) textStart = i;
      braces++;
      textBuffer += char;
      i++;
      continue;
    }
    if (char === "}") {
      if (textBuffer.length === 0) textStart = i;
      if (braces > 0) braces--;
      textBuffer += char;
      i++;
      continue;
    }
    if (braces === 0 && char === "[") {
      const subStart = i;
      let j = i + 1;
      let depth = 1;
      let subBraces = 0;
      let subContent = "";
      while (j < label.length && depth > 0) {
        const c = label[j];
        if (subBraces === 0 && c === "\\" && j + 1 < label.length) {
          const next = label[j + 1];
          if (next === "[" || next === "]" || next === "\\") {
            subContent += next;
            j += 2;
            continue;
          }
        }
        if (c === "{") {
          subBraces++;
          subContent += c;
          j++;
          continue;
        }
        if (c === "}") {
          if (subBraces > 0) subBraces--;
          subContent += c;
          j++;
          continue;
        }
        if (subBraces === 0 && c === "[") {
          depth++;
          subContent += c;
          j++;
          continue;
        }
        if (subBraces === 0 && c === "]") {
          depth--;
          if (depth === 0) {
            j++;
            break;
          }
          subContent += c;
          j++;
          continue;
        }
        subContent += c;
        j++;
      }

      if (depth === 0) {
        flushText(subStart);
        segments.push({
          type: "subtext",
          text: subContent.trim(),
          start: subStart,
          end: j,
        });
        i = j;
        textStart = i;
        continue;
      }
    }

    if (textBuffer.length === 0) textStart = i;
    textBuffer += char;
    i++;
  }

  flushText(label.length);
  return segments;
}

/** Return the trailing `[...]` subtext segment on a label, if any. */
export function getTrailingSyntaxTreeSubtext(label: string): SyntaxTreeLabelSegment | null {
  const segments = parseSyntaxTreeLabel(label);
  const last = segments.at(-1);
  return last?.type === "subtext" ? last : null;
}

/** Wrap a feature string in `[...]`, escaping only when needed to round-trip. */
export function formatSyntaxTreeSubtext(subtext: string): string {
  const trimmed = subtext.trim();
  const direct = `[${trimmed}]`;
  const parsed = parseSyntaxTreeLabel(direct);
  if (
    parsed.length === 1 &&
    parsed[0].type === "subtext" &&
    parsed[0].start === 0 &&
    parsed[0].end === direct.length &&
    parsed[0].text === trimmed
  ) {
    return direct;
  }

  let escaped = "";
  let braces = 0;
  for (const char of trimmed) {
    if (char === "{") {
      braces++;
      escaped += char;
      continue;
    }
    if (char === "}") {
      if (braces > 0) braces--;
      escaped += char;
      continue;
    }
    if (braces === 0 && (char === "\\" || char === "[" || char === "]")) {
      escaped += `\\${char}`;
      continue;
    }
    escaped += char;
  }
  return `[${escaped}]`;
}

/** Replace or remove a specific `[...]` subtext range within a label. */
export function replaceSyntaxTreeSubtext(
  label: string,
  target: { start: number; end: number },
  nextSubtext: string
): string {
  const trimmed = nextSubtext.trim();
  if (!trimmed) {
    return `${label.slice(0, target.start).trimEnd()}${label.slice(target.end)}`.trim();
  }
  return `${label.slice(0, target.start)}${formatSyntaxTreeSubtext(trimmed)}${label.slice(target.end)}`.trim();
}

/** Append a new `[...]` subtext to a label. */
export function appendSyntaxTreeSubtext(label: string, nextSubtext: string): string {
  const trimmed = nextSubtext.trim();
  if (!trimmed) return label;
  return `${label.trim()}${formatSyntaxTreeSubtext(trimmed)}`;
}

/** Serialize a tree back to the single-line `{tree: ...}` Markdown form. */
export function serializeSyntaxTree(root: SyntaxTreeNode): string {
  return `{tree: ${serializeNode(root)}}`;
}

function serializeNode(node: SyntaxTreeNode): string {
  const label = node.label.trim() ? node.label.trim() : '""';
  if (node.children.length === 0) return label;
  return `${label}(${node.children.map(serializeNode).join(", ")})`;
}

/** True when a label can round-trip through the tree parser. */
export function isValidSyntaxTreeLabel(label: string): boolean {
  const value = label.trim();
  if (!value) return true;
  const parsed = parseSyntaxTreeLine(`{tree: ${value}()}`);
  return parsed !== null && parsed.label === value;
}
