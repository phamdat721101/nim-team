# 03 — Gap Analysis + 20-Day Build Plan to Overflow Submission

**Generated:** 2026-06-01
**Frame:** Cross-reference §02 (agentic-Sui state) with the OpenX product surface (already detailed in `../2026-05-31-walrus-integration-and-memory-thesis/01-openx-product-context.md` and the Tatum × Walrus PRD package). Score the gaps. Pick anchors. Sequence the 20-day sprint to June 21 deadline.
**Methodology:** `gstack` `/opportunity-solution-tree` + `/sprint-plan` + `/pre-mortem`.

---

## §1. The 8 ecosystem gaps, scored

Same rubric used in the May 30 Kinetic Somnia gap analysis: each gap scored 1-5 on three axes (max 15).

- **OpenX-fit** — how much of OpenX's existing surface fills this gap with no new product?
- **Build-effort to claim** — how fast can OpenX visibly own the gap by June 21?
- **Moat-defensibility** — how hard is it for the next builder to copy?

| # | Gap | OpenX-fit | Build-effort | Moat | **Total** | Verdict |
|---:|---|:-:|:-:|:-:|:-:|---|
| 1 | **Paid agent-memory marketplace** | 5 | 5 | 5 | **15/15** | **Anchor pitch** |
| 2 | **Encryption-during-compute** (Phala TEE + Seal) | 5 | 5 | 5 | **15/15** | **Anchor pitch** |
| 3 | Multi-rail buyer payments (n-payment PayRouter) | 5 | 5 | 4 | 14/15 | Strong support |
| 4 | KYA-credentialed agent identity at Move-policy layer | 5 | 4 | 5 | 14/15 | Strong support |
| 5 | Cognitive-memory primitives (L1/L2/L3 + decay) | 5 | 5 | 4 | 14/15 | Differentiator |
| 6 | Per-brand Walrus Sites brain landing pages | 3 | 3 | 3 | 9/15 | Defer to post-Overflow |
| 7 | Cross-agent paid Move-policy query (Kinetic pattern) | 2 | 2 | 5 | 9/15 | Out of scope (Kinetic-only) |
| 8 | Bundle composition primitive (paid bundles) | 4 | 2 | 3 | 9/15 | Defer to post-Overflow |

**Five anchor-strength gaps** (1-5) are all 14-15/15. **OpenX uniquely fills five things at once that no competitor combines.** That combination *is* the pitch.

---

## §2. The 5-anchor pitch matrix

For the Overflow Walrus track submission, the matrix that wins is:

| # | Anchor | Why it wins judges | Concrete proof artifact |
|---:|---|---|---|
| 1 | **Paid agent-memory marketplace on Walrus** | Walrus + Seal + payment in one product, mainnet, working | Live `openx.so/marketplace` + Walrus blob IDs visible at `walrusscan.app` |
| 2 | **Encryption-during-compute via Phala TEE + Seal** | Strictly stronger blindness than MemWal's relayer model | TEE-attested answer hashes returned with every `ask()` query |
| 3 | **Multi-rail buyer payments** via n-payment PayRouter | Buyers on EVM (Base USDC, x402) AND Sui (Sui-USDC) AND off-ramp (Stripe) — uniquely cross-chain | x402 + Sui-USDC payment receipts, side-by-side in demo |
| 4 | **KYA-gated Move policy** (`seal_approve_brain_query`) | Three on-chain checks: brain cap + payment receipt + KYA tier. Real, not mock | Sui mainnet package ID; revert tests showing each check rejects |
| 5 | **Sovereignty-proof endpoint** | Brain rebuildable from Walrus alone with OpenX's DB disabled | `/v3/brains/:id/sovereignty-proof` returning verifiable manifest |

These five together form the Overflow submission. **All five are already specced + delivered by June 6 in the Tatum × Walrus PRD package.** Days 7-21 are pure polish.

---

## §3. Track decision (locked)

**Submit to the Walrus specialized track. $70K pool. Highest fit.**

