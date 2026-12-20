import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { access, mkdir, mkdtemp, open, rm, stat, symlink } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { limitsForPlan, validBaseUrl, validPlan, validTitle } from './input.mjs';

const root = import.meta.dirname;
const engine = join(root, '.engine');

function fail(res, status, error) {
  if (res.headersSent || res.destroyed) return;
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Connection: 'close' });
  res.end(JSON.stringify({ error }));
}

async function streamRequestToFile(req, destPath, maxBytes) {
  const ws = createWriteStream(destPath, { flags: 'wx' });
  let streamError = null;
  ws.on('error', err => { streamError = err; });
  let length = 0;
  try {
    for await (const chunk of req.iterator({ destroyOnReturn: false })) {
      if (streamError) throw streamError;
      length += chunk.length;
      if (length > maxBytes) {
        ws.destroy();
        return false;
      }
      if (!ws.write(chunk)) {
        await once(ws, 'drain');
      }
    }
    if (streamError) throw streamError;
    await new Promise((resolve, reject) => {
      ws.once('error', reject);
      ws.end(resolve);
    });
    return true;
  } catch (err) {
    ws.destroy();
    throw err;
  }
}

async function streamFileToResponse(filePath, fileSize, res, onSent) {
  const fh = await open(filePath, 'r');
  try {
    const buf = Buffer.allocUnsafe(Math.min(Math.max(fileSize, 1), 256 * 1024));
    let offset = 0;
    while (offset < fileSize) {
      const { bytesRead } = await fh.read(buf, 0, Math.min(buf.length, fileSize - offset), offset);
      if (!bytesRead) break;
      offset += bytesRead;
      const chunk = offset === fileSize ? buf.subarray(0, bytesRead) : Buffer.from(buf.subarray(0, bytesRead));
      const canContinue = res.write(chunk);
      if (offset < fileSize && !canContinue) {
        await once(res, 'drain');
      }
    }
    // Release the build slot synchronously with res.end() before async fd/dir cleanup
    // so sequential keep-alive requests cannot race with post-response cleanup.
    onSent();
    res.end();
  } finally {
    await fh.close().catch(() => {});
  }
}

async function runBuild(req, res, baseUrl, pageTitle, plan, releaseBusy) {
  const limits = limitsForPlan(plan);
  const job = await mkdtemp(join(tmpdir(), 'langscape-'));
  const cwd = join(job, 'project');
  let cleaned = false;
  const cleanup = async () => {
    if (cleaned) return;
    cleaned = true;
    await rm(job, { recursive: true, force: true });
  };
  try {
    const ok = await streamRequestToFile(req, join(job, 'source.zip'), limits.inputLimit);
    if (!ok) {
      await cleanup();
      releaseBusy();
      return fail(res, 413, plan === 'paid' ? 'Export exceeds 1 GiB.' : 'Export exceeds 10 MB.');
    }
    if (res.destroyed) return;

    await mkdir(cwd);
    // Quartz clears shadowed npm packages in this scratch namespace on load.
    const writable = ['content', 'langscape-fonts', 'public', '.quartz/plugins/@quartz-community'];
    for (const name of writable) await mkdir(join(cwd, name), { recursive: true });
    // Read-only dependencies, never linked from inside content or public.
    for (const name of ['quartz', '.quartz/plugins/langscape-quartz', 'package.json', 'node_modules']) {
      await symlink(join(engine, name), join(cwd, name));
    }
    if (res.destroyed) return;

    const maxOldSpace = plan === 'paid' ? 1024 : 256;
    const deadline = plan === 'paid' ? 180_000 : 30_000;
    const child = spawn(process.execPath, [
      `--max-old-space-size=${maxOldSpace}`, '--permission', '--allow-addons', // Quartz uses native lightningcss.
      `--allow-fs-read=${root}`, `--allow-fs-read=${job}`,
      ...[...writable, 'langscape.json', 'quartz.config.yaml'].map(name =>
        `--allow-fs-write=${join(cwd, name)}`),
      `--allow-fs-write=${join(job, 'result.zip')}`, join(root, 'build.mjs'), baseUrl,
      pageTitle, plan,
    ], { cwd, stdio: 'ignore', env: { CI: 'true', HOME: job, TMPDIR: job, TZ: 'UTC' } });
    // No inherited credentials, shell, child process or worker permission.
    const abort = () => child.kill('SIGKILL');
    res.on('close', abort);
    const timer = setTimeout(abort, deadline);
    let code;
    try {
      code = await new Promise((resolve, reject) => {
        child.once('error', reject);
        child.once('exit', resolve);
      });
    } finally {
      clearTimeout(timer);
      res.off('close', abort);
    }
    if (res.destroyed) return;

    if (code === 2) {
      await cleanup();
      releaseBusy();
      return fail(res, 400, 'Invalid Langscape export. Check published notes, fonts and file paths.');
    }
    if (code === 3) {
      await cleanup();
      releaseBusy();
      return fail(res, 413, plan === 'paid'
        ? 'Built site exceeds 1 GiB or 10,000 files.'
        : 'Built site exceeds 20 MiB or 750 files.');
    }
    if (code !== 0) {
      await cleanup();
      releaseBusy();
      return fail(res, 422, 'Quartz could not build this site within the allowed resources.');
    }

    const resultPath = join(job, 'result.zip');
    const { size: resultSize } = await stat(resultPath);
    if (resultSize > limits.outputLimit) {
      await cleanup();
      releaseBusy();
      return fail(res, 413, plan === 'paid'
        ? 'Built site exceeds 1 GiB or 10,000 files.'
        : 'Built site exceeds 20 MiB or 750 files.');
    }

    res.writeHead(200, {
      'Content-Type': 'application/zip',
      'Content-Length': String(resultSize),
      'Cache-Control': 'no-store',
    });
    await streamFileToResponse(resultPath, resultSize, res, releaseBusy);
  } finally {
    await cleanup();
  }
}

