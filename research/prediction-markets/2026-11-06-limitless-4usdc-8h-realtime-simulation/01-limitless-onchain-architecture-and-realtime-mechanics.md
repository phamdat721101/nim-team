# Limitless On-Chain Architecture & Real-Time Mechanics

## 1. Overview of Limitless on Base L2

**Limitless Exchange** is an on-chain prediction market platform deployed on **Base (Chain ID 8453)** that specializes in short-cadence crypto price predictions (5-minute, 15-minute, hourly, and daily markets), alongside sports and custom ladder markets.

```mermaid
flowchart TD
    subgraph Data_Layer["Real-Time Oracle Feed"]
        O1["Chainlink Data Streams<br/>60-Second TWAP Feed"] --> O2["Price to Beat<br/>(Captured at Candle Open t=0)"]
        O1 --> O3["Resolution TWAP<br/>(Captured at Candle Close t=300s)"]
    end

    subgraph Base_L2["Base Layer 2 Execution (Chain ID 8453)"]
        C1["Native USDC Collateral<br/>0x833589fCD6eDb6E08..."] --> R1["Limitless Router & CTF Exchange"]
        R1 --> T1["UP ERC-1155 Shares"]
        R1 --> T2["DOWN ERC-1155 Shares"]
    end

    subgraph Trading_Venues["Dual Execution Architecture"]
        M1["CLOB (Central Limit Order Book)<br/>REST/WebSocket API<br/>Zero Maker Fee + Rebates"]
        M2["AMM Pools<br/>CPMM 0.40% Flat Fee<br/>Instant Atomic Swap"]
    end

    O2 -.-> R1
    O3 -.-> R1
    R1 <--> Trading_Venues
```

---

## 2. Real-Time Market Feed & Active Contracts

A direct query to `https://api.limitless.exchange/markets/active` confirms active micro-duration markets operating 24/7 on Base:

### Active Market Examples (Captured Live):
1. **BTC 5-Minute:** `btc-up-or-down-5-min-1793978700`
   - *Title:* BTC Up or Down - 5 Min
   - *Collateral:* Native USDC (`0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913`), Decimals: 6
   - *Current Odds:* UP = $\$0.2345$ / DOWN = $\$0.7655$
   - *Trade Type:* `clob`
2. **ETH 5-Minute:** `eth-up-or-down-5-min-1793978700`
   - *Current Odds:* UP = $\$0.879$ / DOWN = $\$0.121$
3. **BTC 15-Minute:** `btc-up-or-down-15-min-1793978100`
   - *Current Odds:* UP = $\$0.6425$ / DOWN = $\$0.3575$
4. **Hourly Markets:** BTC, ETH, SOL, DOGE, XRP hourly price brackets.

---

## 3. The Chainlink Data Streams Resolution Engine

Limitless short-cadence markets do not use slow pushed oracles. Instead, they rely on **Chainlink Data Streams 60-second TWAP** (`https://data.chain.link/streams/btc-usd-twap-60s-streams`):

```solidity
// Mathematical Resolution Condition on Limitless
bool isUp = (twap_close_60s >= price_to_beat);
if (isUp) {
    payout_up = 1.00; // $1.00 USDC per share
    payout_down = 0.00;
} else {
    payout_up = 0.00;
    payout_down = 1.00; // $1.00 USDC per share
}
```

### The "Price to Beat" Formulation:
- At candle open ($t = 0$), the Chainlink 60-second TWAP is recorded as the **Price to Beat** ($P_{\text{beat}}$).
- At candle expiration ($t = 300\text{s}$ for 5m, or $t = 900\text{s}$ for 15m), the resolving TWAP ($P_{\text{resolve}}$) is polled.
- If $P_{\text{resolve}} \ge P_{\text{beat}}$, the market resolves **"Up"**; otherwise, it resolves **"Down"**.
- No other exchanges, spot markets, or off-chain indices are used.

---

## 4. Fee Mechanics & Taker Friction

```
+---------------------------------------------------------------------------------+
|                        LIMITLESS FEE STRUCTURE                                  |
|                                                                                 |
|  1. CLOB Maker Orders (Resting Limit):       0.00% Fee + USDC Daily Rebates     |
|  2. CLOB Taker Orders (Crossing Book):       Dynamic (1.00% to 3.00% near $0.50)|
|  3. Standard AMM Pools:                      0.40% Flat Swap Fee                |
|  4. Winning Share Redemption:                0.00% (Zero Fee Post-Resolution)   |
|  5. Minimum Order Unit:                      1 Share (~$0.50 to $0.65 USDC)     |
+---------------------------------------------------------------------------------+
```

### Order Book Depth & Friction:
- Live inspection of `markets/{slug}/orderbook` reveals active bids and asks priced in USDC with 6 decimal places (`size: 100000000` = 100 shares).
- The `minSize` parameter on the order book (`50000000` = 50 shares) dictates eligibility for LP automated maker rewards, while taker orders can execute down to **1 single share** ($\approx \$0.50$–$\$0.65$ USDC).
- Taker orders pay a dynamic fee that scales toward $1.50\%$–$3.00\%$ near the $0.50$ probability midpoint.

---

## 5. Why Base L2 is Mandatory for $4 Micro-Capital

On a $\$4.00$ USDC bankroll, blockchain network gas fees are the single most lethal threat to capital survival:

| Blockchain Network | Gas Fee per Trade | 18 Trades Gas Total | % of $4 Bankroll Consumed | Result for $4 Account |
| :--- | :--- | :--- | :--- | :--- |
| **Ethereum Mainnet** | $2.50 – $8.00 | $45.00 – $144.00 | **1,125% – 3,600%** | **Instant Ruin on Tx 1** |
| **Arbitrum Nitro** | $0.08 – $0.25 | $1.44 – $4.50 | **36.0% – 112.5%** | **Ruin in <10 Trades** |
| **Polygon PoS** | $0.02 – $0.06 | $0.36 – $1.08 | **9.0% – 27.0%** | **Severe Drag (25% Loss)** |
| **Base L2 (EIP-4844)** | **$0.0006 – $0.0010** | **$0.0108 – $0.0180** | **0.27% – 0.45%** | **Full Survival (<0.5% Drag)**|

Because Base utilizes Ethereum EIP-4844 data blobs, gas fees consistently settle between **0.005 and 0.02 Gwei**, allowing 18 to 96 trades to execute for mere pennies. This makes Base L2 the only EVM ecosystem where a $\$4.00$ bankroll can compound without being destroyed by transaction overhead.
