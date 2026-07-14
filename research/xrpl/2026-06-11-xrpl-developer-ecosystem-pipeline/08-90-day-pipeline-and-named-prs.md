# 08 — 90-day pipeline and named PRs

> Week-by-week operational sequencing across all 3 anchors. Names target repos, named PR titles, named grant submissions, named outbound DMs. **The single execution document for the entire pipeline.** Capacity: ~104h over 90 days = ~1.2h/day average, runs as side-channel alongside OpenLoop (Jul 1-30) + arb-loop (Aug 1-30) sprints.

## Sprint timeline

| Block | Dates | Capacity allocation |
|---|---|---|
| Pipeline runs | **Jun 18 — Sep 16, 2026** (90 days) | ~1.2h/day average across 3 anchors |
| Concurrent main sprint | OpenLoop Jul 1-30 (~7.2h/day) + arb-loop Aug 1-30 (~7.6h/day) | XRPL pipeline runs in evening/weekend slots only |
| Anchor A peak load | Days 1-30 (Jun 18 — Jul 17) | ~28h front-loaded for XLS draft + ref impl |
| Anchor B peak load | Days 1-30 (Jun 18 — Jul 17) | ~22h, parallel with A |
| Anchor C peak load | Days 1-90 (continuous) | ~54h, distributed over 13 weeks |

## Aggregate effort distribution

| Week | Hours target | Anchor focus |
|---|---|---|
| 1 (Jun 18-24) | 12h | A (Discord intro + XLS draft) + B (utility 1 design) + C (post 1 draft) |
| 2 (Jun 25-Jul 1) | 11h | A (XLS thread open) + B (utility 1 ship) + C (post 1 publish + post 2 draft) |
| 3 (Jul 2-8) | 9h | A (review iterations) + B (utility 2 ship) + C (post 2 publish) |
| 4 (Jul 9-15) | 8h | A (ref impl) + B (utility 3 ship) + C (post 3 publish — XLS-x402 intro) |
| 5 (Jul 16-22) | 8h | A (smoke test) + C (post 4 publish — AMM v2) + Wave 9 grant prep |
| 6 (Jul 23-29) | 8h | Wave 9 SUBMIT + C (post 5 publish — Clio API) + C1 (Clio repo read) |
| 7 (Jul 30-Aug 5) | 7h | C (post 6 publish — rippled contribution) + C1 (build env setup) |
| 8 (Aug 6-12) | 7h | C (post 7 — DID/agent identity) + C1 (parseX402Envelope impl) |
| 9 (Aug 13-19) | 7h | C (post 8 — MPT, credits Tequ) + C1 (Clio unit tests) |
| 10 (Aug 20-26) | 7h | C (post 9 — Lending Protocol) + C1 (integration test) |
| 11 (Aug 27-Sep 2) | 8h | C (post 10 — XLS-96) + C1 (open WIP PR Day 60) + Community AMA |
| 12 (Sep 3-9) | 7h | C (post 11 — Hooks/Xahau) + C1 (review feedback iterations) |
| 13 (Sep 10-16) | 5h | C (post 12 — capstone) + EN translations stretch + retro post |

**Total: 104h over 13 weeks. Average 8h/week ≈ 1.2h/day.**

## Week-by-week detailed schedule

### Week 1 — Jun 18-24 (Day 1-7 — the launch week)

**Daily targets:**
- Day 1 (Wed Jun 18) — 4h: Discord intro post on XRPL Devs `#standards-discussions`; DM to @_tequ_ + @dangell7 + @RomThpt; send 2026-06-09 DevRel email to XRPLF + Ripple DevRel; clone Clio repo locally
- Day 2 (Thu) — 1h: Read XLS-547 fully + draft 1 substantive comment on its discussion thread (Lane H — low-cost engagement)
- Day 3 (Fri) — 2h: Skeleton `XRPLF/XRPL-Standards` discussion text (Anchor A1) — abstract + 5 sections + reserved fields + author block
- Day 4 (Sat) — 2h: Design `x402.phamnim.dev` site map + JSON catalog schema (Anchor B utility 1)
- Day 5 (Sun) — 2h: Vietnamese tutorial post 1 draft + publish (Anchor C2) — "Trust Lines on XRP Ledger"
- Day 6 (Mon) — 1h: Cross-post tutorial 1 to OverGuild HCMC Discord + Cardano VN Telegram
- Day 7 (Tue) — buffer / catchup

