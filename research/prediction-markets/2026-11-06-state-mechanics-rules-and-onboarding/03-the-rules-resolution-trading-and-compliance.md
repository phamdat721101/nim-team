# The Rules: Resolution, Trading, and Compliance

In prediction markets, market rules are not mere user-interface guidelines—they constitute the immutable legal and cryptographic specifications under which capital is escrowed, exchanged, and resolved. A poorly drafted resolution clause results in market ambiguity, contentious oracle disputes, and potential loss of principal.

This document examines the definitive source hierarchies, ambiguity resolution protocols, trading execution mechanics, and the evolving global regulatory framework governing prediction markets.

---

## 1. Resolution Rules and Definitive Source Hierarchies

Every market listed on a platform like Polymarket or Kalshi contains an explicit resolution description that dictates how the market will be settled. When an outcome is asserted to the oracle, the oracle evaluates the claim strictly against these rules.

```
+-----------------------------------------------------------------------------------+
|                           DEFINITIVE SOURCE HIERARCHY                             |
+-----------------------------------------------------------------------------------+
|  TIER 1: Primary Official Authority                                               |
|  - Government Gazette, Federal Election Commission, BLS CPI Print, Federal Reserve |
|  - Supreme Court Docket, SEC EDGAR Filing, Official Company Press Release         |
+-----------------------------------------------------------------------------------+
|  TIER 2: Consensus of Reputable Major News Agencies                              |
|  - Associated Press (AP), Reuters, Bloomberg News                                 |
|  - Standard Election Rule: "Associated Press call verified by major networks"    |
+-----------------------------------------------------------------------------------+
|  TIER 3: Decentralized Community Escalation (UMA DVM)                             |
|  - Token stakers evaluate disputed assertions using publicly verifiable evidence   |
|  - Evaluates original market intent if primary sources disagree                   |
+-----------------------------------------------------------------------------------+
|  TIER 4: Inconclusive / Void Fallback                                              |
|  - 50-50 Split or Collateral Refund (payoutNumerators = [1, 1], denominator = 2)   |
+-----------------------------------------------------------------------------------+
```

### 1.1 Anatomy of a Robust Resolution Clause
A standard, battle-tested Polymarket resolution clause follows this strict structure:
1. **The Core Question:** Clear binary proposition (e.g., *"Will the Federal Reserve cut the Federal Funds target rate at the September 2026 FOMC meeting?"*).
2. **Qualifying Actions:** Exact definitions of what constitutes a "cut" (e.g., *"A reduction of at least 25 basis points in the upper bound of the target range"*).
3. **Primary Resolution Source:** Link to official authority (e.g., *"The official Federal Reserve press release and statement published on federalreserve.gov"*).
4. **Resolution Timestamp & Timezone:** Strict cutoff time (e.g., *"September 18, 2026, 11:59:59 PM Eastern Time"*).
5. **Fallback Clause:** Explicit instructions if the event is canceled or postponed (e.g., *"If the September FOMC meeting is canceled or postponed past October 15, 2026, this market will resolve to 50-50"*).

---

## 2. Handling Edge Cases and Ambiguities

### 2.1 Event Cancellation and Indefinite Postponement
- **Scenario:** A boxing match or geopolitical summit is canceled due to injury or diplomatic collapse.
- **Protocol Rule:** If an event is not rescheduled within a specified window (typically 30 to 90 days), the market is deemed **VOID**.
- **Cryptographic Payout:** The oracle reports equal payouts: `payoutNumerators = [1, 1]`, `payoutDenominator = 2`. Every token holder (whether holding YES or NO) receives exactly $\$0.50$ per share, effectively refunding $100\%$ of deposited collateral.

### 2.2 Dead Heats and Proportional Ties
- **Scenario:** In an election or sporting event, two candidates receive an exact tie that cannot be broken by statutory recounts.
- **Protocol Rule:** Both outcomes share the payout pool equally. Holders of winning outcome shares receive payouts proportional to the final numerator vector.

### 2.3 Expiration Before Event Occurrence (Deadline Leniency vs. Hard Expiry)
- **Scenario:** A bill is scheduled to pass before midnight on December 31. Voting extends to 12:05 AM on January 1.
- **Protocol Rule:** Strict textual adherence governs. If the clause states *"before 11:59:59 PM ET on December 31"*, the market resolves to **NO**, even if the event occurs minutes later. Market participants must trade based on the written contract terms, not speculative intent.

