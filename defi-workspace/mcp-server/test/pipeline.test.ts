import { test } from 'node:test';
import assert from 'node:assert/strict';
import { chmodSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { decode } from '../src/analyzer/decode.ts';
import { finality } from '../src/analyzer/finality.ts';
import { solve } from '../src/analyzer/solve.ts';
import { evaluateIntent } from '../src/analyzer/evaluateIntent.ts';
import { critic } from '../src/critic/symbolicCritic.ts';
import { loadPolicy, parsePolicy, policyHashOf, writeLock, PolicyError } from '../src/config/loadPolicy.ts';
import { paths } from '../src/config/runtime.ts';
import { StateStore } from '../src/state/stores.ts';
import { decodeExclusivityOverrideBps, decayedLegAmount, v3DecayedAmount } from '../src/adapters/uniswapx-order-decode.ts';
import { BASE, FILLER, FIX, NOW, USDC, basePolicy, candidate, ctx, deps, planTo, quoteOf } from './helpers.ts';

// ---------- policy (M0-T6, EDGE-04) ----------
test('policy: canonical conversion to µUSD / bps / ms', () => {
  const p = basePolicy();
  assert.equal(p.guardrails.autoApproveMaxMicroUsd, 1_000_000_000);
  assert.equal(p.guardrails.minNetProfitMicroUsd[BASE], 500_000);
  assert.equal(p.guardrails.minHealthFactorBps, 14_000);
  assert.equal(p.user.autonomy, 'LEVEL_1_DRAFT');
});
test('policy: unknown key rejected', () => {
  const y = readFileSync(paths.policy, 'utf8').replace('guardrails:\n', 'guardrails:\n  yolo_mode: true\n');
  assert.throws(() => parsePolicy(y), PolicyError);
});
test('EDGE-04: edited policy without owner re-lock refuses to load', () => {
  const dir = mkdtempSync(join(tmpdir(), 'pol-'));
  const y = join(dir, 'p.yaml'); const l = join(dir, 'lock.json');
  writeFileSync(y, readFileSync(paths.policy, 'utf8'));
  writeLock(l, policyHashOf(parsePolicy(readFileSync(y, 'utf8'))), 'owner', 'test');
  assert.doesNotThrow(() => loadPolicy(y, l));
  writeFileSync(y, readFileSync(y, 'utf8').replace('auto_approve_max_usd: 1000', 'auto_approve_max_usd: 999999'));
  assert.throws(() => loadPolicy(y, l), /POLICY_HASH_STALE/);
});

// ---------- S1 decode ----------
test('S1: known tokens pass', () => assert.equal(decode(candidate(), ctx()).reason, 'OK'));
test('S1: unknown token rejected', () => {
  const c = candidate({ outputs: [{ asset: 'eip155:8453/erc20:0x000000000000000000000000000000000000dead', amount: { raw: '1', decimals: 18 } }] });
  assert.equal(decode(c, ctx()).reason, 'REGISTRY_UNKNOWN_TOKEN');
});
test('S1: spoofed RLUSD issuer rejected as issuer mismatch', () => {
  const c = candidate({ chain: 'xrpl:0', inputs: [{ asset: 'xrpl:0/iou:524C555344000000000000000000000000000000.rFAKEissuerXXXXXXXXXXXXXXXXXXXXX', amount: { raw: '1', decimals: 15 } }] });
  assert.equal(decode(c, ctx()).reason, 'XRPL_ISSUER_MISMATCH');
});
test('S1: fee-on-transfer token rejected', () => {
  const x = ctx();
  const e = x.registry.get(USDC)!; e.flags.feeOnTransfer = true;
  try { assert.equal(decode(candidate(), x).reason, 'REGISTRY_FLAGGED_TOKEN'); } finally { e.flags.feeOnTransfer = false; }
});

// ---------- S2 finality (EDGE-01) ----------
test('S2: runway below minRunwayMs rejected (ms, not blocks)', () => {
  const r = finality(candidate({ deadlines: { fillDeadlineMs: NOW + 1_500 } }), ctx());
  assert.equal(r.result.reason, 'RUNWAY_LT_MIN');
});
test('S2: exclusive to another filler with no override -> EXCLUSIVE_OTHER', () => {
  const r = finality(candidate({ exclusivity: { filler: '0x1111111111111111111111111111111111111111', overrideBps: 0 }, deadlines: { fillDeadlineMs: NOW + 60_000, decayStartBlock: 1_010 } }), ctx());
  assert.equal(r.result.reason, 'EXCLUSIVE_OTHER');
});
test('EDGE-01: 25 bps override decoded from real encoded calldata; override mode before decayStart, post-excl after', () => {
  const f = JSON.parse(readFileSync(join(FIX, 'uniswapx-override-25bps.json'), 'utf8'));
  const bps = decodeExclusivityOverrideBps(f.blob, f.decayStartBlock, f.exclusiveFiller);
  assert.equal(bps, f.expectedOverrideBps);
  assert.equal(bps, 25);
  const other = { filler: f.exclusiveFiller, overrideBps: bps! };
  const before = finality(candidate({ exclusivity: other, observedBlock: 999, deadlines: { fillDeadlineMs: NOW + 60_000, decayStartBlock: 1_000 } }), ctx());
  assert.equal(before.mode, 'OVERRIDE');
  const after = finality(candidate({ exclusivity: other, observedBlock: 1_000, deadlines: { fillDeadlineMs: NOW + 60_000, decayStartBlock: 1_000 } }), ctx());
  assert.equal(after.mode, 'POST_EXCL');
});

// ---------- S3 solve (hand-computed bigint) ----------
test('S3: net = surplus − gas, hand-checked', () => {
  // surplus 3 USDC; gas 400k * 0.01 gwei = 4e15 wei * $2800 = $0.0112 + L1 $0.003 => net 2.9858
  const r = solve(candidate(), 'OPEN', quoteOf('2803000000'), ctx());
  assert.equal(r.result.reason, 'OK');
  assert.equal(r.econ!.surplusRaw, 3_000_000n);
  assert.equal(r.econ!.gasMicroUsd, 11_200 + 3_000);
  assert.equal(r.econ!.netMicroUsd, 3_000_000 - 14_200);
});
test('S3: override raises required output by 25 bps (ceil)', () => {
  const r = solve(candidate(), 'OVERRIDE', quoteOf('2810000000'), ctx());
  assert.equal(r.econ!.requiredOutRaw, 2_807_000_000n);
});
test('S3: below net floor rejected', () => {
  assert.equal(solve(candidate(), 'OPEN', quoteOf('2800400000'), ctx()).result.reason, 'PROFIT_BELOW_FLOOR');
});
test('S3: stale quote = NO_ROUTE', () => {
  assert.equal(solve(candidate(), 'OPEN', quoteOf('2803000000', NOW - 10_000), ctx()).result.reason, 'NO_ROUTE');
});

// ---------- S5 critic: decision table rows 1-9 ----------
const econ = () => solve(candidate(), 'OPEN', quoteOf('2803000000'), ctx()).econ!;
const at = (level: string, over = {}) => { const p = basePolicy(); p.user.autonomy = level as never; const h = policyHashOf(p); return ctx({ policyHash: h, lockedPolicyHash: h, ...over }, p); };
const REACTOR = '0x000000008a8330b5d1f43a62bf4c673a49f27ba0';
test('critic row 1: stale policy hash', () => assert.equal(critic(candidate(), econ(), undefined, undefined, ctx({ lockedPolicyHash: 'x' })).reason, 'POLICY_HASH_STALE'));
test('critic row 2: breaker open', () => assert.equal(critic(candidate(), econ(), undefined, undefined, ctx({ breakerOpen: true })).reason, 'BREAKER_OPEN'));
test('critic row 3: prompt-injected unwhitelisted router', () =>
  assert.equal(critic(candidate(), econ(), planTo('0xdeadbeef00000000000000000000000000000000'), undefined, at('LEVEL_3_COORDINATE')).reason, 'TARGET_NOT_ALLOWED'));
test('critic row 4: transfer() to a foreign EOA', () => {
  const data = '0xa9059cbb' + '000000000000000000000000' + '1234567890123456789012345678901234567890' + '0'.repeat(64);
  assert.equal(critic(candidate(), econ(), planTo(REACTOR, data), undefined, at('LEVEL_3_COORDINATE')).reason, 'SELECTOR_FORBIDDEN');
});
test('critic row 5: measured net below floor', () => assert.equal(critic(candidate(), econ(), planTo(FILLER), 100_000, at('LEVEL_3_COORDINATE')).verdict, 'REJECTED_UNPROFITABLE'));
test('critic row 6: daily budget exceeded', () => assert.equal(critic(candidate(), econ(), planTo(FILLER), undefined, at('LEVEL_3_COORDINATE', { spentTodayMicroUsd: 4_999_000 })).reason, 'BUDGET_EXCEEDED'));
test('critic row 7: LEVEL_1 is shadow only', () => assert.equal(critic(candidate(), econ(), planTo(FILLER), undefined, at('LEVEL_1_DRAFT')).verdict, 'SHADOW_ONLY'));
test('critic row 8a: LEVEL_2 requires HITL', () => assert.equal(critic(candidate(), econ(), planTo(FILLER), undefined, at('LEVEL_2_TRIAGE')).verdict, 'REQUIRE_HITL_APPROVAL'));
test('critic row 8b: L3 above auto cap escalates to HITL', () => {
  const c = candidate({ outputs: [{ asset: USDC, amount: { raw: '2800000000000', decimals: 6 } }] });
  const e = solve(c, 'OPEN', quoteOf('2800010000000'), ctx()).econ!;
  assert.equal(critic(c, e, planTo(FILLER), undefined, at('LEVEL_3_COORDINATE')).verdict, 'REQUIRE_HITL_APPROVAL');
});
test('critic row 9: L3 within caps auto-executes', () => {
  const c = candidate({ inputs: [{ asset: 'eip155:8453/erc20:0x4200000000000000000000000000000000000006', amount: { raw: (2n * 10n ** 17n).toString(), decimals: 18 } }],
    outputs: [{ asset: USDC, amount: { raw: '560000000', decimals: 6 } }] });
  const e = solve(c, 'OPEN', quoteOf('563000000'), ctx()).econ!;
  assert.equal(critic(c, e, planTo(FILLER), undefined, at('LEVEL_3_COORDINATE')).verdict, 'AUTO_EXECUTE');
});

// ---------- evaluateIntent (EDGE-02, EDGE-03) ----------
test('pipeline: L1 happy path -> SHADOW_ONLY, 5 stages, one trace', async () => {
  const t = await evaluateIntent(candidate(), ctx(), deps(quoteOf('2803000000'), { ok: true, reason: 'OK', measuredSurplusRaw: 2_990_000n, plan: planTo(FILLER) }));
  assert.equal(t.stages.length, 5);
  assert.equal(t.decision.verdict, 'SHADOW_ONLY');
  assert.equal(t.decision.policyHash, ctx().policyHash);
});
test('EDGE-02a: small adverse move -> critic rejects on measured (not quoted) net', async () => {
  const t = await evaluateIntent(candidate(), at('LEVEL_3_COORDINATE'), deps(quoteOf('2803000000'), { ok: true, reason: 'OK', measuredSurplusRaw: 100_000n, plan: planTo(FILLER) }));
  assert.equal(t.decision.verdict, 'REJECTED_UNPROFITABLE');
  assert.equal(t.decision.reason, 'PROFIT_BELOW_FLOOR');
});
test('EDGE-02b: large adverse move beyond tolerance -> SIM_DELTA_MISMATCH, never executable', async () => {
  const t = await evaluateIntent(candidate(), at('LEVEL_3_COORDINATE'), deps(quoteOf('2830000000'), { ok: true, reason: 'OK', measuredSurplusRaw: 1_000_000n, plan: planTo(FILLER) }));
  assert.equal(t.stages.at(-1)!.reason, 'SIM_DELTA_MISMATCH');
  assert.notEqual(t.decision.verdict, 'AUTO_EXECUTE');
});
test('EDGE-03: RPC timeout -> TIMEOUT stage, rejected', async () => {
  const e = new Error('timeout'); e.name = 'TimeoutError';
  const t = await evaluateIntent(candidate(), ctx(), deps(quoteOf('2803000000'), e));
  assert.equal(t.stages.at(-1)!.reason, 'TIMEOUT');
  assert.equal(t.decision.verdict, 'REJECTED_UNPROFITABLE');
});
test('pipeline: early reject stores compact candidate', async () => {
  const t = await evaluateIntent(candidate({ deadlines: { fillDeadlineMs: NOW } }), ctx(), deps(undefined, new Error('unreached')));
  assert.ok('rawRefHash' in t.candidate);
});

// ---------- EDGE-05 ----------
test('EDGE-05: trace append failure throws (daemon halts lane)', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'st-'));
  const store = new StateStore(dir);
  chmodSync(join(dir, 'traces'), 0o555);
  const t = await evaluateIntent(candidate({ deadlines: { fillDeadlineMs: NOW } }), ctx(), deps(undefined, new Error('x')));
  try { assert.throws(() => store.appendTrace(t)); } finally { chmodSync(join(dir, 'traces'), 0o755); }
});

