import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { copyFile, mkdir, mkdtemp, readdir, rm, stat } from 'node:fs/promises';
import http from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { strToU8, zipSync } from 'fflate';
import { assertEnginePrepared, runnerDir } from '../runner/job.mjs';

const hostingDir = fileURLToPath(new URL('..', import.meta.url));
const previewPath = join(hostingDir, 'local-preview.mjs');

let enginePrepared = true;
try {
  await assertEnginePrepared();
} catch {
  enginePrepared = false;
}
const skip = enginePrepared
  ? false
  : 'Quartz runner engine is not ready; run npm ci && npm run setup in hosting/runner.';

const note = body => strToU8(`---\npublish: true\ntitle: Demo\n---\n${body}`);
const config = (extra = {}) => strToU8(JSON.stringify({ fonts: [], treeAlignment: 'left', ...extra }));
const archive = (files = {}) => Buffer.from(zipSync({
  'langscape.json': config(),
  'content/index.md': note('Home'),
  ...files,
}, { level: 0 }));

// The minimal environment the plugin provides on desktop. Windows still needs
// its system variables to start a process; HOME/TMPDIR point at the temp home.
function previewEnvironment(home) {
  const env = { CI: 'true', TMPDIR: home, TZ: 'UTC' };
  if (process.platform === 'win32') {
    env.TEMP = home;
    env.TMP = home;
    for (const key of ['SystemRoot', 'SystemDrive', 'windir', 'ComSpec', 'PATHEXT']) {
      if (process.env[key]) env[key] = process.env[key];
    }
  }
  return env;
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function launchPreview(t, zip, { entry = previewPath, argv, env = {} } = {}) {
  const root = await mkdtemp(join(tmpdir(), 'langscape-preview-test-'));
  const home = join(root, 'home');
  await mkdir(home);
  const args = argv
    ? [entry, ...argv]
    : [entry, 'Preview', 'free', String(zip?.byteLength ?? 0)];
  const child = spawn(process.execPath, args, {
    stdio: ['pipe', 'pipe', 'ignore'],
    env: { ...previewEnvironment(home), ...env },
    windowsHide: true,
  });
  let stdout = '';
  child.stdout.setEncoding('utf8');
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stdin.on('error', () => {});
  const closed = new Promise(resolve => {
    child.once('close', (code, signal) => {
      child.stdin.destroy();
      resolve({ code, signal });
    });
  });
  t.after(async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await rm(root, { recursive: true, force: true });
  });
  if (zip) child.stdin.write(zip);
  return { child, home, closed, stdout: () => stdout };
}

async function waitForReady(preview, timeoutMs = 60_000) {
  const started = Date.now();
  const pattern = /^http:\/\/127\.0\.0\.1:(\d+)\/preview\/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})\/\n/;
  for (;;) {
    const match = pattern.exec(preview.stdout());
    if (match) {
      return {
        url: match[0].slice(0, -1),
        port: Number(match[1]),
        secret: match[2],
      };
    }
    if (preview.child.exitCode !== null || preview.child.signalCode !== null) {
      throw new Error(`preview exited before ready (${preview.child.exitCode ?? preview.child.signalCode}): ${JSON.stringify(preview.stdout())}`);
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error(`timed out waiting for the preview ready line: ${JSON.stringify(preview.stdout())}`);
    }
    await sleep(20);
  }
}

async function waitForExit(preview, timeoutMs = 30_000) {
  let timer;
  try {
    return await Promise.race([
      preview.closed,
      new Promise((_, reject) => {
        timer = setTimeout(() => reject(new Error('preview did not exit')), timeoutMs);
      }),
    ]);
  } finally {
    clearTimeout(timer);
  }
}

function rawRequest(port, path, { method = 'GET', headers = {}, body } = {}) {
  return new Promise((resolve, reject) => {
    const req = http.request({ host: '127.0.0.1', port, path, method, headers }, response => {
      const chunks = [];
      response.on('data', chunk => chunks.push(chunk));
      response.on('end', () => resolve({
        status: response.statusCode,
        headers: response.headers,
        body: Buffer.concat(chunks),
      }));
    });
    req.on('error', reject);
    req.end(body);
  });
}

