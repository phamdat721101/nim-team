// Ethereum shadow lane: would OUR executor have captured the dislocation a competitor took? Pure helpers only;
// scripts/eth-shadow.ts does the IO (archive eth_simulateV1 at the winner's position in its block).
//
// Method: replay the block's earlier transactions, then call EthereumMultiSplitFlashExecutor (injected by state
// override, never deployed) with minProfit = 2^255. The executor always reverts with
// InsufficientProfit(actualProfit, min), which reports the exact flash-token profit without sending anything.
import { decodeErrorResult, encodeFunctionData, getAddress, parseAbi, type Abi, type Address, type Hex } from 'viem';

export const ETH_ADDR = {
  morpho: getAddress('0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb'),
  uniV3Factory: getAddress('0x1F98431c8aD98523631AE4a59f267346ea31F984'),
  pancakeV3Factory: getAddress('0x0BFbCF9fa4f9C56B0F40a671Ad40E0805A091865'),
  uniV4PoolManager: getAddress('0x000000000004444c5dc75cB358380D2e3dE08A90'),
  fluidLiquidity: getAddress('0x52Aa899454998Be5b000Ad077a46Bbe360F4e497'),
  clEthUsd: getAddress('0x5f4eC3Df9cbd43714FE2740f5E3616155c5b8419'),
  clBtcUsd: getAddress('0xF4030086522a5bEEa4988F8cA5B36dbC97BeE88c'),
} as const;

export type UsdFeed = 'one' | 'eth' | 'btc';
/** Tokens Morpho Blue can flash on Ethereum, with a size ladder in whole tokens (~$2k .. ~$250k). */
export const FLASH_TOKENS: Record<string, { symbol: string; decimals: number; feed: UsdFeed; ladder: number[] }> = {
  '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2': { symbol: 'WETH', decimals: 18, feed: 'eth', ladder: [1, 5, 20, 80] },
  '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48': { symbol: 'USDC', decimals: 6, feed: 'one', ladder: [2_000, 10_000, 50_000, 250_000] },
  '0xdac17f958d2ee523a2206206994597c13d831ec7': { symbol: 'USDT', decimals: 6, feed: 'one', ladder: [2_000, 10_000, 50_000, 250_000] },
  '0x2260fac5e5542a773aa44fbcfed7d193ff2dc599': { symbol: 'WBTC', decimals: 8, feed: 'btc', ladder: [0.02, 0.1, 0.5, 2] },
};

export type Venue = 'uniswap-v3' | 'pancake-v3';
/** DexVenue enum of EthereumMultiSplitFlashExecutor (slot 1 is reserved on Ethereum). */
export const VENUE_ENUM: Record<Venue, number> = { 'pancake-v3': 0, 'uniswap-v3': 2 };

export interface PoolMeta { address: string; factory: string | null; token0: string | null; token1: string | null; fee: number | null }

export function venueOf(factory: string | null): Venue | null {
  const f = factory?.toLowerCase();
  if (f === ETH_ADDR.uniV3Factory.toLowerCase()) return 'uniswap-v3';
  if (f === ETH_ADDR.pancakeV3Factory.toLowerCase()) return 'pancake-v3';
  return null;
}

export interface PairCandidate { flashToken: string; target: string; a: PoolMeta & { venue: Venue }; b: PoolMeta & { venue: Venue } }

/**
 * Two supported v3 pools on the same token pair, with a Morpho-flashable side. The executor's pair route is
 * buy-on-one / sell-on-the-other, so a multi-hop or v4 winner yields no candidate (reported as unsupported).
 */