**Week 1 deliverables:**
- [ ] Discord intro post live + 1 reply received from XRPL Devs
- [ ] Comment on XLS-547 thread submitted
- [ ] DevRel email sent (cite the 2026-06-09 proof-of-work markdown)
- [ ] DMs sent to @_tequ_ + @dangell7 + @RomThpt
- [ ] XLS-x402 skeleton draft in private repo, ready to open
- [ ] Vietnamese post 1 published

### Week 2 — Jun 25-Jul 1 (Day 8-14)

**Daily targets:**
- Day 8 (Wed) — 3h: Open `XRPLF/XRPL-Standards/discussions/<NEW>` with full XLS-x402 skeleton (A1); tag @_tequ_ + @dangell7 + @RomThpt as cited prior art
- Day 9 (Thu) — 2h: Tweet thread announcing the discussion + cross-post Substack note in English
- Day 10 (Fri) — 2h: Build `x402.phamnim.dev` MVP — Next.js scaffold + 10 catalog entries from xrpl-builder + deploy to Vercel
- Day 11 (Sat) — 1h: Domain wiring (Cloudflare DNS for `phamnim.dev`); deploy `x402.phamnim.dev` live
- Day 12 (Sun) — 2h: Vietnamese post 2 draft + publish — "Send Your First RLUSD Payment"
- Day 13 (Mon) — 1h: Tweet announcing `x402.phamnim.dev` live; cross-post to OverGuild Discord
- Day 14 (Tue) — buffer + respond to any incoming XLS-x402 thread comments

**Week 2 deliverables:**
- [ ] XLS-x402 discussion thread LIVE on XRPLF/XRPL-Standards
- [ ] `x402.phamnim.dev` LIVE with 10 catalog entries
- [ ] Vietnamese post 2 published
- [ ] First substantive comment received on XLS-x402 thread (target: from non-Pham account)

### Week 3 — Jul 2-8 (Day 15-21)

**Daily targets:**
- Day 15 (Wed) — 1.5h: Address XLS-x402 thread comments; refine spec
- Day 16 (Thu) — 1h: Contact Phala-cloud DevRel (re: TEE attestation endpoint integration with `x402.phamnim.dev`)
- Day 17 (Fri) — 2h: Build `amm-v2.phamnim.dev` MVP — 4 curve simulators in TS, frontend
- Day 18 (Sat) — 2h: Deploy `amm-v2.phamnim.dev` live; tweet announcing
- Day 19 (Sun) — 2h: Vietnamese post 3 draft + publish — "What is XLS-x402: Paid AI Tools on XRP Ledger" (the killer post for Anchor A traffic)
- Day 20 (Mon) — 0.5h: Cross-link Vietnamese post 3 from XLS-x402 discussion thread
- Day 21 (Tue) — buffer

**Week 3 deliverables:**
- [ ] `amm-v2.phamnim.dev` LIVE with 4 curve simulators
- [ ] Vietnamese post 3 published — drives traffic to XLS-x402 discussion
- [ ] At least 1 reply from @_tequ_ or another XRPLF org member on XLS-x402 thread
- [ ] Phala DevRel response received

### Week 4 — Jul 9-15 (Day 22-28)

**OpenLoop sprint starts Jul 1 — XRPL pipeline shifts to evening/weekend slots only.**

**Daily targets:**
- Day 22 (Wed) — 2h: Begin n-payment v0.25 reference impl — `src/xrpl/x402.ts` skeleton (Anchor A2)
- Day 23 (Thu) — 1h: Implement `fetchWithX402OnXRPL` core path
- Day 24 (Fri) — 2h: Implement `verifyX402Receipt` + `subscribeX402Requests`
- Day 25 (Sat) — 2h: Build `rlusd-calc.phamnim.dev` MVP — Next.js + Wormhole NTT integration
- Day 26 (Sun) — 2h: Vietnamese post 4 — "XLS-547: 4 New AMM Curves Coming to XRPL"; cite Angell + Thpt; cross-link to `amm-v2.phamnim.dev`
- Day 27 (Mon) — 0.5h: Deploy `rlusd-calc.phamnim.dev` live; tweet
- Day 28 (Tue) — buffer

