# Session — Flashloan system to agent-skill PRD (plan)

**Date:** 2026-10-04 (Sunday)
**Topic:** [Cross-product](../README.md)
**Owner:** PhamDat
**Methodology:** Live codebase and working-log research, then Gstack-gated PRD planning (plan only; no implementation)

## Source

Read-only research of the flashloan working system:

- **Working log:** [`.nim/agent-support-log.md`](../../../.nim/agent-support-log.md)
- **Code:** [`scripts/execute-arbitrum-dex-arbitrage.ts`](../../../scripts/execute-arbitrum-dex-arbitrage.ts), [`scripts/lib/live-config.ts`](../../../scripts/lib/live-config.ts)
- **Contract:** [`contracts/src/ArbitrumFlashLoanExecutor.sol`](../../../contracts/src/ArbitrumFlashLoanExecutor.sol)

No `_ingest/` material was used.

## Files in this session

| # | File | What it covers | Status |
|---|------|---------|--------|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-page summary | Written |
| 1 | [`01-as-built-findings.md`](./01-as-built-findings.md) | Chain connection, signals, verification formulas, executor contract, defects | Written |
| 2 | [`02-execution-plan.md`](./02-execution-plan.md) | Decisions, phases 0-5, planned file layout, verification plan | Written |
| 3 | [`03-signal-and-verification-formulas.md`](./03-signal-and-verification-formulas.md) | Aave HF, Morpho LLTV/oracle, Balancer/Uni v4 liquidity, Quoter slippage & depth math | Written |
| 4 | [`04-executor-engine-architecture-and-missing-pieces.md`](./04-executor-engine-architecture-and-missing-pieces.md) | Engine architecture, risk evaluation gate, and the 5 missing pieces to hit live trades | Written |
| 5-9 | `05-...` to `09-...` | Gstack review, PRD, I/O and schema, implementation spec, e2e plan | Planned, not yet written (listed in `02`) |
| 10 | [`10-script-migration-spec.md`](./10-script-migration-spec.md) | How the skill migrates the existing scripts: env config, script code setup, working log | Written |
| - | `schemas/*.schema.json` | `Opportunity`, `Decision`, `ExecutionReceipt`, `SkillConfig` | Planned |

**Recommended reading order:** `00`, then `01`, then `02`.

## Headline takeaways

1. The system connects to Arbitrum through a single polled HTTP RPC. It has no WebSocket, sequencer feed or failover.
2. Safety comes from the contract: every strategy flash-borrows from Morpho Blue at 0 bps and reverts if it misses `minProfit`.
3. Realized results are about 24 executions and about $0.017 total profit, with no reverts and no principal loss.
4. Seven defects block a "standardized skill" claim: hardcoded ETH price and watchlists, silent `catch { continue }`, `tsc` not covering the main script, an unreconciled $100 vs $10 floor, an unverified split selector on the new executor, and a heuristic Aave profit estimate.
5. Scope is Option A (PRD, spec and a dry-run skill). Skill code is deferred to a separate approval, and no phase broadcasts a transaction.

## Open follow-ups

- Verify the split-liquidation selector on the new executor `0x093e98a6...ad192`.
- Decide which profit floor is authoritative: `MIN_EXECUTION_PROFIT_USD = 100` or the $10 runtime value.
- Approve the plan so Phases 0-4 can start.

## Cross-references

- **Flashloan execution and route allocation** — earlier session on post-borrow lifecycle and architecture. See [`2026-09-30-flashloan-execution-and-route-allocation`](../2026-09-30-flashloan-execution-and-route-allocation/README.md).
- **On-chain signal detection and feed upgrades** — earlier session on signal channels and the missing pieces. See [`2026-10-01-onchain-signal-detection-and-feed-upgrades`](../2026-10-01-onchain-signal-detection-and-feed-upgrades/README.md).
- **Gstack review skill** — scoring rules used in Phase 2. See [`.agents/skills/gstack-review/SKILL.md`](../../../.agents/skills/gstack-review/SKILL.md).

## How this session was produced

```
working log + source + contract  ->  findings (01)  ->  plan (02)  ->  this README
```

## Locked sentence

The flashloan scanner is safe by construction but not yet a skill; this session fixes the plan to define one, and no money moves until a separate approval.
