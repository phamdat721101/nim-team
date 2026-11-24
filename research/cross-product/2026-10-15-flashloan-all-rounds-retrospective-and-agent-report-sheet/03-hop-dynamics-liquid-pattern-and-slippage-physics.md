# 03 — Hop Dynamics, Liquid Patterns & Slippage Physics

## 1. Which Factors Affect the Number of Hops?

Determining the optimal number of hops ($N$) in a flash loan execution path is governed by a fundamental trade-off between **liquidity aggregation** and **compounding friction**:

```mermaid
flowchart LR
    subgraph Factors ["Factors Determining Optimal Hop Count (N)"]
        F1["1. Cumulative Protocol Fee Drag\nΣ f_i increases linearly with N"]
        F2["2. Compounding Slippage & Tick Loss\n(1 - S_total) = Π (1 - S_i)"]
        F3["3. Weakest Link Bottleneck\nCapacity = min(PoolDepth_1, ..., PoolDepth_N)"]
        F4["4. Asset Correlation Regime\nPegged vs Unpegged Corridors"]
        F5["5. Gas Execution Budget\nEach hop adds EVM/Move call overhead"]
    end
```

### A. Linear Protocol Fee Accumulation ($\sum f_i$)
Every additional hop introduces an AMM pool swap fee. In Uniswap v3 / Cetus CLMM, fee tiers typically range from 1 bps (0.01%) to 100 bps (1.00%):
$$\text{Total Fee Drag} = \sum_{i=1}^N f_i$$
- **2-Hop (Direct)**: $5\text{ bps} + 5\text{ bps} = \mathbf{10.0\text{ bps}}$ ($0.10\%$)
- **3-Hop (Triangular)**: $5\text{ bps} + 25\text{ bps} + 5\text{ bps} = \mathbf{35.0\text{ bps}}$ ($0.35\%$)
- **4-Hop (Multi-Hop)**: $5\text{ bps} + 25\text{ bps} + 25\text{ bps} + 5\text{ bps} = \mathbf{60.0\text{ bps}}$ ($0.60\%$)

As $N$ increases, the minimum required price dislocation $\Delta_{\text{spread}}$ needed just to break even escalates linearly.

### B. Compounding Slippage Across Sequential Legs
Slippage does not add linearly—it **compounds multiplicatively**:
$$(1 - \text{Slippage}_{\text{net}}) = \prod_{i=1}^N \left(1 - \text{Slippage}_i\right)$$
If a 3-hop route incurs 15 bps, 40 bps, and 20 bps on its respective legs, the total slippage loss is:
$$\text{Slippage}_{\text{net}} \approx 15 + 40 + 20 = \mathbf{75\text{ bps}}$$

### C. The Weakest Link Law (Bottleneck Capacity)
A multi-hop route's maximum non-slipping borrow capacity is strictly constrained by the **shallowest pool** along the chain:
$$\text{Max Route Capacity} = \min \left( D_{\text{pool}, 1}, \; D_{\text{pool}, 2}, \; \dots, \; D_{\text{pool}, N} \right)$$
If Leg 1 (`USDC -> WETH`) has $50M depth, but Leg 2 (`WETH -> ALT`) has only $10,000 depth, routing a $105k flash loan will exhaust Leg 2's active tick, generating massive slippage (-40% to -90%) that guarantees loan repayment failure.

---

## 2. Level-2 Liquid Patterns Detected On-Chain

By ingesting real-time Level-2 CLMM tick map data (Arbitrum Nitro RPC `ticks(tick)` / Sui Cetus `tick_manager.ticks`), the engine detected 4 core microstructural patterns:

### Pattern A: Active Tick Concentration ($L$) & Tick Horizon
* Concentrated liquidity pools concentrate the vast majority of capital within a tight tick band $[\text{tick}_{\text{lower}}, \text{tick}_{\text{upper}}]$.
* **Liquid Math Formula**:
  $$\text{Price Impact (bps)} = \frac{\Delta x}{L} \times 10,000$$
  $$P(t+1) = P(t) \cdot \left(1 + \frac{\Delta x \sqrt{P(t)}}{L}\right)^2$$
* Inside the active tick, liquidity $L$ is constant, and price moves linearly with order size.
* Once the order exceeds the active tick boundary, the trade forces a **tick-crossing event**, traversing into adjacent ticks that often have much lower liquidity or zero bids/asks.

### Pattern B: The Liquidity Cliff
* Outside the primary tick band, liquidity frequently drops by **80% to 98%**.
* In Round ARB-02, a $100k fixed swap into an altcoin pool exhausted the top tick ($135-$240 depth) and crashed into an empty tick shelf, resulting in a simulated price slippage of -94.2%.

### Pattern C: Bid/Ask Depth Asymmetry
* In order-book and CLMM hybrids (DeepBook v3, Camelot v3), one side of the market is frequently denser than the other.
* For example, in `NAVX/SUI` (Round SUI-13), buy liquidity ($L_{\text{bid}} = 1.45 \times 10^{12}$) was 3.2x deeper than sell liquidity ($L_{\text{ask}} = 4.5 \times 10^{11}$). Routing `USDC -> NAVX -> SUI` took advantage of the dense buy side, avoiding slippage on the intermediate hop.

