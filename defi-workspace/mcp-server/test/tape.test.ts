import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  aggregateTape, buildRecord, engineGapOf, extractFlowFacts, nativeFlowsFromTrace, priceResiduals, shouldStore, validateExplanation, validateRecord,
  type FlowFacts, type TapeChain, type TapeTxInput, type TokenBook,
} from '../src/strategy/tape.ts';
import { diagnoseMiss, missPrompt } from '../src/strategy/miss.ts';

// Golden transactions decoded by hand in research/all-defi-protocol/2026-12-09-market-profit-tape-dashboard/01-live-onchain-analysis.md
const FIX = join(import.meta.dirname, 'fixtures', 'tape');
const ETH_USD = 1412.19;
const SUSDE_USD = 1.2624; // 60,000 sUSDe burned for 75,746.776 USDe inside the redemption fixture
const WETH: Record<TapeChain, string> = { ethereum: '0xc02aaa39b223fe8d0a0e5c4f27ead9083c756cc2', base: '0x4200000000000000000000000000000000000006', arbitrum: '0x82af49447d8a07e3bd95bd0d56f35241523fbab1' };
const PRICES: Record<string, [number, string]> = {
  WETH: [ETH_USD, 'chainlink:ETH/USD'], USDC: [1, 'peg:1'], USDT: [1, 'peg:1'], USDe: [1, 'peg:1'], sUSDe: [SUSDE_USD, 'erc4626:USDe'],
};

interface Fixture { chain: TapeChain; hash: string; from: string; to: string; input: string; value: string; blockNumber: number; transactionIndex: number; timestamp: number;
  gasUsed: string; effectiveGasPrice: string; l1Fee: string; logs: { address: string; topics: string[]; data: string }[]; tokens: Record<string, { symbol: string; decimals: number }>;
  trace?: Parameters<typeof nativeFlowsFromTrace>[0] }

function load(name: string): { tx: TapeTxInput; book: TokenBook; fx: Fixture } {
  const fx = JSON.parse(readFileSync(join(FIX, `${name}.json`), 'utf8')) as Fixture;
  const book: TokenBook = { native: { symbol: 'ETH', decimals: 18, usd: ETH_USD, priceSource: 'chainlink:ETH/USD' } };
  for (const [addr, m] of Object.entries(fx.tokens)) {
    const p = PRICES[m.symbol];
    book[addr] = p ? { ...m, usd: p[0], priceSource: p[1] } : { ...m };
  }
  const tx: TapeTxInput = {
    chain: fx.chain, hash: fx.hash, from: fx.from, to: fx.to, selector: fx.input, valueWei: BigInt(fx.value), blockNumber: fx.blockNumber,
    txIndex: fx.transactionIndex, timestamp: fx.timestamp, gasCostWei: BigInt(fx.gasUsed) * BigInt(fx.effectiveGasPrice) + BigInt(fx.l1Fee), logs: fx.logs,
  };
  return { tx, book, fx };
}
const facts = (name: string) => { const { tx, book } = load(name); return { f: extractFlowFacts(tx, book, WETH[tx.chain]), tx }; };
const residual = (f: FlowFacts, sym: string) => f.residuals.find(r => r.symbol === sym)?.amount ?? 0;
const near = (a: number, b: number, tol: number, what: string) => assert.ok(Math.abs(a - b) <= tol, `${what}: ${a} vs ${b}`);
const meta = (tx: TapeTxInput, nowMs = tx.timestamp * 1000 + 60_000) =>
  ({ blockNumber: tx.blockNumber, txIndex: tx.txIndex, timestamp: tx.timestamp, runId: 'test', window: '1h', nowMs,
     laneState: { timestamp: new Date(nowMs).toISOString(), lanes: { dexArb: { status: 'ARMED_LIVE' }, uniswapX: { status: 'ARMED_LIVE' }, evm: { status: 'ARMED_LIVE' } } } });

