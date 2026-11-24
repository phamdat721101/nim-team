# AutoResearch Prompt Upgrade: All DeFi Protocol (v1.00 -> v1.01)

**Date:** 2026-11-03  
**Artifact:** `research/all-defi-protocol/00-daily-research-prompt.md`  
**Prior Version:** `v1.00` (Initial bootstrap)  
**Upgraded Version:** `v1.01`  
**Discipline:** Enforce, don't instruct. Strict zero-balance-sheet middleware invariants, verified singletons, and sub-block MEV streaming.

---

## Executive Summary of Upgrades

The initial bootstrap of the All DeFi Protocol daily research prompt covered generalized decentralized finance concepts. Through empirical analysis of current protocol mechanics across 14 chains, the prompt has been upgraded to **`v1.01`**, formalizing **8 Invariant Rules**, expanding to **28 Canonical Monitoring Surfaces**, and mapping direct deliverables across all **13 Workspace Products**.

---

## Key Rule Codifications

### 1. Rule #01: Singleton Address & Version Scope Gate
- **The Gap:** LLMs frequently blend Aave v3 pool addresses with Aave v4 Hub contracts, or misattribute Morpho Blue's singleton address across non-Ethereum chains.
- **The Codification:** Codified strict separation: Aave v3 vs v4, Morpho Blue verified 14-chain registry, Fluid Dynamic singleton, and Uniswap v4 PoolManager (`0x8366a39cc670b4001a1121b8f6a443a643e40951`). Enforces bytecode verification via `eth_getCode` before queries.

### 2. Rule #03: Flashloan Fee & Profitability Hurdle Gate
- **The Gap:** Agents assuming standard 9 bps or 5 bps flashloan fees fail to leverage 0-fee facilities, making multi-hop arbitrage unviable.
- **The Codification:** Requires exact per-venue fee modeling: Morpho Blue (0 bps), Uniswap v4 transient storage (0 bps), Balancer (0 bps), vs Aave v3 (5 bps). Net profit must exceed $H = \text{Fee}_{\text{flash}} + \text{Fees}_{\text{swaps}} + \text{Gas}$.

### 3. Rule #05: Meta-Vault Curator Timelock & Governance Invariant
- **The Gap:** Passive depositors and automated vaults risk sudden liquidation if external curators alter LLTV or oracle models without notice.
- **The Codification:** Requires verifying a minimum 48-hour timelock on all risk-increasing parameter updates in ERC-4626 Meta-Vaults (Steakhouse, Gauntlet, Sentora). Automated allocation vaults must refuse rebalancing into untimelocked contracts.

### 4. Rule #06: Sub-Block MEV & Latency Alignment Invariant
- **The Gap:** Liquidation bots relying on standard RPC block polling get sandwiched or beaten in Priority Gas Auctions.
- **The Codification:** Directs sentinels to ingest Arbitrum sequencer Fast Feed (sub-50ms) and Base Flashblocks (200ms streaming sub-blocks) via WebSocket connections.

### 5. Rule #07: Stablecoin Reserve Transparency & Partner Yield Model
- **The Gap:** Failure to distinguish between consortium pass-through stablecoins, regulated trust-bank assets, and synthetic carry models.
- **The Codification:** Categorizes USDG (100% reserve yield pass-through to partners), RLUSD (OCC Federal Trust Bank reserve segregation with BNY Mellon custody), and USDe (synthetic basis carry with negative funding risk).

### 6. Rule #08: Pre-Sign Spend Cap & Session Policy Invariant
- **The Gap:** `n-payment` and agent wallet adapters constructing bearer credentials or signing payloads before evaluating session spend caps.
- **The Codification:** Enforces that `validateSessionSpendLimit()` must evaluate synchronously before any wallet signing prompt.

---

## Surface Expansion

Expanded monitoring surfaces from 12 to 28, incorporating:
- `mcp.aave.com` (56 tools, native governance and preview tools).
- Morpho GraphQL API (`badDebt`, `realizedBadDebt`, `fee`).
- Arbitrum Fast Feed sequencer websocket and Base Flashblocks Rollup-Boost stream.
- Global Dollar Network (USDG) consortium portal.
- Ripple XRPL RPC (`xrplcluster.com`, XLS-65 vaults, RLUSD supply).
- Chainlink Data Streams and Pyth low-latency pull oracles.

---

## Verification & Version Tagging
- File: [`research/all-defi-protocol/00-daily-research-prompt.md`](../00-daily-research-prompt.md)
- Status: **Upgraded to v1.01**
- Locked: 2026-11-03
