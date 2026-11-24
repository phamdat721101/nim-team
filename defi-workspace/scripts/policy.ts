// npm run ws:policy -- init | show | lock --note "<why>"
// `init` copies USER_POLICY.example.yaml to USER_POLICY.yaml (LEVEL_1_DRAFT, simulate only) if it does not exist.
// `lock` is the owner's approval act: it records the current USER_POLICY.yaml hash in .policy-lock.json.
import { copyFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePolicy, policyHashOf, readLock, writeLock } from '../mcp-server/src/config/loadPolicy.ts';
import { paths, WS_ROOT } from '../mcp-server/src/config/runtime.ts';

const [cmd, ...rest] = process.argv.slice(2);
if (cmd === 'init') {
  if (existsSync(paths.policy)) { console.log(`${paths.policy} already exists; left unchanged`); process.exit(0); }
  copyFileSync(join(WS_ROOT, 'config/USER_POLICY.example.yaml'), paths.policy);
  console.log(`created ${paths.policy} (LEVEL_1_DRAFT: simulate only). Review it, then approve it with:\n  npm run ws:policy -- lock --note "first policy"`);
  process.exit(0);
}
if (!existsSync(paths.policy)) { console.error('no USER_POLICY.yaml yet: run  npm run ws:policy -- init'); process.exit(2); }
const policy = parsePolicy(readFileSync(paths.policy, 'utf8'));
const hash = policyHashOf(policy);
const lock = readLock(paths.lock);

if (cmd === 'lock') {
  const i = rest.indexOf('--note');
  const note = i >= 0 ? rest[i + 1] : undefined;
  if (!note) { console.error('usage: ws:policy -- lock --note "<why>"'); process.exit(2); }
  writeLock(paths.lock, hash, 'owner', note);
  console.log(`locked policyHash ${hash} (autonomy ${policy.user.autonomy})`);
} else {
  console.log(JSON.stringify({ policyHash: hash, locked: lock?.current ?? null, inSync: lock?.current === hash, autonomy: policy.user.autonomy,
    minNetProfitMicroUsd: policy.guardrails.minNetProfitMicroUsd, minRunwayMs: policy.guardrails.minRunwayMs }, null, 2));
}