export function pairCandidates(pools: PoolMeta[], max = 3): PairCandidate[] {
  const ok = pools.flatMap(p => {
    const venue = venueOf(p.factory);
    return venue && p.token0 && p.token1 && p.fee !== null ? [{ ...p, venue, token0: p.token0.toLowerCase(), token1: p.token1.toLowerCase() }] : [];
  });
  const out: PairCandidate[] = [];
  for (let i = 0; i < ok.length; i++) {
    for (let j = i + 1; j < ok.length; j++) {
      const a = ok[i]!, b = ok[j]!;
      if (a.address.toLowerCase() === b.address.toLowerCase()) continue;
      if (new Set([a.token0, a.token1, b.token0, b.token1]).size !== 2) continue;
      const flash = [a.token0, a.token1].find(t => FLASH_TOKENS[t]);
      if (!flash) continue;
      out.push({ flashToken: flash, target: flash === a.token0 ? a.token1 : a.token0, a, b });
      if (out.length >= max) return out;
    }
  }
  return out;
}

/** Why no candidate could be formed, in operator terms. The profit source is named before the route venue. */
export function unsupportedReason(counterparties: string[], pools: PoolMeta[]): string {
  const has = (a: string) => counterparties.some(c => c.toLowerCase() === a.toLowerCase());
  // Fluid vault operate() rows look like a cyclic arb on the tape. The $13,472 "v4" row (2026-12-11) was the owner closing
  // its own position #20237 with a flash loan (operate(nft, min, min, self)): withdrawn equity, not a missed opportunity.
  if (has(ETH_ADDR.fluidLiquidity)) return 'profit source is a Fluid vault/DEX position, not a DEX-pair gap: check the position NFT owner (a self-close is not an opportunity)';
  if (has(ETH_ADDR.uniV4PoolManager)) return 'route uses Uniswap v4 (executor has no v4 path)';
  const v3 = pools.filter(p => venueOf(p.factory));
  if (v3.length < 2) return `only ${v3.length} Uniswap/Pancake v3 pool(s) in the route; other venues are not executable by our pair executor`;
  return 'v3 pools in the route do not share a pair with a Morpho-flashable token (WETH/USDC/USDT/WBTC)';
}

export const EXECUTOR_ABI = parseAbi([
  'struct SplitPairLeg { address targetToken; uint256 amountIn; uint8 buyVenue; uint8 sellVenue; uint24 buyFee; uint24 sellFee; }',
  'struct MultiSplitPairParams { address flashToken; uint256 flashAmount; uint256 minProfit; SplitPairLeg[] legs; }',
  'function executeMultiSplitPairArbitrage(MultiSplitPairParams params)',
  'error InsufficientProfit(uint256 actualProfit, uint256 minRequired)',
  'error SwapFailed(uint256 legIndex)',
  'error UnsupportedVenue()',
]);
const MIN_PROFIT_PROBE = 1n << 255n;

export interface LadderCall { direction: string; sizeTokens: number; data: Hex }

/** Both directions x every ladder size; amounts in raw flash-token units. */
export function ladderCalls(c: PairCandidate): LadderCall[] {
  const meta = FLASH_TOKENS[c.flashToken]!;
  const out: LadderCall[] = [];
  for (const [buy, sell] of [[c.a, c.b], [c.b, c.a]] as const) {
    for (const size of meta.ladder) {
      const raw = BigInt(Math.round(size * 10 ** Math.min(meta.decimals, 8))) * 10n ** BigInt(Math.max(0, meta.decimals - 8));
      out.push({
        direction: `buy ${buy.venue}/${buy.fee} ${buy.address.slice(0, 10)} → sell ${sell.venue}/${sell.fee} ${sell.address.slice(0, 10)}`,
        sizeTokens: size,
        data: encodeFunctionData({
          abi: EXECUTOR_ABI, functionName: 'executeMultiSplitPairArbitrage',
          args: [{ flashToken: getAddress(c.flashToken), flashAmount: raw, minProfit: MIN_PROFIT_PROBE,
            legs: [{ targetToken: getAddress(c.target), amountIn: raw, buyVenue: VENUE_ENUM[buy.venue], sellVenue: VENUE_ENUM[sell.venue], buyFee: buy.fee!, sellFee: sell.fee! }] }],
        }),
      });
    }
  }
  return out;
}