test('local preview serves real Quartz output with pretty links, JS, media, search, ranges and strict headers', { skip }, async t => {
  const pixel = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
  const zip = archive({
    'content/index.md': note('{tree: S(NP, VP)}\n\n```gloss\n\\gla elen síla\n\\glb star shines\n\\ft A star shines.\n```\n\n[[Grammar Book/Words]]\n\n![[Map.png]]\n\n![[Dict.base]]'),
    'content/Grammar Book/Words.md': note('Nested page'),
    'content/Dict.base': strToU8('views:\n  - type: table\n    name: Dictionary\n    order:\n      - file.name\n'),
    'content/Map.png': pixel,
  });
  const preview = await launchPreview(t, zip, { argv: ['Desktop Preview', 'free', String(zip.byteLength)] });
  const ready = await waitForReady(preview);
  assert.equal(ready.url, `http://127.0.0.1:${ready.port}/preview/${ready.secret}/`);
  assert.equal(preview.stdout(), `${ready.url}\n`);
  const jobs = await readdir(preview.home);
  assert.equal(jobs.length, 1);
  assert.deepEqual((await readdir(join(preview.home, jobs[0]))).sort(), ['result.zip']);

  const root = await fetch(ready.url);
  assert.equal(root.status, 200);
  assert.equal(root.headers.get('cache-control'), 'no-store');
  assert.equal(root.headers.get('x-content-type-options'), 'nosniff');
  assert.equal(root.headers.get('referrer-policy'), 'no-referrer');
  assert.match(root.headers.get('content-security-policy') ?? '', /default-src 'none'/);
  assert.match(root.headers.get('content-security-policy') ?? '', /script-src 'self'/);
  assert.match(root.headers.get('content-security-policy') ?? '', /style-src 'self'/);
  assert.match(root.headers.get('x-robots-tag') ?? '', /noindex/);
  const html = await root.text();
  assert(html.includes('Desktop Preview'));
  assert(html.includes(`href="/preview/${ready.secret}/grammar-book/words"`));
  assert(html.includes(`src="/preview/${ready.secret}/map.png"`));
  assert(html.includes(`src="/preview/${ready.secret}/static/fetch-data.js"`));
  assert(html.includes('class="explorer"'));
  assert(html.includes('bases-table'));
  assert(html.includes('class="ling-gloss"'));
  assert(html.includes('A star shines.'));
  assert(html.includes('class="langscape-watermark"'));

  const page = await fetch(`${ready.url}grammar-book/words`);
  assert.equal(page.status, 200);
  assert((await page.text()).includes('Nested page'));

  const media = await fetch(`${ready.url}map.png`);
  assert.equal(media.status, 200);
  assert.equal(media.headers.get('content-type'), 'image/png');
  assert.deepEqual(Buffer.from(await media.arrayBuffer()), pixel);
  const partial = await fetch(`${ready.url}map.png`, { headers: { Range: 'bytes=0-3' } });
  assert.equal(partial.status, 206);
  assert.equal(partial.headers.get('content-range'), `bytes 0-3/${pixel.length}`);
  assert.deepEqual(Buffer.from(await partial.arrayBuffer()), pixel.subarray(0, 4));
  const unsatisfiable = await fetch(`${ready.url}map.png`, { headers: { Range: 'bytes=9999-' } });
  assert.equal(unsatisfiable.status, 416);
  assert.equal(unsatisfiable.headers.get('content-range'), `bytes */${pixel.length}`);
  await unsatisfiable.body?.cancel();

  const fetchData = await fetch(`${ready.url}static/fetch-data.js`);
  assert.equal(fetchData.status, 200);
  assert.match(fetchData.headers.get('content-type') ?? '', /javascript/);
  assert((await fetchData.text()).includes(`/preview/${ready.secret}/static/contentIndex.json`));

  const indexResponse = await fetch(`${ready.url}static/contentIndex.json`);
  assert.equal(indexResponse.status, 200);
  assert.match(indexResponse.headers.get('content-type') ?? '', /json/);
  const index = await indexResponse.json();
  assert(Object.keys(index).some(key => key.toLowerCase().includes('words')));

  const scriptSrc = /<script[^>]+src="([^"]+)"/.exec(html)?.[1];
  assert(scriptSrc, 'the rendered page loads a trusted script');
  const bundle = await fetch(new URL(scriptSrc, ready.url));
  assert.equal(bundle.status, 200);
  assert.match(bundle.headers.get('content-type') ?? '', /javascript/);
  await bundle.arrayBuffer();

  const head = await fetch(ready.url, { method: 'HEAD' });
  assert.equal(head.status, 200);
  assert(Number(head.headers.get('content-length')) > 0);

  // Host, secret mount, methods, traversal and the build API are all closed.
  const wrongHost = await rawRequest(ready.port, `/preview/${ready.secret}/`, {
    headers: { Host: 'evil.example' },
  });
  assert.equal(wrongHost.status, 404);
  const localhostHost = await rawRequest(ready.port, `/preview/${ready.secret}/`, {
    headers: { Host: `localhost:${ready.port}` },
  });
  assert.equal(localhostHost.status, 404);
  for (const path of [
    '/preview/00000000-0000-4000-8000-000000000000/',
    '/build',
    '/health',
    '/api/site',
    `/preview/${ready.secret}/content/index.md`,
    `/preview/${ready.secret}/langscape.json`,
    `/preview/${ready.secret}/%2e%2e%2flangscape.json`,
    `/preview/${ready.secret}/../index.html`,
  ]) {
    const response = await rawRequest(ready.port, path);
    assert.equal(response.status, 404, path);
  }
  const post = await rawRequest(ready.port, `/preview/${ready.secret}/`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/zip' },
    body: zip,
  });
  assert.equal(post.status, 404);
  const redirect = await rawRequest(ready.port, `/preview/${ready.secret}`);
  assert.equal(redirect.status, 308);
  assert.equal(redirect.headers.location, `/preview/${ready.secret}/`);

  preview.child.stdin.end();
  const exit = await waitForExit(preview);
  assert.equal(exit.code, 0);
  assert.equal(preview.stdout(), `${ready.url}\n`);
  await assert.rejects(fetch(ready.url));
  assert.deepEqual(await readdir(preview.home), []);
});

