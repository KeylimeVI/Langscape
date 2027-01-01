import assert from 'node:assert/strict';
import { once } from 'node:events';
import { mkdir, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import {
  extractExportFromFile,
  FILE_LIMIT,
  INPUT_LIMIT,
  InvalidExport,
  limitsForPlan,
  OUTPUT_LIMIT,
  PAID_FILE_LIMIT,
  PAID_INPUT_LIMIT,
  PAID_OUTPUT_LIMIT,
  parseExport,
  validBaseUrl,
} from '../input.mjs';
import { createRunner } from '../server.mjs';
import { sanitizeCustomCss } from '../themes/css-sanitize.mjs';
import { THEME_PRESETS } from '../themes/registry.mjs';
import { isExplicitlyExcluded, isPathVisible, normalizeVisibilityList, normalizeVisibilityRule, ruleMatchDepth } from '../visibility.mjs';

const note = body => strToU8(`---\npublish: true\ntitle: Demo\n---\n${body}`);
const config = (fonts = [], treeAlignment = 'left', extra = {}) =>
  strToU8(JSON.stringify({ fonts, treeAlignment, ...extra }));
const archive = (files = {}, level = 0) => Buffer.from(zipSync({
  'langscape.json': config(), 'content/index.md': note('Home'), ...files,
}, { level }));
const overrideHeader = value => Buffer.from(JSON.stringify(value), 'utf8').toString('base64url');

test('visibility rules normalize portable paths and reject a malformed rule or list', () => {
  assert.equal(normalizeVisibilityRule('  *  '), '*');
  assert.equal(normalizeVisibilityRule('/'), '/');
  assert.equal(normalizeVisibilityRule('  ///Ōka\\Grammar//  '), 'Ōka/Grammar/');
  assert.equal(normalizeVisibilityRule('  '), '');
  for (const rule of [null, 42, '.', '..', 'one/../two', 'one/./two', 'one/ /two', 'x\n',
    'one\0two', 'name?.md', 'name#.md', 'name*.md', 'X:/note.md', '%2e%2e/note.md', 'x'.repeat(257)]) {
    assert.equal(normalizeVisibilityRule(rule), null, String(rule));
  }
  assert.deepEqual(normalizeVisibilityList(undefined, { defaultRules: ['*'] }), ['*']);
  assert.deepEqual(normalizeVisibilityList([' /B/', 'A\\Note.md', 'B///', '', '/']), ['/', 'A/Note.md', 'B/']);
  assert.equal(normalizeVisibilityList(['A', 'a'], { maxItems: 1 }), null);
  for (const raw of ['A/', null, ['A/', '../wrong'], [null]]) assert.equal(normalizeVisibilityList(raw), null);
});

test('visibility chooses the deepest rule, with exclusion winning ties', () => {
  assert(isPathVisible('index.md'));
  assert(isPathVisible('ConlangA/Words.md', [], []));
  assert(!isPathVisible('ConlangA/Words.md', ['*'], ['*']));
  assert(!isPathVisible('ConlangA/Words.md', [], ['*']));
  assert(isPathVisible('ConlangA/Words.md', ['ConlangA/'], ['*']));
  const selected = ['ConlangA/', 'ConlangB/Subfolder/'];
  assert(isPathVisible('ConlangA/Words.md', selected, []));
  assert(isPathVisible('ConlangB/Subfolder/Words.md', selected, []));
  assert(!isPathVisible('ConlangB/Words.md', selected, []));
  assert(!isPathVisible('index.md', selected, []));

  const include = ['*', 'ConlangA/Private/Share/', 'ConlangA/Private/One.md'];
  const exclude = ['ConlangA/Private/', 'ConlangA/Private/Share/Hidden.md'];
  assert(!isPathVisible('ConlangA/Private/Secret.md', include, exclude));
  assert(isPathVisible('ConlangA/Private/One.md', include, exclude));
  assert(isPathVisible('ConlangA/Private/Share/Nested/Words.md', include, exclude));
  assert(!isPathVisible('ConlangA/Private/Share/Hidden.md', include, exclude));
  assert(!isExplicitlyExcluded('Other/pic.png', ['*', ...exclude]));
  assert(isExplicitlyExcluded('ConlangA/Private/pic.png', ['*', ...exclude]));

  assert(isPathVisible('index.md', ['/'], []));
  assert(!isPathVisible('Folder/index.md', ['/'], []));
  assert(!isPathVisible('index.md', ['/'], ['/']));
  assert(isPathVisible('index.md', ['index.md'], ['/']));
  assert(isPathVisible('Folder/Note.md', ['Folder'], []));
  assert(!isPathVisible('Folder/Note.md', ['Folder'], ['Folder/']));
  assert.equal(ruleMatchDepth('Folder/Note.md', 'Folder/Note.md'), 5);
  assert.equal(ruleMatchDepth('Folder', 'Folder/Note.md'), 2);
  assert.equal(ruleMatchDepth('Folder', 'FolderA/Note.md'), -1);
});

test('the base URL is a host[:port] and optional plain mount, never a scheme or query', () => {
  for (const base of ['example.com', 'localhost:8888', '127.0.0.1:8787/sites/my-language']) assert(validBaseUrl(base));
  for (const base of ['', '/foo', 'https://example.com', 'user@host', 'a:70000', 'a:0', 'foo/../x', 'x/p?q=1', 'foo/%2F', 'h/a#b']) {
    assert(!validBaseUrl(base), base);
  }
});

test('limitsForPlan returns free and paid limits accurately', () => {
  assert.deepEqual(limitsForPlan('free'), {
    inputLimit: INPUT_LIMIT,
    outputLimit: OUTPUT_LIMIT,
    fileLimit: FILE_LIMIT,
  });
  assert.deepEqual(limitsForPlan('paid'), {
    inputLimit: PAID_INPUT_LIMIT,
    outputLimit: PAID_OUTPUT_LIMIT,
    fileLimit: PAID_FILE_LIMIT,
  });
  assert.equal(PAID_INPUT_LIMIT, 1_073_741_824);
  assert.equal(PAID_OUTPUT_LIMIT, 1_073_741_824);
  assert.equal(PAID_FILE_LIMIT, 10_000);
});

test('only stored, intact, unambiguous export files enter a project', () => {
  const z = archive({ 'content/Ōka/Ŋ.md': note('Test') });
  assert(parseExport(z).files.has('content/Ōka/Ŋ.md'));
  const differentName = Buffer.from(z);
  differentName[30] ^= 1;
  const badCrc = Buffer.from(z);
  badCrc[badCrc.indexOf('Home')] ^= 1;
  const symlink = Buffer.from(z);
  symlink.writeUInt32LE(0xa1ff0000, symlink.readUInt32LE(z.length - 6) + 38);
  for (const invalid of [Buffer.from('invalid'), archive({}, 6), z.subarray(0, -1), differentName, badCrc, symlink]) {
    assert.throws(() => parseExport(invalid), InvalidExport);
  }
  for (const name of ['quartz.config.yaml', 'content/../x.md', 'content/a\\b.md',
    'content/.obsidian/a.md', 'content/%2e%2e/x.md', '/content/x.md', 'content/Index.md',
    'langscape-fonts/bad.css', 'content/node_modules/foo.md', 'langscape-fonts/unlisted.ttf']) {
    assert.throws(() => parseExport(archive({ [name]: note('unexpected') })), InvalidExport, name);
  }
  const arbitrary = parseExport(archive({
    'content/a.js': strToU8('console.log(1)'),
    'content/data.json': strToU8('{"ok":true}'),
    'content/a.svg': strToU8('<svg></svg>'),
  }));
  assert(strFromU8(arbitrary.files.get('content/a.js')).includes('console.log'));
  assert.equal(strFromU8(arbitrary.files.get('content/data.json')), '{"ok":true}');
  const noFrontmatter = parseExport(archive({ 'content/index.md': strToU8('No frontmatter') }));
  assert.equal(noFrontmatter.files.get('content/index.md'), 'No frontmatter');
  // Empty or malformed Obsidian frontmatter does not brick the build and strips unsafe headers safely
  const emptyFm = parseExport(archive({
    'content/empty.md': strToU8('---\n---\nBody\n\n---\nHorizontal rule'),
    'content/blank.md': strToU8('---\n\n---\nBlank'),
    'content/bad-yaml.md': strToU8('---\ntitle: Unquoted: Colon: Here\npermalink: /evil\n---\nSafe body'),
  }));
  assert.equal(emptyFm.files.get('content/empty.md'), 'Body\n\n---\nHorizontal rule');
  assert.equal(emptyFm.files.get('content/blank.md'), 'Blank');
  assert.equal(emptyFm.files.get('content/bad-yaml.md'), 'Safe body');
});

test('extractExportFromFile validates CRCs, paths, and per-plan limits directly from disk', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'langscape-extract-'));
  t.after(() => rm(dir, { recursive: true, force: true }));

  const manyMedia = Object.fromEntries(Array.from({ length: 760 }, (_, i) => [`content/m${i}.png`, Uint8Array.of(i & 0xff)]));
  const bigArchive = archive(manyMedia);
  const bigPath = join(dir, 'big.zip');
  await writeFile(bigPath, bigArchive);

  const freeDest = join(dir, 'free-out');
  await mkdir(freeDest);
  await assert.rejects(() => extractExportFromFile(bigPath, freeDest, 'free'), InvalidExport);

  const paidDest = join(dir, 'paid-out');
  await mkdir(paidDest);
  const extracted = await extractExportFromFile(bigPath, paidDest, 'paid');
  assert.equal(extracted.config.treeAlignment, 'left');

  const badCrc = Buffer.from(bigArchive);
  badCrc[badCrc.indexOf('Home')] ^= 1;
  const badPath = join(dir, 'bad-crc.zip');
  await writeFile(badPath, badCrc);
  const badDest = join(dir, 'bad-out');
  await mkdir(badDest);
  await assert.rejects(() => extractExportFromFile(badPath, badDest, 'paid'), InvalidExport);
});