/** Profit (raw flash-token units) from the probe's revert, or the reason it failed before reaching the check. */
export function decodeProbe(returnData: Hex | undefined, abi: Abi = EXECUTOR_ABI): { profitRaw: bigint } | { error: string } {
  if (!returnData || returnData === '0x') return { error: 'reverted without data (swap or flash failed)' };
  try {
    const e = decodeErrorResult({ abi, data: returnData });
    if (e.errorName === 'InsufficientProfit') return { profitRaw: (e.args as readonly bigint[])[0]! };
    return { error: `${e.errorName}${e.args?.length ? `(${(e.args as readonly unknown[]).join(',')})` : ''}` };
  } catch {
    return { error: `revert ${returnData.slice(0, 10)}` };
  }
}

export interface ShadowAttempt { direction: string; sizeTokens: number; profitTokens: number | null; profitUsd: number | null; gasUsed: number; gasUsd: number | null; netUsd: number | null; error?: string }
export interface ShadowResult {
  schema: 'eth-shadow/v1'; id: string; txHash: string; blockNumber: number; txIndex: number; simulatedAt: string;
  verdict: 'WOULD_PROFIT' | 'NO_PROFIT' | 'UNSUPPORTED_ROUTE' | 'SIM_ERROR';
  reason: string; winnerNetUsd: number | null; winnerReplayOk: boolean | null; replayedTxs: number; replayFailures: number;
  flashSymbol: string | null; best: ShadowAttempt | null; attempts: ShadowAttempt[];
}

/** Picks the best net attempt and writes the operator-facing reason. */
/**
 * Why the winner's route is beyond our pair executor even though a v3 sub-pair could be probed, or null. A NO_PROFIT on
 * that sub-pair is not a market verdict on the winner (2026-12-14: the $10,997 Fluid vault close 0xf08dc784 read NO_PROFIT).
 */
export function routeGapOf(counterparties: string[], pools: PoolMeta[], selfPosition?: string[]): string | null {
  if (selfPosition?.length) return 'trader exited its own position (' + selfPosition.join('; ') + '): released equity, not an opportunity';
  const has = (a: string) => counterparties.some(c => c.toLowerCase() === a.toLowerCase());
  return has(ETH_ADDR.fluidLiquidity) || has(ETH_ADDR.uniV4PoolManager) ? unsupportedReason(counterparties, pools) : null;
}

export function summarize(attempts: ShadowAttempt[], flashSymbol: string, routeGap: string | null = null): Pick<ShadowResult, 'verdict' | 'reason' | 'best'> {
  const priced = attempts.filter(a => a.netUsd !== null);
  const best = priced.length ? priced.reduce((x, y) => (y.netUsd! > x.netUsd! ? y : x)) : null;
  if (!best) {
    const err = attempts.find(a => a.error)?.error ?? 'no attempt priced';
    return { verdict: 'SIM_ERROR', reason: `every probe failed: ${err}`, best: null };
  }
  const usd = (n: number) => `$${n.toFixed(2)}`;
  if (best.netUsd! > 0) {
    return { verdict: 'WOULD_PROFIT', reason: `our executor nets ${usd(best.netUsd!)} (${usd(best.profitUsd!)} − ${usd(best.gasUsd!)} gas) flashing ${best.sizeTokens} ${flashSymbol}: ${best.direction}`, best };
  }
  const probe = `best probe ${usd(best.netUsd!)} after gas (${best.sizeTokens} ${flashSymbol}, ${best.direction})`;
  if (routeGap) return { verdict: 'UNSUPPORTED_ROUTE', reason: `${routeGap}; our v3 sub-pair ${probe}`, best };
  return { verdict: 'NO_PROFIT', reason: probe, best };
}

// ---------------------------------------------------------------------------------------------------------------
// P2 route replay (plan: research/all-defi-protocol/2026-12-11-ethereum-v4-route-executor-plan/01-plan.md).
// Turn a winner's swap logs into one linear EthereumRouteExecutor route, then probe it at the winner's position.

export const ETH_WETH = '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2';
const NATIVE = '0x0000000000000000000000000000000000000000';
/** Native ETH and WETH are the same asset for route chaining; the executor wraps/unwraps between hops. */
export const sameAsset = (a: string, b: string, weth: string = ETH_WETH) => {
  const n = (x: string) => (x.toLowerCase() === NATIVE ? weth.toLowerCase() : x.toLowerCase());
  return n(a) === n(b);
};

