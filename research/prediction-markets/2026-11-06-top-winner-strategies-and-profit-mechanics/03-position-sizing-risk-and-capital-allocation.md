# Position Sizing, Risk, and Capital Allocation in Prediction Markets

In prediction markets, having a statistical edge is useless if poor capital allocation leads to catastrophic drawdown or ruin. Because prediction markets resolve to exact binary endpoints ($1.00 or $0.00), risk cannot be managed using traditional stop-loss orders common in equities or continuous perpetual futures.

This document details the mathematical framework for position sizing, the Kelly Criterion for binary contracts, multi-account capital dispersion, and automated inventory management for market makers.

---

## 1. The Kelly Criterion for Binary Prediction Markets

The Kelly Criterion calculates the mathematically optimal fraction of capital to risk on a wager to maximize the expected geometric growth rate of wealth over the long term.

```
+-----------------------------------------------------------------------------------+
|                     BINARY CONTRACT KELLY FORMULATION                             |
|                                                                                   |
|  p  = Trader's estimated true probability of YES                                  |
|  q  = 1 - p (Trader's estimated probability of NO)                                |
|  P  = Market price of YES token (Implied Market Probability)                      |
|  b  = Net payout odds = (1.00 - P) / P                                            |
|                                                                                   |
|  Full Kelly Fraction:                                                             |
|         f* = (p * b - q) / b  =  (p - P) / (1 - P)                                |
+-----------------------------------------------------------------------------------+
```

### 1.1 Derivation and Practical Example
For a binary outcome contract purchased at price $P$ that pays $\$1.00$ on victory and $\$0.00$ on defeat:
$$b = \frac{1 - P}{P}$$
Substituting $b$ into Kelly's formula:
$$f^* = \frac{p \left( \frac{1 - P}{P} \right) - (1 - p)}{\frac{1 - P}{P}} = \frac{p(1 - P) - P(1 - p)}{1 - P} = \frac{p - P}{1 - P}$$

#### Real-World Sizing Scenario:
- **Market State:** Polymarket prices Donald Trump winning Pennsylvania at $\$0.52$ ($P = 0.52$).
- **Trader's Model:** Based on private neighbor polling, the trader estimates true win probability is $64\%$ ($p = 0.64$).
- **Optimal Sizing Fraction:**
  $$f^* = \frac{0.64 - 0.52}{1 - 0.52} = \frac{0.12}{0.48} = 0.25 \quad (25\% \text{ of Total Bankroll})$$

### 1.2 Why Full Kelly Leads to Ruin (The Model Uncertainty Drag)
While Full Kelly is mathematically optimal in games of known, fixed probabilities (like coin flips or roulette), prediction markets deal with **epistemic uncertainty**:
1. If the trader's model is wrong (e.g., true probability was actually $49\%$, not $64\%$), betting $25\%$ of bankroll repeatedly leads to exponential capital destruction.
2. Binary contracts feature fat-tailed black swan risks (unexpected candidate withdrawal, geopolitical escalation, disqualification).

### 1.3 Professional Best Practice: Fractional Kelly
Institutional desks and top grinders systematically use **Fractional Kelly**:
- **Half-Kelly ($0.50 \times f^*$):** Used by high-conviction macro whales. In the example above:
  $$f_{\text{Half}} = 0.50 \times 25\% = 12.5\% \text{ of Bankroll}$$
- **Quarter-Kelly ($0.25 \times f^*$):** The industry standard for quantitative event grinders (like Domer). In the example above:
  $$f_{\text{Quarter}} = 0.25 \times 25\% = 6.25\% \text{ of Bankroll}$$
Fractional Kelly delivers roughly $75\%$ to $90\%$ of the geometric growth rate while slashing portfolio volatility and maximum drawdown by more than $50\%$.

---

## 2. Multi-Account Capital Dispersion (The Whale Sybil Architecture)

Top traders deploying tens of millions of dollars never execute through a single wallet. On-chain analysis of top winner Théo revealed four distinct accounts (`Fredi9999`, `Theo4`, `PrincessCaro`, `Michie`) coordinated across multiple sub-markets.

