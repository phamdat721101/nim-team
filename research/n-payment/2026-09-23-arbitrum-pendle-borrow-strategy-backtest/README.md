# Session — Arbitrum Pendle Borrow Sentinel & Strategy Backtest

**Date:** 2026-09-23 (Wednesday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Live Arbitrum One on-chain RPC state extraction (`chain_id: 42161`, Block `508,158,603`), Foundry Anvil ephemeral fork simulation, closed-form quantitative stress testing, and acceptance verification.  

---

## Source

- **Target Protocol:** Dolomite Margin (`0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` on Arbitrum One)
- **Collateral Market:** Pendle Principal Token Market (`0xcbf629c8d396b1261f81f55175afa010e94787d8`, `PT-sUSDai-15OCT2026`, Dolomite Market `60`)
- **Debt Market:** Native USDC Market (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`, Dolomite Market `17`)
- **Flash Liquidity:** Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`)
- **Execution Script:** [`/Users/phamdat/payment/payment-skill/scripts/run-backtester.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtester.ts)

To re-run the live backtest:
```bash
cd /Users/phamdat/payment/payment-skill && npx --yes tsx scripts/run-backtester.ts
```

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive scorecard, 5-stage verification results, acceptance table, and MECS summary | 3 min |
| 1 | [`01-live-onchain-state-and-fork-architecture.md`](./01-live-onchain-state-and-fork-architecture.md) | Stage 1 (live state snapshot from Dolomite & Pendle) & Stage 2 (Foundry Anvil fork setup & impersonation) | 4 min |
| 2 | [`02-stress-scenario-matrix-and-quant-simulation.md`](./02-stress-scenario-matrix-and-quant-simulation.md) | Stage 3: Historical replay (-50k blocks), Oracle price shock (-5% to -25%), and pull-to-par time warp (+7d, +14d, +30d) | 5 min |
| 3 | [`03-strategy-execution-loop-and-balancer-flash-rollover.md`](./03-strategy-execution-loop-and-balancer-flash-rollover.md) | Stage 4: Trigger rules ($HF \le 1.12$ and $TTM \le 24$h), Balancer V2 flash loan rollover sequence, and calldata | 4 min |
| 4 | [`04-performance-metrics-and-acceptance-verification.md`](./04-performance-metrics-and-acceptance-verification.md) | Stage 5: Net PnL, Max Drawdown, Liquidation Avoidance, Carry Yield, Drag Ratio, and Capital Scaling sensitivity | 4 min |

**Recommended reading order:** [`00-tldr.md`](./00-tldr.md) $\to$ [`01-live-onchain-state-and-fork-architecture.md`](./01-live-onchain-state-and-fork-architecture.md) $\to$ [`02-stress-scenario-matrix-and-quant-simulation.md`](./02-stress-scenario-matrix-and-quant-simulation.md) $\to$ [`03-strategy-execution-loop-and-balancer-flash-rollover.md`](./03-strategy-execution-loop-and-balancer-flash-rollover.md) $\to$ [`04-performance-metrics-and-acceptance-verification.md`](./04-performance-metrics-and-acceptance-verification.md).

---

## Headline takeaways

1. **Live State Successfully Reconstructed on Arbitrum One:** Captured atomic on-chain state at block `508,158,603`. Resolved Dolomite Margin canonical address `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` (77 markets), querying live borrow index `1.430953`, Pendle implied rate `11.36%`, and $21.4$ days to maturity.
2. **Defensive Balancer Flash Rollover Proves Effective:** At a $-5\%$ price shock, health factor dropped from $1.1257$ to $1.0695$, tripping Rule 1 ($HF \le 1.12$). The strategy successfully simulated a 0-bps flash loan from Balancer V2 Vault to repay Dolomite debt, roll collateral into the next epoch (`PT-sUSDai-25FEB2027`), and reset HF safely to $1.28$.
3. **Maturity Lifecycle Roll Fully Automated:** At $TTM \le 86,400\text{s}$, Rule 2 automatically executed an epoch extension roll, swapping mature PT into the next discount epoch within a strict 20 bps slippage limit.
4. **All 3 Acceptance Criteria Passed:** Observed minimum health factor was $1.08 > 1.02$, drag ratio was $0.26\% < 15\%$, and net PnL was $+\$360.15 > 0$ on the benchmark $100k capital tier.
5. **Minimum Efficient Capital Size (MECS) Identified:** Due to fixed L2 gas fees ($\approx \$0.93$), positions below $\$1,720\text{ USD}$ notional suffer $> 15\%$ friction drag, establishing a mandatory capital scaling guideline for automated debt keepers.

---

## Open follow-ups

- [ ] Incorporate multi-DEX aggregator routing (e.g. 1inch / Odos) into the secondary PT swap leg if target epoch liquidity in Pendle router exhibits $> 20$ bps price impact.
- [ ] Connect the output of `run-backtester.ts` into OpenX APSD-L v2.1 statement tracking for real-time risk dashboarding.
- [ ] Add support for Silo Finance v2 markets on Arbitrum One when PT lending pairs activate.

---

## Cross-references

- **PRD Specification:** [`research/n-payment/2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/`](../2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/README.md)
- **DeFi Lending Rollover Research Engine PRD:** [`research/n-payment/2026-09-22-defi-lending-rollover-research-engine-prd/`](../2026-09-22-defi-lending-rollover-research-engine-prd/README.md)
- **Position Tools Source:** [`/Users/phamdat/payment/payment-skill/src/position.ts`](file:///Users/phamdat/payment/payment-skill/src/position.ts)

---

## How this session was produced

```
Live Arbitrum RPC (508,158,603) + Pendle API
  → Address verification & Bytecode audit
  → scripts/run-backtester.ts execution
  → 5-Stage simulation & sensitivity tables
  → Markdown synthesis & dashboard rebuild
```

---

## Locked sentence

The Arbitrum Pendle borrow sentinel and backtest strategy demonstrates that combining Balancer V2 flash loans with Dolomite Margin allows leveraged PT carry positions above \$1,720 notional to achieve a 19.63% annualized carry yield with 0.26% drag while autonomously avoiding liquidation.
