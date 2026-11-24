import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parsePolicy, policyHashOf } from '../src/config/loadPolicy.ts';
import { loadParams, loadRegistry } from '../src/config/registry.ts';
import { paths } from '../src/config/runtime.ts';
import type { EvalCtx, EvalDeps, SimOutcome } from '../src/analyzer/context.ts';
import type { IntentCandidate, Quote, UserPolicy } from '../src/types.ts';

export const FIX = join(import.meta.dirname, 'fixtures');
export const BASE = 'eip155:8453' as const;
export const USDC = 'eip155:8453/erc20:0x833589fcd6edb6e08f4c7c32d4f71b54bda02913';
export const WETH = 'eip155:8453/erc20:0x4200000000000000000000000000000000000006';
export const FILLER = '0x2222222222222222222222222222222222222222'; // placeholder filler in USER_POLICY.example.yaml
export const NOW = 1_763_800_000_000;

export const basePolicy = (): UserPolicy => parsePolicy(readFileSync(paths.policy, 'utf8'));
export const registry = loadRegistry(paths.registries);

export function ctx(over: Partial<EvalCtx> = {}, policy: UserPolicy = basePolicy()): EvalCtx {
  const { params, paramsHash } = loadParams(paths.params);
  const h = policyHashOf(policy);
  return {
    policy, policyHash: h, lockedPolicyHash: h, params, paramsHash, registry,
    market: { atMs: NOW, gasPriceWei: { [BASE]: '10000000' }, nativeUsdMicro: { [BASE]: 2_800_000_000 }, tokenUsdMicro: {},
      block: { [BASE]: 1_000 }, blockTimeMs: { [BASE]: 200 } },
    nowMs: NOW, ourFillers: [FILLER], spentTodayMicroUsd: 0, breakerOpen: false, ...over,
  };
}

/** 1 WETH in -> 2,800 USDC required out (open order, 60 s runway). */
export function candidate(over: Partial<IntentCandidate> = {}): IntentCandidate {
  return {
    v: 1, traceId: 't-1', ts: NOW, chain: BASE, source: 'uniswapx', orderId: '0xorder', originChain: BASE, destChain: BASE,
    inputs: [{ asset: WETH, amount: { raw: (10n ** 18n).toString(), decimals: 18 } }],
    outputs: [{ asset: USDC, amount: { raw: '2800000000', decimals: 6 } }],
    deadlines: { fillDeadlineMs: NOW + 60_000 }, exclusivity: { filler: '0x0000000000000000000000000000000000000000', overrideBps: 25 },
    observedBlock: 1_000, rawRef: { kind: 'encodedOrder', value: '0xdead', signature: '0xbeef' }, ...over,
  };
}

export const quoteOf = (amountOut: string, atMs = NOW): Quote => ({ amountOut, route: 'v3:500', atMs, gasUnits: 400_000 });

export function deps(q: Quote | undefined | Error, sim: SimOutcome | Error): EvalDeps {
  return {
    quote: async () => { if (q instanceof Error) throw q; return q; },
    simulate: async () => { if (sim instanceof Error) throw sim; return sim; },
  };
}

export const planTo = (target: string, data = '0x12345678') =>
  ({ executor: FILLER as `0x${string}`, calls: [{ target: target as `0x${string}`, data: data as `0x${string}` }], calldataHash: 'h', gasLimit: '900000', flashSource: 'none' as const });
