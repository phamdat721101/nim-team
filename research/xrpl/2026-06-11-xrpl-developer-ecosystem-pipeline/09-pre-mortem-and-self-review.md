# 09 — Pre-mortem and self-review

> Tigers (real problems) / Paper Tigers (overblown concerns) / Elephants (unspoken worries) stress test on the 90-day XRPL pipeline, plus path from Gstack 41.7/45 → 45/45 by Day-180. Mirror of OpenLoop/arb-loop pre-mortem with XRPL-specific risks.

## Tigers (real problems, must address before/during the sprint)

### Tiger 1 — Ripple authors XLS-x402-equivalent before us (Anchor A killshot)

**Why it's a Tiger:** if Ripple's internal team drafts an "official" agentic-transactions XLS in the next 30-60 days, our Anchor A becomes redundant or a fast-follow at best. Drops Anchor A from 44/45 → 28/45 (loses F3 only-X + F7 burden-of-proof + F12 contrarian-defensible).

**Severity:** HIGH

**Probability:** Medium (~30%) — Ripple is publicly stepping back per June 2026 announcement, but the agentic-transactions docs section being live suggests internal interest. They may be drafting silently.

**Mitigation playbook:**
1. **Day-1 Discord intro post** in `#standards-discussions` locks our public commitment to authoring this XLS — signals to any Ripple-internal author "this is being community-led; coordinate with us"
2. **Day-7 GitHub Discussion thread opens publicly** — first-author-of-record on the canonical XLS-Standards repo
3. If Ripple announces a competing internal XLS draft Days 8-30, **immediately offer to merge proposals** — frame as "great minds, let's align" not "you stepped on me"
4. If Ripple's draft is incompatible with our reference impl, we still have n-payment v0.25 ref impl as our defensible fork-line — shippable independently

**Pre-ship action items:**
- [x] Day 1 Discord intro post (in pipeline § Week 1)
- [x] Day 7 thread open (in pipeline § Week 2)
- [ ] Pre-emptively reach out to Ripple DevRel team Day 1 (the 2026-06-09 email) — get a read on whether internal drafting is happening

**Verdict:** mitigated by sequencing. Risk persists but bounded.

### Tiger 2 — Clio PR review cycle exceeds 90 days

**Why it's a Tiger:** XRPLF/clio reviewers have day jobs at Ripple/XRPLF — review cycles can be slow. Tequ's NFTokenMintOffer was a feature amendment with full activation cycle (months). Even our small PR (parseX402Envelope) could see 60-120 day review.

**Severity:** Medium-High

**Probability:** Medium (~40%)

**Mitigation:**
1. **Scope C1 narrowly** — the PR is a non-breaking API field addition, not a protocol change. Lower controversy = faster review.
2. **Open `[WIP]` PR by Day 60** (already in pipeline) — gives 30+ days for at least one review round before Day 90 milestone
3. **Fallback C1d** — if C1a stalls, ship a test-coverage PR (Day 75) which is purely additive, easier to merge
4. **Day-90 success criterion is "merged OR in active review with positive maintainer signals"** — not strict merge requirement
5. **Persistence beyond Day 90** — the merge can land Day 100-150 and still earn the credibility signal toward XRPLF org membership

**Verdict:** acceptable risk; success criteria already accommodate slippage.

### Tiger 3 — Capacity collision with OpenLoop + arb-loop main sprints

**Why it's a Tiger:** OpenLoop sprint Jul 1-30 is 7.2h/day; arb-loop sprint Aug 1-30 is 7.6h/day. Adding XRPL pipeline ~1.2h/day average puts us at ~8.4-8.8h/day during overlap weeks. Sustainable for 90 days but no buffer for personal life, sickness, or unforeseen blockers.

**Severity:** Medium

**Probability:** High (~70% that something slips at some point)

**Mitigation:**
1. **Front-load Anchor A + B in Days 1-30** (Jun 18 — Jul 17) — most XRPL hours BEFORE OpenLoop sprint peak
2. **Anchor C runs Sat/Sun-heavy** — 2-3h Saturday writing + 30 min Sunday inbox is the rhythm; doesn't compete with weekday OpenLoop/arb-loop
3. **Pre-defined cut-line:** if mid-sprint check Day-45 shows pipeline behind, cut C2 from 12 → 8 Vietnamese posts; preserve A + B + C1
4. **Buffer day each Tuesday** — explicitly no XRPL work; recovery + slack
5. **Consider deferring arb-loop start to Aug 8** if XRPL Anchor A is critical-path Day 30-45

