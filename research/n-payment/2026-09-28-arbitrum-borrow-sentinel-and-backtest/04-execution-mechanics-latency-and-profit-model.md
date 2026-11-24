# 04 — Execution Mechanics, Latency Profile & Profit Models

> **Session:** 2026-09-28-arbitrum-borrow-sentinel-and-backtest  
> **Topic:** Sub-Second Latency Architecture, Borrower Alpha, Keeper RaaS Profit Models  

---

## 1. Latency Profile (< 510ms End-to-End)

Arbitrum Nitro processes transactions with sub-second finality. The entire detection, simulation, and execution loop completes in under 510 milliseconds:

```
+----------------------------------------------------------------------------------------------------+
|                                 SUB-SECOND LATENCY PROFILE BREAKDOWN                               |
+----------------------------------------------------------------------------------------------------+
| Phase                             Duration     Description                                         |
+----------------------------------------------------------------------------------------------------+
| 1. Nitro Fast Feed Ingestion      ~50 ms       Websocket event listener catches borrow/repay events|
| 2. Risk Radar HF Evaluation       ~10 ms       In-memory math checks HF <= 1.15                    |
| 3. Flash Route Bundle Prep        ~100 ms      Calldata construction for Balancer -> Pendle route  |
| 4. Ephemeral eth_call Check       ~100 ms      Pre-flight simulation verifies HF >= 1.25           |
| 5. Sequencer Block Confirmation   ~250 ms      Single atomic block inclusion on Arbitrum One       |
+----------------------------------------------------------------------------------------------------+
| TOTAL END-TO-END LATENCY          ~510 ms      Autonomous liquidation front-running protection     |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Borrower Economic Advantage Model

For distressed borrower Address 2, the rollover generates profound economic value across multiple dimensions:

1. **Avoided Liquidation Penalty:**
   $$\text{Avoided Penalty} = \$78,993.27 \times 50\% \times 5.00\% = +\$1,974.83\text{ USD}$$
2. **Avoided Auction Slippage / Spread:**
   $$\text{Avoided Slippage} = \$78,993.27 \times 50\% \times 4.00\% = +\$1,579.87\text{ USD}$$
3. **Net 30-Day Carry Yield Generated:**
   $$\text{Net Carry Yield} = +\$399.57\text{ USD}$$
4. **Total Economic Value Preserved:**
   $$\text{Total Borrower Alpha} = \$1,974.83 + \$1,579.87 + \$399.57 = \mathbf{+\$3,954.27\text{ USD}}$$
5. **Return on Initial Equity:**
   $$\text{ROE} = \frac{\$3,954.27}{\$19,232.32} \times 100\% = \mathbf{+20.56\%}$$

---

## 3. Keeper Bot RaaS (Refinancing-as-a-Service) Profit Models

Automated keeper bots running `n-payment` operate with zero capital on their own balance sheet ($10 ETH gas wallet only). The bot charges the borrower a protocol refinancing fee deducted upon debt restructuring:

| Revenue Model | Formula / Basis | Gross Fee (USD) | L2 Gas Cost (USD) | Net Profit / Tx | ROI on Gas |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Model A: Debt Surcharge (50 bps)** | 0.50% of debt refinanced ($78,993.27) | $394.97 | $0.95 | **+$394.02 USD** | **41,475%** |
| **Model B: Penalty Share (20%)** | 20% of avoided liquidation penalty ($1,974.83) | $394.97 | $0.95 | **+$394.02 USD** | **41,475%** |
| **Model C: Flat Protocol Fee** | Fixed $250.00 refinancing fee | $250.00 | $0.95 | **+$249.05 USD** | **26,216%** |

### Unit Economics Summary
With zero inventory risk and zero balance-sheet capital, a keeper bot monitoring Arbitrum One can clear **+$394.02 net cash profit per transaction** within 250 milliseconds of on-chain execution.
