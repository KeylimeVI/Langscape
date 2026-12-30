import { spawnSync } from 'node:child_process';
import { createHash, randomBytes } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const PROMO_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const DAY_MS = 24 * 3600_000;

export function canonicalPromoCode(raw) {
  return String(raw ?? '').trim().toUpperCase().replace(/[\s-]+/g, '');
}

export function hashPromoCode(raw) {
  return createHash('sha256').update(canonicalPromoCode(raw)).digest('hex');
}

export function generatePromoCode() {
  const bytes = randomBytes(12);
  let chars = '';
  for (const byte of bytes) chars += PROMO_ALPHABET[byte & 31];
  return `LSPRO-${chars.slice(0, 4)}-${chars.slice(4, 8)}-${chars.slice(8, 12)}`;
}

function sqlString(value) {
  return `'${String(value).replace(/'/g, "''")}'`;
}

function runD1(target, sql) {
  const config = target === '--local' ? 'wrangler.local.jsonc' : 'wrangler.jsonc';
  const cli = fileURLToPath(new URL('./node_modules/wrangler/bin/wrangler.js', import.meta.url));
  const result = spawnSync(
    process.execPath,
    [cli, 'd1', 'execute', 'DB', '--config', config, target, '--command', sql, '--json'],
    { encoding: 'utf8' },
  );
  if (result.status !== 0) {
    console.error(result.stderr || result.stdout || result.error);
    process.exit(1);
  }
  return JSON.parse(result.stdout);
}

function printUsage() {
  console.error([
    'Usage:',
    '  npm run admin -- delist|relist|suspend|restore <slug> --local|--remote',
    '  npm run admin -- plan <slug> free|paid --local|--remote',
    '  npm run admin -- promo create <days> [--count N] [--expires-days D] [--note TEXT] --local|--remote',
    '  npm run admin -- promo list [--limit N] --local|--remote',
    '  npm run admin -- promo revoke <code-or-hash-prefix> --local|--remote',
    'Use 3–32 lowercase letters, digits and internal hyphens for slugs, starting with a letter.',
  ].join('\n'));
  process.exit(1);
}

