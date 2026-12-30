#!/usr/bin/env node
// Build the self-contained desktop preview runtime published as a GitHub
// prerelease asset. The archive carries a pinned official Node 24 executable,
// the standalone preview companion and the prepared Quartz engine. It is a
// regular-file-only ZIP; the runtime downloader streams it with fflate.Unzip.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync } from 'node:fs';
import {
  chmod, copyFile, lstat, mkdir, mkdtemp, readFile, readdir, rename, rm, stat, writeFile,
} from 'node:fs/promises';
import { isBuiltin } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { zipSync } from 'fflate';
import { configuration } from '../hosting/runner/configuration.mjs';
import { assertEnginePrepared } from '../hosting/runner/job.mjs';

const repoRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const hostingDir = join(repoRoot, 'hosting');
const runnerDir = join(hostingDir, 'runner');
const engineDir = join(runnerDir, '.engine');
const pluginDir = join(engineDir, '.quartz', 'plugins', 'langscape-quartz');

// Keep these aligned with the downloader and the release workflow.
const LIMITS = {
  compressed: 180 * 1024 * 1024,
  uncompressed: 768 * 1024 * 1024,
  entries: 40000,
};

const RUNNER_MODULES = [
  'build.mjs', 'configuration.mjs', 'gloss-page.mjs', 'homepage.mjs', 'input.mjs', 'job.mjs',
  'options.mjs', 'output.mjs', 'syntax-trees.mjs', 'visibility.mjs',
];

function usage() {
  return [
    'Usage: node scripts/package-preview-runtime.mjs [options]',
    '',
    'Options:',
    '  --node <path>          Node 24 executable to bundle (default: process.execPath)',
    '  --node-license <path>  Node.js license file (default: auto-detect near the executable)',
    '  --out <path>           ZIP path (default: dist/desktop-preview/<asset name>)',
    '  --stats <path>         Write package statistics as JSON',
    '  --staging <dir>        Keep the extracted runtime tree in this directory',
    '  --platform <platform>  Expected host platform (linux, darwin or win32)',
    '  --arch <arch>          Expected host architecture (x64 or arm64)',
  ].join('\n');
}

function parseArguments(argv) {
  const args = {
    node: process.execPath,
    nodeLicense: null,
    out: null,
    stats: null,
    staging: null,
    platform: process.platform,
    arch: process.arch,
  };
  for (let index = 0; index < argv.length; index += 1) {
    const flag = argv[index];
    if (flag === '--help' || flag === '-h') {
      console.log(usage());
      process.exit(0);
    }
    const value = () => {
      if (index + 1 >= argv.length) throw new Error(`Missing value for ${flag}`);
      index += 1;
      return argv[index];
    };
    if (flag === '--node') args.node = resolve(value());
    else if (flag === '--node-license') args.nodeLicense = resolve(value());
    else if (flag === '--out') args.out = resolve(value());
    else if (flag === '--stats') args.stats = resolve(value());
    else if (flag === '--staging') args.staging = resolve(value());
    else if (flag === '--platform') args.platform = value();
    else if (flag === '--arch') args.arch = value();
    else throw new Error(`Unknown argument: ${flag}\n\n${usage()}`);
  }
  return args;
}

function assetName(platform, arch) {
  return `langscape-preview-${platform}-${arch}.zip`;
}

async function requireFile(path, label) {
  let info;
  try {
    info = await lstat(path);
  } catch {
    throw new Error(`${label} is missing: ${path}`);
  }
  if (!info.isFile()) throw new Error(`${label} must be a regular file: ${path}`);
  return info;
}

function packageFromSpecifier(specifier) {
  if (!specifier || specifier.includes('${') || specifier.startsWith('.') ||
      specifier.startsWith('/') || specifier.startsWith('#') || isBuiltin(specifier)) {
    return null;
  }
  const parts = specifier.split('/');
  const name = specifier.startsWith('@') ? parts.slice(0, 2).join('/') : parts[0];
  return /^(?:@[a-z0-9][a-z0-9._-]*\/)?[a-z0-9][a-z0-9._-]*$/i.test(name) ? name : null;
}

