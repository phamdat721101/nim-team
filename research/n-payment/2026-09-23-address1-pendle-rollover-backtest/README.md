# Session — Address 1 Pendle Flash Rollover Strategy Backtest

**Date:** 2026-09-23 (Wednesday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Live on-chain balance extraction of Address 1 (`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`), Foundry Anvil fork simulation, atomic Balancer V2 flash loan rescue modeling, comparative stress testing against baseline Aave v3, and quant scorecard verification.  

---

## Source

- **Target Borrower:** Address 1 ([`0x9f25248e8465a4a5106948615c6Db2ed1E1b9052`](https://arbiscan.io/address/0x9f25248e8465a4a5106948615c6Db2ed1E1b9052))
- **Baseline Protocol:** Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD` on Arbitrum One)
- **Target Restructuring Protocol:** Dolomite Margin (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`)
- **Collateral Asset:** Pendle Principal Token `PT-sUSDai-15OCT2026` (`0xcbf629c8d396b1261f81f55175afa010e94787d8`, Market `60`)
- **Flash Liquidity Provider:** Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`)
- **Execution Script:** [`/Users/phamdat/payment/payment-skill/scripts/run-backtest-address1.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtest-address1.ts)

To re-run the live backtest:
```bash
cd /Users/phamdat/payment/payment-skill && npx --yes tsx scripts/run-backtest-address1.ts
```

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive comparative scorecard, baseline vs. strategy performance, and acceptance table | 3 min |
| 1 | [`01-address1-live-position-and-liquidation-vulnerability.md`](./01-address1-live-position-and-liquidation-vulnerability.md) | Address 1 live balance sheet, 7 fragmented debts, and mathematical derivation of the 3.22% liquidation trap | 4 min |
| 2 | [`02-balancer-flash-rescue-and-pendle-carry-architecture.md`](./02-balancer-flash-rescue-and-pendle-carry-architecture.md) | Step-by-step atomic rescue sequence: Balancer 0-bps flash loan, Aave debt payoff, Pendle PT swap, and Dolomite 85% LTV relock | 5 min |
| 3 | [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) | Comparative stress matrix (-5% to -25%), 30d carry pull-to-par simulation, $1,844 penalty avoided, and acceptance criteria pass | 4 min |
| 4 | [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md) | Detailed atomic execution steps, end-to-end latency profile (250ms on-chain), and comprehensive profit model | 5 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-address1-live-position-and-liquidation-vulnerability.md`](./01-address1-live-position-and-liquidation-vulnerability.md) $\to$ [`02-balancer-flash-rescue-and-pendle-carry-architecture.md`](./02-balancer-flash-rescue-and-pendle-carry-architecture.md) $\to$ [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) $\to$ [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md).

---

## Headline takeaways

1. **Lethal Liquidation Proximity in Baseline Aave:** Address 1 sits at $HF = 1.0333$ with $47,213.06 USD in collateral and $36,880.74 USD in debt. A mere **3.22%** intra-day drop in ETH triggers liquidation, inflicting a $1,844.04 USD penalty.
2. **Zero-Capital Flash Rescue Proven:** An atomic Balancer V2 flash loan ($36,880.74 at 0 bps fee) repays Aave debt, extracts all collateral, and deploys it into discounted `PT-sUSDai-15OCT2026` on Dolomite Margin (85% LTV).
3. **Health Factor Reset to 1.28:** Re-borrowing $31,390.95 USDC resets the Health Factor from **`1.0333` $\to$ `1.2784` ($+23.7\%$)**, widening the liquidation buffer by 5.7x (from 3.22% to 18.42%).
4. **Zero Liquidations Under -25% Crash:** Under stress shocks from -5% to -25%, baseline Aave suffers catastrophic liquidation and insolvency (-$2,392 USD equity), while the rolled Pendle strategy suffers **zero liquidations** and preserves $4,018 USD equity at -25%.
5. **Significant Value Creation:** The strategy generates **+$3,197.07 USD in total economic alpha** (saving $1,844.04 penalty + $1,106 auction slippage + generating $246.61 net 30d carry yield at 0.38% drag).

---

## Open follow-ups

- [ ] Implement an automated Telegram / Webhook notification bot that monitors Address 1 and offers 1-click execution of the rescue calldata.
- [ ] Extend the multi-debt flash repayment router to support simultaneous multi-token flash mints if secondary token swaps incur excess slippage.

---

## Cross-references

- **Real-Time On-Chain Liquidation Radar:** [`research/n-payment/2026-09-23-onchain-liquidation-risk-radar/`](../2026-09-23-onchain-liquidation-risk-radar/README.md)
- **Arbitrum Pendle Borrow Sentinel & Strategy Backtest:** [`research/n-payment/2026-09-23-arbitrum-pendle-borrow-strategy-backtest/`](../2026-09-23-arbitrum-pendle-borrow-strategy-backtest/README.md)

---

## How this session was produced

```
Address 1 on-chain snapshot (508,164,120)
  → scripts/run-backtest-address1.ts execution
  → Comparative stress matrix & pull-to-par simulation
  → Markdown synthesis & dashboard rebuild
```

---

## Locked sentence

Applying the Pendle flash rollover strategy to Address 1 successfully rescues $47.2k in collateral from an imminent 3.22% liquidation trap on Aave v3, resetting the Health Factor to 1.28 with zero capital outlay via Balancer V2 flash loans, saving $1,844 in penalties and generating a 20.79% annualized carry yield with 0.38% drag.
