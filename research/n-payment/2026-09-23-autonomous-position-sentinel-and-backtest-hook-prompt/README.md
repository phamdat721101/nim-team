# Session — Autonomous On-Chain Borrow Position Sentinel & Backtest Hook Prompt

**Date:** 2026-09-23 (Wednesday)  
**Topic:** [`n-payment`](../README.md)  
**Owner:** phamdat  
**Methodology:** Codification of real-time on-chain position scanning, Anvil fork backtesting, Balancer V2 flash rollover modeling, and quant scorecard generation into a single canonical, copy-pasteable autonomous agent Hook Prompt.  

---

## Source

- **Target Tools:** `payment-skill` (`analyze_borrow_position`, `backtest_rollover_strategy`)
- **Reliability Harness:** `nim-skill` (`errorHandler`, `enforce`, `workrule`, `workspace`, `lessons`)
- **Execution Scripts:** 
  - [`/Users/phamdat/payment/payment-skill/scripts/run-backtester.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtester.ts)
  - [`/Users/phamdat/payment/payment-skill/scripts/run-backtest-address1.ts`](file:///Users/phamdat/payment/payment-skill/scripts/run-backtest-address1.ts)
- **Reference Sessions:**
  - On-Chain Liquidation Risk Radar: [`research/n-payment/2026-09-23-onchain-liquidation-risk-radar/`](../2026-09-23-onchain-liquidation-risk-radar/README.md)
  - Arbitrum Pendle Borrow Strategy Backtest: [`research/n-payment/2026-09-23-arbitrum-pendle-borrow-strategy-backtest/`](../2026-09-23-arbitrum-pendle-borrow-strategy-backtest/README.md)
  - Address 1 Pendle Rollover Backtest: [`research/n-payment/2026-09-23-address1-pendle-rollover-backtest/`](../2026-09-23-address1-pendle-rollover-backtest/README.md)

---

## Files in this session

| # | File | What it covers | Read time |
|---|------|----------------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | Executive summary and core architecture of the hook prompt contract | 3 min |
| 1 | [`01-autonomous-hook-prompt-template.md`](./01-autonomous-hook-prompt-template.md) | The production-ready, copy-pasteable hook prompt for autonomous AI agents | 6 min |
| 2 | [`02-agent-runtime-and-tool-execution-guide.md`](./02-agent-runtime-and-tool-execution-guide.md) | Runtime environment setup, tool mappings, CLI invocations, and troubleshooting | 4 min |
| 3 | [`03-short-trigger-hook-prompt.md`](./03-short-trigger-hook-prompt.md) | Minimalist high-density short hook prompt to trigger the entire pipeline | 2 min |

**Recommended reading order:** [`03-short-trigger-hook-prompt.md`](./03-short-trigger-hook-prompt.md) (quick start) $\to$ [`00-tldr.md`](./00-tldr.md) $\to$ [`01-autonomous-hook-prompt-template.md`](./01-autonomous-hook-prompt-template.md) $\to$ [`02-agent-runtime-and-tool-execution-guide.md`](./02-agent-runtime-and-tool-execution-guide.md).

---

## Headline takeaways

1. **One-Shot Autonomous Operation:** Codifies the entire on-chain investigation and backtesting workflow into a single self-contained hook prompt that any AI agent can execute without human hand-holding.
2. **Deterministic 5-Stage Pipeline:** Guides the agent through live scanning ($HF \le 1.15$), ephemeral Anvil fork setup, Balancer V2 flash loan rescue modeling, -5% to -25% stress shocks, and pull-to-par carry analysis.
3. **Rigorous Verification Gates:** Enforces mathematical pass/fail gates ($\min(HF) > 1.02$, $\text{Drag Ratio} < 15\%$, $\text{Net PnL} > 0$) to guarantee zero hallucinations and reliable quantitative analysis.
4. **Standardized Deliverable Output:** Demands a structured 5-section report detailing executive scorecards, 12-step atomic execution sequences, latency profiles (~250ms on-chain, <1s E2E), and dual profit models (owner capital preservation + keeper RaaS fees).
5. **Full Harness Discipline:** Integrates `nim-skill` workrule checks, primitive tracking, reusable lesson captures, and immutable workspace state handoffs.

---

## Open follow-ups

- [ ] Wrap the hook prompt into an automated cron job or Telegram webhook to run every 1,000 blocks on Arbitrum One.
- [ ] Connect the generated backtest report schema to the local OpenX Portal for live dashboard streaming.

---

## Cross-references

- **n-payment Topic Overview:** [`research/n-payment/README.md`](../README.md)
- **v0.33 PRD Package:** [`research/n-payment/2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/`](../2026-09-23-onchain-position-analysis-and-strategy-backtester-prd/README.md)
- **Arbitrum One Explorer:** [Arbiscan](https://arbiscan.io)

---

## How this session was produced

```
Prior research & backtest validation (Address 1, Risk Radar, Sentinel PRD)
  → Distillation of prompt requirements & pipeline stages
  → Construction of copy-pasteable hook prompt (01-autonomous-hook-prompt-template.md)
  → Specification of runtime guide (02-agent-runtime-and-tool-execution-guide.md)
  → Rebuild research bundle (python3 tools/build-research-data.py)
```

---

## Locked sentence

The canonical hook prompt synthesizes the end-to-end on-chain credit scanning, ephemeral Anvil fork backtesting, and Balancer V2 flash rollover modeling into an autonomous, copy-pasteable directive that empowers any AI agent to detect impending liquidations, prove zero-capital rescue strategies, and deliver verified quantitative research reports.