**Verdict:** managed via front-loading + explicit cut-line. Pipeline survives 1-2 missed weeks without failing primary anchors.

### Tiger 4 — XLS-547 review consumes all standards-committee attention

**Why it's a Tiger:** Angell + Thpt's XLS-547 is the more popular proposal (AMM v2 has direct DeFi value). Our XLS-x402 (agentic) competes for reviewer mindshare in the same XRPLF/XRPL-Standards repo.

**Severity:** Low-Medium

**Probability:** Medium (~30%)

**Mitigation:**
1. **Differentiate domain** — XLS-547 is DeFi/AMM; XLS-x402 is agentic-AI. Different reviewer pools, mostly non-overlapping
2. **Cite XLS-547 prominently** — frame our XLS as "composes with XLS-547 routing layer" not "competes with"
3. **Day-2 substantive comment on XLS-547 thread** (Lane H) builds Angell + Thpt as allies, not competitors
4. **Engage XRPL agentic-transactions community separately** — likely overlaps with AgentCash, BlockRun, and OpenAI/Anthropic crypto-curious devs, who have less interest in XLS-547

**Verdict:** acceptable — different audiences.

### Tiger 5 — Vietnamese audience too small or under-engaged for C2 to compound

**Why it's a Tiger:** if Vietnamese-language XRPL audience is <500 weekly readers, our reputation compounding from C2 is weaker than expected. Reduces F6 reflexive loop score.

**Severity:** Low-Medium

**Probability:** Low (~20%) — OverGuild HCMC + Cardano VN Builder Series are real, sized audiences

**Mitigation:**
1. **Cross-channel distribution** — every post hits Substack + Notion + OverGuild Discord + Cardano VN Telegram + X. Even at 100/channel, aggregate is 500+
2. **English translations of 4 key posts (Day 88)** as backup distribution lane
3. **SEO play** — Vietnamese-language XRPL search results are empty; even modest traffic wins top-3 ranks → compounds over Day-90+

**Verdict:** managed via multi-channel + SEO arbitrage.

## Paper Tigers (concerns that look big but are smaller in practice)

### Paper Tiger 1 — "C++ is too hard for first-time XRPL contributor"

**Why it looks like a Tiger:** rippled + Clio are large C++ codebases. Our team has not historically shipped C++.

