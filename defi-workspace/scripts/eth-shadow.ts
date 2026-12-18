// npm run ws:eth-shadow -- [--limit 20] [--min-net 5] [--tx 0xprefix] [--dry-run] | --self-test | --replay-route [--tx 0xprefix] [--dry-run]
//
// Ethereum shadow lane (read-only). For each profitable Ethereum DEX-arb winner on the market tape, replays the
// winner's block up to its position with eth_simulateV1 and probes EthereumMultiSplitFlashExecutor (state override,
// never deployed) on the same pool pair. Answers "would our executor have captured this, and for how much".
// Never loads a key, never sends a transaction. Results: state/eth-shadow.jsonl (one record per tape id).
// --replay-route (plan P2): rebuild each v4-routed winner's exact route from its swap logs and probe it with
// EthereumRouteExecutor at the winner's position. Results: state/eth-shadow-replay.jsonl; prints the G1 gate.
import { appendFileSync, existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { BaseError, ContractFunctionRevertedError, ContractFunctionZeroDataError, createPublicClient, encodeAbiParameters, getAddress, http, parseAbi, toHex, type Hex, type PublicClient } from 'viem';
import { mainnet } from 'viem/chains';
import { WS_ROOT } from '../mcp-server/src/config/runtime.ts';
import type { TapeRecord } from '../mcp-server/src/strategy/tape.ts';
import type { Abi } from 'viem';
import {
  chainRoute, decodeProbe, decodeSwapLog, inferV2FeeBps, SYNC_TOPIC, encodeRouteProbe, ETH_ADDR, ETH_WETH, FLASH_TOKENS, ladderCalls, pairCandidates, replayVerdict,
  ROUTE_ABI, routeGapOf, summarize, SWAP_TOPICS, unsupportedReason, venueOf,
  type DecodedSwap, type PoolKeyT, type PoolMeta, type ReplayResult, type ShadowAttempt, type ShadowResult, type SwapMeta,
} from '../mcp-server/src/strategy/eth-shadow.ts';

const argv = process.argv.slice(2);
const arg = (k: string, d: string) => { const i = argv.indexOf(`--${k}`); return i >= 0 && argv[i + 1] ? argv[i + 1]! : d; };
const LIMIT = Number(arg('limit', '20'));
const MIN_NET = Number(arg('min-net', '5'));
const DRY = argv.includes('--dry-run');
const TX = arg('tx', '').toLowerCase(); // shadow one tape row by tx-hash prefix

const STATE = process.env.DW_TAPE_STATE_DIR || join(WS_ROOT, 'state');
const FILES = { tape: join(STATE, 'market-tape.jsonl'), out: join(STATE, 'eth-shadow.jsonl'), replay: join(STATE, 'eth-shadow-replay.jsonl') };
const artifactPath = (name: string) => join(WS_ROOT, '..', 'contracts', 'out', `${name}.sol`, `${name}.json`);
/** Latest-state reads: pool factory/token0/token1/fee are immutable, so any full node will do. */
const META_RPC = process.env.ETH_SHADOW_META_RPC || 'https://ethereum-rpc.publicnode.com';
/** Archive reads (block bodies, Chainlink at N-1). */
const READ_RPC = process.env.ETH_SHADOW_READ_RPC || 'https://rpc.mevblocker.io';
/** Archive eth_simulateV1 (publicnode and mevblocker refuse historical simulate). */
const SIM_RPC = process.env.ETH_SHADOW_SIM_RPC || 'https://eth.drpc.org';
const OWNER = getAddress('0x00000000000000000000000000000000005ead01');
const EXEC = getAddress('0x00000000000000000000000000000000005ead02');
const PROBE_GAS = 3_000_000n;
const PRIORITY_WEI = 1_000_000_000n; // 1 gwei tip assumed on top of base fee; a real backrun also pays the builder

const meta = createPublicClient({ chain: mainnet, transport: http(META_RPC, { retryCount: 3, retryDelay: 1_000, timeout: 20_000 }) }) as PublicClient;
const rd = createPublicClient({ chain: mainnet, transport: http(READ_RPC, { retryCount: 2, timeout: 30_000 }) }) as PublicClient;
const sim = createPublicClient({ chain: mainnet, transport: http(SIM_RPC, { retryCount: 2, retryDelay: 1_500, timeout: 60_000 }) }) as PublicClient;

const POOL_ABI = parseAbi(['function factory() view returns (address)', 'function token0() view returns (address)', 'function token1() view returns (address)', 'function fee() view returns (uint24)']);
const FEED_ABI = parseAbi(['function latestRoundData() view returns (uint80, int256, uint256, uint256, uint80)']);

/** Runtime bytecode of a never-deployed executor: run its creation code in eth_call as OWNER (owner = msg.sender). */
async function runtimeCode(name = 'EthereumMultiSplitFlashExecutor', ctorArgs: Hex[] = [OWNER]): Promise<Hex> {
  const path = artifactPath(name);
  if (!existsSync(path)) throw new Error(`missing ${path} (contracts/out is gitignored): run \`cd contracts && forge build --contracts src/${name}.sol\``);
  const art = JSON.parse(readFileSync(path, 'utf8')) as { bytecode: { object: Hex } };
  const ctor = encodeAbiParameters(ctorArgs.map(() => ({ type: 'address' })), ctorArgs).slice(2);
  const { data } = await rd.call({ account: OWNER, data: `${art.bytecode.object}${ctor}` as Hex });
  if (!data || data.length < 100) throw new Error('could not derive executor runtime code (eth_call deploy returned nothing)');
  return data;
}

/** A revert or empty return means "not a v3 pool". Anything else (429, timeout) must fail the row, not hide as null. */
const notAPool = (e: unknown) => e instanceof BaseError
  && !!e.walk(x => x instanceof ContractFunctionRevertedError || x instanceof ContractFunctionZeroDataError);

async function poolMeta(address: string): Promise<PoolMeta> {
  const a = getAddress(address);
  const read = <T>(functionName: 'factory' | 'token0' | 'token1' | 'fee') =>
    meta.readContract({ address: a, abi: POOL_ABI, functionName }).then(v => v as T, (e: unknown) => { if (notAPool(e)) return null; throw e; });
  const factory = await read<string>('factory');
  // Other AMMs share these selector names with other meanings (a fee() of 1.5e16 overflows uint24): read them only for v3.
  if (!venueOf(factory)) return { address, factory, token0: null, token1: null, fee: null };
  const [token0, token1, fee] = await Promise.all([read<string>('token0'), read<string>('token1'), read<number>('fee')]);
  return { address, factory, token0, token1, fee: fee === null ? null : Number(fee) };
}

async function feedUsd(feed: 'one' | 'eth' | 'btc', block: bigint): Promise<number> {
  if (feed === 'one') return 1;
  const [, answer] = await rd.readContract({ address: feed === 'eth' ? ETH_ADDR.clEthUsd : ETH_ADDR.clBtcUsd, abi: FEED_ABI, functionName: 'latestRoundData', blockNumber: block });
  return Number(answer) / 1e8;
}

type SimCall = { status: Hex; returnData?: Hex; gasUsed: Hex; error?: { message?: string; data?: Hex } };

interface PositionSim { block: Awaited<ReturnType<typeof rd.getBlock>>; parent: bigint; probes: SimCall[]; replayedTxs: number; replayFailures: number; winnerReplayOk: boolean | null; ethUsd: number; gasPrice: bigint }

/**
 * Replays block `blockNumber` up to `txIndex`, runs `inputs` against the executor injected at EXEC, then the original
 * tx at `txIndex` as a fidelity check (probes always revert, so it sees the same state). One eth_simulateV1 call.
 */
async function simulateAtPosition(blockNumber: number, txIndex: number, code: Hex, inputs: Hex[]): Promise<PositionSim> {
  const parent = BigInt(blockNumber - 1);
  const block = await rd.getBlock({ blockNumber: BigInt(blockNumber), includeTransactions: true });
  const before = block.transactions.slice(0, txIndex);
  const winner = block.transactions[txIndex];
  const asCall = (t: (typeof block.transactions)[number]) => ({
    from: t.from, ...(t.to ? { to: t.to } : {}), input: t.input, value: toHex(t.value), gas: toHex(t.gas),
  });
  const calls = [
    ...before.map(asCall),
    ...inputs.map(input => ({ from: OWNER, to: EXEC, input, gas: toHex(PROBE_GAS) })),
    ...(winner ? [asCall(winner)] : []),
  ];
  const res = await sim.request({
    method: 'eth_simulateV1' as never,
    params: [{
      blockStateCalls: [{ blockOverrides: { number: toHex(block.number!), time: toHex(block.timestamp), feeRecipient: block.miner }, stateOverrides: { [EXEC]: { code } }, calls }],
      validation: false, traceTransfers: false,
    }, toHex(parent)] as never,
  }) as Array<{ calls: SimCall[] }>;
  const out = res[0]!.calls;
  return {
    block, parent, probes: out.slice(before.length, before.length + inputs.length), replayedTxs: before.length,
    replayFailures: out.slice(0, before.length).filter(c => c.status !== '0x1').length,
    winnerReplayOk: winner ? out[out.length - 1]!.status === '0x1' : null,
    ethUsd: await feedUsd('eth', parent), gasPrice: (block.baseFeePerGas ?? 0n) + PRIORITY_WEI,
  };
}

const probeData = (o: SimCall) => (o.returnData && o.returnData !== '0x' ? o.returnData : o.error?.data) as Hex | undefined;

async function shadow(r: TapeRecord, code: Hex): Promise<ShadowResult> {
  const base = { schema: 'eth-shadow/v1' as const, id: r.id, txHash: r.txHash, blockNumber: r.blockNumber, txIndex: r.txIndex, simulatedAt: new Date().toISOString(), winnerNetUsd: r.pnl.netUsd };
  const counterparties = [...new Set(r.flows.map(f => f.counterparty.toLowerCase()))];
  const pools: PoolMeta[] = [];
  for (const c of counterparties) pools.push(await poolMeta(c)); // sequential: public RPCs rate-limit bursts
  const cands = pairCandidates(pools);
  if (!cands.length) {
    return { ...base, verdict: 'UNSUPPORTED_ROUTE', reason: unsupportedReason(counterparties, pools), winnerReplayOk: null, replayedTxs: 0, replayFailures: 0, flashSymbol: null, best: null, attempts: [] };
  }
  const probes = cands.flatMap(c => ladderCalls(c).map(l => ({ c, l })));
  const ps = await simulateAtPosition(r.blockNumber, r.txIndex, code, probes.map(p => p.l.data));
  const { parent, ethUsd, gasPrice, replayFailures, winnerReplayOk } = ps;
  const attempts: ShadowAttempt[] = await Promise.all(probes.map(async ({ c, l }, i) => {
    const o = ps.probes[i]!;
    const meta = FLASH_TOKENS[c.flashToken]!;
    const gasUsed = Number(BigInt(o.gasUsed));
    const gasUsd = Number(BigInt(gasUsed) * gasPrice) / 1e18 * ethUsd;
    const d = decodeProbe(probeData(o));
    if ('error' in d) return { direction: l.direction, sizeTokens: l.sizeTokens, profitTokens: null, profitUsd: null, gasUsed, gasUsd, netUsd: null, error: d.error };
    const profitTokens = Number(d.profitRaw) / 10 ** meta.decimals;
    const profitUsd = profitTokens * await feedUsd(meta.feed, parent);
    return { direction: l.direction, sizeTokens: l.sizeTokens, profitTokens, profitUsd, gasUsed, gasUsd, netUsd: profitUsd - gasUsd };
  }));
  const flashSymbol = FLASH_TOKENS[cands[0]!.flashToken]!.symbol;
  return { ...base, ...summarize(attempts, flashSymbol, routeGapOf(counterparties, pools, r.selfPosition)), winnerReplayOk, replayedTxs: ps.replayedTxs, replayFailures, flashSymbol, attempts };
}

// ---------------------------------------------------------------- P2: replay the winner's exact route

const POSM = getAddress('0xbD216513d74C8cf14cf4747E6AaA6420FF64ee9e'); // v4 PositionManager: poolKeys(bytes25)
const V2_FEE_BPS: Record<string, number> = { '0x5c69bee701ef814a2b6a3edd4b1652cb9cc5aa6f': 30, '0xc0aee478e3658e2610c5f7a4a2e1777ce9e4f2ac': 30 }; // Uniswap v2, Sushi
const KEY_ABI = parseAbi(['function poolKeys(bytes25) view returns (address currency0, address currency1, uint24 fee, int24 tickSpacing, address hooks)']);
const ERC20_ABI = parseAbi(['function decimals() view returns (uint8)']);
const swapMetaCache = new Map<string, SwapMeta | undefined>();

async function swapMeta(topic: string, l: { address: string; topics: readonly string[] }): Promise<SwapMeta | undefined> {
  const k = topic === SWAP_TOPICS.v4 ? l.topics[1]! : l.address.toLowerCase();
  if (swapMetaCache.has(k)) return swapMetaCache.get(k);
  let m: SwapMeta | undefined;
  if (topic === SWAP_TOPICS.v4) {
    const [currency0, currency1, fee, tickSpacing, hooks] = await meta.readContract({ address: POSM, abi: KEY_ABI, functionName: 'poolKeys', args: [l.topics[1]!.slice(0, 52) as Hex] });
    m = { key: { currency0: currency0.toLowerCase(), currency1: currency1.toLowerCase(), fee: Number(fee), tickSpacing: Number(tickSpacing), hooks: hooks.toLowerCase() } as PoolKeyT };
  } else {
    const p = await poolMeta(l.address).catch(() => null); // reuses the venue-gated reads; v2 pairs fall through below
    const read = (fn: 'token0' | 'token1' | 'factory') => meta.readContract({ address: getAddress(l.address), abi: POOL_ABI, functionName: fn }).then(v => String(v).toLowerCase(), (e: unknown) => { if (notAPool(e)) return undefined; throw e; });
    const [token0, token1, factory] = p?.token0 ? [p.token0.toLowerCase(), p.token1!.toLowerCase(), p.factory?.toLowerCase()] : [await read('token0'), await read('token1'), await read('factory')];
    m = token0 && token1 ? { token0, token1, v2FeeBps: topic === SWAP_TOPICS.v2 && factory ? V2_FEE_BPS[factory] : undefined } : undefined;
  }
  swapMetaCache.set(k, m);
  return m;
}

/** USD per whole token at the parent block: Chainlink for WETH/ETH/WBTC, pegs for USDC/USDT, else the tape's own pricing. */
async function tokenUsd(token: string, r: TapeRecord, parent: bigint): Promise<{ usd: number; decimals: number } | null> {
  const t = token.toLowerCase() === '0x0000000000000000000000000000000000000000' ? ETH_WETH : token.toLowerCase();
  const f = FLASH_TOKENS[t];
  if (f) return { usd: await feedUsd(f.feed, parent), decimals: f.decimals };
  const res = (r.pnl as { residuals?: Array<{ token: string; amount: number; usd: number | null }> }).residuals?.find(x => x.token.toLowerCase() === t && x.usd && x.amount);
  if (!res) return null;
  const decimals = Number(await meta.readContract({ address: getAddress(t), abi: ERC20_ABI, functionName: 'decimals' }));
  return { usd: res.usd! / res.amount, decimals };
}

async function replayRoute(r: TapeRecord, code: Hex): Promise<ReplayResult> {
  const receipt = await rd.getTransactionReceipt({ hash: r.txHash as Hex });
  const base = { schema: 'eth-shadow-replay/v1' as const, id: r.id, txHash: r.txHash, blockNumber: r.blockNumber, txIndex: r.txIndex, simulatedAt: new Date().toISOString(),
    winnerGrossUsd: r.pnl.grossUsd ?? null, winnerGas: Number(receipt.gasUsed) };
  const topics = new Set<string>(Object.values(SWAP_TOPICS));
  const swaps: DecodedSwap[] = [];
  let skipped = 0;
  const inferred: string[] = [];
  for (const [i, l] of receipt.logs.entries()) {
    const t = l.topics[0]?.toLowerCase();
    if (!t || !topics.has(t)) continue;
    const m = await swapMeta(t, l);
    const d = decodeSwapLog(l, m);
    if (!d) { skipped++; continue; }
    if (d.kind === 'v2' && d.v2FeeBps === undefined && m?.token0) {
      // v2 emits Sync then Swap from the same pair: the Sync holds the post-swap reserves
      const sync = receipt.logs.slice(0, i).reverse().find(x => x.address.toLowerCase() === l.address.toLowerCase() && x.topics[0]?.toLowerCase() === SYNC_TOPIC);
      const fee = sync ? inferV2FeeBps(d, sync.data, m.token0) : null;
      if (fee !== null) { d.v2FeeBps = fee; inferred.push(`${l.address.slice(0, 10)}=${fee}bps`); }
    }
    swaps.push(d);
  }
  const venues = swaps.map(x => x.kind).join('→');
  const plan = chainRoute(swaps, r.flash[0]?.token); // the winner's flash asset is the natural cycle start
  if ('error' in plan) {
    const other = [...new Set(r.flows.map(f => f.label ?? '').filter(x => /curve|balancer|AMM pool|fluid|pendle|maverick|dodo/i.test(x)))];
    return { ...base, verdict: 'NOT_LINEAR', reason: plan.error + (other.length ? `; legs also on ${other.join(', ')} (not in executor)` : '') + (skipped ? ` (${skipped} swap logs undecodable)` : ''), hops: swaps.length, venues, flashSource: null, ourProfitUsd: null, ratio: null, ourGas: null };
  }
  const ps = await simulateAtPosition(r.blockNumber, r.txIndex, code, [encodeRouteProbe(plan)]);
  const o = ps.probes[0]!;
  const ourGas = Number(BigInt(o.gasUsed));
  const d = decodeProbe(probeData(o), ROUTE_ABI as Abi);
  const common = { hops: swaps.length, venues, flashSource: plan.flashSource, ourGas };
  const fidelity = ps.winnerReplayOk === false ? ' ⚠ winner did not replay: state reconstruction suspect' : '';
  if ('error' in d) return { ...base, ...common, verdict: 'SIM_FAILED', reason: d.error + fidelity, ourProfitUsd: null, ratio: null };
  const px = await tokenUsd(plan.flashCurrency, r, ps.parent);
  const ourProfitUsd = px ? Number(d.profitRaw) / 10 ** px.decimals * px.usd : null;
  const v = replayVerdict(ourProfitUsd, base.winnerGrossUsd);
  const reason = `${inferred.length ? `[v2 fee inferred ${inferred.join(',')}] ` : ''}${swaps.length}-hop ${plan.hops.map(x => x.kind).join('→')}${plan.amountGap > 0.05 ? ` (amounts differ ${(plan.amountGap * 100).toFixed(0)}% from the winner's: they split or topped up)` : ''}, ${plan.flashSource} flash ${plan.flashAmount} of ${plan.flashCurrency.slice(0, 10)}: ours $${ourProfitUsd?.toFixed(2) ?? '?'} vs winner gross $${base.winnerGrossUsd?.toFixed(2) ?? '?'}, gas ${ourGas} vs ${base.winnerGas}${fidelity}`;
  return { ...base, ...common, verdict: v.verdict, ratio: v.ratio, ourProfitUsd, reason };
}

async function replayMain(): Promise<void> {
  const tape = new Map(readFileSync(FILES.tape, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as TapeRecord).map(r => [r.id, r]));
  const v4Rows = readFileSync(FILES.out, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as ShadowResult)
    .filter(x => /Uniswap v4/.test(x.reason) && (!TX || x.txHash.toLowerCase().startsWith(TX)))
    .map(x => tape.get(x.id)).filter((x): x is TapeRecord => !!x)
    .sort((a, b) => (b.pnl.netUsd ?? 0) - (a.pnl.netUsd ?? 0));
  console.log(`[eth-shadow] replay-route: ${v4Rows.length} pure-v4 winners${DRY ? ' [dry-run]' : ''}`);
  const code = await runtimeCode('EthereumRouteExecutor', [ETH_ADDR.uniV4PoolManager, ETH_ADDR.morpho, getAddress(ETH_WETH)]);
  const results: ReplayResult[] = [];
  for (const r of v4Rows) {
    let res: ReplayResult;
    try { res = await replayRoute(r, code); }
    catch (e) {
      if (process.env.DEBUG) console.error(e);
      const msg = String((e as Error & { shortMessage?: string }).shortMessage ?? (e as Error).message).split('\n')[0]!.slice(0, 200);
      res = { schema: 'eth-shadow-replay/v1', id: r.id, txHash: r.txHash, blockNumber: r.blockNumber, txIndex: r.txIndex, simulatedAt: new Date().toISOString(),
        verdict: 'SIM_FAILED', reason: `rpc: ${msg}`, hops: 0, venues: '', flashSource: null, winnerGrossUsd: r.pnl.grossUsd ?? null, ourProfitUsd: null, ratio: null, ourGas: null, winnerGas: null };
    }
    results.push(res);
    console.log(`  ${res.verdict.padEnd(10)} winner $${(r.pnl.netUsd ?? 0).toFixed(2).padStart(9)} ${r.txHash.slice(0, 12)} | ${res.reason}`);
    if (!DRY && !res.reason.startsWith('rpc:')) appendFileSync(FILES.replay, JSON.stringify(res) + '\n');
  }
  const match = results.filter(x => x.verdict === 'MATCH');
  const sumUsd = (xs: ReplayResult[]) => xs.reduce((a, x) => a + (x.winnerGrossUsd ?? 0), 0);
  console.log(`[eth-shadow] G1 (plan P2): ${match.length}/${results.length} MATCH within 10% (gate: >= 6/8) covering $${sumUsd(match).toFixed(2)} of $${sumUsd(results).toFixed(2)} winner gross -> ${match.length >= 6 ? 'PASS' : 'FAIL'}`);
}

/** End-to-end check of the simulate path on a pair that always exists (Uniswap v3 WETH/USDC 0.05% vs 0.3%). Writes nothing. */
async function selfTest(code: Hex): Promise<void> {
  const blockNumber = Number(await rd.getBlockNumber()) - 3;
  const pools = ['0x88e6A0c2dDD26FEEb64F039a2c41296FcB3f5640', '0x8ad599c3A0ff1De082011EFDDc58f1908eb6e6D8'];
  const fake = { id: 'self-test', txHash: '0xself-test', blockNumber, txIndex: 0, pnl: { netUsd: null },
    flows: pools.map(counterparty => ({ counterparty })) } as unknown as TapeRecord;
  const res = await shadow(fake, code);
  console.log(`[eth-shadow] self-test @${blockNumber}: ${res.verdict} | ${res.reason}`);
  for (const a of res.attempts) console.log(`  ${a.sizeTokens} ${res.flashSymbol} ${a.direction}: profit ${a.profitTokens ?? a.error} gas ${a.gasUsed} net $${a.netUsd?.toFixed(2) ?? '-'}`);
  if (res.verdict === 'SIM_ERROR' || res.attempts.some(a => a.gasUsed < 100_000)) process.exit(1); // swaps must actually run
}

async function main(): Promise<void> {
  if (argv.includes('--self-test')) return selfTest(await runtimeCode());
  if (argv.includes('--replay-route')) return replayMain();
  const done = new Set(existsSync(FILES.out) ? readFileSync(FILES.out, 'utf8').split('\n').filter(Boolean).map(l => (JSON.parse(l) as ShadowResult).id) : []);
  const rows = readFileSync(FILES.tape, 'utf8').split('\n').filter(Boolean).map(l => JSON.parse(l) as TapeRecord)
    .filter(r => r.chain === 'ethereum' && (r.strategy === 'cyclic-dex-arb' || r.strategy === 'dex-arb-unknown-venue') && (r.pnl.netUsd ?? 0) >= MIN_NET && !done.has(r.id) && (!TX || r.txHash.toLowerCase().startsWith(TX)))
    .sort((a, b) => (b.pnl.netUsd ?? 0) - (a.pnl.netUsd ?? 0))
    .slice(0, LIMIT);
  console.log(`[eth-shadow] ${rows.length} Ethereum DEX-arb winners to shadow (net >= $${MIN_NET}, ${done.size} already done)${DRY ? ' [dry-run]' : ''}`);
  if (!rows.length) return;
  const code = await runtimeCode();
  for (const r of rows) {
    let res: ShadowResult;
    try {
      res = await shadow(r, code);
    } catch (e) {
      if (process.env.DEBUG) console.error(e);
      const msg = String((e as Error & { shortMessage?: string }).shortMessage ?? (e as Error).message).split('\n')[0]!.slice(0, 200);
      res = { schema: 'eth-shadow/v1', id: r.id, txHash: r.txHash, blockNumber: r.blockNumber, txIndex: r.txIndex, simulatedAt: new Date().toISOString(),
        verdict: 'SIM_ERROR', reason: msg, winnerNetUsd: r.pnl.netUsd, winnerReplayOk: null, replayedTxs: 0, replayFailures: 0, flashSymbol: null, best: null, attempts: [] };
    }
    console.log(`  ${res.verdict.padEnd(17)} winner $${(r.pnl.netUsd ?? 0).toFixed(2).padStart(9)} ${r.txHash.slice(0, 12)} | ${res.reason}${res.winnerReplayOk === false ? ' | ⚠ winner did not replay: state reconstruction suspect' : ''}`);
    if (!DRY && res.verdict !== 'SIM_ERROR') appendFileSync(FILES.out, JSON.stringify(res) + '\n'); // errors are retried next run
  }
}

main().catch(e => { console.error('[eth-shadow] fatal:', (e as Error).message); process.exit(1); });
