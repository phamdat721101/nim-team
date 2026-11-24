# Flare Research Prompt Upgrade (v4.15 -> v4.16)

> **Date:** 2026-09-30 (Wednesday)  
> **Topic:** [Flare Network](../README.md) | **Session:** `2026-09-30-daily`  
> **Target File:** [`research/flare/README.md`](../README.md) & [`research/flare/2026-06-15-flare-ecosystem-deep-dive/07-daily-research-prompt.md`](../2026-06-15-flare-ecosystem-deep-dive/07-daily-research-prompt.md)  
> **New Rules:** Adds **Rule #19** and **Rule #20** (Total: 30 rules)  
> **New Monitoring Surfaces:** Adds **Surfaces #68–#72** (Total: 72 surfaces)  

---

## 1. Upgrade Rationale & Architectural Motivation

The late September 2026 research sweep establishes three profound advancements across the Flare Network that must be formalized into our research prompt:

1. **FIP.16 Empirical Deflationary Validation**:
   The tokenomics upgrade has proven on-chain efficacy: 21.5B FLR staked (+34%), inflation reduced to 3%, and base fee adjustments accelerating the daily burn rate by >10x. The FIRE entity is now actively funneling protocol revenues into open-market buybacks and burns. Research agents must track net emission velocity rather than gross inflation.

2. **FXRP One-Year Anniversary & Collateral Deepening**:
   With 145.2M FXRP minted and ~90% locked in DeFi, FXRP is no longer a speculative wrap; it serves as premier collateral in Sentora's Morpho market to borrow native RLUSD. Research prompts must actively monitor cross-chain RLUSD debt origination on Flare.

3. **Flare 2.0 Confidential Compute (FCC) Q4 Target**:
   With Songbird canary trials concluding under STP.13, TEE-based privacy enclaves and Protocol Managed Wallets (PMW) are transitioning to mainnet readiness, opening new institutional RWA confidential settlement surfaces.

---

## 2. Text of New Rules

### Rule #19: FIP.16 Deflationary Tokenomics & FIRE Protocol Revenue Tracker
```
1. Net Emission Velocity Calibration:
   - Track daily net token emissions by calculating (Daily Gross Staking Inflation @ 3% ceiling) minus (Transaction Base Fee Burns + FIRE Programmatic Buyback Burns).
   - Re-calibrate staked FLR ratio against the 21.5 Billion FLR baseline.

2. Protocol Revenue Capture:
   - Monitor the FIRE (Flare Income Reinvestment Entity) revenue treasury across FAssets mint/redeem fee distributions, Smart Account creation levies, and FDC state proof verification fees.
```

### Rule #20: FAssets Multi-Asset & Morpho RLUSD Collateral Invariant
```
1. FXRP Collateral & Loan Utilization:
   - Track FXRP utilization against the 145.2M minted baseline, asserting that at least 80% remains productive in yield-bearing vaults or lending markets.
   - Monitor the Sentora Morpho market specifically for FXRP-collateralized RLUSD debt volume, borrowing APY, and liquidation health factors.

2. Multi-Asset Pipeline (FBTC & FDOGE):
   - Monitor Songbird canary testing for FBTC and FDOGE FAssets contracts, tracking bridge collateral ratios and agent pool capacities prior to mainnet deployment.
```

---

## 3. New Monitoring Surfaces (#68 to #72)

- **Surface #68 (`flare.fip16.burn_rate`):** Daily on-chain FLR burn volume from base gas fees and FIRE buyback execution.
- **Surface #69 (`flare.fassets.anniversary_tvl`):** Total FXRP minted (145.2M baseline) and percentage deployed in DeFi vaults vs idle wallet holdings.
- **Surface #70 (`flare.morpho.rlusd_borrow`):** Total RLUSD borrowed against FXRP collateral on Flare’s Sentora Morpho instance.
- **Surface #71 (`flare.fire.revenue_accumulation`):** Total USD-denominated protocol revenue captured by the FIRE treasury entity.
- **Surface #72 (`flare.fcc.tee_enclave_status`):** Protocol Managed Wallet (PMW) uptime, attestation verification latency, and mainnet deployment readiness on Songbird.