### Pattern D: Resting Market Equilibrium
* Telemetry conclusively proved that in resting market blocks (no unarbitraged retail or whale order flow), automated arbitrageurs and liquidity providers keep cross-venue spreads near zero:
  $$\Delta_{\text{spread}} \approx 0.0\text{ bps}$$
* Consequently, enforcing an unbacked $\text{minProfit} > \$1.00$ or $> \$2.00$ on resting liquidity mathematically guarantees a transaction revert.

---

## 3. Can More Hops Reduce Slippage? The Hop-Slippage Paradox

A common hypothesis in DeFi is: *"Can adding more hops reduce slippage?"*  
The mathematical answer depends entirely on the **correlation regime** of the assets:

```
┌──────────────────────────────────────────┬─────────────────────────────┬────────────────────────────────────────┐
│ Market Regime                            │ Can More Hops Cut Slippage? │ Mathematical Mechanism                 │
├──────────────────────────────────────────┼─────────────────────────────┼────────────────────────────────────────┤
│ 1. Pegged / Highly Correlated Corridors  │ YES (In specific setups)    │ Routing through deep 1-bps pools       │
│ 2. Volatile / Unpegged Altcoin Corridors │ NO (Strictly increases loss)│ Multiplicative slippage + linear fees  │
└──────────────────────────────────────────┴─────────────────────────────┴────────────────────────────────────────┘
```

### Case 1: Pegged / Correlated Corridors (YES)
Suppose an operator wants to swap `USDC` for `tBTC`.
- **Option A (Direct 1-Hop)**: `USDC -> tBTC` via a thin direct pool (Fee tier: 30 bps, Depth: $50,000).
  - Swapping $20,000 incurs: $\text{Fee} = 30\text{ bps}$, $\text{Price Impact} = \frac{20k}{50k} \times 10,000 = 400\text{ bps}$. Total loss: **430 bps**.
- **Option B (Multi-Hop 3-Hop via WBTC)**: `USDC -> WBTC (5 bps) -> tBTC (1 bps)`.
  - Leg 1 (`USDC/WBTC`): Fee = 5 bps, Depth = $10,000,000. Price impact = $\frac{20k}{10M} \times 10,000 = 2\text{ bps}$.
  - Leg 2 (`WBTC/tBTC`): Fee = 1 bps, Depth = $5,000,000. Price impact = $\frac{20k}{5M} \times 10,000 = 4\text{ bps}$.
  - Total Fee = $5 + 1 = 6\text{ bps}$. Total Price Impact = $2 + 4 = 6\text{ bps}$. Total loss: **12 bps**.

**Conclusion**: In pegged corridors, routing through an intermediate pegged asset with ultra-deep 1-bps liquidity reduces total price impact from **430 bps down to 12 bps**, cutting total execution friction by **97.2%**!

### Case 2: Volatile / Unpegged Altcoins (NO)
If the intermediate asset is unpegged and volatile (e.g., `USDC -> GMX -> PENDLE -> USDC`):
- Each intermediate pool has high fee tiers (30 bps to 100 bps).
- Each pool has independent, unpegged price volatility.
- Price impact on each leg compounds:
  $$\text{Total Loss} = \sum_{i=1}^N f_i + \sum_{i=1}^N \frac{\Delta x}{L_i}$$
Adding hops across unpegged altcoins **dramatically worsens slippage and guarantees capital loss**.

---

## 4. The True Mathematical Cure: Parallel Multi-Splitting

To reduce slippage on large institutional flash loans (> $100k USD) without suffering the fee penalties of serial multi-hops, the optimal architecture is **Parallel Multi-Splitting**:

```mermaid
flowchart LR
    FL["Flash Loan Principal\n($105,000 USDC)"]
    
    subgraph MultiSplit ["Parallel Multi-Split Architecture"]
        P1["Tranche 1: 50% ($52.5k)\nPool A (USFR.dw / USDC)\nPrice Impact: Δx / 2L_A"]
        P2["Tranche 2: 50% ($52.5k)\nPool B (USDY / USDC)\nPrice Impact: Δx / 2L_B"]
    end
    
    REP["Atomic Loan Repayment\n(Morpho Blue 0% Fee)"]
    
    FL --> P1 --> REP
    FL --> P2 --> REP
```

### Mathematical Proof of Multi-Split Advantage:
Because price impact in CLMM pools is quadratic with respect to trade size ($\text{Slippage} \propto \Delta x^2$):
1. **Single Pool Trade of Size $\Delta x$**:
   $$\text{Slippage Loss} = k \cdot (\Delta x)^2$$
2. **Split Across $M$ Independent Pools of Size $\frac{\Delta x}{M}$**:
   $$\text{Slippage Loss}_{\text{split}} = M \cdot \left[ k \cdot \left(\frac{\Delta x}{M}\right)^2 \right] = \frac{k \cdot (\Delta x)^2}{M} = \frac{\text{Slippage Loss}}{M}$$

**By splitting an institutional borrow ($105k) across $M = 2$ or $M = 4$ parallel pools, aggregate slippage is mathematically cut by $50\%$ to $75\%$ without paying any extra hop fees!**
