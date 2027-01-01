#!/usr/bin/env node
// Smoke-test the packaged desktop preview runtime with the real renderer and
// the bundled Node executable. Accepts either the published ZIP (extracted
// here) or an already extracted staging directory.
import assert from 'node:assert/strict';
import { spawn, execFileSync } from 'node:child_process';
import { chmod, lstat, mkdir, mkdtemp, readFile, readdir, rm, writeFile, stat } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { pathToFileURL } from 'node:url';
import { strToU8, unzipSync, zipSync } from 'fflate';

const MARKER = 'LANGSCAPE_PREVIEW_SMOKE_OK';

function parseArguments(argv) {
  const args = { zip: null, root: null, timeout: 180_000, keep: false };
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === '--help' || flag === '-h') {
      console.log('Usage: node scripts/smoke-preview-runtime.mjs (--zip <archive.zip> | --root <dir>) ' +
        '[--timeout <ms>] [--keep]');
      process.exit(0);
    }
    const value = () => {
      if (index + 1 >= argv.length) throw new Error(`Missing value for ${flag}`);
      index += 1;
      return argv[index];
    };
    if (flag === '--zip') args.zip = resolve(value());
    else if (flag === '--root') args.root = resolve(value());
    else if (flag === '--timeout') args.timeout = Number(value());
    else if (flag === '--keep') args.keep = true;
    else throw new Error(`Unknown argument: ${flag}`);
  }
  if (Boolean(args.zip) === Boolean(args.root)) {
    throw new Error('Pass exactly one of --zip <archive.zip> or --root <directory>.');
  }
  if (!Number.isFinite(args.timeout) || args.timeout < 1000) {
    throw new Error('--timeout must be at least 1000 ms.');
  }
  return args;
}

function safeArchivePath(path) {
  if (!path || path.startsWith('/') || path.includes('\\') ||
      path.split('/').some(part => !part || part === '.' || part === '..' || /[\0-\x1f]/.test(part))) {
    throw new Error(`Unsafe archive entry path: ${JSON.stringify(path)}`);
  }
  return path;
}

async function extractArchive(zipPath, destination) {
  const archive = new Uint8Array(await readFile(zipPath));
  const entries = unzipSync(archive);
  let extractedBytes = 0;
  let count = 0;
  for (const [name, data] of Object.entries(entries)) {
    safeArchivePath(name);
    const target = resolve(destination, ...name.split('/'));
    if (!target.startsWith(`${destination}${sep}`)) {
      throw new Error(`Archive entry escapes extraction directory: ${name}`);
    }
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, data);
    extractedBytes += data.byteLength;
    count += 1;
  }
  // fflate unzipSync does not apply Unix modes. The packaged archive marks the
  // Node executable as 0755; reproduce that when testing from the ZIP here.
  if (process.platform !== 'win32') {
    await chmod(join(destination, 'node'), 0o755);
  }
  return { entries: count, extractedBytes };
}

async function requireRuntime(root, platform) {
  const nodeName = platform === 'win32' ? 'node.exe' : 'node';
  const required = [
    nodeName,
    'hosting/local-preview.mjs',
    'hosting/archive.mjs',
    'hosting/reader.mjs',
    'hosting/runner/build.mjs',
    'hosting/runner/job.mjs',
    'hosting/runner/options.mjs',
    'hosting/runner/output.mjs',
    'hosting/runner/input.mjs',
    'hosting/runner/configuration.mjs',
    'hosting/runner/gloss-page.mjs',
    'hosting/runner/gloss/index.mjs',
    'hosting/runner/gloss/LICENSE',
    'hosting/runner/homepage.mjs',
    'hosting/runner/syntax-trees.mjs',
    'hosting/runner/visibility.mjs',
    'hosting/runner/themes/registry.mjs',
    'hosting/runner/themes/assets/a-marcellus.woff2',
    'hosting/runner/themes/assets/b-carina-nebula.webp',
    'hosting/runner/node_modules/fflate/package.json',
    'hosting/runner/.engine/package.json',
    'hosting/runner/.engine/quartz.config.default.yaml',
    'hosting/runner/.engine/quartz/.quartz-cache/transpiled-build.mjs',
    'hosting/runner/.engine/.quartz/plugins/langscape-quartz/package.json',
    'hosting/runner/.engine/.quartz/plugins/langscape-quartz/dist/index.js',
    'hosting/runner/.engine/node_modules/@quartz-community/utils/dist/path.js',
    'hosting/runner/.engine/node_modules/async-mutex/index.mjs',
    'hosting/runner/.engine/node_modules/preact/package.json',
    'hosting/runner/.engine/node_modules/lightningcss/package.json',
    'licenses/Node.js-LICENSE',
    'licenses/Langscape-LICENSE',
  ];
  for (const rel of required) {
    const info = await lstat(join(root, ...rel.split('/')));
    if (!info.isFile()) throw new Error(`Required runtime file is not a regular file: ${rel}`);
  }
  const publicDir = join(root, 'hosting', 'runner', '.engine', 'public');
  const publicEntries = await readdir(publicDir, { recursive: true, withFileTypes: true });
  const publicFiles = publicEntries.filter(entry => entry.isFile()).map(entry =>
    `${entry.parentPath}/${entry.name}`.slice(publicDir.length + 1).replace(/\\/g, '/'));
  if (!publicFiles.some(file => /^postscript-[a-f0-9]+\.js$/.test(file))) {
    throw new Error('The packaged engine is missing its precompiled postscript.');
  }
  if (!publicFiles.some(file => /^static\/resource-after-[a-f0-9]+\.js$/.test(file))) {
    throw new Error('The packaged engine is missing its precompiled resource-after script.');
  }
  return join(root, nodeName);
}

