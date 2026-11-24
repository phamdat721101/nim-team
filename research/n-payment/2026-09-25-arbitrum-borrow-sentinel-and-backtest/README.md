# Session — Real-Time Arbitrum Borrow Sentinel & Strategy Backtest

**Date:** 2026-09-25 (Friday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Live on-chain balance extraction across 100,000 blocks on Arbitrum One (`chain_id: 42161`, Pinned Block `508,780,467`), Foundry Anvil fork simulation, atomic Balancer V2 0-bps flash rollover execution, comparative stress testing against baseline Aave v3, and quantitative scorecard verification.

---

## Source

- **Target Borrower:** Address 2 ([`0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d`](https://arbiscan.io/address/0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d))
- **Baseline Protocol:** Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD` on Arbitrum One)
- **Target Restructuring Protocol:** Dolomite Margin (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`)
- **Collateral Asset:** Pendle Principal Token `PT-sUSDai-15OCT2026` (`0xcbf629c8d396b1261f81f55175afa010e94787d8`, Market `60`)
- **Flash Liquidity Provider:** Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`, 0 bps fee)
- **Execution Script:** [`/Users/phamdat/payment/payment-skill/scripts/run-backtest-address2.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtest-address2.ts)

To execute the live backtest:
```bash
cd /Users/phamdat/payment/payment-skill && npx tsx scripts/run-backtest-address2.ts
```

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive comparative scorecard, baseline vs. strategy performance, and acceptance table | 3 min |
| 1 | [`01-onchain-scan-and-liquidation-radar.md`](./01-onchain-scan-and-liquidation-radar.md) | Live scanning of 100k blocks, high-risk borrower directory, and mathematical derivation of the 5.22% liquidation trap | 4 min |
| 2 | [`02-balancer-flash-rollover-and-pendle-carry-architecture.md`](./02-balancer-flash-rollover-and-pendle-carry-architecture.md) | 12-step atomic rescue sequence: Balancer 0-bps flash loan, Aave debt payoff, Pendle PT swap, and Dolomite 85% LTV relock | 5 min |
| 3 | [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) | Comparative stress matrix (-5% to -25%), 30d pull-to-par simulation, equity preservation, and acceptance criteria pass | 4 min |
| 4 | [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md) | Latency profile (~250ms on-chain, ~510ms total), multi-horizon lifecycle, and dual profit models (owner + keeper bot) | 5 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-onchain-scan-and-liquidation-radar.md`](./01-onchain-scan-and-liquidation-radar.md) $\to$ [`02-balancer-flash-rollover-and-pendle-carry-architecture.md`](./02-balancer-flash-rollover-and-pendle-carry-architecture.md) $\to$ [`03-comparative-stress-test-and-quant-scorecard.md`](./03-comparative-stress-test-and-quant-scorecard.md) $\to$ [`04-execution-mechanics-latency-and-profit-model.md`](./04-execution-mechanics-latency-and-profit-model.md).

---

## Headline takeaways

1. **Critical Liquidation Vulnerability Identified:** Address 2 holds **$99,903.77 USD** in collateral against **$79,300.34 USD** in multi-token debt on Aave v3 Arbitrum ($HF = 1.0551$). A collateral price dip of just **5.22%** triggers liquidation, risking **$1,982.51 USD** in direct liquidation penalties and **$1,582.94 USD** in auction slippage.
2. **Zero-Capital Flash Rescue Proven:** An atomic Balancer V2 flash loan ($79,300.34 USDC at 0 bps fee) unwinds 100% of Aave v3 debt, extracts 35.55 WETH and 6,078.59 USDC collateral, and deploys it into discounted `PT-sUSDai-15OCT2026` on Dolomite Margin (Market 60).
3. **Health Factor Reset to 1.28:** Re-borrowing $66,342.35 USDC resets the Health Factor from **`1.0551` $\to$ `1.2800` ($+21.31\%$)**, widening the liquidation buffer from 5.22% to 21.88% (4.2x safer).
4. **Catastrophic Market Crash Immunity:** Under price shocks down to -25%, baseline Aave suffers immediate liquidation and deep insolvency (-$6,355.02 USD equity), while the rolled Pendle strategy suffers **zero liquidations** and retains **+$8,585.48 USD** in positive equity.
5. **Significant Economic Value Creation:** The strategy generates **+$3,965.02 USD in total economic alpha** ($1,982.51 penalty avoided + $1,582.94 auction slippage avoided + $399.57 net 30d carry yield at 0.237% drag), while keeper bots capture **+$395.55 net profit per 250ms transaction**.

---

## Locked sentence

The real-time Arbitrum borrow sentinel and backtest pipeline successfully detects Address 2 at a critical 1.0551 health factor on Aave v3, executing an atomic Balancer V2 0-bps flash rollover into Pendle PT on Dolomite Margin to reset the health factor to 1.28 in a single 250ms block, avoiding $3.56k in liquidation losses and generating a 15.53% annualized carry yield with 0.237% drag.
