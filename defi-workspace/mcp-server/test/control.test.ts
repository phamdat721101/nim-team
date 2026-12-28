import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { reconcile, type ReceiptLike } from '../src/control-plane/reconcile.ts';
import { SlaMonitor } from '../src/control-plane/slaMonitor.ts';
import { splitOffersByCreator } from '../src/chains/killswitch.ts';
import type { LedgerEntry } from '../src/types.ts';
import { FILLER, FIX, basePolicy, registry } from './helpers.ts';

const ARB = 'eip155:42161' as const;
const price = (id: string) => {
  const e = registry.get(id);
  return e?.usdPegMicroUsd !== undefined ? { price: e.usdPegMicroUsd, source: 'peg' as const } : undefined;
};

test('M0-T4: 25 real lane-4 receipts reconcile to the independent script total (ETH $2,800)', () => {
  // Independent arithmetic: evidence/lane4-receipts-pnl-25tx.py 2800 -> net $-0.525
  const rs = JSON.parse(readFileSync(join(FIX, 'lane4-receipts-25.json'), 'utf8')) as (ReceiptLike & { from: string; to: string; status: string })[];
  let net = 0;
  for (const r of rs) {
    const e = reconcile({ chain: ARB, receipt: { ...r, status: (r.status as string) === '0x1' ? 'success' : 'reverted', blockNumber: BigInt(r.blockNumber) },
      holders: [r.from, r.to], nativeUsdMicro: 2_800_000_000, priceMicroUsd: price, registry });
    assert.notEqual(e.priceSource, 'unpriced', r.transactionHash);
    net += e.realizedNetMicroUsd;
  }
  assert.equal(rs.length, 25);
  assert.ok(Math.abs(net / 1e6 - -0.525) <= 0.01, `net ${net / 1e6}`);
});

const T = '0xddf252ad1be2c89b69c2b068fc378daa952ba7f163c4a11628f55a4df523b3ef';
const DEP = '0xe1fffcc4923d04b559f4d29a8bfc6cda04eb5b0d3c460751c2402c5c5cc9109c';
const pad = (a: string) => '0x' + a.replace(/^0x/, '').padStart(64, '0');
const word = (n: bigint) => '0x' + n.toString(16).padStart(64, '0');

test('reconcile: Base WETH Deposit counted, ERC20ETH wrapper excluded, gas subtracted', () => {
  const me = FILLER;
  const receipt: ReceiptLike = {
    transactionHash: '0xaa', blockNumber: 1n, status: 'success', gasUsed: 100_000n, effectiveGasPrice: 10_000_000n, l1Fee: 0n,
    logs: [
      { address: '0x4200000000000000000000000000000000000006', topics: [DEP, pad(me)], data: word(10n ** 15n) },             // +0.001 WETH
      { address: '0x00000000e20e49e6dcee6e8283a0c090578f0fb9', topics: [T, pad('0x01'), pad(me)], data: word(10n ** 18n) },   // ignored
      { address: '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', topics: [T, pad('0x02'), pad(me)], data: word(1_500_000n) },   // +1.5 USDC
    ],
  };
  const e = reconcile({ chain: 'eip155:8453', receipt, holders: [me], nativeUsdMicro: 2_800_000_000, registry,
    priceMicroUsd: (id) => price(id) ?? (registry.get(id)?.symbol === 'WETH' ? { price: 2_800_000_000, source: 'chainlink' } : undefined) });
  // +1.5 USDC + 0.001 WETH ($2.80) − gas 1e12 wei ($0.0028)
  assert.equal(e.realizedNetMicroUsd, 1_500_000 + 2_800_000 - 2_800);
  assert.equal(e.tokenDeltas.length, 2);
});

test('reconcile: unpriceable delta -> unpriced, only gas counted (never guessed)', () => {
  const me = FILLER;
  const e = reconcile({ chain: 'eip155:8453', registry, nativeUsdMicro: 2_800_000_000, holders: [me], priceMicroUsd: () => undefined,
    receipt: { transactionHash: '0xbb', blockNumber: 1n, status: 'success', gasUsed: 100_000n, effectiveGasPrice: 10_000_000n,
      logs: [{ address: '0x000000000000000000000000000000000000beef', topics: [T, pad('0x02'), pad(me)], data: word(5n) }] } });
  assert.equal(e.priceSource, 'unpriced');
  assert.equal(e.realizedNetMicroUsd, -2_800);
});

const entry = (status: 'success' | 'reverted', simVsRealBps?: number): LedgerEntry => ({ v: 1, traceId: 't', ts: Date.parse('2026-11-22T12:00:00Z'), chain: 'eip155:8453',
  txHash: '0x1', block: 1, status, gasCostWei: '0', l1FeeWei: '0', tokenDeltas: [], realizedNetMicroUsd: 0, priceSource: 'peg', simVsRealBps });

test('SLA: 2nd consecutive revert trips breaker and halts', () => {
  const s = new SlaMonitor(join(mkdtempSync(join(tmpdir(), 'sla-')), 's.json'), basePolicy());
  assert.equal(s.ingestLedger(entry('reverted'), 10_000), undefined);
  const w = s.ingestLedger(entry('reverted'), 10_000);
  assert.equal(w?.breach?.metric, 'consecutiveReverts');
  assert.equal(s.halted, true);
});
test('SLA: daily gas+AI spend over $5 trips breaker', () => {
  const s = new SlaMonitor(join(mkdtempSync(join(tmpdir(), 'sla-')), 's.json'), basePolicy());
  s.ingestLedger(entry('success'), 4_000_000);
  const w = s.addAiSpend(1_500_000, Date.parse('2026-11-22T12:00:01Z'));
  assert.equal(w?.breach?.metric, 'dailyCostMicroUsd');
});
test('SLA: halt persists across restart until owner clears', () => {
  const f = join(mkdtempSync(join(tmpdir(), 'sla-')), 's.json');
  const a = new SlaMonitor(f, basePolicy());
  a.ingestLedger(entry('reverted'), 0); a.ingestLedger(entry('reverted'), 0);
  const b = new SlaMonitor(f, basePolicy());
  assert.equal(b.halted, true);
  b.clear('reviewed');
  assert.equal(new SlaMonitor(f, basePolicy()).halted, false);
});

test('kill switch: only offers placed by the revoked delegate are cancelled; unidentified ones are reported', () => {
  const txs = [
    { type: 'OfferCreate', account: 'rOwner', seq: 1, delegate: 'rBot' },
    { type: 'OfferCreate', account: 'rOwner', seq: 2 },
    { type: 'OfferCreate', account: 'rOwner', seq: 3, delegate: 'rOtherBot' },
    { type: 'OfferCreate', account: 'rTaker', seq: 4, delegate: 'rBot' }, // someone else's offer with the same number
    { type: 'Payment', account: 'rOwner', seq: 5, delegate: 'rBot' },
  ];
  assert.deepEqual(splitOffersByCreator([1, 2, 3, 4, 5], txs, 'rOwner', 'rBot'), { cancel: [1], keep: [2, 3], unknown: [4, 5] });
});
