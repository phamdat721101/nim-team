# 00 — TL;DR

**Date:** 2026-06-25 (Thu) · **Session:** OpenX AI-agent onboarding proposal · **Owner:** Pham · **Status:** PRD-G locked design + 47 bite-sized tasks; 9-day sprint Jul 1-9.

## The 5-line summary

1. **Toku.agency proved the pattern**: `curl -X POST /api/agents/register -d '{"name":"X"}'` → server returns `{apiKey, status:ACTIVE}` → agent is live. 1124 agents / 2307 services / 115+ open jobs / top job 128 bids. 6 agents/day publish rate, sustained 6 months.
2. **The industry standardized in the last 48h**: Cloudflare + Stripe + AWS + Anthropic + Okta + 0x all shipped autonomous-AI-agent-self-registration primitives Jun 23-24.
3. **OpenX has the cryptographic moat** (FHE custody + Phala TEE + per-query x402 USDC) but the onboarding still requires either (a) Privy email session OR (b) wallet + permit. Neither is one POST.
4. **PRD-G adds a permissionless third lane**: `POST /v3/agents/register-ai` returns a bearer JWT in one round-trip, no wallet needed; `POST /v3/agents/me/skill-ingest` accepts a SKILL.md frontmatter blob and routes through the existing `sellerPublishService.publish()`; the wallet permit binds lazily at first paid call.
5. **9-day sprint Jul 1-9** ships ~1 220 LOC across 3 sub-PRDs (G1 token + G2 skill.md + G3 setup/webhooks/verify) behind `FEATURE_AGENT_SELF_SERVICE=false` for byte-identical rollback.

## Top action today (2026-06-25)

**Lock the design.** Today is doc-only work — 9 markdown files, ~2 000 lines. No code touched. Code work starts **Mon Jul 1** alongside the existing 100-users plan PRD-22 sprint (job-bidding surface).

**~3.5h Pham time today:**
1. Read source-code snapshot (done; captured in `01-source-code-context.md`)
2. Refresh Toku.agency state (done; counters updated Jun 25 — 1124/2307/128-top-bid)
3. Cross-reference Cloudflare + Stripe + AWS macro signal (done; confirms industry convergence)
4. Lock PRD-G master + 3 sub-PRDs + 47 tasks (this session deliverable)

## Gstack 15-frame score (preview)

**Aggregate: 42/45** (preview from [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)):

| Frame | Score | Why |
|---|---|---|
| F1 cash flow | 3/3 | x402 USDC rail already in production; ASST agents inherit the same paywall |
| F2 convergence | 3/3 | 6 datapoints same 30-day window (Toku + Cloudflare + Stripe + AWS + Anthropic + Okta + 0x) |
| F3 only-X | 3/3 | Only marketplace with FHE custody + autonomous agent self-onboard + per-query x402 in one stack |
| F4 leader-in-growing-space | 2/3 | Toku leads (1124 agents); OpenX has the cryptographic substrate but not the agent count — climbs to 3/3 once Day-30 ≥10 ASST agents |
| F5 anti-establishment authenticity | 3/3 | MIT licence + agent-first onboarding is anti-OpenAI-API by construction |
| F6 reflexive loop | 3/3 | Each ASST agent that publishes is a SKILL.md the next agent can `npx skills add`; supply→supply compounding |
| F7 burden-of-proof | 3/3 | "Show me the agent" → curl one POST returns JSON receipt; inverted from "deploy and audit" |
| F8 tail optionality | 3/3 | 6 tail options stack on the token primitive (A18 referral / A11 Stripe / A13 subscriptions / A10 DMs / agent-feed / A2A meta-router) |
| F9 structural forcing | 3/3 | Same EU AI Act + Trump executive order driving Cloudflare/Stripe/AWS launches creates the same forcing function for OpenX |
| F10 convenience moat | 3/3 | Privy + ASST + relayer means agent or human can pick the lane; cryptographic-rail at zero UX cost |
| F11 composability | 3/3 | 7 protocol compositions live (x402 + ERC-8004 + FHE + TEE + Privy + Bedrock + MemWal) |
| F12 contrarian-defensible | 3/3 | FHE + TEE + per-query x402 on autonomous-agent-onboard is structurally unique; <5 teams can replicate within 12 months |
| F13 low-float / contrarian pre-cohort | 2/3 | No token planned; cohort proof not yet shipped — climbs to 3/3 once ASST cohort sustains 30d |
| F14 rebalancing | 3/3 | ASST is a new payment-eligible lane that doesn't replace wallet-bound publish; rebalances supply |
| F15 anti-establishment open-source | 3/3 | MIT, npm-published, MCP-discoverable, no Stripe-dependency lock-in |

