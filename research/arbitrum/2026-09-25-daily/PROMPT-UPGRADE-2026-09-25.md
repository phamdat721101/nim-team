# Prompt Upgrade — v1.00 → v1.01 (2026-09-25)

**Date:** 2026-09-25 (Friday — inaugural daily research session)  
**Topic:** [Arbitrum](../README.md)  
**Status:** Live & Enforced  
**Upgrade Magnitude:** Inaugural Milestone (formalizes v1.01 daily research prompt; adds Rule #01 and Rule #02; establishes 14 canonical monitoring surfaces)  

---

## 1. Upgrade Summary

- **Prior Version:** `v1.00` (Baseline prompt scaffold in `00-daily-research-prompt.md`)
- **New Version:** `v1.01` (**2 rules, 14 surfaces**)
- **Key Additions:**
  - **Rule #01 (PGA & Fast Feed Execution Invariant):**
    1. **Dynamic Priority Gas Bidding:** Agents and transaction builders interacting with Arbitrum One post-September 24, 2026 MUST NOT assume fixed or zero priority fees. All latency-sensitive or de-risking calls (e.g. OpenX collateral protection, debt rollovers) must query the live Priority Gas Auction (PGA) priority fee histogram and bid in the target decile (e.g. 90th percentile for urgent liquidation defense).
    2. **Fast Feed Ingestion Requirement:** High-frequency monitoring daemons must ingest the Arbitrum Fast Feed websocket over public JSON-RPC polling to detect state transitions sub-block (<50ms).
    3. **DAO Treasury Capture Awareness:** Acknowledge that 97% of PGA priority fee revenues are programmatically transferred to the Arbitrum DAO treasury (with 3% to the developer guild), transforming transaction priority bidding into an on-chain funding loop for public goods.
  - **Rule #02 (Stylus WASM 96 KB Bytecode Constraint & Fixed-Point Math Invariant):**
    1. **Monolithic Binary Size Verification:** Stylus smart contracts compiled in Rust, C, or C++ must adhere strictly to the expanded 96 KB bytecode limit (up from 24 KB). Verify compiled WASM binary sizes with `cargo stylus check --wasm-file <path>` before initiating on-chain deployment.
    2. **Deterministic High-Precision Math:** Never calculate compound borrow rates, health factor adjustments, or liquidation boundaries inside probabilistic LLM context windows. Offload all computations to deterministic Stylus WASM contracts or verified mathematical libraries using standard Ray (27 decimals) or Wad (18 decimals) fixed-point formats.
    3. **EVM Interoperability Gate:** Ensure Stylus contracts interacting with EVM Solidity contracts conform to standard Solidity ABI encoding (`stylus-sdk` ABI macros), verifying address checksums and reentrancy guards across execution boundaries.
  - **Canonical Surfaces Established (14 surfaces):**
    1. `arbitrum.io` & `docs.arbitrum.io` — core portal & Nitro developer documentation.
    2. `docs.arbitrum.io/stylus` — official Stylus WASM SDK and guides.
    3. `arbitrumhub.io` / Snapshot — Arbitrum DAO governance proposals, treasury voting, and watchdog reports.
    4. `defillama.com/chain/Arbitrum` — TVL ($1.62B), DEX volumes, protocol breakdowns.
    5. `l2beat.com/scaling/projects/arbitrum` — Total Value Secured (TVS $13.2B+), TPS, and BoLD Stage 2 decentralization status.
    6. `arbiscan.io` & Arbiscan Gas Tracker — On-chain block execution, PGA priority fees, contract verification.
    7. `x.com/arbitrum` & `x.com/arbitrum_dao` — Official foundation and DAO announcements.
    8. `Arbitrum Fast Feed Websocket` — Sequencer sub-block transaction streaming feed.
    9. `Arbitrum Expansion Program (AEP) Registry` — Orbit L2/L3 registry and 10% fee tracking.
    10. `Robinhood Chain Explorer` — Institutional Orbit chain metrics, tokenized equity dividends (NVDA, PFE), and synthetic stock activity.
    11. `CoinGecko` (id: `arbitrum`) — Live ARB token price, market capitalization, and volume.
    12. `Aave v3 Arbitrum Pool` (`app.aave.com`) — Lending pool deposits ($505M+ TVL) and borrow rate curves.
    13. `GMX v2 Arbitrum` (`gmx.io`) — Perpetual volume, GM pool yields, and liquidation events.
    14. `Offchain Labs GitHub` (`github.com/offchainlabs`) — Nitro node, stylus-sdk, and BoLD repository releases.

---

## 2. Rules Full Text

```markdown
### Rule #01 (PGA & Fast Feed Execution Invariant)
1. **Dynamic Priority Fee Bidding:** For all transaction execution on Arbitrum One post-Sep 24 2026, agents must query `eth_maxPriorityFeePerGas` or recent block fee percentiles. Never submit transactions with zero or static priority fees when executing time-sensitive or financial operations (e.g. debt repayment, liquidation prevention, collateral top-ups).
2. **Sub-Block Event Monitoring:** Production monitoring daemons must connect to the Arbitrum Fast Feed websocket for sub-second sequencer feedback (<50ms). Public RPC polling is acceptable only as a cold-start fallback.
3. **PGA Economic Discipline:** Account for the 97% DAO treasury revenue split when evaluating priority fee economics. Priority gas bids are non-refundable sequencer queue auctions.

### Rule #02 (Stylus WASM 96 KB Bytecode Constraint & Fixed-Point Math Invariant)
1. **Bytecode Verification:** All Stylus Rust contracts must be compiled and validated against the 96 KB limit using `cargo stylus check`. Modularize or strip debug symbols if uncompressed bytecode exceeds 96 KB.
2. **Deterministic Computation:** Offload all lending interest accrual, APY compounding, and health factor math to deterministic smart contract logic. Never perform financial arithmetic inside LLM generative context.
3. **Cross-VM Interoperability:** Validate ABI signature hashes and storage layout when calling Solidity contracts from Stylus or vice versa.
```

---

## 3. Mandatory Query Added

For every Arbitrum transaction submission or contract architecture task:  
*“Does this transaction evaluate live PGA priority fees and subscribe to Fast Feed for sub-block confirmation, and does the Stylus contract verify within the 96 KB bytecode limit with deterministic fixed-point math?”*

---

## 4. Why This Upgrade

The September 24, 2026 transition from Timeboost to Priority Gas Auctions (PGA), alongside the 4x expansion of Stylus smart contract size (96 KB), fundamentally alters Arbitrum's transaction economics and computational power. Codifying Rule #01 and Rule #02 ensures all workspace agents (OpenX, n-payment, HyperMove) operate with institutional reliability and optimal gas efficiency on Arbitrum One.
