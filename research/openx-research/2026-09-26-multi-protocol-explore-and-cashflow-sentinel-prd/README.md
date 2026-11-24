# Session — Multi-Protocol Explore Matrix & Cash-Flow Sentinel PRD

**Date:** 2026-09-26 (Saturday)  
**Topic:** [`openx-research`](../README.md)  
**Owner:** PhamDat (@nxNim9)  
**Methodology:** AS-SCP Semantic Code Investigation + Gstack 15-Frame Review + nim-deliver E2E Specification  

---

## Source

- **Target Codebase:** [`openx-rollover`](../../../../openx/openx-rollover) (`roll-over-sentinel@0.1.0`)
- **Foundational Research:**
  - [`research/n-payment/2026-09-25-arbitrum-borrow-sentinel-and-backtest/`](../../n-payment/2026-09-25-arbitrum-borrow-sentinel-and-backtest/)
  - [`research/n-payment/2026-09-25-defisaver-loan-shifter-competitive-teardown/`](../../n-payment/2026-09-25-defisaver-loan-shifter-competitive-teardown/)
- **Target Protocols:** Dolomite Margin, Morpho Blue, Aave v3, Silo v2 on Arbitrum One (Chain ID `42161`).

---

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|:---:|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary, key metric deltas vs DeFi Saver, Gstack score, and roadmap. | 3 min |
| 1 | [`01-multi-protocol-ingestion-and-normalization.md`](./01-multi-protocol-ingestion-and-normalization.md) | Multicall3 lenses, accounting models, and fail-closed oracle normalization engine. | 5 min |
| 2 | [`02-explore-matrix-dashboard-and-card-design.md`](./02-explore-matrix-dashboard-and-card-design.md) | Explore dashboard architecture, protocol filter pills, risk tiers, and multi-matrix card anatomy. | 4 min |
| 3 | [`03-position-cashflow-dossier-and-backtest-wedge.md`](./03-position-cashflow-dossier-and-backtest-wedge.md) | `/positions/[id]` Dossier: Net carry cash-flow formulas, liquidation radar, and 12-step atomic rollover backtest. | 6 min |
| 4 | [`04-gstack-15-frame-and-pre-mortem-review.md`](./04-gstack-15-frame-and-pre-mortem-review.md) | Garry Tan 15-frame scoring (43/45 Grade A) + Pre-mortem 5 Tigers (2.40/15), 5 Paper Tigers, 5 Elephants. | 5 min |
| 5 | [`05-nim-deliver-e2e-specification.md`](./05-nim-deliver-e2e-specification.md) | System map, 5 seam chaos threats, 5 local edge proofs (EDGE-01 to EDGE-05), and verification commands. | 4 min |

**Recommended reading order:** `00-tldr.md` → `02-explore-matrix-dashboard-and-card-design.md` → `03-position-cashflow-dossier-and-backtest-wedge.md` → `04-gstack-15-frame-and-pre-mortem-review.md`.

---

## Headline takeaways

1. **Multi-Protocol Discovery Matrix**: Solves the fragmented lending view by aggregating borrow positions across Dolomite Margin, Morpho Blue, Aave v3, and Silo v2 on Arbitrum One into an interactive matrix card grid with protocol filtering and risk sorting.
2. **Dedicated Position Dossier (`/positions/[id]`)**: Replaces the abrupt jump to simulation with an institutional cash-flow intelligence center that decomposes gross yield, borrow liabilities, net carry APY, daily/monthly cash-flow USD run-rate, and market drop liquidation distance.
3. **The Roll-Over Action Wedge**: Mathematically demonstrates how atomic Balancer V2 0-bps flash loans rescue distressed debt ($HF = 1.0551$) and restructure it into discounted Pendle PT bonds on Dolomite Margin (resetting $HF \ge 1.28$ and producing +$399.57/mo net profit with $0 upfront borrower capital).
4. **Institutional Gstack Validation**: Graded **43/45 (Grade A)** across the 15-frame rubric with a weighted Pre-Mortem risk of only **2.40/15**, validating immediate implementation.
5. **Zero Custody / Zero Proxy Jail**: Unlike DeFi Saver, retains 100% native EOA/Safe custody with zero token allowances or proxy migrations required.

---

## Open follow-ups

- Expand protocol adapter fixtures to Silo v2 and Fluid on Arbitrum once mainnet deployment addresses lock.
- Evaluate EIP-7702 multicall execution relayer for one-click signing once the user approves the simulation receipt.

---

## Cross-references

- **Upgraded Sibling Monorepo:** [`openx-rollover`](../../../../openx/openx-rollover)
- **Competitive Teardown:** [`research/n-payment/2026-09-25-defisaver-loan-shifter-competitive-teardown/`](../../n-payment/2026-09-25-defisaver-loan-shifter-competitive-teardown/)
- **Arbitrum Borrow Backtest:** [`research/n-payment/2026-09-25-arbitrum-borrow-sentinel-and-backtest/`](../../n-payment/2026-09-25-arbitrum-borrow-sentinel-and-backtest/)
- **Gstack Rubric Standard:** [`.claude/skills/gstack-review/SKILL.md`](../../../.claude/skills/gstack-review/SKILL.md)

---

## Locked Sentence

> *"Roll-Over Sentinel (`openx-rollover`) resolves DeFi's debt-lock crisis by transforming isolated borrow liabilities into verifiable profit centers: an open Multi-Protocol Explore Matrix identifies public Arbitrum risk, a deep Position Cash-Flow Dossier exposes exact daily bleed and liquidation distance, and an atomic Balancer V2 flash rollover backtest mathematically proves how restructuring collateral into discounted Pendle PT bonds on Dolomite Margin resets Health Factor above 1.28 while delivering +$399.57 monthly net profit with zero proxy lock-in and zero upfront capital."*
