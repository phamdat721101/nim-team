# 00 — TL;DR: 1-Click Allocation (1inch + Morpho), The Graph Telemetry, & Creditcoin Attestcoin

**Session:** [`2026-09-12-1click-allocation-morpho-1inch-graph-creditcoin`](./README.md)  
**Topic:** [`research/openx`](../README.md)  
**Date:** 2026-09-12  
**Target Environments:** Arbitrum Sepolia (`421614`), Ethereum Sepolia (`11155111`), Creditcoin CC3 Testnet (`102031`)  

---

## Executive Summary

This research synthesizes empirical learnings from `openx-portal/.nim` (working logs, episodic memory, failure lessons, grill PRDs, and delivery contracts) and formalizes the complete technical architecture for **1-Click Multi-Protocol Allocation** into DeFi lending positions across **1inch** and **Morpho Blue** on Arbitrum network testnet (Arbitrum Sepolia). It defines the end-to-end lifecycle: atomic swap-and-deposit execution, continuous microstructure telemetry ingestion via **The Graph**, and multi-chain cryptographic attestation via **Creditcoin Attestcoin** (CC3 Testnet).

```
┌─────────────────────────────────────────────────────────────────────────────────────────────────┐
│                                   END-TO-END PIPELINE ARCHITECTURE                              │
├──────────────────────────┬─────────────────────────────┬────────────────────────────────────────┤
│  1. 1-CLICK ALLOCATION   │  2. REAL-TIME MONITORING    │  3. CRYPTOGRAPHIC PROOF                │
│  (1inch + Morpho Blue)   │  (The Graph Protocol)       │  (Creditcoin Attestcoin)               │
├──────────────────────────┼─────────────────────────────┼────────────────────────────────────────┤
│ • User selects asset     │ • Query Morpho Subgraph     │ • User signs Arbitrum commitment       │
│ • 1inch Router V6 swap   │ • Ingest hourly utilization │ • Gateway verifies receipt on-chain    │
│ • Morpho supplyCollateral│ • Kink headroom calculation │ • Relayer anchors hash on Eth Sepolia  │
│ • Atomic Zap / ERC-4337  │ • Volatility & liquidations │ • CC3 Prover builds Merkle/Header proof│
│ • Zero-gas Fusion delever│ • Degraded fallback mode    │ • Attestcoin verifySingle confirms L1  │
└──────────────────────────┴─────────────────────────────┴────────────────────────────────────────┘
```

---

## Key Pillars of the Research

### 1. Empirical `.nim` Knowledge Synthesis from OpenX Portal
An exhaustive review of all files in `openx-portal/.nim` reveals critical operational lessons and design decisions:
- **`agent-support-log.md` (309 lines, 40+ sessions):** Tracks the evolution of OpenX from basic agent registration to 0G decentralized memory archival and Creditcoin CC3 proof journey. Highlights strict credential separation (never mix admin tokens with client keys) and the need to prevent premature failure claims during asynchronous attestation.
- **`memory.jsonl` (93 verify-cache entries):** Proves the value of deterministic verify caching across runs, saving thousands of tokens and build cycles.
- **`lessons.jsonl` (177 entries):** Documents exact failure modes:
  - Sandboxed Supertest binding failures (`EPERM`) requiring out-of-sandbox test execution.
  - Zsh shell bracket expansion breaking Next.js route paths (`[agentId]`).
  - Hash prefix mismatches (`0x0x`) during calldata preparation.
  - Asynchronous attestation latency: CC3 attestation requires a bounded wait with pending state preservation rather than immediate hard failure.
- **Grill Session `cfd2d0f209f8`:** Established the core trust boundary: **The user signs only a zero-value Arbitrum commitment or an off-chain EIP-712 Fusion intent**. The relayer cannot move user assets, and the UI must never label pending proof as verified.

---

