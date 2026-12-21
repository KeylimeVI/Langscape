// Pure browser/Node interlinear gloss core compatible with obsidian-ling-gloss
// (`gloss` and `ngloss` fenced code blocks).
// Adapted in part from obsidian-ling-gloss (MIT License, Copyright (c) 2023 Mijyuoon).

const NEWLINE_RE = /\r\n|[\r\n\u2028\u2029]/;
const INDENT_RE = /^[ \t\v\f\u00A0]+/;
const COMMAND_LINE_RE = /^\\([A-Za-z][A-Za-z0-9_-]*)(\*)?(?:([ \t\v\f\u00A0]+)([\s\S]*))?$/;

const TIER_COMMANDS = ['gla', 'glb', 'glc'];
const TIER_COMMAND_SET = new Set(TIER_COMMANDS);

const SET_OPTION_TABLE = {
  style: { type: 'list', key: ['styles', 'global'] },
  exstyle: { type: 'list', key: ['styles', 'preamble'] },
  glastyle: { type: 'list', key: ['styles', 'levelA'] },
  glbstyle: { type: 'list', key: ['styles', 'levelB'] },
  glcstyle: { type: 'list', key: ['styles', 'levelC'] },
  glxstyle: { type: 'list', key: ['styles', 'levelX'] },
  ftstyle: { type: 'list', key: ['styles', 'translation'] },
  srcstyle: { type: 'list', key: ['styles', 'source'] },
  glaspaces: { type: 'flag', key: ['altSpaces'] },
  markup: { type: 'flag', key: ['useMarkup'] },
};

export const GLOSS_COMMANDS = Object.freeze([
  { command: 'gla', modes: ['gloss'], group: 'tier' },
  { command: 'glb', modes: ['gloss'], group: 'tier' },
  { command: 'glc', modes: ['gloss'], group: 'tier' },
  { command: 'gl', modes: ['ngloss'], group: 'tier' },
  { command: 'ft', modes: ['gloss', 'ngloss'], group: 'meta' },
  { command: 'ex', modes: ['gloss', 'ngloss'], group: 'meta' },
  { command: 'lbl', modes: ['gloss', 'ngloss'], group: 'meta' },
  { command: 'src', modes: ['gloss', 'ngloss'], group: 'meta' },
  { command: 'num', modes: ['gloss', 'ngloss'], group: 'meta' },
  { command: 'set', modes: ['gloss', 'ngloss'], group: 'option' },
]);

export const GLOSS_CSS = [
  '.ling-gloss{width:100%;display:flex;margin-block:1em;line-height:1.45}',
  '.ling-gloss-number{padding-inline-end:1em;white-space:nowrap}',
  '.ling-gloss-number::before{content:"("}',
  '.ling-gloss-number::after{content:")"}',
  '.ling-gloss-number:empty{display:none}',
  '.ling-gloss-body{flex:1 1 auto;min-width:0}',
  '.ling-gloss-body > div:not(:last-child){margin-bottom:0.45em}',
  '.ling-gloss-preamble{font-weight:600}',
  '.ling-gloss-elements{display:flex;flex-wrap:wrap;gap:0.75em 1.1em}',
  '.ling-gloss-element{white-space:nowrap}',
  '.ling-gloss-element > div:empty::before{content:"\\00a0"}',
  '.ling-gloss-level-a{font-style:italic}',
  '.ling-gloss-level-a.ling-style-cjk{font-style:normal!important}',
  '.ling-gloss-postamble{display:flex;flex-wrap:wrap;gap:0 0.5em}',
  '.ling-gloss-translation{font-style:italic}',
  '.ling-gloss-translation::before{content:"\\201C"}',
  '.ling-gloss-translation::after{content:"\\201D"}',
  '.ling-gloss-source::before{content:"("}',
  '.ling-gloss-source::after{content:")"}',
  '.ling-gloss-element.ling-gloss-align-left{text-align:start}',
  '.ling-gloss-element.ling-gloss-align-right{text-align:end}',
  '.ling-gloss-element.ling-gloss-align-center{text-align:center}',
  '.ling-gloss-source.ling-style-right{flex-grow:1!important;text-align:right!important}',
  '.ling-gloss-source.ling-style-line{flex-grow:1!important;flex-basis:100%!important}',
  '.ling-gloss-source.ling-style-alt::before{content:"["!important}',
  '.ling-gloss-source.ling-style-alt::after{content:"]"!important}',
  '.ling-gloss-error{margin:0.4em 0;color:var(--text-error,#d93025);font-style:italic}',
  '.ling-gloss-error::before{content:"\\274C ";font-style:normal}',
  '.ling-gloss-empty{margin-block:0.5em;color:var(--text-muted,var(--gray,#777));font-style:italic}',
].join('');

