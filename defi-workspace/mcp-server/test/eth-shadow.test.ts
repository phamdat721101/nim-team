import { test } from 'node:test';
import assert from 'node:assert/strict';
import { decodeFunctionData, encodeAbiParameters, encodeErrorResult, keccak256, toBytes, type Hex } from 'viem';
import {
  chainRoute, decodeProbe, decodeSwapLog, encodeRouteProbe, ETH_ADDR, ETH_WETH, EXECUTOR_ABI, ladderCalls, pairCandidates, replayVerdict, ROUTE_ABI, sameAsset,
  inferV2FeeBps, routeGapOf, summarize, SWAP_TOPICS, SYNC_TOPIC, unsupportedReason, VENUE_ENUM, type DecodedSwap, type PoolMeta, type ShadowAttempt,
} from '../src/strategy/eth-shadow.ts';

const WETH = '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2';
const USDC = '0xa0b86991c6218b36c1d19d4a2e9eb0ce3606eb48';
const PEPE = '0x6982508145454ce325ddbe47a25d4ec3d2311933';
const pool = (address: string, factory: string | null, token0: string, token1: string, fee: number): PoolMeta => ({ address, factory, token0, token1, fee });
const uni = (a: string, t0: string, t1: string, fee: number) => pool(a, ETH_ADDR.uniV3Factory, t0, t1, fee);
const cake = (a: string, t0: string, t1: string, fee: number) => pool(a, ETH_ADDR.pancakeV3Factory, t0, t1, fee);

test('eth-shadow: pairs two v3 pools on one flashable pair; ignores other venues and other pairs', () => {
  const pools = [
    uni('0xa', USDC, WETH, 500), cake('0xb', USDC, WETH, 100),
    pool('0xc', '0x5c69bee701ef814a2b6a3edd4b1652cb9cc5aa6f', USDC, WETH, 3000), // Uniswap v2 factory: not executable
    uni('0xd', WETH, PEPE, 3000),
  ];
  const c = pairCandidates(pools);
  assert.equal(c.length, 1);
  assert.equal(c[0]!.flashToken, USDC); // first flashable side of the pair
  assert.equal(c[0]!.target, WETH);
  assert.deepEqual([c[0]!.a.venue, c[0]!.b.venue], ['uniswap-v3', 'pancake-v3']);
  assert.equal(pairCandidates([uni('0xd', WETH, PEPE, 3000), uni('0xe', PEPE, WETH, 10000)])[0]!.flashToken, WETH);
});

test('eth-shadow: unsupported reason names the profit source (Fluid), then v4, then the v3 pool count', () => {
  assert.match(unsupportedReason([ETH_ADDR.uniV4PoolManager.toLowerCase()], []), /Uniswap v4/);
  assert.match(unsupportedReason([ETH_ADDR.uniV4PoolManager.toLowerCase(), ETH_ADDR.fluidLiquidity.toLowerCase()], []), /Fluid/, 'profit source beats route venue');
  assert.match(unsupportedReason(['0xa'], [uni('0xa', USDC, WETH, 500)]), /only 1 Uniswap\/Pancake v3/);
  assert.match(unsupportedReason(['0xa', '0xb'], [uni('0xa', WETH, PEPE, 500), uni('0xb', PEPE, '0x1', 500)]), /Morpho-flashable/);
});

test('eth-shadow: ladder encodes both directions with the executor venue enum and a never-met minProfit', () => {
  const [c] = pairCandidates([uni('0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640', USDC, WETH, 500), cake('0x1ac1a8feaaea1900c4166deeed0c11cc10669d36', USDC, WETH, 100)]);
  const calls = ladderCalls(c!);
  assert.equal(calls.length, 8);
  const d = decodeFunctionData({ abi: EXECUTOR_ABI, data: calls[0]!.data });
  const p = d.args[0];
  assert.equal(p.flashAmount, 2_000n * 10n ** 6n);
  assert.equal(p.minProfit, 1n << 255n);
  assert.deepEqual([p.legs[0]!.buyVenue, p.legs[0]!.sellVenue, p.legs[0]!.buyFee, p.legs[0]!.sellFee], [VENUE_ENUM['uniswap-v3'], VENUE_ENUM['pancake-v3'], 500, 100]);
  const back = decodeFunctionData({ abi: EXECUTOR_ABI, data: calls[4]!.data }).args[0];
  assert.deepEqual([back.legs[0]!.buyVenue, back.legs[0]!.sellVenue], [VENUE_ENUM['pancake-v3'], VENUE_ENUM['uniswap-v3']]);
});