export function createRunner() {
  let busy = false;
  const server = createServer({ requestTimeout: 300_000, headersTimeout: 15_000 }, async (req, res) => {
    if (req.method === 'GET' && req.url === '/health') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      return res.end('{"ok":true}');
    }
    if (req.method !== 'POST' || !req.url.startsWith('/build?')) return fail(res, 404, 'Not found.');
    const params = new URLSearchParams(req.url.slice(7));
    const allowedKeys = new Set(['baseUrl', 'title', 'plan']);
    for (const key of params.keys()) {
      if (!allowedKeys.has(key)) return fail(res, 400, 'Invalid query parameter.');
    }
    if (params.getAll('baseUrl').length !== 1 || params.getAll('title').length > 1 || params.getAll('plan').length > 1) {
      return fail(res, 400, 'Invalid query parameter.');
    }
    const baseUrl = params.get('baseUrl');
    const rawTitle = params.get('title');
    const rawPlan = params.get('plan');
    if (!validBaseUrl(baseUrl)) return fail(res, 400, 'Invalid baseUrl.');
    if (rawTitle !== null && !validTitle(rawTitle)) return fail(res, 400, 'Invalid title.');
    if (rawPlan !== null && !validPlan(rawPlan)) return fail(res, 400, 'Invalid plan.');
    const pageTitle = rawTitle ? rawTitle.trim() : 'Langscape';
    const plan = rawPlan ?? 'free';
    const limits = limitsForPlan(plan);
    if (req.headers['content-type'] !== 'application/zip' || req.headers['content-encoding']) {
      return fail(res, 415, 'Expected an application/zip export.');
    }
    if (busy) return fail(res, 503, 'A build is already in progress. Retry shortly.');
    if (Number(req.headers['content-length']) > limits.inputLimit) {
      return fail(res, 413, plan === 'paid' ? 'Export exceeds 1 GiB.' : 'Export exceeds 10 MB.');
    }
    busy = true;
    const releaseBusy = () => { busy = false; };
    try {
      await runBuild(req, res, baseUrl, pageTitle, plan, releaseBusy);
    } catch {
      releaseBusy();
      fail(res, 500, 'Site build unavailable.');
    } finally {
      releaseBusy();
    }
  });
  server.setTimeout(300_000, socket => socket.destroy());
  return server;
}

if (import.meta.main) {
  await access(join(engine, 'quartz/.quartz-cache/transpiled-build.mjs'));
  const port = Number(process.env.PORT ?? 8080);
  createRunner().listen(port, process.env.HOST ?? '127.0.0.1', () => console.log(`Quartz runner listening on port ${port}`));
}
