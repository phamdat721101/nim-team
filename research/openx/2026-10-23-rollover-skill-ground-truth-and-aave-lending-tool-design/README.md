# Session — rollover-skill Ground Truth + Aave Lending-Tool Design

**Date:** 2026-10-23 (Friday)
**Topic:** [OpenX](../README.md)
**Owner:** Kiro (agent-run research session)
**Methodology:** nim-skill-disciplined read-only audit — a context-gatherer sub-agent crawled `.nim/`, `.nim-memory/`, and real source (`contracts/`, `src/`, `src/evm/`) at the external sibling repo `/Users/phamdat/openx/rollover-skill`; the orchestrator additionally read `.nim/agent-support-log.md` in full directly, cross-checked findings against this workspace's own prior PRD sessions, and synthesized a design proposal against last session's live Aave MCP audit.

## Source

- **Target repo:** `/Users/phamdat/openx/rollover-skill` (read-only this session — nothing in that repo was created, edited, or deleted).
- Key files read in full: `.nim/agent-support-log.md`, `.nim-memory/memory.md`, `.nim/specs/SPEC-2026-1004.{md,json}`, `.nim/deploy/liquidity-upgrade{.mjs,-plan.json}`, `.nim/deployments/base.json`, `.nim/deployment-ledger/8453-...json`, `.nim/e2e/liquid-pattern-real-lenders.json`, `.nim/evm-{learning-proposal,memory-proposal,handoff,episode}.*`, `.nim-memory/transactions/*/records.json` + ingested sources, `.nim-memory/proposals/*.json`, plus `contracts/ImmutableArbitrageExecutor.sol`, `contracts/MultiVenueArbitrageExecutor.sol`, `src/scan/scanner.ts`, `src/dynamic.ts`, `src/contracts/flash-executor.ts`, `src/evm/{deployment,budget,discovery,acceptance}.ts`, `src/{loss-ledger,execution-lock,nim-memory}.ts`, `README.md`, `AGENTS.md`, `CONSTITUTION.md`.
- Cross-referenced against this workspace's own prior PRD work: [`2026-09-26-openx-cash-zero-capital-flash-loan-prd/`](../2026-09-26-openx-cash-zero-capital-flash-loan-prd/) and [`2026-09-30-openx-rollover-profitable-flashloan-system/`](../2026-09-30-openx-rollover-profitable-flashloan-system/), and against the live Aave MCP audit from the same day: [`research/aave/2026-10-23-agent-mcp-and-frontend-tx-flow/`](../../aave/2026-10-23-agent-mcp-and-frontend-tx-flow/README.md).

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 1 | [`01-ground-truth-aave-integration-audit.md`](./01-ground-truth-aave-integration-audit.md) | File-by-file, citation-grounded audit of every real Aave touchpoint in code and working memory; confirms what's real vs. docs-only vs. absent; flags a PRD-vs-ground-truth gap | 9 min |
| 2 | [`02-aave-lending-tool-design-proposal.md`](./02-aave-lending-tool-design-proposal.md) | Design proposal: how to extend rollover-skill's existing safety machinery into an agent-facing Aave lending tool, positioned against Aave's own public MCP | 8 min |

**Recommended reading order:** `00-tldr.md` → `01-ground-truth-aave-integration-audit.md` → `02-aave-lending-tool-design-proposal.md`.

## Headline takeaways

1. rollover-skill's real Aave integration is flashloan-liquidity-source + liquidation-candidate-scanner only — confirmed by direct code read, nothing more.
2. The permissionless-repay "rollover" feature described in this workspace's own earlier PRDs does not exist in the real codebase (zero matches for `rollover|rateMode|onBehalfOf|function repay`) — a PRD-vs-ground-truth gap worth flagging before anyone cites those PRDs as current status.
3. `.nim/agent-support-log.md`'s 90+ entries never mention Aave by name — the logged nim-skill interventions are general-purpose (V4 decoding bugs, deployment readback checks, ABI parity) and only indirectly protect the Aave integration.
4. The project's single best asset for a future lending tool is its already-fork-tested, protocol-agnostic safety machinery (`EvmBudget`, `DailyLossLedger`, `ExecutionLock`, `NimRuntimeMemory`, the code-hash-pinning + on-chain-readback trust pattern, and the exact-head-simulate → sign → submit → reconcile acceptance pipeline) — none of it Aave-specific today, all of it reusable.
5. The strongest positioning is not "build a bigger Aave MCP" but "be the safety-grade execution backend an agent routes an Aave MCP plan through before signing" — Aave MCP's own documented safety model is "a human reviews the wallet prompt," which doesn't fit unattended agent use; this project's budget/circuit-breaker/pinning/reconciliation machinery is exactly what's missing for that.

## Open follow-ups

- If this direction is pursued, the first concrete artifact should be a small spike: call `mcp.aave.com`'s `get_markets`/`preview_action` for one testnet reserve, and run the returned `prepare_action` payload through `src/evm/acceptance.ts`'s existing `runAcceptance()` on a local fork, to prove the "MCP plan → local safety gate → sign" adapter pattern end-to-end before any new Solidity is written.
- Independently re-verify any health-factor or interest-rate math pulled from Aave MCP against `get_reserve_details`/`getUserAccountData`-equivalent raw data, following the same discipline that caught math-constant bugs elsewhere in this project's history (`agent-support-log.md`, 2026-10-13 / 2026-10-22 entries).
- Decide, with the project owner, whether the on-behalf-of `repay()` Solidity addition (§2.1/§2.5 of file 02) is in scope at all, or whether the lending tool should stay strictly "act on your own position" for v1.

## Cross-references

- **Aave agent/MCP research** — [`research/aave/2026-10-23-agent-mcp-and-frontend-tx-flow/`](../../aave/2026-10-23-agent-mcp-and-frontend-tx-flow/README.md), the same-day live audit this session's design proposal is positioned against.
- **Prior OpenX Rollover / OpenX Cash PRDs** — [`2026-09-30-openx-rollover-profitable-flashloan-system/`](../2026-09-30-openx-rollover-profitable-flashloan-system/README.md), [`2026-09-26-openx-cash-zero-capital-flash-loan-prd/`](../2026-09-26-openx-cash-zero-capital-flash-loan-prd/README.md) — treat as aspirational product scope, not verified current status, per this session's finding.
- **Prior doc-drift pattern** — [`2026-08-22-openx-deep-research-analyst-tracking/`](../2026-08-22-openx-deep-research-analyst-tracking/README.md), the earlier session that found the same shape of gap (README/PRD claims vs. actual shipped code) in a sibling OpenX repo.

## How this session was produced

```
context-gatherer sub-agent crawl of rollover-skill's .nim/ + .nim-memory/ + real source (read-only)
  → orchestrator direct read of .nim/agent-support-log.md in full
  → cross-check against this workspace's prior OpenX Rollover/Cash PRD sessions
  → synthesis against the same-day live Aave MCP audit
  → 00-tldr.md + 01-*.md + 02-*.md (this session)
```
