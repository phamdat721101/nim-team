# 02 — Product Moves by Rail (Kinetic / OpenX / n-payment)

**Generated:** 2026-06-02
**Methodology:** Gstack lenses — `/competitor-analysis`, `/positioning-ideas`, `/opportunity-solution-tree`, `/value-proposition`, `/beachhead-segment`, `/pre-mortem`, `/sprint-plan`. Inputs: §01 of this session + each product's June 1 deep-dive session.
**Owner:** Pham (BD/builder)

---

## TL;DR — six immediate moves, three products

Each move is keyed to (a) which signal it answers, (b) which Gstack lens it's drawn from, (c) what code/copy/BD lift it requires, (d) what existing session it extends.

| # | Product | Move | Signal | Gstack lens | Lift |
|---:|---|---|---|---|---|
| 1 | **Kinetic** | Rail #6 = Hyperliquid. Ship `HyperliquidSignalAgent.sol` mirroring `SomniaSignalAgent` on HyperEVM | #2 (HYPE) | `/competitive-teardown` + `/value-proposition` | ~3 days |
| 2 | **Kinetic** | xStock + tradfi-perp card (TSLA/NVDA/MSTR/SPACEX) priced via SoSoValue research → executes via Hyperliquid perpetual | #1 + #2 | `/positioning-ideas` | ~2 days (after move 1) |
| 3 | **Kinetic** | Public narrative refresh: lead with **"contrarian agentic-DeFi: Saylor sells, agents trade"** | #1 | `/positioning-ideas` | landing-page rewrite, ~0.5 day |
| 4 | **OpenX** | Tatum × Walrus + Sui Overflow stay first priority. Add **Stellar SCF "Build" round** as parallel post-Overflow track | #3 | `/beachhead-segment` | BD-only, no code |
| 5 | **n-payment** | Hyperliquid x402 adapter (HyperEVM, EIP-3009 via USDe / USDT0) added to v1.0 SDK. **Stellar Session-channel push** for the sub-cent narrative against CDP's $0.001 floor | #2 + #3 | `/opportunity-solution-tree` | ~4-5 days |
| 6 | **n-payment** | Apply for Stellar SCF Build round funding the **n-payment Stellar Session lighthouse paid MCP** ("Stellar remittance escrow MCP") | #3 | `/beachhead-segment` | BD + content, ~2 days |

The single highest-leverage move is **#1** (Kinetic Hyperliquid rail), because it consolidates two signals (#1 contrarian + #2 venue) into a *single code artifact* that creates an additional hackathon submission slot, an additional rail in the multi-rail story, and an additional case study for n-payment's Hyperliquid adapter (move #5). One contract → three product wins.

---

## A. Kinetic moves

### A1. Rail #6 — Hyperliquid (`HyperliquidSignalAgent.sol`)

**Why now.** HYPE ATH + PURR Russell 3000 + SpaceX perp + 70% perp DEX market share + first-spot-HYPE-ETF $100M inflows. Hyperliquid is the venue where institutional perpetuals attention lives in 2026 H2. Kinetic already has 5 rails (Base / Morph Hoodi / X Layer / Somnia / ValueChain via SoSoValue). Rail #6 = Hyperliquid is the obvious next port.

**Why Kinetic uniquely wins this.** The B2B verdict-marketplace pattern (`SomniaSignalAgent.sol` + `KineticSosoIndexAgent.sol`) ports cleanly to HyperEVM because HyperEVM is EVM-equivalent. **HyperEVM exposes the orderbook precompile** (per Hyperliquid docs) so a `HyperliquidSignalAgent` contract can:

1. Receive a verdict (e.g., "long $SPACE-PERP, target $190, stop $170")
2. Use the same `target.call(data)` pattern as `SomniaSignalAgent.requestVerdictAndExecuteBatch`
3. Settle the trade through the HyperEVM perpetual precompile
4. Emit verdict + execution receipt for B2B subscribers (the verdict marketplace)

**The contract differential vs. existing rails.** Hyperliquid's perpetual-only nature means the contract specializes for perp execution (no spot DEX path). The verdict marketplace pattern fits *better* than spot — perp traders pay premium for high-frequency verdict signals.

