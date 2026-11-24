# 00 — Flashloan Engine Retrospective & Operational Synthesis

> **Session TL;DR & Core Technical Answers**  
> *Arbitrum One Flashloan Arbitrage Engine: Working Logs Analysis, Anatomy of the Live Hit, Mathematical Sizing Bounds, Contract Evolution, and Multi-Hop Mechanics.*

---

## 1. Executive Summary & Core Invariant Answers

### Q1: What did we do across all flashloan running rounds until now?
From October 10 to October 11, 2026, the engine progressed across **12 distinct algorithmic evaluation rounds** on Arbitrum One:
1. **Round 1 (Micro-Notional Calibration & Live On-Chain Hit)**: Calibrated the sizing ladder down to micro-notionals and verified 1-bps pools across Uniswap v3 and PancakeSwap v3. Succeeded in executing a **live, profitable on-chain flash loan arbitrage** in block `#513460243` using Morpho Blue capital.
2. **Round 2 (Macro Sizing & Shield Validation)**: Tested large borrow tiers ($\ge \$100\text{k}$ and $\ge \$50\text{k}$) across major pairs (WBTC, USDT, USDC). Discovered that resting AMM parity incurs multi-hundred dollar fee drags, establishing the **Preflight Simulation Shield** to prevent on-chain reverts and gas waste.
3. **Round 3 (Non-USDC Intermediate Altcoin Pools)**: Screened fresh altcoin channels (LINK, GMX, UNI, AAVE, PENDLE) and mapped non-USDC intermediate liquidity. Proved that direct altcoin-to-altcoin liquidity caps at $135–$240 depth, producing tick exhaustion at macro sizes.
4. **Round 4 (Lowest-Friction 1-bps Matrix)**: Evaluated 1-bps USDC/USDT and USDC/WETH pools. Proved that fixed protocol fees (2 bps = $2.00 on $10k) outpace resting spreads (0.1 bps), confirming that resting markets require external volatility events.
5. **Round 5 (Borrow Ladder Sizing Sweep)**: Scaled borrow sizes from $100k $\rightarrow$ $50k $\rightarrow$ $10k $\rightarrow$ $5k $\rightarrow$ $1k $\rightarrow$ $100 $\rightarrow$ $10. Disproved the assumption that higher capital equals higher profit; proved that optimal sizing mathematically converges to micro/low notionals ($10–$250) in resting markets.
6. **Round 6 (Convex Multi-Step Parallel Splitting)**: Implemented parallel splitting across PancakeSwap, Camelot, and Uniswap v3 to mitigate single-pool price impact. Proved that while splitting compresses price impact, independent leg fees compound.
7. **Round 7 (Morpho Blue Zero-Fee Discovery)**: Uncovered $94,828 USDC available on Morpho Blue at **0% flashloan fee**, eliminating lending protocol friction compared to Aave v3.
8. **Round 8 (Fresh Altcoin Portfolio Sweep)**: Evaluated candidate tokens (CHIP, LDO, ZRO, ATH, ETHFI, RDNT, STG). Discovered CHIP 100 $\rightarrow$ 3000 fee tier routing with a tight -30.8 bps resting edge.
9. **Round 9 (Low-Fee Non-USDC 4-Hop Routing)**: Discovered the `tBTC` 4-hop route (`USDC -> WBTC -> tBTC -> WETH -> USDC`) achieving a record-low **16 bps cumulative fee hurdle** (5 + 1 + 5 + 5 bps) and 0.0 bps price impact.
10. **Round 10 (Strict Price Impact Gate $< 1.0\%$)**: Formalized the $< 100\text{ bps}$ price impact filter, successfully filtering out illiquid channels (e.g. Cake, Boop) and identifying the cleanest execution candidates.
11. **Round 11 (Aave v3 Yield-Bearing & PENDLE Sweep)**: Audited Aave v3 flashloan borrowing ($20.73M USDC, 5 bps fee) across LSTs (`wstETH`, `weETH`, `ezETH`) and `PENDLE`. Proved `wstETH` achieves 0.0 bps price impact and a -16.1 bps resting edge.
12. **Round 12 (DEX Screener Screenshot Tokens)**: Analyzed trending screenshot tokens (`PEAR`, `GMX`, `MAGIC`, `NST`, `WINR`, `Boop`, `RAIN`, `ODYS`, `MOR`). Successfully executed cross-pool triangular arbitrage through non-USDC intermediate pools (`GMX`, `PEAR`, `MAGIC`), achieving 2.0 to 4.0 bps price impact.

