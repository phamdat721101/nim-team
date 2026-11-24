import { readFileSync, writeFileSync, existsSync, renameSync } from 'node:fs';
import { parse } from 'yaml';
import { AUTONOMY_LEVELS, type AutonomyLevel, type Caip2, type Hex, type UserPolicy, type XrplTxType } from '../types.ts';
import { hashOf, usd } from '../util.ts';

export class PolicyError extends Error {}

type Obj = Record<string, unknown>;
const isObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);

function only(o: Obj, allowed: string[], where: string): void {
  const extra = Object.keys(o).filter((k) => !allowed.includes(k));
  if (extra.length) throw new PolicyError(`${where}: unknown key(s) ${extra.join(', ')}`);
}
function num(o: Obj, k: string, where: string, min = 0, max = Number.MAX_SAFE_INTEGER): number {
  const v = o[k];
  if (typeof v !== 'number' || !Number.isFinite(v) || v < min || v > max) throw new PolicyError(`${where}.${k}: expected number in [${min}, ${max}]`);
  return v;
}
function str(o: Obj, k: string, where: string, re?: RegExp): string {
  const v = o[k];
  if (typeof v !== 'string' || (re && !re.test(v))) throw new PolicyError(`${where}.${k}: invalid string`);
  return v;
}
function obj(o: Obj, k: string, where: string): Obj {
  const v = o[k];
  if (!isObj(v)) throw new PolicyError(`${where}.${k}: expected mapping`);
  return v;
}
const CAIP2 = /^(eip155:\d+|xrpl:[01])$/;
const ADDR = /^0x[0-9a-fA-F]{40}$/;
const XRPL_TX: XrplTxType[] = ['OfferCreate', 'AMMDeposit', 'AMMWithdraw', 'Payment', 'Batch'];

/** Parse the human YAML into the canonical UserPolicy (µUSD, bps, ms). Pure. */
export function parsePolicy(yamlText: string): UserPolicy {
  const root = parse(yamlText) as unknown;
  if (!isObj(root)) throw new PolicyError('policy root must be a mapping');
  only(root, ['user_profile', 'accounts', 'allowed_targets', 'guardrails', 'sla_circuit_breakers', 'promotion_gate'], 'policy');

  const up = obj(root, 'user_profile', 'policy');
  only(up, ['id', 'autonomy_level', 'region_mode', 'notification_channel'], 'user_profile');
  const autonomy = str(up, 'autonomy_level', 'user_profile') as AutonomyLevel;
  if (!AUTONOMY_LEVELS.includes(autonomy)) throw new PolicyError(`user_profile.autonomy_level: ${autonomy}`);
  const regionMode = str(up, 'region_mode', 'user_profile');
  if (regionMode !== 'PERMISSIONLESS_GLOBAL' && regionMode !== 'STANDARD') throw new PolicyError('user_profile.region_mode');

  const acc = obj(root, 'accounts', 'policy');
  only(acc, ['evm', 'xrpl'], 'accounts');
  const accounts: UserPolicy['accounts'] = {};
  if (acc.evm !== undefined) {
    const e = obj(acc, 'evm', 'accounts');
    only(e, ['delegated_eoa', 'chains', 'session_key_ttl_hours', 'max_float_usd'], 'accounts.evm');
    const chains = e.chains;
    if (!Array.isArray(chains) || !chains.every((c) => typeof c === 'string' && /^eip155:\d+$/.test(c))) throw new PolicyError('accounts.evm.chains');
    accounts.evm = {
      delegatedEoa: str(e, 'delegated_eoa', 'accounts.evm', ADDR) as Hex,
      chains: chains as Caip2[],
      sessionTtlH: num(e, 'session_key_ttl_hours', 'accounts.evm', 1, 24),
      maxFloatMicroUsd: usd(num(e, 'max_float_usd', 'accounts.evm')),
    };
  }
  if (acc.xrpl !== undefined) {
    const x = obj(acc, 'xrpl', 'accounts');
    only(x, ['master_vault', 'xls75_delegate', 'allowed_tx_types'], 'accounts.xrpl');
    const t = x.allowed_tx_types;
    if (!Array.isArray(t) || !t.every((v) => XRPL_TX.includes(v as XrplTxType))) throw new PolicyError('accounts.xrpl.allowed_tx_types');
    accounts.xrpl = { masterVault: str(x, 'master_vault', 'accounts.xrpl', /^r/), delegate: str(x, 'xls75_delegate', 'accounts.xrpl', /^r/), allowedTx: t as XrplTxType[] };
  }

  const at = obj(root, 'allowed_targets', 'policy');
  const allowedTargets: Record<string, Hex[]> = {};
  for (const [chain, list] of Object.entries(at)) {
    if (!CAIP2.test(chain)) throw new PolicyError(`allowed_targets: bad chain ${chain}`);
    if (!Array.isArray(list) || !list.every((a) => typeof a === 'string' && ADDR.test(a))) throw new PolicyError(`allowed_targets.${chain}`);
    allowedTargets[chain] = (list as string[]).map((a) => a.toLowerCase() as Hex);
  }

  const g = obj(root, 'guardrails', 'policy');
  only(g, ['auto_approve_max_usd', 'min_net_profit_usd', 'max_cross_chain_cost_bps', 'min_runway_ms', 'min_lending_health_factor',
    'max_cbxrp_dex_clip_usd', 'cbbtc_kink_utilization_trigger_pct', 'max_daily_gas_and_ai_cost_usd'], 'guardrails');
  const mp = obj(g, 'min_net_profit_usd', 'guardrails');
  const minNetProfitMicroUsd: Record<string, number> = {};
  for (const [chain, v] of Object.entries(mp)) {
    if (!CAIP2.test(chain) || typeof v !== 'number' || v < 0) throw new PolicyError(`guardrails.min_net_profit_usd.${chain}`);
    minNetProfitMicroUsd[chain] = usd(v);
  }

  const b = obj(root, 'sla_circuit_breakers', 'policy');
  only(b, ['max_consecutive_reverts', 'max_realized_vs_sim_slippage_bps', 'on_breach'], 'sla_circuit_breakers');
  const onBreach = str(b, 'on_breach', 'sla_circuit_breakers');
  if (onBreach !== 'PAUSE' && onBreach !== 'PAUSE_AND_REVOKE') throw new PolicyError('sla_circuit_breakers.on_breach');

  const pg = obj(root, 'promotion_gate', 'policy');
  only(pg, ['fixtures_passed', 'shadow_hours', 'sim_match_bps'], 'promotion_gate');

  return {
    v: 1,
    user: { id: str(up, 'id', 'user_profile'), autonomy, regionMode, notify: str(up, 'notification_channel', 'user_profile') },
    accounts,
    allowedTargets,
    guardrails: {
      autoApproveMaxMicroUsd: usd(num(g, 'auto_approve_max_usd', 'guardrails')),
      minNetProfitMicroUsd,
      maxCrossChainCostBps: num(g, 'max_cross_chain_cost_bps', 'guardrails', 0, 10_000),
      minRunwayMs: num(g, 'min_runway_ms', 'guardrails', 0, 3_600_000),
      minHealthFactorBps: Math.round(num(g, 'min_lending_health_factor', 'guardrails', 1, 10) * 10_000),
      maxCbxrpClipMicroUsd: usd(num(g, 'max_cbxrp_dex_clip_usd', 'guardrails')),
      cbbtcKinkUtilBps: Math.round(num(g, 'cbbtc_kink_utilization_trigger_pct', 'guardrails', 0, 100) * 100),
      dailyBudgetMicroUsd: usd(num(g, 'max_daily_gas_and_ai_cost_usd', 'guardrails')),
    },
    breakers: {
      maxConsecutiveReverts: num(b, 'max_consecutive_reverts', 'sla_circuit_breakers', 1, 100),
      maxSimVsRealBps: num(b, 'max_realized_vs_sim_slippage_bps', 'sla_circuit_breakers', 0, 10_000),
      onBreach,
    },
    promotionGate: {
      fixturesPassed: num(pg, 'fixtures_passed', 'promotion_gate', 0, 1000),
      shadowHours: num(pg, 'shadow_hours', 'promotion_gate', 0, 10_000),
      simMatchBps: num(pg, 'sim_match_bps', 'promotion_gate', 0, 10_000),
    },
  };
}

