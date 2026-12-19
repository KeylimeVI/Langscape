import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import { Socket } from 'node:net';
import { registerHooks } from 'node:module';
import { configuration } from './configuration.mjs';
import { parseExport, InvalidExport } from './input.mjs';
import { siteZip, SiteTooLarge } from './output.mjs';

// Defense in depth for accidental dependency changes. The deployment must also
// deny container egress; Node 24's permission model doesn't restrict networking.
const offline = () => { throw new Error('Network disabled during publishing'); };
globalThis.fetch = offline;
Socket.prototype.connect = offline;

// The precompiled Quartz emitter still uses esbuild to minify its client
// scripts. We discard those scripts, so omit that step rather than granting
// the renderer permission to spawn arbitrary processes.
const renderer = new URL('./.engine/quartz/.quartz-cache/transpiled-build.mjs', import.meta.url);
registerHooks({
  resolve(specifier, context, next) {
    if (specifier === 'esbuild' && context.parentURL === renderer.href) {
      return { shortCircuit: true, url: 'data:text/javascript,export const transform=()=>({code:""});export default {stop(){}}' };
    }
    return next(specifier, context);
  },
});

try {
  const { files, config, theme, bgFile } = parseExport(await readFile('../source.zip'));
  const baseUrl = process.argv[2];
  const pageTitle = process.argv[3] || 'Langscape';
  const plan = process.argv[4] === 'paid' ? 'paid' : 'free';
  for (const [path, data] of files) {
    if (path !== 'langscape.json') await mkdir(dirname(path), { recursive: true });
    await writeFile(path, data, { flag: 'wx' });
  }
  await writeFile('quartz.config.yaml', configuration(baseUrl, config.treeAlignment, pageTitle), { flag: 'wx' });
  const { default: build } = await import(renderer);
  const { Mutex } = await import('./.engine/node_modules/async-mutex/index.mjs');
  await build({ directory: 'content', output: 'public', concurrency: 1, baseDir: '' }, new Mutex(), () => {});
  await writeFile('../result.zip', await siteZip(baseUrl, { plan, theme, bgFile }), { flag: 'wx' });
} catch (error) {
  // Only numeric classifications cross the process boundary. The server always
  // discards stdout and stderr, which may include private note text or paths.
  console.error(error);
  process.exitCode = error instanceof InvalidExport ? 2 : error instanceof SiteTooLarge ? 3 : 1;
}