---

### Q2: What was the exact strategy used to hit the live profitable trade?
The live confirmed profitable trade occurred in **Block `#513460243`** on Arbitrum One:
- **Transaction Hash**: [`0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2`](https://arbiscan.io/tx/0x4c73e517b59462dd278ac699f64a5e450bee134166bb815edee9fb62052aecb2)
- **Borrow Asset & Source**: `0.0002006 WETH` borrowed from **Morpho Blue** (`0x64fa3aa4d084fbf34443f000b8665485f6057995`) at **0% flash loan fee**.
- **Execution Path**:
  1. Borrow `0.0002006 WETH` via Morpho Blue flash loan.
  2. Swap `WETH -> USDT` on Uniswap v3 fee tier 100 (1 bps / 0.01%).
  3. Swap `USDT -> WETH` on PancakeSwap v3 fee tier 100 (1 bps / 0.01%).
  4. Repay `0.0002006 WETH` flash loan to Morpho Blue in full.
  5. Sweep residual balance of **`+44,213,390,393 wei WETH`** net profit directly to operator treasury [`0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`](https://arbiscan.io/address/0xc75aaebd1f395cfc9e7c7f291ea32d5c9d4c270a).
- **Why It Hit**:
  - **Zero Lending Friction**: Morpho Blue charged $0.00$ flashloan fee.
  - **Minimal AMM Friction**: Both pools were 1-bps pools (total roundtrip protocol fee = 2 bps).
  - **Zero Slippage**: Micro-notional ($~0.50 USD) remained well within the active concentrated liquidity tick without crossing tick boundaries.
  - **Positive Spread**: The momentary 1-second price discrepancy between Uniswap v3 and PancakeSwap v3 exceeded the 2-bps hurdle.

---

### Q3: Why borrow $100k and return less than $0.01 / negative?
This behavior is dictated by **concentrated liquidity mechanics ($x \cdot y = k$, Uniswap v3 tick math) and fee linearity**:

$$\text{Net Return} = \text{Borrow} \times \left( \Delta_{\text{spread}} - \text{Fee}_{\text{protocol}} - \text{PriceImpact}(\text{Borrow}) \right)$$

1. **Protocol Fees Scale Linearly with Volume**:
   - AMM swap fees are flat percentages. On a $100,000 borrow, a 30-bps fee tier costs **$300.00 in cash per leg**. In a 3-leg triangular path, protocol fees alone burn **$900.00**.
2. **Price Impact Scales Convexly with Volume**:
   - In concentrated liquidity, depth is partitioned across ticks:
     $$\Delta \sqrt{P} = \frac{\Delta y}{L}$$
   - A $100 borrow trades within the active tick with **0.0 bps price impact**.
   - A $100,000 borrow wipes out multiple ticks, shifting the execution price by **50 to 500+ bps** against the trader.
3. **Resting Parity Reality**:
   - When DEX pools rest in equilibrium between blocks, the market spread $\Delta_{\text{spread}} \approx 0\text{ bps}$.
   - At $100 borrow: Loss = $100 \times (-0.16\%) = -\$0.16$.
   - At $100,000 borrow: Loss = $100,000 \times (-0.16\% - 0.85\% \text{ slippage}) = -\$1,010.00$.
   - Simulating with `minProfit = 1.00 USDC` immediately triggers an on-chain revert (`InsufficientProfit`), protecting operator gas.

---

### Q4: Why deploy a new contract and not use the Stylus contract from the flashloan skill?
The legacy Stylus contract [`0xd130b45b7e7d08fb7dbb1c79fa5d9b95ea8e27b2`](https://arbiscan.io/address/0xd130b45b7e7d08fb7dbb1c79fa5d9b95ea8e27b2) had three critical structural limitations:
1. **Rigid Calldata Structure**: It only accepted a single sequential `TriangularParams` struct with fixed 3-hop execution. It could not dynamically handle 2-hop, 4-hop, or multi-venue branching.
2. **Lack of Multi-Split Support**: It could not split borrow funds across multiple pools (e.g., 50% into Pool A and 50% into Pool B) to prevent slippage.
3. **Restricted Flashloan Sources**: It had hardcoded assumptions about the flash loan callback and lacked native dynamic handling for Aave v3 `executeOperation` and Morpho Blue `onMorphoFlashLoan` in a single monolithic address.

We deployed [`0xb1aAc2079C52fd31e038Ec348505a0F55859D60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f) (Production Multi-Split Executor) to support:
- `executeMultiSplitPairArbitrage`: Asymmetric parallel fund splitting across arbitrary venues.
- Dynamic unwinds: Handling non-USDC intermediate token paths (`tBTC`, `wstETH`, `GMX`, `PEAR`).
- Complete on-chain profit enforcement (`minProfit` guard).

---

### Q5: Why select these specific assets?
1. **Liquid Staking Tokens (`wstETH`)**:
   - Features the highest concentrated liquidity and the lowest fee tiers in all of DeFi: **1 bps on Uniswap v3** and **0.5 bps on Camelot v3**.
   - Yields the lowest cumulative protocol friction in the entire system (**16.5 bps total**, including Aave's 5 bps flash fee).
2. **Dual-Quoted Altcoins (`GMX`, `PEAR`, `MAGIC`, `PENDLE`)**:
   - These assets are listed simultaneously against **both USDC and WETH** across Uniswap v3 and Camelot v3.
   - When an external trader swaps `PEAR/USDC` on Camelot without touching `PEAR/WETH` on Uniswap, a cross-pool triangular dislocation is created between USDC and WETH.
3. **Pegged BTC Variants (`tBTC`, `WBTC`)**:
   - `tBTC/WBTC` on Uniswap v3 has an ultra-low 1-bps fee tier and deep pegged liquidity, enabling 4-hop routing with zero price impact.

---

### Q6: Which factors affect the number of hops? Can more hops reduce slippage?

#### Key Factors Dictating Hop Count:
1. **Cumulative Protocol Fee Drag**:
   $$\text{Total Fee} = \sum_{i=1}^{N} \text{Fee}_{\text{leg } i} + \text{Fee}_{\text{flashloan}}$$
   - 2 hops: $1 + 1 = 2\text{ bps}$.
   - 3 hops: $5 + 30 + 5 = 40\text{ bps}$.
   - 4 hops: $5 + 1 + 5 + 5 = 16\text{ bps}$ (if low-fee tiers) or $5 + 30 + 30 + 5 = 70\text{ bps}$ (if standard tiers).
2. **Weakest-Link Liquidity Bottleneck**:
   - The maximum executable size of an $N$-hop path is constrained by the **shallowest pool** in the sequence. If 3 legs have $10M depth but 1 leg has $2,000 depth, the entire 4-hop trade will experience severe slippage.

#### Can more hops reduce slippage?
- **YES, conditionally**: Adding hops reduces slippage **only** when routing through deep, highly efficient intermediary pegged pools (such as `WBTC <-> tBTC` at 1 bps or `WETH <-> wstETH` at 0.5 bps), avoiding illiquid direct pairs (e.g. `tBTC/USDC` which has zero liquidity).
- **NO, generally for volatile assets**: Adding sequential hops through standard 30-bps or 100-bps pools compounds fee drag (+30 bps per hop) and tick dispersion, increasing slippage.
- **The True Solution**: To eliminate slippage without compounding sequential fee drag, the engine uses **Parallel Multi-Splitting** (splitting volume across $M$ parallel pools at the same hop) rather than adding sequential hops.
