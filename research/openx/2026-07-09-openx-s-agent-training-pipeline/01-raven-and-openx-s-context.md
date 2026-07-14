# 01 — Stellar Raven ingest + OpenX-S current state + 5-primitive composability matrix

## Part A — Stellar Raven ingested (Jul 9 fetch)

### What Raven is (verified via 3 direct fetches)

| Attribute | Value |
|---|---|
| **Author** | Tyler van der Hoeven (@kalepail) — Stellar Development Foundation |
| **Launch** | Live since 2026-07-02; publicly announced Tue Jul 8 6:42 PM |
| **Type** | Remote MCP server on Cloudflare Workers |
| **Endpoint** | `https://raven.stellar.buzz/mcp` (alias `agents.stellar.buzz/mcp`) |
| **License** | Apache-2.0 (except vendored ecosystem-skills which retain upstream; `openzeppelin-stellar` subtree is AGPL-3.0) |
| **Runtime** | Cloudflare Workers + Dynamic Worker isolates + WorkOS AuthKit OAuth |
| **Architecture** | 2-tool MCP server: `search` (ranks catalog) + `execute` (runs agent JavaScript in sandboxed no-network isolate; service calls via host-side adapters) |
| **Repo topology** | `catalog/` + `ecosystem-skills/` (community contributions accepted) + `specs/` + `src/` + `research/` + `improvements/` + `eval/` + `AGENTS.md` + `ARCHITECTURE.md` + `CLAUDE.md` + `PLAN.md` |

### Coverage inventory (from raven.stellar.buzz landing page)

- **50 live operations**
- **272 catalog entries** (docs + operations + skill sections)
- **18 playbooks** (tested step-by-step procedures)
- **920+ projects** indexed
- **2,300+ graded repos**
- **1 sign-in (WorkOS AuthKit), 0 API keys** — huge UX unlock

### 4 unified pillars

1. **Official docs** — Stellar developer docs ranked for agents (smart contracts + SDKs + RPC & Horizon + SEPs & standards)
2. **Live ecosystem data** — 920+ projects + 2,300+ graded repos + builders/partners + research corpus; refreshed from live services daily
3. **Community intel** — news + media + money flows + events/jobs + governance/SCF
4. **Playbooks** — 18 tested procedures pulled section-by-section mid-task (smart contracts + payments + dApps + data/indexing)

### Killer positioning quote (from raven.stellar.buzz)

> *"Wiring it yourself: a separate MCP server for every service + API keys to obtain, store, and rotate + dozens of tool schemas crowding the context window + one source per question. Pointing at Raven: one endpoint, one browser sign-in, no keys, two lean tools, one answer composed from several sources at once, checked daily."*

**Effect for Pham**: Raven collapses ~10-15 individual Stellar MCP servers Pham would otherwise wire (Horizon + Soroban RPC + SDF docs + SEPs + Stellar Expert + GitHub grader + Discord scraper + Twitter watcher + SCF announcements + StellarChat) into ONE endpoint with 1 sign-in. Agents get the whole Stellar-ecosystem context without Pham writing/maintaining that infrastructure.

---

## Part B — OpenX-S current state re-scan (Jul 9)

Source-code at `/Users/phamdat/openx/stellar-openx/` (as of Mon Jul 6 PRD-M source-grounded scan):

### 3-tier payment stack (LIVE)
- **Public tier** — paywall-router Soroban contract; per-query x402-ish flow (not v2 spec compliant)
- **Private-ZK tier** — Nethermind Privacy Pool + Groth16 attestation
- **Escrow tier** — Trustless Work API with 8-state lifecycle + self-healing

### 3 in-house Soroban contracts (deployed testnet)
- `agent-registry` at `CCZHK4EI…`
- `paywall-router` at `CCGK4WJF…`
- `paid-call-ledger` at `CCLYNEHM…`

### Off-chain services
- `trustlessWork/escrowService.ts` — 20K LOC with 8-state lifecycle
- `stellarPaymentGate.ts` — x402-ish paywall (needs v2 refactor per PRD-M1)
- Postgres tables — `hire_escrows` (mig 039) + `paid_calls.method='escrow'` (mig 040)

