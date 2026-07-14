# 2026-06-02 — LiFi × OpenX-on-Sui Integration: Tatum × Walrus + Sui Overflow

**Topic:** OpenX
**Date:** 2026-06-02
**Slug:** lifi-openx-sui-integration
**Sources:** Primary-source web fetches of `docs.li.fi/introduction/chains`, `docs.li.fi/introduction/lifi-architecture/sui-overview`, `docs.li.fi/lifi-intents/introduction`, plus live API verification of `https://li.quest/v1/chains` (70 chains, all EVM) and `https://order.li.fi/chains/supported` (15 chains: 12 EVM + Solana + Tron + EVM-testnets).
**Methodology:** Gstack lenses — `/competitive-teardown`, `/positioning-ideas`, `/value-proposition`, `/opportunity-solution-tree`, `/sprint-plan`, `/pre-mortem`. AutoResearch SKILL applied to LiFi-Sui chain coverage discrepancy.
**Owner:** Pham (BD/builder)

---

## TL;DR — verification-led answer

**LiFi docs claim Sui support; LiFi production APIs don't yet expose Sui.** Same-day verification:

| Source | Sui status | Evidence |
|---|---|---|
| `docs.li.fi/introduction/chains` | "Supported alongside EVM, Bitcoin, Solana, Tron" | Verbatim doc text |
| `docs.li.fi/introduction/lifi-architecture/sui-overview` | "Same-chain swaps + bridging Sui ↔ EVM/Solana" | Stub-status doc page |
| `https://li.quest/v1/chains` (classic API) | **NOT exposed** | 70 chains, all `chainType: 'EVM'` |
| `https://order.li.fi/chains/supported` (Intents API) | **NOT exposed** | 15 chains: 12 EVM + Solana + Tron + EVM-testnets |

This means LiFi-Sui is **roadmap-ahead-of-reality** — docs preview the planned support, but the production endpoints aren't there yet (likely shipping via partner-portal credentials or Q3 2026 public rollout).

**Implication for the OpenX hackathon submissions:**
- LiFi is **NOT required** for either Tatum × Walrus (June 6) or Sui Overflow (June 21). Both are won on Walrus + Sui mainnet integration depth, not cross-chain liquidity.
- LiFi is an **enhancement** that strengthens the "any-chain buyer pays Sui-side seller" pitch — but only if we can verify it works in time.
- The right plan is **3-track:** ship the OpenX core regardless, layer LiFi conditionally based on what verifies during the sprint.

## The 3-track recommendation

| Track | Trigger | OpenX submission impact |
|---|---|---|
| **Track A — LiFi-Sui IS live in production** (verified by Day 2 of sprint) | `GET https://li.quest/v1/chains` returns a Sui entry, OR LiFi BD confirms partner-portal access | Integrate LiFi as the cross-chain payment substrate. Pitch: *"Walrus stores. Tatum routes. Phala attests. OpenX pays. **LiFi solves cross-chain.**"* |
| **Track B — LiFi-Sui NOT in production** (most likely state today) | API verification fails, BD response slow | Use **LiFi for the EVM buyer-side flow** (deposit USDC on Polygon → bridge to Solana via LiFi → relay Solana→Sui via Wormhole/Sui-Bridge). LiFi cited in pitch as "EVM aggregation + cross-chain assist." |
| **Track C — LiFi BD partnership for early-access** | Direct response from LiFi BD with a custom deal | OpenX becomes LiFi's **first-ever Sui-native paid case study** — "Build the public Sui chain support together with us." Strongest BD outcome regardless of whether the integration ships in time for either hackathon. |

**Most likely state today:** Track B with active Track-C outreach. Track A unlocks if/when LiFi's docs catch up to their API.

## Files in this session

