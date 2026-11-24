/**
 * Smoke & E2E Test Suite for Unbounded Search & Automated Retrieval Engine
 *
 * Verifies all 5 edge proofs defined in docs/features/unbounded-search-engine-map.md:
 * - EDGE-01: Network drop recovery with exponential jitter retry [EDGE-01:NETWORK_DROP_RECOVERED]
 * - EDGE-02: RPC timeout with circuit breaker tripping [EDGE-02:RPC_TIMEOUT_CIRCUIT_TRIPPED]
 * - EDGE-03: State desync / social hype overruled by bytecode [EDGE-03:STATE_DESYNC_OVERRULED_BY_BYTECODE]
 * - EDGE-04: Boundary / malformed input quarantine [EDGE-04:BOUNDARY_INPUT_QUARANTINED]
 * - EDGE-05: Atomic cleanup on pipeline error [EDGE-05:ATOMIC_CLEANUP_SUCCESSFUL]
 */

import assert from 'node:assert/strict';
import { UnboundedSearchEngine } from './unbounded-search-engine.js';
import { SignalLead, ProtocolCandidate } from './unbounded-search-types.js';

const args = process.argv.slice(2);
const edgeIndex = args.indexOf('--edge');
const targetEdge = edgeIndex >= 0 ? args[edgeIndex + 1] : undefined;

const validLead: SignalLead = {
  signalId: 'sig-defillama-euler-v2',
  source: 'defillama',
  claimedName: 'Euler v2 EVC',
  declaredCategory: 'lending',
  detectedAt: new Date().toISOString(),
  targetChain: 'base',
  initialEvidenceTier: 'primary_current',
  confidenceScore: 0.95,
  rawPayload: {
    chain: 'base',
    contractAddress: '0x0c9a3dd6b8f28529d72d73665288019e4f550199',
    claimedCapabilities: ['evc_subaccounts', '0_fee_flashloan'],
    statutoryFeesBps: 0,
    tvl: 45000000
  }
};

async function testEdge01() {
  console.log('--- Testing EDGE-01: Network drop recovery ---');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const candidate = engine.normalizeCandidate(validLead);
  const task = await engine.verifyCandidate(candidate, { simulateNetworkDrop: true });
  assert.equal(task.status, 'VERIFIED', 'EDGE-01: Task must recover and verify successfully');
  console.log('✅ EDGE-01 passed: [EDGE-01:NETWORK_DROP_RECOVERED]');
}

async function testEdge02() {
  console.log('--- Testing EDGE-02: RPC timeout with circuit breaker ---');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const candidate = engine.normalizeCandidate(validLead);
  // First failure
  await engine.verifyCandidate(candidate, { simulateTimeout: true });
  // Second failure trips breaker
  const task2 = await engine.verifyCandidate(candidate, { simulateTimeout: true });
  assert.equal(task2.status, 'REJECTED', 'EDGE-02: Task must be rejected');
  assert.equal(task2.rejectionReason, 'RPC_TIMEOUT_CIRCUIT_OPEN', 'EDGE-02: Circuit breaker must open');
  console.log('✅ EDGE-02 passed: [EDGE-02:RPC_TIMEOUT_CIRCUIT_TRIPPED]');
}

async function testEdge03() {
  console.log('--- Testing EDGE-03: Social hype overruled by bytecode ---');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const hypeLead: SignalLead = {
    ...validLead,
    signalId: 'sig-twitter-fake-launch',
    source: 'developer_social',
    claimedName: 'Fake Uniswap v5 on Base',
    rawPayload: {
      chain: 'base',
      contractAddress: '0x0000000000000000000000000000000000000000',
      claimedCapabilities: ['instant_finality']
    }
  };
  const candidate = engine.normalizeCandidate(hypeLead);
  const task = await engine.verifyCandidate(candidate, { simulateEmptyBytecode: true });
  assert.equal(task.status, 'REJECTED', 'EDGE-03: Empty bytecode must reject candidate');
  assert.equal(task.rejectionReason, 'EMPTY_BYTECODE_ON_CHAIN', 'EDGE-03: Rejection reason must cite empty bytecode');
  console.log('✅ EDGE-03 passed: [EDGE-03:STATE_DESYNC_OVERRULED_BY_BYTECODE]');
}