Why not Agentic Web (the other obvious fit):
- Agentic Web has 80-150 expected submissions vs Walrus's 60-100.
- Agentic Web judges weight "agent autonomy + transactional behavior" — OpenX's brain is a passive resource that *gets* queried, not an autonomous decision-maker.
- Walrus track judges weight "Walrus as substrate + verifiable data" — OpenX's exact category fit.
- Walrus track judges = Walrus core team + OpenZeppelin + OtterSec, all technical. They will inspect `seal_approve_brain_query` Move code line-by-line.

If a 2nd builder joined the project, a parallel Agentic Web submission with Kinetic's `SomniaAgentMarket` Sui port could double up. **Solo: stay in Walrus.**

---

## §4. The 20-day sprint plan (June 1 → June 21)

The plan compounds with the Tatum × Walrus PRD package, doesn't replace it. Days 1-5 are the Tatum × Walrus sprint already committed; Days 6-21 layer Overflow polish on the same artifacts.

### Phase 1 — Days 1-5 (June 2-6): Tatum × Walrus sprint (already specced)

Detailed in [`../2026-06-01-tatum-walrus-memwal-prds/05-prd-hackathon-submission.md`](../2026-06-01-tatum-walrus-memwal-prds/05-prd-hackathon-submission.md). Outputs:
- Walrus + Quilt + SEAL Move policy on Sui mainnet
- Tatum Gateway as Sui RPC + Notifications + Crypto Price API
- `@openx/sdk` 4-verb facade + `@openx/mcp` server
- Sovereignty-proof endpoint + cost dashboard
- Tatum × Walrus submission shipped June 6 by 17:00 UTC

**Critical:** every artifact built for Tatum × Walrus is reusable for Overflow. Don't re-engineer.

### Phase 2 — Days 6-7 (Jun 7-8): Recovery + Overflow registration

| Day | Task |
|---|---|
| Sat Jun 7 (rest day) | Watch Tatum × Walrus results announcement; build-in-public post (regardless of placement) |
| Sun Jun 8 | Register for Overflow on `deepsurge.xyz/hackathons/b587dc0c-...` (Walrus track); join Sui Discord / Walrus Discord; introduce OpenX in `#hackathon` channels |

### Phase 3 — Days 8-12 (Jun 9-13): Mainnet polish + traction signals

The Walrus track judges will check live mainnet usage data, not just demos. This phase generates that data.

| Day | Task | Output |
|---|---|---|
| Mon Jun 9 | npm publish: `@openx/sdk` v1.0.0 + `@openx/mcp` v1.0.0 (real publish, not dry-run) | Public packages live |
| Tue Jun 10 | Tutorial cross-post to dev.to + Hashnode + Mirror: *"Encrypted agent-memory marketplace on Walrus + Sui — a 5-day sprint"* | Three tutorial posts live |
| Wed Jun 11 | Onboard 5 reference brains to mainnet — friends + Sui Discord asks. **Real data accumulating.** | 5 brains live, visible counts on `/marketplace` |
| Thu Jun 12 | Drive 100+ paid queries through the brains. Personal buyer-agent flow + asks to friends with bots. | Tatum Dashboard + Sui mainnet show real volume |
| Fri Jun 13 | Demo days happening (per Overflow timeline). Watch + take notes on competing projects. **Pre-pitch screening risk:** if Overflow shortlists pre-deadline, OpenX needs to be ready by Jun 13 not Jun 21. Confirm during registration. | Notes on competitive landscape |

### Phase 4 — Days 13-17 (Jun 14-18): Demo video v3 + pitch deck

Days 6 video was Tatum × Walrus-flavored. Overflow needs an Overflow-flavored re-cut.

| Day | Task |
|---|---|
| Sat Jun 14 | Re-shoot demo v3 — Walrus track-flavored. Lead with Walrus blob ID + Seal Move policy + sovereignty proof. ~3 min target. |
| Sun Jun 15 | Pitch-deck draft — 10 slides, Sui Basecamp-ready (in case shortlisted): problem · solution · stack composition · live data · roadmap · ask. |
| Mon Jun 16 | README rewrite — Overflow Walrus-track-flavored (not Tatum-flavored). Lead with the 5-anchor matrix from §2. |
| Tue Jun 17 | X campaign for Community Award — daily build-in-public posts, tag `@WalrusFoundation @SuiNetwork @MystenLabs`, use #SuiOverflow hashtag. Sui voters need to see OpenX in their feed. |
| Wed Jun 18 | Collect feedback from Sui Discord on tutorial posts, demo video. Iterate. |

