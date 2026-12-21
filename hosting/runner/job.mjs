import { spawn } from 'node:child_process';
import { realpathSync } from 'node:fs';
import { copyFile, mkdir, mkdtemp, readdir, rm, stat, symlink } from 'node:fs/promises';
import { realpath } from 'node:fs/promises';
import { relative, sep, join } from 'node:path';
import { tmpdir } from 'node:os';

// Node's permission model checks real paths, not symlinked aliases. On macOS
// os.tmpdir() is usually /var/folders/... while the same directory resolves
// through /private/var/folders/..., and a runtime folder can itself be reached
// through a symlink. Resolve the runner directory once so the read allowlist
// matches what the build child actually opens.
export const runnerDir = (() => {
  try {
    return realpathSync(import.meta.dirname);
  } catch {
    return import.meta.dirname;
  }
})();
export const engineDir = join(runnerDir, '.engine');
export const projectWritable = ['content', 'langscape-fonts', 'public', '.quartz/plugins/@quartz-community'];

const engineDependencies = ['quartz', '.quartz/plugins/langscape-quartz', 'package.json', 'node_modules'];
const engineDirectories = ['quartz', 'node_modules', '.quartz/plugins/langscape-quartz', 'public'];
const engineFiles = [
  'quartz/.quartz-cache/transpiled-build.mjs',
  'quartz.config.default.yaml',
  'package.json',
  'node_modules/async-mutex/index.mjs',
  'node_modules/@quartz-community/utils/dist/path.js',
];

export class EngineNotPrepared extends Error {}

async function requireDirectory(path) {
  if (!(await stat(path)).isDirectory()) throw new Error('Expected a directory');
}

async function requireFile(path) {
  if (!(await stat(path)).isFile()) throw new Error('Expected a file');
}

// A ready engine has a precompiled renderer, the pinned plugin, its installed
// dependencies and the trusted client scripts emitted by `npm run setup`.
export async function assertEnginePrepared(dir = engineDir) {
  try {
    for (const name of engineDirectories) await requireDirectory(join(dir, name));
    for (const name of engineFiles) await requireFile(join(dir, name));
    const publicDir = join(dir, 'public');
    let postscript = false;
    let resourceAfter = false;
    for (const entry of await readdir(publicDir, { recursive: true, withFileTypes: true })) {
      if (!entry.isFile()) continue;
      const path = relative(publicDir, join(entry.parentPath, entry.name)).split(sep).join('/');
      if (/^postscript-[a-f0-9]+\.js$/.test(path)) postscript = true;
      if (/^static\/resource-after-[a-f0-9]+\.js$/.test(path)) resourceAfter = true;
    }
    if (!postscript || !resourceAfter) throw new Error('Missing precompiled engine scripts');
  } catch {
    throw new EngineNotPrepared('The pinned Quartz engine is missing or incomplete. Run npm run setup in hosting/runner.');
  }
}

async function linkEngineEntry(source, destination) {
  if (process.platform === 'win32') {
    if ((await stat(source)).isDirectory()) {
      // Directory junctions do not need Developer Mode or an elevated shell on Windows.
      await symlink(source, destination, 'junction');
      return;
    }
    try {
      await symlink(source, destination, 'file');
    } catch (error) {
      if (!['EPERM', 'EACCES', 'EINVAL'].includes(error?.code)) throw error;
      // File symlinks need extra privileges on Windows. package.json is tiny and read-only
      // to the child because it is not in the permission model's write allowlist.
      await copyFile(source, destination);
    }
    return;
  }
  await symlink(source, destination);
}

// A fresh temporary project with writable content/output directories. The
// shared engine pieces stay read-only through links (junctions on Windows).
export async function createBuildProject(dir = engineDir) {
  const job = await mkdtemp(join(tmpdir(), 'langscape-'));
  let cleaned = false;
  const cleanup = async () => {
    if (cleaned) return;
    await rm(job, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
    cleaned = true;
  };
  try {
    // Keep the returned paths canonical as well: the child's cwd and every
    // permission flag must name the same real directory Node checks.
    const realJob = await realpath(job);
    const cwd = join(realJob, 'project');
    await mkdir(cwd);
    for (const name of projectWritable) await mkdir(join(cwd, name), { recursive: true });
    for (const name of engineDependencies) await linkEngineEntry(join(dir, name), join(cwd, name));
    return { dir: realJob, cwd, cleanup };
  } catch (error) {
    await cleanup().catch(() => {});
    throw error;
  }
}

// Keep only the built ZIP while a preview is being served. Removing the source
// ZIP and extracted project limits how long private note text stays on disk.
export async function discardBuildInputs(project) {
  await rm(join(project.dir, 'source.zip'), { force: true, maxRetries: 5, retryDelay: 100 });
  await rm(project.cwd, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}

export function buildDeadlineForPlan(plan = 'free') {
  return plan === 'paid' ? 180_000 : 30_000;
}

function buildEnvironment(project) {
  const env = { CI: 'true', HOME: project.dir, TMPDIR: project.dir, TZ: 'UTC' };
  if (process.platform === 'win32') {
    // Windows needs its system variables and uses TEMP/TMP for temporary files.
    env.TEMP = project.dir;
    env.TMP = project.dir;
    env.USERPROFILE = project.dir;
    for (const name of ['SystemRoot', 'SystemDrive', 'windir', 'ComSpec', 'PATHEXT']) {
      if (process.env[name]) env[name] = process.env[name];
    }
  }
  return env;
}

export function buildArguments(project, baseUrl, pageTitle, plan) {
  const maxOldSpace = plan === 'paid' ? 1024 : 256;
  return [
    `--max-old-space-size=${maxOldSpace}`, '--permission', '--allow-addons', // Quartz uses native lightningcss.
    `--allow-fs-read=${runnerDir}`, `--allow-fs-read=${project.dir}`,
    ...[...projectWritable, 'langscape.json', 'quartz.config.yaml'].map(name =>
      `--allow-fs-write=${join(project.cwd, name)}`),
    `--allow-fs-write=${join(project.dir, 'result.zip')}`, join(runnerDir, 'build.mjs'), baseUrl,
    pageTitle, plan,
  ];
}

// Same pinned renderer, options, limits, heap cap and timeout as hosted builds.
// No inherited credentials, shell, child process or worker permission.
export function runBuildChild({ project, baseUrl, pageTitle, plan, signal, deadlineMs }) {
  const child = spawn(process.execPath, buildArguments(project, baseUrl, pageTitle, plan), {
    cwd: project.cwd,
    stdio: 'ignore',
    env: buildEnvironment(project),
    windowsHide: true,
  });
  const abort = () => child.kill('SIGKILL');
  if (signal) {
    if (signal.aborted) abort();
    else signal.addEventListener('abort', abort, { once: true });
  }
  const timer = setTimeout(abort, deadlineMs ?? buildDeadlineForPlan(plan));
  return new Promise((resolve, reject) => {
    let settled = false;
    const finish = (fn, value) => {
      if (settled) return;
      settled = true;
      clearTimeout(timer);
      signal?.removeEventListener('abort', abort);
      fn(value);
    };
    child.once('error', error => finish(reject, error));
    child.once('exit', code => finish(resolve, code));
  });
}