function escapeHtml(text) {
  return String(text).replace(/[&<>"']/g, (ch) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&#39;',
  })[ch]);
}

function sanitizeCssClasses(classes) {
  return classes
    .filter((cls) => typeof cls === 'string' && cls.length > 0)
    .map((cls) => `ling-style-${cls.replace(/[^a-z0-9_-]+/ig, '-')}`);
}

function formatWhitespace(text) {
  return text.trim().replace(/\s+/g, ' ');
}

function normalizeFontSpans(line, fontSpansFn) {
  if (typeof fontSpansFn !== 'function') return [];
  let spans;
  try {
    spans = fontSpansFn(line);
  } catch {
    return [];
  }
  if (!Array.isArray(spans) || spans.length === 0) return [];
  return spans
    .filter(
      (span) =>
        span &&
        typeof span.from === 'number' &&
        typeof span.to === 'number' &&
        Number.isInteger(span.from) &&
        Number.isInteger(span.to) &&
        span.from >= 0 &&
        span.to > span.from &&
        span.to <= line.length,
    )
    .sort((a, b) => a.from - b.from || b.to - a.to);
}

function pushToken(buffer, tokens, quoted) {
  if (quoted || buffer.length > 0) {
    tokens.push({ type: quoted ? 'quoted' : 'simple', value: buffer.join('') });
    buffer.length = 0;
  }
}

function tokenizeLine(lineNo, line, fontSpansFn) {
  const spans = normalizeFontSpans(line, fontSpansFn);
  let spanIdx = 0;
  let isEscape = false;
  let isQuoted = false;
  const buffer = [];
  const tokens = [];

  for (let i = 0; i < line.length; ) {
    if (!isEscape) {
      while (spanIdx < spans.length && spans[spanIdx].from < i) spanIdx++;
      if (spanIdx < spans.length && spans[spanIdx].from === i) {
        const span = spans[spanIdx];
        buffer.push(line.slice(span.from, span.to));
        i = span.to;
        spanIdx++;
        continue;
      }
    }

    const char = line[i];
    i += 1;

    if (isEscape) {
      isEscape = false;
      if (char === '[' || char === ']') {
        buffer.push(char);
      } else {
        buffer.push('^', char);
      }
    } else if (isQuoted) {
      if (char === '[') {
        throw new Error(`found an invalid “[” (line ${lineNo})`);
      } else if (char === '^') {
        isEscape = true;
      } else if (char === ']') {
        pushToken(buffer, tokens, true);
        isQuoted = false;
      } else {
        buffer.push(char);
      }
    } else {
      if (char === ']') {
        throw new Error(`found an invalid “]” (line ${lineNo})`);
      } else if (char === '^') {
        isEscape = true;
      } else if (
        char === '[' ||
        char === ' ' ||
        char === '\t' ||
        char === '\v' ||
        char === '\f' ||
        char === '\u00A0'
      ) {
        pushToken(buffer, tokens, false);
        isQuoted = char === '[';
      } else {
        buffer.push(char);
      }
    }
  }

  if (isEscape) {
    buffer.push('^');
  }
  if (isQuoted) {
    throw new Error(`found a “[” without a matching “]” (line ${lineNo})`);
  }
  pushToken(buffer, tokens, false);
  return tokens;
}

function tryGetCommand(lineNo, token) {
  if (!token || token.type !== 'simple') return null;
  if (!token.value.startsWith('\\')) return null;
  const star = token.value.endsWith('*');
  const name = star ? token.value.slice(1, -1) : token.value.slice(1);
  if (!name) return null;
  return { lineNo, name, star, params: [] };
}

export function tokenizeGloss(source, options = {}) {
  const fontSpansFn = options?.fontSpans;
  const commands = [];
  const errors = [];
  let lineNo = 0;

  for (const rawLine of String(source ?? '').split(NEWLINE_RE)) {
    lineNo += 1;
    const indent = INDENT_RE.test(rawLine);
    const trimmed = rawLine.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;

    try {
      const tokens = tokenizeLine(lineNo, trimmed, fontSpansFn);
      const command = indent ? commands[commands.length - 1] ?? null : tryGetCommand(lineNo, tokens.shift());
      if (!command) {
        throw new Error(`found values without a command (line ${lineNo})`);
      }
      command.params.push(...tokens);
      if (!indent) {
        commands.push(command);
      }
    } catch (error) {
      errors.push(error instanceof Error ? error.message : String(error));
    }
  }

  return errors.length > 0 ? { success: false, errors } : { success: true, data: commands };
}

