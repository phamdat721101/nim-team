# Lessons, Graph Memory Layer and Next-Round Retrieval — 2026-10-28

This document articulates the institutional lessons extracted from Base Round 70 and 71, establishes durable memory citations within `.nim-memory`, and provides exact, bounded retrieval commands to empower subsequent agent rounds to make superior decisions with minimal context consumption.

---

## 1. Extracted Institutional Lessons

All lessons below are cited directly to verified on-chain evidence and committed through `nim-skill` knowledge primitives (`.nim-memory`). In accordance with repository governance, observations are active, while analytical generalizations remain **provisional inferences**. None is an executable procedure until granted explicit owner sign-off.

| Lesson ID | Failure / Optimization Class | Statement & Core Technical Insight | Claim Type | Cited Evidence Source |
|---|---|---|---|---|
| **L1** | `FORCE_TRADE_SOLVENCY_INVARIANT` | Operator directives such as "force trade no matter how much profit" cannot override protocol-level repayment solvency invariants ($\text{balanceAfter} \ge \text{principal} + \text{fee}$) or software hurdle rules. In resting AMM pools, trading without an exogenous dislocation produces mathematically guaranteed reverts. | observation | [`research/base/.../round-records.json`](../../research/base/2026-10-28-base-round71-evidence-first-inventory/evidence/round-records.json) |
| **L2** | `RECALL_CHECK_MUST_PRECEDE_SAVE` | Recalling a lesson into memory without executing a deterministic pre-save predicate allows known errors to reoccur (as observed in R66/R67). Predicate checks (`FORBID_POLICY_VALUE`, `RESULT_MUST_CHANGE_WITH_STATE`) must run before artifact serialization. | observation | [`research/base/.../recall-application.json`](../../research/base/2026-10-28-base-round71-evidence-first-inventory/evidence/recall-application.json) |
| **L3** | `RESTING_AMM_FEE_BARRIER` | At Base block 53199854, the resting WETH/USDC gap (22.95 bps) sits 17.18 bps below the 40.13 bps fee hurdle. Resting AMM equilibrium is maintained by arbitrageurs; no trade can clear without an external price dislocation. | observation | [`evidence/l2-clmm-analysis-base.json`](./evidence/l2-clmm-analysis-base.json) |
| **L4** | `THIN_POOL_TRIGGER_MINIMUM` | On Base, an exogenous sell must reach $\ge \$50,000$ in the 5 bp pool to widen the post-fee gap ($45.06\text{ bps}$) and yield an optimal back-run ($S^* = \$22,204$, gross $+\$10.91$). Sells into the deep 30 bp pool never open an edge. | inference (provisional) | same |
| **L5** | `HOP_PLACEMENT_LEG_SPECIFICITY` | Adding an intermediate hop or splitting routes can reduce slippage ONLY when the non-dislocated exit leg is illiquid (Arbitrum 30 bp pool). On Base, where the exit leg is 44× deeper than the entry leg, extra hops compound fee friction with zero slippage reduction. | inference (provisional) | [`01-history-strategy-routes-and-hops.md`](./01-history-strategy-routes-and-hops.md) |
| **L6** | `APPROVAL_PREDICTION_INVALIDITY` | ERC-20 `Approval` events possess 0.0% precision (0/1,085) for predicting $\ge \$50\text{k}$ swaps over 14,400 blocks. Allowances represent permissions rather than execution intent, and modern aggregators bypass on-chain approvals via Permit2. Approvals must remain descriptive. | observation | [`02-level2-liquidity-ticks-and-approvals.md`](./02-level2-liquidity-ticks-and-approvals.md) |
| **L7** | `SPEC_AST_DEPENDENCY_VERIFICATION` | Specification envelopes (`SPEC-2026-845371`) must verify real AST export symbols (`executableDepth`, `projectPool`) against local workspace packages using `SpecCompiler` to prevent phantom symbol assumptions. | observation | [`research/base/.../compiled-spec.json`](../../research/base/2026-10-28-base-round71-evidence-first-inventory/evidence/compiled-spec.json) |

---

## 2. Contradicted Historical Memory (Graph-Linked, Not Deleted)

Under `nim-memory` integrity standards, conflicting or debunked records are never overwritten or deleted; they are explicitly linked with `contradicts` edges in the knowledge graph:

```
[Knowledge Graph Conflict Resolution]
┌────────────────────────────────────────────────────────┐
│  L1: FORCE_TRADE_SOLVENCY_INVARIANT (flashloan-20261028)│
└───────────────────────────┬────────────────────────────┘
                            │
               contradicts  │  (flags parametric shortfall claims)
                            ▼
┌────────────────────────────────────────────────────────┐
│  Historical Claims:                                    │
│  • base-r63..r67-dual-lender-solvency-invariance       │
│  • base-r63..r67-preflight-simulation-shield           │
│  (discredited: claimed eth_call proof without payload; │
│   treated unused principal as trading shortfall)       │
└────────────────────────────────────────────────────────┘
```

---

## 3. How the Next Agent Retrieves Less Context to Perform Better

Excessive context injection degrades LLM reasoning. The incoming agent should use these exact, bounded commands to retrieve focused evidence without loading raw multi-megabyte traces:

### Step 1: Sub-Budget Query for Prior State & Bounds ($\le 800\text{ tokens}$)
```bash
nim-skill memory query "Base flashloan trigger backrun entry band solvency hurdle" \
  --top-k 4 \
  --budget 1200 \
  --include-provisional
```
*Retrieves the exact $S_{\min}$ bracket ($\ge \$50\text{k}$) and resting gap shortfall without dumping raw snapshots.*

### Step 2: Hydrate Surfaced Record Individually
```bash
nim-skill memory hydrate <record-id> --format xml --budget 600
```
*Never hydrate candidate lists en masse; hydrate only the single relevant record for the current chain.*

### Step 3: Identifier-Aware BM25 Error Pre-Check
```bash
nim-skill search "FORCE_TRADE_SOLVENCY_INVARIANT THIN_POOL_TRIGGER_MINIMUM" \
  --files .nim/lessons.jsonl .nim/agent-support-log.md \
  --top-k 3
```
*Directly surfaces recent mistakes and prevents repeating unvalidated assumptions.*

### Step 4: Execute Deterministic Pre-Save Predicates
Before serializing the next round's records, evaluate:
1. `FORBID_POLICY_VALUE`: `min_profit_raw !== '0'`.
2. `RESULT_MUST_CHANGE_WITH_STATE`: Economic net must not remain static across changing block heights.
3. `HASH_DIFFERS_FROM_PREVIOUS_ROUND`: Fresh inventory hash must differ from prior round unless explicitly declared reused.

---

## 4. Summary Locked Sentence

*"Graph-linked memory isolates historical parametric fallacies, while bounded identifier-aware retrieval allows incoming agents to enforce solvency invariants and $50k trigger entry thresholds at minimal token cost."*
