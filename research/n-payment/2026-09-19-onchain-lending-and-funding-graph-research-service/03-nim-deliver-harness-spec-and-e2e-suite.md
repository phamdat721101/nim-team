# 03 — Implementation Blueprint: nim-deliver Contract & E2E Verification Suite

> **Session:** 2026-09-19 · **Topic:** Technical Implementation Specification, System Map, Seam Chaos Threats, and E2E Test Suite for `OnchainLendingResearchService`  
> **Target Repository:** `n-payment` (`/Users/phamdat/payment/n-payment/`)  
> **Runtime Target:** Node.js 20+ · TypeScript 5.5+ · Vitest · Viem

---

## 1. System Map & Seam Boundaries

The deterministic System Map defines five modular boundaries and four inter-module seams:

```
+-------------------------------------------------------------------------------+
| SYSTEM MAP: n-payment OnchainLendingResearchService (v0.31.0)                 |
+-------------------------------------------------------------------------------+
|                                                                               |
|  [Module A: Research Client & API Facade]                                     |
|    - Path: src/research/client.ts                                             |
|    - Exports: LendingResearchClient, auditLendingPosition(), generateGraph()  |
|                                                                               |
|          | Seam 1: Validated LendingResearchRequest (Zod Schema Guard)        |
|          v                                                                    |
|                                                                               |
|  [Module B: Multi-Chain Protocol Adapter Registry]                            |
|    - Path: src/research/adapters/registry.ts                                  |
|    - Adapters: MorphoBlueAdapter, AaveV3Adapter, PendleAdapter                |
|                                                                               |
|          | Seam 2: Normalized Event Traces (Liquidate, Repay, Seize, Swap)    |
|          v                                                                    |
|                                                                               |
|  [Module C: Financial Risk & Invariant Engine]                                |
|    - Path: src/research/risk/invariants.ts                                    |
|    - Computes: Macaulay Duration, Carry Deficit, Theoretical vs Realized LIF  |
|                                                                               |
|          | Seam 3: Risk Metrics & Position Health Scores (0 - 100)            |
|          v                                                                    |
|                                                                               |
|  [Module D: Causal DAG Graph Node Report Engine]                               |
|    - Path: src/research/graph/report-engine.ts                                |
|    - Computes: Nodes with verified explorer links, Causal Edges, Markdown     |
|                                                                               |
|          | Seam 4: GraphNodeReport Envelope                                   |
|          v                                                                    |
|                                                                               |
|  [Module E: Agent Treasury & PayRouter Decision Bridge]                       |
|    - Path: src/research/decision-bridge.ts                                    |
|    - Exports: evaluateTreasuryAction(), recommendRolloverOrDeleverage()       |
|                                                                               |
+-------------------------------------------------------------------------------+
```

---

## 2. 5 Seam Chaos Threats & Architectural Defenses

| Chaos ID | Threat Scenario | Seam Vulnerable | Architectural Defense |
|:---|:---|:---:|:---|
| **CHAOS-01** | **Malformed Address / Market ID**: Caller supplies a 20-byte address when the protocol requires a 32-byte market hash. | Seam 1 | **Strict Zod Discriminator Validation**: Rejects malformed identifiers at boundary with typed `InvalidSubjectIdentifierError`. |
| **CHAOS-02** | **RPC Drop / Graph Indexer Timeout**: Public indexer returns 504 Gateway Timeout during high network volatility. | Seam 2 | **Automatic Multi-Tier Fallback**: Falls back from GraphQL indexer to direct chunked `eth_getLogs` RPC calls with exponential jitter retry. |
| **CHAOS-03** | **Zero-Liquidation Quiet Market**: Subject has healthy positions with zero historical liquidations. | Seam 2 / 3 | **Graceful Empty State Synthesis**: Emits an invariant baseline node (Health Factor current state) with risk score 0 without reverting. |
| **CHAOS-04** | **Rebasing / Fee-on-Transfer Collateral**: Collateral balance automatically shrinks/expands between steps. | Seam 3 | **Raw Share to Asset Rounding Guard**: Evaluates debts in immutable protocol shares (`borrowShares`, `collateralShares`) rather than volatile spot balances. |
| **CHAOS-05** | **Self-Liquidation Circular Dependency**: MEV bot liquidates its own position via flash loan, creating circular DAG cycles. | Seam 4 | **Cycle Detection with Tarjan's SCC Algorithm**: Enforces strict acyclic Directed Acyclic Graph topology; breaks circular references into chronological timeline edges. |

---

## 3. 5 Local Edge Proofs & Unbypassable Enforcer Gates

Before any research report is emitted to callers or agent runtimes, `nim-enforcer` verifies five mathematical invariants:

