# 03 — Kinetic × Somnia integration thesis (8 plays brainstormed)

**Goal:** generate every plausible Kinetic-on-Somnia integration that goes **beyond x402 payments**, stress-test each against the Gstack 15 frames, and lock the top 3 as v2 ship targets. Plays #4–#8 are articulated for v2.5 / v3 sequencing.

**Selection rule:** ship plays that score ≥ 38/45 across all 15 frames, require ≤ 24h of engineering each, and compose with the existing 4-contract Somnia stack already on testnet.

---

## The 8 plays at a glance

| # | Play | Gstack score | Effort | v2 fit |
|---|---|---|---|---|
| **1** | **Card generator → Somnia native (replace AWS Bedrock multi-agent debate with LLM Inference agent)** | **44/45** | ~22h | **🟢 LOCK — v2 anchor** |
| **2** | **Card NFT + on-chain swipe registry + reactive Solidity card resolution** | **43/45** | ~24h | **🟢 LOCK — v2 secondary anchor** |
| **3** | **Agent NFT (transferable BD agent config wrapped as ERC-721)** | **40/45** | ~8h | **🟢 LOCK — v2 differentiator** |
| 4 | Native Somnia x402 facilitator (replace CDP backing) | 36/45 | ~12h | 🟠 v2.5 |
| 5 | Cross-chain card execution via LiFi + dreamDEX routing | 38/45 | ~16h | 🟡 v2 ride-along (PRD-F) |
| 6 | Real-time consumer targeting (Kinetic ads via Somnia on-chain interactions) | 33/45 | ~20h | 🟠 v3 |
| 7 | MLB / Universal Music brand cards (sport / music verdict cards via MSquared) | 35/45 | ~16h | 🟠 v2.5 |
| 8 | Permissioned Domain institutional Kinetic (compliance-gated card surface) | 30/45 | ~24h | 🟠 v3 |

---

## Play #1 — Card generator → Somnia native (the v2 anchor)

**The thesis:** the existing `agent_engine.py` runs a 5-agent debate (technical, sentiment, fundamentals, debate moderator, synthesizer) entirely on AWS Bedrock Nova-Lite. v2 replaces this with calls to Somnia's native `LLM Inference` agent via the existing `SomniaSignalAgent.sol::inferToolsChat` selector. Every card generation step is now validator-consensus AI with on-chain provenance.

**Concretely:**
- **PRD-A** → `agent_engine_somnia.py` adapter + `SomniaCardGenerator.sol` orchestrator (~22h)
- 5 stages of debate become 5 sequential Agent calls per card; each returns an ABI-encoded result + execution receipt URI
- Card metadata stored on-chain via `SomniaCardGenerator` events; receipts viewable at `browser.somnia.network/agent/<receiptId>`

**Why this is the killer move:**

1. **Direct alignment with Somnia's #1 promoted use case** — "Markets with AI resolution" per somnia.network homepage. Kinetic v2 is **the canonical exemplar** of that use case.
2. **10× cost reduction** — per-card cost drops from ~$0.005 (AWS) to ~$0.0001 (sub-cent SOMI). At 100 cards/day, that's $5/day → $0.05/day = $1,800/yr → $18/yr OPEX reduction.
3. **Cryptographic content provenance** — every card's reasoning is a verifiable execution receipt. Not just "the AI said so" — *byte-identical across every Somnia validator*. **No competitor agentic-DeFi product can claim this.**
4. **Existing testnet contracts prove feasibility** — `SomniaSignalAgent.sol` (10.5KB) already calls `inferToolsChat`. v2 is reuse + completion, not new construction.
5. **Substack-quality narrative** — "We rebuilt our content engine on Somnia. Every card now carries validator-consensus AI provenance" is a single tweet that converts. **The narrative writes itself.**

**Gstack scoring (3-letter scale: 0/1/2/3):**