function createEmptyGlossData(nlevel) {
  return {
    nlevel,
    options: {
      useMarkup: false,
      altSpaces: false,
      styles: {
        global: [],
        levelA: [],
        levelB: [],
        levelC: [],
        levelX: [],
        preamble: [],
        translation: [],
        source: [],
      },
    },
    number: { value: '' },
    label: '',
    preamble: '',
    elements: [],
    translation: '',
    source: '',
  };
}

function ensureArrayLength(arr, len, factory) {
  while (arr.length < len) arr.push(factory(arr.length));
}

function gatherValuesQuoted(params) {
  const result = [];
  for (const param of params) {
    if (param.type === 'quoted') {
      const group = result[result.length - 1];
      if (!group) continue;
      group.push(param.value);
    } else {
      result.push([param.value]);
    }
  }
  return result;
}

function updateObjectField(object, keys, updater) {
  let target = object;
  for (let i = 0; i < keys.length - 1; i += 1) {
    target = target[keys[i]];
  }
  const key = keys[keys.length - 1];
  target[key] = updater(target[key]);
}

export function parseGloss(source, kind = 'gloss', options = {}) {
  const nlevel = kind === 'ngloss';
  const tokenized = tokenizeGloss(source, options);
  if (!tokenized.success) return tokenized;

  const data = createEmptyGlossData(nlevel);
  const errors = [];

  for (const command of tokenized.data) {
    const { name, params, star, lineNo } = command;
    try {
      switch (name) {
        case 'ex':
          if (params.length > 0) data.preamble = params.map((p) => p.value).join(' ');
          break;
        case 'ft':
          if (params.length > 0) data.translation = params.map((p) => p.value).join(' ');
          break;
        case 'lbl':
          if (params.length > 0) data.label = params.map((p) => p.value).join(' ');
          break;
        case 'src':
          if (params.length > 0) data.source = params.map((p) => p.value).join(' ');
          break;
        case 'num':
          if (params.length > 1) {
            throw new Error(`more than one value provided to “${name}” command`);
          }
          if (params.length === 1) data.number.value = params[0].value;
          break;
        case 'gla':
        case 'glb':
        case 'glc': {
          if (data.nlevel) {
            throw new Error(`command “${name}” is only allowed in regular mode`);
          }
          if (params.length === 0) break;
          const level = name === 'gla' ? 0 : name === 'glb' ? 1 : 2;
          ensureArrayLength(data.elements, params.length, () => ({ levels: [] }));
          for (let index = 0; index < data.elements.length; index += 1) {
            const elem = data.elements[index];
            ensureArrayLength(elem.levels, level + 1, () => '');
            elem.levels[level] = params[index]?.value ?? '';
          }
          break;
        }
        case 'gl': {
          if (!data.nlevel) {
            throw new Error(`command “${name}” is only allowed in n-level mode`);
          }
          if (params.length === 0) break;
          if (params[0]?.type !== 'simple') {
            throw new Error(`invalid gloss element provided to “${name}” command`);
          }
          const bits = gatherValuesQuoted(params);
          const maxLevel = bits.reduce((acc, el) => Math.max(acc, el.length), 0);
          ensureArrayLength(data.elements, bits.length, () => ({ levels: [] }));
          for (let index = 0; index < data.elements.length; index += 1) {
            const elem = data.elements[index];
            ensureArrayLength(elem.levels, maxLevel, (bit) => bits[index][bit] ?? '');
            for (let bit = 0; bit < maxLevel; bit += 1) {
              elem.levels[bit] = bits[index][bit] ?? '';
            }
          }
          break;
        }
        case 'set': {
          const [optionParam, ...valueParams] = params;
          if (!optionParam || optionParam.type !== 'simple') {
            if (params.length === 0) break;
            throw new Error(`no option name provided to “${name}” command`);
          }
          const option = SET_OPTION_TABLE[optionParam.value];
          if (!option) {
            throw new Error(`unknown option “${optionParam.value}” provided to “${name}” command`);
          }
          if (option.type === 'flag') {
            if (valueParams.length > 0) {
              throw new Error(`more than no values provided to “${name}” command`);
            }
            updateObjectField(data.options, option.key, () => !star);
          } else if (option.type === 'list') {
            if (!star && valueParams.length === 0) {
              throw new Error(`no values provided to “${name}” command`);
            }
            updateObjectField(data.options, option.key, (current) => {
              const next = valueParams.map((p) => p.value);
              return star ? next : [...current, ...next];
            });
          }
          break;
        }
        default:
          throw new Error(`command “${name}” is not known`);
      }
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      errors.push(`${msg} (line ${lineNo})`);
    }
  }

  if (errors.length > 0) return { success: false, errors };
  return { success: true, data };
}