function nodeEnvironment(home) {
  const env = { CI: 'true', HOME: home, TMPDIR: home, TZ: 'UTC' };
  if (process.platform === 'win32') {
    env.TEMP = home;
    env.TMP = home;
    env.USERPROFILE = home;
    for (const key of ['SystemRoot', 'SystemDrive', 'windir', 'ComSpec', 'PATHEXT']) {
      if (process.env[key]) env[key] = process.env[key];
    }
  }
  return env;
}

function fixtureExport() {
  return Buffer.from(zipSync({
    'langscape.json': strToU8(JSON.stringify({ fonts: [], treeAlignment: 'left' })),
    'content/index.md': strToU8([
      '---',
      'publish: true',
      'title: Runtime Smoke',
      '---',
      MARKER,
      '',
      '{tree: S(NP, VP)}',
      '',
      '```gloss',
      '\\gla elen síla',
      '\\glb star shines',
      '\\ft A star shines.',
      '```',
      '',
      '![[Words.base]]',
      '',
      '[[Second]]',
      '',
    ].join('\n')),
    'content/Words.base': strToU8(
      'views:\n  - type: table\n    name: Words\n    order:\n      - file.name\n'),
    'content/Second.md': strToU8('Second page runtime smoke\n'),
  }, { level: 0 }));
}

function sleep(ms) {
  return new Promise(resolveSleep => setTimeout(resolveSleep, ms));
}

async function waitForReady(child, stdout, timeoutMs, spawnError = () => null) {
  const ready = /^http:\/\/127\.0\.0\.1:(\d+)\/preview\/([0-9a-f-]{36})\/\n/m;
  const started = Date.now();
  for (;;) {
    const match = ready.exec(stdout());
    if (match) return { url: match[0].slice(0, -1), port: Number(match[1]), secret: match[2] };
    const failed = spawnError();
    if (failed) throw new Error(`Preview could not be started: ${failed.message}`);
    if (child.exitCode !== null || child.signalCode !== null) {
      throw new Error(`Preview exited before ready (${child.exitCode ?? child.signalCode}).`);
    }
    if (Date.now() - started > timeoutMs) {
      throw new Error('Timed out waiting for the preview ready URL.');
    }
    await sleep(20);
  }
}

// If local-preview.mjs exits before printing a ready URL, it deliberately
// discards build-child output to protect real vault text. The smoke fixture is
// synthetic, so rerun the same build child directly with its output captured.
// This makes a Windows permission, path or module failure visible in CI.
async function diagnoseBuild(root) {
  let project;
  try {
    const job = await import(pathToFileURL(join(root, 'hosting', 'runner', 'job.mjs')).href);
    project = await job.createBuildProject();
    await writeFile(join(project.dir, 'source.zip'), fixtureExport());
    const nodeName = process.platform === 'win32' ? 'node.exe' : 'node';
    const child = spawn(join(root, nodeName),
      job.buildArguments(project, '127.0.0.1:9/preview/diagnostic', 'Runtime Smoke', 'free'), {
        cwd: project.cwd,
        env: nodeEnvironment(project.dir),
        stdio: ['ignore', 'pipe', 'pipe'],
        windowsHide: true,
      });
    let stdout = '';
    let stderr = '';
    child.stdout.setEncoding('utf8');
    child.stderr.setEncoding('utf8');
    child.stdout.on('data', chunk => { stdout += chunk; });
    child.stderr.on('data', chunk => { stderr += chunk; });
    const exit = await new Promise((resolveExit, rejectExit) => {
      const timer = setTimeout(() => {
        child.kill('SIGKILL');
        rejectExit(new Error('Direct build diagnostic timed out.'));
      }, 60_000);
      child.once('error', error => {
        clearTimeout(timer);
        rejectExit(error);
      });
      child.once('close', (code, signal) => {
        clearTimeout(timer);
        resolveExit({ code, signal });
      });
    });
    return {
      exit,
      stdout: stdout.slice(-2000),
      stderr: stderr.slice(-4000),
    };
  } catch (error) {
    return { error: error instanceof Error ? error.stack ?? error.message : String(error) };
  } finally {
    await project?.cleanup().catch(() => {});
  }
}

