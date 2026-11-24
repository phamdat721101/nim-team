/**
 * Smoke test for the engine-lane modules (read-only, public RPCs, no secrets):
 *   lib/oracle-classifier.ts, lib/feed-update-trigger.ts, lib/bid-policy.ts, sentinel-watchdog.ts
 *
 *   npx tsx smoke-engine-lanes.ts
 */
import assert from 'node:assert/strict';
import { createPublicClient, http, parseEther, parseGwei, type Address, type PublicClient } from 'viem';
import { base, robinhood } from 'viem/chains';
import { OracleClassifier, decideClass } from './lib/oracle-classifier.js';
import { FeedUpdateTrigger } from './lib/feed-update-trigger.js';
import { computePriorityBid, minProfitFloor } from './lib/bid-policy.js';
import { checkOnce } from './sentinel-watchdog.js';
import { planOracleSwitch, positionsBrokenBy } from './lib/oracle-switch-watcher.js';
import * as fs from 'node:fs';

const baseClient = createPublicClient({ chain: base, transport: http('https://base-rpc.publicnode.com') }) as PublicClient;
const rhClient = createPublicClient({ chain: robinhood, transport: http('https://rpc.mainnet.chain.robinhood.com') }) as PublicClient;

// Known oracles, classes verified by hand on 2026-11-14 (see sentinel files 07-08).
const CASES: Array<{ name: string; client: PublicClient; oracle: Address; expect: string }> = [
  { name: 'Base cbBTC/USDC', client: baseClient, oracle: '0x663BECd10daE6C4A3Dcd89F1d76c1174199639B9', expect: 'svr' },
  { name: 'Base cbETH/USDC', client: baseClient, oracle: '0x97FF9CbD7E77348b2B8FfBB883bF29452aD18295', expect: 'push' },
  { name: 'RH USDe/USDG', client: rhClient, oracle: '0xE64849bd4AD03DfaBbe02bb521de19997a19055f', expect: 'fixed' },
  { name: 'RH syrupUSDG/USDG', client: rhClient, oracle: '0x152c638fad68913739Ee19Ba8eF47fAEB09DCa91', expect: 'exchange-rate' },
  { name: 'RH DELTA/USDG', client: rhClient, oracle: '0x2451b59456fCBD35CA1dBDc75b271fa94DB3eb90', expect: 'custom' },
];

async function testClassifier(): Promise<Address[]> {
  // Pure decision table
  assert.equal(decideClass([], false), 'fixed');
  assert.equal(decideClass([], true), 'exchange-rate');

  const pushAggregators: Address[] = [];
  const classifiers = new Map<PublicClient, OracleClassifier>();
  for (const c of CASES) {
    if (!classifiers.has(c.client)) classifiers.set(c.client, new OracleClassifier(c.client));
    const r = await classifiers.get(c.client)!.classify(c.oracle);
    const feeds = r.feeds.map(f => `${f.slot}:${f.typeAndVersion ?? f.description ?? '?'}`).join(', ') || 'none';
    const w = r.wrapper
      ? ` | WRAPPER backup=${r.wrapper.backupClass} deviation=${Number(r.wrapper.deviation ?? 0n) / 1e16}% threshold=${Number(r.wrapper.deviationThreshold ?? 0n) / 1e16}% timelock=${r.wrapper.challengeTimelockSec}s deviant=${r.wrapper.isDeviant}`
      : '';
    console.log(`  ${c.name.padEnd(20)} -> ${r.class.padEnd(13)} feeds [${feeds}] vault=${r.hasVault} svr=${r.svrDelivered}${w}`);
    if (c.name === 'RH USDe/USDG') assert.ok(r.wrapper, 'USDe oracle should be detected as a primary/backup wrapper');
    assert.equal(r.class, c.expect, `${c.name}: expected ${c.expect}, got ${r.class}`);
    if (r.class === 'push' && c.client === baseClient) pushAggregators.push(...r.updateSources);
  }
  return pushAggregators;
}

function testBidPolicy(): void {
  // $50 profit (~0.0265 ETH at $1,886), 600k gas, 0.01 gwei base fee
  const d = computePriorityBid({ expectedProfitWei: parseEther('0.0265'), gasUnits: 600_000n, baseFeeWei: parseGwei('0.01') });
  assert.ok(d.viable, 'profitable liquidation should be viable');
  assert.ok(d.netAfterGasWei > 0n && d.netAfterGasWei < parseEther('0.0265'));
  assert.equal(d.maxFeePerGas, parseGwei('0.01') * 2n + d.maxPriorityFeePerGas);
  // ~30% of the budget goes to priority
  const budget = parseEther('0.0265') - parseGwei('0.01') * 600_000n;
  assert.equal(d.maxPriorityFeePerGas, (budget * 3000n) / 10_000n / 600_000n);

  // Dust: profit below base cost -> not viable
  const dust = computePriorityBid({ expectedProfitWei: 1_000n, gasUnits: 600_000n, baseFeeWei: parseGwei('0.01') });
  assert.equal(dust.viable, false);

  assert.equal(minProfitFloor(1_000_000n), 500_000n);
  assert.equal(minProfitFloor(-5n), 0n);
  console.log(`  bid for $50 liquidation: priority ${d.maxPriorityFeePerGas} wei/gas, net ${d.netAfterGasWei} wei (${d.reason}); dust -> ${dust.reason}`);
}

