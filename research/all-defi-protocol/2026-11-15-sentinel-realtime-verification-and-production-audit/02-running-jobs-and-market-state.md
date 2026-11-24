# 02 — Running Jobs, Monitored Pools, and State of the Market

**Date:** 2026-11-15 03:40 UTC. Status audit across production daemons and protocol registries.

---

### 1. Active Running Jobs Fleet

Two background processes run continuously in parallel, governed by autonomous supervisors:

```
[PRODUCTION FLEET STATUS]
├── task-10625: fast-multicall-evm-sentinel.ts --daemon (SUPERVISED)
│   ├── Protocols: Morpho Blue (Base/RH/Arb) + Arcadia v2 (Base) + Aero Slipstream
│   ├── Target Scope: 2,717 Monitored Borrowers
│   ├── Current Speed: ~316 ms per batched cycle
│   ├── Total Cycles Run: 9,010+ cycles (uptime: active)
│   ├── Multi-RPC Resilience: Viem fallback active across 4 nodes per chain
│   └── Revert Losses: $0.00 (100% shielded)
│
└── task-10354: fast-sui-sentinel.ts --daemon
    ├── Protocols: NAVI Protocol + Scallop + DeepBook v3
    ├── Target Scope: 104 Live Monitored Borrowers (NAVI BorrowEvent Stream)
    ├── Current Speed: ~1,600 ms per cycle
    ├── Total Cycles Run: 7,110+ cycles (uptime: active)
    ├── Focus Zone: Mid-Tier ($200 to $2,500 debt) matching 0.7938 SUI gas
    └── Revert Losses: $0.00 (dryRunTransactionBlock shielded)
```

---

### 2. Monitored Universe & Pool Distribution

The sentinel monitors **$832M+ in total borrowing debt** across 4 networks:

| Chain | Network / Protocol | Monitored Borrowers | Active Debt (> $10) | Total Debt Monitored | Key Collateral Assets |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Base** | Morpho Blue / Arcadia | **1,498** | 412 | ~$244.2M | cbBTC, cbETH, WETH, cbXRP, cbDOGE, yoUSD |
| **Robinhood** | Morpho Blue | **1,093** | 388 | ~$465.1M | USDe, USDG, spUSDG, syrupUSDG, wsNET, NVDA |
| **Arbitrum** | Morpho Blue | **126** | 86 | ~$123.4M | WBTC, WETH, sUSDS, ARB |
| **Sui** | NAVI Protocol | **104** | 104 | ~$18.2M | SUI, USDC, NAVX, vSUI, haSUI |
| **Total** | **All 4 Networks** | **2,821** | **990** | **~$850.9M** | — |

---

### 3. State of the Market & Hot Targets Near Liquidation

#### A. Robinhood Chain
- **Top Whale Target:** `spUSDG/USDG` (`0x8986F939...`)
  - **Outstanding Debt:** **$5,217,851 USDG**
  - **Health Factor:** **1.0025** (only **25.3 bps** from liquidation!)
  - **Mechanism:** Exchange-rate oracle loop. If vault yield lags borrow cost, the position falls into liquidation.
- **Interest Drift Target:** `wsNET/USDG` (`0x8ddB67c8...`)
  - **Outstanding Debt:** $3,918 USDG (reduced via repayment)
  - **Health Factor:** 1.0984 (decaying under 128.5% borrow APR).

#### B. Arbitrum One
- **Top Target:** `sUSDS/USDT0`
  - **Outstanding Debt:** **$34,408 USDT0**
  - **Health Factor:** **1.0029** (only **28.9 bps** buffer).
  - **Market:** Stable-pair leverage loop on Morpho Blue Arbitrum.

#### C. Base Mainnet
- **Top Target:** `yoUSD/USDC`
  - **Outstanding Debt:** $11.00
  - **Health Factor:** **1.000615** (only **6.1 bps** buffer).
- **Arcadia Finance v2:**
  - Account `#15062`: **$46,143 debt**, HF **1.1973**.
  - Account `#15046`: **$77,419 debt**, HF **1.0485** (485 bps buffer).

#### D. Sui Mainnet
- **Mid-Tier Sweet Spot Target:** `0x57ea3568f9...`
  - **Outstanding Debt:** **$1,304 USD** (perfectly sized for 0.7938 SUI gas balance).
  - **Health Factor:** **1.1165** (tightening down from 1.2351).
  - **DeepBook v3 vs Pyth Dislocation:** **-279.60 bps** spread between on-chain CLOB bid and oracle.
- **Whale Radar Target:** `0x606b19825e...`
  - **Outstanding Debt:** **$5,630 USD**, HF **1.0641**.

---

### 4. DEX Liquidity Depth & Venue Routing State

Execution routing is dynamically segmented to prevent AMM price impact:

1. **Aero Slipstream CLAMM (`0xBE6D8f...`):**
   - Base altcoins (`AERO`, `TOSHI`, `VIRTUAL`, `doginme`, `KTA`) route to Aero concentrated liquidity pools ($709M 24h volume).
   - Micro-tranche slicing caps liquidations at **$200** for illiquid pairs to stay well within pool depth.
2. **Uniswap v3 Router (`0x262666...`):**
   - Bluechip assets (`WETH`, `cbBTC`, `cbETH`) route to 0.05% fee tiers on Base and Arbitrum.
3. **DeepBook v3 CLOB (Sui):**
   - Utilizes Move 0%-fee hot-potato flashloans to liquidate NAVI and swap seized collateral on DeepBook v3 with zero upfront capital.
