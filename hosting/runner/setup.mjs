// Only the trusted image/setup step uses Git, npm or the Quartz CLI. A publish
// runs the resulting precompiled module, not a package manager or compiler.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { configuration } from './configuration.mjs';

const engine = join(import.meta.dirname, '.engine');
const plugin = join(engine, '.quartz/plugins/langscape-quartz');

function checkout(dir, repo, revision) {
  const git = (...args) => execFileSync('git', args, { cwd: dir, encoding: 'utf8' }).trim();
  if (!existsSync(join(dir, '.git'))) {
    mkdirSync(dir, { recursive: true });
    git('init', '--quiet');
    git('fetch', '--quiet', '--depth=1', `https://github.com/${repo}.git`, revision);
    git('checkout', '--quiet', '--detach', 'FETCH_HEAD');
  }
  if (git('rev-parse', 'HEAD') !== revision || git('status', '--porcelain', '--untracked-files=no')) {
    throw new Error(`Expected a clean checkout of ${repo} at ${revision}. Use a fresh .engine folder.`);
  }
}

checkout(engine, 'jackyzha0/quartz', 'ec55051880c91264d6fa1627448aee2d827b83e8'); // v5.5.0
checkout(plugin, 'KeylimeVI/langscape-quartz', 'ee731664e86e73a3bf125c244c2f5da19fa8f61c');
const run = (command, ...args) => execFileSync(command, args, { cwd: engine, stdio: 'inherit' });
run('npm', 'ci', '--no-fund', '--no-audit');
writeFileSync(join(engine, 'quartz.config.yaml'), configuration('example.invalid', 'left'));
// Separate fixture directory keeps the checkout clean even on repeat setup.
mkdirSync(join(engine, 'fixture'), { recursive: true });
writeFileSync(join(engine, 'fixture/index.md'), '---\npublish: true\n---\n{tree: S(NP, VP)}');
run(process.execPath, 'quartz/bootstrap-cli.mjs', 'build', '-d', 'fixture', '-c', '1');