### 2. 1-Click Allocation Architecture (1inch + Morpho Blue on Arbitrum Sepolia)
- **The Challenge:** Depositing an arbitrary wallet token (e.g. Testnet USDC, ARB, or native ETH) into a Morpho Blue market requiring a specific collateral token (e.g. `wstETH`) normally requires 3-4 separate transactions (approval, swap, collateral approval, supply).
- **The Solution:**
  1. **Atomic Allocation Zap Contract (`OpenXAllocationZap.sol`):** Deployed on Arbitrum Sepolia. Takes the user's input token, calls the 1inch Aggregation Router V6 via low-level calldata to execute the optimal route into the collateral asset, and immediately invokes Morpho Blue (`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`) `supplyCollateral(marketParams, assets, msg.sender, "0x")` on behalf of the user.
  2. **Alternative Account Abstraction Flow (ERC-4337 / Privy Smart Wallet):** A single bundled `UserOperation` executing `[Approve 1inch, Swap, Approve Morpho, SupplyCollateral]`, sponsored via a Paymaster.
  3. **Gasless Deleveraging via 1inch Fusion:** When LTV exceeds $32\%$, the operator executes a 1-click rebalance via an off-chain EIP-712 Dutch auction order filled by professional resolvers, requiring zero native gas.

---

### 3. Continuous Microstructure Monitoring via The Graph
- **The Graph Subgraph for Morpho Blue:**
  - Queries `Market`, `Position`, and `MarketHourlySnapshot` entities on Arbitrum Sepolia.
  - Real-time computation of Loan-To-Value (`LTV = debt_usd / collateral_usd`), Health Factor (`HF = (collateral * LLTV) / debt`), and utilization kink headroom (`KinkHeadroom = 90% - current_utilization`).
  - **Graceful Degradation:** If The Graph subgraph endpoint is slow, degraded, or timing out, the agent falls back to on-chain RPC reads (`morpho.position(...)`) and flags data quality as `degraded` in the canonical APSD-L v2.1 statement envelope rather than failing.

---

### 4. Cryptographic Attestation by Creditcoin Attestcoin
- **Dual-Chain Attestation Relay:**
  - Because Creditcoin CC3 Testnet (`102031`) directly attests Ethereum Sepolia (`11155111`) block headers via its consensus attestor network:
  1. The user commits the statement report hash on Arbitrum Sepolia (`StatementCommitmentRegistry`).
  2. OpenX Gateway validates the transaction receipt and derives a canonical receipt hash.
  3. An authorized relayer anchors the hash onto Ethereum Sepolia (`ReceiptAnchor.sol`).
  4. The Gluwa USC SDK (`@gluwa/usc-sdk`) waits for CC3 attestors to confirm the Ethereum Sepolia block height.
  5. The ProofBuilder fetches the Merkle inclusion proof and executes `PrecompileBlockProver.verifySingle(...)` on Creditcoin CC3.
  6. Upon success, Creditcoin emits an immutable attestation verifying that the lending statement and allocation transaction are genuine.

---

## Comparative Protocol Matrix

| Dimension | Standard Manual Flow | OpenX 1-Click Allocation |
|---|---|---|
| **User Friction** | 3-4 on-chain transactions | 1 signature (Atomic Zap or ERC-4337) |
| **Gas Requirement** | Native ETH on Arbitrum | Native ETH or Gasless (Fusion / Paymaster) |
| **Monitoring** | Manual UI inspection | Automated Subgraph ingestion with kink headroom alerts |
| **Risk Boundary** | Unenforced or ad-hoc | Strict LTV $\le 40\%$ hard cap; $\le 32\%$ rebalance trigger |
| **Audit Trail** | Ephemeral block explorer link | Canonical SHA-256 hash verified on Creditcoin CC3 L1 & 0G Storage |

---

## Immediate Next Steps & Deliverables

1. **Deploy `OpenXAllocationZap.sol`** on Arbitrum Sepolia to test atomic 1inch Router V6 swap + Morpho Blue supply in a single transaction.
2. **Configure Subgraph Studio / Goldsky Endpoint** for Morpho Blue Arbitrum Sepolia market telemetry.
3. **Verify CC3 Prover RPC** connectivity and ensure `OPENX_ATTESTCOIN_ENABLED=true` in staging environments.