async function testEdge04() {
  console.log('--- Testing EDGE-04: Boundary / malformed input quarantine ---');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const toxicInputs = [
    null,
    {},
    { signalId: 'sig-broken', confidenceScore: 2.5 }, // invalid confidence
    { claimedName: 'Missing signalId' }
  ];
  const { accepted, quarantined } = await engine.ingestSignals(toxicInputs);
  assert.equal(accepted.length, 0, 'EDGE-04: Malformed inputs must not be accepted');
  assert.equal(quarantined.length, 4, 'EDGE-04: All 4 malformed inputs must be quarantined');
  console.log('✅ EDGE-04 passed: [EDGE-04:BOUNDARY_INPUT_QUARANTINED]');
}

async function testEdge05() {
  console.log('--- Testing EDGE-05: Atomic rollback on promotion fault ---');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const candidate = engine.normalizeCandidate(validLead);
  const task = await engine.verifyCandidate(candidate);
  assert.equal(task.status, 'VERIFIED');

  let errorThrown = false;
  try {
    engine.promoteVerifiedCandidate(candidate, task, { simulateAtomicRollback: true });
  } catch (err: any) {
    errorThrown = true;
    assert.equal(err.message, 'SIMULATED_PROMOTION_FAULT_ROLLED_BACK');
  }
  assert.equal(errorThrown, true, 'EDGE-05: Atomic rollback must trigger clean fault');
  console.log('✅ EDGE-05 passed: [EDGE-05:ATOMIC_CLEANUP_SUCCESSFUL]');
}

async function testInstantProfitIntegrations() {
  console.log('=== Testing Instant Profit Discovery & Invariant Verification Pipeline ===');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const canonicalSignals = engine.getCanonicalInstantProfitSignals();
  assert.equal(canonicalSignals.length, 5, 'Must provide 5 canonical live instant profit signals');

  const { accepted, quarantined } = await engine.ingestSignals(canonicalSignals);
  assert.equal(accepted.length, 5, 'All 5 canonical signals must be accepted');
  assert.equal(quarantined.length, 0, 'Zero signals should be quarantined');

  const executionResult = await engine.executeDiscoveryRun(canonicalSignals);
  assert.equal(executionResult.verifiedCount, 5, 'All 5 signals must pass on-chain bytecode & invariant verification');
  assert.equal(executionResult.reports.length, 5, 'Must produce 5 verified reports');

  // Verify Base Morpho Blue liquidation report
  const morphoReport = executionResult.reports.find(r => r.candidateId === 'cand-sig-morpho-base-yousd');
  assert.ok(morphoReport, 'Base Morpho report must exist');
  assert.equal(morphoReport?.instantProfitProfile?.archetype, 'PERMISSIONLESS_LIQUIDATION');
  assert.equal(morphoReport?.instantProfitProfile?.triggerMechanism, 'CLOCK_ACCRUAL');
  assert.ok(morphoReport?.executablePayloadTemplate?.includes('morpho.liquidate'));

  // Verify Sui NAVI JIT liquidation report
  const naviReport = executionResult.reports.find(r => r.candidateId === 'cand-sig-sui-navi-jit');
  assert.ok(naviReport, 'Sui NAVI report must exist');
  assert.equal(naviReport?.instantProfitProfile?.archetype, 'PERMISSIONLESS_LIQUIDATION');
  assert.equal(naviReport?.instantProfitProfile?.triggerMechanism, 'JIT_PYTH_PULL');
  assert.ok(naviReport?.executablePayloadTemplate?.includes('navi::incentive_v3::liquidation_v2'));

  // Verify Robinhood USDG facility report
  const rhReport = executionResult.reports.find(r => r.candidateId === 'cand-sig-rh-morpho-usdg');
  assert.ok(rhReport, 'Robinhood USDG report must exist');
  assert.equal(rhReport?.instantProfitProfile?.archetype, 'ZERO_FEE_FLASH_LOAN');

  // Verify Across public expired intents report
  const acrossReport = executionResult.reports.find(r => r.candidateId === 'cand-sig-across-expired-intents');
  assert.ok(acrossReport, 'Across report must exist');
  assert.equal(acrossReport?.instantProfitProfile?.archetype, 'INTENT_BRIDGE_SPOKE');
  assert.ok(acrossReport?.executablePayloadTemplate?.includes('spokePool.fillRelay'));

  // Test Non-Zero Fee Flashloan Invariant Rejection
  const candidateWithFee = engine.normalizeCandidate({
    ...canonicalSignals[2],
    signalId: 'sig-fee-violator',
    rawPayload: {
      ...canonicalSignals[2].rawPayload,
      statutoryFeesBps: 9 // 0.09% fee violates zero-capital invariant
    }
  });
  const feeTask = await engine.verifyCandidate(candidateWithFee, { simulateFeeNonZero: true });
  assert.equal(feeTask.status, 'REJECTED');
  assert.equal(feeTask.rejectionReason, 'FLASHLOAN_FEE_NON_ZERO');

  // Test Low Bounty Invariant Rejection
  const candidateLowBounty = engine.normalizeCandidate({
    ...canonicalSignals[0],
    signalId: 'sig-low-bounty',
    rawPayload: {
      ...canonicalSignals[0].rawPayload,
      liquidationBonusBps: 30 // 30 bps is too low
    }
  });
  const bountyTask = await engine.verifyCandidate(candidateLowBounty, { simulateInsufficientBounty: true });
  assert.equal(bountyTask.status, 'REJECTED');
  assert.equal(bountyTask.rejectionReason, 'LIQUIDATION_BOUNTY_BELOW_THRESHOLD');

  console.log('✅ Instant Profit Discovery & Invariant Verification Pipeline Verified Successfully');
}

