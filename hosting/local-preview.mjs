#!/usr/bin/env node
// Standalone local preview companion. The Obsidian plugin starts this with a
// system Node 24 executable and pipes one stored export ZIP on stdin. It never
// reads the vault: the ZIP is the entire input. stdin stays open for the
// lifetime of the preview; closing it cancels the build or stops the server.
import { randomUUID } from 'node:crypto';
import { createReadStream } from 'node:fs';
import { open, stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { join } from 'node:path';
import { indexZipFromR2 } from './archive.mjs';
import { prepareSiteFileHeaders, selectSiteEntry } from './reader.mjs';
import { limitsForPlan, validPlan, validTitle } from './runner/options.mjs';
import {
  assertEnginePrepared, createBuildProject, discardBuildInputs, EngineNotPrepared, runBuildChild,
} from './runner/job.mjs';

const HOST = '127.0.0.1';
const MAX_LIFETIME_MS = 30 * 60 * 1000;

class InvalidArguments extends Error {}

function parseArguments(argv) {
  const [rawTitle, plan, rawLength] = argv;
  if (!validTitle(rawTitle) || !validPlan(plan) || !/^[0-9]+$/.test(rawLength ?? '')) {
    throw new InvalidArguments();
  }
  const length = Number(rawLength);
  if (!Number.isSafeInteger(length) || length <= 0) throw new InvalidArguments();
  return { title: rawTitle.trim(), plan, length };
}

function previewTtlMs() {
  const override = Number(process.env.LANGSCAPE_PREVIEW_TTL_MS);
  if (Number.isFinite(override) && override > 0) {
    return Math.min(MAX_LIFETIME_MS, Math.max(100, Math.floor(override)));
  }
  return MAX_LIFETIME_MS;
}

async function writeAll(handle, buffer, position) {
  let written = 0;
  while (written < buffer.length) {
    const { bytesWritten } = await handle.write(buffer, written, buffer.length - written, position + written);
    if (!bytesWritten) throw new Error('Could not store the export.');
    written += bytesWritten;
  }
}

async function readZipFromStdin(length, destination) {
  const handle = await open(destination, 'wx');
  let received = 0;
  try {
    for await (const chunk of process.stdin.iterator({ destroyOnReturn: false })) {
      const take = chunk.length > length - received ? chunk.subarray(0, length - received) : chunk;
      if (take.length) {
        await writeAll(handle, take, received);
        received += take.length;
      }
      if (received === length) break;
    }
  } finally {
    await handle.close();
  }
  return received;
}

// Adapt a FileHandle to the range-read interface indexZipFromR2 already uses for R2.
function fileRangeBucket(handle, totalSize) {
  return {
    async get(_key, options = {}) {
      const range = options.range ?? { offset: 0, length: totalSize };
      const offset = range.offset ?? 0;
      const length = range.length ?? totalSize;
      if (!Number.isSafeInteger(offset) || !Number.isSafeInteger(length) ||
          offset < 0 || length < 0 || offset + length > totalSize) return null;
      const buffer = Buffer.allocUnsafe(length);
      let read = 0;
      while (read < length) {
        const result = await handle.read(buffer, read, length - read, offset + read);
        if (!result.bytesRead) return null;
        read += result.bytesRead;
      }
      return { arrayBuffer: async () => buffer.buffer.slice(buffer.byteOffset, buffer.byteOffset + buffer.byteLength) };
    },
  };
}

function notFound(req, res) {
  res.writeHead(404, {
    'Content-Type': 'text/plain; charset=utf-8',
    'Cache-Control': 'no-store',
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
  });
  res.end(req.method === 'HEAD' ? undefined : 'Not found');
}

function handleRequest(req, res, state) {
  if (!state.ready) return notFound(req, res);
  const host = String(req.headers.host ?? '').toLowerCase();
  if (host !== state.host) return notFound(req, res);
  if (req.method !== 'GET' && req.method !== 'HEAD') return notFound(req, res);
  let url;
  try {
    url = new URL(req.url, `http://${state.host}`);
  } catch {
    return notFound(req, res);
  }
  if (url.host.toLowerCase() !== state.host) return notFound(req, res);
  if (url.pathname === state.mount.slice(0, -1)) {
    res.writeHead(308, {
      Location: state.mount,
      'Cache-Control': 'no-store',
      'Referrer-Policy': 'no-referrer',
    });
    res.end();
    return;
  }
  if (!url.pathname.startsWith(state.mount)) return notFound(req, res);
  let path;
  try {
    path = decodeURIComponent(url.pathname.slice(state.mount.length));
  } catch {
    return notFound(req, res);
  }
  if (/\\|[\0-\x1f]/.test(path) || path.split('/').some(part => part === '.' || part === '..')) {
    return notFound(req, res);
  }
  const entry = selectSiteEntry(state.files, path);
  if (!entry) return notFound(req, res);
  const range = req.headers.range;
  const rangeHeader = Array.isArray(range) ? range.join(', ') : range ?? null;
  const { headers, status, start, end, length } = prepareSiteFileHeaders(entry.file, {
    preview: true, size: entry.size, rangeHeader,
  });
  res.writeHead(status, Object.fromEntries(headers));
  if (req.method === 'HEAD' || status === 416 || !length) return res.end();
  const stream = createReadStream(state.resultPath, {
    start: entry.offset + start,
    end: entry.offset + end,
  });
  const stop = () => stream.destroy();
  res.once('close', stop);
  res.once('error', stop);
  stream.once('error', () => res.destroy());
  stream.pipe(res);
}

function createPreviewServer(state) {
  return createServer((req, res) => {
    try {
      handleRequest(req, res, state);
    } catch {
      if (!res.headersSent) notFound(req, res);
      else res.destroy();
    }
  });
}

function listen(server) {
  return new Promise((resolve, reject) => {
    const onError = error => {
      server.off('error', onError);
      reject(error);
    };
    server.once('error', onError);
    server.listen(0, HOST, () => {
      server.off('error', onError);
      resolve();
    });
  });
}

async function main() {
  let args;
  try {
    args = parseArguments(process.argv.slice(2));
  } catch (error) {
    return error instanceof InvalidArguments ? 2 : 1;
  }
  const limits = limitsForPlan(args.plan);
  if (args.length > limits.inputLimit) return 3;
  try {
    await assertEnginePrepared();
  } catch (error) {
    return error instanceof EngineNotPrepared ? 4 : 1;
  }

  let project;
  let server;
  let expiryTimer;
  let stopRequested = null;
  let resolveStop;
  const stopPromise = new Promise(resolve => { resolveStop = resolve; });
  const controller = new AbortController();
  const requestStop = (code, reason) => {
    if (stopRequested) return;
    stopRequested = { code, reason };
    controller.abort();
    resolveStop();
  };
  const onStdoutFailure = () => requestStop(1, 'stdout');
  process.stdout.on('error', onStdoutFailure);
  process.stdout.on('close', onStdoutFailure);
  let exitCode = 1;

  try {
    project = await createBuildProject();
    const secret = randomUUID().toLowerCase();
    const state = {
      ready: false, host: '', mount: `/preview/${secret}/`, files: null, resultPath: null,
    };
    server = createPreviewServer(state);
    await listen(server);
    server.on('error', () => requestStop(1, 'server'));
    const port = server.address().port;
    state.host = `${HOST}:${port}`;
    const baseUrl = `${state.host}/preview/${secret}`;

    const received = await readZipFromStdin(args.length, join(project.dir, 'source.zip'));
    if (received < args.length) return (exitCode = 0);

    // Keep the stream flowing (discarding any unexpected bytes) so a parent
    // that closes stdin is observed during the build and while serving.
    process.stdin.once('end', () => requestStop(0, 'stdin'));
    process.stdin.once('close', () => requestStop(0, 'stdin'));
    process.stdin.once('error', () => requestStop(0, 'stdin'));
    process.stdin.resume();
    if (process.stdin.readableEnded) requestStop(0, 'stdin');
    if (stopRequested) return (exitCode = stopRequested.code);

    const childCode = await runBuildChild({
      project, baseUrl, pageTitle: args.title, plan: args.plan, signal: controller.signal,
    });
    if (stopRequested) return (exitCode = stopRequested.code);
    if (childCode === 2) return (exitCode = 2);
    if (childCode === 3) return (exitCode = 3);
    if (childCode !== 0) return (exitCode = 1);

    const resultPath = join(project.dir, 'result.zip');
    const resultSize = (await stat(resultPath)).size;
    if (resultSize > limits.outputLimit) return (exitCode = 3);
    const handle = await open(resultPath, 'r');
    let files;
    try {
      files = await indexZipFromR2(fileRangeBucket(handle, resultSize), 'site', resultSize, limits.fileLimit);
    } finally {
      await handle.close();
    }
    if (!Object.hasOwn(files, 'index.html')) return (exitCode = 1);
    if (stopRequested) return (exitCode = stopRequested.code);

    await discardBuildInputs(project).catch(() => {});
    state.files = files;
    state.resultPath = resultPath;
    state.ready = true;

    const writeReady = new Promise((resolve, reject) => {
      process.stdout.write(`http://${baseUrl}/\n`, error => error ? reject(error) : resolve());
    });
    await Promise.race([writeReady.catch(() => requestStop(1, 'stdout')), stopPromise]);
    if (stopRequested) return (exitCode = stopRequested.code);

    expiryTimer = setTimeout(() => requestStop(0, 'expired'), previewTtlMs());
    await stopPromise;
    return (exitCode = stopRequested.code);
  } catch {
    return exitCode;
  } finally {
    if (expiryTimer) clearTimeout(expiryTimer);
    process.stdout.off('error', onStdoutFailure);
    process.stdout.off('close', onStdoutFailure);
    if (server) {
      if (server.listening) server.close();
      server.closeAllConnections?.();
    }
    if (project) await project.cleanup().catch(() => {});
  }
}

const code = await main().catch(() => 1);
process.exit(code);
