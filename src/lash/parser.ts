type Token = { text: string; line: number };
export type Field = { owner: string; key: string };
export type Expression = { line: number } & (
  | { kind: "text"; value: string }
  | { kind: "ref"; name: string }
  | { kind: "property"; field: Field }
  | { kind: "note"; assignments: Assignment[] }
  | { kind: "lexer"; keys: Field; values: Field }
  | { kind: "merge"; left: Expression; right: Expression }
  | { kind: "pipe"; input: Expression; stage: Expression }
);
export type Assignment = { field: Field; value: Expression };
export type Pipeline = { value: Expression; destination?: string };

function tokenize(source: string): Token[] {
  const tokens: Token[] = [];
  const pattern = /[ \t]+|#[^\n]*|\n|<<|>>|[{}(),:;<>+]|"(?:\\[^\n]|[^"\\\n])*"|`[^`\n]+`|[^\s#{}(),:;<>+"`]+/gy;
  let line = 1;
  source = source.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  while (pattern.lastIndex < source.length) {
    const text = pattern.exec(source)?.[0];
    if (!text) throw new Error(`Line ${line}: unexpected character or unterminated quote.`);
    if (!/^[ \t#]/.test(text)) tokens.push({ text, line });
    if (text === "\n") line++;
  }
  tokens.push({ text: "", line });
  return tokens;
}

/** Parse the entire script before evaluating anything. Lower both arrow directions to one AST. */
export function parseLash(source: string): Pipeline[] {
  const tokens = tokenize(source);
  let cursor = 0;
  const peek = () => tokens[cursor].text;
  function accept(text: string): boolean {
    if (peek() !== text) return false;
    cursor++;
    return true;
  }
  const fail = (message: string): never => {
    throw new Error(`Line ${tokens[cursor].line}: ${message} Found ${JSON.stringify(peek()) || "end of script"}.`);
  };
  function expect(text: string) {
    if (!accept(text)) fail(`Expected '${text}'.`);
  }
  function skipLines() { while (accept("\n")) { /* continuation */ } }
  function name(): string {
    const text = peek();
    if (!text || /^[\n{}(),:;<>+"]/.test(text)) fail("Expected a name or path.");
    cursor++;
    return text.startsWith("`") ? text.slice(1, -1) : text;
  }
  function field(): Field {
    const owner = peek() === ":" ? "" : name();
    expect(":");
    return { owner, key: name() };
  }
  function atom(): Expression {
    const { line, text } = tokens[cursor];
    if (accept("(")) {
      skipLines();
      const inner = expression();
      skipLines();
      expect(")");
      return inner;
    }
    if (accept("{")) {
      const assignments: Assignment[] = [];
      skipLines();
      while (!accept("}")) {
        const { value, target } = statement();
        if (target?.kind !== "property") return fail("A constructor must write to a property.");
        assignments.push({ field: target.field, value });
        separator("}");
      }
      return { kind: "note", assignments, line };
    }
    if (text.startsWith('"')) {
      let value: string;
      try { value = JSON.parse(text); } catch { return fail("Invalid string escape."); }
      cursor++;
      return { kind: "text", value, line };
    }
    if (text === ":" || tokens[cursor + 1]?.text === ":") return { kind: "property", field: field(), line };
    const ref = name();
    if (ref === "lexer" && accept("(")) {
      const keys = field();
      expect(",");
      const values = field();
      expect(")");
      return { kind: "lexer", keys, values, line };
    }
    return { kind: "ref", name: ref, line };
  }
  function merge(): Expression {
    let expr = atom();
    while (accept("+")) {
      skipLines();
      expr = { kind: "merge", left: expr, right: atom(), line: expr.line };
    }
    return expr;
  }
  function expression(): Expression {
    let expr = merge();
    const direction = peek();
    if (direction === "<") {
      const stages = [expr];
      while (accept("<")) { skipLines(); stages.push(merge()); }
      expr = stages.pop()!;
      for (const stage of stages.reverse()) expr = { kind: "pipe", input: expr, stage, line: stage.line };
    } else {
      while (accept(">")) {
        skipLines();
        const stage = merge();
        expr = { kind: "pipe", input: expr, stage, line: stage.line };
      }
    }
    if (peek() === "<" || peek() === ">") fail("Parenthesize mixed pipe directions.");
    return expr;
  }
  function statement(): { value: Expression; target?: Expression } {
    const left = expression();
    if (accept("<<")) { skipLines(); return { value: expression(), target: left }; }
    if (accept(">>")) { skipLines(); return { value: left, target: atom() }; }
    return { value: left };
  }
  function separator(end: string) {
    if (peek() !== end && !accept(";") && !accept("\n")) fail("Expected a newline or ';'.");
    skipLines();
  }
  const script: Pipeline[] = [];
  skipLines();
  while (peek()) {
    const { value, target } = statement();
    if (target && target.kind !== "ref") return fail("Expected a Markdown destination path.");
    script.push({ value, destination: target?.name });
    separator("");
  }
  if (!script.length) fail("Enter a Lash pipeline.");
  return script;
}