### Scheduled sprints (locked)
- **PRD-M1 (Aug 4-15)** — 2 weeks / ~44h / 13 files / ~1310 LOC — MGUSD as first-class SEP-41 settlement asset via x402 v2 (5 sub-modules M1.1-M1.5)
- **PRD-M2 (Aug 18-Sep 5)** — 3 weeks / ~56h / 16 files / ~2780 LOC — BudgetVault Soroban contract for deposit-once-hire-many UX (6 sub-modules M2.1-M2.6)

### The gap this session fills

PRD-M is **payment infrastructure**; PRD-M does NOT ship an agent training pipeline. Sellers publish agents via existing PRD-G-FAST NL prompt, but agents don't have a standardized path from "created" → "profit-generating." That's the OpenX-S agent training pipeline PRD-T-S (Stellar-native T5-variant) this session locks.

---

## Part C — 5-primitive composability matrix

Maps 5 primitives Pham needs to wire for the 5-stage pipeline against Pham's existing surface + Raven surface + net-new build:

| # | Primitive | Pham existing | Raven surface | Net-new build |
|---|---|---|---|---|
| **P1** | Onboarding NL flow | PRD-G-FAST `POST /v3/concierge/onboard` (Jun 26 SHIPPED; 30-second NL prompt to live agent) | — (Raven doesn't do onboarding) | 0h — reuse |
| **P2** | Grounding-data source for training | brain-skill (ingest URLs/files) + Bedrock Claude LLM | **Raven MCP** = 272 entries + 18 playbooks + 920+ projects + 2,300+ graded repos + WorkOS OAuth | **~8h** — mount Raven MCP client + train-time context wiring in `agentTrainingService.ts` |
| **P3** | Skill acquisition + audit | `agent_skills` table (mig 038 from PRD-T v1.0 Jul 3) + `brain-skill audit` CLI + Fugu Ultra LLM auto-gen (Sakana PRD-S2 Aug 4-29 sprint) | Raven's 18 playbooks = candidate LLM auto-gen inputs | **~10h** — Raven-playbook → SKILL.md auto-gen adapter + Pocock 4-pillar audit gate |
| **P4** | Payment + evaluation | `stellarPaymentGate` (existing) + `paidCallLedger` (existing) + Sakana `agentImprovementService.ts` (Aug 4-29 sprint) + PRD-M1 x402 v2 refactor (Aug 4-15) | Raven's `execute` tool = sandboxed JS runner Pham could use as eval-harness runner | **~12h** — 6 canonical Stellar-agent-tasks eval harness + DGM iteration loop |
| **P5** | Certification + marketplace publish + income | `kind='public'` agent listing (existing) + Stellar Raven catalog PR (K2 sister move this weekend) | **Raven catalog auto-publish** = closed-loop back into SDF-endorsed surface | **~14h** — `agent_certifications` table (NEW mig) + certification workflow + auto-publish adapter + badge UI |
| **Total** | | | | **~44h net-new engineering** |

## Part D — Why Raven is uniquely aligned (not a competitor)

Raven is **infrastructure + discovery**. OpenX-S is **marketplace + hire flow**. They compose:

- Raven answers *"What's on Stellar and how does it work?"*
- OpenX-S answers *"Hire an AI agent to do this task on Stellar for me."*
- Raven's `search` + `execute` are agent-side tools. OpenX-S is a human-facing App Store where the agents that get hired come pre-loaded with Raven's knowledge.

**Zero overlap. Full composability.** Tyler builds the Stellar Wikipedia + Google for agents; Pham builds the Stellar App Store where those Raven-grounded agents get monetized.

## Cross-references

- Raven ARCHITECTURE.md + PLAN.md — [github.com/kalepail/stellar-raven](https://github.com/kalepail/stellar-raven)
- OpenX-S PRD-M source scan — [`../2026-07-06-mgusd-x402-escrow-prds/01-source-code-and-market-context.md`](../2026-07-06-mgusd-x402-escrow-prds/01-source-code-and-market-context.md)
- PRD-T v1.0 (Jul 3) — [`../2026-07-03-agent-training-pipeline/`](../2026-07-03-agent-training-pipeline/)
- Today's Stellar K2 (Raven PR) — [`../../stellar/daily/01-2026-07-09-build-with-all-products.md`](../../stellar/daily/01-2026-07-09-build-with-all-products.md)
