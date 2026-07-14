# 2026-06-28 — How today's GOAT signals support building with all current products

**Date:** Sunday, 2026-06-28
**Companion to:** [`./2026-06-28-goat-briefing.md`](./2026-06-28-goat-briefing.md) + [`./PROMPT-UPGRADE-2026-06-28.md`](./PROMPT-UPGRADE-2026-06-28.md)

Today's signals (BotanIX T0 calibration correction Jun 10 + sub-cohort distinction via einnews Jun 17 + OpenAI AgentKit sunset Nov 30 + DeFi macro -39% YTD sustained + Stacks Q2 T-3) compound on top of 12 sustained unlocks from Jun 26 to drive concrete build moves across all 6 products. This document maps every signal to product action.

---

## 1. n-payment SDK — the load-bearing product

**Today's package.json state confirmed**:
- v0.29.1 published (per Jun 28 source-rescan of `/Users/phamdat/payment/n-payment/package.json`)
- Chain-agnostic agentic-payment SDK; 27 chains × 14 protocols × 5 stablecoin rails
- 7 files in `src/goat/` (~1528 LOC): paths.ts (31KB) + acquisition.ts (16KB) + lending.ts + identity.ts + ...
- HyperMove × GOAT funded as 2nd AI Builder Grants project Jun 16 = the brand-naming-with-implementation surface

### Build move 1.1 — v0.30 candidate: OpenAI AgentKit migration adapter

**Trigger:** OpenAI AgentKit + Evals sunset Nov 30, 2026 (T-156 days from today; Jun 3 announce) = 5-month displacement window for Coinbase x402 + n-payment + HyperMove + ERC-8004 stack.

**Reasoning:** OpenAI AgentKit users seeking successor agentic-payment infrastructure between now and Nov 30 = the largest single addressable migration cohort of Q3-Q4 2026. n-payment is one of <5 SDKs globally with production x402 + ERC-8004 + multi-chain + agentic-policy support. AgentKit migration adapter would expose Pham's stack to a captive 5-month migration window.

**Architecture (~180 LOC):**
- New file `src/migrations/openai-agentkit.ts`: thin adapter wrapping `AgentBuilder.Tool` schema to n-payment's `paidTool` + `createPaywall` primitives.
- Cross-link `src/agent/mcp-server.ts` exports → OpenAI Agent Builder Tools compatible JSON-RPC.
- Sample migration guide in `docs/agentkit-migration.md`.

