// npm run ws:replay -- [chainId] [limit]
// Replays recently FILLED UniswapX orders through the real pipeline (live quotes + live eth_call sim)
// with a clock set inside each order's window. Sims are expected to revert (orders already filled):
// the point is to exercise normalize -> S1..S3 on real data and show where orders die. Writes nothing.
import { readFileSync } from 'node:fs';
import { normalizeUniswapXOrder, type ApiOrder } from '../mcp-server/src/adapters/uniswapx.ts';
import { EvmMarket } from '../mcp-server/src/adapters/evmMarket.ts';
import { evaluateIntent } from '../mcp-server/src/analyzer/evaluateIntent.ts';
import { parsePolicy, policyHashOf, readLock } from '../mcp-server/src/config/loadPolicy.ts';
import { loadParams, loadRegistry } from '../mcp-server/src/config/registry.ts';
import { loadFillers, loadRuntime, paths } from '../mcp-server/src/config/runtime.ts';
import { fmtUsd } from '../mcp-server/src/util.ts';

const chainId = Number(process.argv[2] ?? 8453);
const limit = Number(process.argv[3] ?? 15);
const rt = loadRuntime();
const policy = parsePolicy(readFileSync(paths.policy, 'utf8'));
const { params, paramsHash } = loadParams(paths.params);
const registry = loadRegistry(paths.registries);
const market = new EvmMarket(rt.rpc, loadFillers(), policy.accounts.evm!.delegatedEoa);
const chain = `eip155:${chainId}` as const;
const snap = await market.snapshot([chain]);
const res = await fetch(`${rt.uniswapxApi}?orderStatus=filled&chainId=${chainId}&limit=${limit}`, { signal: AbortSignal.timeout(5000) });
const orders = ((await res.json()) as { orders?: ApiOrder[] }).orders ?? [];
console.log(`replaying ${orders.length} filled orders on ${chain} (ETH ${fmtUsd(snap.nativeUsdMicro[chain]!)}, gas ${snap.gasPriceWei[chain]} wei)`);
const tally: Record<string, number> = {};
for (const o of orders.slice(0, limit)) {
  const nowMs = (o.deadline ?? 0) * 1000 - 30_000;           // inside the order's window
  const block = o.cosignerData?.decayStartBlock ?? snap.block[chain]!;  // at decay start: exclusive window just opened
  const c = normalizeUniswapXOrder(o, block, nowMs, registry);
  const t = await evaluateIntent(c, { policy, policyHash: policyHashOf(policy), lockedPolicyHash: readLock(paths.lock)?.current ?? '',
    params, paramsHash, registry, market: { ...snap, atMs: nowMs }, nowMs, ourFillers: [], spentTodayMicroUsd: 0, breakerOpen: false },
    { quote: async (cc, cx) => { const q = await market.quote(cc, cx); return q && { ...q, atMs: nowMs }; }, simulate: (cc, e, cx) => market.simulate(cc, e, cx) });
  const last = t.stages.at(-1)!;
  const k = `S${last.stage}:${last.reason}`; tally[k] = (tally[k] ?? 0) + 1;
  const m = t.stages.find((s) => s.stage === 3)?.metrics;
  console.log(`${o.orderHash.slice(0, 10)} ${k.padEnd(28)} ${m ? `surplus=${m.surplusRaw} net=${fmtUsd(Number(m.netMicroUsd))} route=${m.route}` : ''}`);
}
console.log('tally', tally);
