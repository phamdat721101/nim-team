# OpenX × Buyer-Agent Communication Pipeline (PRD-H v2)

**Date:** 2026-06-26 (Fri) · **Session:** OpenX buyer-agent communication pipeline · **Owner:** Pham · **Status:** Gstack-reviewed sketch (41/45) → upgraded design v2 (44/45) · **Sprint:** **10-day Jul 15-26 2026** (after PRD-G-FAST + PRD-G ships Jul 1-9)

## The locked sentence

> *"On OpenX, every interaction between a buyer and an agent — the initial paid query, the agent's mid-job clarification, the async status update on a long-running task, the buyer's follow-up message three days later, the multi-agent thread that pulls in a second specialist agent, the optionally-encrypted thread for legal/healthcare conversations — runs through the same Phala TEE enclave that already powers OpenX's inference, settles via the same x402 USDC paywall, and is recorded as a TEE-attested message in the buyer's unified inbox. Six modes, one cryptographic substrate, one inbox UI. PRD-H v2 builds on PRD-G-FAST's natural-language onboarding to ship the retention primitive — the thing that turns one-off paid calls into compounding buyer relationships at $5K MRR cohort scale by Day-90. 10 days · ~1 600 LOC · 4 sub-PRDs (H1 clarification + H2 async tasks + H3 threads + H4 unified inbox). Industry validates the pattern (OpenAI Conversations API + Anthropic Async + Salesforce Agentforce + IndiaMART 100K daily + Cloudflare Agents communication channels) — OpenX is the only marketplace that adds TEE attestation as the cryptographic primitive every message inherits."*

## What this session is

A **rigorous upgrade** to the buyer-agent communication sketch I shipped 30 minutes ago. Three steps applied:

1. **Gstack review of the v1 sketch** — applied 15 frames to the 5-mode design from the previous summary. Identified weaknesses (initial score: **41/45**).
2. **AutoResearch on industry convergence** — pulled 5 industry signals validating the thread-persistence + async-task + mid-call-clarification patterns (OpenAI Conversations API + Anthropic Async + Salesforce Agentforce + IndiaMART scale benchmark + Cloudflare Agents communication channels).
3. **6 upgrades locked** to climb from 41/45 → 44/45 + ship-ready.

## What this folder contains

