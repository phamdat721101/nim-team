# 04 — Sprint Plan + Pre-Mortem + Tripwires

**Generated:** 2026-06-02
**Lens:** `/sprint-plan` + `/pre-mortem` (Gstack)

---

## TL;DR

20-day sprint extending the existing OpenX plan with LiFi-conditional work. Day 1 (June 3) is the gating day — Track A verification + BD outreach launch + Track B baseline work in parallel. Daily Track decisions Days 2-13 keep options open without forcing premature commits. Pre-mortem covers 6 failure modes; each has a documented fallback. Solo-operator capacity is the largest risk; mitigation is non-skippable rest days.

---

## A. The 20-day master sprint

Stacks the LiFi-conditional work onto the existing OpenX 20-day plan from `../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md`. New LiFi additions in **bold**.

### Phase 1 — Days 1-5 (June 3-7): Tatum × Walrus sprint

| Day | Existing OpenX work | **NEW LiFi work** | Output |
|---|---|---|---|
| **Day 1 (Tue Jun 3)** | Tatum signup + Sui RPC swap + Walrus client integration | **Run Track-A verification (`/v1/chains` + `/chains/supported`)** | Track A/B status known |
| | | **Send LiFi BD outreach (Track C) via 3 channels** | BD message dispatched |
| | | **Build Track B `BrainEscrow` Move object (~80 LOC)** | Track B receipt source ready |
| **Day 2 (Wed Jun 4)** | Quilt batching + SEAL Move policy on mainnet | **Build `seal_approve_brain_query` with both receipt-type branches (~150 LOC)** | Mainnet policy live; Track A & B both supported |
| | | **Re-run Track-A verification** | Track decision firming |
| **Day 3 (Thu Jun 5)** | `@openx/sdk` 4-verb facade + `@openx/mcp` server | **Build `lifi-wormhole-sui` n-payment adapter (~200 LOC)** | Track B PayRouter flow ready |
| | | **Lock Track decision for Tatum** by 17:00 UTC | Tatum submission scope locked |
| **Day 4 (Fri Jun 6 morning)** | Tatum Notifications + cost dashboard + Restore endpoint | **IF Track A: also build `lifi-intents-sui` adapter (~250 LOC)** | Optional Track A code |
| | | Demo video + README + LiFi addition (conditional) | Tatum submission package |
| **Day 5 (Fri Jun 6 afternoon — DEADLINE)** | Tatum × Walrus submission filed by 12:00 UTC (5h buffer) | **X post tagging Tatum + Walrus + LiFi (if Track A)** | **TATUM SUBMITTED** |

**Critical constraint:** Day 1-3 LiFi work cannot delay Days 1-3 OpenX core work. The LiFi Move-policy branch + Track B adapter are **tractable in parallel** because they integrate at the PayRouter layer (n-payment side), not the OpenX Move side. If LiFi work blocks at any point, **abandon it for Tatum** and keep moving.

### Phase 2 — Days 6-7 (June 7-8): Recovery + Track decision lock

| Day | Activity | Output |
|---|---|---|
| Sat Jun 7 (rest) | Rest day. Watch Tatum × Walrus result announcement. | None forced |
| | Public build-in-public X post: *"OpenX Tatum × Walrus shipped. Next stop: Sui Overflow."* | Public continuation signal |
| Sun Jun 8 | **Final Track decision for Sui Overflow.** Re-check LiFi `/v1/chains` + BD response status. | Sui Overflow Track A/B locked |
| | Register for Sui Overflow on `deepsurge.xyz/...` | Registered |
| | **IF Track A active: build `lifi-intents-sui` adapter if not done in Phase 1** | Track A adapter complete |
| | Sui Discord + Walrus Discord intro post | Community presence started |

### Phase 3 — Days 8-12 (June 9-13): Mainnet polish + traction

| Day | Existing work | **NEW LiFi work** |
|---|---|---|
| Mon Jun 9 | npm publish: `@openx/sdk` v1.0.0 + `@openx/mcp` v1.0.0 | **npm publish n-payment v1.x with new `lifi-*` adapters** |
| Tue Jun 10 | Tutorial cross-post to dev.to + Hashnode + Mirror | **Add LiFi-track section to tutorial** |
| Wed Jun 11 | Onboard 5 reference brains to mainnet | **Onboard 1 cross-chain-buyer brain** (buyer pays from Polygon, brain on Sui) |
| Thu Jun 12 | Drive 100+ paid queries through brains | **Demo cross-chain payment loop in live data** |
| Fri Jun 13 | Demo days + competitive scan | **Last-call Track A/B switch** if needed |