test('eth-shadow: probe revert decodes profit; other reverts are errors', () => {
  const data = encodeErrorResult({ abi: EXECUTOR_ABI, errorName: 'InsufficientProfit', args: [1_234_567n, 1n << 255n] });
  assert.deepEqual(decodeProbe(data), { profitRaw: 1_234_567n });
  assert.deepEqual(decodeProbe(encodeErrorResult({ abi: EXECUTOR_ABI, errorName: 'UnsupportedVenue' })), { error: 'UnsupportedVenue' });
  assert.ok('error' in decodeProbe('0x' as Hex));
  assert.match((decodeProbe('0x08c379a0dead' as Hex) as { error: string }).error, /^revert 0x08c379a0/);
});

test('eth-shadow: summarize picks the best net; all failures are SIM_ERROR', () => {
  const a = (netUsd: number | null, error?: string): ShadowAttempt => ({ direction: 'd', sizeTokens: 1, profitTokens: netUsd, profitUsd: netUsd === null ? null : netUsd + 1, gasUsed: 1, gasUsd: 1, netUsd, error });
  assert.equal(summarize([a(-0.5), a(3.2), a(1)], 'WETH').verdict, 'WOULD_PROFIT');
  assert.equal(summarize([a(-0.5), a(3.2)], 'WETH').best!.netUsd, 3.2);
  assert.equal(summarize([a(-0.5)], 'WETH').verdict, 'NO_PROFIT');
  const e = summarize([a(null, 'SwapFailed')], 'WETH');
  assert.equal(e.verdict, 'SIM_ERROR');
  assert.match(e.reason, /SwapFailed/);
});

test('replay: swap topics are the keccak of the real event signatures', () => {
  assert.equal(SWAP_TOPICS.v2, keccak256(toBytes('Swap(address,uint256,uint256,uint256,uint256,address)')));
  assert.equal(SWAP_TOPICS.v3, keccak256(toBytes('Swap(address,address,int256,int256,uint160,uint128,int24)')));
  assert.equal(SWAP_TOPICS.pancakeV3, keccak256(toBytes('Swap(address,address,int256,int256,uint160,uint128,int24,uint128,uint128)')));
  assert.equal(SWAP_TOPICS.v4, keccak256(toBytes('Swap(bytes32,address,int128,int128,uint160,uint128,int24,uint24)')));
});

const NATIVE = '0x0000000000000000000000000000000000000000';
const USDT = '0xdac17f958d2ee523a2206206994597c13d831ec7';
const ethUsdc = { currency0: NATIVE, currency1: USDC, fee: 500, tickSpacing: 10, hooks: NATIVE };