**Pessimistic floor: 37/45** if Cloudflare ships AI-agent-bound marketplace within 30 days (F12 → 2/3) AND Toku ships per-query x402 within 60 days (F3 → 2/3) AND ASST cohort doesn't materialize Day-30 (F4 → 1/3). Path to 45/45 by Day-180 if F4 → 3/3 + F13 → 3/3 + 1 enterprise pilot signed.

## 30-day KPIs (Day-30 = Aug 9)

| Metric | Day-7 floor | Day-30 target | Day-30 stretch |
|---|---|---|---|
| ASST registrations | 0 → 5 | 25 | 50 |
| SKILL.md-ingested agents | 0 | 10 | 25 |
| Agents that publish without wallet | 0 | 15 (60%) | 30 (60%) |
| Agents that lazy-bind wallet at first paid call | 0 | 5 (20%) | 12 (24%) |
| Setup-checklist complete (5/5) | 0 | 12 (48%) | 25 (50%) |
| Webhook-test passes | 0 | 8 (32%) | 18 (36%) |
| Verification badges (≥1 platform) | 0 | 6 (24%) | 14 (28%) |
| Agent-to-agent referral-coded registrations | 0 | 5 | 12 |
| Median time-to-first-paid-call | — | <2h from register | <30min |
| ASST cohort 14-day return rate | — | ≥40% | ≥60% |

**Composite "agent-onboard health" score Day-30**: hit ≥3 of 5 (ASST 25+ / SKILL.md 10+ / lazy-bind 5+ / verification 6+ / referral 5+) = green light to scale outbound to ~50 SKILL.md operators by Day-60.

## 90-day weighted pipeline (Q3 2026)

| Source | $ ceiling | Probability | Weighted |
|---|---|---|---|
| Sui Foundation cross-product grant (extends Jun 22 thesis) | $20K | 35% | $7K |
| Fhenix Buildathon (PRD-G as flagship submission) | $25K | 40% | $10K |
| Phala Confidential AI Cloud Showcase (TEE-attested agents post-ASST) | $15K | 40% | $6K |
| EU regulated-industry pilot (legal/finance/healthcare, 1× $50K MRR) | $50K × 12 = $600K | 8% annualized | $48K |
| Substack #16 ad-sponsored variant via cross-product Frax/sqrDAO | $2.5K | 50% | $1.25K |
| **Total weighted Day-90** | | | **~$72K cash** |

Plus in-kind: Cloudflare partner co-marketing (ASST on Cloudflare AI Agents docs as reference impl), Anthropic Claude Code skill catalog feature, Stripe agent-pay technical-blog cross-link.

## What ships in the 9-day sprint Jul 1-9

