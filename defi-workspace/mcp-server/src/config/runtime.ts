import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse } from 'yaml';

export const WS_ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '../../..');
export const paths = {
  policy: process.env.DW_POLICY_PATH || (process.env.DW_EXECUTION === 'live' && existsSync(join(WS_ROOT, 'config/USER_POLICY.live.yaml'))
    ? join(WS_ROOT, 'config/USER_POLICY.live.yaml')
    : join(WS_ROOT, 'config/USER_POLICY.yaml')),
  lock: process.env.DW_POLICY_LOCK_PATH || (process.env.DW_EXECUTION === 'live' && existsSync(join(WS_ROOT, 'config/.policy-lock.live.json'))
    ? join(WS_ROOT, 'config/.policy-lock.live.json')
    : join(WS_ROOT, 'config/.policy-lock.json')),
  params: join(WS_ROOT, 'config/strategy-params.json'),
  registries: join(WS_ROOT, 'config/registries'),
  runtime: join(WS_ROOT, 'config/runtime.config.yaml'),
};

/**
 * Machine-specific settings kept out of git: config/local.json (template: config/local.example.json).
 * Environment variables override it. Absent file = a clean standalone install.
 */
interface LocalConfig { hostScriptsDir?: string; contractsDir?: string; extraXrplPaths?: string[]; fillers?: Record<string, string> }
const localPath = join(WS_ROOT, 'config/local.json');
const local: LocalConfig = existsSync(localPath) ? (JSON.parse(readFileSync(localPath, 'utf8')) as LocalConfig) : {};

/** Host scripts the sim guard also wraps (their ethers / xrpl / Limitless copies). Skipped when the folder is absent. */
export const host = {
  scriptsDir: process.env.DW_HOST_SCRIPTS_DIR || resolve(WS_ROOT, local.hostScriptsDir ?? '../scripts'),
  extraXrplPaths: [...(process.env.DW_EXTRA_XRPL ?? '').split(':').filter(Boolean), ...(local.extraXrplPaths ?? [])],
  /** Foundry project holding DeFiWorkspaceExecutor7702 (used by ws:prove-kill). */
  contractsDir: process.env.DW_CONTRACTS_DIR || resolve(WS_ROOT, local.contractsDir ?? '../contracts'),
};

/** Your deployed UniswapXFlashFiller per chain. Without one, the pipeline still decodes and quotes, and stage 4 reports SIM_UNAVAILABLE. */
export function loadFillers(env: NodeJS.ProcessEnv = process.env): Partial<Record<number, `0x${string}`>> {
  const out: Partial<Record<number, `0x${string}`>> = {};
  for (const id of [8453, 42161]) {
    const v = env[`UNISWAPX_FILLER_${id}`] || local.fillers?.[String(id)];
    if (v && /^0x[0-9a-fA-F]{40}$/.test(v)) out[id] = v.toLowerCase() as `0x${string}`;
  }
  return out;
}

/** Resolve `${KEY}` / `${KEY:-default}` from env. Missing required keys stay undefined (never invented). */
export function resolvePlaceholders(text: string, env: NodeJS.ProcessEnv = process.env): string {
  return text.replace(/\$\{([A-Z0-9_]+)(?::-([^}]*))?\}/g, (_m, key: string, def?: string) => env[key] ?? def ?? '');
}

export interface Runtime {
  rpc: Record<string, string>;
  wsRpc: Record<string, string>;
  uniswapxApi: string;
  stateDir: string;
  signers: { operator?: string; sessionKey?: string; xrplDelegateSeed?: string };
}

export function loadRuntime(env: NodeJS.ProcessEnv = process.env): Runtime {
  const doc = parse(resolvePlaceholders(readFileSync(paths.runtime, 'utf8'), env)) as {
    signers: { operator?: string; session_key?: string; xrpl_delegate_seed?: string };
    rpc: Record<string, string>; ws_rpc?: Record<string, string>; uniswapx_api: string; state_dir: string;
  };
  const blank = (v?: string | null) => (v ? v : undefined);
  const wsRpc: Record<string, string> = {};
  for (const [k, v] of Object.entries(doc.ws_rpc ?? {})) if (v) wsRpc[k] = v;
  if (!wsRpc['eip155:8453'] && wsRpc['eip155:8453:fallback']) wsRpc['eip155:8453'] = wsRpc['eip155:8453:fallback'];
  return {
    rpc: doc.rpc, wsRpc, uniswapxApi: doc.uniswapx_api, stateDir: resolve(WS_ROOT, doc.state_dir),
    signers: { operator: blank(doc.signers.operator), sessionKey: blank(doc.signers.session_key), xrplDelegateSeed: blank(doc.signers.xrpl_delegate_seed) },
  };
}
