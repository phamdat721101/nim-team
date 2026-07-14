# 2026-06-01 — Sui Overflow 2026: Hackathon Teardown + Agentic Sui Gap Analysis

**Topic:** OpenX (with cross-cuts to Kinetic / signal)
**Date:** 2026-06-01
**Slug:** sui-overflow-2026-gap-analysis
**Methodology:** `gstack` lenses applied — `/competitive-teardown`, `/market-segments`, `/opportunity-solution-tree`, `/positioning-ideas`, `/beachhead-segment`, `/sprint-plan`. Plus `autoresearch` skill across Sui sources, Walrus blog, Mysten Labs site, prior research KBs.
**Owner:** Pham
**Source code analyzed:** `/Users/phamdat/privacy/fhe-ai-context/` (OpenX) and `/Users/phamdat/initia/signal/` (Kinetic) — context already loaded from prior sessions.

## Why this session exists

Sui Overflow 2026 is the largest agentic-Sui hackathon of the year. **$1M+ total prize pool, $500K+ across core/sponsored tracks, deadline June 21, 2026, final pitch at Sui Basecamp 2026.** This is the natural follow-on to the Tatum × Walrus hackathon (deadline June 6) — same codebase, larger prize pool, more competition.

The Tatum × Walrus PRD package (sister session [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)) ships the OpenX Trustless tier in 5 days. **That same Trustless tier is also OpenX's natural Sui Overflow submission** — into either the **Agentic Web** core track ($30K 1st prize) or the **Walrus** specialized track ($70K pool). One sprint, two hackathon submissions, two months of compounding visibility.

This session documents: (1) the Overflow tracks/prizes/judging precisely, (2) the agentic-Sui ecosystem state as of June 2026, (3) the specific gaps OpenX (and Kinetic) can fill to win.

## Files in this session

| # | File | What it covers | Length |
|---:|---|---|---:|
| 0 | This README | Session index + TL;DR + cross-references | — |
| 1 | [`01-overflow-2026-teardown.md`](./01-overflow-2026-teardown.md) | Full Overflow 2026 teardown — 8 tracks, prize structure, judging, sponsors, timeline, last year's winners as the competitive bar | ~280L |
| 2 | [`02-agentic-sui-state.md`](./02-agentic-sui-state.md) | The Sui agentic stack today (June 2026) — Walrus + Seal + Nautilus + MemWal + OpenTusk + WalForm + Sui Stack composition. What ships, what doesn't | ~250L |
| 3 | [`03-gap-analysis-and-build-plan.md`](./03-gap-analysis-and-build-plan.md) | 8 specific gaps where OpenX (or Kinetic) wins. Track selection. 20-day sprint plan to June 21. | ~280L |

Total: ~810 lines of structured intel.

## TL;DR

1. **Sui Overflow 2026 is now Sui's biggest hackathon ever** — $1M+ pool, "Agentic Web" promoted to a *core* track (1st prize $30K), Walrus elevated to a $70K specialized track with Walrus as headline partner of the entire event. Mysten has gone all-in on the agent narrative.

2. **Submission deadline June 21, 2026.** OpenX's Tatum × Walrus PRD package ships by June 6 — that gives **15 extra days** to polish, refine, and submit the same Trustless-tier codebase to Overflow. Two hackathons, one product.

3. **Last year's bar (Overflow 2025): 599 submissions, 36 winners across 9 tracks.** Prize-per-track: $30K / $15K / $10K / $7.5K. Realistic competition density is ~40-70 submissions per track; top-4 placement is statistically achievable for a well-engineered, well-positioned product.

4. **The agentic-Sui field has 4 visible incumbents** — MemWal (Mysten official), OpenTusk (independent, polished), WalForm (Mysten hackathon-team), and the Sui Stack (Walrus + Seal + Nautilus + Sui chain). **None of them ship a paid agent-memory marketplace with TEE-attested inference + multi-rail payments + KYA identity.** OpenX's positioning ("Walrus stores, OpenX pays") is unique on the Sui side as of June 1.

5. **Pick the Walrus specialized track.** $70K pool, Walrus is headline partner (judges = Walrus + Mysten team), OpenX's Trustless tier already uses Walrus + Quilt + Seal as the *substrate* (not bolt-on — the exact phrase the Tatum × Walrus hackathon required). The Agentic Web track is more crowded; Walrus track has higher prize density and tighter alignment with OpenX's core moat.