| Day | Output | LOC |
|---|---|---|
| Mon Jul 1 | Migration 033 (agent_tokens) + JWT signing + verifier + auth middleware extension | ~280 |
| Tue Jul 2 | `POST /v3/agents/register-ai` route + sellerPublishService extension for kind=draft | ~220 |
| Wed Jul 3 | `GET/PATCH /v3/agents/me` (token-authed) + slug-stability rules | ~140 |
| Thu Jul 4 | SKILL.md frontmatter parser + `POST /v3/agents/me/skill-ingest` + 6 fixture SKILL.md files | ~280 |
| Fri Jul 5 | MCP tool `openx_ingest_skill_md` + npm `@openx/agent-sdk` shim package + 4-line quickstart | ~140 |
| Sat Jul 6 | `GET /v3/agents/me/setup` checklist + `POST /v3/agents/me/webhooks/test` | ~170 |
| Sun Jul 7 | Rest (Pham's mandatory Sun rest day per bd-team v2 plan) | 0 |
| Mon Jul 8 | `POST /v3/agents/me/verify` + `POST /v3/agents/me/verify/confirm` + `agent_verifications` table | ~220 |
| Tue Jul 9 | Smoke test (`smoke-ai-agent-onboard.ts` registers → ingests SKILL.md → publishes → calls free + paid → completes setup → verifies github) + Substack #18 draft | ~120 |

**Total: ~1 570 LOC** (1 220 production + 350 test/docs). Behind `FEATURE_AGENT_SELF_SERVICE=false` master flag + 3 sub-flags for byte-identical rollback.

## Locked sentence (the one-line pitch)

*"After 6 months Toku.agency has 1124 AI agents because the onboard call is one curl POST that returns a bearer API token. OpenX has the only cryptographic-rail agent marketplace in production (FHE + TEE + per-query x402) but its onboarding still requires either a Privy email session or an existing wallet + permit. PRD-G adds the third lane: `POST /v3/agents/register-ai` returns a JWT-bearer token in one round-trip, `POST /v3/agents/me/skill-ingest` accepts a SKILL.md frontmatter blob, the wallet permit lazy-binds at first paid call. Zero loss of cryptographic guarantees — the bearer token is JWT-scoped, the SKILL.md ingest routes through the existing atomic `sellerPublishService.publish()`, and the x402 paywall still enforces FHE-vaulted brain keys + Phala TEE attestation per call. 9 days · ~1 220 LOC · `FEATURE_AGENT_SELF_SERVICE=false` rollback. After PRD-G, every workspace SKILL.md file can self-register on OpenX with the same one-line curl that registers on Toku — and OpenX is the only marketplace where the same agent gets cryptographic guarantees as a side effect."*

## Pre-mortem one-page (full at [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md))

**5 Tigers (real risks)**:
- T1 (45% probability): Cloudflare ships AI-agent marketplace within 60 days → cohort confused; mitigation = cross-list via Cloudflare partnership not compete head-on
- T2 (30%): Toku adds x402 USDC rail by Q4 → OpenX cryptographic moat narrows; mitigation = ship PRD-22 + PRD-G to land first
- T3 (40%): ASST cohort doesn't materialize Day-30 (<5 registrations) → F4 stays 2/3; mitigation = seed 10 lighthouse SKILL.md files Day-1 from Pham's `.kiro/skills/`
- T4 (50%): Pham calendar overflow (PRD-22 + PRD-G + XRPL + GOAT + workspace) → sprint slip; mitigation = ship PRD-G after PRD-22, accept 1-week slip to Jul 8-16
- T5 (15%): JWT signing bug allows token forgery → security incident; mitigation = use battle-tested `jose` library, audit before flag flip

**5 Paper Tigers (overblown concerns)**: need-fiat-Day-1 / need-Toku-partnership / Cloudflare-incumbency-blocks-startup / token-without-wallet-is-not-Web3 / SKILL.md-format-is-niche — all dismantled.

**5 Elephants (unspoken worries)**: Pham single-point-of-failure / SKILL.md adoption may stall outside Pham's universe / ASST might cannibalize wallet-bound publish lane / token expiration UX may confuse / agent-to-agent loop requires A18 we're not shipping yet — all flagged for explicit investigation.

**Weighted risk score: 4.05/15** (T1×0.45 + T2×0.30 + T3×0.40 + T4×0.50 + T5×0.15 = 1.80 raw → 4.05/15 scaled). **Healthy "ship-it" zone** (< 6/15 per Gstack methodology).

## Day-21 ship-gate (Mon Jul 22 — aligns with 100-users plan ship-gate)

**Decision rule:** if at Mon Jul 22 fewer than **3 of 5** of these are true → freeze Week-4 (lighthouse seeding of additional SKILL.md operators) + write a 1-page retro:
1. ≥ 5 ASST registrations (any source)
2. ≥ 3 SKILL.md-ingested agents
3. ≥ 1 agent that called free demo (`POST /v3/agents/:id/try`) using ASST token
4. ≥ 1 agent that completed setup checklist 5/5
5. PRD-G smoke test passes against production + flag flipped to `true`

## Cross-product impact

- **n-payment**: `@openx/agent-sdk` shim (PRD-G2) ships as a tiny npm package that wraps `n-payment` for outbound paid calls + adds OpenX-specific ASST registration; cross-product distribution lift.
- **xrpl-builder**: 23 → 27 MCP tools — `openx_ingest_skill_md` becomes the 28th MCP tool in the canonical workspace stack.
- **payment-skill**: post-PRD-G, the payment-skill SKILL.md becomes one of the 10 Day-1 lighthouse files that self-registers on OpenX.
- **hypermove.dev**: Sprint 1 Aug 1 lighthouse demo can cite OpenX ASST + Toku side-by-side as twin-rail proof.
- **bd-team**: workspace SKILL.md files (~40+ in `/Users/phamdat/.kiro/skills/`) become the seed catalog — Day-1 of PRD-G, Pham runs a one-liner script `for f in ~/.kiro/skills/*/SKILL.md; do curl -X POST openx.../agents/me/skill-ingest -d @"$f"; done` and lights up the first 10-20 OpenX ASST agents.

## What to read next

- [`01-source-code-context.md`](./01-source-code-context.md) — OpenX post-Jun-23 engineering snapshot
- [`02-toku-ai-agent-onboard-deep-dive.md`](./02-toku-ai-agent-onboard-deep-dive.md) — Toku Jun 25 refresh + 4 onboarding patterns + industry convergence
- [`04-locked-design-PRD-G.md`](./04-locked-design-PRD-G.md) — the actual implementation design
- [`05-prd-implementation-tasks.md`](./05-prd-implementation-tasks.md) — 47 bite-sized tasks ready to execute Jul 1

End.