### Phase 5 — Days 18-20 (Jun 19-21): Submission

| Day | Task |
|---|---|
| Thu Jun 19 | Final demo video v3 upload to YouTube. Final pitch deck. Final README. Run through submission form (DeepSurge) with a complete dry-run. |
| Fri Jun 20 | Pre-submission rest. **Do not break things on the last day.** Verify all artifacts (mainnet contracts, Walrus blobs, npm packages, tutorial posts, X campaign) still live. |
| Sat Jun 21 (deadline) | Submit by 12:00 UTC for safety. Pen the X-thread submission post tagging Walrus + Mysten + Sui Foundation. Cross-post to Walrus Discord + Sui Discord `#overflow` if it exists. |

**Submission deadline:** June 21, 2026. Submit before 12:00 UTC for safety buffer.

---

## §5. Two-hackathon-on-one-codebase economics

The same Trustless tier code ships to both hackathons. Total combined sprint:

| Phase | Days | Outputs |
|---|---:|---|
| Tatum × Walrus PRD execution | 5 | Trustless tier on mainnet, npm packages, Tatum integration |
| Recovery + registration | 2 | Overflow registered, Sui Discord active |
| Mainnet traction phase | 5 | npm published, tutorials, 5 brains live, 100+ paid queries |
| Demo + pitch deck | 5 | Walrus-flavored demo v3, 10-slide deck, README rewrite, X campaign |
| Submission | 3 | Overflow filed |
| **Total** | **20 days** | **Two hackathon submissions, one product** |

**Engineering net new code over the Tatum × Walrus PRD baseline:** *zero.* All Phase 3-5 work is content + traction + polish.

---

## §6. Realistic prize math

Two hackathons, two prize lines:

| Hackathon | Track | Realistic outcome | Stretch outcome |
|---|---|---:|---:|
| **Tatum × Walrus** | (only one track) | $400-$1,000 | $1,000 (1st + both bonuses) |
| **Sui Overflow Walrus** | $70K pool | $7,500-$30,000 (4th-2nd) | $70,000 (1st + Community Award) |
| Sui Overflow Community Award (voting) | $25K shared | $0-$2,500 (rough median if shortlisted) | $25,000 (perfect voting alignment) |
| **Combined realistic** | | **$8K-$33K** | **~$96K** |

**Plus:** "$250K+ in value" Overflow non-monetary (audit credits from OtterSec, hands-on support, ecosystem grants). And both hackathon journeys generate BD lanes (Mysten + Tatum + OpenZeppelin + Walrus + sponsor judges) that are harder to value but compound over months.

---

## §7. Pre-mortem (what could break)

Same lens as the Tatum × Walrus and Kinetic Somnia sessions. Per-hackathon risks already covered; **net-new risks for Overflow** beyond June 6:

| Risk | Likelihood | Severity | Mitigation |
|---|---|---|---|
| Overflow has tighter pre-screening before June 13 demo days | Med | High | Verify on registration; if true, advance Phase 4 polish into Phase 3 |
| Walrus track has surprise enterprise submission (Alibaba, Mysten internal team, etc.) that out-engineers OpenX | Low | High | OpenX's commercial-layer + multi-rail differentiation is unique; can't be matched without rebuilding the whole stack. Stay focused. |
| Mysten team submits an "OpenX competitor" through MemWal pivot | Very low | High | If they had it built, they'd ship it. They won't surprise-launch competing infrastructure during their own hackathon. |
| Sui mainnet outage during demo days or submission | Low | High | Pre-record everything; multi-region Tatum Gateway already provides failover |
| Walrus mainnet pricing changes mid-sprint | Low | Med | Already $0.023/GB/mo USD-pegged — by design stable |
| OpenTusk creator submits a "OpenTusk + payments" competitor | Med | Med | OpenX's positioning ("OpenTusk stores. OpenX pays.") explicitly anticipates and absorbs this. They'd be playing catch-up |
| Solo builder burnout across 20-day sprint stacked on 5-day sprint | High | Med | Phase 2 = 2 rest days. Phase 5 = no engineering, only polish. Sleep schedule is non-negotiable. |
| Community Award X campaign doesn't get traction | Med | Low | Tag aggressively; cross-post Sui-relevant Discord channels; use #SuiOverflow + #BuildOnSui consistently. Even modest traction beats none. |
| Phase 3 mainnet brain onboarding fails to recruit 5 friends | Med | Med | Self-onboard 5 different brain themes; clearly fake-ish but real on-chain volume still impresses judges |