function runPromoCommand(args) {
  const sub = args[0];
  let target = '';
  const rest = [];
  for (let i = 1; i < args.length; i++) {
    if (args[i] === '--local' || args[i] === '--remote') {
      if (target) printUsage();
      target = args[i];
    } else {
      rest.push(args[i]);
    }
  }
  if (!target) printUsage();

  if (sub === 'create') {
    const days = Number.parseInt(rest[0] ?? '', 10);
    if (!Number.isSafeInteger(days) || days < 1 || days > 3650 || String(days) !== rest[0]) printUsage();
    let count = 1;
    let expiresDays = 0;
    let note = '';
    for (let i = 1; i < rest.length; i++) {
      const flag = rest[i];
      const next = rest[i + 1];
      if (flag === '--count') {
        count = Number.parseInt(next ?? '', 10);
        if (!Number.isSafeInteger(count) || count < 1 || count > 50 || String(count) !== next) printUsage();
        i += 1;
      } else if (flag === '--expires-days') {
        expiresDays = Number.parseInt(next ?? '', 10);
        if (!Number.isSafeInteger(expiresDays) || expiresDays < 1 || expiresDays > 3650 || String(expiresDays) !== next) printUsage();
        i += 1;
      } else if (flag === '--note') {
        if (typeof next !== 'string') printUsage();
        note = next.replace(/[\x00-\x1f\x7f]/g, '').trim().slice(0, 120);
        i += 1;
      } else {
        printUsage();
      }
    }
    const now = Date.now();
    const expiresAt = expiresDays > 0 ? now + expiresDays * DAY_MS : 0;
    const generated = [];
    const statements = [];
    for (let i = 0; i < count; i++) {
      const code = generatePromoCode();
      const hash = hashPromoCode(code);
      const hint = code.slice(-4);
      generated.push({ code, hint });
      statements.push(
        `INSERT INTO promo_codes(code_hash,code_hint,duration_days,note,created,expires_at) ` +
        `VALUES (${sqlString(hash)},${sqlString(hint)},${days},${sqlString(note)},${now},${expiresAt});`
      );
    }
    runD1(target, statements.join(' '));
    console.log(`Created ${count} single-use Pro code${count === 1 ? '' : 's'} (${days} days${expiresDays ? `, expires in ${expiresDays}d` : ''}) [${target.slice(2)}]:`);
    for (const item of generated) {
      console.log(`  ${item.code}`);
    }
    return;
  }

  if (sub === 'list') {
    let limit = 25;
    for (let i = 0; i < rest.length; i++) {
      if (rest[i] === '--limit') {
        limit = Number.parseInt(rest[i + 1] ?? '', 10);
        if (!Number.isSafeInteger(limit) || limit < 1 || limit > 200 || String(limit) !== rest[i + 1]) printUsage();
        i += 1;
      } else {
        printUsage();
      }
    }
    const sql = `SELECT substr(code_hash,1,12) AS id, code_hint, duration_days, note, created, expires_at, redeemed_by, redeemed_at ` +
      `FROM promo_codes ORDER BY created DESC LIMIT ${limit}`;
    const statements = runD1(target, sql);
    const rows = statements[statements.length - 1]?.results ?? [];
    if (!rows.length) {
      console.log(`No promo codes found (${target.slice(2)}).`);
      return;
    }
    const now = Date.now();
    for (const row of rows) {
      const status = row.redeemed_by
        ? `redeemed by ${row.redeemed_by} on ${new Date(Number(row.redeemed_at)).toISOString().slice(0, 10)}`
        : (Number(row.expires_at) > 0 && Number(row.expires_at) <= now)
          ? 'expired'
          : 'active';
      const noteText = row.note ? `  note="${row.note}"` : '';
      console.log(`${row.id}  …${row.code_hint}  ${row.duration_days}d  [${status}]${noteText}`);
    }
    return;
  }

  if (sub === 'revoke') {
    if (rest.length !== 1) printUsage();
    const raw = rest[0];
    let whereSql = '';
    if (/^lspro/i.test(raw)) {
      whereSql = `code_hash=${sqlString(hashPromoCode(raw))}`;
    } else if (/^[a-f0-9]{8,64}$/i.test(raw)) {
      whereSql = `code_hash LIKE ${sqlString(raw.toLowerCase() + '%')}`;
    } else {
      printUsage();
    }
    const sql = `DELETE FROM promo_codes WHERE ${whereSql} AND redeemed_by IS NULL RETURNING substr(code_hash,1,12) AS id, code_hint`;
    const statements = runD1(target, sql);
    const deleted = statements[statements.length - 1]?.results ?? [];
    if (!deleted.length) {
      console.error('No matching unredeemed promo code found.');
      process.exit(1);
    }
    for (const row of deleted) {
      console.log(`revoked: ${row.id} (…${row.code_hint}) [${target.slice(2)}]`);
    }
    return;
  }

  printUsage();
}

if (import.meta.main) {
  const args = process.argv.slice(2);
  const command = args[0];
  if (command === 'promo') {
    runPromoCommand(args.slice(1));
    process.exit(0);
  }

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
  if (!['plan', ...Object.keys(commands)].includes(command) ||
      !/^[a-z][a-z0-9-]{1,30}[a-z0-9]$/.test(slug ?? '') ||
      /^(p-|www$|api$|admin$|catalogue$|preview$|sites$|mail$|assets$|static$)/.test(slug) ||
      !validPlanArg ||
      !['--local', '--remote'].includes(target) || extra.length) {
    printUsage();
  }
  // Only a validated slug and plan tier enter SQL.
  const sql = command === 'plan'
    ? `UPDATE accounts SET plan='${planTier}', updated=${Date.now()} WHERE id=(SELECT account_id FROM sites WHERE slug='${slug}'); ` +
      `UPDATE sites SET ${planTier === 'free' ? `plan='free', theme='{}'` : `plan='paid'`}, revision=revision+1 ` +
      `WHERE slug='${slug}' OR account_id=(SELECT account_id FROM sites WHERE slug='${slug}') RETURNING slug`
    : `UPDATE sites SET ${commands[command]}, revision=revision+1 WHERE slug='${slug}' RETURNING slug`;
  const statements = runD1(target, sql);
  const lastResult = statements[statements.length - 1];
  if (!lastResult?.results?.length) throw new Error('Unknown site');
  console.log(command === 'plan' ? `plan: ${slug} -> ${planTier} (${target.slice(2)})` : `${command}: ${slug} (${target.slice(2)})`);
}