**Week 4 deliverables:**
- [ ] All 3 utilities LIVE (`x402.phamnim.dev`, `amm-v2.phamnim.dev`, `rlusd-calc.phamnim.dev`) — **Anchor B v0.1 COMPLETE**
- [ ] n-payment v0.25 reference impl 60% complete
- [ ] Vietnamese posts 1-4 published

### Week 5 — Jul 16-22 (Day 29-35)

**Daily targets:**
- Day 29 (Wed) — 2h: Smoke test `scripts/smoke-xls-x402.ts` (Anchor A3) — end-to-end on XRPL testnet
- Day 30 (Thu) — 2h: Bug fixes from smoke; n-payment v0.25 alpha publish to npm
- Day 31 (Fri) — 1.5h: Wave 9 grant application draft (cite XLS-x402 thread + utilities live + n-payment v0.25 ref impl + 4 Vietnamese tutorials)
- Day 32 (Sat) — 1h: Wave 9 grant application review + polish
- Day 33 (Sun) — 1.5h: Vietnamese post 5 — "Reading XRPL Data Faster: Clio API Guide"
- Day 34 (Mon) — 0.5h: Cross-post + tweet
- Day 35 (Tue) — buffer

**Week 5 deliverables:**
- [ ] Smoke test passing on XRPL testnet — **Anchor A v0.1 ref impl COMPLETE**
- [ ] n-payment v0.25 alpha live on npm
- [ ] Wave 9 grant application drafted (ready to submit Day 36)
- [ ] Vietnamese post 5 published

### Week 6 — Jul 23-29 (Day 36-42)

**Day 30 milestone — Wave 9 SUBMIT.**

**Daily targets:**
- Day 36 (Wed) — 0.5h: **SUBMIT Wave 9 grant application** to xrplgrants.org
- Day 37 (Thu) — 1h: Tweet announcing Wave 9 submission + thread summarizing 30 days of progress
- Day 38 (Fri) — 2h: Begin Anchor C1 — clone XRPLF/clio + read recent merged PRs + identify reviewers
- Day 39 (Sat) — 2h: Set up Clio Docker dev environment; verify `make test` passes
- Day 40 (Sun) — 2h: Vietnamese post 6 — "How to Contribute Your First C++ PR to rippled"; documents the live journey
- Day 41 (Mon) — 0.5h: Cross-post + tweet
- Day 42 (Tue) — buffer

**Week 6 deliverables:**
- [ ] Wave 9 grant SUBMITTED
- [ ] Clio dev environment operational locally
- [ ] Vietnamese post 6 published — sets context for upcoming PR

### Week 7 — Jul 30-Aug 5 (Day 43-49)

**arb-loop sprint starts Aug 1 — XRPL pipeline reduces to ~7h/week.**

**Daily targets:**
- Day 43 (Wed) — 2h: Read Clio Tx handler + identify exact insertion point for `parseX402Envelope`
- Day 44 (Thu) — 2h: Implement `parseX402Envelope` helper (C1 — first code commit locally)
- Day 45 (Fri) — 1h: Wire `parseX402Envelope` into Tx response builder
- Day 46 (Sat) — 1h: Local test against synthetic x402 transactions
- Day 47 (Sun) — 1.5h: Vietnamese post 7 — "XRPL DID for AI Agents: Your On-Chain Identity"
- Day 48 (Mon) — 0.5h: Cross-post + tweet
- Day 49 (Tue) — buffer

**Week 7 deliverables:**
- [ ] `parseX402Envelope` helper implemented + locally tested
- [ ] Vietnamese post 7 published

### Week 8 — Aug 6-12 (Day 50-56)