test('tape: cyclic arb (Ethereum 0x66fb…) keeps 0.008606 WETH from a free Morpho flash, unlabeled venue → provisional', () => {
  const { f, tx } = facts('cyclic-arb-eth');
  near(residual(f, 'WETH'), 0.008606, 2e-6, 'WETH residual');
  assert.equal(f.flash.length, 1);
  assert.equal(f.flash[0]!.lender, 'Morpho Blue');
  near(f.flash[0]!.amount, 4.975406, 1e-6, 'flash amount');
  near(f.netUsd!, 11.66, 0.02, 'net');
  const r = buildRecord(f, meta(tx));
  assert.equal(r.role, 'flashloan-hunter');
  assert.equal(r.strategy, 'dex-arb-unknown-venue');
  assert.equal(r.capitalModel, 'pure-flash');
  assert.equal(r.pnl.pricingConfidence, 'full');
  assert.equal(r.explanation.provisional, true);
  assert.deepEqual(r.explanation.problems, []);
  assert.match(r.explanation.text, /\+0\.0086\d* WETH/);
  assert.match(r.explanation.text, /unlabeled contract 0x/);
  assert.equal(r.engineGap.covered, false);
  assert.match(r.engineGap.reason, /not in registry/);
});

test('tape: keeper batch fill (Arbitrum 0xda4b…) fills ~70 makers, hedges on a v3 pool, keeps 0.005052 WETH', () => {
  const { f, tx } = facts('keeper-batch-fill-arb');
  near(residual(f, 'WETH'), 0.005052, 2e-6, 'WETH residual');
  near(residual(f, 'USDC'), 0, 1e-6, 'USDC residual');
  assert.ok(f.batch && f.batch.makers >= 60, `makers ${f.batch?.makers}`);
  near(f.netUsd!, 4.77, 0.02, 'net');
  const r = buildRecord(f, meta(tx));
  assert.equal(r.role, 'intent-filler');
  assert.equal(r.strategy, 'keeper-batch-fill');
  assert.equal(r.flash[0]!.lender, 'Balancer V2 Vault');
  assert.deepEqual(r.explanation.problems, []);
  assert.match(r.explanation.text, /Filled \d+ maker orders/);
  assert.match(r.explanation.text, /Hedged at uniswap-v3 pool/);
  assert.equal(r.engineGap.lane, null);
});

test('tape: reUSD redemption arb (Ethereum 0xd6e8…) keeps 1.935 sUSDe, priced from the in-tx vault rate', () => {
  const { f, tx } = facts('redemption-arb-eth');
  near(residual(f, 'sUSDe'), 1.935054, 1e-5, 'sUSDe residual');
  assert.ok(f.redemption, 'redemption detected');
  assert.equal(f.redemption!.symbol, 'reUSD');
  assert.equal(f.batch, undefined, 'routers are not maker batches');
  near(f.grossUsd!, 1.935054 * SUSDE_USD + residual(f, 'USDe'), 0.01, 'gross');
  const r = buildRecord(f, meta(tx));
  assert.equal(r.strategy, 'redemption-arb');
  assert.equal(r.explanation.provisional, true);
  assert.deepEqual(r.explanation.problems, []);
});

test('tape: Base UniswapX fill counts the v4 ERC-6909 claim surplus and prices SYRUP from the in-tx swap', () => {
  const { f, tx } = facts('uniswapx-fill-base');
  assert.equal(f.intentFill?.filler, '0x88888888ca9b6031f6e69f10712093bdfc9ebb29');
  near(residual(f, 'USDC'), 0.062986, 1e-9, 'USDC surplus via claim');
  assert.equal(f.claimSinks[0]?.address, '0x500a97a3016c9f20d86012643ab88642cbf6b607');
  assert.ok(residual(f, 'SYRUP') < -0.45 && residual(f, 'SYRUP') > -0.46, `SYRUP ${residual(f, 'SYRUP')}`);
  assert.equal(f.pricingConfidence, 'partial');
  assert.ok(Math.abs(f.netUsd!) < 0.05, `net ${f.netUsd}`);
  const r = buildRecord(f, meta(tx));
  assert.equal(r.role, 'intent-filler');
  assert.equal(r.strategy, 'hit-trade-first-fill');
  assert.equal(r.capitalModel, 'inventory');
  assert.match(r.explanation.text, /Uniswap v4 claim credited to 0x500a97a3/);
  assert.deepEqual(r.explanation.problems, []);
  assert.ok(shouldStore(r, 1), 'break-even intent fills are stored');
});

