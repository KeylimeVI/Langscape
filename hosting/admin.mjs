import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const args = process.argv.slice(2);
const command = args[0];
const slug = args[1];
const commands = {
  suspend: 'suspended=1, live=NULL, preview=NULL, listed=0',
  restore: 'suspended=0',
  delist: 'delisted=1, listed=0',
  relist: 'delisted=0',
};
let planTier;
let target;
let extra;
if (command === 'plan') {
  planTier = args[2];
  target = args[3];
  extra = args.slice(4);
} else {
  target = args[2];
  extra = args.slice(3);
}
const validPlanArg = command !== 'plan' || ['free', 'paid'].includes(planTier);
if (!['plan',...Object.keys(commands)].includes(command) ||
    !/^[a-z][a-z0-9-]{1,30}[a-z0-9]$/.test(slug ?? '') ||
    /^(p-|www$|api$|admin$|catalogue$|preview$|sites$|mail$|assets$|static$)/.test(slug) ||
    !validPlanArg ||
    !['--local', '--remote'].includes(target) || extra.length) {
  console.error('Usage: npm run admin -- delist|relist|suspend|restore <slug> --local|--remote\n       npm run admin -- plan <slug> free|paid --local|--remote\nUse 3–32 lowercase letters, digits and internal hyphens, starting with a letter.');
  process.exit(1);
}
// Only a validated slug and plan tier enter SQL.
const sql = command === 'plan'
  ? `UPDATE accounts SET plan='${planTier}', updated=${Date.now()} WHERE id=(SELECT account_id FROM sites WHERE slug='${slug}'); ` +
    `UPDATE sites SET ${planTier === 'free' ? `plan='free', theme='{}'` : `plan='paid'`}, revision=revision+1 ` +
    `WHERE slug='${slug}' OR account_id=(SELECT account_id FROM sites WHERE slug='${slug}') RETURNING slug`
  : `UPDATE sites SET ${commands[command]}, revision=revision+1 WHERE slug='${slug}' RETURNING slug`;
const config = target === '--local' ? 'wrangler.local.jsonc' : 'wrangler.jsonc';
const cli = fileURLToPath(new URL('./node_modules/wrangler/bin/wrangler.js', import.meta.url));
const result = spawnSync(process.execPath, [cli, 'd1', 'execute', 'DB', '--config', config, target, '--command', sql, '--json'], {encoding:'utf8'});
if (result.status !== 0) {
  console.error(result.stderr || result.stdout || result.error);
  process.exit(1);
}
const statements = JSON.parse(result.stdout);
const lastResult = statements[statements.length - 1];
if (!lastResult?.results?.length) throw new Error('Unknown site');
console.log(command === 'plan' ? `plan: ${slug} -> ${planTier} (${target.slice(2)})` : `${command}: ${slug} (${target.slice(2)})`);
