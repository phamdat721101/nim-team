# 00 — TL;DR

**What this is:** the plan to turn the Arbitrum flashloan system in `scripts/` into a standardized agent skill (PRD, spec, e2e verification plan). Status: plan only.

**System as built (2026-10-04):**
- Reads Arbitrum through one HTTP viem client with polling (no WebSocket, no failover).
- Detects signals from Aave and Morpho health factors on hardcoded watchlists, DEX tick spreads, real quoter multi-hop routes, and Uniswap v4.
- Verifies each candidate with a depth gate, a sizing ladder, and `simulateContract` against a contract-enforced profit floor.
- Executes through one owner-only contract that flash-borrows from Morpho Blue at 0 bps and reverts with `InsufficientProfit` below the floor.
- Results so far: about 24 executions, about $0.017 profit, 0 reverts.

**Biggest gaps:** hardcoded ETH price ($2,720), hardcoded watchlists, silent `catch { continue }`, `tsc` not covering the main script, unreconciled $100 vs $10 profit floor.

**Decisions:** Option A scope (PRD + spec + a dry-run skill), plan first, nim-skill sets up the harness workspace. Skill code is deferred to a separate approval.

**Next:** approve the plan, then Phases 0-4 produce the Gstack review, PRDs, schemas and implementation spec. See [`02-execution-plan.md`](./02-execution-plan.md).

## Locked sentence

A safe scanner exists; the skill is not defined until its inputs, outputs and schemas are.