**Critical:** Day 13 is the final Track decision lock for Sui Overflow demo video. Days 14-17 polish whatever is locked. **No more switches after Day 13.**

### Phase 4 — Days 14-17 (June 14-17): Demo video v3 + pitch deck

| Day | Activity |
|---|---|
| Sat Jun 14 | Re-shoot demo v3 — Walrus-track-flavored. Locked at 5-anchor or 6-anchor per Day 13 decision. |
| Sun Jun 15 | Pitch deck (10 slides) — Sui Basecamp-ready. Includes LiFi where applicable. |
| Mon Jun 16 | README rewrite — Walrus-track flavored, with LiFi narrative per locked track. |
| Tue Jun 17 | X campaign Day 1 of 8 (per `03-hackathon-deliverables.md` §B7) |

### Phase 5 — Days 18-20 (June 18-21): Submission

| Day | Activity |
|---|---|
| Wed Jun 18 | X campaign Days 2 |
| Thu Jun 19 | Final demo video v3 upload. Pitch deck final. README final. Submission dry-run on DeepSurge. X campaign Day 3 |
| Fri Jun 20 | Pre-submission rest. **Don't break things.** Verify all artifacts (mainnet, npm, Walrus, Tatum, LiFi) still live. X campaign Day 4 |
| **Sat Jun 21 (DEADLINE)** | Submit by 12:00 UTC for safety. X submission post. Cross-post Discord. **SUI OVERFLOW SUBMITTED.** X campaign Day 5 |

---

## B. Daily LiFi-status check (the Day 1-13 ritual)

A 30-second daily check at 09:00 keeps Track A/B status fresh:

```bash
#!/bin/bash
# daily-lifi-check.sh
echo "=== LiFi Sui status check $(date) ==="

# Classic API check
SUI_IN_CLASSIC=$(curl -s "https://li.quest/v1/chains" | \
  jq '[.chains[] | select(.chainType != "EVM")] | length')
echo "Non-EVM chains in /v1/chains: $SUI_IN_CLASSIC"
[ "$SUI_IN_CLASSIC" -gt 0 ] && echo "  ⚠️ Check for Sui specifically"

# Intents API check
SUI_IN_INTENTS=$(curl -s "https://order.li.fi/chains/supported" | \
  jq '[.[] | select(.chainType == "MoveVM")] | length')
echo "MoveVM chains in /chains/supported: $SUI_IN_INTENTS"

# BD response check (manual — check email/Twitter/LinkedIn)
echo "Manual: check LiFi BD response across email/X/LinkedIn"

# Track decision suggestion
if [ "$SUI_IN_CLASSIC" -gt 0 ] || [ "$SUI_IN_INTENTS" -gt 0 ]; then
  echo "→ Switch to Track A if not already there"
elif [ "$SUI_IN_CLASSIC" -eq 0 ] && [ "$SUI_IN_INTENTS" -eq 0 ]; then
  echo "→ Continue Track B (default)"
fi
```

Run this every morning Days 1-13. Mid-sprint Track A activation is supported by the architecture.

---

## C. Pre-mortem — six failure modes with documented fallbacks

### C1. Failure mode 1 — Solo-operator burnout

**Likelihood:** **High** (most likely failure mode).

**Why:** 20-day sprint stacked on existing Tatum × Walrus 5-day intensive sprint. Pham is solo. Adding LiFi work *is* additional load.

**Tripwire:** if at any morning standup Pham's energy is below 4/10 self-rated, that day's LiFi work is dropped (OpenX core work continues at reduced pace).

**Mitigation:**
- Phase 2 (Days 6-7) rest days are **non-skippable**
- Phase 5 Days 19-20 are no-engineering buffer
- LiFi work always cuts before OpenX core work
- Sleep 8h every night; no compromises

### C2. Failure mode 2 — LiFi-Sui never verifies (Track A never activates)

**Likelihood:** Medium (~40%). LiFi may not ship Sui in production within 20 days.

