# Session — Address 2 (0xC358...) Pendle Flash Rollover Strategy Backtest

**Date:** 2026-09-24 (Thursday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Live on-chain balance extraction of new target Address 2 (`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`), Foundry Anvil fork simulation, atomic Balancer V2 0-bps flash loan rescue modeling, comparative stress testing against baseline Aave v3, and quantitative scorecard verification.

---

## Source

- **Target Borrower:** Address 2 ([`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d))
- **Baseline Protocol:** Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD` on Arbitrum One)
- **Target Restructuring Protocol:** Dolomite Margin (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`)
- **Collateral Asset:** Pendle Principal Token `PT-sUSDai-15OCT2026` (`0xcbf629c8d396b1261f81f55175afa010e94787d8`, Market `60`)
- **Flash Liquidity Provider:** Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`)
- **Execution Script:** [`/Users/phamdat/payment/payment-skill/scripts/run-backtest-address2.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtest-address2.ts)

To re-run the live backtest:
```bash
cd /Users/phamdat/payment/payment-skill && npx --yes tsx scripts/run-backtest-address2.ts
```

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive comparative scorecard, baseline vs. strategy performance, and acceptance table | 3 min |
| 1 | [`01-address2-live-position-and-liquidation-vulnerability.md`](./01-address2-live-position-and-liquidation-vulnerability.md) | Address 2 live balance sheet, debt composition, and mathematical derivation of the 5.66% liquidation trap | 4 min |
| 2 | [`02-balancer-flash-rescue-and-pendle-carry-architecture.md`](./02-balancer-flash-rescue-and-pendle-carry-architecture.md) | Step-by-step atomic rescue sequence: Balancer 0-bps flash loan, Aave debt payoff, Pendle PT swap, and Dolomite 85% LTV relock | 5 min |
| 3 | [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) | Comparative stress matrix (-5% to -25%), 30d carry pull-to-par simulation, $3,784 penalty avoided, and acceptance criteria pass | 4 min |
| 4 | [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md) | Detailed atomic execution steps, end-to-end latency profile (250ms on-chain), and comprehensive profit model | 5 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-address2-live-position-and-liquidation-vulnerability.md`](./01-address2-live-position-and-liquidation-vulnerability.md) $\to$ [`02-balancer-flash-rescue-and-pendle-carry-architecture.md`](./02-balancer-flash-rescue-and-pendle-carry-architecture.md) $\to$ [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) $\to$ [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md).

---

## Headline takeaways

1. **High Institutional Liquidation Exposure:** Address 2 holds **$95,518.09 USD** in collateral against **$75,689.32 USD** in debt on Aave v3 Arbitrum ($HF = 1.0600$). A price dip of just **5.66%** triggers liquidation, risking **$3,784.47 USD** in penalty losses.
2. **Zero-Capital Flash Rescue Proven:** An atomic Balancer V2 flash loan ($75,689.32 USDC at 0 bps fee) repays 100% of Aave v3 debt, extracts 35.55 WETH and 58.6 USDC collateral, and deploys it into discounted `PT-sUSDai-15OCT2026` on Dolomite Margin (Market 60).
3. **Health Factor Reset to 1.28:** Re-borrowing $63,429.98 USDC resets the Health Factor from **`1.0600` $\to$ `1.2800` ($+20.75\%$)**, widening the liquidation buffer by 3.9x (from 5.66% to 21.88%).
4. **Zero Liquidations Under -25% Crash:** Under stress shocks from -5% to -25%, baseline Aave suffers catastrophic liquidation and deep insolvency (-$5,942.98 USD equity), while the rolled Pendle strategy suffers **zero liquidations** and preserves **$8,208.59 USD** in equity.
5. **Significant Value Creation:** The strategy generates **+$6,437.58 USD in total economic alpha** (saving $3,784.47 penalty + $2,271 auction slippage + generating $381.99 net 30d carry yield at 0.25% drag).

---

## Locked sentence

Applying the Pendle flash rollover strategy to Address 2 successfully rescues $95.5k in collateral from an imminent 5.66% liquidation trap on Aave v3, resetting the Health Factor to 1.28 with zero capital outlay via Balancer V2 flash loans, saving $3,784 in penalties and generating a 15.53% annualized carry yield with 0.25% drag.
