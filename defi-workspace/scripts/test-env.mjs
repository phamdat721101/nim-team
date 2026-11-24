// Runs the test suite against a throwaway copy of USER_POLICY.example.yaml, so tests never read or rewrite your own policy.
import { spawnSync } from 'node:child_process';
import { copyFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const dir = mkdtempSync(join(tmpdir(), 'dw-test-'));
copyFileSync(new URL('../config/USER_POLICY.example.yaml', import.meta.url), join(dir, 'USER_POLICY.yaml'));
const env = { ...process.env, DW_POLICY_PATH: join(dir, 'USER_POLICY.yaml'), DW_POLICY_LOCK_PATH: join(dir, 'policy-lock.json'), DW_EXECUTION: '' };
const [cmd, ...args] = process.argv.slice(2);
process.exit(spawnSync(cmd, args, { stdio: 'inherit', env }).status ?? 1);