**Why it's actually a Paper Tiger:**
- **Tequ's own Feb 2025 tweet:** *"first time I've written C++ since briefly experimenting with it for a few hours back in university"* — he succeeded with NFTokenMintOffer despite minimal C++ background
- **Scope of our PR is small** — adding a single helper function + integration into one Tx handler + 4 unit tests = ~200 LOC
- **Clio is the smaller, more recent codebase** (~50K LOC vs rippled's ~1M)
- **Build env is Dockerized** — `make test` works out of the box

### Paper Tiger 2 — "We're impostors authoring an XLS without years of XRPL background"

**Why it looks like a Tiger:** Tequ took 5 years before authoring XLS-30d.

**Why it's actually a Paper Tiger:**
- **30 days of n-payment XRPL surface IS our background** — 9 production files, 36 npm versions shipped, ~765 weekly downloads
- **XLS-547 was authored by Angell + Thpt with similar-tier background** (Hooks devs, multi-year community)
- **The XLS template is procedural** — anyone can use the .github/discussion-template.md format
- **Reference implementation in n-payment v0.25 IS the credibility** — we can't be impostors when our code runs

### Paper Tiger 3 — "Our 30-day artifacts aren't enough to be taken seriously"

**Why it looks like a Tiger:** compared to Tequ's 9 years.

**Why it's actually a Paper Tiger:**
- **Compounding is what matters, not duration** — 30 days of high-velocity output (npm v0.6.0 → v0.23.0 = 36 versions, ~765 weekly downloads) demonstrates productivity
- **The 2026-06-09 DevRel email is a verified-link audit-grade artifact** — XRPLF can verify every claim
- **xrpl-builder + xrpl-cli-ng + payment-skill are live OSS proof** — independent of duration
- **Vietnamese audience is real distribution** — distribution > duration in 2026's distributed funding landscape

### Paper Tiger 4 — "First-time XLS authors get rejected"

**Why it looks like a Tiger:** XLS approval is committee-reviewed.

**Why it's actually a Paper Tiger:**
- **XLS-30d was Tequ's first XLS submission and became canonical**
- **XLS-547 was Angell + Thpt's first co-authored XLS**
- **The Standards repo is welcoming to new authors** — explicitly community-led
- **Worst case: feedback iterations, not rejection** — XLS lifecycle is iterative

## Elephants (unspoken concerns we should surface)

### Elephant 1 — Are we cynically copying Tequ's playbook?

**Stance:** Honest acknowledgment + crediting + differentiation.

The session title literally says "learn deeply from Tequ." We are 100% open about copying his pattern. **Mitigations:**
- Vietnamese tutorial post 8 explicitly credits Tequ's MPT framing
- DM to @_tequ_ Day 1 announces our intent + asks for feedback
- We co-cite him in XLS-x402 prior-art section
- Differentiate: Vietnamese (he's Japanese), agentic-AI focus (he's NFT/AMM/Hooks), commercial SDK (he's pure public good)

**Risk if mishandled:** Tequ resents the copying; community sees it negatively. Probability low if executed openly.

### Elephant 2 — XRPL might not be the right chain for agentic-AI long-term

**Stance:** Real concern; we accept it as a strategic choice.

EVM (arb-loop, Base) and Sui (OpenLoop) have larger agentic-AI developer pools today. XRPL agentic vertical is structurally smaller in 2026.

**Why we still bet on XRPL:**
- **RLUSD multichain growth** — RLUSD weekly inflow $275M as of Q2 2026; XRPL is the canonical issuance chain
- **Distributed funding shift** opens grant flow that doesn't exist on EVM at the same per-author rate
- **Tequ playbook works specifically here** — XRPL community is uniquely receptive to community contributors
- **Cross-product** — n-payment SDK is multichain; XRPL is one rail among 27, not a single bet

**Verdict:** accepted strategic positioning; revisit Day-180.

### Elephant 3 — XRPLF + Xahau org membership might not happen by Day 90

**Stance:** Set expectations correctly upfront.

**Realistic timeline:**
- Day 90: XRPLF org membership *application submitted*, possibly *invitation pending*
- Day 120-150: invitation *received* (per typical XRPLF cadence)
- Day 150-200: actual *org-add* (per Tequ's path)
- Xahau membership: Day 180+ (lags XRPLF by ~3 months)

**Why we're still saying "earn membership by Day 90" in the locked sentence:** because the *path* is earned by Day 90 — we have all the artifacts. Actual membership-add is procedural and happens after.

**Verdict:** communicate clearly internally; don't over-promise externally.

### Elephant 4 — What if @_tequ_ doesn't engage at all?

**Stance:** Respect his choice; engagement is bonus, not required.

Tequ has 4 800 followers; our DMs may not surface in his inbox. Or he may simply prefer not to engage with newcomers.

**Plan:**
- Day 1 DM is one-shot; don't follow up beyond Day 30
- Engage other XRPLF members instead (Angell, Thpt, Wietse Wind, Bharath Chari)
- Tequ's silence is data, not failure
- Continue the work; if he engages later, accept gracefully

**Verdict:** decoupled from anchor success.

### Elephant 5 — The 2026 distributed funding shift might fizzle

**Stance:** Real risk to our F2 convergence frame.

Ripple's June 2026 announcement is a stated direction; execution by Q4 2026 might lag. If Ripple keeps controlling grants centrally, our community-led pipeline doesn't get the air cover.

**Why we still go:**
- **Wave 9 is open today** — funding is flowing regardless of central vs distributed model
- **Community-led XLS authorship is independent of funding model** — XLS-30d and XLS-547 ratified pre-distributed-shift
- **Worst case: distributed model takes 2026-2028 to fully mature** — our 90-day pipeline still builds the credibility for whichever model crystallizes

**Verdict:** convergence is dampened, not killed.

## Self-review summary

**Risks identified:** 14 total (5 Tigers + 4 Paper Tigers + 5 Elephants)

**Critical actions pre-ship:**
1. Day 1 Discord intro + DMs (Tiger 1 mitigation)
2. Day 1 DevRel email to XRPLF + Ripple (Tiger 1 mitigation)
3. Day 38 Clio dev environment setup (Tiger 2 mitigation)
4. Day 60 [WIP] PR opening (Tiger 2 mitigation)
5. Day 45 mid-sprint capacity check (Tiger 3 mitigation)
6. Day 75 fallback C1d test-coverage PR if Tiger 2 fires
7. Quarterly review cycle for Vietnamese tutorials (Tiger 5 mitigation)

**Estimated time for risk mitigation: ~6h** within existing 104h pipeline budget — already absorbed.

**Verdict: Ship is GO** with all 7 mitigation actions logged in `08-90-day-pipeline-and-named-prs.md`.

## Path from Gstack 41.7/45 → 45/45 (by Day-180)

**Currently 41.7/45** (A 44 + B 41 + C 40 / 3) due to:
- F4 (Leader in growing space) at 2/3 across all anchors — XRPL agentic TAM is small today
- F12 (Contrarian-defensible) at 2/3 for B and C — utilities + tutorials are replicable
- F1 (Cash flow) at 2/3 for B and 1/3 for C1 — utilities and rippled C++ patches don't generate direct revenue

**Path to 45/45 by Day-180:**

| Frame | Current | Target | How to reach |
|---|---|---|---|
| F4 (Leader) | 2/3 | 3/3 | XLS-x402 has ≥3 third-party adoptions by Day-180 (e.g., AgentCash-on-XRPL, BlockRun-on-XRPL, an OverGuild project) |
| F12 (Contrarian) | 2/3 | 3/3 | XRPLF org membership granted + multi-XLS author status (start XLS-x402-v2 with Lending integration by Day-150) |
| F1 (Cash flow B) | 2/3 | 3/3 | Doppler Finance commercial pilot signed; utilities drive ≥10 enterprise leads to n-payment SDK by Day-180 |
| F1 (Cash flow C1) | 1/3 | 2/3 | rippled C++ patch merges; second small patch in flight by Day-180 |

**Realistic 45/45 timeline:** Day-180. Pessimistic: Day-270 if XLS-x402 adoption is slower than expected.

## Rollback plan

There is no rollback — XLS thread, npm versions, Vercel sites, Substack posts are all public-good artifacts that don't get "unshipped." If the pipeline fails to produce XRPLF org membership by Day-180, **we still keep all artifacts as standalone value:**

- XLS-x402 thread: even if not ratified as amendment, becomes reference doc cited by other authors
- `*.phamnim.dev` cluster: continues to serve traffic; supports n-payment SDK lead-gen
- 12 Vietnamese tutorials: become permanent owned SEO surface
- Clio PR: even unmerged, demonstrates engineering capability for future XRPL work

**Worst-case outcome:** ~$93K in weighted grant pipeline + sustained brand boost, no XRPLF org membership. Still a positive ROI on 104h of side-channel work.

## Verdict

**Pipeline = GO** with:
- 7 critical mitigation actions absorbed into the 104h budget
- 5 fallback contingencies pre-defined for the most likely slippages
- Day-90 success criteria written to accept "in active progress" rather than "fully shipped" on the longest-cycle items (Clio PR merge, XRPLF org-add)
- Aggregate Gstack 41.7/45 with realistic 45/45 path by Day-180

## Critical insight (the single sentence)

> *The 90-day XRPL pipeline absorbs 5 Tigers + 4 Paper Tigers + 5 Elephants through 7 named pre-ship mitigations within the existing 104h budget — and even in the worst-case (no XRPLF org membership by Day-180), the four shipped artifacts (XLS-x402 thread, `*.phamnim.dev` cluster, 12 Vietnamese tutorials, Clio PR) hold standalone value as community-good contributions plus ~$93K weighted grant pipeline plus sustained n-payment SDK lead-flow — making the side-channel ROI positive even on the worst execution path.*
