# 03 — Asset Selection Rationale & Hop Dynamics Physics

## 1. Asset Selection Methodology

Across the 10 Sui flashloan rounds and prior Arbitrum runs, assets were systematically selected based on four quantitative criteria:

```
                      ┌───────────────────────────────────────┐
                      │    Asset Selection Scoring Engine     │
                      └───────────────────┬───────────────────┘
                                          │
         ┌──────────────────┬─────────────┴───────┬──────────────────┐
         ▼                  ▼                     ▼                  ▼
┌──────────────────┐┌──────────────────┐┌──────────────────┐┌──────────────────┐
│ Liquidity Depth  ││ Tick Spacing     ││ 24h Volatility   ││ Rotation Policy  │
│ L > $250k USD    ││ Narrow (2 to 10) ││ Retail Disloc.   ││ Exclude Prior    │
└──────────────────┘└──────────────────┘└──────────────────┘└──────────────────┘
```

### 1. Depth-to-Volume Ratio ($L / V$)
An asset must have at least $\$250,000$ to $\$1,500,000$ in total value locked across its primary pools to support dynamic position sizes of $\$1,000$ to $\$25,000$ without instantaneous pool drainage.
- **USDB** (Round 6): Deep stablecoin liquidity on Sui ($> \$1.5\text{M}$ TVL) with minimal directional volatility.
- **DEEP** (Round 7): Deep native liquidity ($> \$2.2\text{M}$) backed by DeepBook v3 liquidity incentives, producing tight bid-ask spreads.
- **CETUS** (Round 9): Native DEX token with multiple competing pools on Cetus CLMM and Ferra DLMM ($> \$1.25\text{M}$ TVL).
- **WAL** (Round 10): Fast-growing ecosystem asset with $> \$480\text{k}$ depth on Cetus CLMM and Cetus DLMM.
- **BUCK** (Round 10): Decentralized stablecoin with $> \$620\text{k}$ depth and ultra-narrow tick spacing (2 pips).
- **SCA** (Round 10): Scallop money market token with $> \$390\text{k}$ depth across Bluefin and Cetus.

### 2. CLMM Tick Spacing & Fee Tiers
In Concentrated Liquidity AMMs, tick spacing dictates the granularity of price intervals:
- Pools with **Tick Spacing = 2** (e.g. `BUCK/USDC` 100 pips) allow price to adjust continuously with minimal discrete price jumps.
- Pools with **Tick Spacing = 60 or 200** (e.g. meme-coins like `HIPPO`) force swaps across wide price gaps, multiplying slippage.

### 3. Strict Non-Repetition Rotation Policy
To prevent overfitting on a single corridor and test cross-DEX routing across the full ecosystem:
- USDB was retired after Round 6.
- DEEP was retired after Rounds 7 & 8.
- CETUS was retired after Round 9.
- Round 10 successfully rotated into WAL, BUCK, and SCA.

---

## 2. Factors Governing the Number of Hops

In automated route composition, a route can span anywhere from 2 hops to 6 hops:

$$\text{2-Hop: } \text{USDC} \rightarrow \text{SUI} \rightarrow \text{USDC}$$
$$\text{3-Hop: } \text{USDC} \rightarrow \text{Token} \rightarrow \text{SUI} \rightarrow \text{USDC}$$
$$\text{4-Hop: } \text{USDC} \rightarrow \text{Token A} \rightarrow \text{Token B} \rightarrow \text{SUI} \rightarrow \text{USDC}$$

The selection of hop count is strictly bounded by three friction factors:

### Factor 1: Compounding Protocol Fee Friction
Every pool crossed deducts a percentage fee $f_i$ (typically $0.01\%$ to $0.30\%$):
$$\text{Net Multiplier} = \prod_{i=1}^n (1 - f_i) \approx 1 - \sum_{i=1}^n f_i$$
- **2 Hops**: Fee Hurdle $\approx 0.05\% + 0.05\% = \mathbf{10\text{ bps}}$ ($0.10\%$).
- **3 Hops**: Fee Hurdle $\approx 0.05\% + 0.05\% + 0.05\% = \mathbf{15\text{ to }30\text{ bps}}$ ($0.15\%\text{ to }0.30\%$).
- **4 Hops**: Fee Hurdle $\approx 4 \times 0.05\% = \mathbf{20\text{ to }60\text{ bps}}$ ($0.20\%\text{ to }0.60\%$).
- **5 Hops**: Fee Hurdle $\approx 5 \times 0.05\% = \mathbf{50\text{ to }125\text{ bps}}$ ($0.50\%\text{ to }1.25\%$).

A route with 4 or 5 hops requires an enormous external price dislocation ($> 60\text{ bps}$) merely to break even on protocol fees!

### Factor 2: Gas Overhead & Object Serialization
On Sui, each hop adds:
- Router Move calls (`swap`, `router_swap`).
- Dynamic field mutations for the pool object.
- Coin splitting and coin merging commands.
While Sui computation fees are low ($\sim 0.001$ SUI), complex multi-hop PTBs approach gas limits and increase risk of execution timeout under fast-path consensus.