const sameAssetOn = sameAsset;

export const SWAP_TOPICS = {
  v2: '0xd78ad95fa46c994b6551d0da85fc275fe613ce37657fb8d5e3d130840159d822', // Swap(address,uint256,uint256,uint256,uint256,address)
  v3: '0xc42079f94a6350d7e6235f29174924f928cc2ac818eb64fed8004e115fbcca67', // Swap(address,address,int256,int256,uint160,uint128,int24)
  pancakeV3: '0x19b47279256b2a23a1665c810c8d55a1758940ee09377d4f8d26497a3577dc83', // + uint128 protocolFeesToken0/1
  v4: '0x40e9cecb9f5f1f1c5b9c97dec2917b7ee92e57ba5563708daca94dd84ad7112f', // Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)
} as const;

export const SYNC_TOPIC = '0x1c411e9a96e071241c2f21f7726b17ae89e3cab4c78be50e062b03a9fffbbad1'; // Sync(uint112,uint112)

/**
 * Fee of an unknown v2 fork, measured from the winner's own swap: the pair's Sync right after the Swap holds the
 * post-swap reserves, so pre = post ∓ amounts and out = in·(1−f)·rOut / (rIn + in·(1−f)) gives f. Whole bps in
 * [0, 100], else null (not a constant-product pair, or a fee on output we can't model).
 */
export function inferV2FeeBps(swap: DecodedSwap, syncData: string, token0: string): number | null {
  const post0 = word(syncData, 0), post1 = word(syncData, 1);
  const inIs0 = swap.tokenIn.toLowerCase() === token0.toLowerCase();
  const rIn = (inIs0 ? post0 : post1) - swap.amountIn, rOut = (inIs0 ? post1 : post0) + swap.amountOut;
  if (rIn <= 0n || rOut <= swap.amountOut || swap.amountIn === 0n) return null;
  const effIn = Number(swap.amountOut * rIn) / Number(rOut - swap.amountOut); // in·(1−f)
  const bps = Math.round((1 - effIn / Number(swap.amountIn)) * 10_000);
  return bps >= 0 && bps <= 100 ? bps : null;
}

export interface PoolKeyT { currency0: string; currency1: string; fee: number; tickSpacing: number; hooks: string }
export interface DecodedSwap { kind: 'v2' | 'v3' | 'v4'; pool: string; key?: PoolKeyT; tokenIn: string; tokenOut: string; amountIn: bigint; amountOut: bigint; v2FeeBps?: number }
export interface LogLike { address: string; topics: readonly string[]; data: string }
/** token0/token1 of a v2/v3 pool, or the PoolKey of a v4 pool id; fee only for v2 forks we know. */
export interface SwapMeta { token0?: string; token1?: string; key?: PoolKeyT; v2FeeBps?: number }

const word = (data: string, i: number) => BigInt('0x' + data.slice(2 + i * 64, 2 + (i + 1) * 64));
const int = (w: bigint, bits: number) => BigInt.asIntN(bits, w);

