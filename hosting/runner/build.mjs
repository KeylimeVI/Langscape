import { readFile, writeFile } from 'node:fs/promises';
import { Socket } from 'node:net';
import { registerHooks } from 'node:module';
import { fileURLToPath } from 'node:url';
import { configuration } from './configuration.mjs';
import { extractExportFromFile, InvalidExport } from './input.mjs';
import { SiteTooLarge, writeSiteZipToFile } from './output.mjs';
import { normalizeContentSyntaxTrees } from './syntax-trees.mjs';

// Defense in depth for accidental dependency changes. The deployment must also
// deny container egress; Node 24's permission model doesn't restrict networking.
const offline = () => { throw new Error('Network disabled during publishing'); };
globalThis.fetch = offline;
Socket.prototype.connect = offline;

// The precompiled Quartz emitter still uses esbuild to minify its client
// scripts. We discard those scripts, so omit that step rather than granting
// the renderer permission to spawn arbitrary processes.
const renderer = new URL('./.engine/quartz/.quartz-cache/transpiled-build.mjs', import.meta.url);
const rendererPath = fileURLToPath(renderer);
const isRendererModule = (parentURL) => {
  if (!parentURL) return false;
  if (parentURL === renderer.href) return true;
  try {
    const parentPath = fileURLToPath(parentURL);
    return process.platform === 'win32'
      ? parentPath.toLowerCase() === rendererPath.toLowerCase()
      : parentPath === rendererPath;
  } catch {
    return false;
  }
};
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'esbuild' && isRendererModule(context.parentURL)) {
      return { shortCircuit: true, url: 'data:text/javascript,export const transform=()=>({code:""});export default {stop(){}}' };
    }
    return next(specifier, context);
  },
});

try {
  const baseUrl = process.argv[2];
  const pageTitle = process.argv[3] || 'Langscape';
  const plan = process.argv[4] === 'paid' ? 'paid' : 'free';
  const overrideJson = await readFile('../override.json', 'utf8').catch(error => {
    if (error.code !== 'ENOENT') throw error;
    return null;
  });
  const override = overrideJson === null ? null : JSON.parse(overrideJson);
  const { config, theme, bgFile } = await extractExportFromFile('../source.zip', '.', plan, override);
  await normalizeContentSyntaxTrees('content');
  await writeFile('quartz.config.yaml', configuration(baseUrl, config.treeAlignment, pageTitle, {
    showProperties: config.showProperties !== false,
  }), { flag: 'wx' });
  const { default: build } = await import(renderer);
  const { Mutex } = await import('./.engine/node_modules/async-mutex/index.mjs');
  await build({ directory: 'content', output: 'public', concurrency: 1, baseDir: '' }, new Mutex(), () => {});
  await writeSiteZipToFile('../result.zip', baseUrl, { plan, theme, bgFile, homepage: config.homepage });
} catch (error) {
  // Only numeric classifications cross the process boundary. The server always
  // discards stdout and stderr, which may include private note text or paths.
  console.error(error);
  process.exitCode = error instanceof InvalidExport ? 2 : error instanceof SiteTooLarge ? 3 : 1;
}
