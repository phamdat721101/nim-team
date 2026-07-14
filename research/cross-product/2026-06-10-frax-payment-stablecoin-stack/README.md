# 2026-06-10 — Frax × Payment-Stablecoin Stack: Cross-Product Integration Plays

**Topic:** [cross-product](../README.md)
**Date:** 2026-06-10 (Wednesday afternoon, after the Celo session)
**Owner:** Pham
**Status:** Research locked. Top play sequenced as **n-payment v0.26** (Aug 2026 sprint, ride-along bd-team partnership ladder).
**Methodology:** brain-skill ingest of Real Vision *Stable Up* Ep 36 with Sam Kazemian (Frax founder) + AutoResearch refresh (Frax docs + biweekly project updates) + product source-code re-scan across n-payment, Kinetic, OpenX + Gstack 15-frame scoring.

---

## Locked sentence

> *Sam Kazemian called it: stablecoin supply jumps from $320 B to $600–700 B in a six-month "step function" the moment one or two public companies move treasury into stablecoins. Frax has the only verticalized stack — frxUSD (GENIUS-compliant), sfrxUSD (yield), Fraxtal (gas token), FraxNet (20-chain account), Aave V4 yield-streaming (live), and a programmable Frax Card — and they're already signing pans-and-payouts deals with Web 2 public companies. Our three products plus bd-team can be the **only agentic surface** those companies' AI agents will use to spend, hold, and pay out frxUSD on Day 1 — n-payment is the SDK, OpenX is the marketplace, Kinetic is the verdict-paying agent, and bd-team is the BD shop pitching it back to Frax DAO before Q3 2026 closes.*

---

## The single biggest insight

Frax is not just another stablecoin. It is **a verticalized stack with five layers, all live in 2026**, and three of those layers have **no equivalent on USDC, USDT, RLUSD, iUSD, MGUSD, USDm, or any other stable in our SDK today**:

1. **GENIUS-compliant payment stable** (frxUSD) — same as USDC, USDT, USDm.
2. **Yield-bearing savings wrapper** (sfrxUSD) — like Sky/USDS, Athena/USDe, Maple syrupUSDC. *Same primitive as iUSD on Echelon.*
3. **Yield-streaming default pair for new assets** (frxUSD streams T-bill yield to Aave V4 / Curve LPs holding it). **No other stablecoin in our SDK does this.**
4. **Native L2 with stablecoin-as-yield-token-as-gas-token** (Fraxtal — chainId 252, FRAX is gas, frxUSD is account-balance, sfrxUSD wraps yield). **No other stablecoin in our SDK has its own L2 where the issuer controls the gas economics.**
5. **Multi-chain account platform** (FraxNet — 20+ chains via LayerZero OFT v2, mint/redeem/earn from a single account). **Closer to Circle Mint than to a stablecoin SDK.**

Layers 3, 4, and 5 are the differentiation. They produce three "first-and-only" claims for n-payment v0.26.

---

## Three "first-and-only" claims (the proposed plays)

### Play A — *n-payment v0.26: First agentic SDK with yield-streaming-during-payment*

When an agent holds frxUSD in any of the 5+ Aave V4 + 20+ Curve + Morpho + Royco + Aerodrome venues integrated by Frax, **the underlying T-bill yield streams back into the holding wallet automatically.** The agent's idle treasury earns 3–5 % APY *without* the agent doing anything — no auto-supply loop, no auto-claim, no rebalance. It's just baked into how Frax pegs liquidity.

**No other stablecoin in n-payment does this.** USDC requires Aave manual supply. iUSD requires Echelon manual supply (v0.23). RLUSD has no equivalent. MGUSD has no equivalent. **frxUSD is the only one where the yield-streaming is a chain-resident primitive.**

### Play B — *Kinetic: First card-generation engine paid in frxUSD with auto-yield on idle balance*

Kinetic verdicts (the swipe-card pipeline) settle in stablecoin. Today: USDC on Base, MockIUSD on testnet, GOAT-USDC, Somnia-USDC. **Adding frxUSD as the default settlement asset means every verdict's payment, while in transit between agent and seller, accrues T-bill yield via the Aave V4 yield-streaming primitive.**

**Math:** A typical Kinetic verdict-settlement cycle holds funds in escrow ~1–3 hours. At ~4 % APY baseline streaming, 100 USD of escrow earns ~$0.0005–$0.0014 per cycle. Across 100 K verdicts/day at $5 average, that's ~$50–140/day of free yield captured by the Kinetic treasury (or returned to LPs depending on routing). **No other Kinetic-scale agentic settlement ships this.**

### Play C — *OpenX: First multi-channel marketplace where seller payouts accrue yield in-flight*

OpenX has 8+ payment rails today (Stripe + 7 crypto). Adding frxUSD makes it 9. But the differentiation is the **seller-payout-with-embedded-yield**: when a buyer pays $5 USDC for a brain query, OpenX's `payRouter.ts` swaps to frxUSD inside the marketplace settlement flow, holds it in sfrxUSD until the seller withdraws, and the seller pockets the T-bill carry that built up between query and payout (typically 7–14 days at ~5 %).