function replaceAltSpacesInSpan(spanText) {
  if (spanText.startsWith('{font:')) {
    const pipe = spanText.indexOf('|');
    if (pipe > 0 && spanText.endsWith('}')) {
      return spanText.slice(0, pipe + 1) + spanText.slice(pipe + 1, -1).replace(/_+/g, ' ') + '}';
    }
  } else if (spanText.startsWith('{') && spanText.endsWith('}')) {
    const colon = spanText.indexOf(':');
    if (colon > 0) {
      return spanText.slice(0, colon + 1) + spanText.slice(colon + 1, -1).replace(/_+/g, ' ') + '}';
    }
  } else if (spanText.startsWith("'''") && spanText.endsWith("'''")) {
    const inner = spanText.slice(3, -3);
    const sep = inner.search(/\s/);
    if (sep > 0) {
      return "'''" + inner.slice(0, sep) + inner.slice(sep).replace(/_+/g, ' ') + "'''";
    }
  }
  return spanText.replace(/_+/g, ' ');
}

function applyAltSpaces(text, fontSpansFn) {
  if (!text.includes('_')) return text;
  const spans = normalizeFontSpans(text, fontSpansFn);
  if (spans.length === 0) return text.replace(/_+/g, ' ');
  let out = '';
  let cursor = 0;
  for (const span of spans) {
    if (span.from > cursor) {
      out += text.slice(cursor, span.from).replace(/_+/g, ' ');
    }
    out += replaceAltSpacesInSpan(text.slice(span.from, span.to));
    cursor = span.to;
  }
  if (cursor < text.length) {
    out += text.slice(cursor).replace(/_+/g, ' ');
  }
  return out;
}

function levelMetadata(levelNo) {
  switch (levelNo) {
    case 0: return ['level-a', 'levelA'];
    case 1: return ['level-b', 'levelB'];
    case 2: return ['level-c', 'levelC'];
    default: return ['level-x', 'levelX'];
  }
}

function renderDiv(classNames, innerHtml) {
  const cls = classNames.filter(Boolean).join(' ');
  return `<div class="${escapeHtml(cls)}">${innerHtml}</div>`;
}

function renderErrorsHtml(errors) {
  return `<div class="ling-gloss-errors">${errors
    .map((error) => renderDiv(['ling-gloss-error'], escapeHtml(error)))
    .join('')}</div>`;
}

