# 02 — Oracle Deviation Forecasting & Predictive Liquidation Radar

> **Standard:** Pure ASCII English Markdown  
> **Target Protocols:** Chainlink AggregatorV3, Pyth Network, Aave v3, Morpho Blue  
> **Signal Horizon:** 1 to 2 Blocks Ahead of On-Chain Settlement  

---

### 1. The Oracle Latency Gap in DeFi

DeFi lending markets (such as Aave v3 and Morpho Blue) do not price collateral from instantaneous AMM spot ticks. Doing so would expose them to flash loan price manipulation attacks. Instead, they rely on **decentralized oracle networks (DONs)**:

- **Primary Arbitrum Oracle:** Chainlink AggregatorV3 contracts.
- **Update Frequency Parameters:**
  1. **Deviation Threshold:** An on-chain update is triggered only when the off-chain aggregated price moves by more than **$0.5\%$ (50 bps)** from the last recorded on-chain round.
  2. **Heartbeat:** An update is forced if no update has occurred within **86,400 seconds (24 hours)**.

This creates an inherent **Oracle Latency Gap**: when market prices move quickly on deep on-chain venues, the lending market's internal valuation lags the real asset price until the Chainlink node operators call `transmit(...)`.

---

### 2. Predictive Liquidation Detection Flow

Rather than waiting for Aave's `getUserAccountData` to report $HF < 1.0$, the upgraded engine forecasts insolvency ahead of time:

```
[Deep Spot AMM Monitoring: wstETH / WETH & WETH / USDC]
                       │
                       ▼
[Detect Price Movement: |P_spot - P_oracle| >= 0.48%]
                       │
                       ▼
[Forecast Pending Chainlink Round Update P_next = P_spot]
                       │
                       ▼
[Simulate Borrower Risk State for All 9 Monitored Accounts]
   HF_projected = (Sum(Collateral_i * P_next_i * LT_i)) / Debt_total
                       │
       ┌───────────────┴───────────────┐
       ▼                               ▼
[HF_projected >= 1.0]           [HF_projected < 1.0]
   Status: Stays Solvent          Status: PREDICTED INSOLVENT!
   No Action                      │
                                  ▼
                        [Stage Liquidation Payload:
                         - Target: 0x9F74dD... ($1,394 debt)
                         - Borrow: $697 USDC via Morpho Blue (0 bps)
                         - Pre-approve Aave liquidationCall
                         - Prepare Uniswap v3 collateral unwind]
                                  │
                                  ▼
[Watch Chainlink Oracle Contract for incoming transmit() tx]
                                  │
                                  ▼
[Bundle executeFlashLiquidation right behind transmit()]
```

---

### 3. Mathematical Formula for Projected Health Factor

For any borrower with collateral balances $C_k$ and debt balances $D_j$:

$$HF_{\text{projected}} = \frac{\sum_{k} \left( C_k \times P_{k,\text{projected}} \times \text{LT}_k \right)}{\sum_{j} \left( D_j \times P_{j,\text{projected}} \right)}$$

Where:
* $P_{k,\text{projected}}$: The anticipated next oracle price based on deep DEX spot trading.
* $\text{LT}_k$: Liquidation threshold (e.g. $82.5\%$ for WETH collateral on Aave v3).
* $D_j$: Outstanding borrow balance (including accrued interest).

---

### 4. Key Arbitrum Chainlink Oracle Addresses

| Asset Pair | Contract Address (Arbitrum One) | Deviation Threshold | Heartbeat |
| :--- | :--- | :--- | :--- |
| **ETH / USD** | `0x639Fe6ab55C921f74e7fac1ee960C0B6293ba612` | **0.50% (50 bps)** | 24 Hours |
| **BTC / USD** | `0x6ce185860a4963106506C203335A2910413708e9` | **0.50% (50 bps)** | 24 Hours |
| **ARB / USD** | `0xb2A82424041240Accd423A3E8E804135b5344166` | **0.50% (50 bps)** | 24 Hours |
| **USDC / USD** | `0x50834F3163758fcC1Df9973b6e91f0F0F0434aD3` | **0.25% (25 bps)** | 24 Hours |

---

### 5. Competitive Edge of Predictive Liquidation

| Dimension | Reactive Sentinel (Current) | Predictive Oracle Sentinel (Upgraded) |
| :--- | :--- | :--- |
| **Trigger Point** | After oracle update is already mined into block | When spot price reaches deviation threshold |
| **Staging Time** | 0 ms (must compute sizing and route post-facto) | 1 to 2 blocks ahead (payload pre-built & simulated) |
| **Execution Success Rate** | Low (competing against general MEV bots) | **High (first to submit in the same block)** |
| **Gas Risk** | Reverts if another keeper liquidates first | Zero risk (simulated against pending state) |
