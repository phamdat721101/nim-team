# Session — DeFi Saver Loan Shifter Competitive Teardown & Our Superior Roll-Over Engine

**Date:** 2026-09-25 (Friday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Forensic architectural teardown of DeFi Saver's Loan Shifter, root-cause failure analysis of its low market adoption, comparative financial modeling, and architectural specification of our autonomous, zero-fee, yield-bearing Roll-Over Engine.

---

## Source & References

- **DeFi Saver Documentation:** [`https://docs.defisaver.com/`](https://docs.defisaver.com/)
- **DeFi Saver Loan Shifter Smart Contracts:** `DSProxy` / `DefiSaverProxy` registry
- **Balancer V2 Vault:** `0xBA12222222228d8Ba5359577296A0DA445083540` (0 bps fee)
- **Dolomite Margin:** `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` (Market `60`, Pendle PT collateral)
- **Our Roll-Over PRD v0.32:** [`research/n-payment/2026-09-22-defi-lending-rollover-research-engine-prd/`](../2026-09-22-defi-lending-rollover-research-engine-prd/README.md)
- **Arbitrum Borrow Sentinel & Backtest Session:** [`research/n-payment/2026-09-25-arbitrum-borrow-sentinel-and-backtest/`](../2026-09-25-arbitrum-borrow-sentinel-and-backtest/README.md)

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary and comprehensive 6-point comparison matrix (DeFi Saver vs. Our Engine) | 3 min |
| 1 | [`01-defisaver-loan-shifter-post-mortem.md`](./01-defisaver-loan-shifter-post-mortem.md) | The 6 root causes of DeFi Saver's low adoption (Proxy jail, gas diseconomy, async crash paradox, zero carry yield, triple fees, zero AI) | 5 min |
| 2 | [`02-our-rollover-product-architecture.md`](./02-our-rollover-product-architecture.md) | The 6 pillars of our 10x superior architecture: Native EOA (EIP-7702), 24/7 Sentinel, Pendle PT carry yield, 0-bps Balancer flash loans, retail batching, and agent-native APIs | 5 min |
| 3 | [`03-economic-and-revenue-model.md`](./03-economic-and-revenue-model.md) | Unit economics ($100k loan teardown), tripartite revenue model (Borrower + Keeper RaaS + Protocol), and go-to-market moats | 4 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-defisaver-loan-shifter-post-mortem.md`](./01-defisaver-loan-shifter-post-mortem.md) $\to$ [`02-our-rollover-product-architecture.md`](./02-our-rollover-product-architecture.md) $\to$ [`03-economic-and-revenue-model.md`](./03-economic-and-revenue-model.md).

---

## Headline takeaways

1. **The "Proxy Jail" Killed DeFi Saver:** Requiring users to import borrow positions into a proprietary `DSProxy` creates an 85%+ onboarding drop-off and introduces smart contract counterparty risk that institutional capital rejects.
2. **Mainnet Gas Makes Shifting Economically Irrational:** Spending $150–$305 in L1 gas and platform fees to capture a 0.50% borrow rate difference on a $50k loan requires over 10 months just to break even, while interest rates fluctuate weekly.
3. **The Manual Asynchronous Crash Flaw:** DeFi Saver built a manual web interface for an emergency liquidation event that requires sub-second execution. By the time a user opens the UI, MEV liquidators have already harvested the position.
4. **Our Zero-Proxy & Sub-Second Moat:** Our engine requires **zero proxy migration** (operating natively via permissionless debt repayment and EIP-7702 ephemeral authorizations) and runs autonomously via an off-chain **Sentinel Daemon in ~510 ms on Arbitrum Nitro**.
5. **From Cost Center to Profit Center:** While DeFi Saver only moves debt, our engine **restructures collateral into discounted Pendle PT bonds on Dolomite Margin (Market 60)**, locking in a +15.53% annualized carry yield (+$399.57 net monthly profit on $100k) with zero flash loan fees via Balancer V2.
6. **Retail & Agentic Inclusivity:** Our architecture supports **Multi-Account Batching** (cutting gas to $0.08–$0.12/user for loans down to $10) and is exposed headlessly via `n-payment SDK` and WebMCP for autonomous AI agent treasuries.

---

## Locked sentence

DeFi Saver’s Loan Shifter failed to gain mass adoption because it locked users in an expensive, manual L1 proxy jail with zero yield upside; our roll-over engine wins by eliminating proxies, executing autonomous sub-second rescues via 0-bps Balancer flash loans on Arbitrum L2, and transforming dormant collateral into a +15.5% Pendle PT carry engine accessible to both retail agents and institutional treasuries.
