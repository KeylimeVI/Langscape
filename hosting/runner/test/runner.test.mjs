import assert from 'node:assert/strict';
import { once } from 'node:events';
import { test } from 'node:test';
import { strFromU8, strToU8, unzipSync, zipSync } from 'fflate';
import { InvalidExport, parseExport, validBaseUrl } from '../input.mjs';
import { createRunner } from '../server.mjs';

const note = body => strToU8(`---\npublish: true\ntitle: Demo\n---\n${body}`);
const config = (fonts = [], treeAlignment = 'left') => strToU8(JSON.stringify({ fonts, treeAlignment }));
const archive = (files = {}, level = 0) => Buffer.from(zipSync({
  'langscape.json': config(), 'content/index.md': note('Home'), ...files,
}, { level }));

test('the base URL is a host[:port] and optional plain mount, never a scheme or query', () => {
  for (const base of ['example.com', 'localhost:8888', '127.0.0.1:8787/sites/my-language']) assert(validBaseUrl(base));
  for (const base of ['', '/foo', 'https://example.com', 'user@host', 'a:70000', 'a:0', 'foo/../x', 'x/p?q=1', 'foo/%2F', 'h/a#b']) {
    assert(!validBaseUrl(base), base);
  }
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
  for (const name of ['quartz.config.yaml', 'content/a.js', 'content/data.json', 'content/../x.md', 'content/a\\b.md',
    'content/.obsidian/a.md', 'content/%2e%2e/x.md', '/content/x.md', 'content/Index.md', 'content/a.svg',
    'langscape-fonts/bad.css', 'content/node_modules/foo.md', 'langscape-fonts/unlisted.ttf']) {
    assert.throws(() => parseExport(archive({ [name]: note('unexpected') })), InvalidExport, name);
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
    'publish: true\npassword: secret', 'publish: true\npublish: false']) {
    assert.throws(() => parseExport(archive({ 'content/index.md': strToU8(`---\n${header}\n---\nSecret`) })), InvalidExport);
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
    postWithTitle: (body, target, title) => fetch(
      `${origin}/build?baseUrl=${encodeURIComponent(target)}&title=${encodeURIComponent(title)}`,
      { method: 'POST', headers: { 'content-type': 'application/zip' }, body },
    ),
  };
}

test('HTTP health and public errors do not expose source text or absolute paths', async t => {
  const { origin, post } = await start(t);
  assert.deepEqual(await (await fetch(`${origin}/health`)).json(), { ok: true });
  for (const [status, response] of [
    [400, await post(archive(), 'https://example.org')],
    [415, await post(archive(), 'example.org', 'text/plain')],
    [400, await post(archive({ 'content/secret.md': strToU8('SECRET') }))],
    [413, await post(new Uint8Array(10_000_001))],
  ]) {
    assert.equal(response.status, status);
    const json = await response.json();
    assert.deepEqual(Object.keys(json), ['error']);
    assert.doesNotMatch(json.error, /SECRET|\/tmp|projects|\.md/);
  }
});

test('the output file limit includes generated pages and assets', async t => {
  const { post } = await start(t);
  const media = Object.fromEntries(Array.from({ length: 748 }, (_, i) => [`content/a${i}.png`, Uint8Array.of(i)]));
  const response = await post(archive(media));
  assert.equal(response.status, 413);
  assert.match((await response.json()).error, /750 files/);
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
  }
});
