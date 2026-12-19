import { spawn } from 'node:child_process';
import { access, mkdir, mkdtemp, readFile, rm, symlink, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INPUT_LIMIT, OUTPUT_LIMIT, validBaseUrl, validPlan, validTitle } from './input.mjs';

const root = import.meta.dirname;
const engine = join(root, '.engine');
const DEADLINE = 30_000;

function fail(res, status, error) {
  res.writeHead(status, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store', Connection: 'close' });
  res.end(JSON.stringify({ error }));
}

async function build(buf, baseUrl, pageTitle, plan, res) {
  const job = await mkdtemp(join(tmpdir(), 'langscape-'));
  const cwd = join(job, 'project');
  try {
    await mkdir(cwd);
    // Quartz clears shadowed npm packages in this scratch namespace on load.
    const writable = ['content', 'langscape-fonts', 'public', '.quartz/plugins/@quartz-community'];
    for (const name of writable) await mkdir(join(cwd, name), { recursive: true });
    await writeFile(join(job, 'source.zip'), buf);
    // Read-only dependencies, never linked from inside content or public.
    for (const name of ['quartz', '.quartz/plugins/langscape-quartz', 'package.json', 'node_modules']) {
      await symlink(join(engine, name), join(cwd, name));
    }
    if (res.destroyed) return;
    const child = spawn(process.execPath, [
      '--max-old-space-size=256', '--permission', '--allow-addons', // Quartz uses native lightningcss.
      `--allow-fs-read=${root}`, `--allow-fs-read=${job}`,
      ...[...writable, 'langscape.json', 'quartz.config.yaml'].map(name =>
        `--allow-fs-write=${join(cwd, name)}`),
      `--allow-fs-write=${join(job, 'result.zip')}`, join(root, 'build.mjs'), baseUrl,
      pageTitle, plan,
    ], { cwd, stdio: 'ignore', env: { CI: 'true', HOME: job, TMPDIR: job, TZ: 'UTC' } });
    // No inherited credentials, shell, child process or worker permission.
    const abort = () => child.kill('SIGKILL');
    res.on('close', abort);
    const timer = setTimeout(abort, DEADLINE);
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
    return { code, zip: code === 0 ? await readFile(join(job, 'result.zip')) : undefined };
  } finally {
    await rm(job, { recursive: true, force: true });
  }
}

export function createRunner() {
  let busy = false;
  const server = createServer({ requestTimeout: 30_000, headersTimeout: 10_000 }, async (req, res) => {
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
    if (req.headers['content-type'] !== 'application/zip' || req.headers['content-encoding']) {
      return fail(res, 415, 'Expected an application/zip export.');
    }
    if (busy) return fail(res, 503, 'A build is already in progress. Retry shortly.');
    if (Number(req.headers['content-length']) > INPUT_LIMIT) return fail(res, 413, 'Export exceeds 10 MB.');
    busy = true;
    try {
      let length = 0;
      const chunks = [];
      for await (const chunk of req.iterator({ destroyOnReturn: false })) {
        length += chunk.length;
        if (length > INPUT_LIMIT) return fail(res, 413, 'Export exceeds 10 MB.');
        chunks.push(chunk);
      }
      const result = await build(Buffer.concat(chunks), baseUrl, pageTitle, plan, res);
      if (!result || res.destroyed) return;
      const { code, zip } = result;
      if (code === 2) return fail(res, 400, 'Invalid Langscape export. Check published notes, fonts and file paths.');
      if (code === 3 || zip?.length > OUTPUT_LIMIT) return fail(res, 413, 'Built site exceeds 20 MiB or 750 files.');
      if (code !== 0) return fail(res, 422, 'Quartz could not build this site within the allowed resources.');
      res.writeHead(200, { 'Content-Type': 'application/zip', 'Content-Length': zip.length, 'Cache-Control': 'no-store' });
      res.end(zip);
    } catch {
      if (!res.headersSent) fail(res, 500, 'Site build unavailable.');
    } finally {
      busy = false;
    }
  });
  server.setTimeout(45_000, socket => socket.destroy());
  return server;
}

if (import.meta.main) {
  await access(join(engine, 'quartz/.quartz-cache/transpiled-build.mjs'));
  const port = Number(process.env.PORT ?? 8080);
  createRunner().listen(port, process.env.HOST ?? '127.0.0.1', () => console.log(`Quartz runner listening on port ${port}`));
}
