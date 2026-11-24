# Prompt Upgrade — 2026-10-31 (v1.04 → v1.05)

> Documents the canonical daily research prompt upgrade for **Arbitrum** (`research/arbitrum/00-daily-research-prompt.md`, `v1.04` → **`v1.05`**).

---

## 1. New & Refined Invariant Rules

### Rule #04 (Stylus ArbOS 61 Activation Gate & Audit Verification — Refined)
1. **Pause Gate Across All Three Chains:** `ArbOwner.setWasmActivationGas` remains at `2^64 - 1` across **Arbitrum One, Arbitrum Nova, and Arbitrum Sepolia**. Never attempt live deployment scripts on testnet or mainnet while this parameter is saturated.
2. **ArbOS 61 Native Compatibility:** The proposed reopening contract (`[Constitutional] AIP: Stylus Activation Contract`) operates natively on **ArbOS 61** capabilities without requiring a core network hardfork.
3. **Mandatory Audit & Multisig Gate:** Activation will be granted strictly upon submission of an independent network-stability audit by **Trail of Bits** (focusing on DoS and chain-liveness vectors) and co-signing by the Arbitrum Foundation multisig.

### Rule #06 (Morpho & Fluid USDG Incentive & Growth Program Invariant — New)
1. **USDG 2M ARB Incentive Verification:** When evaluating USDG liquidity routing on Arbitrum One, monitor the Arbitrum Foundation's 2,000,000 ARB Stablecoin Growth Program.
2. **30-Day $10M TVL Threshold:** Do not model ARB incentive distributions (200,000 ARB per protocol) unless the target vault maintains a 30-day time-weighted average of >= $10M in USDG TVL.
3. **Dual Protocol Coverage:** Prioritize indexing across **Morpho Blue** (`0x6c247b1F6182318877311737BaC0844bAa518F5e` on Arbitrum) and **Fluid Protocol** (Lending & DEX) as primary Day-1 USDG deployment venues.

---

## 2. Metric & Baseline Additions

- **Arbitrum One Telemetry (Block `519,875,726`)**:
  - Chain ID: `42161` (`0xa4b1`)
  - Base Fee: `0.020000 Gwei` (20,000,000 wei)
  - Gas Price: `0.020090 Gwei` (20,090,000 wei)
  - Max Priority Fee: `0.000000 Gwei` baseline
- **Protocol TVL Distribution (DefiLlama)**:
  - Total Arbitrum One TVL: **`$1.430B`**
  - Aave v3 Arbitrum: **`$487.61M`**
  - GMX EVM: **`$196.03M`**
  - Morpho Blue Arbitrum: **`$168.03M`**
  - Fluid Protocol (Lending + DEX): **`$153.08M`**
  - Uniswap v3 Arbitrum: **`$128.67M`**
  - Pendle v2 Arbitrum: **`$53.61M`**
  - Camelot (v2 + v3): **`$6.91M`**
  - ARB Token Price: **`$0.1620`**

---

## 3. Surface Additions

- **Surface #26:** Arbitrum BoLD Dispute Monitor & Stage 2 Decentralization Portal (`https://l2beat.com/scaling/projects/arbitrum#stage-2`).
- **Surface #27:** Fluid Protocol Arbitrum Analytics & USDG Vaults (`https://fluid.instadapp.io`).

---

## 4. Daily Queries Added

- What is the current status of the Trail of Bits security audit for `AIP: Stylus Activation Contract`?
- Have Morpho Blue or Fluid crossed the $10M 30-day average USDG TVL threshold for the 200,000 ARB reward?
- What are the 24h cumulative priority fees routed to the Arbitrum DAO Treasury under continuous PGA?
- Does `n-payment/src/adapters/arbitrum.ts` enforce dynamic `eth_maxPriorityFeePerGas` bidding during PGA rounds (Rule #01)?

---

## 5. Preflight Checklist Extension (v1.05)

*Extend v1.04 preflight query with:*
> *"...and — new — does the pipeline confirm that no testnet/mainnet Stylus activations are scheduled while `setWasmActivationGas` remains at `2^64 - 1` pending the ArbOS 61 Trail of Bits audit (Rule #04), and verify whether USDG lending vaults on Morpho or Fluid satisfy the $10M 30-day TVL criteria for the Arbitrum Stablecoin Growth Program (Rule #06)?"*