/** One swap log -> direction and amounts. Returns null for logs that are not a known swap event. */
export function decodeSwapLog(l: LogLike, m: SwapMeta | undefined): DecodedSwap | null {
  const t = l.topics[0]?.toLowerCase();
  if (t === SWAP_TOPICS.v4) {
    if (!m?.key) return null;
    const a0 = int(word(l.data, 0), 128), a1 = int(word(l.data, 1), 128); // swapper's deltas: negative = paid in
    const zeroForOne = a0 < 0n;
    return { kind: 'v4', pool: l.topics[1]!.toLowerCase(), key: m.key,
      tokenIn: zeroForOne ? m.key.currency0 : m.key.currency1, tokenOut: zeroForOne ? m.key.currency1 : m.key.currency0,
      amountIn: zeroForOne ? -a0 : -a1, amountOut: zeroForOne ? a1 : a0 };
  }
  if (!m?.token0 || !m.token1) return null;
  if (t === SWAP_TOPICS.v3 || t === SWAP_TOPICS.pancakeV3) {
    const a0 = int(word(l.data, 0), 256), a1 = int(word(l.data, 1), 256); // pool's deltas: positive = received
    const zeroForOne = a0 > 0n;
    return { kind: 'v3', pool: l.address.toLowerCase(), tokenIn: zeroForOne ? m.token0 : m.token1, tokenOut: zeroForOne ? m.token1 : m.token0,
      amountIn: zeroForOne ? a0 : a1, amountOut: zeroForOne ? -a1 : -a0 };
  }
  if (t === SWAP_TOPICS.v2) {
    const [in0, in1, out0, out1] = [0, 1, 2, 3].map(i => word(l.data, i));
    const zeroForOne = in0! > 0n;
    return { kind: 'v2', pool: l.address.toLowerCase(), tokenIn: zeroForOne ? m.token0 : m.token1, tokenOut: zeroForOne ? m.token1 : m.token0,
      amountIn: zeroForOne ? in0! : in1!, amountOut: zeroForOne ? out1! : out0!, v2FeeBps: m.v2FeeBps };
  }
  return null;
}

/** amountGap: summed relative mismatch between each hop's output and the next hop's input in the winner's own amounts (0 = exact chain). */
export interface RoutePlan { flashSource: 'V4' | 'MORPHO'; flashCurrency: string; flashAmount: bigint; hops: DecodedSwap[]; amountGap: number }

/**
 * The winner's swaps as one linear cycle: each hop spends the previous hop's whole output and the last hop returns
 * the first hop's input asset. Log order is NOT execution order (bots nest the next swap inside a v3/v4 callback, so
 * logs come out reversed), so the hops are ordered by token chaining, preferring the order whose amounts chain most
 * closely. Splits, parallel legs and multiple cycles do not fit and are reported, not forced.
 */
export function chainRoute(swaps: DecodedSwap[], startAsset?: string, weth: string = ETH_WETH): RoutePlan | { error: string } {
  const sameAsset = (a: string, b: string) => sameAssetOn(a, b, weth);
  if (!swaps.length) return { error: 'no decodable swaps (venues outside v2/v3/v4)' };
  if (swaps.length > 9) return { error: `${swaps.length} swaps: too many to order` };
  const v2Unknown = swaps.findIndex(s => s.kind === 'v2' && s.v2FeeBps === undefined);
  if (v2Unknown >= 0) return { error: `swap ${v2Unknown} is on a v2 fork with an unknown fee` };
  const gap = (out: bigint, inn: bigint) => (out === 0n ? 1 : Math.abs(Number(inn - out)) / Number(out));
  let best: { order: number[]; score: number } | null = null;
  const used = new Array(swaps.length).fill(false);
  const order: number[] = [];
  const walk = (score: number) => {
    if (best && score >= best.score) return;
    if (order.length === swaps.length) {
      const f = swaps[order[0]!]!, l = swaps[order[order.length - 1]!]!;
      if (sameAsset(f.tokenIn, l.tokenOut)) best = { order: [...order], score };
      return;
    }
    const prev = order.length ? swaps[order[order.length - 1]!]! : null;
    for (let i = 0; i < swaps.length; i++) {
      if (used[i]) continue;
      const s = swaps[i]!;
      if (prev ? !sameAsset(s.tokenIn, prev.tokenOut) : (startAsset && !sameAsset(s.tokenIn, startAsset))) continue;
      used[i] = true; order.push(i);
      walk(score + (prev ? gap(prev.amountOut, s.amountIn) : 0));
      used[i] = false; order.pop();
    }
  };
  walk(0);
  if (!best) {
    const tokens = new Set(swaps.flatMap(s => [s.tokenIn, s.tokenOut]).map(t => (sameAsset(t, weth) ? weth.toLowerCase() : t.toLowerCase())));
    return { error: `no ordering of the ${swaps.length} v2/v3/v4 swaps forms one cycle over ${tokens.size} assets (split, multi-cycle, or a leg on another venue)` };
  }
  const b = best as { order: number[]; score: number };
  const hops = b.order.map(i => swaps[i]!);
  const first = hops[0]!;
  const plan = { flashCurrency: first.tokenIn.toLowerCase(), flashAmount: first.amountIn, hops, amountGap: b.score };
  // v4 flash needs no take when the first hop is v4 (its input delta is the debt); otherwise borrow the ERC20 from Morpho.
  if (first.kind === 'v4') return { flashSource: 'V4', ...plan };
  return { flashSource: 'MORPHO', ...plan, flashCurrency: plan.flashCurrency === NATIVE ? weth.toLowerCase() : plan.flashCurrency };
}