async function smoke(root, args) {
  const nodePath = await requireRuntime(root, process.platform);
  const identity = JSON.parse(execFileSync(nodePath, ['-p',
    'JSON.stringify({platform:process.platform,arch:process.arch,node:process.versions.node})',
  ], { encoding: 'utf8', windowsHide: true }).trim());
  assert.equal(identity.platform, process.platform, 'Bundled Node platform');
  assert.equal(identity.arch, process.arch, 'Bundled Node architecture');
  assert.match(identity.node, /^24\./, 'Bundled Node version');

  const home = await mkdtemp(join(tmpdir(), 'langscape-preview-smoke-'));
  const exportZip = fixtureExport();
  const previewPath = join(root, 'hosting', 'local-preview.mjs');
  const child = spawn(nodePath, [previewPath, 'Runtime Smoke', 'free', String(exportZip.length)], {
    cwd: home,
    env: nodeEnvironment(home),
    stdio: ['pipe', 'pipe', 'pipe'],
    windowsHide: true,
  });
  let stdout = '';
  let stderr = '';
  let spawnError = null;
  child.once('error', error => { spawnError = error; });
  child.stdout.setEncoding('utf8');
  child.stderr.setEncoding('utf8');
  child.stdout.on('data', chunk => { stdout += chunk; });
  child.stderr.on('data', chunk => { stderr += chunk; });
  child.stdin.on('error', () => {});
  const closed = new Promise(resolveClose => {
    child.once('close', (code, signal) => resolveClose({ code, signal }));
  });
  const cleanup = async () => {
    if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
    await closed.catch(() => {});
    await rm(home, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
  };
  try {
    child.stdin.write(exportZip);
    let ready;
    try {
      ready = await waitForReady(child, () => stdout, args.timeout, () => spawnError);
    } catch (error) {
      if (child.exitCode === null && child.signalCode === null) child.kill('SIGKILL');
      await closed.catch(() => {});
      const diagnosis = await diagnoseBuild(root);
      throw new Error([
        error.message,
        `preview exit: ${child.exitCode ?? child.signalCode ?? 'unknown'}`,
        `preview stdout: ${JSON.stringify(stdout)}`,
        `preview stderr: ${JSON.stringify(stderr)}`,
        `direct build: ${JSON.stringify(diagnosis)}`,
      ].join('\n'));
    }
    assert.equal(ready.url, `http://127.0.0.1:${ready.port}/preview/${ready.secret}/`);

    const response = await fetch(ready.url);
    assert.equal(response.status, 200, 'Preview root response');
    assert.equal(response.headers.get('cache-control'), 'no-store');
    assert.match(response.headers.get('content-security-policy') ?? '', /default-src 'none'/);
    const html = await response.text();
    assert(html.includes(MARKER), 'Rendered note marker');
    assert(html.includes('Runtime Smoke'), 'Rendered page title');
    assert(html.includes('bases-table'), 'Rendered Bases table');
    assert(html.includes('class="ling-gloss"'), 'Rendered interlinear gloss');
    assert(html.includes('A star shines.'), 'Rendered gloss translation');
    assert(html.includes('langscape-watermark'), 'Free preview watermark');

    const second = await fetch(`${ready.url}second`);
    assert.equal(second.status, 200, 'Second page response');
    assert((await second.text()).includes('Second page runtime smoke'));

    child.stdin.end();
    const exit = await Promise.race([
      closed,
      new Promise((_, reject) => setTimeout(() => reject(new Error('Preview did not exit after stdin closed.')), 30_000)),
    ]);
    assert.equal(exit.code, 0, 'Preview exit code after stdin closed');
    assert.equal(stdout, `${ready.url}\n`, 'Preview stdout after shutdown');
    await assert.rejects(fetch(ready.url), 'Preview server is closed after shutdown');

    return {
      ok: true,
      platform: process.platform,
      arch: process.arch,
      node: identity.node,
      url: `http://127.0.0.1:${ready.port}/preview/<secret>/`,
      marker: MARKER,
      checks: ['ready-url', 'rendered-output', 'bases', 'second-page', 'clean-shutdown'],
    };
  } finally {
    await cleanup();
  }
}

async function main() {
  const args = parseArguments(process.argv.slice(2));
  let root;
  let scratch = null;
  let extracted = null;
  if (args.zip) {
    scratch = await mkdtemp(join(tmpdir(), 'langscape-preview-smoke-extract-'));
    root = join(scratch, 'runtime');
    await mkdir(root);
    extracted = await extractArchive(args.zip, root);
  } else {
    const info = await stat(args.root);
    if (!info.isDirectory()) throw new Error(`Not a directory: ${args.root}`);
    root = args.root;
  }
  try {
    const result = await smoke(root, args);
    const nodeName = process.platform === 'win32' ? 'node.exe' : 'node';
    const nodeInfo = await stat(join(root, nodeName));
    console.log(JSON.stringify({
      ...result,
      ...(extracted ? { entries: extracted.entries, extractedMiB: Number((extracted.extractedBytes / 1048576).toFixed(2)) } : {}),
      nodeExecutableBytes: nodeInfo.size,
      source: args.zip ? 'zip' : 'staging',
    }, null, 2));
  } finally {
    if (scratch && !args.keep) {
      await rm(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.stack ?? error.message : error);
  process.exitCode = 1;
});