| Frame | Score | Justification |
|---|---|---|
| 1. Cash flow > narrative | 3 | Cards generated/day visible at `kinetic.somnia.run/cards`, each with on-chain tx hash. Single number = "validator-consensus cards generated this month". |
| 2. Convergence | 3 | 6 factors: Somnia Agents Phase 1 LIVE, mainnet active, Somnia × LiFi LIVE, Dreamathon Cohort 2 open, dreamDEX in Founding-Traders, 4-contract baseline already shipped. |
| 3. Only-X positioning | 3 | "The only DeFi agentic product whose content engine runs natively on a validator-consensus AI primitive." Literally true on day 1. |
| 4. Leader in growing space | 3 | Agentic-DeFi vertical on Somnia is empty. Kinetic v2 claims it solo. |
| 5. Anti-establishment authenticity | 3 | All 4 existing Somnia contracts are open-source on signal repo. Substack #2 will be a code-walkthrough, not paid PR. |
| 6. Reflexive loop | 3 | Card gen → Agent calls → SOMI burn → deflationary token → faster validator competition → faster cards → more agents → more SOMI burn. |
| 7. Macro context | 3 | Q3 2026 — Somnia Phase 2 user-defined Agents window approaching; first-mover position before Phase 2 lands. |
| 8. Burden of proof | 3 | Mainnet deployment of card generator within 11 days = the proof artifact. Cards are publicly visible. |
| 9. Tail optionality | 3 | If Somnia Phase 2 lands, Kinetic cards can use *custom user-defined agents* — exclusive content engine variants per partner / brand / vertical. 10× upside. |
| 10. Structural forcing | 3 | Once Kinetic-on-Somnia ships, dreamDEX (CLOB) executes Kinetic-recommended routes. Kinetic verdicts feed Somnex DeFi positions. **Kinetic becomes the canonical content layer for Somnia's agentic ecosystem.** |
| 11. Convenience moat | 3 | User opens `kinetic.somnia.run`, gets cards generated by validator AI in sub-second, swipes for sub-cent gas. The bare-metal alternative is months of work. |
| 12. Composability | 3 | Composes with all 4 existing contracts + 6 ecosystem projects (dreamDEX, Vistara, Somnex, LiFi, MSquared brand IP, future Cohort 2 teams). |
| 13. Low-float / constrained surface | 3 | The constrained surface = "the only validator-consensus AI content engine for agentic-DeFi." |
| 14. Rebalancing / attention | 2 | Agentic-AI on-chain content is rotating-to. Score 3 once Substack #2 is published. |
| 15. Contrarian-defensible | 3 | Consensus says "AI content can't be trusted on-chain." Counter: validator-consensus deterministic AI with fixed seeds *is* the trust mechanism. **Somnia is the only L1 that ships this primitive in production today.** |

**Total: 44/45** — the highest single-play score in this session.

---

## Play #2 — Card NFT + on-chain swipe registry + reactive resolver (v2 secondary anchor)

**The thesis:** today every card lives only in Postgres; every swipe is a backend API call; every resolution is a scheduler poll. On Somnia at sub-second / sub-cent, all three move on-chain in v2.

**Concretely:**
- **PRD-B** → `KineticCardNFT.sol` (ERC-721 with on-chain SVG render) — cards minted at generation (~10h)
- **PRD-C** → `KineticSwipeRegistry.sol` — every APE/FADE recorded as a tx (~12h)
- **PRD-D** → `KineticReactiveResolver.sol` — reactive Solidity replaces `scheduler.py` (~12h)

**Why these three together:**

The trio creates a **closed-loop on-chain product**:
1. Card generated → minted as NFT → has a tradeable identity
2. Swipes registered → leaderboard derives from on-chain state → Sybil-resistant by transaction cost
3. Reactive resolver fires → reputation updates → reward NFTs minted to winners → leaderboard recomputed

No off-chain database state required for any user-facing feature. The Kinetic backend becomes thin (signal generation + indexing only).

**Gstack score: 43/45** — only docked because the marketing angle is more architectural ("on-chain everything") and less narrative-clean than Play #1.

**Strongest frames:**
- **Frame 6 (reflexive loop):** every swipe → on-chain tx → SOMI burn → deflationary; every card → NFT → tradeable; every resolution → reputation update → drives more swipes
- **Frame 11 (convenience moat):** sub-cent gas means *every swipe affordable* — competitor SDKs on slow-finality chains (1-3s, $0.01+ gas) cannot replicate

---

## Play #3 — Agent NFT (transferable BD agent config)