test('tape: grounding validator rejects invented numbers, venues, addresses and claims', () => {
  const { f } = facts('cyclic-arb-eth');
  assert.ok(validateExplanation('Kept 0.0123 WETH.', f).some(p => p.includes('0.0123')));
  assert.ok(validateExplanation('Bought WETH on Euler and sold it.', f).some(p => p.includes('euler')));
  assert.ok(validateExplanation('Routed through 0xdeadbeef00.', f).some(p => p.includes('0xdeadbeef00')));
  assert.ok(validateExplanation('A risk-free trade.', f).some(p => p.includes('risk-free')));
  assert.deepEqual(validateExplanation('Borrowed 4.9754 WETH from Morpho Blue.', f), []);
});

test('tape: every golden record passes the contract and links to the right explorer', () => {
  const hosts: Record<string, string> = { ethereum: 'etherscan.io', base: 'basescan.org', arbitrum: 'arbiscan.io' };
  for (const n of ['cyclic-arb-eth', 'keeper-batch-fill-arb', 'redemption-arb-eth', 'uniswapx-fill-base']) {
    const { f, tx } = facts(n);
    const r = buildRecord(f, meta(tx));
    assert.deepEqual(validateRecord(r), [], n);
    assert.equal(new URL(r.explorer.tx).host, hosts[r.chain]);
    assert.ok(r.explorer.tx.endsWith(tx.hash));
    assert.equal(r.id, `${r.chainId}:${tx.hash}`);
  }
});

test('tape: engine gap marks a stale engine state instead of inventing a lane status', () => {
  const { f } = facts('uniswapx-fill-base');
  const g = engineGapOf('dutch-intent-fill', f, { timestamp: '2026-12-01T00:00:00Z', lanes: { uniswapX: { status: 'ARMED_LIVE' } } }, Date.parse('2026-12-09T00:00:00Z'));
  assert.equal(g.laneStatus, 'STALE');
  assert.equal(g.covered, false);
  assert.equal(engineGapOf('dutch-intent-fill', f, undefined, 0).laneStatus, 'UNKNOWN');
});

test('tape: 24h aggregate splits by role, ranks bots and counts same-block winners', () => {
  const recs = ['cyclic-arb-eth', 'keeper-batch-fill-arb', 'redemption-arb-eth', 'uniswapx-fill-base'].map(n => { const { f, tx } = facts(n); return buildRecord(f, meta(tx)); });
  const now = Math.max(...recs.map(r => Date.parse(r.blockTime))) + 60_000;
  const a = aggregateTape(recs, [], now);
  assert.equal(a.kpi.txs24h, 4);
  assert.equal(a.byRole['intent-filler']!.txs, 2);
  assert.equal(a.byRole['flashloan-hunter']!.txs, 2);
  near(a.kpi.net24hUsd, recs.reduce((s, r) => s + (r.pnl.netUsd ?? 0), 0), 1e-9, 'net24h');
  assert.equal(a.rows[0]!.blockTime >= a.rows[a.rows.length - 1]!.blockTime, true);
  assert.ok(a.bots.length >= 3);
  assert.ok(a.byStrategy.every(s => s.engineGap));
});

test('tape: tape code never touches signer or wallet code', () => {
  for (const f of ['../src/strategy/tape.ts', '../../scripts/market-tape.ts']) {
    const src = readFileSync(join(import.meta.dirname, f), 'utf8');
    assert.doesNotMatch(src, /loadRuntime|privateKeyToAccount|createWalletClient|signers|sendTransaction|writeContract/, f);
  }
});

