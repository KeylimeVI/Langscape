import type { EditorView } from "@codemirror/view";
import type { Editor } from "obsidian";
import { isInCode } from "../utils/codemirror";

export function isEditorInCode(editor: Editor): boolean {
  const cm = (editor as Editor & { cm?: EditorView }).cm;
  if (!cm?.state) return false;
  return isInCode(cm.state, cm.state.selection.main.from);
}

/** Insert real Ling Gloss markup; the source is usable without Langscape. */
export function insertGloss(editor: Editor): void {
  const from = editor.getCursor("from");
  const to = editor.getCursor("to");
  const before = editor.getLine(from.line).slice(0, from.ch);
  const after = editor.getLine(to.line).slice(to.ch);
  const separateBefore = before || (from.line > 0 && editor.getLine(from.line - 1).trim());
  const followingLine = to.line + 1 < editor.lineCount() && editor.getLine(to.line + 1).trim();
  const prefix = before ? "\n\n" : separateBefore ? "\n" : "";
  const suffix = after ? "\n\n" : followingLine ? "\n" : "";
  const selection = editor.getSelection().trim().replace(/\s*[\r\n\u2028\u2029]+\s*/g, " ");
  const opening = `${prefix}\`\`\`gloss\n\\gla ${selection}`;
  const offset = editor.posToOffset(from);
  editor.replaceSelection(`${opening}\n\\glb \n\`\`\`${suffix}`);
  editor.setCursor(editor.offsetToPos(offset + opening.length));
  editor.focus();
}