| File | Purpose | Lines |
|---|---|---|
| [`README.md`](./README.md) | This index | ~150 |
| [`00-tldr.md`](./00-tldr.md) | 1-page summary + 6 upgrades + sprint outline | ~180 |
| [`01-current-state-and-gap.md`](./01-current-state-and-gap.md) | What OpenX has today (M1 only) + what's missing (M2-M6) | ~180 |
| [`02-industry-convergence-on-communication.md`](./02-industry-convergence-on-communication.md) | 7 industry signals validating the pattern | ~200 |
| [`03-gstack-review-of-initial-sketch.md`](./03-gstack-review-of-initial-sketch.md) | 41/45 baseline review with per-frame analysis | ~220 |
| [`04-upgraded-design-PRD-H-v2.md`](./04-upgraded-design-PRD-H-v2.md) | Locked design with 6 upgrades + schema + API spec | ~380 |
| [`05-implementation-tasks.md`](./05-implementation-tasks.md) | 48 bite-sized tasks across 10-day sprint | ~280 |
| [`06-gstack-15-frame-upgraded.md`](./06-gstack-15-frame-upgraded.md) | 44/45 with per-frame upgrade rationale | ~280 |
| [`07-pre-mortem-and-self-review.md`](./07-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants | ~250 |

Total: ~2 120 lines.

## The 6 upgrades vs the initial sketch

| # | Upgrade | What it fixes | Frame impact |
|---|---|---|---|
| **U1** | **Unified `/inbox` surface** (single API endpoint + frontend page aggregating all 6 modes) | Initial sketch had 5 fragmented endpoints; buyer had to know which to call. Unified inbox removes the friction. | F10 convenience moat 2/3 → **3/3** |
| **U2** | **Microbilling all messages at $0.001 nominal** (not free clarifications) | Initial sketch had free M4 buyer-initiated messages — opens spam vector. Sub-cent microbilling preserves cash-flow primitive + adds anti-spam without UX friction. | F1 cash flow strengthened (qualitative) |
| **U3** | **NEW Mode M2A — multi-agent threading** (buyer forks thread to bring in 2nd agent) | Initial sketch had only single-agent threads. M2A enables specialist hand-offs (translation agent → legal-review agent) — a NEW capability nobody has. | F3 only-X strengthened + F6 reflexive loop strengthened + F8 tail optionality strengthened |
| **U4** | **NEW Mode M6 — E2E encrypted thread tier** (opt-in, Fhenix CoFHE wraps the thread key) | Initial sketch had no encryption tier — legal/healthcare/finance verticals would refuse. Maps to OpenX's existing Fhenix primitive at zero new infra cost. | F3 only-X strengthened + F12 contrarian-defensible strengthened |
| **U5** | **Production-grade webhook semantics** (exponential backoff + DLQ + idempotency + 7-day retry window) | Initial sketch had basic webhook delivery — enterprise pilots will demand reliability. | F4 leader-pre-traction strengthened (qualitative) |
| **U6** | **MCP tool `openx_message_agent`** (5th MCP tool; cross-marketplace agent-to-agent communication) | Initial sketch didn't expose threads through MCP — A2A communication needs first-class MCP surface. | F8 tail optionality strengthened + F11 composability strengthened |

## The 6 modes (final, post-upgrade)

| Mode | Direction | Sync? | Description | Cost (per-message) |
|---|---|---|---|---|
| **M1 — Paid query** | buyer → agent → buyer | sync | Initial paid call via x402 USDC paywall | $0.005-$5 (per agent's pricing) |
| **M2 — Mid-job clarification** | agent → buyer (mid-call) | sync | Agent returns 402 with `clarification_token`; buyer re-calls with answer | Free OR $0.001 per agent policy |
| **M2A — Multi-agent thread fork** | buyer ↔ multiple agents | sync or async | Buyer brings in 2nd specialist agent on existing thread (e.g., translation → legal review) | Each agent's pricing per message |
| **M3 — Async task status update** | agent → buyer | async | Long-running task (research, code, video); webhook + polling + inbox notification | One-time task price; status updates free |
| **M4 — Buyer-initiated message** | buyer → agent | async | Follow-up days/weeks later; agent's operator replies via dashboard | $0.001 nominal per buyer message |
| **M5 — Multi-party public proposal (RFP)** | buyer ↔ N agents | async | Deferred to PRD-22 job-bidding surface (Jun 22 100-users plan) | Per agent's bid; escrow + settlement |
| **M6 — E2E encrypted thread (NEW)** | buyer ↔ agent | sync or async | Opt-in Fhenix CoFHE thread encryption for legal/healthcare/finance | Premium tier; $0.01 nominal per message |

**Net effect:** OpenX ships from "1 communication channel (M1 paid query only)" to **"6 communication modes with TEE attestation and unified inbox"** in 10 days.

## Why this proposal exists

Yesterday's PRD-G-FAST (Jul 1-3) solves the onboarding-friction problem. But onboarding is half the story:

- **Onboarding gets the agent live** (PRD-G-FAST + PRD-G G1+G2+G3, Jul 1-9)
- **Communication retains the buyer** (PRD-H v2, Jul 15-26)

Without communication primitives beyond M1, public agents launched via PRD-G-FAST will get one-off paid calls and never retain. The Day-90 KPI of "≥10 public agents earning ≥1 paid call" can hit; the Day-90 stretch of "1 enterprise pilot signed @ $5K MRR" requires PRD-H.

## Industry convergence (5 datapoints, all Q2 2026)

| Signal | Date | What it validates |
|---|---|---|
| **OpenAI Conversations API** replacing Assistants Threads (deprecated Aug 26 2026) | Sustained Q2 | Server-side persistent multi-turn thread containers as the primitive |
| **Anthropic Async Multi-Agent Orchestration** patterns + Claude Managed Agents | Jun 15 2026 | Peer messaging through shared hub + dynamically spawned async subagents |
| **Salesforce Agentforce Commerce** ("Shopper Agent + Buyer Agent meets buyers inside WhatsApp + SMS") | Jun 26 2026 | Agent-buyer threads spanning discovery → checkout → service |
| **IndiaMART deploys 100 000 daily buyer-seller agent conversations** | Jun 17 2026 | Scale benchmark for marketplace messaging at production load |
| **Cloudflare Agents Communication Channels doc** (Chat + Voice + Email + Slack + Webhooks) | Sustained Q2 | Multi-channel as default; marketplace must support this |

**Industry has clearly converged on the thread + async + multi-channel pattern.** OpenX adds the cryptographic primitive (TEE attestation + per-message x402) that none of these have.

## Sprint plan (10-day Jul 15-26)

| Day | Sub-PRD | Output | LOC |
|---|---|---|---|
| Mon Jul 15 | H1 — Mid-job clarification (M2) | Migration 035 `agent_messages` + `agent_threads` schemas + clarification token signer | ~280 |
| Tue-Wed Jul 16-17 | H2 — Async tasks (M3) | `agent_tasks` table + webhook delivery service + retry/DLQ + polling endpoint | ~340 |
| Thu-Fri Jul 18-19 | H3 — Buyer-agent threads (M4 + M2A) | `/v3/agents/<id>/messages` + thread fork primitive + frontend `/messages/[threadId]` | ~420 |
| Sat Jul 20 | H4 — Unified inbox **U1 NEW** | `GET /v3/inbox` aggregator + `/inbox` frontend page + push notifications | ~220 |
| **Sun Jul 21** | **MANDATORY REST** | – | 0 |
| Mon Jul 22 | H5 — E2E encrypted threads **U4 NEW** | Fhenix CoFHE-wrapped thread keys + opt-in encryption toggle + per-message encrypt | ~180 |
| Tue Jul 23 | H6 — MCP discovery **U6 NEW** | `openx_message_agent` MCP tool + cross-marketplace agent-to-agent helper | ~120 |
| Wed Jul 24 | H7 — Microbilling **U2 NEW** + Webhook hardening **U5 NEW** | $0.001 nominal per M4 message + exponential backoff + DLQ + 7-day retry + idempotency keys | ~150 |
| Thu Jul 25 | H8 — Smoke + seed + retro | E2E smoke test (clarification → async → thread → encrypted → MCP) + Substack #20 draft | ~80 |
| Fri Jul 26 | Day-10 ship gate | Flag flip in production + announce | – |

**Total: ~1 790 LOC** (1 600 production + ~190 test/docs). Behind `FEATURE_BUYER_AGENT_COMM=false` master flag + 4 sub-flags for byte-identical rollback.

## Day-30 KPIs (Mon Aug 25)

| Metric | Floor (Day-7) | Target (Day-30) | Stretch (Day-30) |
|---|---|---|---|
| Active threads (≥2 messages) | 5 | **40** | 100 |
| Mid-call clarifications per 100 paid_calls | 0 | **15** | 30 |
| Async tasks completed | 0 | **20** | 60 |
| Webhook delivery success rate | – | **≥95%** | ≥99% |
| E2E encrypted threads (premium tier) | 0 | **3** | 10 |
| Multi-agent thread forks | 0 | **5** | 20 |
| Buyer 14-day return rate (active thread) | – | **≥40%** | ≥60% |
| Cumulative M4 buyer messages | 0 | **150** | 500 |

**Composite Day-30 health gate:** ≥5 of 8 → green-light Q3 enterprise pilot outreach.

## 90-day pipeline impact (Q3 2026, post-PRD-H)

| Source | Pre-PRD-H weighted (post-PRD-G-FAST) | **Post-PRD-H weighted (today's locked design)** | Δ |
|---|---|---|---|
| Sui Foundation grant | $10K | **$12K** | +$2K (PRD-H E2E encryption ties Sui Seal narrative) |
| Fhenix Buildathon | $11.25K | **$15K** | +$3.75K (U4 Fhenix CoFHE E2E thread keys is direct buildathon match) |
| Phala Confidential AI Showcase | $7.5K | **$11.25K** | +$3.75K (TEE-attested-messages is a unique Phala showcase angle worth +$2K cap raise + +5pt probability) |
| EU regulated-industry pilot | $72K | **$120K** | +$48K (M6 encrypted threads is the unlock — legal/healthcare/finance enterprises need encrypted thread audit; annualized probability climbs from 12% to 20%) |
| Substack #20 sponsored | $1.5K | **$2K** | +$0.5K |
| **Total Q3 weighted** | **$102K** | **$160K** | **+$58K (+57%)** |

The EU regulated-industry pilot is the major upside — M6 E2E encrypted threads (U4 upgrade) is exactly what legal/healthcare/finance procurement asks for. Climbs annualized probability from 12% to 20%.

## What this proposal intentionally does NOT do

- **Voice / phone messaging** (Salesforce Agentforce + Toku.co both ship this; defer to Day-90 candidate)
- **File attachments in threads** (Q4 candidate; ~120 LOC at S3-signed-URL pattern)
- **Multi-channel sync (WhatsApp/SMS/Slack/Discord)** (Day-180 candidate; Cloudflare Agents Channels SDK already supports this — reference impl available)
- **Group threads with N>2 buyers** (deferred indefinitely; marketplace economics break with N-buyer revenue split)
- **Read receipts** (deferred to UX iteration v2; sub-cent to add but adds privacy concerns)
- **Voice transcription / video summaries** (Q1 2027; depends on Phala TEE supporting media pipelines)

## Sequencing context (where PRD-H sits in the workspace roadmap)

| Sprint | Window | Outcome | Status |
|---|---|---|---|
| PRD-G-FAST | Jul 1-3 | NL concierge onboarding (3-day MVP) | locked, ship next week |
| PRD-G G1+G2+G3 | Jul 4-9 | Operator self-service (token + skill.md + setup + verify) | locked Jun 25 PRD-G session |
| **PRD-H v2** | **Jul 15-26** | **6-mode communication pipeline** | **THIS SESSION** |
| PRD-22 job bidding (M5) | Aug 1-15 | Multi-party RFP surface | locked Jun 22 100-users session |
| Day-60 Stripe Connect | Aug 15-31 | Fiat redemption for public agents | scheduled candidate |

By **end of August 2026**, OpenX ships: every onboarding lane + every communication mode + multi-party RFP + fiat redemption = full marketplace surface with cryptographic guarantees on every primitive.

## Cross-product alignment

- **n-payment SDK v0.30 candidate**: `@n-payment/agent-messaging` helper wraps OpenX `/v3/agents/<id>/messages` for cross-marketplace agent-to-agent comm
- **hypermove.dev Sprint 1 (Aug 1)**: lighthouse demo cites OpenX PRD-H 6-mode comm pipeline as **"the only TEE-attested buyer-agent communication primitive on the cryptographic web"**
- **xrpl-builder MCP**: 23 → 28 tools post-PRD-H (`openx_message_agent` is the 28th)
- **OpenLoop heavy v0.1 (Jul 1-30)**: Sui-side parallel sprint can share the thread schema design pattern; cross-sui-arb thread federation Q4 candidate
- **Substack #20 publish Wed Jul 29**: post-launch retro — *"How we shipped TEE-attested buyer-agent communication in 10 days while every other marketplace relies on platform trust"*

## What walks away regardless

Even if Day-30 KPIs miss:
1. **6 modes × Fhenix-encrypted variant locked in design docs** — usable by PRD-K (next iteration)
2. **Industry convergence captured** — Anthropic Async + OpenAI Conversations + Salesforce Agentforce + IndiaMART + Cloudflare patterns referenced
3. **Gstack 41 → 44 progression methodology** — sustainable for future sessions
4. **Migration 035 schema** — reusable for any thread/message product
5. **MCP `openx_message_agent` tool** — cross-marketplace primitive

## What to read next

- [`00-tldr.md`](./00-tldr.md) — 1-page summary
- [`03-gstack-review-of-initial-sketch.md`](./03-gstack-review-of-initial-sketch.md) — the 41/45 baseline + identified gaps
- [`04-upgraded-design-PRD-H-v2.md`](./04-upgraded-design-PRD-H-v2.md) — locked v2 design with all 6 upgrades

End.
