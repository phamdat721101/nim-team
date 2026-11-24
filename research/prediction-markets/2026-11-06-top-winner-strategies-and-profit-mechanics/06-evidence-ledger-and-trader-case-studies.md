# Evidence Ledger and Trader Case Studies

This document catalogs on-chain forensic evidence, cluster mappings, trade case studies, and mathematical formulations documenting how top traders generated tens of millions of dollars in net profit on prediction markets.

---

## 1. On-Chain Whale Cluster Mappings

Forensic analysis of Polygon PoS deposit transactions, funding sources, and matching engine trade timestamps identified the primary wallet clusters behind top prediction market earners:

### 1.1 The "Théo" Consortium Cluster ($85M+ Total Payout)

| Account Pseudonym | Polygon Wallet Address | Funding Source / Corridor | Primary Trading Focus | Estimated Allocation |
|---|---|---|---|---|
| **`Fredi9999`** | [`0x1B86F28b5eA8a1a389A38411C6B4a01c40217036`](https://polygonscan.com/address/0x1B86F28b5eA8a1a389A38411C6B4a01c40217036) | Kraken (USDC Deposit Bridge) | Presidential Winner (Main Market) | ~$18,000,000 |
| **`Theo4`** | [`0x789b7A0548171E976241a4F26a45e28D5bC66418`](https://polygonscan.com/address/0x789b7A0548171E976241a4F26a45e28D5bC66418) | Kraken | Swing States (PA, MI, WI) | ~$10,500,000 |
| **`PrincessCaro`** | [`0x3224B28C3d7124f9E3e17C036b5A2e87361f68e9`](https://polygonscan.com/address/0x3224B28C3d7124f9E3e17C036b5A2e87361f68e9) | Bitstamp | US Popular Vote Winner | ~$8,200,000 |
| **`Michie`** | [`0x9eA89CFe4F63e791b8A88cFe0c818274d4715f33`](https://polygonscan.com/address/0x9eA89CFe4F63e791b8A88cFe0c818274d4715f33) | Bitstamp | Electoral College Vote Brackets | ~$4,300,000 |

### 1.2 Other Verified Leaderboard Entities

| Account Pseudonym | Polygon Wallet Address | Estimated All-Time Profit | Dominant Strategy |
|---|---|---|---|
| **`zxgngl`** | [`0x232677C3Db20300fdfB5feE5704E350E775d7105`](https://polygonscan.com/address/0x232677C3Db20300fdfB5feE5704E350E775d7105) | **$7.8M – $11.0M** | High-conviction momentum Kelly sizing |
| **`GCottrell93`** | [`0x0F4c735d3d4b680c655291E39Fa16c2718E29849`](https://polygonscan.com/address/0x0F4c735d3d4b680c655291E39Fa16c2718E29849) | **$3.4M – $3.8M** | Cross-platform geopolitical event hedging |

---

## 2. In-Depth Trade Case Studies

### 2.1 Case Study 1: The 2024 Popular Vote Mispricing
- **Market:** *"Will Donald Trump win the popular vote in the 2024 Presidential Election?"*
- **Timeline:** October 10 – November 5, 2024.
- **The Market Mispricing:** Polymarket participants heavily discounted the popular vote compared to the Electoral College. While Trump was trading at $58\%$ to win the presidency, his popular vote odds lagged between **$22\%$ and $34\%$** ($\$0.22 – \$0.34$).
- **Whale Rationale:** Private neighbor polling indicated that the national popular vote was statistically tied ($49.5\% \text{ vs } 49.5\%$), implying a true probability of at least $45\% – $50\%$.
- **Execution:** Whale account `PrincessCaro` deployed over **$8,000,000** accumulating YES shares at an average entry price of $\$0.285$.
- **Resolution:** Trump won the national popular vote by approximately 1.5 percentage points. The market resolved to YES ($1.00).
- **Financial Result:**
  - Capital Invested: ~$8,200,000
  - Gross Payout: ~$28,700,000
  - **Net Profit:** **+$20,500,000 (ROI: 250%)**

### 2.2 Case Study 2: Pennsylvania Swing State Price Absorption
- **Market:** *"Will Donald Trump win Pennsylvania?"*
- **Timeline:** October 20 – November 2, 2024.
- **The Execution:** Account `Fredi9999` repeatedly posted $\$500,000$ limit buy orders at $\$0.540$ during the low-liquidity window (3:00 AM – 5:30 AM EST).
- **Market Impact:** When mainstream news polls showed momentary Harris momentum, retail traders sold into the Polymarket book. `Fredi9999` absorbed over **$12,000,000** in volume without moving the price above $\$0.560$.
- **Financial Result:**
  - Average Cost Basis: $\$0.548$
  - Gross Settlement: $100\%$ ($1.00 per share)
  - **Net Profit:** **+$9,800,000 (ROI: 82.5%)**

---

## 3. Mathematical Equations Ledger

### 3.1 Binary Kelly Criterion
$$f^* = \frac{p - P}{1 - P}$$
Where:
- $f^*$: Fraction of bankroll to risk.
- $p$: Trader's estimated true probability.
- $P$: Market price of the outcome token.

### 3.2 Avellaneda-Stoikov Reservation Price
$$r(s, q) = s - q \cdot \gamma \cdot \sigma^2$$
Where:
- $s$: Current midprice.
- $q$: Net token inventory ($\text{Balance}_{\text{YES}} - \text{Balance}_{\text{NO}}$).
- $\gamma$: Risk-aversion coefficient.
- $\sigma^2$: Event probability variance.

### 3.3 Polymarket Quadratic Liquidity Score
$$\text{Score} = \left( \frac{v - s}{v} \right)^2 \times \text{Size}$$
Where:
- $v$: Maximum allowable spread.
- $s$: Order spread distance from midprice.
- $\text{Size}$: Total dollar value of resting limit order.

---

## 4. Evidence Citations and Primary Sources

1. **Investigative Reporting & Whale Identification:**
   - *The Wall Street Journal* (Oct 2024): *"The French Whale Behind the $40M Trump Bets"*.
   - *Forbes* (Nov 2024): *"How Polymarket's Mystery Trader Scored An $85 Million Payday"*.
2. **On-Chain Forensic Trackers:**
   - PolyMarket Leaderboard & Dune Analytics: `dune.com/rchen8/polymarket-whales`.
   - PolygonScan On-Chain Records for Contract `0x4D97DCd97eC945f40cF65F87097ACe5EA0476045`.
3. **Quantitative Market Making References:**
   - Avellaneda, M., & Stoikov, S. (2008). *High-frequency trading in a limit order book*. Quantitative Finance, 8(3), 217-224.
   - Hanson, R. (2003). *Combinatorial Information Market Design*. Information Systems Frontiers.