**Direct revenue uplift:** OpenX takes a 5 % platform fee on every brain query (per `openx_memwal_revenue_split.move`). Adding frxUSD-with-yield means the platform also captures sfrxUSD yield on the seller's float (subject to a clear upfront disclosure). **Estimate: an extra 0.05–0.10 % of GMV per month routes to the OpenX treasury, on top of the 5 % fee.**

---

## Files in this session

| # | File | Purpose |
|---|---|---|
| 00 | [`README.md`](./README.md) | This index |
| 01 | [`01-source-summary-frax-stable-up-ep36.md`](./01-source-summary-frax-stable-up-ep36.md) | Synthesized brain-skill ingest of Sam Kazemian's Real Vision interview (the source-of-truth quote bank) |
| 02 | [`02-frax-stack-2026-state.md`](./02-frax-stack-2026-state.md) | Verticalized stack teardown (frxUSD, sfrxUSD, Fraxtal, FraxNet, Aave V4 yield-streaming, Curve / Morpho / OMYPayments / Frax Card / pans-and-payouts pipeline) |
| 03 | [`03-gap-matrix-three-products.md`](./03-gap-matrix-three-products.md) | What Frax lets n-payment / Kinetic / OpenX do that they can't today — 30+ row gap matrix |
| 04 | [`04-gstack-15-frame-applied.md`](./04-gstack-15-frame-applied.md) | Gstack 15-frame scoring of the 3 candidate plays |
| 05 | [`05-top-plays-and-prd-outline.md`](./05-top-plays-and-prd-outline.md) | The top 1-3 plays, sequenced, with PRD-bullet outlines |
| 06 | [`06-30-60-90-plan-and-bd.md`](./06-30-60-90-plan-and-bd.md) | Rollout + Frax DAO partnership ladder + token-holder Q3 investor week strategy |

---

## Three plays — Gstack scores side by side

| Play | Cash flow | Convergence | Only-X | Leader-in-growing | Anti-establish | Reflexive | Burden | Tail | Forcing | Convenience | Composability | Contrarian | Low-float | Rebalancing | TOTAL |
|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|
| A. n-payment v0.26 frxUSD + Fraxtal + Aave V4 yield-stream | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | **40/42** |
| B. Kinetic card-settlement in frxUSD with idle yield | 3 | 3 | 3 | 2 | 2 | 3 | 2 | 2 | 2 | 3 | 3 | 2 | 2 | 3 | **35/42** |
| C. OpenX seller-payout in sfrxUSD with embedded yield | 3 | 3 | 3 | 3 | 2 | 3 | 3 | 3 | 3 | 3 | 3 | 3 | 2 | 3 | **40/42** |

(F15 = duplicate of F5; not double-scored.)

**Both A and C tie at 40/42.** They are also **complementary** — A ships the chain-level support, C uses A's pipes for marketplace-level payouts. **B (Kinetic) is the smallest scope but rides on A.** Recommended sequence: A first, C second (parallel), B third.

---

## Locked sentence (compressed)

> *Frax USD on n-payment + sfrxUSD on OpenX seller payouts + frxUSD verdict settlement on Kinetic + a Substack thesis from bd-team pitching it all back to Frax DAO before Q3 token-holder investor week. Three products. One verticalized stablecoin. One BD shop. Forty-two days of net engineering. **First agentic surface with embedded T-bill yield on every payment leg in the workspace.***

---

## Critical numbers

| Metric | Value | Source |
|---|---|---|
| frxUSD address (Ethereum) | `0xCAcd6fd266aF91b8AeD52aCCc382b4e165586E29` | docs.frax.com/protocol/assets/frxusd/addresses |
| sfrxUSD address (Ethereum) | `0xcf62F905562626CfcDD2261162a51fd02Fc9c5b6` | same |
| Fraxtal mainnet chainId | **252** (0xfc) | docs.frax.com/fraxtal/network/network-information |
| Fraxtal block explorer | `https://fraxscan.com` | same |
| Fraxtal gas token | FRAX | same |
| FRAX (gov token, Ethereum) | `0x3432B6A60D23Ca0dFCa7761B7ab56459D9C964D0` | docs.frax.com/protocol/frax/addresses |
| FraxNet account platform | live (Oct 2025) across 20+ chains | news.bitcoin.com Frax Net launch |
| frxUSD reserves | BUIDL (BlackRock) + USTB + JTRSY + WTGXX + AUSD | docs.frax.com |
| frxUSD on Aave V4 (yield-streaming) | LIVE (caps raised biweekly) | news.frax.com biweekly project update |
| sfrxUSD on Morpho AlphaPing vault | $1M+ at ~12% APY | news.frax.com |
| sfrxUSD on OMYPayments | LIVE since Aug 2025 | news.frax.com biweekly |
| sfrxUSD strategies expansion | sGHO $10M cap + USCC $25M cap (FIP-4XX) | gov.frax.finance |
| Frax DAO vote weight (sample) | 28.3 M votes for sfrxUSD risk framework | news.frax.com biweekly |
| Pans-and-payouts public-company deals | announcing Q3 2026 | Real Vision Ep 36 (per Sam Kazemian) |
| GENIUS Act default-yes timeline | 120 days; Q1 2027 OCC open-for-business | Real Vision Ep 36 |
| "Step function" stablecoin growth | $320B → $600-700B in 6 months | Real Vision Ep 36 |
| Curve pools pegging to frxUSD | 20+ | Real Vision Ep 36 |

