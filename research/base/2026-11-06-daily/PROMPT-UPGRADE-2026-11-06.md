# Base Prompt Upgrade v1.07 -> v1.08 — 2026-11-06

> AutoResearch prompt upgrade codifying Rule #10 (Superchain Interop ERC-7802 Cross-Rollup Flash Solvency & Sub-Cent L2 Settlement Gate) and expanding monitoring surfaces from 29 to 32.

---

## 1. Upgrade Summary

- **From Version:** `v1.07` (2026-11-05)
- **To Version:** `v1.08` (2026-11-06)
- **Rule Added:** **Rule #10** (Superchain Interop ERC-7802 Cross-Rollup Flash Solvency & Sub-Cent L2 Settlement Gate)
- **Total Rules:** 10 rules
- **Total Monitoring Surfaces:** 32 surfaces (added #30: Superchain ERC-7802 Cross-L2 Message Relayer Telemetry; #31: Aerodrome Slipstream CLMM Sub-Block Volume Monitor; #32: cbBTC Morpho Blue Utilization Index)

---

## 2. Rationale & Empirical Justification

1. **Superchain Interoperability Acceleration:**
   - Standardized cross-L2 token messaging via ERC-7802 allows unified liquidity bridging between Base, OP Mainnet, and Zora without wrapping delays. Agents executing cross-rollup arbitrage must verify relayer finality before dispatching dependent legs.
2. **Sub-Cent Fee Stability:**
   - Base gas price remains pegged at 0.006 Gwei with blob throughput stable under EIP-4844, validating zero-fee paymaster allowances for production agent fleets.

---

## 3. Specification of Rule #10

### Rule #10 (Superchain Interop ERC-7802 Cross-Rollup Flash Solvency & Sub-Cent L2 Settlement Gate)
1. **Cross-L2 Token Finality Check:**
   - Autonomous agents executing cross-chain balance rebalancing across Superchain rollups via ERC-7802 must verify that source-chain burn events are verified by L1 dispute contracts prior to releasing destination credit.
2. **Sub-Block Execution Conformance:**
   - When submitting priority transactions during volatile market dislocation periods, agents must submit bundles directly to Flashblocks builder endpoints rather than public JSON-RPC to avoid front-running.
3. **cbBTC Collateral Health Verification:**
   - Position tracking engines must refresh cbBTC oracle prices and utilization metrics at least once every 10 blocks (20 seconds) when market utilization exceeds 85%.
