import { isMap, isScalar, parseDocument, visit, type Document } from "yaml";

/** A note is a value. Keep its original bytes for plain copies and its YAML tree for edits. */
export class Note {
  private constructor(
    readonly path: string,
    private readonly yaml: Document,
    private readonly body: string,
    private readonly newline: string,
    private readonly bom: string,
    private readonly original?: string,
  ) {}

  static read(path: string, source: string): Note {
    const bom = source.startsWith("\uFEFF") ? "\uFEFF" : "";
    let body = source.slice(bom.length);
    const open = /^---[ \t]*\r?\n/.exec(body);
    let header = "";
    if (open) {
      const rest = body.slice(open[0].length);
      const close = /^(?:---|\.\.\.)[ \t]*(?:\r?\n|$)/m.exec(rest);
      if (!close) throw new Error(`${path}: unclosed frontmatter.`);
      header = rest.slice(0, close.index);
      body = rest.slice(close.index + close[0].length);
    }
    const yaml: Document = parseDocument(header);
    if (yaml.errors.length) throw new Error(`${path}: ${yaml.errors[0].message}`);
    if (yaml.contents === null) yaml.contents = yaml.createNode({});
    if (!isMap(yaml.contents) || yaml.contents.items.some(p => !isScalar(p.key) || typeof p.key.value !== "string")) {
      throw new Error(`${path}: expected a YAML map with text keys.`);
    }
    return new Note(path, yaml, body, source.includes("\r\n") ? "\r\n" : "\n", bom, source);
  }

  get(key: string): string {
    const value = this.yaml.get(key);
    if (typeof value !== "string") throw new Error(`${this.path}: expected a text property '${key}'.`);
    return value;
  }

  private editable() {
    // Replacing a referenced anchor or transplanting an alias can change unrelated fields.
    visit(this.yaml, { Alias: () => { throw new Error(`${this.path}: cannot merge frontmatter containing YAML aliases.`); } });
    return this.yaml.clone();
  }

  withFields(fields: Map<string, string>): Note {
    const yaml = this.editable();
    for (const [key, value] of fields) yaml.set(key, value);
    return new Note(this.path, yaml, this.body, this.newline, this.bom);
  }

  merge(right: Note): Note {
    const yaml = this.editable();
    const from = right.editable();
    if (isMap(from.contents)) {
      for (const pair of from.contents.items) {
        const key = isScalar(pair.key) ? String(pair.key.value) : String(pair.key);
        yaml.set(key, pair.value);
      }
    }
    return new Note(this.path, yaml, right.body || this.body, this.newline, this.bom);
  }

  render(): string {
    if (this.original !== undefined) return this.original;
    const header = this.yaml.toString({ lineWidth: 0 }).replace(/\n/g, this.newline);
    return `${this.bom}---${this.newline}${header}---${this.newline}${this.body}`;
  }
}
