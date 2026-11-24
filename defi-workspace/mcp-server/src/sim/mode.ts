import { existsSync, readFileSync } from 'node:fs';
import { parsePolicy, policyHashOf, readLock } from '../config/loadPolicy.ts';
import { paths } from '../config/runtime.ts';
import type { UserPolicy } from '../types.ts';

export type ExecutionMode = 'SIMULATE' | 'LIVE_GATED';
export interface ModeInfo { mode: ExecutionMode; why: string; policy?: UserPolicy; policyHash?: string }

/**
 * One switch for every guarded process (autonomy ladder):
 *  - SIMULATE (default): every broadcast is replaced by a simulation + trace. Nothing reaches a chain.
 *  - LIVE_GATED: only when ALL hold — policy locked, autonomy >= LEVEL_3, and the process was started
 *    with DW_EXECUTION=live. Even then EVM sends must hit an allowlisted target.
 * Any doubt (missing/edited/unlocked policy, parse error) resolves to SIMULATE.
 */
export function resolveMode(env: NodeJS.ProcessEnv = process.env): ModeInfo {
  try {
    if (!existsSync(paths.policy)) return { mode: 'SIMULATE', why: 'no USER_POLICY.yaml' };
    const policy = parsePolicy(readFileSync(paths.policy, 'utf8'));
    const policyHash = policyHashOf(policy);
    const locked = readLock(paths.lock)?.current;
    if (locked !== policyHash) return { mode: 'SIMULATE', why: 'policy not locked (POLICY_HASH_STALE)', policy, policyHash };
    const lvl = policy.user.autonomy;
    if (lvl !== 'LEVEL_3_COORDINATE' && lvl !== 'LEVEL_4_BOUNDED') return { mode: 'SIMULATE', why: `autonomy ${lvl}`, policy, policyHash };
    if (env.DW_EXECUTION !== 'live') return { mode: 'SIMULATE', why: 'DW_EXECUTION!=live', policy, policyHash };
    return { mode: 'LIVE_GATED', why: `autonomy ${lvl} + DW_EXECUTION=live`, policy, policyHash };
  } catch (e) {
    return { mode: 'SIMULATE', why: `policy error: ${(e as Error).message.slice(0, 80)}` };
  }
}