test('tape: native ETH legs from a call trace turn a log-only "$182" arb (Ethereum 0xd00d…) into ~break-even', () => {
  const { tx, book, fx } = load('native-leg-arb-eth');
  const logOnly = extractFlowFacts(tx, book, WETH.ethereum);
  near(residual(logOnly, 'WETH'), 0.128799, 2e-6, 'log-only WETH');
  assert.ok(logOnly.netUsd! > 150, 'log-only view overstates');
  assert.equal(logOnly.nativeChecked, false);
  const untraced = buildRecord(logOnly, meta(tx));
  assert.equal(untraced.explanation.provisional, true);
  assert.match(untraced.explanation.text, /not traced/);

  const flows = nativeFlowsFromTrace(fx.trace!, logOnly.side);
  near(flows.filter(n => n.dir === 'out').reduce((a, n) => a + Number(n.wei), 0) / 1e18, 0.128684, 1e-6, 'native out');
  const traced = extractFlowFacts({ ...tx, nativeFlows: flows }, book, WETH.ethereum);
  assert.equal(traced.nativeChecked, true);
  near(residual(traced, 'ETH'), -0.128684, 1e-6, 'native residual');
  assert.ok(Math.abs(traced.netUsd!) < 0.1, `traced net ${traced.netUsd}`);
  const r = buildRecord(traced, meta(tx));
  assert.deepEqual(r.explanation.problems, []);
  assert.equal(shouldStore(r, 1), false, 'no longer a $1 winner');
});

test('tape: trace walker skips reverted subtrees and delegate/static calls', () => {
  const side = ['0x00000000000000000000000000000000000000aa'];
  const flows = nativeFlowsFromTrace({ type: 'CALL', from: side[0]!, to: '0x00000000000000000000000000000000000000bb', value: '0x0', calls: [
    { type: 'CALL', from: side[0]!, to: '0x00000000000000000000000000000000000000cc', value: '0x10' },
    { type: 'CALL', from: side[0]!, to: '0x00000000000000000000000000000000000000cc', value: '0x10', error: 'execution reverted' },
    { type: 'DELEGATECALL', from: side[0]!, to: '0x00000000000000000000000000000000000000dd', value: '0x99' },
    { type: 'CALL', from: '0x00000000000000000000000000000000000000ee', to: side[0]!, value: '0x5' },
  ] }, side);
  assert.deepEqual(flows.map(f => [f.counterparty.slice(-2), f.dir, f.wei]), [['bb', 'out', 0n], ['cc', 'out', 16n], ['ee', 'in', 5n]].filter(x => x[2] !== 0n));
});

test('tape: implied price uses the counterparty net, so a gross leg that flows back cannot price a dust residual (Ethereum 0xf181…)', () => {
  const DAI = '0x6b175474e89094c44da98b954eedeac495271d0f', WBTC = '0x2260fac5e5542a773aa44fbcfedf7c193bc2c599', BPT = '0xf28bf5bcd8d245d4c3247f7e78a5c0dc64d4cf4d';
  const book: TokenBook = { [DAI]: { symbol: 'DAI', decimals: 18, usd: 1 }, [WBTC]: { symbol: 'WBTC', decimals: 8, usd: 48160 }, [BPT]: { symbol: 'BPT', decimals: 18 } };
  const f = (dir: 'in' | 'out', token: string, symbol: string, amount: number) => ({ counterparty: BPT, label: 'unlabeled', confidence: 'low' as const, dir, token, symbol, amount });
  // Real flows from the live tape: 700M DAI in and out, WBTC in and out, BPT in 0.01315 / out 0.00604.
  const flows = [f('out', DAI, 'DAI', 700000039.6232339), f('in', WBTC, 'WBTC', 0.01527249), f('in', BPT, 'BPT', 0.013146726663062672),
    f('out', WBTC, 'WBTC', 0.01527249), f('out', BPT, 'BPT', 0.006043344784236139), f('in', DAI, 'DAI', 700000039.6232339)];
  const [r] = priceResiduals(new Map([[BPT, 7103381878826533n]]), flows, book);
  assert.equal(r!.usd, null, 'was $378M before the fix');
  // A clean swap still prices: 2 BPT out for 2,000 DAI in → $1,000 per BPT.
  const [c] = priceResiduals(new Map([[BPT, 10n ** 18n]]), [f('out', BPT, 'BPT', 2), f('in', DAI, 'DAI', 2000)], book);
  assert.equal(c!.usd, 1000);
  assert.equal(c!.priceSource, `implied:${BPT.slice(0, 10)}`);
});