### Factor 3: Cumulative Execution Slippage
In volatile altcoins, each intermediate token balance is subject to a slippage tolerance $\epsilon_i$ (e.g. 0.05%). Across $n$ hops:
$$\text{Cumulative Minimum Out} = \prod_{i=1}^n (1 - \epsilon_i)$$
At 4 hops, the worst-case allowable slippage reaches $0.20\%$, significantly increasing the probability that an intermediate leg fails to return sufficient funds to repay the flash loan.

---

## 3. Can More Hops Reduce Slippage? The Mathematical Proof

A crucial question in quantitative routing is: **Can adding more hops reduce slippage?**

### Case A: When More Hops REDUCE Slippage (Pegged / Synthetic Corridors)
Adding hops **reduces** slippage under one specific condition: **When routing through dense pegged pools where direct liquidity is fragmented or non-existent.**

*Empirical Proof from Round ARB-04 (`tBTC`)*:
- Direct swap: Swapping $\$10,000$ USDC directly into `tBTC` on Uniswap v3 incurred **$-145\text{ bps}$** slippage because the direct `tBTC/USDC` pool had only $\$3,976$ in liquidity depth.
- 4-Hop Route: `USDC -> WBTC (5 bps) -> tBTC (1 bps) -> WETH (5 bps) -> USDC (5 bps)`
  - Each individual pool along the 4-hop route possessed $> \$10\text{M}$ in liquidity depth.
  - Price impact along all 4 legs was **$0.00\text{ bps}$**.
  - Total cumulative fee was only **$16\text{ bps}$** ($5 + 1 + 5 + 5$).
- **Conclusion**: Slippage was reduced from $-145\text{ bps}$ to **$0\text{ bps}$** by expanding to a 4-hop pegged route!

---

### Case B: When More Hops INCREASE Slippage & Fee Drag (Unpegged Altcoins)
In volatile, unpegged altcoins (e.g. `WAL`, `DEEP`, `SCA`, `CETUS`), the dynamics are completely inverted:

1. **Non-Correlated Price Divergence**: Altcoin prices move independently. Each swap leg crosses ticks non-linearly:
   $$\Delta P \approx \frac{\Delta x \cdot P}{L}$$
2. **Double Fee Penalty**: If pool depth $L$ is similar across intermediate pairs, adding a 4th hop (e.g. `USDC -> WAL -> SCA -> SUI -> USDC`):
   - Adds an extra $25\text{ bps}$ fee deduction.
   - Crosses ticks in a 4th AMM pool.
   - Compounds price impact rather than reducing it.

*Empirical Mainnet Verification (Round 10)*:
- 3-Hop (`USDC -> WAL -> SUI -> USDC`):
  - Trade $10.00: Gross Spread = **-14.68 bps**.
- 4-Hop (`USDC -> BUCK -> WAL -> SUI -> USDC`):
  - Trade $10.00: Gross Spread = **-38.45 bps** (compounded fee drag + BUCK/WAL tick crossing).

---

### Case C: The Optimal Solution — Parallel Multi-Splitting (Not More Hops!)
If an agent's objective is to **reduce slippage on large borrow funding**, adding sequential hops is the wrong tool. The mathematically optimal solution is **Parallel Multi-Splitting**:

```mermaid
flowchart TD
    subgraph MultiHop ["Sequential Multi-Hop: Slippage Reduced ONLY for Pegged, Fees Compound!"]
        H0["USDC ($100k)"] -->|Fee: 5 bps| H1["Asset A"]
        H1 -->|Fee: 30 bps| H2["Asset B"]
        H2 -->|Fee: 30 bps| H3["Asset C"]
        H3 -->|Fee: 5 bps| H4["USDC"]
        Note1["Cumulative Fee: 70 bps!"]
    end

    subgraph MultiSplit ["Parallel Multi-Split: Slippage Compressed by 1/k, Zero Extra Fee!"]
        M0["USDC ($100k)"]
        M0 -->|Split 33% ($33k)| P1["Pool 1 (Cetus)"]
        M0 -->|Split 33% ($33k)| P2["Pool 2 (Bluefin)"]
        M0 -->|Split 33% ($33k)| P3["Pool 3 (Turbos)"]
        P1 --> MO["Merge Output USDC"]
        P2 --> MO
        P3 --> MO
        Note2["Slippage reduced by 66.7%, Fee remains flat 5 bps!"]
    end
```

#### The Convex Multi-Split Invariant
For a trade size $X$ split across $k$ independent AMM pools with liquidity depths $L_1, L_2, \dots, L_k$:
$$\text{Price Impact (Single Pool)} \propto \frac{X}{L_1}$$
$$\text{Price Impact (Parallel Multi-Split)} \propto \sum_{j=1}^k \frac{x_j^2}{L_j} \approx \frac{1}{k} \cdot \left(\frac{X}{\bar{L}}\right)$$

**Key Insight**:
- Adding sequential hops **linearly increases fee drag** ($\sum f_i$) and only reduces slippage if intermediate pools are orders of magnitude deeper.
- Parallel multi-splitting **quadratically minimizes price impact** ($1/k$) while keeping the fee rate completely flat.