### 2.4 Ambiguous Linguistic Interpretations
- **Case Study (Polymarket):** *"Will Trump announce a national Bitcoin reserve before November?"* 
  - *Ambiguity:* Does a campaign speech mentioning the concept constitute an "official announcement," or does it require an official policy whitepaper or executive order?
  - *Resolution:* If the asserter's claim is challenged, UMA DVM voters review the explicit wording of the resolution clause. If the clause did not mandate an executive order and major media outlets treated the announcement as definitive, voters typically resolve in favor of the plain-meaning consensus.

---

## 3. Trading Execution Rules

### 3.1 Order Types
Prediction market order books support standard professional order types:
- **Good 'Til Cancelled (GTC):** Resting limit order that remains on the book until filled or explicitly canceled by the maker.
- **Good 'Til Date (GTD):** Limit order configured with an expiration timestamp; automatically purged by the matching engine when the timestamp is reached.
- **Fill or Kill (FOK):** Taker order that must be filled entirely and immediately at the specified price or better; otherwise, it is completely rejected without partial fill.
- **Immediate or Cancel (IOC):** Taker order that fills any available volume at the target price immediately and cancels any remaining unfilled balance.

### 3.2 Price Ticks and Order Sizing
- **Tick Size:** Typically $\$0.01$ (e.g., $\$0.64$, $\$0.65$). High-liquidity books (e.g., presidential winner) may support half-cent or tenth-cent ticks ($\$0.001$).
- **Minimum Order Size:** On Polymarket, minimum order value is $\$1.00$ to $\$5.00$ to prevent spamming the off-chain matching database.

### 3.3 Fee Architecture
- **Polymarket:** Employs a **0% maker fee and 0% taker fee** model on standard markets, heavily incentivizing liquidity. Protocol revenue is generated through collateral yield management and institutional API tiers.
- **Kalshi:** Implements a transparent fee schedule: approximately $0.07$ cents per contract on taker trades, tapering down for institutional volume tiers.
- **Limitless:** Charges a minor platform fee (0.5%–1.0%) on winning redemptions to fund protocol treasury and gas subsidies.

---

## 4. Regulatory and Compliance Landscape

```mermaid
flowchart TD
    A["Prediction Market Regulatory Landscape"] --> B["US CFTC Regulated (Kalshi)"]
    A --> C["Global / Offshore Decentralized (Polymarket)"]
    A --> D["Pure On-Chain Autonomous (Limitless, Azuro)"]

    B --> B1["Designated Contract Market (DCM)<br/>Full US Bank Rails, KYC/AML<br/>Won federal landmark court ruling"]
    C --> C1["Non-US Geo-fenced Retail<br/>Institutional Algorithmic Market Makers<br/>CFTC 2022 Settlement ($1.4M fine)"]
    D --> D1["Permissionless Smart Contracts<br/>Sub-cent L2 Execution<br/>Zero centralized custody"]
```

### 4.1 The Landmark Kalshi v. CFTC Federal Ruling (2024)
In September 2024, the US District Court for the District of Columbia delivered a historic victory for prediction markets in *KalshiEX LLC v. Commodity Futures Trading Commission*:
1. **The Dispute:** The CFTC had banned Kalshi from listing Congressional control event contracts, asserting that political betting constituted "gaming" and was "contrary to the public interest" under the Commodity Exchange Act (CEA Section 5c(c)(5)(C)).
2. **The Decision:** District Judge Jia Cobb ruled in favor of Kalshi, holding that election prediction markets do not involve "unlawful activity or gaming" because trading event contracts serves a bona fide economic risk-hedging function.
3. **The Precedent:** The DC Circuit Court denied the CFTC's emergency stay, firmly establishing that event contracts based on political, economic, and cultural outcomes are lawful commodities in the United States when offered on regulated exchanges.

### 4.2 Polymarket's Geo-fencing and International Compliance
Following its 2022 settlement with the CFTC, Polymarket established a strict geo-compliance architecture:
- **IP Geo-blocking:** Access to the web interface and order-submission API is strictly restricted from US IP addresses and sanctioned jurisdictions (OFAC SDN list).
- **Non-Custodial Architecture:** Polymarket never holds user collateral directly. All USDC is escrowed directly in the open-source Gnosis `ConditionalTokens.sol` smart contract on Polygon PoS.
- **Algorithmic Liquidity:** International market-making desks (operating from London, Singapore, Dubai, and Hong Kong) provide continuous liquidity via non-US cloud infrastructure.

### 4.3 The Regulatory Moat for AI Agents
Autonomous AI agents interact with prediction markets strictly through cryptographic smart contracts and non-custodial APIs:
- Agents require no passport, credit card, or bank account.
- By operating through decentralized L2s (Base, Polygon) and utilizing cryptographic keys, AI agents can continuously query truth feeds, hedge real-world liabilities, and provide liquidity globally 24/7/365 without human friction.