test('narrowing visibility refreshes an existing generated index without replacing an authored homepage', async t => {
  const dir = await mkdtemp(join(tmpdir(), 'langscape-visibility-'));
  t.after(() => rm(dir, { recursive: true, force: true }));
  const docs = {
    'content/Grammar Book/Ŋ & Words.md': note('Visible note'),
    'content/Private/Removed.md': note('Hidden note'),
    'content/Grammar Book/Dictionary.base': strToU8('views: []'),
  };
  const generated = '---\ntitle: "Startseite"\n---\n\n' +
    '- [Grammar Book/Ŋ \\& Words](<Grammar%20Book/%C5%8A%20%26%20Words.md>)\n' +
    '- [Private/Removed](<Private/Removed.md>)\n' +
    '- [Grammar Book/Dictionary.base](<Grammar%20Book/Dictionary.base>)\n';
  const authored = '---\ntitle: "Startseite"\n---\n\nMy homepage.\n';
  for (const [key, index] of Object.entries({ generated, authored })) {
    const zip = join(dir, `${key}.zip`);
    const dest = join(dir, key);
    await mkdir(dest);
    await writeFile(zip, archive({ ...docs, 'content/index.md': strToU8(index) }));
    await extractExportFromFile(zip, dest, 'free', { include: ['*'], exclude: ['Private/'] });
    const extracted = await readFile(join(dest, 'content/index.md'), 'utf8');
    if (key === 'generated') assert.equal(extracted, generated.replace('- [Private/Removed](<Private/Removed.md>)\n', ''));
    else assert.match(extracted, /My homepage\./);
    await assert.rejects(readFile(join(dest, 'content/Private/Removed.md')), { code: 'ENOENT' });
  }
});

