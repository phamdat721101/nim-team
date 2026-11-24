# 02 — Translating Steven Dux's Statistical Methodology to DeFi Flashloan Arbitrage

> **Algorithmic & Mathematical Mapping**  
> *Transforming Empirical Equity Trading Filters into Real-Time On-Chain Flashloan Execution Rules on Arbitrum One.*

---

## 1. The Direct Mapping: Equities Data vs. DeFi Flashloan Telemetry

The table below establishes the one-to-one correspondence between Steven Dux's trading variables and our on-chain flashloan parameters:

| Steven Dux Equities Parameter | DeFi Flashloan Arbitrage Equivalent | Physical / Economic Meaning in DeFi |
| :--- | :--- | :--- |
| **Market Catalyst** (PR, FDA approval, Paid pump newsletter) | **On-Chain Catalyst Event** (Whale swap $> \$50\text{k}$, Aave/Morpho liquidation, CEX-DEX funding skew) | Flash loans cannot hit in resting equilibrium. A trade MUST be triggered by an external liquidity disruption. |
| **Stock Float** (Shares available for public trading) | **Active Tick Liquidity Density ($L$)** | $L = \Delta y / \Delta \sqrt{P}$. High liquidity pools absorb larger borrows; thin pools experience immediate tick exhaustion. |
| **Gap Up %** ($\Delta P / P_{\text{prior}}$) | **Cross-Venue Price Dislocation ($\Delta_{\text{spread}}$)** | Percentage price discrepancy between Venue A (e.g. Uniswap v3) and Venue B (e.g. Camelot v3), measured in basis points (bps). |
| **Relative Volume (RVOL)** | **Sub-Block Swap Volume Velocity** | Sudden spike in swap transaction count or dollar volume on a pair within the last 1–3 blocks. |
| **Time of Day** (9:30 AM open vs 12:00 PM lunch chop) | **Arbitrum Nitro Gas & MEV Regimes** | Off-peak base fee (0.02 Gwei) vs. congested blocks where Priority Gas Auction (PGA) priority fees rise to 0.5–2.0 Gwei. |
| **Spreadsheet Setup Win Rate** | **Historical Route Invariant Pass Rate** | Empirical probability that a simulated profitable route successfully confirms on-chain without being front-run. |
| **Risk/Reward Ratio ($1:R$)** | **Net Profit to Gas Risk Ratio ($\text{Profit} / \text{Gas}$)** | Expected Net Profit (e.g. $\$1.00$) divided by potential failed execution gas cost (e.g. $\$0.10$), targeting $\ge 5:1$. |
| **Position Sizing Strategy** | **Convex Sizing Optimization Solver ($\Delta x^*$)** | Mathematically determining the borrow size that maximizes dollar return before price impact exceeds the spread. |

---

## 2. Diagnosing the Failure Mode of Conventional Flashloan Bots

Conventional retail flashloan bots fail because they violate Steven Dux's foundational principle: **Do not trade the chop**.

### The "Lunch-Time Chop" Parallel:
- In equity markets, trading between 11:30 AM and 1:30 PM (mid-day chop) is statistically unprofitable because volume dries up and price action fluctuates randomly within narrow spreads.
- **In DeFi, resting pools between blocks are the equivalent of mid-day chop**:
  - Arbitrage bots and market makers keep resting pools in near-perfect mathematical parity.
  - The resting dislocation $\Delta_{\text{spread}} \approx 0.1\text{ to } 0.5\text{ bps}$.
  - The protocol fee hurdle (AMM swap fees + flash loan fee) is **16.5 to 75.0 bps**.
  - **Result**: Polling resting pools 24/7 yields a **0% win rate**. Every simulated transaction incurs a net loss, and if broadcasted on-chain, 100% of transactions would revert.

### The Solution: Event-Driven Triggering
Following Dux's discipline, the flashloan engine must remain **idle** until an on-chain catalyst occurs. Execution is triggered only when:

$$\Delta_{\text{dislocation}} \ge \text{Fee}_{\text{protocol}} + \text{PriceImpact} + \text{TargetMargin}$$

---

## 3. The 4 Statistical Flashloan Setups (The "Dux Playbook" for Arbitrum)

Just as Dux codified the Supernova Short and First Red Day, our flashloan engine classifies trades into 4 distinct statistical topologies:

```
                                [ ARBITRUM ONE BLOCK EVENT ]
                                              |
                   +--------------------------+--------------------------+
                   |                                                     |
                   v                                                     v
    [ SETUP A: Whale Wake Dislocation ]                  [ SETUP B: Pegged Triangular Loop ]
    - Single large swap > $50k                           - wstETH / tBTC 1-bps pools
    - Displaces Uniswap v3 ticks                         - Ultra-low fee friction (16.5 bps)
    - Camelot v3 un-traded (30-100 bps spread)           - High win rate (>80%) on micro-depeg
                   |                                                     |
                   v                                                     v
    [ SETUP C: Liquidation Cascade ]                     [ SETUP D: Asymmetric Parallel Split ]
    - Lending protocol liquidates borrower               - Multi-step borrow distribution
    - Collateral dumped into isolated pool               - 50% GMX + 30% PEAR + 20% MAGIC
    - Dislocation > 150 bps                              - Suppresses price impact to < 2 bps
```