test('local preview reports invalid title, plan, length and limits with friendly exit codes', { skip }, async t => {
  for (const [argv, code] of [
    [['', 'free', '10'], 2],
    [['Preview', 'enterprise', '10'], 2],
    [['Preview', 'free', 'abc'], 2],
    [['Preview', 'free', String(10_000_001)], 3],
  ]) {
    const preview = await launchPreview(t, null, { argv });
    const exit = await waitForExit(preview, 10_000);
    assert.equal(exit.code, code, argv.join(' '));
    assert.equal(preview.stdout(), '', argv.join(' '));
    assert.deepEqual(await readdir(preview.home), []);
  }
});

test('local preview returns 2 for an invalid export and 4 when the pinned engine is missing', { skip }, async t => {
  const invalid = Buffer.from('not a stored export');
  const preview = await launchPreview(t, invalid, { argv: ['Invalid', 'free', String(invalid.byteLength)] });
  const exit = await waitForExit(preview);
  assert.equal(exit.code, 2);
  assert.equal(preview.stdout(), '');
  assert.deepEqual(await readdir(preview.home), []);

  // A copy of the companion without a prepared .engine must fail before reading input.
  const mirror = await mkdtemp(join(tmpdir(), 'langscape-preview-engine-'));
  t.after(() => rm(mirror, { recursive: true, force: true }));
  await copyFile(previewPath, join(mirror, 'local-preview.mjs'));
  await copyFile(join(hostingDir, 'reader.mjs'), join(mirror, 'reader.mjs'));
  await copyFile(join(hostingDir, 'archive.mjs'), join(mirror, 'archive.mjs'));
  await mkdir(join(mirror, 'runner'));
  await copyFile(join(runnerDir, 'job.mjs'), join(mirror, 'runner', 'job.mjs'));
  await copyFile(join(runnerDir, 'options.mjs'), join(mirror, 'runner', 'options.mjs'));
  await mkdir(join(mirror, 'runner', '.engine'));
  const missing = await launchPreview(t, null, {
    entry: join(mirror, 'local-preview.mjs'),
    argv: ['Preview', 'free', '10'],
  });
  const missingExit = await waitForExit(missing, 10_000);
  assert.equal(missingExit.code, 4);
  assert.equal(missing.stdout(), '');
});