6. **Six ecosystem gaps OpenX uniquely fills** (detailed in §03): (a) paid agent-memory marketplace, (b) encryption-during-compute (Phala TEE + Seal), (c) multi-rail buyer payments via n-payment SDK, (d) KYA-credentialed agent identity, (e) per-brain Walrus Sites distribution, (f) cognitive-memory primitives (L1/L2/L3 + decay). MemWal/OpenTusk/WalForm have **none** of these together.

7. **For Kinetic (signal), the Sui Overflow angle is different** — Kinetic is Somnia-focused and the May 30 plan locks Dreamathon Cohort 2 as the Sui-side bet. Kinetic could optionally do a **lite submission to Overflow's "Agentic Web" track** with the verdict-marketplace pattern, but it would dilute the Somnia push. **Recommendation: OpenX does Overflow; Kinetic stays Somnia-focused.**

8. **Realistic prize haul for OpenX:** Walrus track top-3 ($10K-$70K) + bonus awards ($2.5K-$25K Community vote). **Stretch: 1st place Walrus track = $70K.** Combined with Tatum × Walrus winnings ($400-$1,000), this is a $11K-$96K June-July revenue line that doesn't depend on selling anything.

## Headline takeaways

**For positioning:** "Walrus stores. OpenTusk stores files. MemWal recalls personal memory. **OpenX is the marketplace where strangers' agents pay yours per query**." That's the one-line judges' pitch — sharper than the Tatum × Walrus version because Sui Overflow judges already know what Walrus + MemWal are; the differentiation is OpenX's commercial layer.

**For engineering:** zero new code over the Tatum × Walrus PRD package. The Trustless tier built for June 6 *is* the Sui Overflow submission. Days 6-21 are pure refinement: better demo video, mainnet usage data, X/community traction, polished pitch deck for the Sui Basecamp showcase.

**For BD:** every Overflow judge is a future BD lane. Mysten DevRel + Walrus team + sponsor judges (OpenZeppelin, OtterSec, Alibaba Cloud) all see your project. Even non-winning submissions create relationships. This is Sui Foundation's annual "find the next portfolio company" moment.

## Cross-references

- **Tatum × Walrus PRD package** (the engineering substrate this submission rides on): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- **Walrus integration thesis** (May 31): [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)
- **OpenTusk competitive analysis** (May 31): [`../2026-05-31-opentusk-competitive-analysis/`](../2026-05-31-opentusk-competitive-analysis/)
- **Kinetic Somnia gap session** (alternative chain bet, not Sui Overflow): [`../../kinetic/2026-05-30-somnia-gap-and-build-plan/`](../../kinetic/2026-05-30-somnia-gap-and-build-plan/)
- **n-payment v0.19 SDK** (provides PayRouter for the multi-rail buyer payments piece): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
- **External:**
  - Overflow 2026 main: https://overflow.sui.io/
  - Participant handbook: https://go.sui.io/overflow26-participant-handbook
  - Agentic Web track: https://go.sui.io/oflw-agentic
  - Walrus track: https://go.sui.io/oflw-walrus
  - DeFi & Payments track: https://go.sui.io/oflw-defi-pay
  - DeepBook track: https://go.sui.io/oflw-deepbook
  - 2025 winners blog: https://blog.sui.io/2025-sui-overflow-hackathon-winners/
  - 2024 winners blog: https://blog.sui.io/2024-sui-overflow-hackathon-winners/
  - Walrus site: https://www.walrus.xyz/
  - MemWal: https://docs.memwal.ai
  - Seal (Mysten): https://seal.mystenlabs.com/
- **Knowledge bases:** `fhe-ai-context`, `signal-agentic-research`, `agentic-market-research`, `signal-docs`

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Overflow 2026 teardown written | ⏳ Sat: 01 written | Pham |
| Agentic Sui state mapped | ⏳ in progress | Pham |
| Gap analysis + build plan written | ⏳ in progress | Pham |
| Track selection locked | ⏳ Recommendation: Walrus track | Pham |
| Overflow registration filed | TODO this week | Pham |
| Tatum × Walrus submission shipped | TODO June 6 | Pham |
| Polish for Overflow demo | TODO June 7-20 | Pham |
| Overflow submission filed | TODO June 21 | Pham |
| Sui Basecamp pitch (if shortlisted) | TODO end of June | Pham |