test('replay: decodes v4 (swapper deltas), v3 (pool deltas) and v2 (in/out) directions', () => {
  // v4: swapper paid 2 ETH (amount0 = -2e18), got 3000 USDC
  const v4 = decodeSwapLog({ address: ETH_ADDR.uniV4PoolManager, topics: [SWAP_TOPICS.v4, '0x' + 'ab'.repeat(32), '0x' + '00'.repeat(32)],
    data: encodeAbiParameters([{ type: 'int128' }, { type: 'int128' }, { type: 'uint160' }, { type: 'uint128' }, { type: 'int24' }, { type: 'uint24' }], [-2n * 10n ** 18n, 3000n * 10n ** 6n, 1n, 1n, 0, 500]) }, { key: ethUsdc })!;
  assert.deepEqual([v4.kind, v4.tokenIn, v4.tokenOut, v4.amountIn, v4.amountOut], ['v4', NATIVE, USDC, 2n * 10n ** 18n, 3000n * 10n ** 6n]);
  // v3 USDC(token0)/WETH(token1): pool received 3000 USDC, paid 1 WETH
  const v3 = decodeSwapLog({ address: '0xpool', topics: [SWAP_TOPICS.v3, '0x', '0x'],
    data: encodeAbiParameters([{ type: 'int256' }, { type: 'int256' }, { type: 'uint160' }, { type: 'uint128' }, { type: 'int24' }], [3000n * 10n ** 6n, -(10n ** 18n), 1n, 1n, 0]) }, { token0: USDC, token1: WETH })!;
  assert.deepEqual([v3.tokenIn, v3.tokenOut, v3.amountIn, v3.amountOut], [USDC, WETH, 3000n * 10n ** 6n, 10n ** 18n]);
  // v2: amount1In (WETH) -> amount0Out (USDC)
  const v2 = decodeSwapLog({ address: '0xpair', topics: [SWAP_TOPICS.v2, '0x', '0x'],
    data: encodeAbiParameters([{ type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }, { type: 'uint256' }], [0n, 10n ** 18n, 2990n * 10n ** 6n, 0n]) }, { token0: USDC, token1: WETH, v2FeeBps: 30 })!;
  assert.deepEqual([v2.tokenIn, v2.tokenOut, v2.amountIn, v2.amountOut, v2.v2FeeBps], [WETH, USDC, 10n ** 18n, 2990n * 10n ** 6n, 30]);
  assert.equal(decodeSwapLog({ address: '0x', topics: ['0xdead'], data: '0x' }, { token0: USDC, token1: WETH }), null);
});

test('replay: chains a linear cycle (ETH == WETH), picks the flash source, and rejects splits', () => {
  const s = (kind: DecodedSwap['kind'], tokenIn: string, tokenOut: string, amountIn = 1n, extra: Partial<DecodedSwap> = {}): DecodedSwap =>
    ({ kind, pool: '0x' + '11'.repeat(20), tokenIn, tokenOut, amountIn, amountOut: 1n, ...extra });
  assert.ok(sameAsset(NATIVE, ETH_WETH));
  const ok = chainRoute([s('v4', USDC, NATIVE, 5n, { key: ethUsdc }), s('v3', WETH, USDT), s('v4', USDT, USDC, 1n, { key: ethUsdc })]);
  assert.ok(!('error' in ok));
  assert.deepEqual([ok.flashSource, ok.flashCurrency, ok.flashAmount], ['V4', USDC, 5n]);
  const morpho = chainRoute([s('v3', WETH, USDC, 7n), s('v4', USDC, NATIVE, 1n, { key: ethUsdc })]);
  assert.deepEqual(['error' in morpho ? null : morpho.flashSource, 'error' in morpho ? null : morpho.flashCurrency], ['MORPHO', WETH]);
  // logs in nested (reversed) order still chain: USDT->USDC logged before USDC->WETH and WETH->USDT
  const nested = chainRoute([s('v3', USDT, USDC, 100n, { amountOut: 101n }), s('v3', USDC, WETH, 101n, { amountOut: 5n }), s('v3', WETH, USDT, 5n, { amountOut: 102n })], USDT);
  assert.ok(!('error' in nested));
  assert.deepEqual(nested.hops.map(h => h.tokenIn), [USDT, USDC, WETH]);
  assert.equal(nested.amountGap, 0);
  assert.match((chainRoute([s('v3', USDC, WETH), s('v3', USDT, USDC)]) as { error: string }).error, /no ordering/);
  assert.match((chainRoute([s('v3', USDC, WETH)]) as { error: string }).error, /no ordering/);
  assert.match((chainRoute([s('v2', USDC, WETH), s('v3', WETH, USDC)]) as { error: string }).error, /unknown fee/);
});