export const policyHashOf = (p: UserPolicy): string => hashOf(p);

export interface PolicyLock { current: string; history: { hash: string; at: string; by: string; note: string }[] }

export function readLock(lockPath: string): PolicyLock | undefined {
  if (!existsSync(lockPath)) return undefined;
  return JSON.parse(readFileSync(lockPath, 'utf8')) as PolicyLock;
}

/** Owner act: record the current policy hash as approved. */
export function writeLock(lockPath: string, hash: string, by: string, note: string, now = new Date()): PolicyLock {
  const prior = readLock(lockPath);
  const lock: PolicyLock = { current: hash, history: [...(prior?.history ?? []), { hash, at: now.toISOString(), by, note }] };
  const tmp = `${lockPath}.tmp`;
  writeFileSync(tmp, JSON.stringify(lock, null, 2) + '\n');
  renameSync(tmp, lockPath);
  return lock;
}

/** Load + validate + verify lock. Throws if the YAML changed without an owner re-lock (EDGE-04). */
export function loadPolicy(yamlPath: string, lockPath: string): { policy: UserPolicy; policyHash: string } {
  const policy = parsePolicy(readFileSync(yamlPath, 'utf8'));
  const policyHash = policyHashOf(policy);
  const lock = readLock(lockPath);
  if (!lock) throw new PolicyError(`no policy lock at ${lockPath}; owner must run: npm run ws:policy -- lock --note "<why>"`);
  if (lock.current !== policyHash) throw new PolicyError(`POLICY_HASH_STALE: USER_POLICY.yaml hash ${policyHash.slice(0, 12)} != locked ${lock.current.slice(0, 12)}; owner must re-lock`);
  return { policy, policyHash };
}

export function nextLevel(l: UserPolicy['user']['autonomy']): UserPolicy['user']['autonomy'] | undefined {
  return AUTONOMY_LEVELS[AUTONOMY_LEVELS.indexOf(l) + 1];
}
