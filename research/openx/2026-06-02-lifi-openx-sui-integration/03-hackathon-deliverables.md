# 03 — Hackathon Deliverables: Tatum × Walrus + Sui Overflow

**Generated:** 2026-06-02
**Lens:** `/sprint-plan` + `/value-proposition` (Gstack)

---

## TL;DR

**Tatum × Walrus (June 6 — 3 days away):** ship the OpenX Trustless tier as planned. LiFi is a 10-minute README addition if Track A verifies; otherwise omit cleanly. Don't risk the deadline.

**Sui Overflow Walrus track (June 21 — 18 days away):** the existing 5-anchor pitch from `../2026-06-01-sui-overflow-2026-gap-analysis/` becomes a **6-anchor pitch** if LiFi-Sui verifies — adding "Cross-chain buyer flow via LiFi solver network" as anchor #6. If LiFi-Sui stays gated, ship 5-anchor pitch with one-line LiFi roadmap mention.

---

## A. Tatum × Walrus (June 6, 17:00 UTC)

### A1. Submission scope — what ships regardless of LiFi status

The Tatum × Walrus PRD package (`../2026-06-01-tatum-walrus-memwal-prds/`) is the canonical submission scope. **Do not modify it.** LiFi work is *additive*, not substitutive.

The 5 deliverables from the existing PRD package:

| # | Deliverable | Source PRD | Status |
|---:|---|---|---|
| 1 | Walrus + Quilt storage (real, not mocked) | `01-prd-walrus-trustless-tier.md` | committed |
| 2 | SEAL Move policy on Sui mainnet | `01-prd-walrus-trustless-tier.md` | committed |
| 3 | Tatum Gateway as Sui RPC + Notifications + Crypto Price API | `02-prd-tatum-integration.md` | committed |
| 4 | MemWal-compatible 4-verb facade (`@openx/sdk`) | `03-prd-memwal-compose.md` | committed |
| 5 | Paid MCP server (`@openx/mcp`) — JSON-RPC 2.0 with `-32402` | `04-prd-openx-mcp-server.md` | committed |

These 5 win the Tatum × Walrus prize regardless of whether LiFi appears anywhere in the submission.

### A2. The LiFi addition (conditional, ~10 min if Track A verifies)

If Track A's daily check on Day 1 (June 3) returns Sui in `/v1/chains`:

**Add to README:**

> ### Cross-chain buyer flow (LiFi)
> OpenX uses LiFi for cross-chain payment from any source chain. Buyer holds USDC on Polygon → LiFi Intents routes to Sui-USDC → SEAL Move policy verifies receipt → brain key released. **Sub-cent micropayments via LiFi Compact lock model.**

**Add to demo video:**
- 1 extra shot (~5 seconds) showing Polygon-side wallet sending USDC → LiFi solver fill → Sui-side balance increment → brain query succeeds

**Total time cost:** 10 minutes for README edit + 5 minutes for demo re-shoot if recorded last.

### A3. The LiFi NON-addition (Track B path — most likely state)

If Track A verification fails by Day 3 (June 5):

- **Don't mention LiFi in the Tatum submission** at all.
- Submit clean OpenX Trustless tier per the existing PRD package.
- LiFi work continues in parallel for the Sui Overflow submission (June 21) where there's more time.

**Why:** the Tatum hackathon judges aren't expecting cross-chain payments. Walrus + Sui-mainnet + Tatum-tools depth is what wins it. Adding an unverified LiFi claim risks judges spotting a discrepancy in a 3-minute review.

### A4. The submission narrative (final form)

Lead the README with the 5-anchor pitch already locked in the Tatum PRD package:

> **OpenX Trustless tier — encrypted agent-memory marketplace on Sui.** Walrus stores. Tatum routes. SEAL gates. Phala TEE attests. Pay-per-query in USDC. Built solo in 5 days. Mainnet live.

Don't muddle this with LiFi unless Track A is solid. The 5-anchor pitch is judges-tested; don't dilute it.

### A5. Demo video shot list (3 minutes total)

Per the existing Tatum PRD `05-prd-hackathon-submission.md`. Repeat here for action-clarity:

