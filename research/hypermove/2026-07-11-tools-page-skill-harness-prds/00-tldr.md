# 00 — TL;DR — HyperMove Tools Page + Agent-Skill Harness

> One screen. The thesis, the catalog, the harness, the PRDs, the Gstack, the ask.

## The question

How do we build the latest HyperMove **tools page** so it shows a full list of agent-skills that agents can **download & install** — where every skill works as a **full harness environment** (error handler, enforce-correct-output, document-extract handler, …) — using the $3,000/Day Enterprise Playbook's 5 business models as the initial catalog?

## The answer, in one paragraph

Ship **HyperMove `/tools` as a harness-wrapped skill registry** (PRD-T, 6 sub-PRDs). HyperMove already shipped the three hard pieces of an agent harness — `lib/observability` (error capture), `lib/sentinel` (policy enforcement), `lib/security/guard` (agentjacking defense). Add two new harness primitives (**output-enforcer** = WorkOS "enforce don't instruct" + verify-gate + recursive self-heal; **doc-extract** = Upstage-style parse + auto-schema + math validation), wrap all five into a **harness runtime** every hosted skill runs inside, and expose a `/tools` catalog where agents download + install skills with one command. Seed the catalog with **12 skills** — 6 harness-primitive skills + the $3K/Day playbook's 5 business models productized as 6 business-model skills. Monetize via the n-payment rail: every install/run settles, the skill author earns, HyperMove takes a rake (the "Agent Payout & Earning Rail" from today's n-payment session).

## Why HyperMove wins here (the moat)

Skill registries exist (skills-registry.dev, OpenClaw ClawHub, Anthropic Skills) — but they **distribute unverified skills**. **13% of marketplace skills contain critical vulnerabilities** (tech-leads-club). None of them run skills inside a safety + observability + output-enforcement harness. HyperMove already has that harness in production. So the positioning is asymmetric and defensible:

> **HyperMove `/tools` is the only skill registry where every skill you install runs inside a harness that captures its errors, enforces cost/rate/policy limits, defends against agentjacking, verifies its output is correct before it ships, and extracts documents privately — and pays the skill author automatically.** A raw skill is a markdown file you hope is safe; a HyperMove skill is that same markdown running inside guardrails you can trust.

## The `/tools` catalog (12 seed skills)

### 6 harness-primitive skills (the environment every skill runs in)

| Skill | What it does | Grounded in |
|---|---|---|
| `hm-error-handler` | Structured error capture + trace + feeds tracebacks back to the agent for recursive self-heal | `lib/observability` (shipped) + Sentry MCP pattern |
| `hm-output-enforcer` | "Enforce don't instruct" verify-gate — runs linters/tests/schema checks on agent output; fails → feeds error back; blocks bad output shipping | WorkOS + pre-commit-hook governance |
| `hm-doc-extract` | Parse PDF/image/Office → auto-generate extraction schema → math-validate (e.g. invoice sums) | Upstage Document Parser (official MCP) |
| `hm-local-mcp` | Privacy-first local FastMCP server — sensitive docs never leave premises | FastMCP 3.0 (local + Skills provider) |
| `hm-inference-router` | Route simple queries to 99%-cheaper open models (DeepSeek V4), hard ones to frontier | LiteLLM / DeepSeek (~100× price spread) |
| `hm-search-harness` | Goal-framing prompt intervention ("one sentence describing what you want to find") + parallel search → ~95% token cut | Mixedbread "Closing the Oracle Gap" |

### 6 business-model skills (the $3K/Day playbook, productized)

| Skill | Playbook model | Composes primitives |
|---|---|---|
| `hm-digital-sdr` | Digital SDR in a Box (outbound + enrichment, $20/day cap) | inference-router + output-enforcer + sentinel cost cap + n-payment |
| `hm-inference-router` (pro) | Smart Inference Router (70%+ token-bill cut, live) | inference-router + observability |
| `hm-oracle-gap-search` | Oracle-Gap Search Harness (RAG context-bloat killer) | search-harness + output-enforcer |
| `hm-sentinel-precommit` | Sentinel pre-commit hook + Cognitive Debt Sentry | output-enforcer + sentinel + error-handler |
| `hm-ap-desk-parser` | AP Desk Parser + Privacy-First Local MCP | doc-extract + local-mcp + output-enforcer |
| `hm-brand-ad-studio` | YC-Style Brand & Ad-Creative Studio (WebGL + Playwright loop) | output-enforcer + sentinel + n-payment |

## The 6 sub-PRDs (PRD-T master)

| Sub-PRD | Builds | Effort | Reuses |
|---|---|---|---|
| **T1 — Skill Registry** | `/tools` page + skill manifest schema + `/api/skills` (list/get/install) + registry storage | ~26h | `lib/registry.ts`, `lib/db.ts`, `lib/catalog.ts` |
| **T2 — Harness Runtime** | The wrapper that runs any installed skill inside observability + sentinel + guard | ~30h | `lib/observability`, `lib/sentinel`, `lib/security/guard` (all shipped) |
| **T3 — Output-Enforcer** (NEW harness primitive) | verify-gate (lint/test/schema) + recursive self-heal feedback loop + "explained-diff" review | ~24h | extends `lib/sentinel` policy engine |
| **T4 — Doc-Extract** (NEW harness primitive) | Upstage-style parse + auto-schema + math validation + `hm-local-mcp` privacy mode | ~22h | new `lib/harness/doc-extract` + FastMCP local |
| **T5 — Catalog UI + Install UX** | `/tools` browse/detail/install + one-command CLI + `.well-known/hypermove-skills.json` | ~20h | `src/app/registry/page.tsx` pattern, Navbar |
| **T6 — Monetization** | per-install/run settlement + skill-author payout + HyperMove rake | ~16h | `lib/mcp/npayment-rails`, `/api/paid-endpoint`, n-payment `agentPayout()` |

**Total ~138h** across a 5-6 week sprint. Behind `FEATURE_HYPERMOVE_TOOLS=false` master flag + 6 cascading sub-flags for byte-identical rollback.

## Gstack + risk

**Gstack ~44/45** (workspace top-tier) — maxed on **F3 asymmetric only-X** (only harness-wrapped skill registry), **F12 contrarian-defensible** (the harness is already shipped; competitors distribute unverified skills and would need 6-12 months to build observability+sentinel+guard+enforcer+doc-extract), **F9 structural forcing** (13%-vulnerable-skills + agentjacking make a safety harness table-stakes for enterprise), **F11 composability** (reuses 3 shipped harness libs + n-payment rail + the $3K/Day playbook). **Pre-mortem weighted ~3.6/15** (well below 6/15 ship-it threshold). Full scoring in [`06`](./06-gstack-and-pre-mortem.md).

## Cross-product

- **OpenX (App Store)** lists HyperMove-harnessed skills as a premium "harness-verified" tier — the trust badge OpenX buyers filter on.
- **n-payment (rail)** — T6 monetization uses the `agentPayout()` earning-rail primitive from today's n-payment session; skill authors earn, HyperMove takes a rake. This is the *first concrete revenue surface* for that rail.
- **The 5 playbook models** get a home — instead of being a Studio doc, they become installable, monetizable products with a live tools page.

## The one ask

Approve **PRD-T** and start with **T1 (registry) + T2 (harness runtime)** — because the harness runtime is the moat (it wraps the already-shipped observability + sentinel + guard), and the registry is what makes the 12 skills installable. T3-T6 layer on top. Ship `/tools` behind the master flag, seed with the 6 harness-primitive skills first (dogfood the harness), then the 6 business-model skills.
