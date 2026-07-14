# 00 — TL;DR (the AI-native upgrade plan)

**Read time:** 3 minutes.
**Locked sentence at the bottom of this file.**

---

## What is "AI-native" — in one sentence

> An organization is AI-native when **people manage agents, agents read and write to a shared brain, and the brain gets smarter over time** — built out of three primitives (skills, skill chains, brain) and two cron jobs (capture, curate). *Anything else — including "we use ChatGPT a lot" — is AI-curious, not AI-native.*

That's Theo Taba's framework, locked in the [Greg Eisenberg podcast](https://www.youtube.com/watch?v=LztPaNmcWGU) (full transcript ingested into [`_ingest/2026-06-09-www-youtube-com-watch/`](../../../_ingest/2026-06-09-www-youtube-com-watch/)). Detail in [`01-source-of-ai-native-thesis.md`](./01-source-of-ai-native-thesis.md).

## Where we are today

| | n-payment | Kinetic (signal) | OpenX (fhe-ai-context) | bd-team |
|---|---|---|---|---|
| **Skills library** (one md per skill) | Partial — 5 shell skills under `skills/pay-*.sh` | None — content_engine.py is a 71KB monolith | Partial — `packages/openx-mcp` has 8 MCP tools, no human-readable skill md | None — every Substack draft is hand-crafted |
| **Skill chains** (sequential firing) | None — `fetchWithPayment` is one flat call, not a chain of named skills | Partial — `content_engine.py` runs a 5-stage pipeline (harvest→analyze→narrate→visual→assemble) but the stages are private functions, not declared as skills | **Yes** — `services/workflowRunner.ts` runs DAG workflows, `smoke-marketing-workflow.ts` is a 7-step skill chain in production ($0.90/run, 7 attestations, <90s) | None |
| **Brain** (folder tree, agent-readable) | None | None — only `product_context.md` (34KB single file) | Partial — `docs/PROJECT_CONTEXT.md` (25KB) + per-tier MemWal namespace, but no per-agent brain folder | **Yes** — `bd-team/research/<topic>/<date-slug>/` is exactly Theo's brain shape; we just haven't named it that |
| **Capture cron** (hourly ingest) | None | None — daily card_gen, but nothing reading our own ops surface | None | None — every YouTube/PDF/URL ingested manually via `~/.brain-skill/bin/brain-skill ingest` |
| **Curate cron** (librarian) | None | None | None | None |
| **Autonomy ladder placement** (out of 4) | **2** — chat + approve | **2-3** — auto-cards generate but human approves swipe / payment | **3** — workflows run autonomously once published; human only writes the manifest | **2** — every research session is approve-approve-approve |

The pattern is: **bd-team already has the brain shape — three years of session-folders is exactly what Theo described.** None of the products do. Each product owns one missing slice and the upgrade is to install the *same shape* across all four.

## The locked one-liner

> **Skills + Skill Chains + Brain. Three primitives that turn ChatGPT-using teams into AI-native organisms. We own three products plus the BD shop; we own all three primitives partway already; closing the gap is a 30-day sprint that 4× compounds because every product feeds every other one — and bd-team's brain compounds with each product brain because every PRD it writes is itself a skill the product brain can call.**

## The 7 things to know

1. **The framework** — three layers (people / agents / context); five capabilities (skills, skill chains, brain, capture cron, curate cron); four autonomy levels (chat → approve → auto-edit → full-autonomy). One source of truth: Theo's transcript. See [`01-source-of-ai-native-thesis.md`](./01-source-of-ai-native-thesis.md).
2. **The killer quote (Demis Hassabis at Google IO 2026):** *"Running 100 miles an hour in the wrong direction is worse than standing still."* The AI-native unlock is **Speed × Signal** — ship fast and let real customer feedback shape what you ship. [Capture + Curate] cron is the Signal half. [Skills + Skill Chains + Brain] is the Speed half.
3. **Three demo workflows Theo showed (each one ≤5 minutes end-to-end):**
   - **Proposal-from-prospect** — 3-skill chain: microsite + copy + QA → Slack ping. Today: a sales proposal that used to take 3 days now takes 4 minutes.
   - **Prototype + usability test** — 5-skill chain: hypothesis → build → test → synthesize → V2 plan. Today: a Spotify-style prototype + 50-user usability test in 10 minutes.
   - **Capture / curate / brain** — hourly cron → librarian agent → folder tree. Today: every email/Slack/meeting is auto-filed into a folder structure agents can walk.
4. **Per-product upgrade thesis (one sentence each):**
   - **n-payment** — every shell skill in `skills/pay-*.sh` becomes a one-md SKILL file; PayRouter v3+v4 corridor logic becomes a *named skill chain* (selectAsset → bridgeIfNeeded → settleProof → recordReceipt); idle-balance Aave-yield + treasury-rebalance become an autonomous self-funding loop demonstrating autonomy level 4. Detail in [`05`](./05-n-payment-ai-native-upgrade.md).
   - **Kinetic** — the 5-stage `content_engine.py` pipeline becomes 5 named skills + 1 skill chain; every swipe + paid-API call writes to a `kinetic-brain/` folder; the `agent_engine.py` 5-agent debate becomes a published skill that any agent can buy. Detail in [`06`](./06-kinetic-ai-native-upgrade.md).
   - **OpenX** — the workflow-listing surface (PRD-15, already shipped) is *Theo's skill-chain primitive packaged for sale*. Add 6 templates to the skill catalog (sales-proposal, usability-test, capture-curate, market-intel-scan, grant-draft, content-plan); ship a "buy-someone-else's-brain" tier. Detail in [`07`](./07-openx-ai-native-upgrade.md).
   - **bd-team** — install `bd-team/_brain/` (capture inbox, curated daily file, tools registry, customers tab). Stop hand-typing PRDs; trigger the proposal/prototype/usability-test skill chains on every BD signal. Detail in [`08`](./08-cross-product-and-bd-team-meta.md).
5. **Gstack score: 43/45 cross-product.** Top frames: F1 cash flow (the brain compounds for free; capture cron costs ~$2/day), F3 only-X (no agentic-payment SDK + no agent marketplace + no DeFi-agentic-prediction app has the Theo Taba primitive stack today), F6 reflexive loop (every product brain feeds every other product brain), F8 burden-of-proof inverted (we ship Day 30; everyone else is on autonomy level 2), F11 convenience moat (one chat-message triggers a 5-skill chain), F12 composability (Kinetic verdict triggers n-payment treasury-rebalance which writes a brain note OpenX agents can buy). Per-product scores in [`04`](./04-gstack-15-frame-applied.md).
6. **30/60/90 anchors.**
   - **Day 30** — every product (3 products + bd-team) has a `./_brain/` folder + 3 published `.md` skills + 1 working skill chain + capture cron running on Vercel.
   - **Day 60** — first paying customer of an OpenX skill chain ($5K MRR target); first autonomous n-payment minor release written entirely by the brain (Pham reviews the PR, doesn't write it); first Kinetic content card produced end-to-end without human review.
   - **Day 90** — bd-team writes 3 Substack drafts/week via the brain (Pham reviews + posts); OpenX has 10 skill-chain workflows live with $5K/mo combined recurring; n-payment v0.25 ships from a fully autonomous loop. Substack #5 *"How we made our 4-product solo-operator stack AI-native in 30 days"* publishes Mon Jul 6.
7. **The Gstack reframe of the 18-month window.** Dan Martell said the 18-month window per the 2026-06-07 session — those who go AI-native first will lap the rest. Theo's framework is the *how*. The 30-day upgrade in this session is the *receipts.* Substack #5 is the *moat extension* — every reader sees we've already done it; every prospect sees we run it on themselves.

## What ships in this session (the deliverable)

10 markdown files (this README + 00 + 9 content files) totalling ~1 800 lines of dense, source-grounded synthesis. No new code. The code lands in product repos starting Day 1 of the rollout per [`09-30-60-90-action-plan.md`](./09-30-60-90-action-plan.md).

The 9-day sprint after Substack #4 publishes (Mon Jul 6) is reserved for the *first round of skill chains* per product. By Mon Jul 13 every product has a working brain and 1 skill chain in production.
