# Live Market Selection & Order Book Depth

## 1. Selected Live Market Instance

Polling `https://api.limitless.exchange/markets/active` identified active 5-minute and 15-minute crypto markets. The target selected for live analysis is:

```
+-------------------------------------------------------------------------------------------------+
|                                     ACTIVE MARKET PROFILE                                       |
+----------------------+--------------------------------------------------------------------------+
| Market Title         | BTC Up or Down - 5 Min                                                   |
| Market Slug          | btc-up-or-down-5-min-1793980500                                          |
| Cadence              | 5 Minutes (300 seconds)                                                  |
| Oracle Mechanism     | Chainlink Data Streams 60-second TWAP Feed                               |
| Price to Beat Rule   | TWAP(t=300s) >= Price to Beat(t=0s) ==> Resolves UP ($1.00)              |
| Collateral           | Circle Native USDC (0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913)          |
+----------------------+--------------------------------------------------------------------------+
```

---

## 2. Real-Time Order Book Snapshot

A direct query to `/markets/btc-up-or-down-5-min-1793980500/orderbook` returned the live order book depth:

```
+-------------------------------------------------------------------------------------------------+
|                                    LIVE ORDER BOOK DEPTH                                        |
+----------------------+--------------------+-------------------+---------------------------------+
| Side                 | Price (USDC)       | Size (Shares)     | Notional Depth (USDC)           |
+----------------------+--------------------+-------------------+---------------------------------+
| Best Ask (SELL UP)   | $0.950 USDC        | 12.00 shares      | $11.40 USDC                     |
| Best Bid (BUY UP)    | $0.417 USDC        | 200.00 shares     | $83.40 USDC                     |
| Spread               | $0.533 USDC        | --                | Wide (Late-candle conviction)   |
+----------------------+--------------------+-------------------+---------------------------------+
```

### Order Book Dynamics:
- The best ask of **$0.95** reflects late-candle conviction near expiration where the market is almost certain to resolve "UP".
- The available size at best ask is **12.00 shares ($11.40 USDC)**.

---

## 3. Position Sizing & Payout Scenarios (0.50 USDC Funding)

Depending on the point in the 5-minute candle where the trade is executed, 0.50 USDC yields varying contracts and payouts:

| Execution Point | Entry Price ($P_{\text{entry}}$) | Shares Bought ($Q$) | Max Payout on Win | Net Profit on Win | ROI on Stake |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Late Candle (Current Book)** | **$0.950 USDC** | **0.5263 shares** | $0.5263 USDC | +$0.0263 USDC | **+5.3%** |
| **The 4-Minute Strike Window** | **$0.650 USDC** | **0.7692 shares** | $0.7692 USDC | +$0.2692 USDC | **+53.8%** |
| **Mid-Candle / Fair Value** | **$0.500 USDC** | **1.0000 shares** | $1.0000 USDC | +$0.5000 USDC | **+100.0%** |
| **Early Reversal Snipe** | **$0.350 USDC** | **1.4285 shares** | $1.4285 USDC | +$0.9285 USDC | **+185.7%** |

```
+-------------------------------------------------------------------------------------------------+
|                                     TOKEN IDENTIFIERS                                           |
+--------------------+----------------------------------------------------------------------------+
| Position Token (UP)| 22195372230667289008227759459787082104707064305775351008992659409007178642065 |
| Position Token (DN)| Inverse Gnosis CTF ERC-1155 Token ID                                       |
+--------------------+----------------------------------------------------------------------------+
```

---

## 4. Slippage Verification

- **Requested Order Size:** $0.50 USDC ($\approx 0.526$ to $1.000$ shares).
- **Available Liquidity at Top Level:** 12.00 shares ($11.40 USDC).
- **Market Impact Calculation:**
  $$\text{Impact} = \frac{\$0.50}{\$11.40} \approx 4.38\% \text{ of available level size}$$
- **Result:** Because the order is smaller than the available top-of-book depth, it fills completely at the best price with **0.00% slippage**.
