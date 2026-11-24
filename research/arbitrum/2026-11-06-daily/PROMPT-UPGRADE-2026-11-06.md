# Arbitrum Prompt Upgrade v1.07 -> v1.08 — 2026-11-06

> AutoResearch prompt upgrade codifying Rule #10 (Stylus ArbOS 61 Activation Gate & Timeboost Fair Sequencing Protection Invariant) and expanding monitoring surfaces from 29 to 32.

---

## 1. Upgrade Summary

- **From Version:** `v1.07` (2026-11-05)
- **To Version:** `v1.08` (2026-11-06)
- **Rule Added:** **Rule #10** (Stylus ArbOS 61 Activation Gate & Timeboost Fair Sequencing Protection Invariant)
- **Total Rules:** 10 rules
- **Total Monitoring Surfaces:** 32 surfaces (added #30: Stylus ArbOS 61 Forum & Constitutional AIP Registry; #31: Timeboost Priority Auction Sequencer Fast Feed WebSocket; #32: Camelot v3 CLMM Liquidity & Sizing Engine)

---

## 2. Rationale & Empirical Justification

1. **Stylus Activation Governance Pipeline:**
   - While `ArbOwner.setWasmActivationGas` remains set at $2^{64}-1$, the Constitutional AIP advances towards establishing ArbOS 61-backed verified activation. Agent tooling must separate pre-compiled WASM simulations from live execution attempts.
2. **Timeboost Priority Fee Protection:**
   - With 97% of priority fees flowing directly into the DAO Treasury, bots engaged in competitive backrunning must avoid non-refundable bidding traps during network congestion.

---

## 3. Specification of Rule #10

### Rule #10 (Stylus ArbOS 61 Activation Gate & Timeboost Fair Sequencing Protection Invariant)
1. **Pre-Activation WASM Gating:**
   - Production keeper and payment contracts must not attempt to deploy unverified Rust WASM contracts to Arbitrum One Mainnet until the Stylus Activation Contract has executed via DAO vote. Codebases must verify contracts locally using `cargo stylus check --wasm-file-path`.
2. **Timeboost Non-Refundable Bid Shield:**
   - Transaction submission pipelines must cap sequencer priority bid fees at a maximum of 0.10 Gwei unless an explicit preflight simulation proves the net expected profit exceeds the bid by at least 3.0x.
3. **Liquidation Target Sentinel Invariant:**
   - When monitoring Morpho Blue liquidations on Arbitrum One (e.g. Target `0x742d...`), health factor calculations must update in real time based on Chainlink and Uniswap TWAP price feeds to prevent expired transaction dispatch.
