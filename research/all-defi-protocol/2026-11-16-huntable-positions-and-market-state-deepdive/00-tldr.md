# 00 — TL;DR: Latest Market State & Comprehensive Huntable Positions Census

## Executive Summary

As the crypto market opens Monday morning (November 16, 2026, 09:30 GMT+7 / 02:30 UTC), a comprehensive multi-chain census across **Base Mainnet**, **Arbitrum One**, **Robinhood Chain**, and **Sui Mainnet** reveals **over $105.2 Million USD in near-insolvency debt** distributed across four actionable hunting archetypes:

1. **The LST/LRT Correlated Looping Hotlist (Base Mainnet — $6.3M Debt, 135–212 bps Buffer)**:
   - High-leverage recursive stakers in `wstETH/WETH`, `weETH/WETH`, and `cbETH/WETH` are compressed within **1.33% to 2.08% of liquidation**.
   - Top immediate targets:
     - `weETH/WETH` (`0x13B3...1BBB`): **$442,006 Debt** | **HF: 1.01405** (Drop needed: **-1.38%**) | Bounty: **+$19,890 USD**.
     - `wstETH/WETH` (`0xc8DF...39FD`): **$368,141 Debt** | **HF: 1.01355** (Drop needed: **-1.33%**) | Bounty: **+$16,566 USD**.
     - `cbETH/WETH` (`0x0e28...4cFE`): **$264,147 Debt** | **HF: 1.01909** (Drop needed: **-1.87%**) | Bounty: **+$11,887 USD**.
     - `weETH/WETH` (`0x7932...7177`): **$331,450 Debt** | **HF: 1.02128** (Drop needed: **-2.08%**) | Bounty: **+$14,915 USD**.
   - **Why this is the highest EV lane**: Correlated markets have LLTV of 94.5%–96.5%. A minor 1.3% depeg, oracle price lag, or DEX discount immediately pushes these positions below $HF < 1.000000$.

2. **The Institutional USDG Yield Carry Cluster (Arbitrum One — $94.6M Debt, 101–288 bps Buffer)**:
   - Institutional borrowers looping `syrupUSDG` against `USDG` (Maple Finance high-yield pool).
   - Top immediate targets:
     - `syrupUSDG/USDG` (`0x6EFc...1177`): **$7,318,482 Debt** | **HF: 1.01010** (Drop needed: **-1.00%** / 101 bps).
     - `syrupUSDG/USDG` (`0x502D...8fB3`): **$13,676,142 Debt** | **HF: 1.01314** (Drop needed: **-1.30%** / 131 bps).
     - `syrupUSDG/USDG` (`0x086e...E327`): **$24,124,172 Debt** | **HF: 1.01654** (Drop needed: **-1.63%** / 165 bps).

3. **Robinhood Chain Stock-Collateral & Retail Drift (Chain ID 4663)**:
   - `ORBIT / SPCX` (`0xAE85...4eBe`): **$2,424 Debt** | **HF: 1.06705** (Drop needed: **-6.28%**) | First-come 12.7% LIF bonus = **+$307 USD**.
   - `ORBIT / SPCX` (`0xFd44...4d2E`): **$5,011 Debt** | **HF: 1.11378** (Drop needed: **-10.22%**) | Bonus: **+$636 USD**.
   - `wsNET / USDG`: $182 debt at **HF 1.0175** with 128.5% borrow APR (pure time decay liquidation).

4. **Sui NAVI Protocol Borrower Stream**:
   - Monitored live via `BorrowEvent` stream (30 active borrowers).
   - Closest mid-tier ($200–$2,500): `0x997e3d...` ($2,449 debt) at **HF 1.2452**.
   - Whale radar: `0x5ee7b9...` ($13,834,407 debt) at **HF 1.0791** (7.9% buffer).

---

## Comprehensive Opportunity Matrix

| Chain | Primary Target | Debt ($ USD) | Current HF | Buffer to Liq | Required Drop | Estimated Bonus | Priority |
|---|---|---|---|---|---|---|---|
| **Base** | `wstETH/WETH` (`0xc8DF...`) | $368,141 | **1.01355** | **135.5 bps** | **-1.33%** | +$16,566 USD | 🚨 **P0 (Immediate)** |
| **Base** | `weETH/WETH` (`0x13B3...`) | $442,007 | **1.01405** | **140.5 bps** | **-1.38%** | +$19,890 USD | 🚨 **P0 (Immediate)** |
| **Base** | `cbETH/WETH` (`0x0e28...`) | $264,147 | **1.01909** | **190.9 bps** | **-1.87%** | +$11,887 USD | 🚨 **P0 (Immediate)** |
| **Base** | `weETH/WETH` (`0x7932...`) | $331,450 | **1.02128** | **212.8 bps** | **-2.08%** | +$14,915 USD | 🚨 **P0 (Immediate)** |
| **Arbitrum** | `syrupUSDG/USDG` (`0x6EFc...`) | $7,318,482 | **1.01010** | **101.0 bps** | **-1.00%** | +$329,331 USD | ⚠️ **P1 (Oracle/Depeg)** |
| **Robinhood** | `ORBIT/SPCX` (`0xAE85...`) | $2,424 | **1.06705** | **670.5 bps** | **-6.28%** | +$307 USD | 🎯 **P1 (Retail 12.7%)** |
| **Base** | `PT-sjEUR/jEUR` (`0x00F3...`) | $10,761 | **1.01576** | **157.6 bps** | **-1.55%** | +$484 USD | 🎯 **P1 (Fixed Rate)** |
| **Sui** | `NAVI Whale` (`0x5ee7...`) | $13,834,407 | **1.07910** | **791.0 bps** | **-7.33%** | +$691,720 USD | 📡 **P2 (Radar)** |