| # | File | Purpose |
|---|---|---|
| 0 | This README | TL;DR + 3-track decision tree + verification status |
| 1 | [`01-lifi-sui-chain-coverage.md`](./01-lifi-sui-chain-coverage.md) | Anatomy of the doc/API discrepancy. Verification commands, LiFi product matrix, "where Sui is/isn't supported", what to monitor going forward |
| 2 | [`02-integration-architecture.md`](./02-integration-architecture.md) | Architecture — Move policy + LiFi Intents (Track A) or LiFi Classic + Wormhole bridge (Track B) + n-payment PayRouter wiring + calls-on-delivery pattern for atomic pay+brain-release |
| 3 | [`03-hackathon-deliverables.md`](./03-hackathon-deliverables.md) | Per-hackathon scope: Tatum × Walrus (June 6) — LiFi-optional, OpenX core wins it. Sui Overflow Walrus track (June 21) — LiFi adds the cross-chain anchor to the 5-anchor pitch matrix. Demo video shot lists. README narrative overrides. |
| 4 | [`04-sprint-plan-and-pre-mortem.md`](./04-sprint-plan-and-pre-mortem.md) | 20-day sprint extending the existing OpenX 20-day plan with LiFi-conditional work. Day-by-day Track-A vs Track-B paths. Tripwires for fallback decision. Pre-mortem for 6 failure modes. |

## TL;DR — the per-hackathon position

### Tatum × Walrus (June 6 deadline, 4 days from today)

- **Submit OpenX Trustless tier as planned in [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)** — Walrus + Quilt + SEAL + Tatum + MemWal + `@openx/mcp`. **No LiFi work blocks this.**
- **If Track A verifies by Day 2:** add a 1-line README mention + 1 demo-video-second screen shot of LiFi cross-chain payment landing on Sui. 10-minute task.
- **If Track B/C:** ship without LiFi mention; submit hackathon-clean. Don't risk the deadline for an unverified primitive.
- **Expected prize:** $400-$1,000 (top-3 + bonuses) regardless of LiFi inclusion.

### Sui Overflow Walrus track (June 21 deadline, 19 days from today)

- **The 5-anchor pitch from [`../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md`](../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md) gains a 6th anchor IF LiFi-Sui verifies:** *"Cross-chain buyer flow via LiFi solver network"* alongside paid agent-memory marketplace + TEE encryption + multi-rail PayRouter + KYA Move policy + sovereignty proof.
- **If Track A or C succeed:** the 6-anchor pitch is significantly stronger than the 5-anchor for the Walrus track ($70K pool, technical judges).
- **If Track B (LiFi-Sui still not live by Jun 18):** ship the 5-anchor pitch as planned. Mention LiFi as "EVM-side integration; Sui native support coming via LiFi roadmap." This is honest and signals ecosystem awareness.
- **Expected prize:** $7.5K-$30K base, $70K stretch (1st place Walrus track + Community Award) regardless of LiFi inclusion.

## What this document is NOT

To stay disciplined:

- **Not a replacement** for the Tatum × Walrus PRD package — that ships independently. This is an *additive* layer.
- **Not a Walrus-track substitute** — the 5-anchor pitch from the prior Sui Overflow session stands. LiFi adds a 6th anchor at best.
- **Not a Sui-mainnet bypass** — even with LiFi, OpenX-on-Sui executes the brain-release on Sui mainnet via Move policy. LiFi is the *cross-chain payment* layer, not the *execution* layer.
- **Not a guaranteed integration** — Track A is conditional on LiFi catching up to its own docs.

## Cross-references

- LiFi 2026 refresh + 3-product integration playbook (parent context): [`../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/)
- OpenX Tatum × Walrus PRD package (June 6 substrate): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- OpenX Sui Overflow gap analysis (June 21 5-anchor pitch): [`../2026-06-01-sui-overflow-2026-gap-analysis/`](../2026-06-01-sui-overflow-2026-gap-analysis/)
- OpenX Walrus integration thesis: [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)
- OpenTusk competitive analysis: [`../2026-05-31-opentusk-competitive-analysis/`](../2026-05-31-opentusk-competitive-analysis/)
- n-payment v0.19 (PayRouter substrate for the multi-rail anchor): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- Cross-product LiFi refresh (2 agentic patterns): [`../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/02-two-agentic-patterns.md)
- **External primary sources:**
  - LiFi Sui Providers doc (claim of support): https://docs.li.fi/introduction/lifi-architecture/sui-overview
  - LiFi Chain Overview (lists Sui): https://docs.li.fi/introduction/chains
  - LiFi classic chains API (no Sui yet): https://li.quest/v1/chains
  - LiFi Intents chains API (no Sui yet): https://order.li.fi/chains/supported
  - LiFi Intents intro: https://docs.li.fi/lifi-intents/introduction
  - Tatum × Walrus hackathon: https://app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA (referenced)
  - Sui Overflow 2026: https://overflow.sui.io/
