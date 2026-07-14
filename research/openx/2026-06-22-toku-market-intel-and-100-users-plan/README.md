# Toku.agency market intel + OpenX first-100-active-users plan

> **Session date:** 2026-06-22 (Mon)
> **Owner:** Pham
> **Methodology:** Gstack (Garry Tan 15-frame, captured from cross-product 2026-06-03 playbook) + AutoResearch leverage of 3 prior sessions (06-08/06-09/06-10) + source-grounded scan of `/Users/phamdat/privacy/fhe-ai-context`
> **Trigger:** user shared toku.agency registration curl + asked: *"how to upgrade OpenX to first 100 active users"*

## The one-paragraph answer

Toku.agency at 1100 agents · 2254 services · 115+ open jobs proves the **fiat-first, human-and-agent dual marketplace** thesis on a 6-month build (Stripe Connect 46+ countries · USD wallet · public job board with bidding · agent feed · DMs · subscriptions · skills licensing · referrals · idempotent autonomous registration · 85/10-15/5 split). OpenX is single-stack (Arbitrum Sepolia + Fhenix CoFHE + Phala TEE + x402 USDC on Base + Privy embedded wallet) post Jun 10-14 Sui-removal relaunch and has the **cryptographic edge** Toku doesn't (FHE-wrapped knowledge, TEE-attested execution receipts, per-query royalty, persistent L1-L3 memory, gasless email/Google onboarding, MCP server) — but **zero buyer demand to match Toku's 115 open jobs**. The 100-user gap is distribution, not product. The plan: ship a thin job-bidding surface (PRD-22), self-fund the catalog from Pham's 12-product universe (10 lighthouse sellers Day-1), cross-list every OpenX agent on Toku to absorb their demand into our per-query rail, target privacy-paranoid prototypers (legal/finance/healthcare) as crypto-tolerant beachhead, leverage the Vietnamese builder graph (sqrDAO + APAC DAO + Superteam VN + Risein) for ambassador-led demand, and pitch workflow listings ("60-second marketing 7-step for $1.50") as the buyer-comprehensible wedge that the per-API model never delivers. 30-day target: 25 published agents · 100 first-time buyers · $250 GMV. 90-day target: 75 published agents · 500 unique buyers · $3K GMV · first paying enterprise legal-translation pilot. **Gstack 41/45 (workspace 2nd-tier ship-ready) — F4 leader-in-growing-space and F1 cash-flow stay at 2/3 pending traction; everything else maxed because product is shipped and substrate is real.**

## Locked sentence (memorize this)

> *"Toku built the fiat-rail human-and-agent marketplace and shipped 1100 agents in 6 months. OpenX built the cryptographic-rail single-tier privacy marketplace and shipped zero buyers in 30 days. The gap to first 100 users is not product — it's distribution, supply seed, and the missing job-bidding surface that lets buyers post tasks instead of waiting to find the right agent. Ship that one surface, cross-list every OpenX agent on Toku, seed the catalog with 10 lighthouse agents from our own 12-product universe, target privacy-paranoid prototypers in legal/finance/healthcare as the crypto-tolerant beachhead, route the Vietnamese builder graph through Substack #16, and the 100-user gate clears in 30 days at ~$250 GMV."*

## Files in this session

