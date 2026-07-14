# 01 — Source-code state (all product monorepos, verified Jul 9 23:58 local)

Direct `git log` / `ls` / `cat` checks against 4 monorepos. No claims here are from memory or prior session summaries — every line below was re-verified this session.

## n-payment (`/Users/phamdat/payment/n-payment`)

- **package.json version**: `0.30.0`
- **Last commit**: `5817f85` Jul 6 03:56 — "v0.30.0 — MoneyGram-on-Stellar payment rail agent-kit (SEP-31 + SEP-38 + stellarAgentKit facade)"
- **Git status**: clean, no uncommitted work
- **`src/agent/` production primitives confirmed present**: `card.ts` · `client.ts` · `delegation.ts` · `escrow.ts` · `index.ts` · `mcp-server.ts` · `negotiator.ts` · `paid-tool.ts` · `pricing.ts` · `reputation-router.ts` · `session.ts` · `types.ts` — this is the primitive set the HyperMove MCP Gateway session (today, R1-R5) depends on. All confirmed shipped, not aspirational.
- **`docs/v030/`**: contains exactly the 1 PRD that shipped (`PRD-moneygram-stellar-agent-kit.md`, 20,170 bytes, dated Jul 6 03:56) — the v0.30 sprint delivered exactly what was documented, no drift.
- **Recent version cadence** (last 10 commits): v0.30.0 (Jul 6) ← v0.29.0/RLUSD-fix (Jun 21) ← v0.28.0 XRPL x402 (Jun 18) ← v0.27.1 positioning (Jun 16) ← v0.27.0 OWS overhaul (Jun 12) ← v0.25.0 Celo (Jun 11) ← v0.23.0 (Jun 8). **Cadence has slowed**: 5 releases in the 10 days Jun 8-18, then only 1 release (v0.29→v0.30) in the 18 days Jun 21-Jul 6, and zero commits since Jul 6 (3 days now).

## OpenX / fhe-ai-context (`/Users/phamdat/openx/fhe-ai-context`)

- **Last commit**: `d992b72` Jul 7 00:09 — "refactor(bedrock): switch text LLM path to Converse API + Amazon Nova Micro"
- **Git status**: clean
- **Migrations present through 046**: `037_credit_system` → `038_linked_wallets` → `039_agent_kits_and_skills` → `040_oap_registrations` → `041_typed_contexts` → `042_sub_agent_hires` → `043_auto_dream_runs` → `046_studio_indexes` (each with matching `_down.sql`). **Note**: migrations 044 and 045 are absent from the numbered sequence on disk — either squashed into 043/046, renamed, or genuinely skipped. Not investigated further this session; flag for the next OpenX-focused session to confirm no data-model gap exists.
- **Packages present**: `agent` · `api` · `contracts` · `frontend` · `openx-mcp` · `runtime-utils` · `sdk` · `shared` · `ui` · `worker` · `zama-contracts` — matches what prior sessions (PRD-U, PRD-V, PRD-M) describe as shipped.
- **No commits since Jul 7** (2 days now) — OpenX-S training pipeline (today's C-session, `research/openx/2026-07-09-openx-s-agent-training-pipeline/`) is scheduled to start Sep 22, so this gap is expected and on-plan, not drift.

## HyperMove (`/Users/phamdat/hypermove/hypermove-app`)

- **Last commit**: `264e31d` **Jul 9 15:44** — "update agent tools" — **this is the one code ship of the entire day**
- **Git status**: clean
- **Commit diff confirms** (verified via `git show --stat`):
  - `src/lib/observability/{capture,index,types,wrap}.ts` — HM1 (Sentry-parallel error handler / `wrapMcpServer` + `wrapAgentEndpoint`)
  - `src/lib/sentinel/{index,sentinel}.ts` — HM2 (cost caps + policy allow-list + circuit breaker + prompt-injection heuristic scan), consolidated into 2 files instead of the 6-file sprawl the original Jul 8 PRD proposed
  - `src/lib/security/{guard,index}.ts` — HM4 (agentjacking defense)
  - `src/app/portal/telemetry/{page,sections}.tsx` — HM3 (`/portal/telemetry` dashboard)
  - `src/app/api/errors/route.ts` + `src/app/api/telemetry/stream/route.ts` — new API surfaces backing HM1/HM3
  - `src/app/roadmap/page.tsx` — new public-facing iOS-parallel roadmap page (12 primitives, 6 shipped / 3 v2.0-this-sprint / 2 Q4 / 1 Q1 2027)
  - `tests/{observability,security,sentinel}.test.ts` — test coverage shipped alongside, not deferred
- **This was originally scheduled for the Sep 1-30 sprint** (per the Jul 8 `2026-07-08-ios-concept-error-handler-prds/` session). **It shipped Jul 9 — approximately 7-8 weeks ahead of schedule.**
- **Implication for today's HyperMove MCP Gateway session (R1-R5, shipped this evening)**: the MCP Gateway sprint plan (Nov 3 - Dec 12) explicitly listed "HyperMove v2.0 Sep 30" as a prerequisite. That prerequisite is now done, 8 weeks early. **The MCP Gateway sprint could plausibly start earlier than Nov 3 if n-payment v0.30 (currently stalled since Jul 6) and OpenX-S training pipeline (not started, scheduled Sep 22) also pull forward** — but neither of those two has moved. HyperMove alone pulling ahead doesn't change the critical path unless the other two also move.

## Kinetic / signal (`/Users/phamdat/initia/signal`)

- **Last commit**: `24860fc` **Jun 10** — "upgrade prediction card mode"
- **Git status**: clean, no uncommitted work
- **No commits in 29 days.** Kinetic has had zero code activity since the Somnia v2 + LiFi cross-chain sessions in early June. It is not on any Q3 critical path in the current plan (all current sprints route through n-payment, OpenX, HyperMove) but it's worth flagging explicitly: **Kinetic is the one active product with zero forward motion for a full month.**

## Cross-repo pattern

| Repo | Last commit | Days since | On-plan or drifted? |
|---|---|---|---|
| HyperMove | Jul 9 15:44 | 0 | **Ahead of plan** (~7-8 weeks early) |
| n-payment | Jul 6 03:56 | 3 | On-plan (v0.30 delivered exactly as scoped); cadence slowing |
| OpenX | Jul 7 00:09 | 2 | On-plan (next sprint starts Sep 22, no gap expected yet) |
| Kinetic | Jun 10 | 29 | **Dormant** — not currently on any active sprint's critical path |

**The pattern**: engineering velocity is real and, in HyperMove's case, unusually fast — but it's concentrated in 1 of 4 products on any given week, and the choice of which product gets that velocity isn't being made by a revenue-weighted decision, it's being made by whichever PRD got written most recently. Jul 10's plan should make that choice explicit rather than implicit.