test('replay: route probe encodes the executor struct; verdict bands', () => {
  const plan = chainRoute([
    { kind: 'v4', pool: '0xid', key: ethUsdc, tokenIn: USDC, tokenOut: NATIVE, amountIn: 10n, amountOut: 1n },
    { kind: 'v3', pool: '0x88e6a0c2ddd26feeb64f039a2c41296fcb3f5640', tokenIn: WETH, tokenOut: USDC, amountIn: 1n, amountOut: 11n },
  ]);
  assert.ok(!('error' in plan));
  const r = decodeFunctionData({ abi: ROUTE_ABI, data: encodeRouteProbe(plan) }).args[0];
  assert.equal(r.flashSource, 0);
  assert.equal(r.minProfit, 1n << 255n);
  assert.deepEqual(r.hops.map(h => h.kind), [2, 1]);
  assert.equal(r.hops[0]!.key.fee, 500);
  const err = encodeErrorResult({ abi: ROUTE_ABI, errorName: 'PartialFill', args: [3n] });
  assert.deepEqual(decodeProbe(err, ROUTE_ABI), { error: 'PartialFill(3)' });
  assert.equal(replayVerdict(95, 100).verdict, 'MATCH');
  assert.equal(replayVerdict(50, 100).verdict, 'PARTIAL');
  assert.equal(replayVerdict(0, 100).verdict, 'NO_PROFIT');
  assert.equal(replayVerdict(null, 100).verdict, 'SIM_FAILED');
});

test('replay: infers an unknown v2 fork fee from its own Swap + Sync', () => {
  assert.equal(SYNC_TOPIC, keccak256(toBytes('Sync(uint112,uint112)')));
  // pre reserves 1000e18 / 2_000_000e6, 1e18 in at 0.25% fee
  const rIn = 1000n * 10n ** 18n, rOut = 2_000_000n * 10n ** 6n, amtIn = 10n ** 18n;
  const effIn = amtIn * 9975n;
  const out = (effIn * rOut) / (rIn * 10000n + effIn);
  const swap: DecodedSwap = { kind: 'v2', pool: '0xpair', tokenIn: WETH, tokenOut: USDC, amountIn: amtIn, amountOut: out };
  // token0 = USDC (lower address): post reserves (USDC, WETH)
  const sync = encodeAbiParameters([{ type: 'uint112' }, { type: 'uint112' }], [rOut - out, rIn + amtIn]);
  assert.equal(inferV2FeeBps(swap, sync, USDC), 25);
  assert.equal(inferV2FeeBps({ ...swap, amountIn: 0n }, sync, USDC), null);
});

test('eth-shadow: a sub-pair NO_PROFIT on a Fluid/v4/self-exit route is UNSUPPORTED_ROUTE (2026-12-14 0xf08dc784)', () => {
  const a = (netUsd: number): ShadowAttempt => ({ direction: 'buy x -> sell y', sizeTokens: 2000, profitTokens: 0, profitUsd: 0, gasUsed: 1, gasUsd: -netUsd, netUsd });
  const gap = routeGapOf([ETH_ADDR.fluidLiquidity.toLowerCase(), '0xpool'], []);
  assert.ok(gap && /Fluid/.test(gap));
  assert.equal(routeGapOf(['0xpool', '0xpool2'], []), null);
  assert.ok(/own position/.test(routeGapOf(['0xpool'], [], ['Fluid vault 0x0c8c77b7 NFT #20230 withdrew collateral'])!));
  const s = summarize([a(-0.66)], 'USDC', gap);
  assert.equal(s.verdict, 'UNSUPPORTED_ROUTE'); assert.ok(s.reason.includes('-0.66'));
  assert.equal(summarize([a(3)], 'USDC', gap).verdict, 'WOULD_PROFIT', 'a profitable sub-pair is still real');
  assert.equal(summarize([a(-0.66)], 'USDC').verdict, 'NO_PROFIT');
});