async function testFeedTrigger(aggregators: Address[]): Promise<void> {
  assert.ok(aggregators.length > 0, 'need at least one push aggregator from the classifier');
  const trig = new FeedUpdateTrigger(baseClient, 1_000n);
  aggregators.forEach(a => trig.watch(a, '0x97FF9CbD7E77348b2B8FfBB883bF29452aD18295'));
  const head = await baseClient.getBlockNumber();
  await trig.init(head - 3_000n); // ~10 minutes at 0.2 s blocks
  const r = await trig.poll();
  console.log(`  blocks ${r.fromBlock}-${r.toBlock}: ${r.updates.length} AnswerUpdated on ${aggregators.length} push aggregator(s); oracles to re-check: ${r.oracles.size}`);
  r.updates.slice(-3).forEach(u => console.log(`    block ${u.blockNumber} agg ${u.aggregator.slice(0, 10)} answer ${u.answer} tx ${u.txHash.slice(0, 12)}`));
  const r2 = await trig.poll(); // second poll only covers new blocks
  assert.ok(r2.fromBlock > r.toBlock);
}

function testWatchdog(): void {
  const problems = checkOnce({ logs: ['logs/fast-multi-sentinel.log', 'logs/fast-sui-sentinel.log'], intervalSec: 60, maxSilenceSec: 300, once: true, notify: false });
  console.log(`  watchdog: ${problems.length ? problems.join(' | ') : 'all logs fresh (<300s)'}`);
  const missing = checkOnce({ logs: ['logs/does-not-exist.log'], intervalSec: 60, maxSilenceSec: 300, once: true, notify: false });
  assert.equal(missing.length, 1);
}

async function testSwitchWatcher(): Promise<void> {
  // Pure: a 1% switch breaks HF 1.006 but not HF 1.02
  const pos = [{ borrower: '0x1' as Address, debtUsd: 10, hf: 1.006 }, { borrower: '0x2' as Address, debtUsd: 20, hf: 1.02 }];
  assert.equal(positionsBrokenBy(0.99, pos).length, 1);
  assert.equal(positionsBrokenBy(1.0, pos).length, 0);
  // Live: wrapper oracles from the registry
  const reg = JSON.parse(fs.readFileSync('logs/borrower-registry.json', 'utf-8')) as any[];
  for (const [label, client, chainId, oracle] of [
    ['Base USDe/USDC', baseClient, 8453, '0xF4b17C79'],
    ['RH USDe/USDG', rhClient, 4663, '0xE64849bd'],
  ] as const) {
    const rows = reg.filter(r => r.chainId === chainId && (r.lastDebtUsd ?? 0) > 10 && (r.oracleAddress ?? '').toLowerCase().startsWith(oracle.toLowerCase()));
    assert.ok(rows.length > 0, `${label}: no registry rows`);
    const plan = await planOracleSwitch(client, rows[0].oracleAddress, rows.map(r => ({ borrower: r.userAddress, debtUsd: r.lastDebtUsd, hf: r.lastUpdatedHf })));
    console.log(`  ${label}: stage=${plan.stage} deviation ${plan.deviationPct.toFixed(3)}%/${plan.thresholdPct}% ratio ${plan.switchRatio} timelock ${plan.timelockSec}s | if switched now: ${plan.liquidatableAfterSwitch.length} positions $${Math.round(plan.liquidatableDebtUsd).toLocaleString()} | first liquidation at -${plan.dropToFirstLiquidationPct.toFixed(2)}% (${rows.length} positions)`);
  }
}

async function main() {
  console.log('1) oracle classifier (live)');
  const agg = await testClassifier();
  console.log('2) bid policy (unit)');
  testBidPolicy();
  console.log('3) feed-update trigger (live, Base)');
  await testFeedTrigger(agg);
  console.log('4) watchdog (local logs)');
  testWatchdog();
  console.log('5) oracle-switch watcher (live wrappers)');
  await testSwitchWatcher();
  console.log('ALL ENGINE-LANE SMOKE TESTS PASSED');
}

main().catch(e => { console.error('SMOKE FAILED:', e?.message ?? e); process.exit(1); });