| Shot | Time | Content |
|---|---:|---|
| 1 — Title card | 0:00-0:05 | "OpenX Trustless tier — encrypted agent-memory marketplace on Sui" |
| 2 — Architecture diagram | 0:05-0:25 | Annotated stack: Browser → @openx/sdk → Walrus → SEAL Move policy → Phala TEE → answer |
| 3 — Publish brain | 0:25-0:55 | Live demo: encrypt + chunk + Quilt-batch + upload to Walrus mainnet, blob ID visible at walrusscan.app |
| 4 — KYA-gated Move policy | 0:55-1:25 | Show Sui mainnet `seal_approve_brain_query` — revert tests prove each check fails (cap, payment, KYA) |
| 5 — Buyer queries brain | 1:25-2:00 | Different wallet → pay $0.01 USDC via x402 → SEAL releases key → brain content returned with TEE attestation hash |
| 6 — Tatum dashboard | 2:00-2:30 | Tatum Notifications webhook fired; Tatum Data API showing query volume; Tatum Crypto Price API live |
| 7 — `@openx/mcp` from Claude Desktop | 2:30-2:55 | Claude pays $0.01 to query brain via JSON-RPC `-32402` envelope; full response shown |
| 8 — Closing | 2:55-3:00 | "OpenX Trustless tier. Mainnet live. github.com/phamdat/openx" |

**Conditional Shot 9 (Track A only):** insert at 2:55-3:00 — replace closing card with 5-second LiFi cross-chain payment demo.

### A6. Submission checklist (June 6 morning)

```
[ ] Walrus mainnet blob IDs published (5+ brains)
[ ] SEAL Move policy package ID on Sui mainnet
[ ] Tatum API key configured + test calls successful
[ ] @openx/sdk + @openx/mcp + @openx/vercel-ai published to npm
[ ] Demo video uploaded to YouTube (3 min, public, link works)
[ ] README leads with 5-anchor pitch + judging-axis mapping
[ ] GitHub repo public, MIT-licensed
[ ] AKINDO submission form filled with: repo + video + tx hashes + Tatum API key encoded
[ ] X post drafted tagging @Tatum_io @WalrusFoundation @SuiNetwork (don't post until submission filed)
[ ] LiFi addition (CONDITIONAL on Track A verification) — apply only if API confirms
[ ] Submitted before June 6, 17:00 UTC (target 12:00 UTC for safety)
```

---

## B. Sui Overflow Walrus track (June 21, ~17:00 UTC)

### B1. The 5-anchor pitch becomes 6-anchor (if LiFi verifies)

Per `../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md` §2, the Walrus-track pitch matrix today:

| # | Anchor | Existing pitch |
|---:|---|---|
| 1 | Paid agent-memory marketplace on Walrus | already locked |
| 2 | Encryption-during-compute via Phala TEE + SEAL | already locked |
| 3 | Multi-rail buyer payments via n-payment PayRouter | already locked |
| 4 | KYA-gated Move policy | already locked |
| 5 | Sovereignty-proof endpoint | already locked |

**Anchor #6 (NEW, if LiFi verifies):**

| # | Anchor | New addition |
|---:|---|---|
| 6 | **Cross-chain buyer flow via LiFi solver network** | LiFi Intents Compact lock + calls-on-delivery atomically pays + triggers brain release. Sub-cent unit economics enable the AI-Memory-Agentic pattern. *Open Intents Framework-aligned.* |

### B2. Why the 6-anchor pitch is significantly stronger than the 5-anchor

The Walrus track judges include **Mysten engineers** who built the Sui ecosystem. They'll evaluate:

| Criterion | 5-anchor pitch score | 6-anchor pitch score |
|---|:-:|:-:|
| Walrus depth | 9/10 | 9/10 |
| Sui-native integration | 9/10 | 10/10 (cross-chain Sui inflows = Sui ecosystem growth) |
| Cross-ecosystem composition | 6/10 (Tatum, Phala) | **9/10** (Tatum + Phala + LiFi + OIF) |
| Originality of pattern | 7/10 | **9/10** (AI-Memory-Agentic via Compact lock = novel) |
| Long-tail token coverage | 7/10 | **9/10** (LiFi handles long-tail buyer assets) |

The 6-anchor pitch turns OpenX from "a strong Walrus-native product" into "the cross-chain agentic-memory marketplace that brings any-chain liquidity into Sui." That framing is **the kind of project Mysten loves to spotlight** — because every successful any-chain-to-Sui flow is Sui ecosystem growth.

### B3. The 6-anchor pitch sentence (final form)

