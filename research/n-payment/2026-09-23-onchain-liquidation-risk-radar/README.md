# Session — Real-Time On-Chain Liquidation Risk Radar

**Date:** 2026-09-23 (Wednesday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Multicall event extraction across 100,000 blocks on Arbitrum One (`chain_id: 42161`, Block `508,163,016`), Aave v3 Protocol Data Provider reserve inspection, mathematical liquidation time modeling, and keeper mitigation playbook.  

---

## Source

- **Target Network:** Arbitrum One (Chain ID `42161`, Pinned Block `508,163,016`)
- **Aave v3 Pool Contract:** `0x794a61358D6845594F94dc1DB02A252b5b4814aD`
- **Aave Protocol Data Provider:** `0x69FA688f1Dc47d4B5d8029D5a35FB7a548310654`
- **Dolomite Margin:** `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072`

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive ranking of top 15 high-risk borrow positions, health factors, buffers, and liquidation risk tiers | 3 min |
| 1 | [`01-onchain-liquidation-radar-methodology-and-findings.md`](./01-onchain-liquidation-radar-methodology-and-findings.md) | Scanning pipeline, mathematical derivations for $TTL_{\text{drift}}$, $\Delta P_{\text{liq}}$, and portfolio asset teardowns | 5 min |
| 2 | [`02-high-risk-borrow-positions-directory.md`](./02-high-risk-borrow-positions-directory.md) | Verified on-chain directory with clickable Arbiscan links, critical liquidation prices, and bot mitigation playbook | 4 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-onchain-liquidation-radar-methodology-and-findings.md`](./01-onchain-liquidation-radar-methodology-and-findings.md) $\to$ [`02-high-risk-borrow-positions-directory.md`](./02-high-risk-borrow-positions-directory.md).

---

## Headline takeaways

1. **15 Positions Identified in High/Critical Liquidation Proximity:** Out of 168 active borrowers scanned over 100,000 blocks, 15 positions have $HF \le 1.15$, with the top 4 positions sitting under a 6% buffer ($HF \le 1.06$).
2. **Most Critical Position (`0x9f25248e...`):** Holds $47,271.09 USD in collateral against $36,912.76 USD in debt with a Health Factor of **`1.0337`**. A drop of only **3.26%** in ETH price triggers liquidation.
3. **Whale Account Exposure (`0x2E463430...`):** Holds $810,083.76 USD in collateral against **$589,485.85 USD** in debt at $HF = 1.1335$. An 11.78% market dip triggers over $500k in liquidation auctions.
4. **Maturity Liquidation Driver (`0x76E4772D...`):** Leveraged Pendle PT borrow position with $75,000 USD debt has an upcoming expiration deadline on **October 15, 2026 (21.4 days)** requiring automated flash rollover.
5. **Mitigation Playbook Available:** Keeper bots and borrowers can utilize 0-bps flash loans via Balancer V2 Vault to execute zero-capital deleveraging, avoiding the 5% liquidation penalty.

---

## Open follow-ups

- [ ] Deploy an automated event listener hook into `payment-skill` that emits an alert when any monitored address drops below $HF = 1.10$.
- [ ] Connect the high-risk directory into the OpenX APSD-L v2.1 monitoring gateway for automated keeper execution.

---

## Cross-references

- **Arbitrum Pendle Borrow Sentinel & Strategy Backtest:** [`research/n-payment/2026-09-23-arbitrum-pendle-borrow-strategy-backtest/`](../2026-09-23-arbitrum-pendle-borrow-strategy-backtest/README.md)
- **On-Chain Position Analysis PRD:** [`research/n-payment/2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/`](../2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/README.md)

---

## Locked sentence

The real-time on-chain liquidation radar on Arbitrum One identified 15 high-risk borrow positions led by account 0x9f25248e at a critical 1.0337 health factor with only a 3.26% liquidation buffer, alongside a whale position of $589k debt at an 11.78% buffer and a $75k Pendle PT position facing an upcoming October 15 maturity deadline.
