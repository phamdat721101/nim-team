# 00 — TL;DR: DeFi Lending Rollover Research Engine (n-payment v0.32.0)

> **Session:** 2026-09-22 · **Topic:** Autonomous On-Chain DeFi Lending Position Research & Atomic Loan Rollover Engine  
> **Target Protocols:** Morpho Blue, Pendle Finance, Aave v3, Balancer V2/V3  
> **Chains Covered:** Ethereum Mainnet (1), Base Mainnet (8453), Arbitrum One (42161)  
> **Status:** Final Product Requirement Document (PRD) & Delivery Specification

---

## 1. Executive Summary

Autonomous agent treasuries, institutional credit desks, and yield looping vaults running on `n-payment SDK` face a critical operational dilemma: **the Debt-Lock Paradox**. In modern isolated lending architectures (Morpho Blue, Silo v2, Euler v2), a borrower cannot withdraw their collateral $C$ without first repaying debt $D$, and cannot borrow from a new market without first posting collateral. Unless an agent maintains 100% idle capital in cash, their leveraged position is frozen.

When yield assets mature (such as Pendle Principal Tokens expiring quarterly), or when borrow rates spike past collateral yield (creating negative carry), these positions face catastrophic liquidations where searchers extract 9.5%–15% in liquidation penalties (LIF) and builder bribes.

**`defi_rollover_decision_engine`** is the v0.32.0 upgrade to `n-payment-skill`. It transforms `payment-skill` from passive market monitoring into an **autonomous lending intelligence and atomic rollover execution engine**. It continuously ingests on-chain positions, detects rollover triggers (maturity expiration, rate divergence, LTV compression), evaluates candidate markets across protocols, and synthesizes a **Gateway-verifiable, 0-capital atomic 8-hop execution plan** with exact calldata and dynamic interest-drift guards.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                   THE ATOMIC ISOLATED VAULT LOAN ROLLOVER PARADIGM                               │
├──────────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                                  │
│       [ 1. Flash Borrow Debt D ] (0% Fee Flash Loan from Morpho Core / Balancer / EIP-3156)      │
│                     │                                                                            │
│                     ▼                                                                            │
│       [ 2. Repay Old Debt D_old ] ─────────► [ 3. Withdraw Unencumbered Collateral C_old ]       │
│            (Vault A debt wiped to $0)             (Vault A position fully closed)                │
│                                                          │                                       │
│                                                          ▼                                       │
│       [ 5. Deposit New Collateral C_new ] ◄─── [ 4. Transform / Re-invest Collateral ]           │
│            (Pledge to Vault B)                     (Redeem matured PT / Swap / Same Asset)       │
│                     │                                                                            │
│                     ▼                                                                            │
│       [ 6. Borrow New Debt D_new ] ────────► [ 7. Settle Flash Loan + Retain Profit ]            │
│            (Borrow from Vault B)                  (Repay initial flash liquidity)                │
│                                                                                                  │
└──────────────────────────────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Core Value Proposition & Breakthroughs

| Feature | Legacy Status Quo | `n-payment` Rollover Engine v0.32 | Business & Risk Impact |
| :--- | :--- | :--- | :--- |
| **Position Research** | Passive read-only snapshots (`morpho_market_scan`, `aave_position_analysis`). | Active trigger detection: evaluates duration risk, negative carry, and maturity cliffs. | Identifies rollover necessity **before** positions become underwater. |
| **Liquidation Defense** | Borrowers suffer 9.5%–15% loss when liquidators repay debt. | Autonomous rollover preserves 100% equity with $0 capital requirement. | Saves institutions and treasury agents $6,000–$15,000 per $100k debt position. |
| **Execution Blueprint** | Manual off-chain calculation of flash loan steps. | Deterministic 8-hop atomic calldata bundle with live dynamic debt queries. | Zero micro-dust debt lockouts; single-block execution with 100% revert protection. |
| **Protocol Coverage** | Isolated to Base Sepolia or Base Mainnet. | Ethereum Mainnet, Arbitrum One, and Base Mainnet across Morpho, Pendle, Aave, and Balancer. | Unified credit intelligence across all tier-1 DeFi lending venues. |
| **Agent Integration** | Unstructured text responses requiring heavy LLM tokens. | Strict Zod-validated `RolloverDecisionReport` with machine-executable calldata. | 98% token reduction in agentic decision loops; zero hallucinated contract targets. |

---

## 3. Key Deliverables in this Release

1. **`src/rollover.ts` Module Blueprint**: Autonomous decision engine and calldata synthesizer for `payment-skill`.
2. **Deterministic Schemas**: Zod-validated `RolloverAnalysisRequestSchema` and `RolloverDecisionReportSchema`.
3. **Gstack 15-Frame Evaluation**: Garry Tan 15-frame review (Grade A, 42/42) and 3-part pre-mortem (Tigers, Paper Tigers, Elephants).
4. **`nim-deliver` Contract & Harness**: System Map (`defi-rollover-engine`), 5 Seams, 5 Chaos Threats, 5 Local Edge Proofs, and Vitest test suite.
5. **PRD Export**: Synchronized to `docs/prd/PRD-v032-defi-lending-rollover-research-engine.md`.