async function runE2E() {
  console.log('=== Running Full End-to-End Discovery Pipeline ===');
  const engine = new UnboundedSearchEngine({ dryRun: true });
  const mixedInputs = [
    validLead,
    {
      ...validLead,
      signalId: 'sig-sui-deepbook-v3',
      claimedName: 'DeepBook v3 Sui',
      targetChain: 'sui',
      rawPayload: {
        chain: 'sui',
        contractAddress: '0xdee9',
        claimedCapabilities: ['hot_potato_flashloan', 'clob_ptb'],
        statutoryFeesBps: 0,
        tvl: 85000000
      }
    },
    { malformed: 'invalid payload' }
  ];

  const result = await engine.executeDiscoveryRun(mixedInputs);
  assert.equal(result.totalSignalsScanned, 3);
  assert.equal(result.acceptedSignalsCount, 2);
  assert.equal(result.quarantinedCount, 1);
  assert.equal(result.verifiedCount, 2);
  assert.equal(result.reports.length, 2);
  assert.equal(result.reports[0].protocolName, 'Euler v2 EVC');
  assert.equal(result.reports[1].protocolName, 'DeepBook v3 Sui');
  console.log('=== Full E2E Pipeline Verified Successfully ===');
  console.log(JSON.stringify(result, null, 2));

  await testInstantProfitIntegrations();
}

async function main() {
  if (targetEdge === 'EDGE-01') {
    await testEdge01();
  } else if (targetEdge === 'EDGE-02') {
    await testEdge02();
  } else if (targetEdge === 'EDGE-03') {
    await testEdge03();
  } else if (targetEdge === 'EDGE-04') {
    await testEdge04();
  } else if (targetEdge === 'EDGE-05') {
    await testEdge05();
  } else {
    // Run all
    await testEdge01();
    await testEdge02();
    await testEdge03();
    await testEdge04();
    await testEdge05();
    await runE2E();
  }
}

main().catch(err => {
  console.error('Smoke test failed:', err);
  process.exit(1);
});
