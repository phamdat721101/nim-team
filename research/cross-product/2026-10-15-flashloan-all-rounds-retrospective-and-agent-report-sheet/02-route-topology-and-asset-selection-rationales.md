# 02 — Route Topologies & Asset Selection Rationales

## 1. Route Topology Architecture

Across all 18 operational rounds, the Flashloan Engine explored and codified 6 distinct route topologies designed to capture spatial mispricings across decentralized liquidity pools:

```mermaid
graph TD
    subgraph Topologies ["Flashloan Route Topologies"]
        R1["1. Direct Cyclical (2-Hop)\nUSDC -> Token -> USDC"]
        R2["2. Triangular Cross-DEX (3-Hop)\nUSDC -> Token A -> SUI -> USDC"]
        R3["3. Pure Token-to-Token (3-Hop)\nUSDC -> haSUI -> afSUI -> USDC"]
        R4["4. Triangular RWA (3-Hop)\nUSDC -> USDY -> USFR.dw -> USDC"]
        R5["5. Non-USDC Cross-Pair (3-Hop)\nWETH -> USFR.dw -> USDC -> WETH"]
        R6["6. Pegged Multi-Hop (4-Hop)\nUSDC -> WBTC -> tBTC -> WETH -> USDC"]
    end
```

### Topology 1: Direct Cyclical Spatial Arbitrage (2-Hop)
* **Path**: `Borrowed Token -> Target Token (Venue A) -> Borrowed Token (Venue B)`
* **Examples**:
  - `USDC -> USFR.dw (Uniswap v3) -> USDC (Camelot)`
  - `USDC -> TSLAus (Uni v3 100 fee) -> USDC (Uni v3 500 fee)`
  - `WETH -> USDT (Uniswap v3) -> WETH (PancakeSwap v3)` [Round ARB-01]
* **Mechanism**: Direct cross-venue spread exploitation.
* **Fee Drag**: $f_1 + f_2$. For 5-bps pools, total protocol fee is $10.0\text{ bps}$ ($0.10\%$).

### Topology 2: Triangular Cross-DEX Routing with Non-USDC Intermediate Leg (3-Hop)
* **Path**: `USDC -> Token A (Venue A) -> Token B (Venue B, Non-USDC!) -> USDC (Venue C)`
* **Examples**:
  - `USDC -> DEEP (Bluefin) -> SUI (FlowXV3, DEEP/SUI) -> USDC (Cetus)` [Round SUI-07]
  - `USDC -> CETUS (Ferra) -> SUI (Ferra, CETUS/SUI) -> USDC (Cetus)` [Round SUI-09]
  - `USDC -> suiUSDT (Bluefin) -> SUI (Aftermath, suiUSDT/SUI) -> USDC (Turbos)` [Round SUI-11]
  - `USDC -> NAVX (Bluefin) -> SUI (Cetus, NAVX/SUI) -> USDC (Cetus)` [Round SUI-13]
  - `USDC -> rHOOD (Uni v3) -> WETH (Uni v3, rHOOD/WETH) -> USDC (Uni v3)` [Round ARB-07]
* **Mechanism**: Solves the liquidity barrier of direct USDC pairs. By routing the intermediate leg through a deep native base pair (`DEEP/SUI` or `rHOOD/WETH`), the engine captures secondary price divergences between AMM pools and order books.
* **Fee Drag**: $f_1 + f_2 + f_3 \approx 15\text{ to } 35\text{ bps}$.

### Topology 3: Pure Token-to-Token Cross-Pair Arbitrage (3-Hop)
* **Path**: `USDC -> Token A (LST 1) -> Token B (LST 2) -> USDC`
* **Example**:
  - `USDC -> haSUI (Cetus) -> afSUI (Cetus, Pure Token-to-Token!) -> USDC (Aftermath)` [Round SUI-12]
* **Mechanism**: Leg 2 trades between two liquid staking derivatives without touching either USDC or SUI. It isolates and monetizes the cross-protocol exchange rate pricing disparity between Haedal Protocol (`haSUI`) and Aftermath Finance (`afSUI`).

### Topology 4: Triangular Institutional RWA Arbitrage (3-Hop)
* **Path**: `USDC -> USDY (Ondo T-Bills) -> USFR.dw (WisdomTree T-Bills) -> USDC`
* **Mechanism**: Exploits short-term yield accrual discrepancies and NAV discount/premiums between treasury yield stablecoins and tokenized ETF funds.

### Topology 5: Non-USDC Cross-Pair Arbitrage (3-Hop)
* **Path**: `WETH -> USFR.dw (Dinari) -> USDC (Uni v3) -> WETH (Uni v3)`
* **Mechanism**: Allows borrowing non-stablecoin assets (e.g. WETH from Morpho Blue) and routing through equity pools before re-converting to WETH, eliminating reliance on stablecoin borrowing.

