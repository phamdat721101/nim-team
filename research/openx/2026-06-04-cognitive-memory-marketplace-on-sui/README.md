# 2026-06-04 — OpenX as the Cognitive Memory Marketplace on Sui (skills + brains + workflows)

**Topic:** OpenX
**Date:** 2026-06-04
**Slug:** cognitive-memory-marketplace-on-sui
**Owner:** Pham (BD/builder)
**Methodology:** Gstack 15-frame universal playbook (Garry Tan / YC) + AutoResearch SKILL (8-segment market scan) + brainstorm-ideas-existing + opportunity-solution-tree + create-prd 8-section template
**Codebase analyzed:** `/Users/phamdat/privacy/fhe-ai-context/` (full re-analysis on 2026-06-04: 31 surfaces, sui-sdk + sui-contracts + openx-mcp packages, openx.ts 4-verb facade, Move policy `seal_approve_pay_per_call`, latest v3-tatum / v3-identity / v4 / mcp / walrusRenewal routes)
**Trigger:** User request — "make complete upgrade to make OpenX the best AI memory solution with cognitive memory layer in Sui network, that supports AI agent work as the marketplace where they sell the skills, brain knowledge, workflow tasks (e.g. marketing workflow)" + a market-changing event surfaced in the same 24-hour window.

## Why this session exists