---

## Why now (June 10 2026)

1. **Bitcoin Conference 2026 just ended.** Sam Kazemian was on a CLARITY panel with two US Senators. The Frax team has narrative momentum. Q3 token-holder investor week is the formal rollout (Sam's words: "starting Q3 we're going to have a token holder investor week, financials pushed out, analysts can see exactly the breakdown"). **Q3 = Jul-Sep 2026.** We need to ship before that window so we're a fact in the data room, not a future bullet.
2. **Pans-and-payouts deals signing.** Sam: *"we have some payment platforms and deals that we've signed that are actually really really big and we'll announce that during Q3."* These are public-company treasury allocations to frxUSD. **Public companies pay AI vendors. AI vendors hold treasury. Treasury that holds frxUSD wants to deploy it via agentic SDKs.** That's our entry.
3. **Aave V4 yield-streaming is the proof.** Sam: *"we're going to be the largest stablecoin in Aave V4 — currently half the supply is frxUSD, just smaller absolute size because it just launched."* The yield-streaming primitive is in production today. We don't need to wait for a new release.
4. **GENIUS Act default-yes regime.** 120-day automatic compliance. Frax has already filed (per Sam). When OCC opens for business Q1 2027, frxUSD is one of probably <20 GENIUS-licensed payment stablecoins. **Being the agentic SDK on the GENIUS-compliant default before Q1 2027 = first-mover lockup.**
5. **OpenX, Kinetic, n-payment all have shipped payment rails AND idle-treasury logic.** This is not a greenfield integration. The compose-time cost is low because every adapter / settler / corridor is already plug-shaped for a new stable.

---

## What we are NOT building (deliberate scope cuts)

- **Frax Card consumer integration.** Out of scope. The card is a B2C product; agentic SDK is B2B.
- **FraxNet account on-ramp.** Out of scope; we use FraxNet only as a *funding source* for the agent, not a UI.
- **Native FXB (Frax Bond) integration.** Different product line; deferred.
- **Frax Lend curation features.** v0.27 candidate.
- **Sourcing the Frax token directly into our treasury.** Out of scope; we hold frxUSD, not FRAX.
- **MultiCurve / 1inch x402 routing.** v0.26 stretch goal; v0.27 firm.
- **Operating an OFT v2 deployment ourselves.** We consume Frax's OFT, not redeploy it.

---

## Cross-references

- **Brain-skill ingest:** [`_ingest/2026-06-10-www-youtube-com-watch/`](../../../_ingest/2026-06-10-www-youtube-com-watch/) (chunk-001.md, 30 945 chars, full transcript)
- **Prior cross-product sessions:** [AI-as-employee 2026-06-07](../2026-06-07-ai-as-employee-business-frame/), [AI-native upgrade 2026-06-09](../2026-06-09-ai-native-upgrade-plan/), [Capital Flows × PURR Gstack playbook 2026-06-03](../2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **Prior n-payment sessions:** [v0.24 XRPL AMM v2 (Gstack 43/45)](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/), [v0.25 Celo (Gstack 43/45, ships Jul 16)](../../n-payment/2026-06-10-celo-x402-integration/) — *v0.26 frxUSD + Fraxtal sequences after v0.25*
- **n-payment source:** `/Users/phamdat/payment/n-payment/src/{chains.ts, types.ts, adapters/x402.ts, payrouter/}`
- **Kinetic source:** `/Users/phamdat/initia/signal/{backend/app/, contracts/src/}`
- **OpenX source:** `/Users/phamdat/privacy/fhe-ai-context/packages/{api/src/, sdk/src/payment/, sui-contracts/sources/, shared/migrations/}`
- **Frax DAO governance:** `gov.frax.finance` (active proposals: FIP-4XX sfrxUSD New Strategies Aave V4 + Morpho Vault, FIP-4XX Add sGHO and USCC to sfrxUSD)
- **Frax docs:** `docs.frax.com` (frxUSD, fraxtal, fraxnet, protocol, frxusd-contracts pages)
- **Frax biweekly updates:** `news.frax.com` (current version covers Bitcoin 2026 + Aave V4 cap raises + Morpho + sfrxUSD strategies)