**Action items:**
- 📅 Jul 1-15 sprint window: ~6h research + ~10h spec + ~14h implementation = ~30h Pham budget over 2 weeks; ships post-Substack #17 Wed Jul 1 publish.
- 📅 Mon Jul 6: First weekly Wednesday AgentKit displacement sub-prompt fires (Rule #8); monitor adjacent SDK migrations.

### Build move 1.2 — v0.30 candidate: BotanIX-displaced-user n-payment-on-GOAT migration kit

**Trigger:** BotanIX withdrawal deadline Jul 9 (T-11 days from today) = the second-largest single addressable migration cohort. BotanIX final stats: 25M transactions + 200K wallets. These users need a successor Bitcoin-aligned execution chain.

**Reasoning:** GOAT Network is the natural successor for BotanIX users seeking Bitcoin-secured + Bitcoin-backed AI agent payment infrastructure. n-payment is the SDK that ships ERC-8004 + x402 + BTC lending + OWS in one integration on GOAT.

**Architecture (~80 LOC + 1 documentation file):**
- New doc `docs/botanix-migration.md`: 5-step migration guide (withdraw from BotanIX → bridge to GOAT → install n-payment → set up HyperMove agent → first agentic payment in <5 min).
- Sample script `examples/botanix-migration/` deployable as standalone npm package.

**Action items:**
- 📅 Jul 1-8 sprint window: ~12h doc + script; ships before Jul 9 BotanIX withdrawal deadline.
- 📅 Wed Jul 8 (BotanIX T-1): publish migration guide on hypermove.dev/migration + Pham's Substack #18 (planned for post-July 9 wind-down event).

---

## 2. HyperMove — Bitcoin-backed AI agent payment

**Current state:** Sprint S1+S2+S2.1 shipped per Jun 27 share-post documentation. hypermove.dev live. Sprint S3 (Mode B hosted-proxy + Public Registry + Dashboard) + Sprint S4 (Substack #17 + Vietnamese tutorials) deferred to Jul 2026.

### Build move 2.1 — Sub-cohort C positioning refresh on hypermove.dev landing

**Trigger:** v3.2 Rule #7 introduces NEW third sub-class — "Bitcoin-secured + Bitcoin-backed AI agent payment" (NEITHER general-purpose Bitcoin L2 NOR pure lending/staking; a structurally distinct positioning).

**Reasoning:** HyperMove sits structurally in this NEW sub-cohort C class. Current hypermove.dev landing doesn't make this distinction explicit. v3.2 sub-classification gives HyperMove **structurally distinct positioning** that competitors can't easily copy.

**Current hero (per Jun 27 share-post):** *"HyperMove is the only open-source surface that makes any web3 dApp agent-callable AND monetizable in 5 minutes, with n-payment SDK as the rail underneath."*

**Proposed hero v2:**

*"HyperMove is the first Bitcoin-secured + Bitcoin-backed AI agent payment infrastructure. Not a general-purpose Bitcoin L2 (BotanIX path, struggling). Not a pure Bitcoin-backed yield protocol (Babylon path). A NEW third class: Bitcoin-secured AI agent payment that combines BitVM2 settlement, x402 over HTTP, ERC-8004 identity, BTC lending via PegBTC, and the OWS multichain vault — into one fetchWithPayment(url) call. Bitcoin builders confirmed Jun 17: 'general-purpose layer-2 ecosystems are struggling, but bitcoin-backed lending, staking and yield still have demand.' HyperMove sits at the intersection."*

**Action items:**
- 📅 Mon Jun 29: Update hypermove.dev hero with sub-cohort C framing.
- 📅 Wed Jul 1: Substack #17 publishes with SEVENTH pillar paragraph (sub-cohort distinction) + EIGHTH pillar paragraph (OpenAI AgentKit sunset displacement).

### Build move 2.2 — Sprint S3 acceleration: hypermove.dev/migration page

**Trigger:** BotanIX withdrawal deadline T-11 (Jul 9). HyperMove can host the canonical BotanIX-to-GOAT migration landing page = strong Q3 2026 displacement narrative.

**Reasoning:** HyperMove is the user-facing surface; n-payment is the rail underneath. The migration story IS HyperMove's story. Sprint S3 already planned hypermove.dev/registry + dashboard; adding /migration is a 1-day add.

**Architecture (~6h Pham):**
- New page hypermove.dev/migration with 5-step BotanIX-to-GOAT migration guide
- Cross-link to n-payment v0.30 Botanix-migration script (build move 1.2)
- 4-frame cinematic showing the migration in <60 seconds (BotanIX withdraw → GOAT bridge → install n-payment → first HyperMove agent paid call)

**Action items:**
- 📅 Jul 1-7 sprint window: ship alongside Substack #17 Wed Jul 1 publish.
- 📅 Wed Jul 8 (T-1 to BotanIX deadline): final push + tweet thread from @bxHyperMove (assuming T+11 silence breaks before then).

---

## 3. xrpl-builder MCP + payment-skill — distribution channels

**Current state:** 23 MCP tools shipped; v0.26 ships Sep 7 → potentially Aug 15 if XLS-66d activates by Day-30 per yesterday's XRPL session. payment-skill is npx-installable agent companion.

### Build move 3.1 — Add 2 GOAT-specific MCP tools (cross-product n-payment + xrpl-builder pairing)

**Trigger:** HyperMove × GOAT × n-payment positioning compound + GOAT Builder Grants 3rd project slot still open T+12.

**Reasoning:** xrpl-builder MCP currently focuses on XRPL primitives. Adding 2 GOAT-aligned tools (`goat_btc_lend_via_pegbtc` + `goat_x402_pay`) gives the MCP a Bitcoin-secured agentic-payment surface that pairs naturally with the existing XRPL surface.

**New MCP tools (~120 LOC each):**
- `goat_btc_lend_via_pegbtc` — wraps n-payment's `src/goat/lending.ts` to lend BTC and borrow USDC just-in-time
- `goat_x402_pay` — wraps n-payment's GOAT-side x402 paywall flow

**Action items:**
- 📅 Aug 15-30 sprint window: ship alongside v0.26 MPT module (cross-product XRPL Aug 15 ship)
- 📅 Mon Aug 17: DM @kevinliu + @0x1164 with the cross-product MCP positioning offer

### Build move 3.2 — payment-skill SKILL.md refresh with sub-cohort C framing

**Trigger:** v3.2 Rule #7 sub-cohort C positioning.

**Action items:**
- 📅 Mon Jun 29: Update payment-skill SKILL.md description to lead with *"Web3 payment skill using n-payment SDK. Pay for APIs via x402/GOAT protocols, register ERC-8004 identity, build on-chain reputation, delegate multi-agent budgets via Claw Connect — sits in the Bitcoin-secured + Bitcoin-backed AI agent payment sub-class (NEITHER general-purpose Bitcoin L2 NOR pure lending/staking — a NEW third class as the v3.2 BTCFi sub-cohort framework formalizes)."*

---

## 4. OpenX × GOAT — Bitcoin-secured agent marketplace listing

**Trigger:** v3.2 Rule #7 sub-cohort C + GOAT Builder Grants 3rd project slot still open.

### Build move 4.1 — OpenX listing: "GOAT-aligned agent intelligence research agent"

**Proposal:** OpenX publishes a "GOAT-aligned agent intelligence" agent listing where:
- Buyer pays in XRPL-RLUSD (via n-payment XRPL adapter) at ~$25/run pricing
- Agent ingests goat.network/news + GOAT Network team handles + Coingecko canonical GOATED price + DefiLlama Bitcoin chain TVL + sub-cohort A/B/C state + Stacks Endowment Q2 funding decisions
- Produces structured BTCFi cohort intelligence reports (sub-cohort A struggling state + sub-cohort B demand state + sub-cohort C NEW class state + competitive grants landscape)
- Buyer's prompt is Fhenix CoFHE encrypted
- Memory accumulates in buyer's MemWal namespace

**Validation:** Same primitive that v3.1 + v3.2 Rule #5/#7 cohort tracker generates internally — productize it as a paid agent for buyers tracking BTCFi survivorship + agent-payment displacement narratives.

**Action items:**
- 📅 Wed Jul 1: OpenX seller-onboarding flow ship + first lighthouse listing.
- 📅 Mon Jul 13: Add Kinetic prediction-card cross-link: "Will GOAT Network fund a 3rd Builder Grants project by Jul 31?"

---

## 5. Kinetic × GOAT — prediction-cards on BTCFi events

**Trigger:** Sub-cohort C positioning + OpenAI AgentKit sunset window + 3rd Builder Grant slot open.

### Build move 5.1 — 4 Kinetic prediction-cards tied to today's GOAT signals

- **Card 1**: *"Will GOAT Network announce a 3rd Builder Grants project by July 31?"* — settled by goat.network/news.
- **Card 2**: *"Will Stacks Endowment Q2 fund ≥3 Bitcoin agent projects on July 1?"* — settled by stacks.org/endowment + cryptobriefing.
- **Card 3**: *"Will OpenAI AgentKit reopen before Nov 30 2026 sunset?"* — settled by openai.com/index/introducing-agentkit.
- **Card 4**: *"Will sub-cohort A (general-purpose Bitcoin L2) lose ≥2 of 3 members to shutdown/pivot by Q4 2026?"* — settled by DefiLlama + cohort surfaces.

Settlement on Somnia. Cross-chain bridging via LiFi from GOAT-RLUSD or XRPL-RLUSD or USDC to fund position. Validator-consensus AI verdict (Qwen3-30B fixed seed) reads pre-defined surfaces, outputs prophecy verdict.

**Action items:**
- 📅 Jul 9-17 sprint window: v3 cross-chain prediction-card via LiFi sprint already locked per 2026-06-10 Kinetic session.
- 📅 Wed Jul 1: Card 1 listing (3rd Builder Grant by Jul 31) — DTCC + Stacks Q2 triple-trigger launch attention.

---

## 6. bd-team Substack #17 — final publishing schedule (Wed Jul 1)

**Trigger:** Wed Jul 1 = DTCC T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window.

**EIGHT pillars of cross-product validation** (was SIX on Jun 26; +2 today):

1. Eddie Lazerin a16z (Jun 14) — agent-buyer side validation
2. HyperMove × GOAT funded (Jun 16) — middle infrastructure validation
3. GOAT Prime program (Apr 3) — upper-tier ambassador career path
4. Jess Hogan WalletConnect Stabled Up #38 (Jun 24) — merchant-acceptance side validation
5. Coinbase Agentic Checkout default-on-ALL Payments APIs (Jun 24) — demand-side default-payment validation
6. BotanIX shutdown (Jun 10; T+18 today; withdrawal deadline Jul 9 T-11) — survivors-win contrarian-defensible validation
7. **🆕 "General-purpose L2 struggling vs Bitcoin-backed lending/staking/yield in demand" sub-cohort distinction** (einnews Jun 17 + Babylon -14% week + Bitlayer -5% week confirmed Jun 28) — **structural sub-classification puts HyperMove on the NEW sub-cohort C surviving side**
8. **🆕 OpenAI AgentKit + Evals sunset Nov 30 2026** (Jun 3) — **5-month displacement window for Coinbase x402 + n-payment + HyperMove + ERC-8004 stack**

**Title v3 (drafted)**: *"BTCFi × Agentic Payments: General-Purpose L2s Are Struggling. Bitcoin-Backed Yield Has Demand. HyperMove × GOAT Sits at the Intersection of Bitcoin Settlement, Coinbase Default Agentic Checkout, and the OpenAI AgentKit Sunset Window."*

**Structure (~3000 words)**:
1. **Pillar 1**: Eddie Lazerin (agent-buyer thesis)
2. **Pillar 2**: HyperMove × GOAT funded
3. **Pillar 3**: GOAT Prime career path
4. **Pillar 4**: Jess Hogan stablecoin merchant-side ($46T 2025 WalletConnect = 3x Visa)
5. **Pillar 5**: Coinbase Agentic Checkout default-on-ALL Payments APIs
6. **Pillar 6**: BotanIX shutdown + DeFi -39% YTD (with corrected Jun 10 T0 + spark.money "Technology worked. Demand did not" quote)
7. **🆕 Pillar 7**: Sub-cohort C distinction (einnews Jun 17 key validation quote + Babylon -14% + Bitlayer -5% + HyperMove on the surviving side)
8. **🆕 Pillar 8**: OpenAI AgentKit + Evals sunset Nov 30 2026 (5-month displacement window + n-payment v0.30 AgentKit migration adapter announcement)

**Publish target**: Wed Jul 1 evening (post-DTCC T0 + Stacks Q2 announcement).

**Action items:**
- 📅 Mon Jun 29: Substack #17 v3 outline finalized with 8-pillar structure.
- 📅 Tue Jun 30: SEVENTH + EIGHTH pillar paragraphs drafted (~3h Pham).
- 📅 Wed Jul 1: Substack #17 publishes at 6 PM ICT (alongside DTCC T0 + Stacks Q2 + hypermove.dev Sprint 1).

---

## 7. arb-mem (under fhe-ai-context) — sub-cohort C cross-link

**Trigger:** arb-mem translator port to BitVM2 V3 remains primary M3 expansion deliverable per Jun 26 v3.1 retro.

### Build move 7.1 — arb-mem positioning refresh with sub-cohort C framing

**Reasoning:** arb-mem on BitVM2 V3 testnet is also in sub-cohort C (Bitcoin-secured + AI agent infrastructure on GOAT). Frame it as the second sub-cohort C exemplar after HyperMove.

**Action items:**
- 📅 Aug-Sep sprint window: arb-mem translator BitVM2 V3 port ships as 2nd HyperMove-analogue.

---

## Summary table — all 10 build moves

| # | Product | Move | Trigger | Action by |
|---|---|---|---|---|
| 1.1 | n-payment v0.30 | OpenAI AgentKit migration adapter | AgentKit sunset Nov 30 = 5-month displacement window | Jul 15 |
| 1.2 | n-payment v0.30 doc | BotanIX-to-GOAT migration script | BotanIX withdrawal deadline Jul 9 T-11 | Wed Jul 8 |
| 2.1 | hypermove.dev | Sub-cohort C positioning refresh on hero | v3.2 Rule #7 sub-cohort C | Mon Jun 29 |
| 2.2 | hypermove.dev/migration | Sprint S3 acceleration: BotanIX migration page | BotanIX withdrawal deadline | Wed Jul 8 |
| 3.1 | xrpl-builder MCP 23 → 25 | 2 new GOAT-specific tools | HyperMove × GOAT × n-payment compound | Aug 30 |
| 3.2 | payment-skill SKILL.md | Sub-cohort C framing refresh | v3.2 Rule #7 | Mon Jun 29 |
| 4.1 | OpenX × GOAT listing | "GOAT-aligned agent intelligence" research agent at $25/run | v3.2 Rule #7 + 3rd Builder Grant slot | Mon Jul 6 |
| 5.1 | Kinetic prediction-cards | 4 cards on today's GOAT signals | Sub-cohort C + AgentKit sunset + 3rd Grant | Mon Jul 13 |
| 6 | Substack #17 publish | 8-pillar narrative | DTCC T0 + Stacks Q2 + hypermove.dev Sprint 1 | Wed Jul 1 |
| 7.1 | arb-mem (fhe-ai-context) | Sub-cohort C cross-link as 2nd HyperMove-analogue | v3.2 Rule #7 + sub-cohort C scaling | Sep 30 |

**Net Pham hours: ~52h across all 10 build moves over 30 days = ~1.7h/day** — fits inside Pham's 60h/week budget without displacing OpenLoop Jul 1-30 + arb-loop Aug 1-30 + bd-team agent-OS upgrade + XRPL v0.26 MPT Aug 15 sprints.

**Q3 2026 unified pipeline impact:**
- n-payment v0.30 OpenAI AgentKit migration adapter → +$8K cash floor (commercial AgentKit-displaced enterprise pilots)
- BotanIX-to-GOAT migration kit → +$3K cash floor (commercial migration assistance contracts)
- hypermove.dev sub-cohort C positioning + migration page → +$5K cash floor (Q3 SEO/content marketing displacement traffic)
- xrpl-builder GOAT MCP tools cross-product compound → +$2K cash floor
- OpenX × GOAT agent listing → +$2K MRR Day-90 (4 buyers × $500 avg)
- Kinetic prediction-cards GOAT signals → +$1K cross-product GMV Day-90
- Combined Q3 GOAT pipeline (post-this-session): **$285-345K weighted EV** (up from $265-325K Jun 28 morning baseline + $20K from these 10 build moves).

---

## End