> ***OpenX is the only paid agent-memory marketplace on Walrus — strangers' agents pay yours per query, with Phala-TEE-attested answers, **LiFi solver-network cross-chain payment**, multi-rail USDC settlement, and a Move policy that gates every key release on (brain ownership + payment + KYA). Walrus stores. Tatum routes. Phala attests. **LiFi solves cross-chain.** OpenX pays.***

70 words. Every word maps to something OpenX uniquely ships. Use across README + demo + X post.

### B4. The 5-anchor fallback (if LiFi-Sui stays gated)

If by Day 13 (June 14) Track A verification still fails AND LiFi BD hasn't responded, ship the 5-anchor pitch with this small addition:

> *"OpenX integrates LiFi for EVM-side cross-chain liquidity (Polygon/Base/Arbitrum/Solana) with Wormhole as the final Sui hop. LiFi-native Sui support lands when their roadmap completes — at which point OpenX will upgrade automatically via PayRouter's auto-upgrade logic."*

This is honest, signals technical depth, and demonstrates ecosystem awareness. **Walrus track judges will respect this kind of transparency** more than a vague "LiFi-powered cross-chain" claim that doesn't survive verification.

### B5. Demo video v3 shot list (3 minutes, Walrus-flavored)

Per the prior session's `phase 4 — days 13-17` plan, but updated with LiFi additions:

| Shot | Time | Content (5-anchor / 6-anchor variants) |
|---|---:|---|
| 1 — Title | 0:00-0:08 | "OpenX — paid agent-memory marketplace on Walrus" |
| 2 — Walrus deep shot | 0:08-0:35 | Walrus blob IDs at walrusscan.app; Quilt batch demo; show 5+ live brains |
| 3 — Move policy | 0:35-1:00 | `seal_approve_brain_query` mainnet; revert tests for cap/payment/KYA |
| 4 — Cross-chain buyer (LiFi) | 1:00-1:35 | **6-anchor:** Polygon wallet → LiFi Compact deposit → 1000 brain queries demo via `@openx/mcp` (Compact lock = sub-cent unit economics)<br>**5-anchor:** Polygon wallet → LiFi+Wormhole → 1 brain query (10-min bridge skipped, show pre-arrived USDC on Sui) |
| 5 — Phala TEE attestation | 1:35-2:00 | `ask()` returns answer + TEE attestation hash; verify hash against Phala explorer |
| 6 — Sovereignty proof | 2:00-2:25 | `Restore(brainId)` with OpenX DB disabled; brain rebuilds from Walrus alone |
| 7 — Mainnet stats | 2:25-2:50 | Live metrics dashboard: 5+ brains, 100+ paid queries, $X total volume settled |
| 8 — Closing | 2:50-3:00 | "OpenX. Cross-chain agentic memory on Sui. github.com/phamdat/openx" |

**Re-shoot only Shots 1, 4, 5, 7 from the Tatum video.** Shots 2-3, 6, 8 carry over with minor edits.

### B6. README rewrite for Sui Overflow submission

The Sui Overflow README differs from the Tatum README in three ways:

| Section | Tatum version | Sui Overflow version |
|---|---|---|
| Top banner | "Built for Tatum × Walrus" | "Built for Sui Overflow 2026 — Walrus track" |
| Hero pitch | 5-anchor sentence (no LiFi) | **6-anchor sentence (with LiFi)** if Track A; else 5-anchor + LiFi-roadmap mention |
| Stack composition | Walrus + Tatum + SEAL + Phala + n-payment | Walrus + Tatum + SEAL + Phala + n-payment + **LiFi Intents** (or "+ LiFi+Wormhole" for Track B) |
| Mainnet stats | "5 brains" | "10+ brains, 1,000+ paid queries" (live data accumulated Days 8-12) |
| Future roadmap | "Walrus Sites, MemWal bridge" | "LiFi-Sui native upgrade when production rolls out, Walrus Sites, agent-fleet integrations" |

### B7. Sui Overflow X campaign (Days 14-21)

The Community Award is voted by community → X visibility matters. Per the prior session's Phase 4 plan, run a daily X thread for 8 days:

