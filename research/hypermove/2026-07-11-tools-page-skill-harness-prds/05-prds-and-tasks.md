# 05 — PRD-T package + detailed tasks

> Master **PRD-T (HyperMove Tools + Agent-Skill Harness)** + 6 sub-PRDs with bite-sized tasks. Behind `FEATURE_HYPERMOVE_TOOLS=false` + 6 cascading sub-flags. Total ~138h.

## Master PRD-T — problem, goal, scope

**Problem**: HyperMove has an agent harness (observability + sentinel + guard) in production but no way to (a) distribute skills that use it, or (b) let authors earn from them. Meanwhile the skill-registry market ships unverified skills (13% vulnerable) with no runtime safety.

**Goal**: ship `/tools` — a harness-wrapped skill registry — with 12 seed skills, where every installed skill runs inside the HyperMove harness and pays its author via n-payment.

**In scope**: registry + catalog UI + harness runtime + 2 new harness primitives (output-enforcer, doc-extract) + monetization + 12 seed skills.
**Out of scope (this sprint)**: multi-tenant author dashboards beyond basic earnings; skill versioning/rollback UI (v2); non-skill.md formats.

**Ship gates (5-of-7)**: master flag flips both ways · a skill installs via one-command into Claude Code + Cursor · `runHarnessed()` enforces a cost cap + blocks unverified output in an E2E test · doc-extract parses a real invoice PDF → validated CSV · a skill run settles + credits the author + records the rake · `/tools` page browses + installs the 6 primitive skills · `.well-known/hypermove-skills.json` validates.

---

## PRD-T1 — Skill Registry (~26h)

**Builds**: the registry backend + storage. **Reuses**: `lib/registry.ts`, `lib/db.ts`, `lib/mcp/catalog.ts`.

| Task | Detail | Est |
|---|---|---|
| T1.1 | Migration: `skills` + `skill_installs` + `skill_runs` tables (additive) | 3h |
| T1.2 | `lib/skills/manifest.ts` — parse + validate skill.md frontmatter + `hypermove.json` (Zod schema) | 4h |
| T1.3 | `GET /api/skills` (list/filter by category/verified/price) + `GET /api/skills/:name` | 4h |
| T1.4 | `POST /api/skills/:name/install` — record install, return skill.md + config + one-command | 3h |
| T1.5 | `POST /api/skills/publish` — author upload → guard static-scan vetting gate → `verified` badge | 5h |
| T1.6 | `.well-known/hypermove-skills.json` machine index route | 2h |
| T1.7 | Seed the 6 harness-primitive skill manifests into the registry | 3h |
| T1.8 | Tests: manifest validation + install + publish-vetting | 2h |

## PRD-T2 — Harness Runtime (~30h, THE moat)

**Builds**: `runHarnessed(skill, input, ctx)` composing shipped primitives. **Reuses**: `lib/observability`, `lib/sentinel`, `lib/security/guard`.

| Task | Detail | Est |
|---|---|---|
| T2.1 | `lib/harness/runtime.ts` — the 7-step pipeline skeleton (guard→policy→wrap→execute→enforce→doc→settle) | 5h |
| T2.2 | Wire step ① guard.validate + Zod input-schema resolution from manifest | 4h |
| T2.3 | Wire step ② sentinel.checkPolicy from `hypermove.json` policy block (cost cap, rate, allowlist) | 5h |
| T2.4 | Wire step ③④ observability.wrap around skill.execute + traceId propagation | 4h |
| T2.5 | Skill loader — resolve installed skill.md + hypermove.json → `LoadedSkill` + sandbox execute | 6h |
| T2.6 | `_HARNESS_RUNTIME=false` no-op passthrough + E2E test (cost-cap breach + policy enforce) | 4h |
| T2.7 | RunContext + `skill_runs` recording (status, error_ref, cost) | 2h |

## PRD-T3 — Output-Enforcer (~24h, NEW harness primitive)

**Builds**: the "enforce don't instruct" verify-gate + self-heal. **Reuses**: extends `lib/sentinel`.