**Daily targets:**
- Day 50 (Wed) — 1.5h: Write Clio unit tests for `parseX402Envelope` (4 cases per § C1 test plan)
- Day 51 (Thu) — 1h: Local Clio integration test against testnet x402 transactions
- Day 52 (Fri) — 0.5h: Address Wave 9 reviewer questions if any
- Day 53 (Sat) — 1.5h: Vietnamese post 8 — "MPT on XRPL"; credits Tequ explicitly
- Day 54 (Sun) — 1h: DM @_tequ_ thanking him for the MPT post influence; share Vietnamese post 8 link
- Day 55 (Mon) — 0.5h: Cross-post + tweet
- Day 56 (Tue) — buffer

### Week 9 — Aug 13-19 (Day 57-63)

**Day 60 — open WIP PR on Clio.**

**Daily targets:**
- Day 57 (Wed) — 1h: Polish Clio PR description + cite XLS-547 + XLS-30d as community-XLS precedent
- Day 58 (Thu) — 0.5h: Tag reviewers (verified from recent merged PRs Day 38); link to XLS-x402 discussion thread
- Day 59 (Fri) — 0.5h: **OPEN [WIP] PR** on `XRPLF/clio` titled `feat(clio): decode XLS-x402 envelope in tx response`
- Day 60 (Sat) — 1.5h: Tweet PR announcement; cross-post to OverGuild Discord
- Day 61 (Sun) — 2h: Vietnamese post 9 — "XRPL Lending Protocol: Single-Asset Vaults"
- Day 62 (Mon) — 0.5h: Cross-post + tweet
- Day 63 (Tue) — buffer

**Week 9 deliverables:**
- [ ] Clio [WIP] PR LIVE on XRPLF/clio — **Anchor C1 milestone**
- [ ] Vietnamese post 9 published
- [ ] First reviewer comment received within 7 days

### Week 10 — Aug 20-26 (Day 64-70)

**Daily targets:**
- Day 64 (Wed) — 1h: Address first round of PR review feedback
- Day 65 (Thu) — 1h: Iterate code if requested
- Day 66 (Fri) — 1h: Re-run unit + integration tests; push update
- Day 67 (Sat) — 1.5h: Vietnamese post 10 — "Confidential Transfers XLS-96: Privacy on a Public Ledger"
- Day 68 (Sun) — 0.5h: Cross-post + tweet
- Day 69 (Mon) — 1h: Wave 9 status check; if approved, plan post-grant communication
- Day 70 (Tue) — buffer

### Week 11 — Aug 27-Sep 2 (Day 71-77)

**Day 75 target — Community AMA (Anchor A4).**

**Daily targets:**
- Day 71 (Wed) — 1h: Address second round PR review feedback
- Day 72 (Thu) — 1h: Schedule + announce 30-min Discord/X-Spaces AMA on XLS-x402
- Day 73 (Fri) — 1.5h: AMA prep slides + demo flow (open `x402.phamnim.dev` → click "try free" → show envelope)
- Day 74 (Sat) — 1h: Co-host outreach DM to @_tequ_ (target: he co-hosts or amplifies)
- Day 75 (Sun) — 1.5h: **HOST 30-min Community AMA** — recorded + transcript published
- Day 76 (Mon) — 0.5h: Cross-post AMA recording link + transcript
- Day 77 (Tue) — buffer

**Week 11 deliverables:**
- [ ] Community AMA recording published — **Anchor A4 milestone**
- [ ] Clio PR review iteration #2 complete

### Week 12 — Sep 3-9 (Day 78-84)

**Daily targets:**
- Day 78 (Wed) — 1.5h: Vietnamese post 11 — "Hooks on Xahau: XRPL's Smart Contract Layer"
- Day 79 (Thu) — 0.5h: Cross-post + tweet; introduce concept of Xahau membership v0.2 path
- Day 80 (Fri) — 1h: Address third round PR review feedback (if any)
- Day 81 (Sat) — 1.5h: Begin capstone Vietnamese post 12 draft — "Build Your First Agentic XRPL App"
- Day 82 (Sun) — 1.5h: Continue capstone post; write end-to-end demo code
- Day 83 (Mon) — 1h: Apply to XRPLF GitHub org formally (cite XLS-x402 + Clio PR + 11 Vietnamese tutorials + 3 utilities + 2026-06-09 DevRel email)
- Day 84 (Tue) — buffer

**Week 12 deliverables:**
- [ ] Vietnamese post 11 published
- [ ] Capstone post 12 drafted (publishes Day 88)
- [ ] **XRPLF org membership application submitted** — major milestone