function moduleRoots(code) {
  const roots = new Set();
  const patterns = [
    // Static imports and re-exports. Backticks are deliberately excluded here:
    // error-message prose such as "from `exit`" is not an import.
    /\bfrom\s*(["'])([^"']+)\1/g,
    /\bimport\s*(["'])([^"']+)\1/g,
    // Dynamic import()/require() may use a template literal.
    /\b(?:import|require)\s*\(\s*(["'`])([^"'`]+)\1\s*\)/g,
  ];
  for (const pattern of patterns) {
    for (const match of code.matchAll(pattern)) {
      const specifier = match[2];
      const name = packageFromSpecifier(specifier);
      if (name) roots.add(name);
    }
  }
  return roots;
}

function resolveFrom(name, fromDir) {
  let dir = fromDir;
  for (;;) {
    const candidate = join(dir, 'node_modules', name);
    if (existsSync(join(candidate, 'package.json'))) return candidate;
    const parent = dirname(dir);
    if (parent === dir) return null;
    dir = parent;
  }
}

async function readJson(path) {
  return JSON.parse(await readFile(path, 'utf8'));
}

// Resolve the runtime dependency closure from the pinned renderer's external
// imports, the plugins enabled by the shared configuration, and the local
// companion's imports. Dev-only packages and disabled plugin packages are not
// reachable, so they are not shipped.
async function enginePackageClosure() {
  const buildCode = await readFile(
    join(engineDir, 'quartz', '.quartz-cache', 'transpiled-build.mjs'), 'utf8');
  const pluginCode = await readFile(join(pluginDir, 'dist', 'index.js'), 'utf8');
  const roots = new Set([...moduleRoots(buildCode), ...moduleRoots(pluginCode)]);
  const config = JSON.parse(configuration('example.invalid', 'left'));
  for (const plugin of config.plugins ?? []) {
    if (!plugin?.enabled) continue;
    const source = typeof plugin.source === 'string' ? plugin.source : '';
    if (source.startsWith('@quartz-community/')) roots.add(source);
  }
  // Used directly by the standalone companion and its build child.
  roots.add('@quartz-community/utils');
  roots.add('async-mutex');
  roots.add('remark-parse');
  roots.add('unified');

  const kept = new Map();
  const queue = [...roots].map(name => ({ name, fromDir: engineDir, required: true }));
  while (queue.length) {
    const { name, fromDir, required } = queue.shift();
    const dir = resolveFrom(name, fromDir);
    if (!dir) {
      if (required) throw new Error(`Missing runtime package "${name}" required from ${fromDir}`);
      continue;
    }
    if (kept.has(dir)) continue;
    const pkg = await readJson(join(dir, 'package.json'));
    kept.set(dir, pkg.name ?? name);
    for (const dep of Object.keys(pkg.dependencies ?? {})) {
      queue.push({ name: dep, fromDir: dir, required: true });
    }
    for (const field of ['optionalDependencies', 'peerDependencies']) {
      for (const dep of Object.keys(pkg[field] ?? {})) {
        queue.push({ name: dep, fromDir: dir, required: false });
      }
    }
  }

  const tops = new Set();
  for (const dir of kept.keys()) {
    let rel = dir.slice(engineDir.length + 1);
    if (!rel.startsWith(`node_modules${sep}`)) {
      throw new Error(`Runtime package resolved outside the pinned engine: ${dir}`);
    }
    rel = rel.split(sep).join('/');
    const parts = rel.split('/');
    const packageParts = parts[1].startsWith('@') ? 2 : 1;
    tops.add(parts.slice(0, 1 + packageParts).join('/'));
  }
  return { roots: [...roots].sort(), packageCount: kept.size, tops: [...tops].sort() };
}

function destinationFor(staging, rel) {
  if (!rel || rel.startsWith('/') || rel.includes('\\') || rel.split('/').some(part =>
    !part || part === '.' || part === '..' || /[\0-\x1f]/.test(part))) {
    throw new Error(`Unsafe archive path: ${JSON.stringify(rel)}`);
  }
  const destination = resolve(staging, ...rel.split('/'));
  if (destination !== staging && !destination.startsWith(`${staging}${sep}`)) {
    throw new Error(`Archive path escapes staging: ${rel}`);
  }
  return destination;
}

async function copyFileInto(staging, records, source, destinationRel, mode) {
  if (records.has(destinationRel)) throw new Error(`Duplicate archive entry: ${destinationRel}`);
  const destination = destinationFor(staging, destinationRel);
  await mkdir(dirname(destination), { recursive: true });
  await copyFile(source, destination);
  const info = await stat(source);
  const finalMode = mode ?? ((info.mode & 0o111) ? 0o755 : 0o644);
  if (process.platform !== 'win32') await chmod(destination, finalMode);
  records.set(destinationRel, { size: info.size, mode: finalMode, source });
}

async function copyTree(staging, records, sourceDir, destinationPrefix, options = {}) {
  const skipDirs = options.skipDirs ?? new Set();
  const skipFile = options.skipFile ?? (() => false);
  const skipped = options.skipped ?? { symlinks: 0, other: 0 };
  const pending = [{ source: sourceDir, rel: destinationPrefix }];
  while (pending.length) {
    const current = pending.pop();
    const entries = await readdir(current.source, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name));
    for (const entry of entries) {
      const source = join(current.source, entry.name);
      const rel = current.rel ? `${current.rel}/${entry.name}` : entry.name;
      const info = await lstat(source);
      if (info.isSymbolicLink()) {
        skipped.symlinks += 1;
        continue;
      }
      if (info.isDirectory()) {
        if (skipDirs.has(entry.name)) continue;
        pending.push({ source, rel });
      } else if (info.isFile()) {
        if (skipFile(rel, entry.name)) continue;
        const mode = (info.mode & 0o111) ? 0o755 : 0o644;
        await copyFileInto(staging, records, source, rel, mode);
      } else {
        skipped.other += 1;
      }
    }
  }
}

async function nodeInformation(nodePath) {
  const raw = execFileSync(nodePath, ['-p',
    'JSON.stringify({platform:process.platform,arch:process.arch,node:process.versions.node})',
  ], { encoding: 'utf8', windowsHide: true }).trim();
  let info;
  try {
    info = JSON.parse(raw);
  } catch {
    throw new Error(`Could not identify the Node executable at ${nodePath}`);
  }
  if (!/^24\./.test(info.node)) throw new Error(`Expected Node 24.x, got ${info.node} at ${nodePath}`);
  return info;
}

async function nodeLicensePath(nodePath, explicit) {
  if (explicit) {
    await requireFile(explicit, 'Node license');
    return explicit;
  }
  const dir = dirname(nodePath);
  const directories = [dir, dirname(dir), dirname(dirname(dir))];
  for (const directory of directories) {
    for (const name of ['LICENSE', 'LICENSE.txt', 'LICENSE.md']) {
      const candidate = join(directory, name);
      if (!existsSync(candidate)) continue;
      const info = await lstat(candidate);
      if (info.isFile()) return candidate;
    }
  }
  throw new Error(
    `Could not find the Node.js LICENSE near ${nodePath}. Pass --node-license <path>.`);
}

async function packageSummaries(staging) {
  const summaries = [];
  for (const base of ['hosting/runner/node_modules', 'hosting/runner/.engine/node_modules']) {
    const dir = destinationFor(staging, base);
    if (!existsSync(dir)) continue;
    const add = async (pkgDir, fallbackName) => {
      const manifest = join(pkgDir, 'package.json');
      if (!existsSync(manifest)) return;
      const pkg = await readJson(manifest);
      summaries.push({
        name: pkg.name ?? fallbackName,
        version: pkg.version ?? null,
        license: typeof pkg.license === 'string' ? pkg.license : pkg.license?.type ?? null,
      });
    };
    for (const entry of await readdir(dir, { withFileTypes: true })) {
      if (!entry.isDirectory() || entry.name === '.bin') continue;
      if (entry.name.startsWith('@')) {
        for (const scoped of await readdir(join(dir, entry.name), { withFileTypes: true })) {
          if (scoped.isDirectory()) {
            await add(join(dir, entry.name, scoped.name), `${entry.name}/${scoped.name}`);
          }
        }
      } else {
        await add(join(dir, entry.name), entry.name);
      }
    }
  }
  return summaries.sort((a, b) => a.name.localeCompare(b.name));
}

async function collectStagingFiles(staging, records) {
  const files = [];
  const pending = [{ dir: staging, rel: '' }];
  while (pending.length) {
    const current = pending.pop();
    for (const entry of await readdir(current.dir, { withFileTypes: true })) {
      const absolute = join(current.dir, entry.name);
      const rel = current.rel ? `${current.rel}/${entry.name}` : entry.name;
      const info = await lstat(absolute);
      if (info.isSymbolicLink()) throw new Error(`Staging contains a symlink: ${rel}`);
      if (info.isDirectory()) pending.push({ dir: absolute, rel });
      else if (info.isFile()) {
        files.push({ rel, absolute, size: info.size, mode: records.get(rel)?.mode ?? 0o644 });
      } else throw new Error(`Staging contains a non-regular file: ${rel}`);
    }
  }
  files.sort((a, b) => a.rel.localeCompare(b.rel));
  return files;
}

async function main() {
  const args = parseArguments(process.argv.slice(2));
  if (args.platform !== process.platform || args.arch !== process.arch) {
    throw new Error(
      `Refusing to package ${args.platform}-${args.arch} on ${process.platform}-${process.arch}. ` +
      'The prepared engine and bundled Node executable must be native to the runner.');
  }
  if (!['linux', 'darwin', 'win32'].includes(args.platform)) {
    throw new Error(`Unsupported preview runtime platform: ${args.platform}`);
  }
  if (!['x64', 'arm64'].includes(args.arch)) {
    throw new Error(`Unsupported preview runtime architecture: ${args.arch}`);
  }

  await requireFile(args.node, 'Node executable');
  const node = await nodeInformation(args.node);
  if (node.platform !== args.platform || node.arch !== args.arch) {
    throw new Error(
      `Node executable reports ${node.platform}-${node.arch}, expected ${args.platform}-${args.arch}.`);
  }
  const nodeLicense = await nodeLicensePath(args.node, args.nodeLicense);
  await assertEnginePrepared();

  const asset = assetName(args.platform, args.arch);
  const out = args.out ?? join(repoRoot, 'dist', 'desktop-preview', asset);
  const closure = await enginePackageClosure();

  let staging;
  let cleanupStaging = false;
  if (args.staging) {
    staging = args.staging;
    if (existsSync(staging)) {
      const entries = await readdir(staging);
      if (entries.length) throw new Error(`Staging directory must be empty: ${staging}`);
    } else {
      await mkdir(staging, { recursive: true });
    }
  } else {
    staging = await mkdtemp(join(tmpdir(), 'langscape-preview-runtime-'));
    cleanupStaging = true;
  }

  const records = new Map();
  const skipped = { symlinks: 0, other: 0 };
  try {
    // Node executable at the archive root.
    const nodeName = args.platform === 'win32' ? 'node.exe' : 'node';
    await copyFileInto(staging, records, args.node, nodeName, 0o755);

    // Standalone preview companion and the shared hosting helpers it imports.
    for (const name of ['local-preview.mjs', 'archive.mjs', 'reader.mjs']) {
      await copyFileInto(staging, records, join(hostingDir, name), `hosting/${name}`);
    }
    for (const name of RUNNER_MODULES) {
      await copyFileInto(staging, records, join(runnerDir, name), `hosting/runner/${name}`);
    }
    await copyFileInto(staging, records, join(runnerDir, 'package.json'), 'hosting/runner/package.json');
    await copyTree(staging, records, join(runnerDir, 'gloss'), 'hosting/runner/gloss',
      { skipped, skipFile: (_rel, name) => name === '.DS_Store' || name.endsWith('.d.mts') });
    await copyTree(staging, records, join(runnerDir, 'themes'), 'hosting/runner/themes',
      { skipped, skipFile: (_rel, name) => name === '.DS_Store' });
    await copyTree(staging, records, join(runnerDir, 'node_modules'), 'hosting/runner/node_modules', {
      skipped,
      skipDirs: new Set(['.bin', '.git']),
      skipFile: (_rel, name) => name === '.DS_Store' || name.endsWith('.map'),
    });

    const enginePrefix = 'hosting/runner/.engine';
    for (const name of ['package.json', 'quartz.config.default.yaml', 'LICENSE.txt']) {
      await copyFileInto(staging, records, join(engineDir, name), `${enginePrefix}/${name}`);
    }
    await copyFileInto(staging, records,
      join(engineDir, 'quartz', '.quartz-cache', 'transpiled-build.mjs'),
      `${enginePrefix}/quartz/.quartz-cache/transpiled-build.mjs`);
    await copyTree(staging, records, join(engineDir, 'public'), `${enginePrefix}/public`,
      { skipped, skipFile: (_rel, name) => name === '.DS_Store' });
    for (const name of ['package.json', 'LICENSE']) {
      await copyFileInto(staging, records, join(pluginDir, name),
        `${enginePrefix}/.quartz/plugins/langscape-quartz/${name}`);
    }
    await copyTree(staging, records, join(pluginDir, 'dist'),
      `${enginePrefix}/.quartz/plugins/langscape-quartz/dist`,
      { skipped, skipFile: (_rel, name) => name === '.DS_Store' });
    for (const top of closure.tops) {
      await copyTree(staging, records, join(engineDir, ...top.split('/')), `${enginePrefix}/${top}`, {
        skipped,
        skipDirs: new Set(['.bin', '.git']),
        skipFile: (_rel, name) => name === '.DS_Store' || name.endsWith('.map'),
      });
    }

    // Licenses and a machine-readable inventory of the bundled packages.
    await copyFileInto(staging, records, nodeLicense, 'licenses/Node.js-LICENSE');
    await copyFileInto(staging, records, join(repoRoot, 'LICENSE'), 'licenses/Langscape-LICENSE');
    const enginePackage = await readJson(join(engineDir, 'package.json'));
    const pluginPackage = await readJson(join(pluginDir, 'package.json'));
    const langscapePackage = await readJson(join(repoRoot, 'package.json'));
    const packages = await packageSummaries(staging);
    const licenseReadme = [
      'Bundled components',
      '==================',
      '',
      `- Node.js ${node.node} (see Node.js-LICENSE)`,
      `- Langscape ${langscapePackage.version ?? ''} (see Langscape-LICENSE)`,
      `- Quartz ${enginePackage.version ?? ''} (see hosting/runner/.engine/LICENSE.txt)`,
      `- Langscape for Quartz ${pluginPackage.version ?? ''} (see hosting/runner/.engine/.quartz/plugins/langscape-quartz/LICENSE)`,
      '- Interlinear gloss renderer adapted from obsidian-ling-gloss (see hosting/runner/gloss/LICENSE)',
      '- Other npm packages under hosting/runner/node_modules and hosting/runner/.engine/node_modules.',
      '  Their license files are kept inside each package directory; versions and SPDX',
      '  identifiers are listed in runtime-packages.json.',
      '',
      'Theme fonts and images are listed with their sources and licenses in',
      'hosting/runner/themes/SOURCES.md.',
      '',
    ].join('\n');
    await writeFile(destinationFor(staging, 'licenses/README.txt'), licenseReadme);
    records.set('licenses/README.txt', { size: Buffer.byteLength(licenseReadme), mode: 0o644 });
    const inventory = `${JSON.stringify(packages, null, 2)}\n`;
    await writeFile(destinationFor(staging, 'licenses/runtime-packages.json'), inventory);
    records.set('licenses/runtime-packages.json', { size: Buffer.byteLength(inventory), mode: 0o644 });

    // Verify that the prepared engine still looks complete after pruning.
    await assertEnginePrepared(join(staging, enginePrefix));

    const files = await collectStagingFiles(staging, records);
    const uncompressed = files.reduce((sum, file) => sum + file.size, 0);
    if (files.length > LIMITS.entries) {
      throw new Error(`Archive would contain ${files.length} entries (limit ${LIMITS.entries}).`);
    }
    if (uncompressed > LIMITS.uncompressed) {
      throw new Error(
        `Archive would extract to ${uncompressed} bytes (limit ${LIMITS.uncompressed}).`);
    }

    const zipEntries = {};
    for (const file of files) {
      const data = new Uint8Array(await readFile(file.absolute));
      if (data.byteLength !== file.size) throw new Error(`File changed while packaging: ${file.rel}`);
      zipEntries[file.rel] = [data, {
        level: 6,
        os: args.platform === 'win32' ? 0 : 3,
        attrs: args.platform === 'win32' ? 0 : ((0o100000 | file.mode) << 16),
      }];
    }
    const zip = zipSync(zipEntries, { level: 6 });
    if (zip.byteLength > LIMITS.compressed) {
      throw new Error(
        `Archive is ${zip.byteLength} bytes compressed (limit ${LIMITS.compressed}).`);
    }
    const nodeBytes = records.get(nodeName)?.size ?? 0;
    const stats = {
      asset,
      platform: args.platform,
      arch: args.arch,
      node: node.node,
      nodeBytes,
      files: files.length,
      compressedBytes: zip.byteLength,
      compressedMiB: Number((zip.byteLength / 1048576).toFixed(2)),
      uncompressedBytes: uncompressed,
      uncompressedMiB: Number((uncompressed / 1048576).toFixed(2)),
      sha256: createHash('sha256').update(zip).digest('hex'),
      enginePackages: closure.packageCount,
      licensePackages: packages.length,
      skippedSymlinks: skipped.symlinks,
      limits: LIMITS,
    };

    await mkdir(dirname(out), { recursive: true });
    const temporary = `${out}.tmp-${process.pid}`;
    await writeFile(temporary, zip);
    await rm(out, { force: true });
    await rename(temporary, out);
    if (args.stats) {
      await mkdir(dirname(args.stats), { recursive: true });
      await writeFile(args.stats, `${JSON.stringify(stats, null, 2)}\n`);
    }
    console.log(JSON.stringify({ ...stats, out }, null, 2));
  } finally {
    if (cleanupStaging) {
      await rm(staging, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    }
  }
}

main().catch(error => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