**The thesis:** today user agent configs (whitelist tokens, max position, min confidence, risk tolerance, auto_execute) live in a Postgres `user_agents` table. Wrap them as ERC-721 NFTs on Somnia. **Agents become tradeable assets.**

**Concretely:**
- **PRD-E** → `KineticAgentNFT.sol` (~8h)
- Mint when user creates / configures an agent
- Transfer NFT → new owner inherits the agent (with their own wallet auth)
- Compose with `SomniaAgentMarket` for B2B use cases (institutional desks can buy / sell agent configs)

**Why this lands cleanly in v2:**

1. **Sub-cent gas** makes this affordable for every user. Mint + transfer cost ~$0.001 each.
2. **High-throughput NFTs** — Somnia is built explicitly for this (per somnia.network homepage). Other L1s can do agent NFTs but at much higher gas.
3. **Composability** — agent NFTs can be staked, rented, traded, used as collateral, gifted. Each composability move is a future product surface.
4. **First-mover claim** — "the only agentic-DeFi product where your AI agent itself is a tradeable on-chain asset" is the kind of claim that converts on Twitter.

**Gstack score: 40/45**. Slightly lower because the product depth is shallower than Plays #1 + #2 — it's a wrap of existing config, not a new compute engine. But still extremely high signal.

**v2 fit:** **LOCK** as the third anchor PRD because:
- Effort is small (~8h)
- Composability dividends are large
- Contains a unique viral hook ("trade your AI agent")

---

## Play #4 — Native Somnia x402 facilitator

**The thesis:** today `somnia_payment.py` configures the CDP facilitator URL as default for x402 settlement. v2.5 ships a Kinetic-operated Somnia-native facilitator (no CDP dependency).

**Why deferred to v2.5:** the facilitator is a static service component; it doesn't change Kinetic's product. Net incremental value is medium (independence from Coinbase) but not differentiating to users. v2 ships against CDP unchanged; v2.5 swaps in native if Cohort 2 BD relationships unlock the path.

**Effort: ~12h**, but only valuable post-v2 once Kinetic is on mainnet.

**Gstack score: 36/45**.

---

## Play #5 — Cross-chain card execution via LiFi + dreamDEX (v2 ride-along)

**The thesis:** combine the LiFi integration (already planned in [`../2026-06-01-somnia-lifi-integration/`](../2026-06-01-somnia-lifi-integration/)) with dreamDEX as the on-Somnia execution venue. Cards routed through dreamDEX CLOB; cross-chain assets sourced via LiFi.

**Why this rides along into v2 PRD-F (not a primary anchor):**
- LiFi widget integration is straightforward
- dreamDEX is in Founding-Traders state — not a fully-stable execution venue yet
- Risk of dreamDEX timing slippage is real; v2 must work without it
- v2 PRD-F includes basic LiFi wiring; full dreamDEX integration lands in v2.5 once dreamDEX is mainnet-stable

**Effort: ~16h** for full integration; ~6h for stub v2 wiring.

**Gstack score: 38/45**. Strong on composability + rebalancing; weaker on cash-flow proof (depends on dreamDEX going live).

---

## Play #6 — Real-time consumer targeting via Somnia on-chain interactions

**The thesis:** Somnia explicitly markets "Real-time consumer targeting based on onchain interactions" as a use case. Kinetic could ship targeted card generation: agents read user's on-chain history (token holdings, prior swipes, reputation) and generate personalized cards.

**Why deferred to v3:** v2's broad market thesis is "every card carries provenance." Personalization is a layer on top, not a layer underneath.

**Effort: ~20h**.

**Gstack score: 33/45**.

---

## Play #7 — MLB / Universal Music brand cards (via MSquared)

**The thesis:** MSquared has brand partnerships with MLB and Universal Music. Kinetic could ship branded card variants:
- *MLB Pitch Card* — APE/FADE on a baseball play outcome (resolve via Somnia JSON API Request → MLB Stats API)
- *Universal Music Drop Card* — APE/FADE on a music release commercial trajectory (resolve via Somnia LLM Parse Website → music charts)

**Why deferred to v2.5:** brand IP requires legal + co-marketing setup. v2 ships generic crypto cards; v2.5 lands branded extensions once Cohort 2 admission opens the MSquared relationship.

**Effort: ~16h** per brand (after legal + asset setup).

