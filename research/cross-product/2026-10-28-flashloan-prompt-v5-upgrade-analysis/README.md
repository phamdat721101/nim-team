# Flashloan Prompt v5 Upgrade Analysis & Architecture — 2026-10-28

**Headline:** Comprehensive root-cause teardown of `/prompt/flashloan-prompt.md` v4, resolving all 5 systemic blockers that cause `INPUT_BLOCKED` and `NO_TRADE`. Introduces Prompt Version 5 architecture featuring: (1) Verified Environment Defaults; (2) Trigger-Watcher Execution Mode ($S_{\min} \ge \$50\text{k}$); (3) Closed-Form Analytical Sizing $S^*(T)$; (4) Leg-Specific Hop Gates; and (5) Force-Trade Solvency Hurdle Minimization.

## Files

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | Executive summary and upgrade scorecard |
| [01-gap-and-root-cause-analysis-prompt-v4.md](./01-gap-and-root-cause-analysis-prompt-v4.md) | Detailed forensic teardown of the 5 blockers in prompt v4 |
| [02-architecture-and-mechanics-prompt-v5.md](./02-architecture-and-mechanics-prompt-v5.md) | System architecture, data contracts, and mathematical mechanics of prompt v5 |
| [03-upgraded-prompt-v5-draft.md](./03-upgraded-prompt-v5-draft.md) | Complete, ready-to-deploy text of Flashloan Agent Prompt Version 5 |
| [04-lessons-and-memory.md](./04-lessons-and-memory.md) | Institutional lessons, memory proposals, and graph links |
| [evidence/](./evidence/) | Spec compilation, verification checks, and memory receipts |

## Locked Sentence

*"Prompt v5 eliminates input blocks through verified environment defaults and solves the resting AMM deficit by transforming the agent into a continuous trigger-watcher with closed-form back-run sizing."*