test('only referenced local fonts and controlled metadata are accepted', () => {
  const path = 'langscape-fonts/Fonts/Type.woff';
  const font = { path, alias: 'Type', nickname: 'T', direction: 'rtl-native', disableHeaderBold: true };
  const withFont = data => archive({ 'langscape.json': data, [path]: new Uint8Array([1]) });
  assert.deepEqual(parseExport(withFont(config([font]))).config.fonts, [font]);
  for (const data of [config([font, font]), config([{ path: '/etc/other.ttf' }]), config([{ ...font, url: 'https://remote' }]),
    config([{ ...font, direction: 'other' }]), config([font], 'invalid'), strToU8('{"fontDirs":["../../"]}')]) {
    assert.throws(() => parseExport(withFont(data)), InvalidExport);
  }
  for (const header of ['publish: false', 'publish: "true"', 'private: true\npublish: true', 'draft: true\npublish: true',
    'publish: true\npassword: secret']) {
    const output = parseExport(archive({
      'content/index.md': strToU8(`---\n${header}\n---\nSecret`),
    })).files.get('content/index.md');
    assert.match(output, /Secret/);
    assert.doesNotMatch(output, /publish|private|draft|password/);
  }
  const markdown = strToU8('---\npublish: true\npermalink: ignored\naliases:\n  - bad\ncssclasses:\n  - evil\nlangscape-font: K\nword: elen\ngloss: star\ntags:\n  - noun\n---\nBody');
  const cleaned = parseExport(archive({ 'content/index.md': markdown })).files.get('content/index.md');
  assert.match(cleaned, /langscape-font/);
  assert.match(cleaned, /"word":"elen"/);
  assert.match(cleaned, /"gloss":"star"/);
  assert.doesNotMatch(cleaned, /permalink|ignored|aliases|cssclasses|evil/);
  // .base, .phonstats, .lash, and .lsc files are validated and admitted
  const withViews = archive({
    'content/Dict.base': strToU8('views:\n  - type: table\n    name: Words\n'),
    'content/Stats.phonstats': strToU8('{"inputs":[{"kind":"text","value":"apa"}]}'),
    'content/Run.lash': strToU8('"apa" > print\n'),
    'content/Rules.lsc': strToU8('lenition:\n  p => b\n'),
  });
  assert(parseExport(withViews).files.has('content/Dict.base'));
  assert(parseExport(withViews).files.has('content/Stats.phonstats'));
  assert(parseExport(withViews).files.has('content/Run.lash'));
  assert(parseExport(withViews).files.has('content/Rules.lsc'));
  assert.throws(() => parseExport(archive({ 'content/Bad.phonstats': strToU8('not-json') })), InvalidExport);
  assert.throws(() => parseExport(archive({ 'content/Bad.base': strToU8('just a string') })), InvalidExport);
});

test('optional homepage and showProperties config are validated, while Quartz property controls are stripped', () => {
  assert.equal(parseExport(archive({
    'langscape.json': config([], 'left', { showProperties: false }),
  })).config.showProperties, false);
  assert.equal(parseExport(archive({
    'langscape.json': config([], 'left', { homepage: 'Folder/Start.md' }),
  })).config.homepage, 'Folder/Start.md');
  assert.equal(parseExport(archive({
    'langscape.json': config([], 'left', { homepage: 'content/Start.md' }),
  })).config.homepage, 'content/Start.md');
  for (const extra of [
    { showProperties: 'false' }, { showProperties: 1 },
    { homepage: '' }, { homepage: 5 }, { homepage: '/Start.md' },
    { homepage: '../Start.md' }, { homepage: 'Start.txt' },
    { homepage: 'Start' }, { homepage: 'Folder/' }, { homepage: 'Folder\\Start.md' },
  ]) {
    assert.throws(() => parseExport(archive({
      'langscape.json': config([], 'left', extra),
    })), InvalidExport, JSON.stringify(extra));
  }
  const cleaned = parseExport(archive({
    'content/index.md': strToU8('---\nquartz-properties: false\nquartz-properties-collapse: true\nword: elen\n---\nBody'),
  })).files.get('content/index.md');
  assert.match(cleaned, /"word":"elen"/);
  assert.doesNotMatch(cleaned, /quartz-properties/i);
});

async function start(t) {
  const server = createRunner().listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => server.close());
  const origin = `http://127.0.0.1:${server.address().port}`;
  return {
    origin,
    post: (body, target = 'example.org', type = 'application/zip') => fetch(
      `${origin}/build?baseUrl=${encodeURIComponent(target)}`,
      { method: 'POST', headers: { 'content-type': type }, body },
    ),
    postWithTitle: (body, target, title, plan, override) => fetch(
      `${origin}/build?baseUrl=${encodeURIComponent(target)}&title=${encodeURIComponent(title)}${plan ? `&plan=${encodeURIComponent(plan)}` : ''}`,
      { method: 'POST', headers: { 'content-type': 'application/zip',
        ...(override === undefined ? {} : { 'x-langscape-override': override }) }, body },
    ),
  };
}

test('HTTP health and public errors do not expose source text or absolute paths', async t => {
  const { origin, post } = await start(t);
  assert.deepEqual(await (await fetch(`${origin}/health`)).json(), { ok: true });
  for (const [status, response] of [
    [400, await post(archive(), 'https://example.org')],
    [415, await post(archive(), 'example.org', 'text/plain')],
    [413, await post(new Uint8Array(10_000_001))],
  ]) {
    assert.equal(response.status, status);
    const json = await response.json();
    assert.deepEqual(Object.keys(json), ['error']);
    assert.doesNotMatch(json.error, /SECRET|\/tmp|projects|\.md/);
  }
});

test('HTTP rejects malformed, non-object, invalid, and oversized build overrides', async t => {
  const { postWithTitle } = await start(t);
  const invalid = [
    '', 'not+base64url', `${overrideHeader({})}==`, `${overrideHeader({})}, ${overrideHeader({})}`,
    Buffer.from('{"include":').toString('base64url'),
    Buffer.concat([Buffer.from('{"homepage":"'), Buffer.of(0xff), Buffer.from('"}')]).toString('base64url'),
    ...[null, [], 'string', { include: '*' }, { exclude: ['Folder/../Other'] },
      { showProperties: 'false' }, { keepBackground: 1 }, { homepage: 7 }, { homepage: '../Secret.md' },
      { baseUrl: 'example.org/sites/elsewhere' }, { theme: null }, { theme: { unknownKey: true } },
      { theme: { accentColor: 'red' } }, { theme: { backgroundImage: 'https://example.org/bg.jpg' } },
      { theme: { hideWatermark: 1 } }, { theme: { customCss: ' '.repeat(16_385) } },
    ].map(overrideHeader),
    Buffer.from('{"homepage":""}'.padEnd(65_537)).toString('base64url'),
  ];
  for (const header of invalid) {
    const response = await postWithTitle(archive(), 'demo.example.org', 'Demo', 'paid', header);
    assert.equal(response.status, 400, header.slice(0, 64));
    assert.deepEqual(await response.json(), { error: 'Invalid build override.' });
  }
});

