# 2026-07-03 · OpenX Agent Training Pipeline v1.0 — PRD package

**Session:** Fri Jul 3, 2026 · 14:00 UTC+7
**Owner:** Pham
**Status:** LOCKED · workspace top-tier ship-ready · Gstack 43/45 → 45/45 Day-180
**Master flag:** `FEATURE_AGENT_TRAINING_PIPELINE=false` (byte-identical rollback)

## What this session ships

A complete PRD package to upgrade OpenX from *"marketplace where sellers publish static agents with 3 hardcoded skills"* to *"agent training pipeline where sellers onboard agents that autonomously learn all available web3 agent-kits and acquire skills to work real web3 tasks."*

**The 5-stage pipeline:**

```
1. ONBOARD    →  Seller creates agent via existing PRD-K (Privy+Coinflow, Jun 29 shipped)
                 + PRD-G-FAST natural-language concierge (Jul 3 shipped)
2. INTROSPECT →  Agent connects to OpenX MCP + Workspace, reads own manifest via
                 openx_agent_introspect MCP tool (PRD-T3, NEW)
3. LEARN KITS →  Agent ingests catalog of 7 web3 agent-kits (n-payment / payment-skill /
                 agent-payment / brain-skill / openx-builder-skill / xrpl-builder / OWS)
                 via openx_list_kits + openx_get_kit_details (PRD-T1, NEW)
4. ACQUIRE    →  Seller uploads SKILL.md OR auto-generates via LLM from kit selection
                 (PRD-T2, NEW). Matt Pocock 4-pillar quality gate.
5. WORK       →  Agent takes buyer hires + executes via acquired skills. Feedback loop
                 (PRD-T4 DGM-inspired training loop) improves agent between hires.
                 Web3-task eval harness (PRD-T5) validates capability.
```

## Files in this package

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`README.md`](./README.md) | Session index + navigation (this file) | ~120 |
| 1 | [`00-tldr.md`](./00-tldr.md) | Executive summary for one-screen review | ~180 |
| 2 | [`01-source-code-context.md`](./01-source-code-context.md) | OpenX Jul 3 state (grep-verified) + gap identification | ~250 |
| 3 | [`02-bd-team-research-synthesis.md`](./02-bd-team-research-synthesis.md) | Matt Pocock + Alfonso AutoAgent + Liam AI Makeover + Sakana Fugu/DGM/TRINITY + Studio pattern + Greg-Theo AI-native + Toku unified | ~350 |
| 4 | [`03-web3-agent-kits-landscape.md`](./03-web3-agent-kits-landscape.md) | 7 web3 agent-kits catalog + Coinbase AgentKit sunset Nov 30 2026 migration window + Anthropic Skills 149k stars | ~280 |
| 5 | [`04-gstack-scoring.md`](./04-gstack-scoring.md) | 15-frame scoring · Gstack 43/45 today → 45/45 Day-180 | ~200 |
| 6 | [`05-locked-prds.md`](./05-locked-prds.md) | **Master PRD-T + 6 sub-PRDs (T1-T6) with Postgres schema, API contracts, acceptance criteria** | ~600 |
| 7 | [`06-implementation-tasks.md`](./06-implementation-tasks.md) | **72 bite-sized pm-skill tasks (T-001 → T-072) with file paths + LOC + acceptance** | ~500 |
| 8 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test | ~200 |

**Total: 9 markdown files, ~2 680 lines**

## Locked one-line summary

*"OpenX today ships 3 hardcoded agent-skills. Anthropic Skills catalog has 149K stars + 40+ host clients + millions of SKILL.md files (Sep 2025 → Jul 2026 = <10 months). Coinbase AgentKit + Evals sunset Nov 30 2026 = 5-month migration cohort window. Coinbase for Agents launched Jun 11 as direct competitor. Sakana Fugu/DGM/TRINITY ICLR 2026 papers ship self-improving agent primitives in production. OpenX has the marketplace + memory + payment rail + MCP surface + concierge onboarding + async workflow substrate but ZERO agent-kit ingest + ZERO agent-skill acquisition + ZERO training loop + ZERO web3-task eval harness. The Agent Training Pipeline v1.0 closes all 4 gaps in a 4-week sprint (Jul 21 - Aug 15) at ~130h engineering + ~25h docs/BD = 155h total (39h/week within Pham's 60h/week cap). 6 sub-PRDs behind master flag with cascading rollback. Composes with Sakana PRD-S1-S4 (Jul 7 - Aug 1) as the shared underlying substrate — training loop reuses Sakana DGM primitive (PRD-S2); skill inventory reuses TRINITY roles (PRD-S3); web3-task workflow reuses Conductor coordination (PRD-S4). Ships as the 'training pipeline' brand where the DGM improvement loop from Sakana becomes seller-visible: sellers upload agent, agent ingests 7 web3 kits (n-payment + payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS), auto-generates skills via LLM, runs eval harness on 6 canonical web3 tasks (pay-x402 + mint-MPT + transfer-USDC + query-XRPL + fetch-RLUSD + call-paid-MCP), publishes with badge, iterates via feedback loop from paid_calls. Q3 pipeline impact: +$45K weighted EV (Sakana design-partner Fugu access + Anthropic Skills Catalog featured + Coinbase AgentKit migration cohort + Substack #24 case study). Gstack 43/45 today (workspace 2nd-tier ship-ready, ties Venice v0.27 + OpenLoop v0.1 + Sakana PRD package Jul 2 + arb-loop v0.0). Path to 45/45 Day-180 once ≥25 agents complete training pipeline + eval scores ≥0.7 + 2 external kit contributions."*