// ---------- UniswapX fill gas gate (lane 6) ----------
test('uniswapx fill profit: stables and WETH priced directly, other outputs at the order rate, unpriced holds', async () => {
  const { fillProfitUsd, fillFloorRaw } = await import('../src/adapters/uniswapx-order-decode.ts');
  const p = { stables: ['0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913'], weth: '0x4200000000000000000000000000000000000006', ethUsd: 2000 };
  const usdc = '0x833589fcd6edb6e08f4c7c32d4f71b54bda02913', weth = p.weth, cbbtc = '0xcbB7C0000aB88B473b1f5aFd9ef808440eed33Bf', meme = '0x1111111111111111111111111111111111111111';
  // WETH out: 0.001 WETH at $2000 = $2
  assert.equal(fillProfitUsd(10n ** 15n, { inToken: usdc, inAmt: 1n, outToken: weth, outAmt: 1n }, p), 2);
  // USDC out: 1.5 USDC
  assert.equal(fillProfitUsd(1_500_000n, { inToken: weth, inAmt: 1n, outToken: usdc, outAmt: 1n }, p), 1.5);
  // cbBTC out, priced at the order's rate: 3000 USDC in for 0.05 cbBTC (5e6 raw) => 1000 raw = $0.6
  const btcLegs = { inToken: usdc, inAmt: 3_000_000_000n, outToken: cbbtc, outAmt: 5_000_000n };
  assert.ok(Math.abs(fillProfitUsd(1000n, btcLegs, p)! - 0.6) < 1e-9);
  assert.equal(fillFloorRaw(0.6, btcLegs, p), 1000n);
  // neither side priced: hold
  assert.equal(fillProfitUsd(10n ** 18n, { inToken: meme, inAmt: 1n, outToken: cbbtc, outAmt: 1n }, p), undefined);
  assert.equal(fillFloorRaw(0.1, { inToken: meme, inAmt: 1n, outToken: cbbtc, outAmt: 1n }, p), undefined);
  // WETH floor: $0.08 at $2000 = 4e13 wei
  assert.equal(fillFloorRaw(0.08, { inToken: usdc, inAmt: 1n, outToken: weth, outAmt: 1n }, p), 40_000_000_000_000n);
});