### Setup A: The Whale Wake Dislocation (Cross-Venue Dual Pair)
- **Catalyst**: An external trader executes a swap $\ge \$50,000$ on Uniswap v3 on a dual-listed token (`GMX`, `PEAR`, `MAGIC`), moving the pool out of its active tick range.
- **Dux Equities Equivalent**: The *Supernova Exhaustion Fade* — an aggressive volume push creating an unsustainable localized deviation.
- **Statistical Edge**: 30 to 120 bps price discrepancy between Uniswap v3 and Camelot v3.
- **Lifespan**: 1 to 3 blocks (250ms to 750ms on Arbitrum Nitro).

### Setup B: The Pegged Asset Triangular Loop (`wstETH`, `tBTC`)
- **Catalyst**: Secondary market demand causes a slight deviation between wrapped staked ETH (`wstETH/WETH`) and pure ETH, or wrapped BTC (`tBTC/WBTC`).
- **Dux Equities Equivalent**: The *First Red Day* — the highest statistical reliability and cleanest probability distribution.
- **Statistical Edge**: Ultra-low protocol fee hurdle (**16.5 bps total**). Requires only an 18-bps dislocation to achieve positive net profit.

### Setup C: The Liquidation Cascade Arbitrage
- **Catalyst**: Aave v3 or Morpho Blue liquidation bot seizes collateral and routes liquidation dumping into an AMM pool.
- **Dux Equities Equivalent**: The *Morning Panic Dip Buy* — violent forced selling creating severe temporary discount.
- **Statistical Edge**: Dislocation spikes exceeding 100 to 250 bps.

### Setup D: The Asymmetric Parallel Multi-Split
- **Catalyst**: Multiple correlated pools exhibit minor spreads.
- **Dux Equities Equivalent**: *Basket / Multi-Account Execution* — scaling position size by splitting volume across multiple uncorrelated venues.
- **Statistical Edge**: Spreading $10,000 across 3 venues (50% GMX, 30% PEAR, 20% MAGIC) compresses aggregate price impact down to **2.0 bps**, preserving the net margin.

---

## 4. Sizing Physics: Convex Liquidity Solver vs. Kelly Criterion

In equities, position sizing is bounded by cash account equity and share stop-loss distance.  
In DeFi flash loans, capital is effectively infinite ($20.4M+ USDC available on Aave v3 at 5 bps), but **executable size is bounded by pool liquidity density $L$**.

### The Mathematical Formulation:
Let the initial price dislocation be $\Delta_P$ (in bps), the total protocol fee be $F$ (in bps), and the concentrated liquidity density be $L$.

The net profit function as a function of borrow amount $\Delta x$ is:

$$\Pi(\Delta x) = \Delta x \cdot \left[ \Delta_P - F - \frac{\Delta x}{2 \cdot L \cdot \sqrt{P}} \right]$$

Taking the first derivative with respect to $\Delta x$ and setting it to zero:

$$\frac{d\Pi}{d\Delta x} = \Delta_P - F - \frac{\Delta x}{L \cdot \sqrt{P}} = 0$$

$$\Delta x^* = L \cdot \sqrt{P} \cdot (\Delta_P - F)$$

### The Sizing Insights:
1. **If $\Delta_P \le F$ (Resting Equilibrium)**:
   - $\Delta_P - F \le 0 \implies \Delta x^* = 0$.
   - **Mathematical Proof**: When market spread is less than protocol fees, the mathematically optimal borrow amount is **zero**. Borrowing $100,000 guarantees a loss.
2. **If $\Delta_P > F$ (Catalyst Event)**:
   - The optimal borrow size $\Delta x^*$ scales **linearly with the net spread $(\Delta_P - F)$** and **linearly with pool liquidity density $L$**.
   - If a whale swap creates $\Delta_P = 80\text{ bps}$ on a pool with $F = 16.5\text{ bps}$:
     $$\text{Net Edge} = 80 - 16.5 = 63.5\text{ bps}$$
     The solver calculates $\Delta x^* = \$14,800\text{ USDC}$, yielding a net profit of **+$47.00 USD**.

---

## 5. Statistical Expectancy Formula for Flashloans

Following Steven Dux's strict trade acceptance criteria, the engine enforces the **Flashloan Expectancy Gate**:

$$E = \left[ P(\text{success}) \times \Pi(\Delta x^*) \right] - \left[ P(\text{fail}) \times \text{Gas}_{\text{cost}} \right]$$

Where:
- **$P(\text{fail}) \rightarrow 0\%$**: Guaranteed by the **Preflight Simulation Shield**. Before any transaction is sent to the Arbitrum sequencer, `simulateContract` checks the execution against current RPC state. If `profit < minProfit`, execution is aborted off-chain with **zero gas burned**.
- **$P(\text{success})$**: Evaluated via PGA priority bidding. If the expected net profit $\Pi(\Delta x^*) > \$5.00$, the bot can allocate up to $20\%$ of the profit ($1.00) toward priority fees to ensure 99%+ sequencer inclusion ahead of competitors.
- **Execution Invariant**: Broadcast is permitted **if and only if**:
  $$E \ge \$1.00\text{ USD} \quad \text{and} \quad \frac{\Pi(\Delta x^*)}{\text{Gas}_{\text{cost}}} \ge 5.0$$