test('local preview passes the paid plan and theme options to the renderer', { skip }, async t => {
  const zip = archive({
    'langscape-theme.json': strToU8(JSON.stringify({
      preset: '',
      accentColor: '#c9a227',
      backgroundColor: '',
      backgroundImage: '',
      customCss: '',
      hideWatermark: true,
    })),
    'content/index.md': note('Paid preview'),
  });
  const preview = await launchPreview(t, zip, { argv: ['Paid Preview', 'paid', String(zip.byteLength)] });
  const ready = await waitForReady(preview);
  const html = await (await fetch(ready.url)).text();
  assert(html.includes('Paid Preview'));
  assert(!html.includes('langscape-watermark'));
  assert(html.includes('/static/theme.css'));
  const themeCss = await fetch(`${ready.url}static/theme.css`);
  assert.equal(themeCss.status, 200);
  assert((await themeCss.text()).includes('#c9a227'));
  preview.child.stdin.end();
  const exit = await waitForExit(preview);
  assert.equal(exit.code, 0);
  await assert.rejects(fetch(ready.url));
  assert.deepEqual(await readdir(preview.home), []);
});

test('local preview returns 3 when the built site exceeds the plan file limit', { skip }, async t => {
  const media = Object.fromEntries(Array.from({ length: 748 }, (_, i) => [
    `content/a${i}.png`, Uint8Array.of(i & 0xff),
  ]));
  const zip = archive(media);
  const preview = await launchPreview(t, zip, { argv: ['Limits', 'free', String(zip.byteLength)] });
  const exit = await waitForExit(preview);
  assert.equal(exit.code, 3);
  assert.equal(preview.stdout(), '');
  assert.deepEqual(await readdir(preview.home), []);
});

test('local preview expires after ready, closes the server and cleans its work directory', { skip }, async t => {
  const preview = await launchPreview(t, archive(), {
    env: { LANGSCAPE_PREVIEW_TTL_MS: '1000' },
  });
  const ready = await waitForReady(preview);
  const response = await fetch(ready.url);
  assert.equal(response.status, 200);
  await response.arrayBuffer();
  const exit = await waitForExit(preview, 15_000);
  assert.equal(exit.code, 0);
  assert.equal(preview.stdout(), `${ready.url}\n`);
  await assert.rejects(fetch(ready.url));
  assert.deepEqual(await readdir(preview.home), []);
});

test('local preview stops when stdin closes before ready and when stdout fails', { skip }, async t => {
  // Cancel while the real build is running: the child must stop and clean up.
  const zip = archive();
  const cancelled = await launchPreview(t, zip);
  const started = Date.now();
  let job = null;
  while (Date.now() - started < 10_000) {
    const entries = await readdir(cancelled.home);
    const candidate = entries.find(name => name.startsWith('langscape-'));
    if (candidate) {
      try {
        if ((await stat(join(cancelled.home, candidate, 'source.zip'))).size === zip.byteLength) {
          job = candidate;
          break;
        }
      } catch {}
    }
    await sleep(10);
  }
  assert(job, 'the export was written to the temporary project');
  cancelled.child.stdin.end();
  const cancelExit = await waitForExit(cancelled);
  assert.equal(cancelExit.code, 0);
  assert.equal(cancelled.stdout(), '');
  assert.deepEqual(await readdir(cancelled.home), []);

  // Closing stdout during the build makes the ready-line write fail (EPIPE).
  const brokenZip = archive();
  const broken = await launchPreview(t, brokenZip);
  const brokenStarted = Date.now();
  let brokenJob = null;
  while (Date.now() - brokenStarted < 10_000) {
    const entries = await readdir(broken.home);
    const candidate = entries.find(name => name.startsWith('langscape-'));
    if (candidate) {
      try {
        if ((await stat(join(broken.home, candidate, 'source.zip'))).size === brokenZip.byteLength) {
          brokenJob = candidate;
          break;
        }
      } catch {}
    }
    await sleep(10);
  }
  assert(brokenJob, 'the second export was written to the temporary project');
  broken.child.stdout.destroy();
  const brokenExit = await waitForExit(broken);
  assert.equal(brokenExit.code, 1);
  assert.equal(broken.stdout(), '');
  assert.deepEqual(await readdir(broken.home), []);
});
