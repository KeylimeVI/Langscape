import { once } from 'node:events';
import { createWriteStream } from 'node:fs';
import { open, stat, writeFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { limitsForPlan, validBaseUrl, validPlan, validTitle } from './options.mjs';
import { assertEnginePrepared, createBuildProject, runBuildChild } from './job.mjs';
import { validateBuildOverride } from './input.mjs';

const OVERRIDE_LIMIT = 65_536;
const OVERRIDE_HEADER_LIMIT = Math.ceil(OVERRIDE_LIMIT / 3) * 4;
const utf8 = new TextDecoder('utf-8', { fatal: true, ignoreBOM: true });

function decodeBuildOverride(header) {
  // Buffer's base64url decoder also accepts non-URL-safe characters and bad
  // padding. Permit only canonical base64url, with or without its padding.
  if (typeof header !== 'string' || !header.length || header.length > OVERRIDE_HEADER_LIMIT ||
      !/^[A-Za-z0-9_-]+={0,2}$/.test(header)) throw new Error('Invalid override header');
  const unpadded = header.replace(/=+$/, '');
  const bytes = Buffer.from(header, 'base64url');
  if (bytes.length > OVERRIDE_LIMIT || bytes.toString('base64url') !== unpadded ||
      (unpadded !== header && header.length % 4 !== 0)) throw new Error('Invalid override header');
  return validateBuildOverride(JSON.parse(utf8.decode(bytes)));
}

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

async function runBuild(req, res, baseUrl, pageTitle, plan, override, releaseBusy) {
  const limits = limitsForPlan(plan);
  const project = await createBuildProject();
  try {
    const ok = await streamRequestToFile(req, join(project.dir, 'source.zip'), limits.inputLimit);
    if (!ok) {
      await project.cleanup();
      releaseBusy();
      return fail(res, 413, plan === 'paid' ? 'Export exceeds 1 GiB.' : 'Export exceeds 10 MB.');
    }
    if (res.destroyed) return;
    if (override !== null) {
      await writeFile(join(project.dir, 'override.json'), JSON.stringify(override), { flag: 'wx' });
    }

    const controller = new AbortController();
    const abort = () => controller.abort();
    if (res.destroyed) controller.abort();
    else res.on('close', abort);
    let code;
    try {
      code = await runBuildChild({ project, baseUrl, pageTitle, plan, signal: controller.signal });
    } finally {
      res.off('close', abort);
    }
    if (res.destroyed) return;

    if (code === 2) {
      await project.cleanup();
      releaseBusy();
      return fail(res, 400, 'Invalid Langscape export. Check published notes, fonts and file paths.');
    }
    if (code === 3) {
      await project.cleanup();
      releaseBusy();
      return fail(res, 413, plan === 'paid'
        ? 'Built site exceeds 1 GiB or 10,000 files.'
        : 'Built site exceeds 20 MiB or 750 files.');
    }
    if (code !== 0) {
      await project.cleanup();
      releaseBusy();
      return fail(res, 422, 'Quartz could not build this site within the allowed resources.');
    }

    const resultPath = join(project.dir, 'result.zip');
    const { size: resultSize } = await stat(resultPath);
    if (resultSize > limits.outputLimit) {
      await project.cleanup();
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
    await project.cleanup();
  }
}

export function createRunner() {
  let busy = false;
  // Leave room for the encoded override plus the ordinary request headers.
  const server = createServer({ requestTimeout: 300_000, headersTimeout: 15_000,
    maxHeaderSize: OVERRIDE_HEADER_LIMIT + 16 * 1024 }, async (req, res) => {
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
    let override = null;
    if (req.headers['x-langscape-override'] !== undefined) {
      try {
        override = decodeBuildOverride(req.headers['x-langscape-override']);
      } catch {
        return fail(res, 400, 'Invalid build override.');
      }
    }
    busy = true;
    const releaseBusy = () => { busy = false; };
    try {
      await runBuild(req, res, baseUrl, pageTitle, plan, override, releaseBusy);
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
  await assertEnginePrepared();
  const port = Number(process.env.PORT ?? 8080);
  createRunner().listen(port, process.env.HOST ?? '127.0.0.1', () => console.log(`Quartz runner listening on port ${port}`));
}
