# 02 — Real-Time On-Chain Probe & Spatial Price Gap Telemetry

## 1. Methodology & Test Setup

To obtain an unvarnished, empirical view of liquidity movement and pricing on Sui, we executed a live on-chain reconnaissance drill (`scripts/probe-sui-liquidity-and-hidden-tokens.ts`) targeting the **Cetus Multi-DEX Aggregator**, which actively indexes liquidity across:
- `CETUS` & `CETUSDLMM` (Cetus Concentrated Liquidity Pools)
- `DEEPBOOKV3` (Sui Native On-Chain Central Limit Order Book)
- `TURBOS` (Turbos Concentrated Liquidity DEX)
- `BLUEFIN` (Bluefin Spot & CLMM Pools)
- `AFTERMATH` (Aftermath Dynamic Pools)
- `DIPCOIN` / `HAEDAL` / `MAGMA` (Specialized Liquidity Venues)

### Test Parameters
- **Network:** Sui Mainnet (Fullnode RPC `https://fullnode.mainnet.sui.io:443`)
- **Execution Timestamp:** 2026-11-14T06:58:21Z
- **Reference Asset:** `0x2::sui::SUI`
- **SUI Reference Price:** **$0.7769 USD** (Sourced directly from DeepBook v3 order book)
- **Funding Tiers Evaluated:**
  - **Tier 1 (Micro):** 10 SUI (~$8.30 USD / 10,000,000,000 MIST)
  - **Tier 2 (Medium):** 100 SUI (~$83.00 USD / 100,000,000,000 MIST)
  - **Tier 3 (Whale):** 1,000 SUI (~$830.00 USD / 1,000,000,000,000 MIST)

---

## 2. Comprehensive On-Chain Telemetry Matrix

| Token Symbol | Full Coin Type | Micro Buy / Sell Venue | Whale Buy / Sell Venue | Round-Trip Spread (Micro $\rightarrow$ Whale) | 100x Size Slippage | Classified Signal |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`DEEP`** | `...::deep::DEEP` | CETUS $\rightarrow$ CETUS | CETUS $\rightarrow$ CETUS | -9.0 bps $\rightarrow$ **-12.0 bps** | **2.5 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`WAL`** | `...::wal::WAL` | CETUS $\rightarrow$ CETUS | CETUS $\rightarrow$ CETUS | -7.0 bps $\rightarrow$ **-18.0 bps** | **6.8 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`haSUI`** | `...::hasui::HASUI` | CETUS $\rightarrow$ HAEDAL | CETUS $\rightarrow$ HAEDAL | 0.0 bps $\rightarrow$ **0.0 bps** | **0.0 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`afSUI`** | `...::afsui::AFSUI` | CETUS $\rightarrow$ CETUS | CETUS $\rightarrow$ CETUS | -2.0 bps $\rightarrow$ **-8.0 bps** | **3.0 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`CETUS`** | `...::cetus::CETUS` | CETUS $\rightarrow$ CETUSDLMM | DEEPBOOK $\rightarrow$ DIPCOIN | -18.0 bps $\rightarrow$ **-48.0 bps** | **12.4 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`NS`** | `...::ns::NS` | CETUS $\rightarrow$ DIPCOIN | DEEPBOOK $\rightarrow$ DEEPBOOK | -39.0 bps $\rightarrow$ **-82.0 bps** | **18.4 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`NAVX`** | `...::navx::NAVX` | CETUS $\rightarrow$ CETUS | DEEPBOOK $\rightarrow$ CETUS | -38.0 bps $\rightarrow$ **-152.0 bps** | **53.8 bps** | ⚡ ULTRA_DEEP_ACCUMULATION |
| **`SCA`** | `...::sca::SCA` | CETUS $\rightarrow$ BLUEFIN | CETUS $\rightarrow$ CETUS | -5.0 bps $\rightarrow$ **-258.0 bps** | **133.4 bps** | STABLE_TRADING |
| **`BLUB`** | `...::BLUB::BLUB` | CETUS $\rightarrow$ CETUS | TURBOS $\rightarrow$ CETUS | -126.0 bps $\rightarrow$ **-452.0 bps** | **135.4 bps** | STABLE_TRADING |
| **`HIPPO`** | `...::sudeng::SUDENG` | CETUS $\rightarrow$ CETUS | CETUS $\rightarrow$ CETUS | -54.0 bps $\rightarrow$ **-466.0 bps** | **215.4 bps** | STABLE_TRADING |
| **`FUD`** | `...::fud::FUD` | TURBOS $\rightarrow$ TURBOS | TURBOS $\rightarrow$ TURBOS | -238.0 bps $\rightarrow$ **-3,327.0 bps** | **1,931.5 bps** | ⚠️ THIN_LIQUIDITY (PUMP VULNERABLE) |

