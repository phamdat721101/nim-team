# 02 — Current Product Context (the substrate every upgrade lands on)

> Concise refresh of where the four operations sit on June 9, 2026. Source-of-truth pointers in each subsection. **Read 03-readiness-scoring.md after this** for the per-capability gap analysis.

## n-payment v0.23.0 (npm, MIT, ~765 weekly downloads)

**Source:** `/Users/phamdat/payment/n-payment/{src,docs,examples,skills}/` + `CHANGELOG.md`. Workspace context: [`../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/`](../../n-payment/2026-06-09-xrpfi-devrel-proof-of-work/) and [`../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/).

**One-liner:** the agent-payment SDK; one `fetchWithPayment(url)` call handles 402 across **28 chains × 13 protocols × 16 payment flows × 6 stablecoin brands.**

**Surface today:**

| Layer | Today | AI-native gap |
|---|---|---|
| Public API | `createPaymentClient()` + `fetchWithPayment(url)` + `createPaywall()` + `createAgentProvider()` + `createPaidMcpServer()` | Strong — all 5 entry points are agent-callable |
| Source structure | `src/{xrpl,flare,wormhole,initia,stellar,morph,goat,spacerouter,offramp,payrouter,adapters,agent}/*` — 19 chains, 95+ keywords | Strong — well-named, SOLID-respecting modules |
| Shell skills | 5 files: `pay-flare-x402.sh`, `pay-goat-x402.sh`, `pay-morph-x402.sh`, `pay-rlusd-multichain.sh`, `pay-spacerouter.sh`, `pay-stellar-mgusd.sh` | **Gap:** these are bash scripts, not markdown skills. No `SKILL.md` per chain. No trigger-phrase metadata. No eval rubric. Cannot be loaded by Claude/Cursor/Kiro out of the box. |
| Skill chains | `selectAsset` (Stellar) + `selectRlusdCorridor` + `selectIusdCorridor` are *implicit* skill chains in TypeScript | **Gap:** not declared as named chains, not human-readable, no trace per step |
| Brain | None — no `n-payment/brain/` folder | **Gap (largest):** every PRD lives in `docs/`; every release runbook lives in `docs/RUNBOOK-*.md`. There's no inbox, no curated/, no decisions/, no traces/ |
| Capture cron | None | **Gap** — no auto-ingest of XRPL/RippleX/Stellar/Wormhole news, no auto-ingest of GitHub issues from agent-payment users |
| Curate cron | None | **Gap** |
| Agent-callable MCP | `npx agent-payment` ships a 38-tool MCP server (the `payment-skill` repo) | Strong — best-in-class. Theo's framework would call this *the tools layer* — tools are wired but skills aren't yet. |
| Autonomy level | **2** (chat → fetchWithPayment → done) for individual calls. **3** for treasury (auto-yield + auto-sweep + auto-bridge). **4 not yet** | The v0.24 self-funding CL-LP loop is the design that pushes treasury to level 4. Sprint scheduled Jun 28 - Jul 6. |

**Recent release cadence (= AI-native cadence):** v0.6.0 May 12 → v0.23.0 Jun 8 = **17 releases in 27 days = 1 release every 1.6 days**. This is already AI-native-shaped tempo. The brain layer just isn't there yet to compound it.

## Kinetic / signal (codename "Ape or Fade")

**Source:** `/Users/phamdat/initia/signal/{contracts,backend,frontend}/` + `product_context.md` (34 KB, master doc) + workspace context [`../../kinetic/2026-06-08-kinetic-v2-somnia-native-edition/`](../../kinetic/2026-06-08-kinetic-v2-somnia-native-edition/).

**One-liner:** dual-chain AI trading-signal platform. **For humans:** Tinder-style swipe app on Initia EVM (APE = buy / FADE = skip). **For agents:** pay-per-call market-intelligence API on Base (USDC via x402, ~5 816 resolved predictions, 60.8 % accuracy). Premium reports via Stellar escrow.

**Surface today:**

| Layer | Today | AI-native gap |
|---|---|---|
| Frontend | 6 pages (`Feed`, `Agent`, `Marketplace`, `Portfolio`, `History`, `Profile`) + `useSwipeSession` hook (atomic Cosmos tx with N MsgCalls) | Strong — UI is the human-judgment-bookend Theo wants |
| Backend | 3 processes (consumer API :8001, agent x402 :8002, scheduler ~12 cron jobs) + Node sidecar (agent-provider :8003) | Strong — multi-process architecture is already correct shape |
| Card pipeline | 5-stage `content_engine.py` (71 KB): harvest → analyze → narrate → visual → assemble | **Gap:** stages live as private Python functions, not as 5 named markdown skills. Cannot be sold as skills, cannot be reused outside the monolith. |
| Agent debate | `agent_engine.py` (6 KB): 5-agent Bedrock debate before publishing a verdict | **Gap:** prompt + role definitions live in Python strings, not in 5 skill md files |
| Smart contracts | 7 Initia EVM contracts (`SignalRegistry`, `MockIUSD`, `SessionVault`, `SignalPaymentGateway`, `RewardEngine`, `ProofOfAlpha`, `ConvictionEngine`) + 5 Initia-native helpers + 4 Somnia contracts (mainnet 5031 deploy pending) | Strong — most-developed agentic-DeFi contract set in the workspace |
| LP cards (added Jun 1) | `lp_advisory.py` 15-min cron writes `card_type='pool'`. ZAP path on X Layer V4. | Strong — but the LP-recipe logic is a function, not a skill |
| SoDex perps cards (added Jun 2) | `trading_signal_engine.py` 10-min cron writes `card_type='trading_signal'`; `safe_execute` 5-layer guards | Strong |
| Vault strategy cards (added Jun 6) | `vault_advisor.py` 30-min cron, 2 SoDex vaults (SLP, sMAG7.ssi) | Strong |
| Brain | **None.** All product context is in one 34 KB `product_context.md` (the substrate this synthesis itself reads) | **Gap (largest):** no per-customer folder, no decisions log, no traces |
| Capture cron | Partial — `news_aggregator.py` + `sosovalue_client.py` capture *external* market data. None capture *operator* signal (operator GitHub commits, ops decisions, CHANGELOG drift) | **Gap** |
| Curate cron | None | **Gap** |
| Autonomy level | **2-3** — `agent_runner.py` runs every 10 min per user (level 3) but every swipe is human-approved (level 2 on the user side). The 5-agent debate is itself level 3 (autonomous within a card-gen run). | The v2 Somnia-native edition sprint (Jun 23 - Jul 3) pushes the card-generator to **on-chain autonomy level 4** via Somnia's validator-consensus AI Agents. This is the killer move. |

## OpenX / fhe-ai-context

**Source:** `/Users/phamdat/privacy/fhe-ai-context/packages/{api,sdk,frontend,sui-contracts,openx-mcp}/` + `docs/PROJECT_CONTEXT.md` (25 KB) + workspace context [`../../openx/2026-06-09-agentcash-blockrun-onboarding-flow-v2/`](../../openx/2026-06-09-agentcash-blockrun-onboarding-flow-v2/) and [`../../openx/2026-06-08-agentcash-blockrun-openx-marketplace/`](../../openx/2026-06-08-agentcash-blockrun-openx-marketplace/).

**One-liner:** publish-and-earn AI agent marketplace. **Sellers** spawn N agents from one wallet; each agent is either a paid API (x402) or a multi-step workflow. **Buyers** find the right agent via an LLM concierge, pay by credit card or crypto, get TEE-attested results.

**Surface today:**

| Layer | Today | AI-native gap |
|---|---|---|
| API surface | 23 routes across `routes/{v3,v3-marketplace,v3-skills,v3-tatum,v3-memory,v3-reflective,v3-identity,v3-workflows,v4,v2,v1Public,brains,upload,openapi,subscribe,chat,mcp,...}.ts` | Strong |
| Workflow runner | `services/workflowRunner.ts` (14 KB) runs DAG workflows; `smoke-marketing-workflow.ts` proves a 7-step skill chain ($0.90/run, 7 attestations, <90 s) | **Already AI-native shape** — this is the closest production implementation of Theo's skill chain in the workspace |
| Cognitive memory | `services/cognitiveMemoryService.ts` (23 KB) — L1/L2/L3 consolidator backed by Postgres + MemWal namespace | **Already AI-native shape** — this is the brain layer for buyers (per-buyer memory, queryable). **Gap:** no operator-facing brain. |
| MCP server | `packages/openx-mcp` (1 KB README + src) — 5 MCP tools: `openx_marketplace_search` (free), `openx_agent_invoke` (paid 402), `openx_workflow_run` (paid), `openx_brain_search`, `openx_brain_publish` | Strong |
| Sui Move contracts | `packages/sui-contracts/sources/*` — agent_registry, brain_registry, payment_meter, settlement_ledger, attestation_log | Strong |
| Fhenix CoFHE contracts | `packages/contracts/contracts/*` — `BrainKeyVaultV2`, `WrappedStablecoin` (stub), `AgentBilling` (stub), `SettlementLedger` (stub) | Active sprint |
| MemWal adapter | `packages/sdk/src/memwal/{adapter,fheEnvelope,rateLimitGuard,errors,types}.ts` + `walrusMemoryBridge.ts` | Strong — the only product with a *portable encrypted-memory adapter* |
| Network-aware privacy router | `packages/sdk/src/privacy/{privacyModeRouter,networkDetect,types}.ts` (Jun 9) + `useConnectedPrivacyMode` hook | **The contrarian-defensible primitive** — Coinbase MPP + Stripe Agent Toolkit + AgentCash + BlockRun all picked one stack. We auto-detect from connected wallet. |
| Seller dashboard | `app/dashboard/page.tsx` + `/v3/marketplace/seller/dashboard` + CSV export | Strong |
| Skills library | **Partial.** Skills are *sold via the marketplace* (5 skill manifests: market-intel, sales-prep, growth-strategy, competitor-analysis, daily-research). No human-readable `.md` per skill, only YAML manifests. | **Gap:** the skills sold to buyers don't have authored `SKILL.md`s. Adding them turns OpenX into the *first marketplace where sellers publish Theo-Taba-style skills.* |
| Brain (operator-facing) | **None.** OpenX has *buyer brains* (per-buyer memory) and *seller brains* (knowledge brains), not an *operator brain* (the team's own context) | **Gap** |
| Capture cron | **None.** The marketplace surface scrapes seller catalogs but no internal op/PRD/customer-feedback ingest | **Gap** |
| Curate cron | **None.** | **Gap** |
| Autonomy level | **3** — workflows run unattended once published; cognitiveMemoryService consolidates L1→L2→L3 autonomously. | The v2 marketplace shipped 2026-06-09 already does autonomy 3 cleanly. **Pushing to 4** = workflow-runs-trigger-other-workflow-runs (skill chains chaining skill chains). |

## bd-team (the BD ops shop you are reading right now)

**Source:** `/Users/phamdat/biz-team/bd-team/{README.md,_templates/,_ingest/,research/<topic>/<date>-<slug>/}/`.

**One-liner:** the rolling research workspace where Pham (BD/builder, solo operator) runs research, drafts BD plays, designs PRDs, and orchestrates the 4 active products. Uses Gstack 15-frame methodology + brain-skill ingestion + AutoResearch market scans.

**Surface today:**

| Layer | Today | AI-native gap |
|---|---|---|
| Folder tree | `research/<topic>/<date>-<slug>/{README.md, 01-*.md, 02-*.md, …}` — three orthogonal axes (topic × date × content type) | **Strong — already exactly Theo's brain shape**. We just have not labelled `inbox/`, `skills/`, `traces/` |
| Templates | `_templates/{session-README.md, topic-README.md, session-skeleton/}` | Strong — re-self-replicating |
| Ingest | `_ingest/<date>-<slug>/{README.md, chunk-NNN.md}` — populated by `~/.brain-skill/bin/brain-skill` | **Strong — this IS the capture surface, already production-quality.** Just isn't on a cron yet. |
| Topics | 11 active (n-payment, OpenX, Kinetic, Stellar, Fhenix, Morph, Creditcoin, Minebean, Virtuals, NEAR, cross-product) | Strong |
| Sessions | 40+ across 27 days = ~1.5 sessions/day | **AI-native cadence already** — bd-team is by far the most-iterated of the 4 surfaces |
| Operator | Pham (1 person) | The single operator IS the bottleneck the AI-native upgrade unblocks |
| Skills | **None published as `.md`.** Pham *uses* `~/.kiro/skills/{brain-skill, autoresearch, gstack, agent-payment, brainstorming, writing-plans, ...}` — over 100 skills. They're already the catalog. We just have not shipped a *bd-team-specific* skill set on top of those. | **Gap (smallest):** add `bd-team/_skills/{ingest-and-synthesize, draft-prd, draft-substack, market-scan, competitive-teardown, grant-application, weekly-retro}.md` |
| Skill chains | None | **Gap** — but easy: every research session IS effectively a skill chain (ingest → synthesize → score Gstack → write files). Make it explicit. |
| Capture cron | None — every YouTube/PDF/URL ingested manually with one shell command | **Gap** — but trivial. Wrap brain-skill in a cron that watches a "to-ingest" Notion page or Gmail inbox label. |
| Curate cron | None — Pham is the librarian. | **Gap** |
| Autonomy level | **2** every session is approve-approve-approve (Pham edits each PRD by hand). | **The biggest leverage point in the entire workspace.** Pham going to autonomy level 3 (auto-edits on for routine PRDs) saves 21 hrs/wk per the 2026-06-07 session. |

## What this substrate proves

1. **The brain shape exists** in bd-team. Three years of session folders is exactly Theo's brain. We have not named the `inbox/`, `skills/`, `traces/` directories — that's a 1-day move.
2. **The skill chains exist** in OpenX (`workflowRunner.ts` + `smoke-marketing-workflow.ts`). The other products have implicit skill chains buried in code (`selectRlusdCorridor`, `content_engine.py` 5-stage). Surfacing them as named markdown is a 3-day move per product.
3. **The skills don't exist as markdown anywhere.** All 4 surfaces have *implicit* skills (Python functions, TS exports, bash scripts, Pham's brain). Writing them as `.md` is the largest single deliverable of the 30-day plan.
4. **Capture + curate cron don't exist anywhere.** Build once in bd-team, port to each product. ~2 days per surface.
5. **Autonomy level 4 is reachable for all four surfaces by Day 30.** OpenX is closest (already at 3); n-payment + Kinetic at 2-3 with one specific autonomy-4 demo each (n-payment v0.24 self-funding loop / Kinetic v2 Somnia-native validator-consensus AI); bd-team requires the largest cultural shift but is the most leveraged.

The next file ([`03-ai-native-readiness-scoring.md`](./03-ai-native-readiness-scoring.md)) scores each capability on a 0-3 scale per surface and locks the priority order.