**Tripwire:** Day 13 (June 14) — if `/v1/chains` still shows no Sui AND BD hasn't responded with partner-portal access, Track B is locked.

**Mitigation:**
- Track B is fully designed and shippable
- 5-anchor pitch (without LiFi) still wins Sui Overflow Walrus track
- LiFi-EVM + Wormhole story is honest and credible
- BD outreach continues regardless — relationship matters even if integration doesn't ship in time

### C3. Failure mode 3 — LiFi BD doesn't respond before Tatum deadline

**Likelihood:** Medium (~50%). 3 days is a short turnaround for cold BD.

**Tripwire:** Day 3 (June 5) afternoon — if no BD response by then, Track C is locked out for Tatum (continues for Sui Overflow).

**Mitigation:**
- Track C BD outreach is 3-channel from Day 1 (email + Twitter + LinkedIn) → maximize hit rate
- Even non-response is fine — we ship Track B for Tatum anyway
- Continue weekly BD follow-ups through Sui Overflow window
- LiFi BD response by Day 8 still unlocks Track A for Sui Overflow

### C4. Failure mode 4 — Wormhole bridge fails or is rate-limited mid-sprint

**Likelihood:** Low (~15%). Wormhole has been stable.

**Tripwire:** Day 3 — if Track B integration test fails on Wormhole, switch to Allbridge or Sui Bridge as fallback.

**Mitigation:**
- Test Wormhole Polygon → Sui transfer on Day 1 with $1 USDC
- Document fallback: Allbridge Core (similar API surface, smaller liquidity)
- Sui-side `BrainEscrow` Move object is bridge-agnostic — accepts any source
- Worst case: skip cross-chain demo; show buyer arriving with pre-bridged Sui USDC

### C5. Failure mode 5 — `seal_approve_brain_query` Move policy reverts in production

**Likelihood:** Low-Medium (~25%). Move policy logic + bridge attestation parsing is complex.

**Tripwire:** Day 2 — if Move tests fail on mainnet deployment, simplify policy (skip KYA check, ship cap+payment only) and document the simplification.

**Mitigation:**
- Build Move policy on Sui devnet first; test all revert paths before mainnet
- Have a "simplified mode" feature flag — skip KYA if attestation fails (fall back to brain-cap + payment-only)
- Tatum demo can use Sui devnet in worst case (pre-announce in README)
- For Sui Overflow Days 8-13, restore full policy after Tatum

### C6. Failure mode 6 — Sui mainnet outage during demo days or submission

**Likelihood:** Very Low (~5%).

**Tripwire:** Real-time monitoring of Sui mainnet status.

