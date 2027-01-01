import { readdir, readFile, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { unified } from './.engine/node_modules/unified/index.js';
import remarkParse from './.engine/node_modules/remark-parse/index.js';
import { parseSyntaxTreeLine } from './.engine/.quartz/plugins/langscape-quartz/dist/index.js';

const parser = unified().use(remarkParse);
const FRONTMATTER = /^---[ \t]*\n[^\n]*\n---[ \t]*(?:\n|$)/;

function overlaps(ranges, start, end) {
  return ranges.some(([from, to]) => start < to && end > from);
}

function inlineCodeRanges(node) {
  const ranges = [];
  const walk = (item) => {
    if (item.type === 'inlineCode' && item.position) {
      ranges.push([item.position.start.offset, item.position.end.offset]);
    }
    for (const child of item.children ?? []) walk(child);
  };
  walk(node);
  return ranges;
}

/**
 * Split mixed paragraphs so each valid standalone `{tree: ...}` line becomes
 * its own paragraph. Quartz's Langscape plugin only converts a whole paragraph
 * when every line parses as a tree, so otherwise one malformed or prose line
 * hides the valid trees next to it. Invalid lines and prose stay verbatim,
 * and only top-level paragraphs are inspected, so fenced/indented code and
 * nested block structure are left alone.
 */
export function normalizeSyntaxTreeParagraphs(markdown) {
  if (!markdown.includes('{tree:')) return markdown;
  const header = FRONTMATTER.exec(markdown);
  const prefix = header ? header[0] : '';
  const body = markdown.slice(prefix.length);
  if (!body.includes('{tree:')) return markdown;

  const ast = parser.parse(body);
  const replacements = [];
  for (const node of ast.children) {
    if (node.type !== 'paragraph' || !node.position) continue;
    const start = node.position.start.offset;
    const end = node.position.end.offset;
    if (!Number.isInteger(start) || !Number.isInteger(end)) continue;
    const slice = body.slice(start, end);
    if (!slice.includes('{tree:')) continue;

    const code = inlineCodeRanges(node);
    let offset = start;
    const lines = slice.split('\n').map((text) => {
      const line = { text, start: offset, end: offset + text.length };
      offset = line.end + 1;
      return line;
    });
    const trees = lines.map((line) =>
      !overlaps(code, line.start, line.end) && parseSyntaxTreeLine(line.text.trim()) !== null);
    const treeCount = trees.filter(Boolean).length;
    if (treeCount === 0 || treeCount === trees.length) continue;

    const groups = [];
    let prose = [];
    for (let index = 0; index < lines.length; index++) {
      if (trees[index]) {
        if (prose.length) {
          groups.push(prose.join('\n'));
          prose = [];
        }
        groups.push(lines[index].text.trim());
      } else {
        prose.push(lines[index].text);
      }
    }
    if (prose.length) groups.push(prose.join('\n'));
    replacements.push({ start, end, text: groups.join('\n\n') });
  }
  if (!replacements.length) return markdown;

  let normalized = body;
  for (const replacement of replacements.sort((a, b) => b.start - a.start)) {
    normalized = normalized.slice(0, replacement.start) + replacement.text + normalized.slice(replacement.end);
  }
  return prefix + normalized;
}

export async function normalizeContentSyntaxTrees(contentDir) {
  const entries = await readdir(contentDir, { recursive: true, withFileTypes: true });
  let changed = 0;
  for (const entry of entries) {
    if (!entry.isFile() || !entry.name.toLowerCase().endsWith('.md')) continue;
    const path = join(entry.parentPath, entry.name);
    const markdown = await readFile(path, 'utf8');
    const normalized = normalizeSyntaxTreeParagraphs(markdown);
    if (normalized === markdown) continue;
    await writeFile(path, normalized, 'utf8');
    changed++;
  }
  return changed;
}