### Topology 6: Pegged Corridor Multi-Hop (4-Hop)
* **Path**: `USDC -> WBTC (5 bps) -> tBTC (1 bps) -> WETH (5 bps) -> USDC (5 bps)` [Round ARB-04]
* **Mechanism**: Bridges between wrapped variants of identical underlying assets. Because `WBTC` and `tBTC` are pegged 1:1, swapping between them in a 1-bps pool incurs virtually zero price impact ($0.00\text{ bps}$).

---

## 2. Asset Selection Rationales: The 5-Factor Scoring Model

Why did the engine select each specific asset across the 18 rounds? Assets are chosen based on a strict 5-factor mathematical and structural scoring rubric:

```
┌──────────────────────────────────────┬────────────────────────────────────────────────────────────────────────┐
│ Factor                               │ Selection Impact & Grounded Rationale                                 │
├──────────────────────────────────────┼────────────────────────────────────────────────────────────────────────┤
│ 1. Concentrated Depth (L)            │ Deep active ticks compress price impact; shallow pools exhaust ticks   │
│ 2. Ultra-Low Fee Tiers (1 to 5 bps)  │ 1-bps pools reduce round-trip fee hurdle from 60.0 bps down to 2.0 bps │
│ 3. Structural Price Dislocation      │ Off-chain market hours or staking epoch mechanics create dislocations  │
│ 4. 0%-Fee Flash Loan Vault Liquidity │ Borrow assets must exist in Morpho Blue or DeepBook v3 at 0% fee       │
│ 5. Strict Sector / Asset Rotation    │ Mandatory isolation from prior rounds to test new market microstructures│
└──────────────────────────────────────┴────────────────────────────────────────────────────────────────────────┘
```

### Detailed Asset Breakdown

#### A. Tokenized Equities & RWAs (`TSLAus`, `USFR.dw`, `USDY`, `rHOOD`, `rAAPL`)
1. **Structural Market-Hour Dislocation**: Unlike crypto assets that trade 24/7 on continuous curves, real-world equities (Tesla, Apple, Robinhood) trade on US market hours (9:30 AM - 4:00 PM EST). Overnight news or pre-market earnings announcements create severe price divergences between off-chain stock prices and on-chain resting AMM pools.
2. **Deep Concentrated Liquidity**: `TSLAus` featured **$278,316,975.00 USD** in pool depth with an active tick liquidity $L = 7.90 \times 10^{14}$ units.
3. **Ultra-Low 1-bps Fee Tier**: `TSLAus` trades on a 1-bps (0.01%) Uniswap v3 fee tier, requiring only **2.0 bps** of round-trip price divergence to clear profit.
4. **SEC-Compliant Dinari Securities**: `USFR.dw` and `COIN.dw` operate under transfer-agent smart contracts, allowing arbitrage of real-world Treasury yield NAVs.

#### B. Sui High-Throughput Ecosystem Assets (`DEEP`, `CETUS`, `NAVX`, `WAL`, `BUCK`)
1. **Native Protocol Governance & Utility**: Tokens like `CETUS` (primary DEX), `NAVX` (primary lending market), and `DEEP` (central order book) represent the core liquidity pairs on Sui, ensuring deep dual-sided resting depth on both AMMs and DeepBook v3 order books.
2. **CLMM Skip-List Accessibility**: Sui Cetus CLMM stores initialized ticks in on-chain skip-lists (`tick_manager.ticks`), enabling the agent to read exact resting tick boundaries and calculate price impact before sending transactions.

#### C. Liquid Staking Pairs (`haSUI`, `afSUI`)
1. **Dynamic Exchange Rate Divergence**: Haedal and Aftermath calculate staking yield accrued independently per epoch. Market shocks cause temporary mispricings in the `haSUI/afSUI` direct pair relative to their underlying SUI redemption values.
2. **Tight Peg Boundaries**: Because both tokens are backed by native staked SUI, price impact is bounded by the unbonding horizon, creating a low-slippage arbitrage corridor.

#### D. Institutional Stablecoins (`USDC`, `suiUSDT`, `USDM`)
1. **Zero-Fee Flash Borrow Availability**:
   - On Arbitrum One: **Morpho Blue** offers flash loans on `USDC` and `WETH` at **0.0 bps fee**.
   - On Sui Network: **DeepBook v3** offers flash loans on `USDC` and `SUI` at **0.0 bps fee**.
2. **Risk-Free Denomination**: Borrowing and repaying in USDC protects the operator treasury from intermediate market beta during the execution block.
