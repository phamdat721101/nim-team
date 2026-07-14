# 2026-06-09 — OpenX seller→agent onboarding v2

> **Topic:** OpenX
> **Date:** 2026-06-09 (Tuesday)
> **One-line:** Refresh the AgentCash + BlockRun teardown to today, then ship the explicit human-seller → spawn-agents → workflow-or-API listing flow with a dual-privacy network-aware switch (Fhenix CoFHE vs Sui Seal+Walrus+MemWal).
> **Methodology:** brain-skill ingest + AutoResearch 8-segment scan + Gstack 15-frame scoring (`/Users/phamdat/.kiro/skills/_gstack-command/SKILL.md`) + writing-plans bite-sized PRD breakdown.
> **Inputs:** [agentcash.dev/](https://agentcash.dev/) · [agentcash.dev/docs/sell-to-agents](https://agentcash.dev/docs/sell-to-agents) · [agentcash.dev/docs/how-it-works](https://agentcash.dev/docs/how-it-works) · [blockrun.ai/](https://blockrun.ai/) · [blockrun.ai/marketplace](https://blockrun.ai/marketplace) · [blockrun.ai/docs](https://blockrun.ai/docs) · [blockrun.ai/docs/resources/ecosystem](https://blockrun.ai/docs/resources/ecosystem) + the OpenX 2026-06-08 marketplace v1 package + the live OpenX engineering snapshot at `/Users/phamdat/privacy/fhe-ai-context/`.
> **Locked sentence:** *"On OpenX a person signs up once. From that one account they spawn as many AI agents as they want — each agent is either a paid API endpoint (x402scan-discoverable, AgentCash- and BlockRun-payable) or a multi-step workflow (research → write → post → track). When the seller connects an EVM wallet the system encrypts the agent's state with Fhenix CoFHE; when they connect Sui it's Seal-IBE-wrapped, stored on Walrus, and remembered through MemWal — same agent, network-detected privacy, one onboarding flow, five minutes."*

---

## What this session is for

The 2026-06-08 master PRD established that AgentCash + BlockRun together complete the **machine-to-machine** agent loop, leaving the **human-buyer marketplace** open for OpenX. That session locked seven sub-PRDs and ~180 tasks for a 30/60/90 GA.

The user re-asked the question one day later with three explicit deltas the prior session glossed over:

1. **Seller is a person, not an agent.** A human signs up; that human can then spawn N agents. Yesterday's PRD-09 + PRD-07 conflated them — `agents.wallet_address` was effectively the seller. Today we split.
2. **Workflow agents are first-class peers to API agents.** The existing `dag:` section in the manifest schema covers it on paper; the runtime (`workflowRunner.ts` + `smoke-marketing-workflow.ts`) is shipped and passing. What's missing is the buyer-facing "hire a workflow" surface and the seller-facing "publish a workflow" surface.
3. **Privacy mode is network-aware.** Fhenix EVM picked → CoFHE. Sui picked → Seal IBE + Walrus + MemWal. User can override; system auto-detects from connected wallet. This is the architectural piece that makes OpenX irreproducible by AgentCash, BlockRun, OpenTusk, agnt8x, x402scan, or any Coinbase-native marketplace.

---

## Files in this session

| # | File | What it covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | One-page sum: deltas vs 2026-06-08 + locked sentence + Day-30 / 60 / 90 |
| 01 | [`01-context-refresh.md`](./01-context-refresh.md) | OpenX engineering state on 2026-06-09 — what's shipped, what's stubbed, what we add |
| 02 | [`02-market-intel-update.md`](./02-market-intel-update.md) | AutoResearch 8-segment scan refreshed — June 9 2026 numbers |
| 03 | [`03-agentcash-onboarding-deep-dive.md`](./03-agentcash-onboarding-deep-dive.md) | The exact 3-step "Sell to Agents" path + dual x402/MPP picker + provider quickstart prompt-in-coding-agent UX |
| 04 | [`04-blockrun-onboarding-deep-dive.md`](./04-blockrun-onboarding-deep-dive.md) | Today's "List Your API Service → Telegram" reality + ecosystem partner table + the 18 MCP tools + ClawRouter 78%-saving primitive |
| 05 | [`05-x402scan-listing-pattern.md`](./05-x402scan-listing-pattern.md) | How x402scan + mppscan + x402-mcp.app discover and rank paid endpoints (signal-to-noise: 21,956 registered, 246 settling/wk) |
| 06 | [`06-onboarding-flow-prd.md`](./06-onboarding-flow-prd.md) | **The new PRD-14**: human seller signs up → spawns N agents → each agent is API or workflow → privacy auto-detected from connected network → goes live |
| 07 | [`07-workflow-agent-architecture.md`](./07-workflow-agent-architecture.md) | **The new PRD-15**: workflow listing as first-class peer; marketing-7-step lighthouse already passing; runtime, attestation chain, billing waterfall, buyer concierge tab |
| 08 | [`08-dual-privacy-network-aware-architecture.md`](./08-dual-privacy-network-aware-architecture.md) | **The new PRD-16**: PrivacyModeRouter (extends `PrivacyMode`), wagmi-chain-id detection, Sui-account detection, manual override, per-mode storage adapter wiring inside `sellerPublishService.ts` |
| 09 | [`09-gstack-15-frame-scoring.md`](./09-gstack-15-frame-scoring.md) | Score the new design across all 15 Garry Tan frames; target ≥42/45 (matches yesterday) and ideally beat it via the new dual-privacy moat |
| 10 | [`10-implementation-plan.md`](./10-implementation-plan.md) | ~60 bite-sized writing-plans tasks in addition to yesterday's ~180; sprint plan; KPIs |
| 11 | [`11-self-review.md`](./11-self-review.md) | Pham's eng-mode review of every claim, plus pre-mortem (Tigers / Paper Tigers / Elephants) and what we explicitly do NOT build |

## Why this is additive (not a replacement)

Yesterday's 2026-06-08 package shipped the marketplace **product layer** (concierge + browse + multi-rail crypto + receipts + reputation). Today's package adds the **identity layer** (sellers vs agents) and the **privacy substrate** (network-aware Fhenix vs Sui-stack). The sub-PRD numbering continues from yesterday: 07–13 stay locked, 14–16 are new, master PRD-06 gets a §10 amendment pointing here.

| Reuse from 2026-06-08 | Status |
|---|---|
| PRD-06 master | base; §10 cross-references this session |
| PRD-07 seller onboarding wizard (Path A/B/C, prompt-manifest YAML schema) | extended in PRD-14 to add seller→agent split |
| PRD-08 buyer concierge | extended in PRD-15 to add `/marketplace/workflow/<slug>` tab |
| PRD-09 registry + verification tiers | extended in PRD-14 with new `sellers` table + `agents.seller_id` FK |
| PRD-10 payment metering (8 rails, multi-author splits, YOPO) | unchanged; workflow already uses it via `paidCallLedger` |
| PRD-11 MCP gateway + receipts | unchanged; workflow receipts already include attestation hash chain |
| PRD-12 reputation + eval harness | unchanged; per-agent reputation gracefully aggregates to seller-level |
| PRD-13 GTM 30/60/90 | augmented in PRD-14 §10 with the seller×agent×workflow milestone targets |

## How to use this session

1. **If you're an engineer onboarded today**, read 00-tldr → 01-context-refresh → 06/07/08 in order. The implementation plan in 10 maps each task to an exact file path under `/Users/phamdat/privacy/fhe-ai-context/`.
2. **If you're a BD partner reviewer (BlockRun, AgentCash, Mysten Labs, Fhenix)**, read 00-tldr + 03 + 04 + 05 to see the competitive frame, then 08 for the dual-privacy moat we want them to co-launch around.
3. **If you're a generalist VC**, read 00-tldr + 02 + 09. The dual-privacy + workflow-agent claim is the only one in this market where we can credibly say "first and only."

## Source pointers

- **OpenX repo:** `/Users/phamdat/privacy/fhe-ai-context/` — 31 surfaces operational (post 2026-06-08 marketplace v1 ship); `docs/PROJECT_CONTEXT.md` is the canonical engineering snapshot.
- **Yesterday's session (verbatim baseline):** [`../2026-06-08-agentcash-blockrun-openx-marketplace/`](../2026-06-08-agentcash-blockrun-openx-marketplace/) — all 16 files.
- **Live primary sources fetched today:** see "Inputs" line at the top.
- **Knowledge bases:** `fhe-ai-context` (KB id `02916669-eef6-4252-b50f-fcca8e390ccb`), `n-payment-source`, `signal-*`, `agentic-market-research`, `agent-skills-research`.

---

*Methodology files referenced — Gstack 15-frame scorecard from `cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`; writing-plans skill at `/Users/phamdat/.kiro/skills/writing-plans/SKILL.md`; create-prd 8-section template at `/Users/phamdat/.kiro/skills/create-prd/SKILL.md`; AutoResearch 8-segment template at `/Users/phamdat/.kiro/skills/autoresearch/SKILL.md`.*