test('HTTP rebuild overrides visibility, homepage, properties, and theme at a renamed site URL', async t => {
  const { postWithTitle } = await start(t);
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  const source = archive({
    'langscape.json': config([], 'left', { homepage: 'Private/Secret.md' }),
    'content/index.md': note('OLDHOMEPRIVATE'),
    'content/ConlangA/Start Here.md': strToU8('---\ntitle: New Homepage\nword: elen\n---\nStart page\n\n![[Attachments/Map.png]]'),
    'content/ConlangA/Dictionary.base': strToU8('views:\n  - type: table\n    name: Dictionary\n'),
    'content/ConlangB/Grammar/Word.md': note('Second conlang'),
    'content/ConlangB/Other.md': note('OUTSIDETHESELECTION'),
    'content/Private/Public.md': note('Explicitly included inside an exclusion'),
    'content/Private/Secret.md': note('SECRETPRIVATEBODY'),
    'content/Private/Secret.base': strToU8('views: []'),
    'content/Private/Secret.png': pixel,
    'content/Attachments/Map.png': pixel,
    'content/Attachments/Data.json': strToU8('{"notSelected":true}'),
    'langscape-theme.json': strToU8(JSON.stringify({ accentColor: '#112233', backgroundImage: 'langscape-theme/bg.PNG' })),
    'langscape-theme/bg.PNG': pixel,
  });
  const base = 'demo.example.org/sites/renamed';
  const opts = {
    include: ['ConlangA/', 'ConlangB/Grammar/', 'Private/Public.md'],
    exclude: ['Private/'],
    theme: {
      preset: 'atreides', accentColor: '#4b7b69', backgroundColor: '#102131',
      backgroundImage: 'Attachments/Original.jpg', customCss: 'article h1 { letter-spacing: 0.075em; }',
      hideWatermark: true, defaultMode: 'dark',
    },
  };
  const request = async (plan, header) => {
    const response = await postWithTitle(source, base, 'Renamed Site', plan, header);
    assert.equal(response.status, 200, response.ok ? '' : await response.text());
    return unzipSync(new Uint8Array(await response.arrayBuffer()));
  };
  const removed = await request('paid', overrideHeader({ ...opts,
    homepage: ' /ConlangA\\Start Here.md ', showProperties: false, keepBackground: false,
  }));
  const startPath = 'conlanga/start-here.html';
  const redirected = strFromU8(removed['index.html']);
  const startHtml = strFromU8(removed[startPath]);
  const theme = strFromU8(removed['static/theme.css']);
  assert.match(redirected, /content="0; url=\/sites\/renamed\/conlanga\/start-here"/);
  assert.match(startHtml, /Renamed Site/);
  assert.match(startHtml, /src="\/sites\/renamed\/attachments\/map\.png"/);
  assert.doesNotMatch(startHtml, /note-properties|data-property-key|langscape-watermark/);
  assert.match(theme, /Langscape theme preset: atreides/);
  assert.match(theme, /#4b7b69/);
  assert.match(theme, /#102131/);
  assert.match(theme, /letter-spacing:\s*0\.075em/);
  assert.doesNotMatch(theme, /theme-bg\.png|#112233/);
  assert.equal(removed['static/theme-bg.png'], undefined);

  // A valid override at the exact decoded byte limit is accepted. Its selected
  // homepage is filtered out, so the generated index is the rendered landing page.
  const keepJson = JSON.stringify({ ...opts, homepage: 'Private/Secret.md', showProperties: true, keepBackground: true });
  const kept = await request('paid', `${Buffer.from(keepJson.padEnd(65_536)).toString('base64url')}==`);
  const home = strFromU8(kept['index.html']);
  assert.match(home, /<title>Home<\/title>/);
  const homeList = /<ul class="has-list-bullet">([\s\S]*?)<\/ul>/.exec(home)?.[1] ?? '';
  assert.match(homeList, /href="\/sites\/renamed\/conlanga\/start-here"[^>]*>ConlangA\/Start Here<\/a>/);
  assert.match(homeList, /href="\/sites\/renamed\/conlanga\/dictionary\.base"[^>]*>Dictionary\.base<\/a>/);
  assert.doesNotMatch(home, /http-equiv="refresh"|OLDHOMEPRIVATE|SECRETPRIVATEBODY|OUTSIDETHESELECTION/);
  assert.match(strFromU8(kept[startPath]), /data-property-key="word"/);
  assert.match(strFromU8(kept['static/theme.css']), /url\("\.\/theme-bg\.png"\)/);
  assert.deepEqual(Buffer.from(kept['static/theme-bg.png']), pixel);
  assert(kept['attachments/map.png']);
  assert(kept['conlangb/grammar/word.html']);
  assert(kept['private/public.html']);
  for (const path of ['conlangb/other.html', 'private/secret.html', 'private/secret.base.html', 'private/secret.png', 'attachments/data.json']) {
    assert.equal(kept[path], undefined, path);
  }
  const search = strFromU8(kept['static/contentIndex.json']);
  assert.match(search, /conlanga\/start-here/);
  assert.match(search, /private\/public/);
  assert.doesNotMatch(search, /OLDHOMEPRIVATE|SECRETPRIVATEBODY|OUTSIDETHESELECTION|private\/secret/i);

  const free = await request('free', overrideHeader({ ...opts, homepage: '', keepBackground: true }));
  assert.match(strFromU8(free['index.html']), /class="langscape-watermark"/);
  assert.doesNotMatch(strFromU8(free['static/theme.css']), /theme preset: atreides|letter-spacing:\s*0\.075em/);
  assert.equal(free['static/theme-bg.png'], undefined);

  const empty = await postWithTitle(source, base, 'Renamed Site', 'paid', overrideHeader({ include: [], exclude: ['*'] }));
  assert.equal(empty.status, 400);
  assert.match((await empty.json()).error, /^Invalid Langscape export\./);
});

test('the output file limit includes generated pages and assets, and paid plan raises the limit to 10,000 files and >10 MB uploads', async t => {
  const { post, postWithTitle } = await start(t);
  const media = Object.fromEntries(Array.from({ length: 748 }, (_, i) => [`content/a${i}.png`, Uint8Array.of(i)]));
  const freeResponse = await post(archive(media));
  assert.equal(freeResponse.status, 413);
  assert.match((await freeResponse.json()).error, /750 files/);

  // Same >750 file site succeeds on Paid plan, and >10 MB input (10.5 MB stored audio) succeeds on Paid plan
  const bigAudio = new Uint8Array(10_500_000);
  bigAudio[0] = 0x4f;
  const paidArchive = archive({ ...media, 'content/big.webm': bigAudio });
  assert(paidArchive.byteLength > INPUT_LIMIT);
  const paidResponse = await postWithTitle(paidArchive, 'paid.example.org', 'Paid Big Site', 'paid');
  assert.equal(paidResponse.status, 200, paidResponse.ok ? '' : await paidResponse.text());
  const contentLength = Number(paidResponse.headers.get('content-length'));
  const paidBytes = Buffer.from(await paidResponse.arrayBuffer());
  assert.equal(paidBytes.byteLength, contentLength);
  const paidFiles = unzipSync(paidBytes);
  assert(paidFiles['index.html']);
  assert.equal(paidFiles['big.webm'].byteLength, bigAudio.byteLength);
  assert.equal(paidFiles['big.webm'][0], 0x4f);
});

test('real Quartz renders isolated sites with Explorer, Bases, Phonstats, and Lash on root and nested mount', async t => {
  const { postWithTitle } = await start(t);
  for (const prefix of ['/sites/demo', '']) {
    const alignment = prefix ? 'left' : 'center';
    const extra = prefix ? { 'content/Only First.md': note('Only in first build') } : {};
    const body = archive({
      'langscape.json': config([], alignment),
      'content/index.md': note(`{tree: S(NP, VP)}\n\n[[Grammar Book/Words]]\n\n![[Map.png]]\n\n` +
        '![[Dict.base]]\n\n![[Stats.phonstats]]\n\n![[Run.lash]]\n\n' +
        '<script>badCode()</script><form><input></form><span onclick="badCode()">Safe text</span>\n\n' +
        '<iframe src="https://invalid.invalid"></iframe><a href="javascript:badCode()">Link</a>'),
      'content/Grammar Book/Words.md': strToU8('---\npublish: true\ntitle: Words\nword: elen\ngloss: star\n---\nNested page\n\n[[index]]'),
      'content/Dict.base': strToU8('views:\n  - type: table\n    name: Dictionary\n    order:\n      - file.name\n      - word\n      - gloss\n'),
      'content/Stats.phonstats': strToU8(JSON.stringify({
        inputs: [{ kind: 'folder-property', folder: 'Grammar Book', property: 'word' }],
        phonology: { mode: 'custom', groups: [{ name: 'Vowels', phonemes: ['e'], active: true }], lexurgyFile: '', lexurgySelectors: [], caseSensitive: true },
      })),
      'content/Run.lash': strToU8('`Grammar Book/$w.md`:word > Rules.lsc > print\n'),
      'content/Rules.lsc': strToU8('lenition:\n  p => b / a _ a\n'),
      'content/Map.png': Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64'),
      ...extra,
    });
    const response = await postWithTitle(body, prefix ? `127.0.0.1:8787${prefix}` : 'demo.example.com', 'Velari Demo');
    assert.equal(response.status, 200, response.ok ? '' : await response.text());
    assert.equal(response.headers.get('content-type'), 'application/zip');
    const bytes = Buffer.from(await response.arrayBuffer());
    const files = unzipSync(bytes);
    let offset = 0;
    for (const path of Object.keys(files)) {
      assert.equal(bytes.readUInt16LE(offset + 8), 0);
      offset += 30 + Buffer.byteLength(path) + files[path].length;
      assert(!/^(?:public\/|content\/|langscape\.json)|\.md$/.test(path));
    }
    assert.equal(Boolean(files['only-first.html']), Boolean(prefix));
    const jsFiles = Object.keys(files).filter(path => path.endsWith('.js'));
    assert(jsFiles.includes('static/fetch-data.js'));
    assert(jsFiles.some(p => /^postscript-[a-f0-9]+\.js$/.test(p)));
    assert(jsFiles.some(p => /^static\/resource-after-[a-f0-9]+\.js$/.test(p)));
    assert(files['static/contentIndex.json']);
    assert(files['dict.base.html']);
    assert(files['stats.phonstats.html']);
    assert(files['run.lash.html']);
    assert(files['rules.lsc.html']);
    const html = strFromU8(files['index.html']);
    assert(!/invalid\.invalid|badCode|onclick|<form|<iframe|javascript:|<style|<base|data-data-fns/i.test(html));
    assert(html.includes('Velari Demo'));
    assert(html.includes('class="explorer"'));
    assert(!html.includes('class="backlinks"'));
    assert(!/class="[^"]*\bright\b[^"]*\bsidebar\b|class="[^"]*\bsidebar\b[^"]*\bright\b/.test(html));
    assert(html.includes('data-persist="true"'));
    assert(jsFiles.some(p => {
      const code = strFromU8(files[p]);
      return code.includes('spaNavigate') && code.includes('popstate');
    }));
    assert(html.includes('bases-table'));
    assert(html.includes('langscape-ps-root'));
    assert(html.includes('langscape-lash-root'));
    assert(html.includes(`data-langscape-tree-align="${alignment}"`));
    assert(html.includes(`href="${prefix}/grammar-book/words"`));
    assert(html.includes(`src="${prefix}/map.png"`));
    assert(html.includes(`src="${prefix}/static/fetch-data.js"`));
    assert(strFromU8(files['grammar-book/index.html']).includes(`href="${prefix}/grammar-book/words"`));
    assert(strFromU8(files['grammar-book/words.html']).includes(`href="${prefix}/"`));
    assert(strFromU8(files['dict.base.html']).includes('elen'));
    assert(strFromU8(files['stats.phonstats.html']).includes('langscape-ps-root'));
    assert(strFromU8(files['run.lash.html']).includes('langscape-lash-pipeline'));
    assert(files['map.png']);
    // Free-tier default: watermark is shown below vault title, darkmode toggle is hoisted, and Obsidian Default theme is emitted.
    assert(html.includes('class="langscape-watermark"'));
    assert(html.includes('href="https://keylimevi.github.io/Langscape/"'));
    assert(html.includes('<button class="darkmode"'));
    assert(files['static/theme.css']);
    const defaultCss = strFromU8(files['static/theme.css']);
    assert(defaultCss.includes('/* Langscape default theme: obsidian */'));
    assert(defaultCss.includes('#1e1e1e'));
    assert(defaultCss.includes('#a882ff'));
  }
});

test('hosted pages show safe properties by default, hide them on opt-out, collapse Explorer, border tables, and isolate tree failures', async t => {
  const { post } = await start(t);
  const body = [
    'ds',
    '{tree: S(NP, VP), VP}',
    '{tree: S(NP(Det(the), N(cat)), VP(V(die)))}',
    '',
    '| Form | Gloss |',
    '| --- | --- |',
    '| apa | father |',
    '',
    '```',
    '{tree: Code(Nope)}',
    '```',
    '',
    '`inline',
    '{tree: Inline(Nope)}',
    '`',
    '',
  ].join('\n');
  const shown = await post(archive({
    'content/index.md': strToU8('---\ntitle: With properties\nmodified: 2026-12-20\nquartz-properties: false\nword: elen\ngloss: star\n---\n' + body),
    'content/Plain.md': strToU8('# No frontmatter'),
    'content/Header.md': strToU8('---\ntitle: A title only\nmodified: 2026-12-19\n---\nSome text'),
  }));
  assert.equal(shown.status, 200, shown.ok ? '' : await shown.text());
  const shownFiles = unzipSync(new Uint8Array(await shown.arrayBuffer()));
  const shownHtml = strFromU8(shownFiles['index.html']);
  assert(shownHtml.includes('data-behavior="collapse"'));
  assert(shownHtml.includes('data-collapsed="collapsed"'));
  assert(shownHtml.includes('data-savestate="true"'));
  assert(!shownHtml.includes('class="backlinks"'));
  assert(!/class="[^"]*\bright\b[^"]*\bsidebar\b|class="[^"]*\bsidebar\b[^"]*\bright\b/.test(shownHtml));
  assert(shownHtml.includes('class="note-properties'));
  assert(shownHtml.includes('data-property-key="word"'));
  assert(shownHtml.includes('>elen<'));
  assert(shownHtml.includes('data-property-key="gloss"'));
  assert(shownHtml.includes('>star<'));
  assert(shownHtml.includes('<title>With properties</title>'));
  assert(!/data-property-key="(?:title|modified)"/.test(shownHtml));
  const headerHtml = strFromU8(shownFiles['header.html']);
  assert(headerHtml.includes('<title>A title only</title>'));
  assert(!headerHtml.includes('class="note-properties'));
  assert(!strFromU8(shownFiles['plain.html']).includes('class="note-properties'));
  assert(shownHtml.includes('{tree: S(NP, VP), VP}'));
  assert(shownHtml.includes('{tree: Code(Nope)}'));
  assert(shownHtml.includes('{tree: Inline(Nope)}'));
  assert.deepEqual(
    [...shownHtml.matchAll(/aria-label="Syntax tree: ([^"]*)"/g)].map(match => match[1]),
    ['S(NP(Det(the), N(cat)), VP(V(die)))'],
  );
  assert(shownHtml.includes('<table'));
  const hostedCss = strFromU8(shownFiles['static/hosted.css']);
  assert(hostedCss.includes('.page table th,.page table td{border:1px solid var(--gray)'));
  assert(hostedCss.includes('.page table thead th{border-bottom:2px solid var(--darkgray)'));

  const hidden = await post(archive({
    'langscape.json': config([], 'left', { showProperties: false }),
    'content/index.md': strToU8('---\nword: elen\ngloss: star\n---\nHidden properties body'),
    'content/Dict.base': strToU8('views:\n  - type: table\n    name: Words\n    order:\n      - file.name\n      - word\n      - gloss\n'),
  }));
  assert.equal(hidden.status, 200, hidden.ok ? '' : await hidden.text());
  const hiddenFiles = unzipSync(new Uint8Array(await hidden.arrayBuffer()));
  const hiddenHtml = strFromU8(hiddenFiles['index.html']);
  assert(!hiddenHtml.includes('note-properties'));
  assert(!hiddenHtml.includes('data-property-key'));
  assert(hiddenHtml.includes('Hidden properties body'));
  const hiddenBase = strFromU8(hiddenFiles['dict.base.html']);
  assert(hiddenBase.includes('elen'));
  assert(hiddenBase.includes('star'));
});

test('an optional homepage redirects the root while preserving the target note and falling back when unavailable', async t => {
  const { post, postWithTitle } = await start(t);
  const withHomepage = config([], 'left', { homepage: 'content/Start.md' });
  const response = await postWithTitle(archive({
    'langscape.json': withHomepage,
    'content/content/Start.md': strToU8('---\ntitle: Start\n---\nStart page'),
    'content/Other/Note.md': strToU8('---\ntitle: Note\n---\nOther page'),
  }), '127.0.0.1:8787/sites/demo', 'Homepage Test');
  assert.equal(response.status, 200, response.ok ? '' : await response.text());
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const index = strFromU8(files['index.html']);
  assert(index.includes('http-equiv="refresh"'));
  assert(index.includes('<link rel="canonical" href="/sites/demo/content/start">'));
  assert(index.includes('content="0; url=/sites/demo/content/start"'));
  assert(index.includes('href="/sites/demo/content/start"'));
  assert(strFromU8(files['content/start.html']).includes('Start page'));
  assert(strFromU8(files['other/note.html']).includes('Other page'));

  const fallback = await post(archive({
    'langscape.json': config([], 'left', { homepage: 'Missing.md' }),
    'content/index.md': note('Fallback home'),
  }));
  assert.equal(fallback.status, 200, fallback.ok ? '' : await fallback.text());
  const fallbackIndex = strFromU8(unzipSync(new Uint8Array(await fallback.arrayBuffer()))['index.html']);
  assert(fallbackIndex.includes('Fallback home'));
  assert(!fallbackIndex.includes('http-equiv="refresh"'));

  // A missing selection whose slug matches another note must not redirect to that note.
  const slugMatch = await post(archive({
    'langscape.json': config([], 'left', { homepage: 'Folder/A B.md' }),
    'content/index.md': note('Slug match fallback'),
    'content/Folder/A-B.md': note('Existing note'),
  }));
  assert.equal(slugMatch.status, 200, slugMatch.ok ? '' : await slugMatch.text());
  const slugMatchIndex = strFromU8(unzipSync(new Uint8Array(await slugMatch.arrayBuffer()))['index.html']);
  assert(slugMatchIndex.includes('Slug match fallback'));
  assert(!slugMatchIndex.includes('http-equiv="refresh"'));

  // Two existing sources with the same slug are ambiguous, so keep the normal root.
  const collision = await post(archive({
    'langscape.json': config([], 'left', { homepage: 'Folder/A B.md' }),
    'content/index.md': note('Collision fallback'),
    'content/Folder/A B.md': note('Spaced note'),
    'content/Folder/A-B.md': note('Hyphenated note'),
  }));
  assert.equal(collision.status, 200, collision.ok ? '' : await collision.text());
  const collisionIndex = strFromU8(unzipSync(new Uint8Array(await collision.arrayBuffer()))['index.html']);
  assert(collisionIndex.includes('Collision fallback'));
  assert(!collisionIndex.includes('http-equiv="refresh"'));
});

test('arbitrary content assets and unregistered fonts are served without publish metadata', async t => {
  const { post } = await start(t);
  const response = await post(archive({
    'content/data.json': strToU8('{"a":1}'),
    'content/notes.txt': strToU8('hello'),
    'content/MyFont.ttf': new Uint8Array([0, 1, 2, 3]),
    'content/no-frontmatter.md': strToU8('# No frontmatter'),
  }));
  assert.equal(response.status, 200, response.ok ? '' : await response.text());
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
  assert.equal(strFromU8(files['data.json']), '{"a":1}');
  assert.equal(strFromU8(files['notes.txt']), 'hello');
  assert.deepEqual(files['myfont.ttf'], new Uint8Array([0, 1, 2, 3]));
  assert(strFromU8(files['no-frontmatter.html']).includes('No frontmatter'));
});

test('hosted headings honor the vault font header-bold setting', async t => {
  const { post } = await start(t);
  const font = await readFile(new URL('../themes/assets/a-marcellus.woff2', import.meta.url));
  const path = 'langscape-fonts/Type.woff2';
  const body = archive({
    'langscape.json': config([{ path, alias: 'Type', nickname: 'T', disableHeaderBold: true }]),
    [path]: font,
    'content/index.md': strToU8('---\ntitle: "{T: TitleSpan}"\n---\n\n# {T: Sample}\n\n{T:\n## BlockHeader\n\nBody\n}\n'),
    'content/NoteFont.md': strToU8('---\ntitle: NoteFontTitle\nlangscape-font: T\n---\n\n# Note Heading\n'),
  });
  const response = await post(body);
  assert.equal(response.status, 200, response.ok ? '' : await response.text());
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const indexHtml = strFromU8(files['index.html']);
  const hostedCss = strFromU8(files['static/hosted.css']);
  const heading = /<h1 id="sample"[^>]*>(.*?)<\/h1>/s.exec(indexHtml);
  assert(heading, 'the custom-font heading was rendered');
  assert.match(heading[1], /<span[^>]*data-langscape-no-header-bold="true"[^>]*>Sample<\/span>/);
  assert.match(indexHtml, /<h1 class="article-title[^"]*"[^>]*><span[^>]*class="[^"]*langscape-font[^"]*"[^>]*>TitleSpan<\/span><\/h1>/);
  const noteFontHtml = strFromU8(files['notefont.html']);
  assert.match(noteFontHtml, /<h1 class="[^"]*article-title[^"]*langscape-note-font[^"]*langscape-no-header-bold[^"]*"/);
  assert(hostedCss.includes('.navigation-progress{display:none!important'));
  assert(hostedCss.includes('body .langscape-font.langscape-font :is(h1,h2,h3,h4,h5,h6)'));
  assert(hostedCss.includes('body .article-title.langscape-note-font'));
});

test('hosted pages render gloss and ngloss blocks with vault fonts, sanitize authored HTML, and leave other fences literal', async t => {
  const { post } = await start(t);
  const font = await readFile(new URL('../themes/assets/a-marcellus.woff2', import.meta.url));
  const path = 'langscape-fonts/Script.woff2';
  const body = archive({
    'langscape.json': config([{ path, alias: 'Script', nickname: 'sc', direction: 'rtl-native' }]),
    [path]: font,
    'content/index.md': strToU8([
      '```gloss',
      '\\num 1',
      '\\gla {sc: elen síla [] [take away]}',
      '\\glb star {sc: shines} [] remove-INF',
      '\\ft <script>alert(1)</script>A star shines.',
      '```',
      '',
      '```ngloss',
      '\\set glaspaces',
      '\\gl a_b[one][two][three]',
      '```',
      '',
      '```js',
      'const literal = "\\\\gla not a gloss";',
      '```',
      '',
    ].join('\n')),
  });
  const response = await post(body);
  assert.equal(response.status, 200, response.ok ? '' : await response.text());
  const files = unzipSync(new Uint8Array(await response.arrayBuffer()));
  const html = strFromU8(files['index.html']);
  assert(html.includes('class="ling-gloss"'));
  assert(html.includes('class="ling-gloss-number">1</div>'));
  assert.match(
    html,
    /<div class="ling-gloss-level-a"><span[^>]*class="[^"]*langscape-font[^"]*"[^>]*data-langscape-dir="rtl-native"[^>]*>elen<\/span><\/div>/,
  );
  assert.match(
    html,
    /<div class="ling-gloss-level-a"><span[^>]*class="[^"]*langscape-font[^"]*"[^>]*data-langscape-dir="rtl-native"[^>]*>síla<\/span><\/div>/,
  );
  assert(html.includes('<div class="ling-gloss-level-a"></div>'));
  assert.match(
    html,
    /<div class="ling-gloss-level-a"><span[^>]*class="[^"]*langscape-font[^"]*"[^>]*data-langscape-dir="rtl-native"[^>]*>take away<\/span><\/div>/,
  );
  assert(!/<div class="ling-gloss-level-b"><span[^>]*langscape-font/.test(html));
  assert(html.includes('<div class="ling-gloss-level-a">a b</div>'));
  assert(html.includes('<div class="ling-gloss-level-x">three</div>'));
  assert(!/<script>alert\(1\)<\/script>/i.test(html));
  assert(html.includes('&lt;script&gt;alert(1)&lt;/script&gt;A star shines.'));
  assert(html.includes('language-js'));
  assert(!html.includes('language-gloss'));
  assert(!html.includes('language-ngloss'));
  const hostedCss = strFromU8(files['static/hosted.css']);
  assert(hostedCss.includes('.ling-gloss-elements'));
  assert(hostedCss.includes('.sidebar.left .search{width:100%;max-width:none}'));
});

test('custom CSS sanitizer strips @import, url(), obfuscated escapes, and legacy script vectors while preserving safe rules', () => {
  const safe = sanitizeCustomCss([
    '/* comment */',
    '@import url("https://evil.example/a.css");',
    '@charset "utf-8";',
    'article h1 { letter-spacing: 0.05em; color: #334455; }',
    '.evil1 { background: url(https://evil.example/track.png); }',
    '.evil2 { background: \\75\\72\\6c(https://evil.example/x.png); }',
    '.evil3 { width: expression(alert(1)); behavior: url(x.htc); -moz-binding: url(x.xml); }',
    '.evil4 { content: "</style><script>alert(1)</script>"; }',
  ].join('\n'));
  assert.match(safe, /letter-spacing:\s*0\.05em/);
  assert.doesNotMatch(safe, /@import|@charset|evil\.example|expression|behavior|-moz-binding|<\/style/i);
  assert.equal(THEME_PRESETS.length, 11);
  assert(THEME_PRESETS.some(p => p.id === 'atreides' && p.name === 'Atreides'));
});

test('free plan ignores paid themes and enforces watermark, while paid plan emits preset assets, background image, custom CSS, and optional watermark removal', async t => {
  const { postWithTitle, origin } = await start(t);
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');

  // Invalid theme inputs are rejected at parse time
  assert.throws(() => parseExport(archive({ 'langscape-theme/bg.png': pixel })), InvalidExport);
  assert.throws(() => parseExport(archive({
    'langscape-theme.json': strToU8(JSON.stringify({ accentColor: 'red' })),
  })), InvalidExport);
  assert.throws(() => parseExport(archive({
    'langscape-theme.json': strToU8(JSON.stringify({ unknownKey: true })),
  })), InvalidExport);

  // Invalid plan query rejected
  const badPlan = await fetch(`${origin}/build?baseUrl=demo.example.com&plan=enterprise`, {
    method: 'POST', headers: { 'content-type': 'application/zip' }, body: archive(),
  });
  assert.equal(badPlan.status, 400);

  const themedBody = archive({
    'langscape-theme.json': strToU8(JSON.stringify({
      preset: 'celestial-observatory',
      accentColor: '#c9a227',
      backgroundColor: '#14171c',
      backgroundImage: 'langscape-theme/bg.png',
      customCss: '@import url("https://evil.example/x.css");\narticle h1 { letter-spacing: 0.06em; }\n.x { background: url(https://evil.example/p.png); }',
      hideWatermark: true,
      defaultMode: 'light',
    })),
    'langscape-theme/bg.png': pixel,
  });

  // 1. Free plan uses Obsidian Default + allows accentColor, backgroundColor, and defaultMode,
  //    while ignoring Pro-only preset, backgroundImage, customCss, and forcing watermark ON.
  const freeRes = await postWithTitle(themedBody, 'demo.example.com/sites/free-vault', 'Free Vault', 'free');
  assert.equal(freeRes.status, 200);
  const freeFiles = unzipSync(Buffer.from(await freeRes.arrayBuffer()));
  assert(freeFiles['static/theme.css']);
  assert.equal(freeFiles['static/theme-bg.png'], undefined);
  assert(!Object.keys(freeFiles).some(k => k.startsWith('static/theme-assets/')));
  const freeThemeCss = strFromU8(freeFiles['static/theme.css']);
  assert(freeThemeCss.includes('/* Langscape default theme: obsidian */'));
  assert(freeThemeCss.includes('#c9a227'));
  assert(freeThemeCss.includes('#14171c'));
  assert(!freeThemeCss.includes('celestial-observatory'));
  assert(!freeThemeCss.includes('letter-spacing: 0.06em'));
  const freeHtml = strFromU8(freeFiles['index.html']);
  assert(freeHtml.includes('saved-theme="light"'));
  assert(freeHtml.includes('class="langscape-watermark"'));
  assert(freeHtml.includes('class="langscape-watermark-mark"'));
  assert(freeHtml.includes('Made with Langscape'));
  const prescriptName = Object.keys(freeFiles).find(k => k.startsWith('prescript-'));
  assert(prescriptName);
  const prescriptCode = strFromU8(freeFiles[prescriptName]);
  assert(prescriptCode.includes('var r="light"'));
  assert(prescriptCode.includes('theme:/sites/free-vault'));

  // 2. Paid plan renders preset assets, custom background image, sanitized custom CSS, defaultMode, and hides watermark
  const paidRes = await postWithTitle(themedBody, 'demo.example.com', 'Paid Vault', 'paid');
  assert.equal(paidRes.status, 200, paidRes.ok ? '' : await paidRes.text());
  const paidFiles = unzipSync(Buffer.from(await paidRes.arrayBuffer()));
  assert(paidFiles['static/theme.css']);
  assert(paidFiles['static/theme-bg.png']);
  assert(paidFiles['static/theme-assets/b-carina-nebula.webp']);
  assert(paidFiles['static/theme-assets/b-marcellus.woff2']);
  const themeCss = strFromU8(paidFiles['static/theme.css']);
  assert(themeCss.includes('#c9a227'));
  assert(themeCss.includes('url("./theme-bg.png")'));
  assert(themeCss.includes('letter-spacing: 0.06em'));
  assert.doesNotMatch(themeCss, /evil\.example|@import/i);
  const paidHtml = strFromU8(paidFiles['index.html']);
  assert(paidHtml.includes('saved-theme="light"'));
  assert(paidHtml.includes('href="/static/theme.css"'));
  assert(!paidHtml.includes('langscape-watermark'));
  assert(paidHtml.includes('<button class="darkmode"'));

  // 3. Paid Atreides preset emits its charcoal/teal/gold CSS, centered left-panel banner, and bundled fonts
  const atreidesBody = archive({
    'langscape-theme.json': strToU8(JSON.stringify({ preset: 'atreides', defaultMode: 'dark' })),
  });
  const atreidesRes = await postWithTitle(atreidesBody, 'demo.example.com', 'Atreides Vault', 'paid');
  assert.equal(atreidesRes.status, 200, atreidesRes.ok ? '' : await atreidesRes.text());
  const atreidesFiles = unzipSync(Buffer.from(await atreidesRes.arrayBuffer()));
  assert(atreidesFiles['static/theme.css']);
  assert(atreidesFiles['static/theme-assets/a-marcellus.woff2']);
  assert(atreidesFiles['static/theme-assets/a-inter.woff2']);
  assert(atreidesFiles['static/theme-assets/a-ibm-plex-mono.woff2']);
  const atreidesHtml = strFromU8(atreidesFiles['index.html']);
  assert(atreidesHtml.includes('saved-theme="dark"'));
  const atreidesCss = strFromU8(atreidesFiles['static/theme.css']);
  assert(atreidesCss.includes('/* Langscape theme preset: atreides */'));
  assert(atreidesCss.includes('#050607'));
  assert(atreidesCss.includes('#c4b08b'));
  assert(!atreidesCss.includes('#7a342c') && !atreidesCss.includes('122, 52, 44'));
  assert(atreidesCss.includes('.page > #quartz-body::before'));
  assert(atreidesCss.includes('width: 376px;'));
  assert(atreidesCss.includes('at-banner-fall-near'));
  assert(atreidesCss.includes('at-banner-fall-far'));
  assert(atreidesCss.includes('at-sand-veil-a'));
  assert(atreidesCss.includes('at-sand-veil-b'));
  assert(atreidesCss.includes('canvas.sand-drift'));
  assert(atreidesFiles['static/theme-effect.js']);
  assert(atreidesHtml.includes('static/theme-effect.js'));
  assert(strFromU8(atreidesFiles['static/theme-effect.js']).includes('initAtreidesSandDrift'));
});