| Task | Detail | Est |
|---|---|---|
| T3.1 | `lib/harness/output-enforcer.ts` — `verifyOrHeal(output, config, {reExecute, maxHeals})` | 5h |
| T3.2 | Verify strategies: `schema` (Zod/JSON-schema) + `math-check` (invoice-sum invariant) | 5h |
| T3.3 | Verify strategies: `test` (run suite) + `lint` + `command` (pre-commit-style) | 5h |
| T3.4 | Recursive self-heal loop — feed structured failure back as `_feedback`, bounded retries | 4h |
| T3.5 | `--no-verify` cannot be bypassed (runtime-enforced, not optional hook) — test | 2h |
| T3.6 | Optional explained-diff review mode (opt-in; diff + 1-question quiz surface) | 3h |

## PRD-T4 — Doc-Extract + Local-MCP (~22h, NEW harness primitive)

**Builds**: Upstage-wrapped parse + auto-schema + validate + FastMCP local privacy mode.

| Task | Detail | Est |
|---|---|---|
| T4.1 | `lib/harness/doc-extract/index.ts` — Upstage Document Parser adapter (parse PDF/image/Office) | 5h |
| T4.2 | Auto-schema generation + provided-schema path + doc classification (invoice/receipt/contract) | 5h |
| T4.3 | Math-validation (invoice sums, totals) routed through output-enforcer | 3h |
| T4.4 | `hm-local-mcp` — FastMCP 3.0 local server template (privacy mode, `local-only`) | 5h |
| T4.5 | Seed `hm-doc-extract` + `hm-local-mcp` manifests + `hm-ap-desk-parser` business skill | 3h |
| T4.6 | E2E: real invoice PDF → validated CSV in <60s, zero external egress in local mode | 1h |

## PRD-T5 — Catalog UI + Install UX (~20h)

**Builds**: `/tools` page + install flows. **Reuses**: `/registry` page pattern, `bundles`, Navbar.

| Task | Detail | Est |
|---|---|---|
| T5.1 | `/tools` route — browse grid (category tabs: Harness Primitives / Business Models) | 5h |
| T5.2 | `/tools/[name]` detail — description + harness declaration + price + install commands | 4h |
| T5.3 | Install UX: one-command copy + "Add to Claude Code / Cursor / OpenCode" buttons | 4h |
| T5.4 | `npx hypermove add <skill>` CLI stub (writes skill.md + registers harness config) | 4h |
| T5.5 | Navbar + nav-config: add `/tools`; "harness-verified" badge component | 3h |

## PRD-T6 — Monetization (~16h, the earning rail)

**Builds**: per-install/run settlement + author payout + rake. **Reuses**: `lib/mcp/npayment-rails`, `/api/paid-endpoint`, n-payment `agentPayout()`.

| Task | Detail | Est |
|---|---|---|
| T6.1 | `lib/harness/monetize.ts` — `settle(skill, ctx)`: charge buyer, credit author, take rake | 5h |
| T6.2 | Wire to n-payment `agentPayout()` earning-ledger + rakeBps from manifest | 4h |
| T6.3 | Settlement-asset choice (XRP/RLUSD/USDC/XLM/MGUSD) per XRPL Rule #33 | 3h |
| T6.4 | Author earnings surface in `/dashboard` (earned, rake, cash-out) | 3h |
| T6.5 | E2E: skill run → buyer pays → author credited → rake recorded | 1h |

---

## Sprint calendar (~138h, ~5-6 weeks at ~24h/week)

```
Week 1  T1 registry (backend + manifests + seed primitives)           ~26h
Week 2  T2 harness runtime (the moat — compose shipped primitives)    ~30h
Week 3  T3 output-enforcer (verify-gate + self-heal)                  ~24h
Week 4  T4 doc-extract + local-mcp (Upstage + FastMCP privacy)        ~22h
Week 5  T5 catalog UI + install UX  +  T6 monetization                ~36h
Week 6  seed 6 business-model skills + E2E ship gates + Substack       buffer
```

**Dogfood order**: ship the 6 harness-primitive skills first (Weeks 1-4 naturally produce them), then compose the 6 business-model skills (Week 5-6). Each business-model skill is a $3,000-setup product — the tools page is the $3K/Day playbook made installable.

## Dependencies + sequencing

- **T2 depends on T1** (needs the manifest/loader) and on the shipped observability/sentinel/guard.
- **T3 + T4 are new primitives** T2 calls; can be built in parallel with T2's step-⑤/⑥ stubs.
- **T6 depends on** the n-payment `agentPayout()` primitive (today's n-payment session, v0.31) — if that slips, T6 degrades to the existing `/api/paid-endpoint` per-call charge without the earning-ledger/rake accounting (graceful fallback).
- **T5 depends on T1** (data to display).