export function renderGloss(source, kind = 'gloss', options = {}) {
  const parsed = parseGloss(source, kind, options);
  if (!parsed.success) {
    return { html: renderErrorsHtml(parsed.errors), errors: parsed.errors };
  }

  const data = parsed.data;
  const { styles, altSpaces, useMarkup } = data.options;

  if (useMarkup) {
    const errors = ['advanced markup is not supported at the time'];
    return { html: renderErrorsHtml(errors), errors };
  }

  const inline = typeof options?.inline === 'function' ? options.inline : escapeHtml;
  const fontSpansFn = options?.fontSpans;
  const format = (text, { glaSpaces = false } = {}) => {
    let value = text;
    if (glaSpaces) value = applyAltSpaces(value, fontSpansFn);
    value = formatWhitespace(value);
    return value ? inline(value) : '';
  };

  const bodyParts = [];

  if (data.label.length > 0) {
    bodyParts.push(renderDiv(['ling-gloss-label'], format(data.label)));
  }
  if (data.preamble.length > 0) {
    bodyParts.push(
      renderDiv(['ling-gloss-preamble', ...sanitizeCssClasses(styles.preamble)], format(data.preamble)),
    );
  }
  if (data.elements.length > 0) {
    const elementParts = data.elements.map(({ levels }) => {
      const levelParts = levels.map((level, levelNo) => {
        const [levelKind, styleKey] = levelMetadata(levelNo);
        const glaSpaces = altSpaces && data.nlevel && levelNo === 0;
        return renderDiv(
          [`ling-gloss-${levelKind}`, ...sanitizeCssClasses(styles[styleKey])],
          format(level, { glaSpaces }),
        );
      });
      return renderDiv(['ling-gloss-element'], levelParts.join(''));
    });
    bodyParts.push(renderDiv(['ling-gloss-elements'], elementParts.join('')));
  }
  if (data.translation.length > 0 || data.source.length > 0) {
    const postambleParts = [];
    if (data.translation.length > 0) {
      postambleParts.push(
        renderDiv(
          ['ling-gloss-translation', ...sanitizeCssClasses(styles.translation)],
          format(data.translation),
        ),
      );
    }
    if (data.source.length > 0) {
      postambleParts.push(
        renderDiv(
          ['ling-gloss-source', ...sanitizeCssClasses(styles.source)],
          format(data.source),
        ),
      );
    }
    bodyParts.push(renderDiv(['ling-gloss-postamble'], postambleParts.join('')));
  }

  if (bodyParts.length === 0 && data.number.value.length === 0) {
    return { html: '<div class="ling-gloss ling-gloss-empty"></div>', errors: [] };
  }

  const numberHtml = renderDiv(['ling-gloss-number'], format(data.number.value));
  const bodyHtml = renderDiv(
    ['ling-gloss-body', ...sanitizeCssClasses(styles.global)],
    bodyParts.join(''),
  );
  return {
    html: renderDiv(['ling-gloss'], numberHtml + bodyHtml),
    errors: [],
  };
}

function splitLinesWithOffsets(source) {
  const text = String(source ?? '');
  const lines = [];
  let offset = 0;
  while (offset <= text.length) {
    let nextBreak = -1;
    let breakLen = 0;
    for (let i = offset; i < text.length; i += 1) {
      const ch = text[i];
      if (ch === '\r') {
        nextBreak = i;
        breakLen = text[i + 1] === '\n' ? 2 : 1;
        break;
      }
      if (ch === '\n' || ch === '\u2028' || ch === '\u2029') {
        nextBreak = i;
        breakLen = 1;
        break;
      }
    }
    if (nextBreak < 0) {
      lines.push({ text: text.slice(offset), from: offset, to: text.length });
      break;
    }
    lines.push({ text: text.slice(offset, nextBreak), from: offset, to: nextBreak });
    offset = nextBreak + breakLen;
  }
  return lines;
}

/**
 * Parse a gloss block body into offset-preserving rows.
 * Contiguous indented continuation lines attach to the preceding command row
 * so single-row edits and drag-reorders remain lossless.
 */
export function glossRows(source) {
  const text = String(source ?? '');
  if (text.length === 0) return [];
  const lines = splitLinesWithOffsets(text);
  const rows = [];

  for (const line of lines) {
    const trimmed = line.text.trim();
    if (!trimmed) {
      rows.push({
        kind: 'blank',
        command: '',
        star: false,
        from: line.from,
        to: line.to,
        valueFrom: line.from,
        value: '',
        raw: line.text,
        indent: '',
      });
      continue;
    }

    if (trimmed.startsWith('#')) {
      rows.push({
        kind: 'comment',
        command: '',
        star: false,
        from: line.from,
        to: line.to,
        valueFrom: line.from,
        value: line.text,
        raw: line.text,
        indent: '',
      });
      continue;
    }

    const prev = rows[rows.length - 1];
    if (INDENT_RE.test(line.text) && prev && prev.kind === 'command') {
      prev.to = line.to;
      prev.raw = text.slice(prev.from, prev.to);
      prev.value = `${prev.value}\n${line.text}`;
      continue;
    }

    const match = COMMAND_LINE_RE.exec(line.text);
    if (match) {
      const command = match[1];
      const star = Boolean(match[2]);
      const sep = match[3] ?? '';
      const value = match[4] ?? '';
      const prefixLen = 1 + command.length + (star ? 1 : 0) + sep.length;
      rows.push({
        kind: 'command',
        command,
        star,
        from: line.from,
        to: line.to,
        valueFrom: line.from + prefixLen,
        value,
        raw: line.text,
        indent: '',
      });
      continue;
    }

    rows.push({
      kind: 'raw',
      command: '',
      star: false,
      from: line.from,
      to: line.to,
      valueFrom: line.from,
      value: line.text,
      raw: line.text,
      indent: '',
    });
  }

  return rows;
}

