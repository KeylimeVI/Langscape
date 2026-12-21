import { describe, expect, it, vi } from "vitest";
import type { Editor } from "obsidian";
import { insertGloss } from "../../src/ui/insert-gloss";

function createFakeEditor(initial: string, fromOffset = 0, toOffset = fromOffset) {
  let doc = initial;
  let selFrom = fromOffset;
  let selTo = toOffset;
  const focus = vi.fn();

  const offsetToPos = (offset: number) => {
    const clamped = Math.max(0, Math.min(offset, doc.length));
    const before = doc.slice(0, clamped);
    const lines = before.split("\n");
    return { line: lines.length - 1, ch: lines[lines.length - 1].length };
  };

  const posToOffset = (pos: { line: number; ch: number }) => {
    const lines = doc.split("\n");
    let offset = 0;
    for (let i = 0; i < pos.line; i++) offset += lines[i].length + 1;
    return offset + pos.ch;
  };

  const editor = {
    getCursor: (which?: "from" | "to") => offsetToPos(which === "to" ? selTo : selFrom),
    getLine: (n: number) => doc.split("\n")[n] ?? "",
    lineCount: () => doc.split("\n").length,
    getSelection: () => doc.slice(selFrom, selTo),
    posToOffset,
    offsetToPos,
    replaceSelection: (text: string) => {
      doc = doc.slice(0, selFrom) + text + doc.slice(selTo);
      selFrom = selTo = selFrom + text.length;
    },
    setCursor: (pos: { line: number; ch: number }) => {
      selFrom = selTo = posToOffset(pos);
    },
    focus,
  } as unknown as Editor;

  return {
    editor,
    getDoc: () => doc,
    getCursorOffset: () => selFrom,
    focus,
  };
}

describe("insertGloss", () => {
  it("inserts a standard Ling Gloss fence with \\gla and \\glb and focuses \\gla", () => {
    const fake = createFakeEditor("");
    insertGloss(fake.editor);

    expect(fake.getDoc()).toBe("```gloss\n\\gla \n\\glb \n```");
    expect(fake.getCursorOffset()).toBe("```gloss\n\\gla ".length);
    expect(fake.focus).toHaveBeenCalledTimes(1);
  });

  it("places selected text into \\gla and separates surrounding text cleanly", () => {
    const text = "Before elen\nsíla after";
    const start = "Before ".length;
    const end = start + "elen\nsíla".length;
    const fake = createFakeEditor(text, start, end);

    insertGloss(fake.editor);

    expect(fake.getDoc()).toBe("Before \n\n```gloss\n\\gla elen síla\n\\glb \n```\n\n after");
    expect(fake.getDoc().slice(0, fake.getCursorOffset())).toBe("Before \n\n```gloss\n\\gla elen síla");
  });
});