**5-day spec.**
- Day 1: Hyperliquid + HyperEVM precompile mastery (similar to LiFi mastery for Somnia). Source: hyperliquid.gitbook.io + dev docs + sample HIP-3 deployment.
- Day 2: `HyperliquidSignalAgent.sol` against HyperEVM testnet. Same interface as `SomniaSignalAgent`, perpetual-flavored execution.
- Day 3: `/hyperliquid` page on `ai.overguild.com`. Frontend: card-swipe shape, but cards are perpetuals (BTC-PERP, ETH-PERP, SPACE-PERP, TSLA-PERP via xStock-on-HL).
- Day 4: backend agentic route `/hyperliquid-api/verdict` → emit verdict + execution receipt + ERC-8004 reputation tracking on the HyperEVM identity registry (deploy if not already there).
- Day 5: demo video + hackathon submission template (ready for the next Hyperliquid hackathon, which is reasonably likely given the Foundation's BD posture).

**Cross-product win.** The same `HyperliquidSignalAgent.sol` is the case study for n-payment's Hyperliquid adapter (move #5). Kinetic ships first, n-payment writes the adapter against Kinetic's proof-of-life deployment. Two lighthouse artifacts from one engineering push.

### A2. xStock + tradfi-perp card

**Why now.** Saylor's BTC-treasury contraction (signal #1) creates a **negative-correlation news hook** with Kinetic shipping a `MSTR-PERP` card. The narrative writes itself: *"Saylor sells. The agents trade his stock."* Combine with `TSLA-PERP`, `NVDA-PERP`, `SPACE-PERP`, `US500-PERP` — all live or near-live on Hyperliquid via xStock or HIP-3 deployments.

**Implementation.** Builds on move A1. Extend the `/hyperliquid` page card deck:
- 4 perps shipped: MSTR-PERP, TSLA-PERP, NVDA-PERP, SPACE-PERP
- 1 contrarian-narrative card: "Saylor sold. Agents trade. The MSTR card."
- 1 SoSoValue-priced card: feed `$DEFI.ssi` index value into the verdict (cross-references the May 30 SoSoValue gap session — `KineticSosoIndexAgent` already has the SSI client).

**Lift.** ~2 days frontend + backend after A1 lands.

### A3. Narrative refresh on `ai.overguild.com`

**Current narrative anchor (per Kinetic 2026-05-30 README):** *"Kinetic — onchain agentic DeFi on Somnia, the Agentic L1."* and *"5 rails — Base · Morph · X Layer · Somnia · ValueChain"*

**Refreshed narrative (against signal #1 + #2):**

> **Kinetic — the contrarian agentic-DeFi platform.** Saylor sells. Treasury narrative contracts. We build the agents that trade *his* stock. **6 rails — Base · Morph · X Layer · Somnia · ValueChain · Hyperliquid — one card, one verdict, one execution layer.** 5,816 resolved predictions @ 60.8% accuracy.

Three positioning lines, rotated by audience:

| Line | Audience |
|---|---|
| *"Saylor sells. Agents trade."* | retail / X / hackathon judges |
| *"6 rails. 5,816 resolved predictions. The B2B verdict marketplace."* | institutional / chain foundations / SoSoValue |
| *"The contrarian agentic-DeFi platform — every retreat from BTC-treasury is a step into agent-trading"* | crypto-native VCs |

**Lift.** ~0.5 day landing-page rewrite. Highest-leverage half-day in the workspace.

### A4. Hackathon sequencing update

The May 30 + June 1 sessions had Kinetic running three parallel pushes (Morph / Somnia Cohort 2 / SoSoValue Wave 1). Add a **fourth opportunistic push:** **Hyperliquid hackathon** (when announced; the Foundation has signaled one for H2 2026). Move A1 + A2 give Kinetic a ready-to-submit Hyperliquid project the moment a hackathon is announced.

**Sequencing recommendation:** A1 + A2 ship in a 5-day sprint *between* the Tatum × Walrus deadline (June 6) and Sui Overflow deadline (June 21) — so a Hyperliquid version is the next-after-Sui submission with zero downtime.

---

## B. OpenX moves

OpenX's June 1 + June 6 deadlines (Tatum × Walrus PRD package + Sui Overflow Walrus-track submission) **stay first priority** — those are time-bound and have higher prize density than the moves below. The Rollup signals don't change OpenX's June engineering plan. They sharpen OpenX's *post-Sui-Overflow BD posture.*

### B1. Stellar SCF "Build" round as the post-Overflow track

**Why now.** Signal #3 (Dixon at The Rollup) confirms SDF prioritizes agentic-AI commerce. OpenX's positioning (*"Get paid when AI agents query your brain"*) maps verbatim to SDF's stated thesis. The SCF Build round is non-equity grant capital ($25K-$150K per project) for projects building on Stellar.

**The OpenX Stellar play.**

OpenX is dual-tier (Standard EVM + Trustless Sui). **Add a third tier: Stellar.** Same publish-and-earn brain marketplace, but settlement runs through n-payment's `StellarSessionClient` payment-channel rail. Sub-cent micropayments for per-query brain access — matches the agent-economy unit economics far better than the EVM x402's $0.001 floor.

**Why Stellar specifically wins the agent-memory price floor.**

| Rail | Per-call settlement cost (CDP free tier exhausted) |
|---|---|
| Base x402 | $0.001 |
| Solana x402 | $0.001 |
| Polygon x402 | $0.001 |
| **Stellar Session channel** | **~$0.00001** (1000x cheaper because vouchers settle in batch) |
| **Morph Hoodi sponsored** | **$0** for buyer (sponsor pays gas) |

For agent-memory (where 1000s of queries per session is realistic), the Stellar Session math wins decisively.

**SCF application:** apply post-Sui-Overflow (late June / early July) for SCF Build round. OpenX Stellar tier = $50K grant target. Joint case study with n-payment's Stellar adapter as the substrate.

**Lift.** No new code today. The Tatum × Walrus codebase already integrates n-payment's `PayRouter` per `2026-06-01-tatum-walrus-memwal-prds`. Adding Stellar = swap PayRouter's chain config + redeploy. ~2 days post-Overflow.

### B2. The "OpenTusk stores. OpenX pays. Stellar settles." trio

The May 31 OpenTusk competitive analysis locked the *"OpenTusk stores. OpenX pays."* positioning. Signal #3 lets us extend it: **"OpenTusk stores. OpenX pays. Stellar settles."** Three-product narrative for the Stellar BD pitch.

This is a copy/positioning move, not a build move. It validates the trio in front of SDF judges.

### B3. Don't dilute OpenX's Sui priority

**Pre-mortem note:** The temptation after seeing signal #2 (Hyperliquid) is to "also" ship an OpenX-on-Hyperliquid tier. **Don't.** OpenX is a brain-memory product, not a perpetuals product — Hyperliquid's product-market-fit is wrong for OpenX. Kinetic gets Hyperliquid; OpenX stays Sui+Stellar.

This is the kind of decision Gstack's `/pre-mortem` lens explicitly catches: *"trying to ride every market signal is the failure mode that dilutes a focused product."*

---

## C. n-payment moves

### C1. Hyperliquid x402 adapter for v1.0 SDK

**Why now.** Signal #2. HyperEVM is EVM-equivalent and EIP-3009-compatible (USDC.HL or HyperEVM-bridged USDe / USDT0 all support the standard). A clean adapter is ~3-4 days using the existing `X402Adapter` template in `src/adapters/x402.ts`.

**What ships.**
- New file: `src/adapters/hyperliquid-x402.ts` (~250 LOC, mirrors `morph-x402.ts` shape)
- New ChainKey: `'hyperliquid-mainnet'` + `'hyperliquid-testnet'` in `src/types.ts`
- Chain config in `src/chains.ts` with HyperEVM RPC + USDC.HL token address + CAIP-2 `eip155:998` (or whatever HyperEVM mainnet ID is — confirm via primary docs)
- `index.ts` export
- Test against HyperEVM testnet
- README update — "23 chains × 14 distinct payment flows"

**The chain count narrative bumps.** n-payment's June 1 + June 2 sessions kept locking "22 chains × 13 flows" as the moat phrase. Adding Hyperliquid bumps it to **23 chains × 14 flows** which (a) keeps the narrative ahead of any incumbent, (b) gives a fresh news beat post-Sui-Overflow, (c) ratifies the cycle thesis (Hyperliquid is where the action is).

**Lift.** 4-5 days. Slot into the v1.0 SDK refactor sprint per `n-payment/2026-06-01-sdk-v019-deep-dive/05-action-plan.md` weeks 1-4.

### C2. Stellar Session-channel push as the sub-cent narrative

**Why now.** Signal #3 + n-payment's existing Stellar Session-channel implementation (`StellarSessionClient`, `StellarSessionServer`, `StellarChannelsClient` per `src/stellar/session.ts` + `src/stellar/channels-client.ts`).

**The strategic point.** n-payment's June 2 battlecard (`research/n-payment/2026-06-02-mcp-base-competitive-intelligence/04-battlecard...md`) flagged Stellar Session as the *sub-cent* counter to Coinbase's $0.001 facilitator floor. With Dixon's June 1 visibility on The Rollup, the Stellar agentic-commerce narrative is mainstream — *now* is when the Stellar Session story leverages strongest.

**Concrete moves:**
1. **Demo content:** "n-payment Stellar Session in 60 seconds" — short video showing 1000 sub-cent paid calls settled in a single Stellar transaction. This is the kind of artifact that lights up SDF DevRel's quote-share machine.
2. **Lighthouse paid MCP #5** (per `n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md` §C): **"Stellar Remittance Escrow MCP"** moves to **first lighthouse** instead of last, leveraging the Dixon news cycle.
3. **Pricing-tier copy update:** the n-payment Gateway "$19/$49/$99" pricing model gets a Stellar-Session footnote: *"Settle 100K agent calls in a single transaction. Sub-cent unit economics. The only paid-MCP runtime that can."*

**Lift.** ~2 days for content + landing-page update. No code change.

### C3. Apply for SCF Build round for the Stellar Session lighthouse

**The Triple-Product play.** n-payment + OpenX + Kinetic all touch Stellar. SCF can fund all three in a single round if the application frames them as a coherent stack:

> **The Agentic Stellar Stack:**
> - **n-payment** — multi-rail SDK + Stellar Session Gateway (the primitive)
> - **OpenX-on-Stellar** — publish-and-earn brain marketplace settled via Stellar Session (the consumer surface)
> - **Kinetic-on-Stellar** — agentic verdict marketplace using Stellar MPP Charge (the B2B surface)

Three products. One stack. One SCF application. **$150K combined target** ($50K each).

**Lift.** SCF applications are content-only, ~3 days for the joint write-up. Stellar SCF cohort Q3 deadline is ~July 15 (estimated based on quarterly cadence).

---

## D. Cross-product moves (the synthesis)

### D1. Update the workspace narrative

The bd-team workspace README currently lists 7 topics including `n-payment`, `kinetic`, `openx`, `stellar`. **Refresh the topic-index "last updated" + add a cross-product note:**

> **Cross-product thesis (June 2 2026):** Saylor's BTC-treasury contraction + Hyperliquid's institutional surge + Stellar's regulated-FI agentic push converge on a single 2026 H2 opportunity: **agentic execution + multi-rail payments + tokenized RWA**. Kinetic ships the agentic execution surface. OpenX ships the agent-memory marketplace. n-payment ships the multi-rail SDK that powers both. The Stellar SCF round is the joint funding lane.

### D2. The joint case study artifact

Build a single 2-page case study showing the three products as one stack. This becomes:
- The Stellar SCF application centerpiece
- The n-payment Gateway "Customers" tab anchor (for now, with our own products as the lighthouse customers)
- The bd-team workspace's outward-facing positioning

**Lift.** ~1 day after the SCF write-up exists.

### D3. Hackathon stack tracking update

Add a **single-row tracking table** to the workspace README listing every active hackathon submission across all three products. As of June 2:

| Hackathon | Deadline | Product | Status |
|---|---|---|---|
| Morph Build In! Payments (Track 5) | (passed) | Kinetic | submitted |
| Tatum × Walrus | June 6 | OpenX | in progress |
| Sui Overflow 2026 (Walrus track) | June 21 | OpenX | planned |
| SoSoValue Buildathon Wave 1 | rolling | Kinetic | in progress |
| Somnia Dreamathon Cohort 2 | Aug 31 | Kinetic | planned |
| Stellar SCF Build round | ~Jul 15 | n-payment + OpenX + Kinetic (joint) | drafting (NEW after this session) |
| Hyperliquid Foundation hackathon (TBA) | TBA | Kinetic | watching for announcement |

**Lift.** ~0.25 day to add the table.

---

## E. Pre-mortem — what could go wrong

Each move has a kill-criterion:

| Move | Kill-criterion | What replaces it |
|---|---|---|
| A1 (Hyperliquid rail) | HyperEVM RPC unstable / precompile docs incomplete | Stay on testnet only; ship demo video; defer mainnet to v2 |
| A2 (xStock cards) | xStock perp liquidity insufficient on Hyperliquid (volume <$1M/day on the specific perp) | Swap to liquid alternative (BTC/ETH/SPACE perps only) |
| B1 (OpenX Stellar tier) | SCF Build round has rejected agentic-AI category before | Apply to SCF "World" / "Onramps" track instead |
| C1 (n-payment Hyperliquid adapter) | Hyperliquid bridges break or USDC.HL is non-canonical | Use USDe/USDT0 bridge instead; document caveats |
| C2 (Stellar Session push) | Stellar Session adoption stays sub-cohort | Deprecate the "sub-cent" claim; lean on Morph Hoodi sponsored as the $0-buyer story |
| D1 (workspace narrative refresh) | Trio loses one product to a higher-leverage opportunity | Refresh the narrative; the trio is not load-bearing |

### The biggest risk

**Trying to ship all six moves in two weeks.** This session lists six moves with a combined ~16 days of engineering. Plus existing commitments: Tatum × Walrus (June 6), Sui Overflow (June 21), Morph submission, Somnia Cohort 2 prep.

**Recommended sequencing.**

| Week | Focus |
|---|---|
| Week 1 (Jun 2-8) | Tatum × Walrus submission. Move A3 (Kinetic narrative refresh — 0.5 day). Move D1 (workspace narrative — 0.5 day). |
| Week 2 (Jun 9-15) | Sui Overflow polish + Move A1 (Kinetic Hyperliquid rail) + Move C1 (n-payment Hyperliquid adapter, in parallel since they share the chain integration). 5 + 4-5 days but parallelizable. |
| Week 3 (Jun 16-22) | Sui Overflow submission. Move A2 (xStock cards — 2 days). |
| Week 4 (Jun 23-30) | Move B1 + B2 (OpenX Stellar tier prep). Move C2 (Stellar Session content). Move C3 + D2 (joint SCF write-up). |
| Week 5 (Jul 1-7) | SCF Build round submission. Hackathon stack update D3. |

**This sequence is realistic for one operator (Pham) with ~50% engineering / ~50% BD time allocation.** It locks all six moves with no overlap with existing hackathon deadlines.

---

## F. The headline

> **Three signals (Saylor sells, HYPE × PURR surges, Stellar's CEO is in) point at one builder thesis: agentic execution + multi-rail payments + regulated-FI on-ramps. Our three products are this thesis. The next four weeks are about (a) Hyperliquid as Kinetic's rail #6 + n-payment's flow #14, (b) Stellar SCF as the joint-product funding lane, (c) refreshing every public narrative to match the cycle.**

Six moves. Five weeks. Zero pivots.

---

## Cross-references

- The three signals (primary sources): [`01-three-market-signals.md`](./01-three-market-signals.md)
- Kinetic LiFi×Somnia integration (cross-ratified by The Rollup sponsor list): [`../../kinetic/2026-06-01-somnia-lifi-integration/`](../../kinetic/2026-06-01-somnia-lifi-integration/)
- Kinetic Somnia gap+build plan (rail #4 baseline): [`../../kinetic/2026-05-30-somnia-gap-and-build-plan/`](../../kinetic/2026-05-30-somnia-gap-and-build-plan/)
- Kinetic SoSoValue rail (rail #5 baseline): [`../../kinetic/2026-05-30-sosovalue-and-agentic-defi-gap/`](../../kinetic/2026-05-30-sosovalue-and-agentic-defi-gap/)
- OpenX Sui Overflow (the engineering anchor for the next 20 days): [`../../openx/2026-06-01-sui-overflow-2026-gap-analysis/`](../../openx/2026-06-01-sui-overflow-2026-gap-analysis/)
- OpenX Tatum × Walrus PRD package: [`../../openx/2026-06-01-tatum-walrus-memwal-prds/`](../../openx/2026-06-01-tatum-walrus-memwal-prds/)
- n-payment paid-MCP beachhead + Coinbase battlecard: [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/)
- n-payment v0.19 architecture + 90-day plan: [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- Stellar topic (where SCF outreach lives): [`../../stellar/`](../../stellar/)