**Top concern:** burnout. The Tatum × Walrus sprint already costs significant energy. Two ways to mitigate: (a) Phase 2's 2 rest days are non-skippable; (b) anything skip-able in Phase 4-5 is content polish, not engineering — reducible if needed.

---

## §8. The single most important pitch sentence

For Overflow Walrus track, the pitch sentence the README + demo + X submission post all lead with:

> ***OpenX is the only paid agent-memory marketplace on Walrus — strangers' agents pay yours per query, with Phala-TEE-attested answers, multi-rail USDC settlement, and a Move policy that gates every key release on (brain ownership + payment + KYA). Walrus stores. Tatum routes. Phala attests. OpenX pays.***

That's 60 words. Every word maps to something OpenX uniquely ships. Use it everywhere.

---

## §9. Sub-decisions captured

- **Track:** Walrus (locked).
- **Scope:** Trustless tier only; Standard tier is mentioned as multi-tier but not the submission focus.
- **Team size:** Solo (Pham). Mention Claude-Code-as-pair-programmer in pitch deck.
- **Demo video v3 length:** ~3 minutes (Overflow handbook precedent).
- **Pitch deck length:** 10 slides max.
- **Code license:** MIT (matches Sui ecosystem norm).
- **Submission Wallet:** the same Sui mainnet wallet from Tatum × Walrus + npm packages.
- **Community Award strategy:** active X presence Days 14-21; daily #SuiOverflow posts.
- **Sui Basecamp pitch (if shortlisted):** prepare 5-min talk based on the 10-slide deck.

---

## §10. Take-aways

- **OpenX uniquely fills 5 of 8 ecosystem gaps** — and the 5 are exactly the Walrus-track judging axes.
- **Track decision is locked: Walrus.** $70K pool, technical judges, tightest fit.
- **Zero new engineering** beyond the Tatum × Walrus PRD package. Days 7-21 are content + traction + polish.
- **Realistic combined prize haul: $8K-$33K.** Stretch: ~$96K. Plus BD lanes worth more.
- **Submit before June 21, 17:00 UTC** (target 12:00 UTC for safety).

## §11. Cross-references

- Session README: [`README.md`](./README.md)
- Overflow teardown: [`01-overflow-2026-teardown.md`](./01-overflow-2026-teardown.md)
- Agentic Sui state: [`02-agentic-sui-state.md`](./02-agentic-sui-state.md)
- **Tatum × Walrus PRD package** (the engineering substrate, must ship by June 6): [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
- OpenTusk teardown (May 31): [`../2026-05-31-opentusk-competitive-analysis/`](../2026-05-31-opentusk-competitive-analysis/)
- Walrus integration thesis (May 31): [`../2026-05-31-walrus-integration-and-memory-thesis/`](../2026-05-31-walrus-integration-and-memory-thesis/)
- Kinetic Somnia gap session (alternative chain bet, parallel sprint): [`../../kinetic/2026-05-30-somnia-gap-and-build-plan/`](../../kinetic/2026-05-30-somnia-gap-and-build-plan/)
- n-payment v0.19 (PayRouter substrate for the multi-rail anchor): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/`](../../n-payment/2026-06-01-sdk-v019-deep-dive/)