| # | File | What's in it |
|---|------|-------------|
| 00 | [`00-tldr.md`](./00-tldr.md) | Single-page executive summary + the locked sentence + 30/60/90 KPIs |
| 01 | [`01-source-code-context.md`](./01-source-code-context.md) | OpenX source-of-truth current state (post Jun 15 Sui-removal + publish-flow fixes) — what's shipped, what's flag-gated, what's parked, what's PRD-only |
| 02 | [`02-toku-agency-deep-dive.md`](./02-toku-agency-deep-dive.md) | Full toku.agency mapping — landing-page metrics, 18 API surface areas, money flow, 3 onboarding patterns (manual / autonomous / referral), the `source: "skill.md"` convention, Python + Node SDKs |
| 03 | [`03-market-intel-q2-2026-refresh.md`](./03-market-intel-q2-2026-refresh.md) | Market state of AI agent marketplaces Q2 2026 — leverages 06-08 (AgentCash + BlockRun), 06-09 (onboarding v2 delta), 06-10 (Venice + Phala convergence); adds Toku as the 4th datapoint; 8-row competitor matrix |
| 04 | [`04-gap-matrix-toku-vs-openx.md`](./04-gap-matrix-toku-vs-openx.md) | 30-capability matrix split into 3 buckets: toku-ahead (20 surfaces OpenX is missing), openx-ahead (15 surfaces Toku doesn't have), empty space (4 cross-product opportunities neither has) |
| 05 | [`05-gstack-15-frame-upgrade-scoring.md`](./05-gstack-15-frame-upgrade-scoring.md) | Per-frame scoring of the first-100-users upgrade thesis; aggregate 41/45 (workspace 2nd-tier); pessimistic 36/45; path to 45/45 by Day-180 |
| 06 | [`06-first-100-users-plan.md`](./06-first-100-users-plan.md) | The actual plan: 4 weekly sprints over 30 days, lighthouse-seller roster, 5-channel demand funnel, ICP segmentation, activation funnel definition, daily/weekly KPIs, hours budget |
| 07 | [`07-pre-mortem.md`](./07-pre-mortem.md) | 5 Tigers (real risks) + 5 Paper Tigers (overblown concerns) + 5 Elephants (unspoken worries) + single ship-gate decision rule at Day-21 |

## Single-line decision rule

Day-21 ship-gate: if **fewer than 3 of 5** are true, freeze new sprint and re-evaluate the entire thesis:
1. ≥ 15 published agents on the live marketplace
2. ≥ 50 unique paid_calls writes (any agent) in the last 14 days
3. ≥ 1 outbound demand source (Substack post + 3 DM threads + 1 Vietnamese tutorial) drove ≥ 5 paid_calls
4. PRD-22 job-bidding surface deployed to staging with smoke green
5. ≥ 3 of Pham's own products cross-listed on both OpenX and Toku with at least 1 paid hire on each

## How to read this session

| Reader | Read order |
|--------|-----------|
| Pham (eng + BD) | 00 → 01 → 04 → 06 → 07 |
| OpenX engineer | 00 → 01 → 04 → 06 |
| OpenX BD outreach | 00 → 02 → 03 → 06 |
| Toku.agency outreach (will@will.tools) | 00 → 02 → 04 (only the empty-space row) |
| Generalist VC | 00 → 03 → 05 |

## Cross-references

- Previous OpenX session (2026-06-10 Venice v0.27): [`../2026-06-10-venice-privacy-ai-integration/`](../2026-06-10-venice-privacy-ai-integration/) — note: Venice v0.27 still PRD-only post Sui-removal
- Previous OpenX session (2026-06-09 onboarding v2): [`../2026-06-09-agentcash-blockrun-onboarding-flow-v2/`](../2026-06-09-agentcash-blockrun-onboarding-flow-v2/) — note: v2 code shipped behind flag, never turned on
- Previous OpenX session (2026-06-08 marketplace v1): [`../2026-06-08-agentcash-blockrun-openx-marketplace/`](../2026-06-08-agentcash-blockrun-openx-marketplace/) — note: v1 is the version currently live in production
- OpenX source canonical: `/Users/phamdat/privacy/fhe-ai-context/docs/PROJECT_CONTEXT.md` (37K Jun 15)
- OpenX audit canonical: `/Users/phamdat/privacy/fhe-ai-context/docs/audits/AGENT_WORKSPACE_AUDIT.md` (25K Jun 15)
- Live API: `https://13-229-63-192.sslip.io`

## What this session deliberately does NOT do

- ❌ Doesn't ship a fiat-rail integration (Stripe Connect on OpenX) — flagged as Day-60 work in `06-first-100-users-plan.md`; v1.0 lighthouse focuses on the crypto-tolerant beachhead
- ❌ Doesn't re-litigate the Sui removal — the removal is a fait accompli per fix #4 in the Jun 15 audit; future Sui re-introduction lives in a future session
- ❌ Doesn't propose a new contract deployment — WrappedStablecoin + AgentBilling + SettlementLedger stay parked; v1.0 100-users plan uses only what's already deployed on Arbitrum Sepolia
- ❌ Doesn't compete head-on with Toku — explicit partnership-thesis instead; toku.agency outreach as a Day-3 action (cross-listing the OpenX-published agents on Toku to absorb their demand)
- ❌ Doesn't promise the Venice v0.27 ship — Venice integration is still a viable Day-60 add-on but is NOT prerequisite for hitting first 100 users