test('tape: engine gap does not count an armed Base/Arbitrum lane as covering Ethereum', () => {
  const { f, tx } = facts('cyclic-arb-eth');
  const r = buildRecord(f, meta(tx));
  assert.equal(r.engineGap.covered, false);
  assert.match(r.engineGap.reason, /lane dexArb does not run on ethereum/);
});

test('miss: profitable Ethereum arb is a CHAIN_NOT_COVERED miss; losing rows are not misses', () => {
  const { f, tx } = facts('cyclic-arb-eth');
  const r = buildRecord(f, meta(tx));
  const lanes = { dexArb: { status: 'LIVE_EXECUTION', submitted: 0 } };
  const d = diagnoseMiss(r, { lanes });
  assert.equal(d.missed, (r.pnl.netUsd ?? 0) > 0);
  assert.equal(d.verdict, d.missed ? 'CHAIN_NOT_COVERED' : 'NOT_PROFITABLE');
  assert.ok(d.reasons.some(x => x.code === 'LANE_NEVER_FILLED' && !x.blocking));
  const stalled = diagnoseMiss(r, { lanes, deskHealth: { stale: true, lastActiveKpiAt: null }, bookPools: { base: new Set() } });
  assert.ok(!stalled.reasons.some(x => x.code === 'LANE_STALLED' || x.code === 'ROUTE_NOT_IN_BOOK'), 'base-only lane health is noise on ethereum');
  const shadow = new Map([[r.id, { verdict: 'UNSUPPORTED_ROUTE', reason: 'route uses Uniswap v4 (executor has no v4 path)' }]]);
  const sh = diagnoseMiss(r, { lanes, shadow });
  assert.equal(sh.verdict, d.verdict, 'shadow evidence never changes the verdict');
  if (d.missed) assert.ok(sh.reasons.some(x => x.code === 'SHADOW_SIM' && !x.blocking && /Uniswap v4/.test(x.detail)));
  assert.notEqual(sh.factsHash, d.factsHash, 'new evidence invalidates the cached AI narrative');
  const loser = diagnoseMiss({ ...r, pnl: { ...r.pnl, netUsd: -0.07 } }, { lanes });
  assert.equal(loser.missed, false);
  assert.equal(loser.verdict, 'NOT_PROFITABLE');
});