## Key strategic decisions locked

1. **Ship AFTER Sakana PRD-S1-S4 (Jul 7 - Aug 1)** — training pipeline PRD-T4 (DGM loop) reuses Sakana's `agentImprovementService.ts` primitive; agent-kit registry PRD-T1 stacks on top of Sakana Fugu backend adapter; sequencing dependency locked.
2. **Reuse Sakana infrastructure, don't rebuild** — PRD-T4 wraps Sakana PRD-S2 with kit-driven skill acquisition semantics; ~30% code reuse.
3. **Coinbase AgentKit migration cohort (T-150 to Nov 30) is the primary distribution wedge** — training pipeline ships `openx-migrate-agentkit` skill that takes AgentKit-defined agents + auto-generates OpenX equivalents.
4. **Matt Pocock 4-pillar quality gate on ALL sellered skills** — no monolithic 24KB SKILL.md files enter the training pipeline; enforced via `brain-skill audit` CLI (already shipped in bd-team Jul 2 session).
5. **Web3-task eval harness has 6 canonical tests locked Day-1** — pay via x402 + mint MPT + transfer USDC + query XRPL + fetch RLUSD balance + call paid MCP; these are the tests every "web3 agent" must pass.
6. **Seller-approves-before-publish on training deltas** — DGM loop proposes v_new; seller sees skill diff + eval score delta + approves via signed request; agent NEVER auto-updates without seller.

## Cross-product impact

- **n-payment SDK** — becomes canonical kit #1 in registry; direct distribution channel; adds `@n-payment/openx-training-adapter` v0.30 candidate
- **payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS** — all 6 become registered kits with SKILL.md-quality metadata; distribution unlock
- **Sakana PRD-S1-S4** — training pipeline is the seller-visible layer on top of Sakana DGM+TRINITY+Conductor primitives
- **bd-team agent-skills upgrade Jul 2** — Matt Pocock quality gate re-used as `brain-skill audit` subcommand
- **HyperMove Sprint 1 Aug 1** — one of the featured "trained agents" is a HyperMove-powered agent doing multi-corridor payments
- **Q3 2026 unified pipeline impact**: +$45K weighted EV → workspace-wide **$405K floor / $995K with-pilots post-Jul 3** (up from $360K/$950K after morning XRPL session)

## Next actions

1. **Mon Jul 7 (T0)** — Sakana PRD-S1 Fugu backend adapter ships (dependency of Agent Training Pipeline)
2. **Fri Jul 11 (T+4)** — Sakana W1 ship-gate; Training Pipeline pre-work starts if gate green
3. **Mon Jul 21 (T+18)** — Agent Training Pipeline sprint kickoff (PRD-T1 Agent-Kit Registry)
4. **Mon Aug 15 (T+43)** — Training Pipeline v1.0 ships behind master flag
5. **Fri Aug 22 (T+50)** — 7-day staging soak; production flip if smokes green
6. **Wed Aug 27 (T+55)** — Substack #24 case study publishes; 8 outbound DMs to Anthropic Skills team + Sakana David Ha + Coinbase AgentKit migration cohort founders

## Locked ship-gate criteria (Fri Aug 15)

5-of-7 must be green to flip production flag:
1. All 6 sub-PRDs (T1-T6) deployed on staging + integration tests passing
2. ≥3 seed web3 kits (n-payment + payment-skill + agent-payment) registered with SKILL.md-quality metadata
3. ≥1 seller successfully published agent with auto-generated skills via LLM
4. Eval harness runs 6 canonical web3 tasks against seed agent + returns score
5. Training loop completes 1 full DGM iteration with measurable improvement (delta ≥0.1 on any eval metric)
6. Master flag flips cleanly; byte-identical rollback verified
7. Substack #24 draft ready for Aug 27 publish

**Ship-gate decision rule**: 5-7 green → flip prod; 3-4 → fix critical + delay 1 week; 0-2 → freeze + retro.