```mermaid
flowchart TD
    Capital["$40M+ USDC Treasury"] --> W1["Wallet 1: Fredi9999<br/>Allocation: $18M<br/>Role: Top-line Presidential Bids"]
    Capital --> W2["Wallet 2: Theo4<br/>Allocation: $10M<br/>Role: Battleground Swing States"]
    Capital --> W3["Wallet 3: PrincessCaro<br/>Allocation: $8M<br/>Role: Popular Vote Mispricings"]
    Capital --> W4["Wallet 4: Michie<br/>Allocation: $4M<br/>Role: Electoral Vote Margin Brackets"]

    W1 --> M["Polymarket CLOB"]
    W2 --> M
    W3 --> M
    W4 --> M
```

### Strategic Motivations for Multi-Account Dispersion:
1. **Preventing Information Leakage & Front-Running:** If a single address places a $\$20,000,000$ limit order, copy-trading bots and momentum algorithms immediately front-run the quote, pushing prices higher before the position can be fully accumulated.
2. **Mitigating Market Reflexivity:** When other participants see a single entity dominating one side of the market, it creates psychological resistance, causing counter-parties to withdraw liquidity.
3. **Bypassing Front-End Slippage Guardrails:** Polymarket's web UI displays warnings when a single order consumes a high percentage of top-of-book depth. Spreading orders across multiple wallets ensures seamless off-chain matching engine processing.

---

## 3. Automated Inventory Risk Management for Market Makers

For automated market makers quoting both bids and asks, the primary risk is **inventory accumulation**: getting filled on one side of the book repeatedly during an unexpected news event, leaving the bot holding large directional risk.

```mermaid
flowchart LR
    A["Neutral State:<br/>50k YES / 50k NO"] -->|Heavy YES Fills| B["Inventory Imbalance:<br/>90k YES / 10k NO"]
    B --> C["Avellaneda-Stoikov Skewing:<br/>Lower Reservation Price"]
    C --> D["Lower Ask: Encourage YES buyers<br/>Lower Bid: Discourage YES sellers"]
    D --> E["Rebalanced State:<br/>Inventory Returns to Neutral"]
```

### 3.1 The Avellaneda-Stoikov Inventory Model for Binary Tokens
Adapted for prediction market CLOBs, the bot recalculates its reservation price $r(s, q)$ based on net inventory $q$:
$$r(s, q) = s - q \cdot \gamma \cdot \sigma^2$$
- $s$: Current market midprice ($P_{\text{mid}} = \frac{P_{\text{ask}} + P_{\text{bid}}}{2}$).
- $q$: Net inventory of outcome tokens ($q = \text{Balance}_{\text{YES}} - \text{Balance}_{\text{NO}}$).
- $\gamma$: Risk-aversion parameter of the market maker.
- $\sigma^2$: Volatility of the underlying event probability.

#### Execution Behavior:
- **When Long YES ($q > 0$):** The reservation price drops below the midprice. The bot lowers both its Bid and Ask:
  - The cheaper Ask makes selling YES inventory to retail buyers highly attractive.
  - The depressed Bid discourages retail traders from selling more YES tokens to the bot.
- **When Short YES / Long NO ($q < 0$):** The reservation price rises above the midprice, raising quotes to attract NO buyers and shed inventory.

---

## 4. Adverse Selection and Toxic Flow Defense

The greatest existential threat to an automated market maker on Polymarket is **adverse selection**: being picked off by an informed trader (or news-sniping bot) milliseconds before a major price repricing occurs.

### 4.1 Toxic Flow Mitigation Rules
1. **Volumetric Circuit Breakers:** If the 10-second traded volume in a specific contract exceeds $5\times$ its 1-hour moving average, the bot immediately cancels all resting quotes and halts quoting for 60 seconds.
2. **Spread Widening on Catalyst Windows:** 15 minutes prior to scheduled macroeconomic releases (e.g. 8:30 AM EST for BLS CPI reports, 2:00 PM EST for FOMC rate statements), quoting spreads are automatically widened from $1.5\%$ to $>6.0\%$.
3. **The "Pennied" Defense:** If a rival automated bot undercuts quotes by the minimum $\$0.001$ tick, naive algorithms engage in a price war. Professional MM bots establish a strict minimum profit margin; if undercutting compresses margins below $0.4\%$, the bot cancels and yields top-of-book position rather than taking on toxic flow at razor-thin spreads.
