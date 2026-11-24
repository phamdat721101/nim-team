# 05 — Actionable Hunt Playbook & Hotlist

## 1. Priority Ranking of All Huntable Lanes

Based on empirical health factor proximity, liquidation incentive percentage, and competitive dynamics, all active positions across the four chains are ranked into 3 execution tiers:

```
                                The Actionable Hunt Ladder
                                            │
    ┌───────────────────────────────────────┼───────────────────────────────────────┐
    ▼                                       ▼                                       ▼
TIER 1: HIGH CONVICTION            TIER 2: RETAIL & DRIFT                  TIER 3: MACRO CATALYST
Base LST/LRT Correlated Loops      Robinhood Stock Liquidations            Cascade Low Retests
Buffer: 135 - 212 bps              ORBIT/SPCX (670 bps)                    cbBTC / cbXRP / SOL
Debt: $2.2M - $7.6M                wsNET/USDG (128.5% APR)                 $60.5M Debt at $62,010
Bounties: +$11k - +$39k            First-Come 12.7% LIF                    Trigger: US Open / Crash
```

---

## 2. Tier 1: The P0 Hotlist (Correlated LST/LRT Depeg & Yield Shift)

*These positions sit within 1.33% to 2.08% of liquidation and offer the fastest path to profit:*

| Rank | Target Address | Market | Debt ($ USD) | Current HF | Drop Needed | Priority Router | Expected Net Bounty |
|---|---|---|---|---|---|---|---|
| **#1** | `0xc8DF8271...39FD` | `wstETH / WETH` | **$368,141** | **1.01355** | **-1.33%** | Aero Slipstream / Uni v3 | **+$16,566 USD** |
| **#2** | `0x13B3080A...1BBB` | `weETH / WETH` | **$442,006** | **1.01405** | **-1.38%** | 1inch / Aerodrome | **+$19,890 USD** |
| **#3** | `0x0e2852b0...4cFE` | `cbETH / WETH` | **$264,147** | **1.01909** | **-1.87%** | Aerodrome Slipstream | **+$11,887 USD** |
| **#4** | `0x79320415...7177` | `weETH / WETH` | **$331,450** | **1.02128** | **-2.08%** | 1inch / Aerodrome | **+$14,915 USD** |
| **#5** | `0x00F3f330...e58e` | `PT-sjEUR / jEUR` | **$10,761** | **1.01576** | **-1.55%** | Pendle Router | **+$484 USD** |

---

## 3. Tier 2: The Robinhood Chain & High-Yield Drift Hotlist

*First-come Nitro FIFO execution with no searcher gas wars:*

| Rank | Target Address | Market | Debt ($ USD) | Current HF | Drop Needed | Mechanism | Net Bounty (12.7%) |
|---|---|---|---|---|---|---|---|
| **#1** | `0xAE85EE07...4eBe` | `ORBIT / SPCX` | **$2,424** | **1.06705** | **-6.28%** | Retail price dip | **+$307 USD** |
| **#2** | `0xFd444718...4d2E` | `ORBIT / SPCX` | **$5,011** | **1.11378** | **-10.22%** | Retail price dip | **+$636 USD** |
| **#3** | `0x83B7...11f4` | `wsNET / USDG` | **$182** | **1.01750** | Time decay | 128.5% borrow APR | **+$23 USD** |
| **#4** | `0x0000000f...` | `yoUSD / USDC` | **$2,014** | **1.00035** | Time decay | Interest rate drift | **+$43 USD** |

---

## 4. Tier 3: Macro Retest Triggers (US Market Open: 20:30 GMT+7)

*If global crypto prices break below the weekend consolidation range and retest the Saturday night lows, these massive liquidation cascades unlock:*

- **BTC Retest at $62,010 (-5.2%)**:
  - Unlocks **$3.18M** of `cbBTC` debt between -4% and -6%.
  - Unlocks **$26.2M** of `cbBTC` debt between -6% and -8%.
  - Unlocks **$31.1M** of `cbBTC` debt between -8% and -10%.
- **ETH Retest at $1,712 (-6.6%)**:
  - Unlocks **$2.32M** of `WETH` debt.
- **XRP Retest at $0.891 (-8.4%)**:
  - Unlocks **$516k** of `cbXRP` debt (Borrower `0x9e47D0...` at $0.8712).

---

## 5. Execution Directives for the Running Daemons

1. **Pre-arm the LST/LRT Hotlist in EVM Sentinel**:
   - Inject the top 5 LST/LRT borrower addresses directly into the sub-second priority polling array.
   - Dispatch simulations via `executeBatchLiquidationWithSession` against deployed Base contract `0x17dc4f7356be7460f0fa7e960a1cb15db5e8231f`.
2. **Hook Nami DEX Execution Dispatcher**:
   - Automatically trigger 0-fee flashloan swap multicalls whenever `isExecutable === true` (+ $1.00 net profit threshold) occurs.
3. **Maintain 24/7 Host Uptime for the 20:00–10:00 GMT+7 High-Volume Window**:
   - As proven by the 38,140-event liquidation clock, 91.5% of all historical liquidation bonus occurs during the 20:00–10:00 GMT+7 window.