export function serializeGlossRow(row) {
  if (row.kind !== 'command') {
    return row.value ?? row.raw ?? '';
  }
  const head = `\\${row.command}${row.star ? '*' : ''}`;
  const value = String(row.value ?? '');
  if (!value.includes('\n')) {
    return `${head} ${value}`;
  }
  const [first, ...rest] = value.split(/\r\n|[\r\n]/);
  const continuations = rest.map((line) => {
    if (!line.trim()) return '  ';
    return INDENT_RE.test(line) ? line : `  ${line}`;
  });
  return [`${head} ${first}`, ...continuations].join('\n');
}

export function updateGlossRowValue(source, rowIndex, nextValue) {
  const rows = glossRows(source);
  const row = rows[rowIndex];
  if (!row) return null;
  const serialized = serializeGlossRow({ ...row, value: nextValue });
  const text = source.slice(0, row.from) + serialized + source.slice(row.to);
  return { text, from: row.from, to: row.to, insert: serialized };
}

function normalizeTierCommandsAfterMove(rows, movedKind, beforeTierOrder) {
  if (movedKind !== 'gloss') return rows;
  const tierIndices = [];
  const tierCommands = [];
  for (let i = 0; i < rows.length; i += 1) {
    const row = rows[i];
    if (row.kind === 'command' && TIER_COMMAND_SET.has(row.command)) {
      tierIndices.push(i);
      tierCommands.push(row.command);
    }
  }
  if (tierCommands.length < 2) return rows;
  // Only relabel when tier commands are unique and their relative order changed.
  if (new Set(tierCommands).size !== tierCommands.length) return rows;
  const sameOrder =
    beforeTierOrder.length === tierCommands.length &&
    beforeTierOrder.every((cmd, idx) => cmd === tierCommands[idx]);
  if (sameOrder) return rows;

  const sorted = [...tierCommands].sort(
    (a, b) => TIER_COMMANDS.indexOf(a) - TIER_COMMANDS.indexOf(b),
  );
  const next = [...rows];
  for (let idx = 0; idx < tierIndices.length; idx += 1) {
    const rowIndex = tierIndices[idx];
    const row = next[rowIndex];
    const nextCmd = sorted[idx];
    if (row.command !== nextCmd) {
      const updated = { ...row, command: nextCmd };
      next[rowIndex] = { ...updated, raw: serializeGlossRow(updated) };
    }
  }
  return next;
}

/**
 * Reorder visible (non-blank) rows by their indices in `glossRows(source)`.
 * Preserves comments, continuations, and raw lines losslessly. When moving a
 * `gla`/`glb`/`glc` tier line across another tier line in a `gloss` block,
 * updates tier labels so rendered vertical order matches the user's drag.
 */
export function reorderGlossRows(source, fromRowIndex, toRowIndex, kind = 'gloss') {
  const rows = glossRows(source);
  if (
    fromRowIndex < 0 ||
    toRowIndex < 0 ||
    fromRowIndex >= rows.length ||
    toRowIndex >= rows.length ||
    fromRowIndex === toRowIndex
  ) {
    return source;
  }
  const beforeTierOrder = rows
    .filter((row) => row.kind === 'command' && TIER_COMMAND_SET.has(row.command))
    .map((row) => row.command);

  const reordered = [...rows];
  const [moved] = reordered.splice(fromRowIndex, 1);
  reordered.splice(toRowIndex, 0, moved);

  const normalized =
    moved.kind === 'command' && TIER_COMMAND_SET.has(moved.command)
      ? normalizeTierCommandsAfterMove(reordered, kind, beforeTierOrder)
      : reordered;

  return normalized.map((row) => row.raw).join('\n');
}

export function appendGlossRow(source, command, value = '') {
  const text = String(source ?? '');
  const line = `\\${command} ${value}`;
  if (!text) {
    return { text: line, rowIndex: 0 };
  }
  const nextText = text.endsWith('\n') ? `${text}${line}` : `${text}\n${line}`;
  const rows = glossRows(nextText);
  return { text: nextText, rowIndex: rows.length - 1 };
}

export function deleteGlossRow(source, rowIndex) {
  const rows = glossRows(source);
  if (rowIndex < 0 || rowIndex >= rows.length) return source;
  const remaining = rows.filter((_, index) => index !== rowIndex);
  return remaining.map((row) => row.raw).join('\n');
}