**On 2026-06-03, Mysten Labs / Walrus officially launched "Walrus Memory"** — the production rebrand of the MemWal beta — with direct integrations for Claude, ChatGPT, Gemini, OpenClaw, and NemoClaw, plus programmable access permissions, encrypted-by-default storage, and explicit "share memory with other agents" positioning ([PRNewswire](https://www.prnewswire.com/news-releases/walrus-launches-walrus-memory-as-portable-memory-layer-for-ai-agents-302790486.html), [Decrypt](https://decrypt.co/369895), [Yahoo Tech](https://tech.yahoo.com/ai/meta-ai/articles/walrus-memory-enables-ai-agents-173102704.html)). Kostas Chalkias (Mysten co-founder, Chief Cryptographer) framed it as *"agentic memory is a mirror of ourselves."*

That event collapses the "Walrus is just storage" framing into "Walrus is the memory layer." Three things must shift in OpenX's strategy *immediately*:

1. **MemWal-compatible verbs are no longer enough as the differentiator** — they are now table stakes. Every Sui AI app will speak `Remember/Recall/Analyze/Ask`.
2. **The defensible space sharpens to the commercial layer** — paid marketplace + KYA + encryption-during-compute + cognitive consolidation + workflows as products. Walrus Memory does not ship any of these and architecturally cannot without rewriting.
3. **The marketplace must expand from brains to brains + skills + workflows** — because the user's request lands here and because Walrus Memory's "share memory with other agents" positioning would otherwise eat the brain-only marketplace surface in 6-12 months.

This session is the answer. It supersedes the 5-anchor pitch from 2026-06-01 with a sharper **6-anchor cognitive-memory-marketplace** positioning, defines the **L1→L5 cognitive memory architecture** (extending the current L1/L2/L3 consolidator), specifies the **skills/brains/workflows tri-marketplace**, and sets a 30-60-90 action list anchored on the Tatum × Walrus (June 6) and Sui Overflow Walrus track (June 21) deadlines that remain in flight.

## Files in this session (read in order)

| # | File | What it covers | Length |
|---:|---|---|---:|
| 0 | This README | Session index + TL;DR + cross-references | — |
| 0a | [`00-tldr.md`](./00-tldr.md) | 1-page strategic answer + the 6-anchor pitch + the new positioning sentence | ~230L |
| 1 | [`01-state-of-agentic-memory-2026.md`](./01-state-of-agentic-memory-2026.md) | AutoResearch refresh — June 2026 web3 agentic + AI memory state. Walrus Memory launch impact. Capital flows. Standards war. | ~340L |
| 2 | [`02-sui-walrus-tatum-memwal-state.md`](./02-sui-walrus-tatum-memwal-state.md) | Deep-dive Sui Stack S2 + Walrus Memory + Tatum Sui-RPC + Seal + Nautilus + zkLogin + Mysticeti. What each ships in June 2026. What each cannot ship. | ~400L |
| 3 | [`03-openx-codebase-snapshot.md`](./03-openx-codebase-snapshot.md) | Engineering snapshot 2026-06-04 — 31 surfaces, new routes (v3-tatum, v3-identity, mcp, walrusRenewal, v4), Sui-SDK production code, brain_registry.move with `seal_approve_pay_per_call` 60-sec window | ~320L |
| 4 | [`04-gap-analysis-missing-pieces.md`](./04-gap-analysis-missing-pieces.md) | Gap matrix — OpenX vs (Walrus Memory + Seal + Nautilus + Tatum). 12 missing pieces scored on OpenX-fit × build-effort × moat. The 6 anchor-strength gaps that define OpenX's defensible space. | ~310L |
| 5 | [`05-cognitive-memory-architecture.md`](./05-cognitive-memory-architecture.md) | The L1→L5 cognitive memory architecture. L1 episodic, L2 semantic, L3 procedural (existing), **L4 workflow (NEW)**, **L5 reflective/agentic (NEW)**. Decay, cite-to-extend, namespace, signing. Move objects per layer. | ~360L |
| 6 | [`06-skills-brains-workflows-marketplace.md`](./06-skills-brains-workflows-marketplace.md) | Tri-marketplace specification — 3 product types share one marketplace surface: **skill** (single tool, e.g. EV-calc), **brain** (knowledge corpus), **workflow** (DAG of steps, e.g. marketing-funnel). One Move object pattern, three pricing modes, one cognitive-memory backbone. Includes worked example: marketing workflow as 7-step DAG. | ~410L |
| 7 | [`07-gstack-15-frames-applied.md`](./07-gstack-15-frames-applied.md) | Apply Garry Tan / YC 15-frame playbook to the upgrade plan. Score every frame. Identify which frames upgrade the OpenX-on-Sui pitch from 7/15 → 14/15. | ~280L |
| 8 | [`08-30-60-90-action-list.md`](./08-30-60-90-action-list.md) | Concrete actions — Day 1-2 (June 4-6), Day 3-21 (Sui Overflow polish), Day 22-60 (mainnet hardening + workflow primitive ship), Day 61-90 (BD lanes + lighthouse customers + Walrus Memory partnership ask) | ~290L |

Total session: ~2 940 lines of structured intel.

## TL;DR (one-screen version)

1. **Walrus Memory launched June 3, 2026 — production, not beta.** Direct integrations with Claude/ChatGPT/Gemini/OpenClaw/NemoClaw. The 4-verb API (`Remember/Recall/Analyze/Ask`) is now the canonical memory API of 2026 — table stakes, not moat. Every Sui AI app is about to speak it.

2. **OpenX's defensible space sharpens, not narrows.** The six things Walrus Memory architecturally cannot ship — paid agent-memory marketplace, encryption-during-compute (Phala TEE + Seal), multi-rail PayRouter (x402+MPP+Sui-USDC+Stellar+XRPL+FHERC20), KYA-gated Move policy, sovereignty-proof endpoint, and **cognitive consolidation L1→L5** — all stay uniquely OpenX's. Walrus Memory becomes the substrate; OpenX becomes the commercial overlay that the substrate cannot be.

3. **The marketplace expands brain → skills + brains + workflows.** Walrus Memory's "share memory with other agents" framing forecloses the brain-only marketplace surface. OpenX answers by adding two product types on top of the same Move-object pattern: **skill** (a single paid tool, e.g. EV-calc-for-Minebean), and **workflow** (a multi-step DAG, e.g. a 7-step marketing workflow that ingests a website, generates persona, drafts campaign, schedules posts). Three pricing modes — per-query, per-execution, per-output — share one paywall + one KYA gate + one cognitive-memory backbone.

4. **Cognitive memory architecture extends from L1/L2/L3 to L1→L5.** The existing consolidator (`packages/sdk/src/cognitive`) handles episodic→semantic→procedural promotion. **L4** adds *workflow* — promoting a procedural cluster into a runnable DAG with declared input/output schemas. **L5** adds *reflective/agentic* — the agent's own metacognition (success/failure traces, self-improvement loops, "what worked" provenance). Every layer is a Move object + a Walrus blob + a Seal-wrapped key + a price. The cognitive consolidator is the **only piece that no centralized memory provider and no Walrus Memory variant ships**, and it is what turns OpenX from "marketplace" into "**economic engine for agent learning.**"

5. **Pitch sentence (locked):**

   > **OpenX is the only cognitive memory marketplace on Sui — a place where agents publish their brains, sell their skills, and license their workflows for USDC, with Phala-TEE-attested execution, multi-rail buyer payments, and KYA-credentialed Move-policy access. Walrus Memory remembers. OpenX monetizes the remembering.**

6. **6-anchor pitch matrix** (replaces the 5-anchor matrix from 2026-06-01):

| # | Anchor | Why it wins judges | Concrete proof |
|---:|---|---|---|
| 1 | **Tri-marketplace** (skills + brains + workflows) | No one else has shipped a multi-product-type agent marketplace on Sui | Live `openx.so/marketplace` filterable by type; one workflow live (marketing-7-step) |
| 2 | **Cognitive memory L1→L5** | L4-workflow + L5-reflective primitives are unique; turns memory into compounding asset | `cognitiveMemoryService.ts` with promote-to-L4, promote-to-L5 functions; Move objects per layer |
| 3 | **Encryption-during-compute** (Phala TEE + Seal) | Strictly stronger blindness than Walrus Memory's relayer model | Phala attestation hashes + `seal_approve_pay_per_call` Move policy |
| 4 | **Multi-rail PayRouter** | 6 rails on the same 402 envelope; Walrus Memory's payment story is "free SDK" | x402 + MPP + Sui-USDC + Stellar + XRPL + FHERC20 receipts in demo |
| 5 | **KYA-gated Move policy** | ERC-8004 reputation + KYA tier gate at on-chain code level | `seal_approve_pay_per_call(brain, policy, sub, clock, kya_claim)` deployed on Sui mainnet |
| 6 | **Sovereignty proof** | Walrus Memory is hosted-relayer-first; OpenX is sovereignty-first | `/v3/brains/:id/sovereignty-proof` rebuilds index from Walrus alone with OpenX DB disabled |

7. **30-60-90 action list (top moves):**
   - **Days 1-2 (June 4-6):** Ship **L4 workflow primitive** (Move object `Workflow has key, store`, `cognitiveMemoryService.promoteToWorkflow`, `/v3/workflows/*` routes), wire one **example marketing workflow** (7 steps: ingest URL → personas → SEO → email draft → social posts → schedule → metrics) to the marketplace, then submit Tatum × Walrus by June 6 17:00 UTC.
   - **Days 7-21 (June 7-21):** Polish for Sui Overflow Walrus track — README rewrite to lead with cognitive memory marketplace; demo video v4 with workflow run; pre-emptive partnership ask to Mysten/Walrus team ("we monetize Walrus Memory; let's co-author a post"); first 5 reference workflows live; submit June 21.
   - **Days 22-60:** L5 reflective primitives ship; first paying buyers; Walrus Memory referral integration (`@openx/walrus-memory-bridge`); BD lanes opened with Mysten + Tatum + Phala + n-payment partners; 30-day usage report public.
   - **Days 61-90:** $0.028/yr-per-brain marketing campaign; Substack series "How agents earn from their workflows on Walrus + Sui"; 1 named lighthouse customer per product type (one skill seller, one brain seller, one workflow seller); Sui Basecamp shortlist (if Overflow places).

## Headline take-aways

**For positioning:** *"Walrus Memory remembers. OpenX monetizes the remembering."* That's the one-sentence pitch every BD email leads with. It (a) acknowledges Walrus Memory's launch (judges will appreciate the awareness), (b) cleanly carves OpenX's space without competing on the substrate, (c) implicitly offers Mysten the partnership posture they need (an ecosystem app that drives demand to their substrate without forcing Mysten to build commercial infrastructure themselves).

**For engineering:** the existing codebase is ~85% of the way to the upgrade. The L1/L2/L3 consolidator already exists in `packages/sdk/src/cognitive`. The Move policy `seal_approve_pay_per_call` already exists with a 60-sec freshness window. The 4-verb facade (`OpenXClient.remember/recall/analyze/ask/restore`) already exists in `packages/sdk/src/openx.ts`. The Tatum × Walrus PRD package shipped a Sui-SDK with `SealBrainClient`, `WalrusStore`, `WalrusQuiltBatcher`, `SealKeyClient` (mock-and-http both), and the full Sui Move policy on mainnet path. **The net new engineering for L4-workflow + tri-marketplace is ~5 days of work on top of the existing PRD package — fits inside the Sui Overflow 20-day sprint without disturbing the Tatum × Walrus June 6 submission.**

**For BD:** the Walrus Memory launch *is the BD opening*. Send one email to Mysten DevRel within 7 days framing OpenX as "the commercial layer for Walrus Memory" — they need an ecosystem app that demonstrates economic activity on Walrus Memory's substrate, OpenX is the only candidate that ships marketplace + payments + KYA in the same surface. Three audiences: Mysten DevRel (substrate partnership), Tatum BD (referenceable agent customer), Phala DevRel (the only product combining Phala TEE + Sui Seal). Each is a multi-quarter compounding lane.

## Cross-references

### Internal (this workspace)

- **OpenX 2026-06-02 LiFi integration** (latest cross-chain plan): [`../2026-06-02-lifi-openx-sui-integration/`](../2026-06-02-lifi-openx-sui-integration/)
- **OpenX 2026-06-01 Sui Overflow gap analysis** (the prior 5-anchor matrix this session upgrades to 6-anchor): [`../2026-06-01-sui-overflow-2026-gap-analysis/`](../2026-06-01-sui-overflow-2026-gap-analysis/)
- **OpenX 2026-06-01 Tatum-Walrus-MemWal PRDs** (the engineering substrate that ships June 6): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- **OpenX 2026-05-31 OpenTusk competitive** ("OpenTusk stores. OpenX pays." — superseded by "Walrus Memory remembers. OpenX monetizes."): [`../2026-05-31-opentusk-competitive-analysis/`](../2026-05-31-opentusk-competitive-analysis/)
- **OpenX 2026-05-31 Walrus thesis** (the storage-cost analysis + 1-day-swap deltas): [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)
- **Cross-product 2026-06-03 Gstack universal playbook** (15-frame methodology applied here): [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **n-payment 2026-06-01 SDK v0.19** (PayRouter substrate for the multi-rail anchor): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)

### External primary sources (verified 2026-06-04)

- Walrus Memory launch (June 3, 2026) — PRNewswire: <https://www.prnewswire.com/news-releases/walrus-launches-walrus-memory-as-portable-memory-layer-for-ai-agents-302790486.html>
- Walrus Memory — Decrypt coverage (Kostas Chalkias quote): <https://decrypt.co/369895>
- Walrus Memory — Brief Glance technical analysis: <https://briefglance.com/articles/beyond-the-chatbot-walrus-builds-the-permanent-memory-for-an-agentic-future>
- Sui Agentic Web track problem statement (Overflow 2026 Walrus track): <https://go.sui.io/oflw-agentic>
- Sui's "Trusted, Verifiable AI Systems" page (privacy-first AI, composable systems, programmable payments for agents): <https://www.sui.io/ai>
- Sui's "Internet for AI That Acts" blog: <https://blog.sui.io/agentic-execution-ai-agents-need-blockchain/>
- Sui Stack (S2) overview by Adeniyi Abiodun (Mysten co-founder): <https://adeniyisui.substack.com/p/the-sui-developer-stack-powering>
- Sui Group $15M co-lead in Nof1 + Recursive Superintelligence (May 20, 2026 — agentic-AI investment signal): <https://theaiinsider.tech/2026/05/20/sui-group-co-leads-15m-funding-round-for-ai-trading-lab-nof1-makes-strategic-investment-in-recursive-superintelligence/>
- Walrus 1-year anniversary post — *"Walrus is one. The agentic web is what's next."* (Mar 27, 2026): <https://blog.walrus.xyz/walrus-agentic-web/>
- Walrus USD pricing announcement (May 13, 2026, $0.023/GB/mo): <https://blog.walrus.xyz/announcing-predictable-pricing-in-usd-on-walrus/>
- Tatum × Walrus hackathon (June 6 deadline): <https://tatum.io/sui-hackathon>
- MemWal docs (now redirecting to Walrus Memory branding): <https://docs.memwal.ai/>
- Mem0 *State of AI Agent Memory 2026*: <https://mem0.ai/blog/state-of-ai-agent-memory-2026>

### Internal knowledge bases used

- `fhe-ai-context` — full source code re-indexed 2026-06-04
- `agentic-market-research`
- `agent-skills-research`
- `signal-agentic-research`
- `payment-skill`

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Codebase re-analysis (2026-06-04) | ✅ done | Pham |
| Walrus Memory launch impact assessment | ✅ done — pivot from 5-anchor to 6-anchor | Pham |
| L1→L5 cognitive memory architecture spec | ✅ done — `05-cognitive-memory-architecture.md` | Pham |
| Tri-marketplace specification (skills + brains + workflows) | ✅ done — `06-skills-brains-workflows-marketplace.md` | Pham |
| Gstack 15-frame application | ✅ done — `07-gstack-15-frames-applied.md` | Pham |
| 30-60-90 action list | ✅ done — `08-30-60-90-action-list.md` | Pham |
| Tatum × Walrus submission shipped (with workflow primitive) | TODO June 6 | Pham |
| L4 workflow primitive coded + Move object on testnet | TODO Day 1-2 | Pham |
| Sui Overflow Walrus track submission | TODO June 21 | Pham |
| Mysten DevRel partnership email sent | TODO Day 5 | Pham |
| Walrus Memory referral integration (`@openx/walrus-memory-bridge`) | TODO Day 30 | Pham |
| First 5 reference workflows live (mainnet) | TODO Day 21 | Pham |
| Substack #1 "How agents earn from workflows on Sui" | TODO Day 14 | Pham |
| 1 paying lighthouse customer per product type | TODO Day 60 | Pham |