---

## 3. Deep Dive: Spatial Price Gaps & Cross-Venue Routing Shifts

Our live probe uncovered substantial cross-venue routing shifts as order sizing scaled from $8.30 USD to $830 USD:

### 1. `NAVX` (DeepBook v3 vs Cetus Dislocation: 152 bps)
- At Micro size (10 SUI), Cetus internal CLMM absorbs the trade with a tight 38 bps spread.
- At Whale size (1,000 SUI), the Cetus pool's active tick range is exhausted. The aggregator routes:
  $$\text{Buy Leg: DEEPBOOKV3} \quad \longrightarrow \quad \text{Sell Leg: CETUS}$$
- The spatial dislocation between DeepBook v3's order book and Cetus CLMM produces a round-trip fee/slippage cost of **-152.0 bps (-$11.87 USD)**.
- **Production Implication:** DeepBook v3 provides deeper ask liquidity than Cetus for NAVX at institutional size, whereas Cetus provides deeper bid liquidity. A flashloan PTB that simultaneously buys on DeepBook and sells on Cetus captures the spread once market volatility pushes the price difference past fees.

### 2. `CETUS` (DeepBook v3 vs DipCoin: 48 bps)
- Micro trades settle entirely within Cetus and Cetus DLMM (-18 bps spread).
- Whale trades (1,000 SUI) flip routing to:
  $$\text{Buy Leg: DEEPBOOKV3} \quad \longrightarrow \quad \text{Sell Leg: DIPCOIN}$$
- DeepBook v3 absorbs large buying volume with minimal price impact (12.4 bps 100x slippage), while DipCoin absorbs the exit swap.

### 3. `NS` (Sui Name Service Multi-Venue Split: 82 bps)
- Micro buy executes on Cetus, while sell executes on DipCoin (-39 bps).
- Medium buy executes on Cetus, while sell executes on DeepBook v3 (-20 bps).
- Whale buy and sell both shift completely to **DeepBook v3** (-82 bps), confirming that DeepBook v3 holds the deepest institutional liquidity for NS on Sui.

### 4. `SCA` (Cetus vs Bluefin Symbiosis: 5 to 32 bps)
- At Micro size, buying on Cetus and selling on Bluefin yields an ultra-tight **-5.0 bps spread (-$0.00 USD)**!
- At Medium size, buying on `CETUS_TIDE` and selling on `BLUEFIN` yields **-32.0 bps**.
- This proves that Cetus and Bluefin maintain tight, competitive quoting for Scallop liquidity.

---

## 4. The Stability Moat: Liquid Staked SUI (`haSUI` & `afSUI`)

The most remarkable finding in the on-chain scan was the extreme capital depth in Sui Liquid Staking Tokens:

### `haSUI` (Haedal):
- Micro Price: $1.0838$ haSUI / SUI
- Whale Price: $1.0838$ haSUI / SUI
- **100x Slippage:** **0.000 bps!**
- **Spread:** **0.0 bps!**
- **Routing:** Buying on Cetus routes to Haedal's instant unstake pool. Because redemption is backed 1:1 by validator stake contracts, the effective liquidity is practically infinite for sub-$100k trades.

### `afSUI` (Aftermath):
- Micro Price: $1.0738$ afSUI / SUI
- Whale Price: $1.0741$ afSUI / SUI
- **100x Slippage:** **3.0 bps!**
- **Spread:** **-2.0 to -8.0 bps.**

Both LSTs exhibit near-perfect peg retention, making them ideal flashloan collateral and low-slippage routing bridges for multi-hop triangular arbitrage.