test('Dutch_V3 decay follows the curve; maxAmount/minAmount are caps, not end points', () => {
  // Live Base junk order 0xf0c20ecb (2026-12-12): 0 USDC in (cap 50) for 0.017 ETH out (min 0), decay long over.
  const ds = 69_222_087, block = 69_428_188;
  const input = { startAmount: '0', maxAmount: '50000000', curve: { relativeBlocks: [40], relativeAmounts: ['1'] } };
  const output = { startAmount: '17000000000000000', minAmount: '0', curve: { relativeBlocks: [40], relativeAmounts: ['10565'] } };
  assert.equal(decayedLegAmount('input', input, '0', block, ds, ds + 40), 0n, 'input stays 0, never the 50 USDC cap');
  assert.equal(decayedLegAmount('output', output, '0', block, ds, ds + 40), 17000000000000000n - 10565n, 'output does not fall to minAmount');

  const one = { relativeBlocks: [10], relativeAmounts: ['100'] };
  assert.equal(v3DecayedAmount('output', 1000n, one, 100, 105, 0n, 10_000n), 950n, 'output halfway down the curve');
  assert.equal(v3DecayedAmount('input', 1000n, { relativeBlocks: [10], relativeAmounts: ['-100'] }, 100, 105, 0n, 1_030n), 1_030n, 'input rises, capped at maxAmount');
  assert.equal(v3DecayedAmount('input', 1000n, { relativeBlocks: [10], relativeAmounts: ['-100'] }, 100, 105, 0n, 5_000n), 1_050n);
  assert.equal(v3DecayedAmount('output', 1000n, { relativeBlocks: [10, 20], relativeAmounts: ['100', '300'] }, 100, 115, 0n, 10_000n), 800n, 'second segment');
  assert.equal(v3DecayedAmount('output', 1000n, one, 100, 100, 0n, 10_000n), 1000n, 'not started');
  assert.equal(v3DecayedAmount('output', 1000n, { relativeBlocks: [10], relativeAmounts: ['5000'] }, 100, 200, 300n, 10_000n), 300n, 'floored at minAmount');
  // Rounding favours the swapper: a falling output rounds its decay down (swapper keeps more), as the reactor does.
  assert.equal(v3DecayedAmount('output', 1000n, { relativeBlocks: [3], relativeAmounts: ['10'] }, 100, 101, 0n, 10_000n), 997n);
  // V2 legs (no curve) keep linear start -> end decay.
  assert.equal(decayedLegAmount('output', { startAmount: '1000', endAmount: '0' }, undefined, 105, 100, 110), 500n);
});