### Week 13 — Sep 10-16 (Day 85-91)

**Day 88 — Capstone post + final retrospective.**

**Daily targets:**
- Day 85 (Wed) — 1h: Polish capstone post 12; verify all code snippets run end-to-end
- Day 86 (Thu) — 1h: English translations of posts 3, 4, 6, 12 (stretch goal)
- Day 87 (Fri) — 0.5h: PR final-review check; if merged, plan announcement; if not, status update
- Day 88 (Sat) — 1.5h: **PUBLISH Vietnamese post 12 (capstone)** + EN translations
- Day 89 (Sun) — 1h: 90-day retrospective post in English (Substack #N) — "What I Learned Copying Tequ's Playbook for 90 Days"
- Day 90 (Mon) — 0.5h: Tweet retro + thank-you to @_tequ_, Angell, Thpt, XRPLF maintainers, OverGuild HCMC
- Day 91 (Tue) — pipeline complete

**Week 13 deliverables:**
- [ ] Vietnamese post 12 (capstone) published — **Anchor C2 COMPLETE (12/12)**
- [ ] English translations of 4 key posts published
- [ ] Retro post published
- [ ] Wave 9 decision received (target by Day 90)
- [ ] Clio PR merged (target) OR in 4th-round review with positive maintainer signal
- [ ] XRPLF org membership invitation received (target) OR pending response

## Named PRs to specific repos

| # | Repo | PR title | Anchor | Window | Status target |
|---|---|---|---|---|---|
| 1 | `XRPLF/XRPL-Standards` | (Discussion) "XLS-x402: Agentic Paid-Tool Envelope on XRP Ledger" | A1 | Day 8 open → Day 90 active | Active discussion with 50+ comments |
| 2 | `XRPLF/XRPL-Standards/discussions/547` | (Comment) substantive review on AMM Swappable Curves | Lane H | Day 2 | Comment accepted into thread |
| 3 | `XRPLF/clio` | `feat(clio): decode XLS-x402 envelope in tx response` | C1 | Day 60 [WIP] → Day 90 merged | **Merged** (target) |
| 4 | `phamdat721701/n-payment` | `v0.25.0 — XRPL XLS-x402 reference implementation` | A2 | Day 30 alpha publish → Day 90 stable | Stable on npm |
| 5 | `phamdat721701/n-payment` | `feat(xrpl): src/xrpl/x402.ts module` | A2 | Day 22-30 | Merged to main |
| 6 | `phamdat721701/phamnim-utilities` | `feat: x402.phamnim.dev paid-MCP catalog browser` | B1 | Day 11 | Live on Vercel |
| 7 | `phamdat721701/phamnim-utilities` | `feat: amm-v2.phamnim.dev XLS-547 curve simulator` | B2 | Day 18 | Live on Vercel |
| 8 | `phamdat721701/phamnim-utilities` | `feat: rlusd-calc.phamnim.dev multichain calculator` | B3 | Day 27 | Live on Vercel |
| 9 | `XRPLF/clio` (fallback if PR #3 stalls) | `test(clio): add unit test coverage for Tx handler edge cases` | C1d | Day 75-90 if needed | Submitted |

## Named grant + partner submissions

| # | Submission | When | Ask | Probability | Weighted value |
|---|---|---|---|---|---|
| 1 | xrplgrants.org Wave 9 | Day 36 (Jul 24) | $50K | 50% | $25K |
| 2 | XRPLF community grant | Day 45 (Aug 2) | $25K | 40% | $10K |
| 3 | Xahau Foundation grant (post-post-11 publish) | Day 60 (Aug 17) | $25K | 35% | $8.75K |
| 4 | Ripple Ventures (full portfolio pitch) | Day 75 (Sep 1) | $150K | 25% | $37.5K |
| 5 | Doppler Finance commercial pilot | Day 60 | $25K | 30% | $7.5K |
| 6 | Wave 9 sub-grant (n-payment XRPL pull-through) | Day 60 | $10K | 50% | $5K |
| 7 | Enterprise XRPL pilot DM | Day 80 | $50K MRR | 15% | $90K (annualized) |
| **Weighted cash floor** | | | | | **~$93K** |
| **Weighted (incl. annualized)** | | | | | **~$183K** |

## Named outbound DMs (Day 1-5)

| # | Target | Channel | Message theme | Day |
|---|---|---|---|---|
| 1 | @_tequ_ | X DM + Discord | "Drafting XLS for agentic paid-tool envelope; been studying your XLS-30d playbook; would love your feedback" | Day 1 |
| 2 | @dangell7 (Denis Angell) | X DM | "XLS-x402 will reference your XLS-547 routing layer; want to make sure I cite correctly" | Day 1 |
| 3 | @RomThpt (Roman Thpt) | X DM | Same as #2 | Day 1 |
| 4 | XRPLF DevRel team | Email (the 2026-06-09 markdown) | 30-day proof-of-work + intent to author XLS-x402 | Day 1 |
| 5 | Ripple DevRel | Email | Same | Day 1 |
| 6 | Phala-cloud DevRel | Discord | Re: TEE attestation endpoint integration with `x402.phamnim.dev` | Day 16 |
| 7 | XRPL Devs Discord `#standards-discussions` | Public post | Drafting XLS-x402; feedback wanted | Day 1 |
| 8 | OverGuild HCMC announcement | Discord | "Pham starting 90-day XRPL contribution sprint; expect 12 Vietnamese tutorials" | Day 1 |

## Risk-driven contingencies

| If this happens | Then we | When triggered |
|---|---|---|
| @_tequ_ doesn't reply by Day 14 | Re-DM with link to live `x402.phamnim.dev` + Vietnamese post 1 + XLS thread | Day 14 |
| XLS-x402 thread receives <3 comments by Day 21 | Solicit feedback from XRPL Devs Discord; recruit 2-3 community devs to review | Day 21 |
| Wave 9 not approved by Day 75 | Pivot to Wave 10 (next cycle) + Ripple Ventures direct ask | Day 75 |
| Clio PR reviewer cycle exceeds 60 days from open | Ship fallback C1d test-coverage PR Day 75 as parallel safety | Day 75 |
| OpenLoop or arb-loop sprint slips and consumes XRPL pipeline capacity | Cut C2 from 12 → 8 Vietnamese posts; preserve A + B + C1; defer 4 posts to v0.2 | Day 45 mid-sprint check |

## Daily execution rhythm

```
Mon-Fri evening (45 min): primary anchor-A or anchor-C1 work
Sat morning (2-3h):       primary anchor-B or anchor-C2 work + tutorial publish
Sun (~30 min):            inbox triage + replies on XLS-x402 thread + DMs
```

This rhythm is **conservative on workdays** (1.2h average × 5 workdays = 6h workweek capacity) so XRPL pipeline does not encroach on the OpenLoop/arb-loop main sprints. Saturday and Sunday provide the writing-heavy buffer.

## Day-30 / 60 / 90 checkpoint summary

| Day | Anchor A | Anchor B | Anchor C |
|---|---|---|---|
| 30 | XLS thread + ref impl + smoke test | All 3 utilities live | 4 Vietnamese posts published |
| 60 | AMA scheduled; 25+ thread comments | Cluster getting traffic | 8 Vietnamese posts; Clio [WIP] PR open |
| 90 | 50+ thread comments; Wave 9 decision; XRPLF org applied | 800+ weekly visitors aggregate | 12 Vietnamese posts; Clio PR merged or 4th review; org membership applied |

## Critical insight (the single sentence)

> *The 90-day pipeline runs as ~104h side-channel work over 13 weeks (avg 1.2h/day) with named PRs to `XRPLF/XRPL-Standards`, `XRPLF/clio`, `phamdat721701/n-payment` (v0.25), `phamdat721701/phamnim-utilities` (3 sites), 12 named Vietnamese tutorials, named grant submissions to xrplgrants.org Wave 9 + XRPLF + Xahau + Ripple Ventures, and named outbound DMs to @_tequ_ + Angell + Thpt + XRPLF/Ripple DevRel — capacity-fits alongside OpenLoop (Jul) + arb-loop (Aug) main sprints, weighted-pipeline floor ~$93K cash, target outcome XRPLF org membership invitation by Day 90.*