export const ROUTE_ABI = parseAbi([
  'struct PoolKey { address currency0; address currency1; uint24 fee; int24 tickSpacing; address hooks; }',
  'struct Hop { uint8 kind; address pool; PoolKey key; address tokenIn; address tokenOut; uint16 v2FeeBps; bytes hookData; }',
  'struct Route { uint8 flashSource; address flashCurrency; uint256 flashAmount; uint256 minProfit; Hop[] hops; }',
  'function execute(Route r) returns (uint256)',
  'error InsufficientProfit(uint256 actualProfit, uint256 minRequired)',
  'error TokenMismatch(uint256 hopIndex)',
  'error PartialFill(uint256 hopIndex)',
  'error RouteNotCyclic()',
  'error EmptyRoute()',
  'error Unauthorized()',
  'error TransferFailed()',
]);
const KIND = { v2: 0, v3: 1, v4: 2 } as const;
const ZERO_KEY = { currency0: NATIVE, currency1: NATIVE, fee: 0, tickSpacing: 0, hooks: NATIVE };

/** execute(route) with minProfit = 2^255: the executor always reverts InsufficientProfit(actualProfit, …). */
export function encodeRouteProbe(p: RoutePlan): Hex {
  return encodeFunctionData({
    abi: ROUTE_ABI, functionName: 'execute',
    args: [{
      flashSource: p.flashSource === 'V4' ? 0 : 1, flashCurrency: getAddress(p.flashCurrency), flashAmount: p.flashAmount, minProfit: MIN_PROFIT_PROBE,
      hops: p.hops.map(h => {
        const k = h.key ?? ZERO_KEY;
        return {
          kind: KIND[h.kind], pool: getAddress(h.kind === 'v4' ? NATIVE : h.pool),
          key: { currency0: getAddress(k.currency0), currency1: getAddress(k.currency1), fee: k.fee, tickSpacing: k.tickSpacing, hooks: getAddress(k.hooks) },
          tokenIn: getAddress(h.tokenIn), tokenOut: getAddress(h.tokenOut), v2FeeBps: h.v2FeeBps ?? 0, hookData: '0x' as Hex,
        };
      }),
    }],
  });
}

export interface ReplayResult {
  schema: 'eth-shadow-replay/v1'; id: string; txHash: string; blockNumber: number; txIndex: number; simulatedAt: string;
  verdict: 'MATCH' | 'PARTIAL' | 'NO_PROFIT' | 'NOT_LINEAR' | 'SIM_FAILED';
  reason: string; hops: number; venues: string; flashSource: string | null;
  winnerGrossUsd: number | null; ourProfitUsd: number | null; ratio: number | null; ourGas: number | null; winnerGas: number | null;
}

/** G1 classification: MATCH within 10% of the winner's gross. */
export function replayVerdict(ourProfitUsd: number | null, winnerGrossUsd: number | null): { verdict: ReplayResult['verdict']; ratio: number | null } {
  if (ourProfitUsd === null || winnerGrossUsd === null || winnerGrossUsd <= 0) return { verdict: 'SIM_FAILED', ratio: null };
  const ratio = ourProfitUsd / winnerGrossUsd;
  if (ourProfitUsd <= 0) return { verdict: 'NO_PROFIT', ratio };
  return { verdict: Math.abs(ratio - 1) <= 0.10 ? 'MATCH' : 'PARTIAL', ratio };
}