test('miss: Base intent fill flags a stalled-free lane, inventory shortfall and a stable facts hash', () => {
  const { f, tx } = facts('uniswapx-fill-base');
  const r = buildRecord(f, meta(tx));
  const win = { ...r, pnl: { ...r.pnl, netUsd: 1.5 }, capitalModel: 'inventory' as const };
  const ctx = { lanes: { uniswapX: { status: 'LIVE_EXECUTION', fillsExecuted: 0 }, relayer: { float: { baseUsdc: '0.0001', arbUsdc: '0' } } } };
  const d = diagnoseMiss(win, ctx);
  const stables = win.flows.some(x => ['USDC', 'USDT', 'DAI'].includes(x.symbol.toUpperCase()));
  assert.equal(d.verdict, stables ? 'INVENTORY_SHORT' : 'COVERED_NOT_TAKEN');
  assert.ok(!d.reasons.some(x => x.code === 'CHAIN_NOT_COVERED' || x.code === 'LANE_STALLED'));
  assert.equal(diagnoseMiss(win, ctx).factsHash, d.factsHash);
  const p = missPrompt(win, d);
  assert.ok(p.includes('untrusted on-chain data') && p.includes(d.verdict));

  const swapperFunded = {
    ...win,
    strategy: 'dutch-intent-fill' as const,
    flows: [{ symbol: 'USDC', token: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', amount: 49999.96, counterparty: '0xfc7d97a2', label: 'UniswapX swapper', confidence: 'high' as const, dir: 'in' as const }],
  };
  const cb = diagnoseMiss(swapperFunded, ctx);
  assert.equal(cb.verdict, 'INVENTORY_SHORT');
  assert.ok(cb.reasons.some(x => x.code === 'INVENTORY_SHORT' && x.detail.includes('executeWithCallback')));
});

test('miss: dexArb rows outside the book or after the last book evaluation are blocked with evidence', () => {
  const { f, tx } = facts('cyclic-arb-eth');
  const r = buildRecord(f, meta(tx));
  const onBase = { ...r, chain: 'base' as const, pnl: { ...r.pnl, netUsd: 5 } };
  const d = diagnoseMiss(onBase, {
    lanes: { dexArb: { status: 'LIVE_EXECUTION' } },
    deskHealth: { stale: true, lastActiveKpiAt: '2000-01-01T00:00:00Z' },
    bookPools: { base: new Set(['0x0000000000000000000000000000000000000001']) },
  });
  assert.equal(d.verdict, 'LANE_STALLED');
  assert.ok(d.reasons.some(x => x.code === 'ROUTE_NOT_IN_BOOK' && x.evidence === 'desk-book.json routes'));
});

test('opportunityOf: only zero-capital, fully priced rows count', async () => {
  const { opportunityOf } = await import('../src/strategy/tape.ts');
  const MORPHO = '0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb', POOL = '0xpool', VAULT = '0xvault';
  const USDC = '0xa0b8', WETH = '0xc02a', X = '0xx';
  const res = (token: string, symbol: string, amount: number, usd: number | null, priceSource: string | null = 'peg:1') => ({ token, symbol, amount, usd, priceSource });
  const flow = (dir: 'in' | 'out', counterparty: string, token: string, symbol: string, amount: number, label = 'unlabeled') => ({ counterparty, label, confidence: 'low' as const, dir, token, symbol, amount });
  const flash = [{ lender: 'Morpho Blue', lenderAddress: MORPHO, token: USDC, symbol: 'USDC', amount: 1000, fee: 0 }];
  const base = { role: 'flashloan-hunter' as const, strategy: 'cyclic-dex-arb' as const, flash };
  const pnl = (residuals: ReturnType<typeof res>[], pricing: 'full' | 'partial' = 'full') => ({ residuals, grossUsd: 0, gasUsd: 0.1, netUsd: residuals.reduce((a, r) => a + (r.usd ?? 0), 0), gasShare: null, pricingConfidence: pricing, nativeChecked: true });
  const cycle = [flow('in', MORPHO, USDC, 'USDC', 1000, 'Morpho Blue'), flow('out', POOL, USDC, 'USDC', 1000, 'uniswap-v3 pool'), flow('in', POOL, WETH, 'WETH', 1, 'uniswap-v3 pool'),
    flow('out', '0xpool2', WETH, 'WETH', 1, 'uniswap-v3 pool'), flow('in', '0xpool2', USDC, 'USDC', 1005, 'uniswap-v3 pool'), flow('out', MORPHO, USDC, 'USDC', 1000, 'Morpho Blue')];
  // clean cycle with an ETH builder tip below the gain: counted
  const ok = opportunityOf({ ...base, flows: cycle, pnl: pnl([res(USDC, 'USDC', 5, 5), res(WETH, 'WETH', -0.001, -2, 'chainlink:ETH/USD')]) });
  assert.equal(ok.verdict, 'counted'); assert.equal(ok.usd, 3);
  // implied price (0xd3f954b8 shape)
  assert.equal(opportunityOf({ ...base, flows: cycle, pnl: pnl([res(X, 'waEthUSDC', 2962, 120000, 'implied:0x83'), res(USDC, 'USDC', -19354, -19354)], 'partial') }).verdict, 'unpriced');
  // spent other inventory (0x17d23bea shape)
  assert.equal(opportunityOf({ ...base, flows: cycle, pnl: pnl([res(WETH, 'WETH', 4.9, 7132, 'chainlink:ETH/USD'), res(USDC, 'USDC', -4554, -4554)]) }).verdict, 'inventory-funded');
  assert.equal(opportunityOf({ ...base, strategy: 'rfq-inventory-fill', role: 'solver', flash: [], flows: [], pnl: pnl([res(USDC, 'USDC', 7511, 7511), res(WETH, 'WETH', -5, -7490, 'chainlink:ETH/USD')]) }).verdict, 'inventory-funded');
  // Morpho releases collateral beyond the flash (0x6ac9ddac: Repay + WithdrawCollateral)
  const close = [flow('in', MORPHO, USDC, 'USDC', 4335, 'Morpho Blue'), flow('out', MORPHO, USDC, 'USDC', 8670, 'Morpho Blue'), flow('in', MORPHO, WETH, 'WETH', 3.97, 'Morpho Blue'),
    flow('in', POOL, USDC, 'USDC', 4335, 'uniswap-v3 pool'), flow('out', POOL, WETH, 'WETH', 2.97, 'uniswap-v3 pool')];
  assert.equal(opportunityOf({ ...base, flows: close, pnl: pnl([res(WETH, 'WETH', 1, 1520, 'chainlink:ETH/USD')]) }).verdict, 'position-withdrawal');
  // unlabeled vault pays out with nothing swapped back (0x3c45c20e / 0xe49e2340 shape): not counted, not asserted either way
  const vault = [flow('in', MORPHO, USDC, 'USDC', 1000, 'Morpho Blue'), flow('out', VAULT, USDC, 'USDC', 1000), flow('in', VAULT, USDC, 'USDC', 1050), flow('out', MORPHO, USDC, 'USDC', 1000, 'Morpho Blue')];
  const u = opportunityOf({ ...base, flows: vault, pnl: pnl([res(USDC, 'USDC', 50, 50)]) });
  assert.equal(u.verdict, 'unverified'); assert.equal(u.counted, false);
  // the same flows on an intent fill are not judged by the withdrawal rule
  assert.equal(opportunityOf({ ...base, role: 'intent-filler', strategy: 'dutch-intent-fill', flows: vault, pnl: pnl([res(USDC, 'USDC', 50, 50)]) }).verdict, 'counted');
});

test('tape: a self-position exit is released equity, not arbitrage (2026-12-14 Fluid vault #20230, Morpho PT-reUSD unwind)', async () => {
  const { selfPositionOf, opportunityOf, TAPE_TOPICS } = await import('../src/strategy/tape.ts');
  const ACTOR = '0xa26a5589936cbb28b95baff408a1222ff76493c0', OTHER = '0x1111111111111111111111111111111111111111';
  const pad = (a: string) => '0x' + a.slice(2).padStart(64, '0');
  // Real LogOperate data from 0xf08dc784 (vault 0x0c8c77b7): user, nft 20230, col < 0 (withdraw), debt < 0 (payback), to
  const fluid = (user: string, col: string) => ({ address: '0x0c8c77b7ff4c2af7f6cebbe67350a490e3dd6cb3', topics: [TAPE_TOPICS.fluidVaultOperate],
    data: '0x' + user.slice(2).padStart(64, '0') + '0000000000000000000000000000000000000000000000000000000000004f06' + col
      + 'fffffffffffffffffffffffffffffffffffffffffffffffffffffffb49ae1f5c' + ACTOR.slice(2).padStart(64, '0') });
  const withdraw = 'fffffffffffffffffffffffffffffffffffffffffffffffec6a894d61cf8c88a';
  const deposit = '00000000000000000000000000000000000000000000000012bd6d12859c247a';
  const side = new Set([ACTOR]);
  assert.deepEqual(selfPositionOf([fluid(ACTOR, withdraw)], side), ['Fluid vault 0x0c8c77b7 NFT #20230 withdrew collateral']);
  assert.deepEqual(selfPositionOf([fluid(ACTOR, deposit)], side), [], 'a deposit is not an exit');
  assert.deepEqual(selfPositionOf([fluid(OTHER, withdraw)], side), [], 'someone else\'s vault is not ours');
  // Morpho WithdrawCollateral(id, caller, onBehalf, receiver, assets): receiver on the trader's side
  const morpho = (receiver: string) => ({ address: '0xbbbbbbbbbb9cc5e90e3b3af64bdaf62c37eeffcb',
    topics: [TAPE_TOPICS.morphoWithdrawCollateral, '0x2c8cb249' + '0'.repeat(56), pad('0xa41380c27a3e707424cd68a05ecce79a7cb0f72a'), pad(receiver)], data: '0x' });
  assert.equal(selfPositionOf([morpho(ACTOR)], side).length, 1);
  assert.equal(selfPositionOf([morpho(OTHER)], side).length, 0);
  // opportunityOf: evidence wins over every strategy, including redemption-arb
  const pnl = { residuals: [{ token: '0xa0b8', symbol: 'USDC', amount: 4568, usd: 4568, priceSource: 'peg:1' }], grossUsd: 4568, gasUsd: 2.6, netUsd: 4565.4, gasShare: null, pricingConfidence: 'full' as const, nativeChecked: true };
  const o = opportunityOf({ role: 'flashloan-hunter', strategy: 'redemption-arb', flash: [], flows: [], pnl, selfPosition: ['Morpho WithdrawCollateral market 0x2c8cb249 to 0x9e500a6f'] });
  assert.equal(o.verdict, 'position-withdrawal'); assert.equal(o.counted, false);
  assert.equal(opportunityOf({ role: 'flashloan-hunter', strategy: 'redemption-arb', flash: [], flows: [], pnl }).verdict, 'counted');
});

test('tape: WETH Transfer to ZERO inside a cyclic DEX arb is dex-arb-unknown-venue, not redemption-arb (2026-12-14 0x7b970ffb)', async () => {
  const { extractFlowFacts, classifyTape } = await import('../src/strategy/tape.ts');
  const { keccak256, toBytes } = await import('viem');
  const BOT = '0xf62b10b2a9c717f4a1e8a327d4494cf972aaa156', EXEC = '0x07a53f0101ffd4f71aa3b89f6b0df8e33a1ffbc4';
  const MORPHO = '0x6c247b1f6182318877311737bac0844baa518f5e', WETH = '0x82af49447d8a07e3bd95bd0d56f35241523fbab1';
  const USDT0 = '0xfd086bc7cd5c481dcc9c85ebe478a1c0b69fcbb9';
  const R1 = '0x5865ddc7015a384db8087ce75cf3af5365cbebb8', R2 = '0x9a2de74a6fd24cb131797a07f4d522735f620456';
  const ZERO = '0x0000000000000000000000000000000000000000';
  const TRANSFER = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
  const MORPHO_FLASH = keccak256(toBytes('FlashLoan(address,address,uint256)')).toLowerCase();
  const pad = (a: string) => '0x' + a.slice(2).padStart(64, '0');
  const tr = (tok: string, from: string, to: string, amt: bigint) => ({
    address: tok, topics: [TRANSFER, pad(from), pad(to)], data: '0x' + amt.toString(16).padStart(64, '0'),
  });
  const logs = [
    { address: MORPHO, topics: [MORPHO_FLASH, pad(EXEC), pad(WETH)], data: '0x' + (10n * 10n ** 18n).toString(16).padStart(64, '0') },
    tr(WETH, MORPHO, EXEC, 10n * 10n ** 18n),
    tr(WETH, EXEC, R1, 10n * 10n ** 18n),
    tr(WETH, R1, ZERO, 4n * 10n ** 18n),
    tr(USDT0, R1, EXEC, 14519n * 10n ** 6n),
    tr(USDT0, EXEC, R2, 14519n * 10n ** 6n),
    tr(WETH, R2, EXEC, 10n * 10n ** 18n + 18586013208202697n),
    tr(WETH, EXEC, MORPHO, 10n * 10n ** 18n),
  ];
  const f = extractFlowFacts(
    { chain: 'arbitrum', hash: '0x7b970ffb', blockNumber: 533222125, txIndex: 1, timestamp: 1797248564,
      from: BOT, to: EXEC, selector: '0x11e9f6ec', valueWei: 0n, gasCostWei: 1605754822480000n, logs },
    { [WETH]: { symbol: 'WETH', decimals: 18, usd: 1453.91, priceSource: 'chainlink:ETH/USD' }, [USDT0]: { symbol: 'USDT0', decimals: 6, usd: 1, priceSource: 'peg:1' }, native: { symbol: 'ETH', decimals: 18, usd: 1453.91 } },
    WETH,
  );
  assert.equal(f.redemption, undefined);
  assert.equal(classifyTape(f).strategy, 'dex-arb-unknown-venue');
});
