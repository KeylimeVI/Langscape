import { spawnSync } from 'node:child_process';
import { randomBytes, createHash } from 'node:crypto';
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
if (!['invite','rotate','plan',...Object.keys(commands)].includes(command) ||
    !/^[a-z][a-z0-9-]{1,30}[a-z0-9]$/.test(slug ?? '') ||
    /^(p-|www$|api$|admin$|catalogue$|preview$|sites$|mail$|assets$|static$)/.test(slug) ||
    !validPlanArg ||
    !['--local', '--remote'].includes(target) || extra.length) {
  console.error('Usage: npm run admin -- invite|rotate|delist|relist|suspend|restore <slug> --local|--remote\n       npm run admin -- plan <slug> free|paid --local|--remote\nUse 3–32 lowercase letters, digits and internal hyphens, starting with a letter.');
  process.exit(1);
}
const token = randomBytes(32).toString('hex');
const hash = createHash('sha256').update(token).digest('hex');
// Only a validated slug, plan tier, and hex digest enter SQL. Never send the bearer token to Wrangler.
const update = command === 'rotate'
  ? `token_hash='${hash}', preview=NULL`
  : command === 'plan'
    ? (planTier === 'free' ? `plan='free', theme='{}'` : `plan='paid'`)
    : commands[command];
const sql = command === 'invite'
  ? `INSERT INTO sites(slug,token_hash) VALUES ('${slug}','${hash}') RETURNING slug`
  : `UPDATE sites SET ${update}, revision=revision+1 WHERE slug='${slug}' RETURNING slug`;
const config = target === '--local' ? 'wrangler.local.jsonc' : 'wrangler.jsonc';
const cli = fileURLToPath(new URL('./node_modules/wrangler/bin/wrangler.js', import.meta.url));
const result = spawnSync(process.execPath, [cli, 'd1', 'execute', 'DB', '--config', config, target, '--command', sql, '--json'], {encoding:'utf8'});
if (result.status !== 0) {
  console.error(result.stderr || result.stdout || result.error);
  process.exit(1);
}
if (!JSON.parse(result.stdout)[0]?.results?.length) throw new Error('Unknown site');
console.log(command === 'plan' ? `plan: ${slug} -> ${planTier} (${target.slice(2)})` : `${command}: ${slug} (${target.slice(2)})`);
if (command === 'invite' || command === 'rotate') console.log(`Personal token (save privately now): ${token}`);