| Day | X thread topic |
|---|---|
| 14 (Sat Jun 14) | "We just shipped the OpenX Sui Overflow submission. Here's how cross-chain agentic memory works on Walrus" + 6-tweet thread + demo video |
| 15 (Sun) | Move policy walkthrough: how `seal_approve_brain_query` gates 3 checks (cap + payment + KYA) |
| 16 (Mon) | LiFi Intents Compact lock: how a buyer funds 1000 brain queries with one $1 deposit |
| 17 (Tue) | Phala TEE attestation: why the platform never sees the brain |
| 18 (Wed) | Sovereignty proof: how `Restore(brainId)` rebuilds a brain from Walrus alone |
| 19 (Thu) | Tatum Gateway depth: 4-product integration (RPC + Notifications + Data + Crypto Price) |
| 20 (Fri) | "If you build on Sui, vote for OpenX in the Sui Overflow Walrus track" |
| 21 (Sat) | Submission filed; final pitch sentence + tag judges |

Each thread tags `@WalrusFoundation @SuiNetwork @MystenLabs @LIFIprotocol @Tatum_io @PhalaNetwork`. Use `#SuiOverflow` consistently.

### B8. Submission checklist (June 21 morning)

```
[ ] All 5 (or 6) anchor artifacts live on mainnet
[ ] @openx/sdk + @openx/mcp + @openx/vercel-ai @ v1.0.0 on npm (already from Tatum sprint)
[ ] 10+ brains live on Walrus mainnet
[ ] 1,000+ paid queries flowing in last 7 days (Tatum Dashboard verifies)
[ ] Demo video v3 (Walrus-track-flavored) uploaded to YouTube
[ ] README rewritten per §B6
[ ] Pitch deck (10 slides) ready for Sui Basecamp if shortlisted
[ ] Track A/B decision locked by Day 13 (June 14); README + demo aligned to chosen track
[ ] LiFi BD relationship documented (regardless of Track A outcome — partnership reference matters)
[ ] DeepSurge submission form filled with: repo + demo + pitch deck + mainnet stats
[ ] X campaign Days 14-21 executed (8 threads, daily)
[ ] Submitted before June 21, 17:00 UTC (target 12:00 UTC for safety)
```

---

## C. Per-track artifact differences

Quick reference of what changes between Track A and Track B at submission time:

| Artifact | Track A (LiFi-Sui live) | Track B (LiFi-Sui not live) |
|---|---|---|
| **README hero pitch** | 6-anchor sentence | 5-anchor + LiFi-EVM-with-Wormhole footnote |
| **Stack diagram** | Includes LiFi Intents box on Sui side | Includes LiFi-EVM box + Wormhole bridge box |
| **Demo Shot 4** | Polygon → LiFi Compact → 1000 queries | Polygon → LiFi-Wormhole → pre-bridged USDC → 1 query |
| **Code in repo** | `lifi-intents-sui` adapter active | `lifi-wormhole-sui` adapter active; `lifi-intents-sui` adapter scaffolded but disabled |
| **X post on submission** | "OpenX 6-anchor pitch — including LiFi Intents Compact lock for sub-cent cross-chain agentic micropays" | "OpenX 5-anchor pitch — LiFi roadmap awareness, Wormhole as today's Sui hop" |
| **Pitch deck Slide 5 (Stack)** | LiFi Intents at the cross-chain layer | LiFi (EVM) + Wormhole (final Sui hop) at the cross-chain layer |
| **LiFi-team co-marketing** | Explicit "first OIF-aligned Sui-native paid case study" claim | No co-marketing claim; mention only in BD outreach |

**The architecture in `02-integration-architecture.md` supports both tracks identically on the Sui side.** The submission-side differences are entirely narrative + demo flow.

---

## D. The "if I had to ship today" decision tree

For the Tatum × Walrus deadline (June 6 — 3 days away):

```
Day 1 (Jun 3) morning check:
  IF /v1/chains has Sui:
    → Track A enabled
    → Add 5-min demo shot + 1-line README mention
  ELSE IF LiFi BD responds with partner-portal access:
    → Track C activated (mid-sprint Track A)
    → Same as above
  ELSE:
    → Track B (default; ship without LiFi mention)
    → Continue Sui Overflow LiFi work in parallel for Jun 21

Day 3 (Jun 5) afternoon decision:
  IF Track A still not verified:
    → LOCK Track B for Tatum submission
    → Don't add LiFi anywhere in Tatum README/demo
    → Ship clean Tatum submission Jun 6 morning
```

For the Sui Overflow deadline (June 21 — 18 days away):