1. **Proof 1: Explorer Link Syntactic Integrity**: Every node must have `standardExplorer` matching regex `^https://(etherscan\.io|basescan\.org|arbiscan\.io|optimistic\.etherscan\.io)/tx/0x[0-9a-fA-F]{64}$`.
2. **Proof 2: LIF Boundedness Guarantee**: Theoretical $LIF$ must satisfy $1.00 \le LIF \le 1.15$. Any calculation outside this interval blocks output.
3. **Proof 3: Health Factor Continuity**: Health factor post-liquidation must strictly exceed health factor pre-liquidation ($HF_{\text{after}} > HF_{\text{before}}$) or account must be 100% closed.
4. **Proof 4: MEV Profit Non-Negativity**: For liquidator nodes, `netSpreadUsd = grossInflow - flashRepay - gasCost - builderBribe`.
5. **Proof 5: Zero-Network Deterministic Fixture**: The complete test suite executes offline using pre-captured on-chain transaction fixtures.

---

## 4. End-to-End Vitest Verification Suite

Below is the complete implementation test suite to be placed in `tests/research.test.ts` within `n-payment`:

```typescript
import { describe, it, expect, vi } from 'vitest';
import { LendingResearchClient } from '../src/research/client.js';
import { ExplorerResolver } from '../src/research/graph/resolver.js';
import { calculateMacaulayDuration, calculateLIF } from '../src/research/risk/invariants.js';

describe('OnchainLendingResearchService E2E Suite', () => {
  describe('ExplorerResolver', () => {
    it('generates valid Etherscan and Phalcon links for Ethereum Mainnet', () => {
      const txHash = '0x52940dc3e4416b3038818bad0d62c1b191451316be2792e58eb553993b930e50';
      const links = ExplorerResolver.resolve('ethereum-mainnet', txHash);
      
      expect(links.standardExplorer).toBe(`https://etherscan.io/tx/${txHash}`);
      expect(links.callTraceExplorer).toBe(`https://phalcon.blocksec.com/tx/eth/${txHash}`);
      expect(links.simulationSandbox).toContain(txHash);
    });

    it('generates valid BaseScan links for Base Mainnet', () => {
      const txHash = '0x1587ff36a749248565802c6d90ac296def2aec833266e66a4a66fc98e8b7d32b';
      const links = ExplorerResolver.resolve('base-mainnet', txHash);
      
      expect(links.standardExplorer).toBe(`https://basescan.org/tx/${txHash}`);
      expect(links.callTraceExplorer).toBe(`https://phalcon.blocksec.com/tx/base/${txHash}`);
    });
  });

  describe('Financial Risk Invariants', () => {
    it('calculates exact Macaulay Duration sensitivity for Pendle PT', () => {
      // 180 days to maturity, 14% initial implied yield
      const duration = calculateMacaulayDuration(180, 0.14);
      expect(duration.modifiedDuration).toBeCloseTo(0.432, 2);
      
      // Yield surge from 14% to 28% (+1400 bps)
      const priceDelta = duration.estimatePriceDelta(0.14);
      expect(priceDelta).toBeLessThan(-0.05); // Price drops > 5%
    });

    it('enforces theoretical LIF bounds for Morpho Blue 86% LLTV', () => {
      const lif = calculateLIF(0.86, 0.05);
      expect(lif).toBeCloseTo(1.095, 3); // 9.5% liquidation bonus
      expect(lif).toBeLessThanOrEqual(1.15);
      expect(lif).toBeGreaterThanOrEqual(1.0);
    });
  });

  describe('Graph Node Report Generation', () => {
    it('assembles a causal DAG from real on-chain transaction receipt fixture', async () => {
      const client = new LendingResearchClient();
      
      const report = await client.auditLendingPosition({
        targetProtocol: 'morpho-blue',
        targetChain: 'ethereum-mainnet',
        targetSubject: {
          type: 'market_id',
          identifier: '0xfc91948b556d7529ad6f5318825286ed2c34d862427b4832817e880a7edbd16e'
        }
      });

      expect(report.reportId).toBeDefined();
      expect(report.nodes.length).toBeGreaterThan(0);
      expect(report.nodes[0].explorerLinks.standardExplorer).toContain('https://etherscan.io/tx/');
      expect(report.metrics.compositeRiskScore).toBeGreaterThanOrEqual(0);
      expect(report.metrics.compositeRiskScore).toBeLessThanOrEqual(100);
      expect(['HOLD', 'REBALANCE_COLLATERAL', 'ROLLOVER_DEBT', 'EMERGENCY_DELEVERAGE'])
        .toContain(report.riskSummary.recommendedAction);
    });
  });
});
```