**Mitigation:**
- Pre-record everything (don't rely on live demos)
- Multi-region Tatum Gateway provides failover for RPC
- Walrus mainnet is independent of Sui mainnet for storage
- If Sui is down on submission day, document it in submission and link evidence (Sui status page screenshot)

---

## D. Tripwire summary — when to abandon LiFi work entirely

LiFi integration is **always optional** for OpenX submissions. If any of these triggers fire, drop LiFi and ship OpenX core:

| Trigger | Date | Action |
|---|---|---|
| LiFi `/v1/chains` still no Sui AND BD silent | Day 13 (Jun 14) | Lock Track B for Sui Overflow |
| Wormhole integration fails mainnet test | Day 3 (Jun 5) | Drop cross-chain demo for Tatum; defer for Sui Overflow |
| Solo-op energy < 4/10 multi-day stretch | Any day | Drop LiFi work, keep OpenX core |
| LiFi BD opens partnership but with terms incompatible with hackathon timing | Any day | Continue Track B + relationship-only Track C |
| Move policy revert in production not resolvable in 1 day | Day 2 | Simplify policy (skip KYA), ship anyway |

The OpenX core (Walrus + SEAL + Tatum + `@openx/sdk`/`@openx/mcp`) **does not depend on LiFi.** Both hackathon submissions ship with or without LiFi. Don't let LiFi work hold OpenX hostage.

---

## E. Resource allocation across the 20 days

Solo-operator total budget: ~120 working hours over 20 days (6h/day average, with rest days non-working).

| Phase | Days | Hours | OpenX core | LiFi |
|---|---:|---:|---:|---:|
| Phase 1 (Tatum sprint) | 5 | 40 | 30 | 10 |
| Phase 2 (Recovery + decision) | 2 | 8 | 4 | 4 |
| Phase 3 (Polish + traction) | 5 | 30 | 25 | 5 |
| Phase 4 (Demo + deck) | 4 | 24 | 20 | 4 |
| Phase 5 (Submission) | 4 | 18 | 15 | 3 |
| **Total** | **20** | **120** | **94** | **26** |

LiFi work is **22%** of the total time budget. If LiFi blocks, the 26 hours redirect to OpenX polish (more brains onboarded, better tutorials, stronger demo). **No wasted time.**

---

## F. The single-question litmus test

Every morning during the sprint, ask:

> *"If I had to ship the Sui Overflow submission today with what currently works, would I be proud of it?"*

If yes → LiFi work is icing. Do it carefully; don't break the cake.
If no → focus exclusively on OpenX core for the day. LiFi waits.

By Day 13 (June 14), the answer must be **yes** — that's when Track decisions lock. Days 14-21 are pure polish.

---

## G. The "what success looks like" by track

### G1. Track A success (LiFi-Sui live)

By June 21:
- 10+ brains live on Walrus mainnet
- 1,000+ paid queries flowing
- LiFi Compact lock active (sub-cent unit economics demonstrated)
- 6-anchor pitch deployed across README + demo + pitch deck
- BD partnership documented (LiFi co-tweets the integration)
- **Realistic prize:** $30K (1st place Walrus track) + $10-25K Community Award if voting strong = **$40-55K**
- Stretch: $70K Walrus 1st + $25K Community = **$95K**

### G2. Track B success (default; LiFi-Sui not live)

By June 21:
- 10+ brains live on Walrus mainnet
- 1,000+ paid queries flowing
- LiFi-EVM + Wormhole cross-chain working (10-min bridge time)
- 5-anchor pitch + LiFi-roadmap mention
- BD partnership in conversation
- **Realistic prize:** $7.5-15K (top-3 Walrus track) + small Community Award = **$10-18K**
- Stretch: $30K (1st) + $10K Community = **$40K**

### G3. Track C success (BD partnership wins regardless of integration timing)

Independent of Track A or B integration shipping:
- LiFi BD relationship documented and active
- OpenX cited as Sui-native referenceable customer in LiFi materials
- Joint co-marketing post on LiFi blog or social
- **Future value:** when LiFi-Sui ships publicly, OpenX is the named launch partner
- **Compounds:** unlocks OpenX/LiFi enterprise BD lanes for late 2026

**Best-case combined outcome:** Track A + Track C both succeed → $50-95K hackathon prize + LiFi co-marketing relationship + Sui ecosystem flagship status.

**Worst-case combined outcome:** Track B + Track C silent → $10-18K hackathon prize + lessons learned for future LiFi-Sui rollout.

Either way, OpenX submissions are competitive on their core merits regardless of LiFi integration depth.

---

## H. The most important sentence

> ***LiFi integration is optional polish on top of OpenX core. The Move policy, Walrus storage, SEAL gating, Phala TEE, and Tatum integration are what win both hackathons. LiFi is the cherry on top — pursue it because it strengthens the pitch, not because the submission depends on it. If at any point LiFi work threatens the OpenX core sprint, drop LiFi.***

This is the discipline that gets us to the finish line on time, with a strong submission, regardless of which Track activates.

---

## I. Cross-references

- Session README + 3-track frame: [`README.md`](./README.md)
- LiFi-Sui chain coverage anatomy: [`01-lifi-sui-chain-coverage.md`](./01-lifi-sui-chain-coverage.md)
- Integration architecture: [`02-integration-architecture.md`](./02-integration-architecture.md)
- Hackathon deliverables: [`03-hackathon-deliverables.md`](./03-hackathon-deliverables.md)
- OpenX existing 20-day sprint baseline: [`../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md`](../2026-06-01-sui-overflow-2026-gap-analysis/03-gap-analysis-and-build-plan.md)
- OpenX Tatum × Walrus 5-day sprint: [`../2026-06-01-tatum-walrus-memwal-prds/05-prd-hackathon-submission.md`](../2026-06-01-tatum-walrus-memwal-prds/05-prd-hackathon-submission.md)