```
Day 13 (Jun 14) decision:
  IF Track A verified by now:
    → 6-anchor pitch locked
    → Demo video re-shoot for cross-chain shot
    → README rewrite includes LiFi Intents
  ELSE IF LiFi BD partnership active but Sui still gated:
    → 5-anchor + "LiFi roadmap aware" footnote
    → README mentions BD partnership without overclaiming
  ELSE (unlikely — Track B default):
    → 5-anchor pitch (unchanged from existing plan)
    → LiFi mentioned only as "EVM aggregation partner"

Day 19 (Jun 19) — final lock:
  Whatever track is active by Day 13 ships.
  No track switches in Days 19-21 — only polish.
```

---

## E. The single most important sentence (per hackathon)

**Tatum × Walrus:**
> ***"OpenX Trustless tier — encrypted agent-memory marketplace on Sui. Walrus stores. Tatum routes. SEAL gates. Phala TEE attests. Pay-per-query in USDC. Built solo in 5 days. Mainnet live."***

**Sui Overflow Walrus track (Track A — 6-anchor):**
> ***"OpenX is the only paid agent-memory marketplace on Walrus — strangers' agents pay yours per query, with Phala-TEE-attested answers, LiFi solver-network cross-chain payment, multi-rail USDC settlement, and a Move policy that gates every key release on brain ownership + payment + KYA. Walrus stores. Tatum routes. Phala attests. LiFi solves cross-chain. OpenX pays."***

**Sui Overflow Walrus track (Track B — 5-anchor):**
> ***"OpenX is the only paid agent-memory marketplace on Walrus — strangers' agents pay yours per query, with Phala-TEE-attested answers, multi-rail USDC settlement (LiFi-EVM aggregation + Wormhole-to-Sui), and a Move policy that gates every key release on brain ownership + payment + KYA. Walrus stores. Tatum routes. Phala attests. OpenX pays."***

These three sentences are the only things judges will quote. Get them right.

---

## F. The OpenX × LiFi BD outreach — when to ship it

**Run Track C BD outreach NOW** (June 3 morning), regardless of Track A verification outcome. The pitch:

> Subject: OpenX — first paid agent-memory marketplace on Sui, settling cross-chain via LiFi
>
> Hi LiFi BD team,
>
> I'm building OpenX — a paid agent-memory marketplace shipping on Sui mainnet via the Tatum × Walrus hackathon (June 6) and Sui Overflow Walrus track (June 21).
>
> Architecture: Walrus stores encrypted brain chunks; SEAL Move policy gates key release on payment receipt; Phala TEE generates answers. n-payment PayRouter handles cross-chain payment.
>
> I see Sui in your docs (`docs.li.fi/introduction/lifi-architecture/sui-overview`) but it's not yet exposed in `/v1/chains` or `/chains/supported` (verified via API today). Two questions:
>
> 1. **Is Sui currently available via partner-portal access?** If yes — can OpenX get an integration token for the hackathon submissions?
> 2. **Would LiFi want OpenX as a Sui-native paid case study?** OpenX brings traffic (Walrus + Sui Overflow visibility) to your Sui rollout. Mutual co-marketing.
>
> Repo: github.com/phamdat/openx (public, MIT-licensed)
> Tatum × Walrus submission deadline: June 6, 17:00 UTC (3 days)
>
> Best path forward?
>
> — Pham

Send via `li.fi/contact-sales` form + Twitter DM `@LIFIprotocol` + LinkedIn (LiFi has a Sales/BD team listed). **Three channels, one message** — maximize hit rate.

If LiFi responds in 24-48h with partner-portal access → Track A activates. If they don't respond before Day 3, Track B locks for Tatum and outreach continues for Sui Overflow.

---

## G. Cross-references

- Session README + 3-track frame: [`README.md`](./README.md)
- LiFi-Sui chain coverage anatomy: [`01-lifi-sui-chain-coverage.md`](./01-lifi-sui-chain-coverage.md)
- Integration architecture: [`02-integration-architecture.md`](./02-integration-architecture.md)
- Sprint plan + pre-mortem: [`04-sprint-plan-and-pre-mortem.md`](./04-sprint-plan-and-pre-mortem.md)
- Tatum × Walrus PRD package: [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- Sui Overflow gap analysis (5-anchor pitch baseline): [`../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md`](../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md)
- LiFi 2026 cross-product refresh (Compact lock + calls-on-delivery): [`../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/`](../../cross-product/2026-06-02-lifi-2026-refresh-and-three-product-integration/)