**Gstack score: 35/45**. Strong tail optionality (Frame 9: 10× upside if a brand drop goes viral) but low immediate cash flow.

---

## Play #8 — Permissioned Domain institutional Kinetic

**The thesis:** XLS-80 / XLS-81-equivalent on Somnia (when shipped) enables compliance-gated card surfaces for institutional users. Permissioned card pools accessible only to KYC'd addresses.

**Why deferred to v3:** Somnia's permissioned domain primitives are not yet shipped. Until they are, this is speculative.

**Effort: ~24h**.

**Gstack score: 30/45**.

---

## v2 lock — Plays #1 + #2 + #3

The v2 release ships:

- **Play #1 (anchor):** Card generator → Somnia native — PRDs A, ~22h, the killer narrative.
- **Play #2 (secondary anchor):** Card NFT + Swipe Registry + Reactive Resolver — PRDs B+C+D, ~24h, the on-chain-everything claim.
- **Play #3 (differentiator):** Agent NFT — PRD E, ~8h, the viral hook.
- **Play #5 (ride-along, basic stub):** LiFi wiring in PRD-F (~6h).
- **Plays #4 / #6 / #7 / #8** are explicitly out-of-scope for v2; articulated for v2.5 / v3 sequencing in the README.

Total v2 engineering: ~76h over 11 days, plus ~14h docs/BD.

---

## The reflexive loop after v2 ships (the 9-stage on-chain product)

```
            ┌──────────────────────────────────────────────────────────────────────┐
            │                                                                      │
            ▼                                                                      │
1. Card generated via SomniaCardGenerator.sol calling LLM Inference agent          │
            │                                                                      │
            ▼                                                                      │
2. Card minted as KineticCardNFT.sol ERC-721 with on-chain SVG                     │
            │                                                                      │
            ▼                                                                      │
3. User opens kinetic.somnia.run, sees card on-chain                                │
            │                                                                      │
            ▼                                                                      │
4. User swipes APE/FADE → KineticSwipeRegistry.sol records on-chain                │
            │                                                                      │
            ▼                                                                      │
5. (Optional) User's KineticAgentNFT auto-executes via SomniaCardExecutor          │
            │                                                                      │
            ▼                                                                      │
6. Oracle price moves; KineticReactiveResolver.sol fires reactive event            │
            │                                                                      │
            ▼                                                                      │
7. Resolution updates ConvictionEngine reputation; reward NFT minted to winners    │
            │                                                                      │
            ▼                                                                      │
8. Leaderboard recomputes from KineticSwipeRegistry on-chain state                  │
            │                                                                      │
            ▼                                                                      │
9. Top users + their agents become discoverable; agents get rented / traded         │
            │                                                                      │
            └─────► back to (3): more users see leaderboard → more swipes → ...     │
```

**Trigger for the loop:** mainnet deploy + first 100 cards generated.
**Brake:** Somnia mainnet stability + dreamDEX timing.
**Forcing function:** every step gives the user something a competitor cannot offer (validator-consensus content + on-chain reputation + transferable agents).

---

## Cross-product fit summary

| Product | v2 contribution | Revenue impact | Strategic value |
|---|---|---|---|
| **Kinetic** (this release) | Mainnet deploy + 9 contracts + native content engine | Direct: B2B verdict marketplace fees + future card NFT royalties | Establishes the agentic-DeFi category on Somnia |
| **n-payment** (parallel) | Kinetic uses n-payment for Somnia x402 settlement | None direct; SDK adoption metric | Cross-product flywheel — 5th rail proof |
| **OpenX** (parallel) | Kinetic verdicts could feed an OpenX brain skill ("Somnia trading verdict brain"); v3 candidate | $50K/yr if shipped in v3 | Cognitive memory training set for Somnia signals |
| **bd-team operator** | Lighthouse customer #1 — Pham's BD AI uses Kinetic v2 verdicts on Somnia | Demonstrates real on-chain agent flow | Substack #2 narrative + Dreamathon Cohort 2 demo material |

The full cross-product story: **Kinetic v2 makes Somnia the de-facto agentic-DeFi venue (its own use case explicitly) → n-payment provides the standardized payment rail → OpenX optionally adds cognitive memory → bd-team is the lighthouse that runs all three in production with public on-chain dashboards.**
