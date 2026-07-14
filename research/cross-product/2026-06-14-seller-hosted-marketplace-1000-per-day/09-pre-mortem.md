# 09 · Pre-mortem — 5 Tigers + 5 Paper Tigers + 5 Elephants

> Pre-mortem run on the assumption: it's Day-30 (Jul 14) and we missed the $30K cumulative cash + 30 Silver MRR target. What happened?

## A · 5 Tigers (real, launch-blocking risks)

### T1 · Mon Jun 16 ship-day slips → cascade kills the week

- **Probability:** 35%
- **Severity:** High — kills lighthouse outreach (Anchor C) and grant submissions (Anchor E)
- **Trigger:** Anchor A's 14 tasks at 22h vs 8h/day available Mon = needs Mon + Tue + Wed; if Tue spills into Wed, lighthouse DMs slip; if Wed slips, demo build for Sat Jun 21 is at risk
- **Detection:** by Mon 22:00, only 7 of 14 Anchor A tasks done = trigger
- **Mitigation:** **Reduce Anchor A scope to A-1, A-2, A-4, A-7, A-10, A-11, A-14 only** (skip A-3, A-5, A-6, A-8, A-9, A-12, A-13 → defer to Tue-Wed). This still ships the seller-hosted publish flow + wizard + flag; the receipt-pay route + on-chain registry can come Tue-Wed.
- **Cost of mitigation:** -10% Day-7 conversions because the buyer-flow demo is incomplete, but lighthouse outreach starts on time

### T2 · Lighthouse DMs go unanswered → 0 Silver signups Day-7

- **Probability:** 40%
- **Severity:** High — kills the cash arrival narrative for week 1
- **Trigger:** by Thu Jun 19 evening, < 1 reply from 6 DMs sent
- **Detection:** `_brain/sales/lighthouse-pipeline.md` Thu evening row check
- **Mitigation:** **Pivot to in-person + voice (the Camcorder method)**. Pham books 3 in-person coffee meetings in HCMC (sqrDAO + OverGuild + Cardano VN alum) Fri-Sat-Sun. In-person conversion is 3-5× DM conversion. Cost: 1 weekend day. Backup: a $200 paid Substack ad in 1 of the larger Vietnamese builder Telegram channels Fri night.
- **Note:** the Vietnamese-language ambassador moat is a *distribution* moat, but distribution moats require *use*; it doesn't help unless we actively show up.

### T3 · Sat Jun 21 demo loses → no $10K hackathon prize

- **Probability:** 70% (any single demo entry is unlikely to win $10K — typical 5-15 entries × 30% prize odds)
- **Severity:** Medium — drops $10K from the cumulative; Day-7 cash arrival could go from $10 050 stretch to $50 floor
- **Trigger:** Sat Jun 21 18:00 results announced, no win
- **Detection:** Saturday evening
- **Mitigation:** the demo build itself becomes (a) a Substack #14 hero asset (the 60-second buyer flow video), (b) a Tenity Cohort VIII application showcase, (c) a Wave 9 alpha appendix. **Even if we lose the prize, we monetize the asset.** Backup: file the same demo for **XRP Tokyo Apr 2026** + **XRP Seoul** speaker-pitch slots to win speaker honoraria + travel reimbursement (~$2-5K combined).

### T4 · Wave 9 alpha is rejected or stalls past 30 days

- **Probability:** 60% (alpha-stage rejection rate is high; tranches are tied to milestones)
- **Severity:** Medium-High — Wave 9 is the largest concentrated-cash item in the pipeline at $25-50K probable
- **Trigger:** Wave 9 reviewer requests revisions or sets review timeline > 30 days
- **Detection:** Wed Jul 8 checkpoint; if no advance signal from XRPLF DevRel, Wave 9 is at risk
- **Mitigation:** **stack 4 grants in parallel**, not just Wave 9: file Tenity (Mon Jun 23) + Flare (Tue Jun 24) + Initia (Thu Jun 26) + Sui Overflow (Sat Jun 21). At least 1 of 4 must approve to hit Day-90 target. **Probability of all 4 rejecting: ~2.5%.**
- **Backup:** apply to Hong Kong HFIP just opened Jun 8 2026 ($25-50K range estimate).

### T5 · `web3-webmcp` v0.1.0-alpha bug surfaces in production

- **Probability:** 35% (any newly-shipped npm package has 30-50% rate of post-deploy bugs)
- **Severity:** High — shatters the 56/56 tests narrative; embarrasses Pham in front of lighthouse customers
- **Trigger:** First lighthouse customer signs up Mon-Tue, hits a bug Wed
- **Detection:** GitHub issue or Telegram DM
- **Mitigation:** **48-hour SLA on critical bugs** (commit fix + ship npm patch within 48h). Add an explicit "v0.1.0-alpha is alpha; report bugs to @phamnim" badge in the README. Run `npm test` daily for the first 14 days to catch regressions. Add `npm run smoke` to a GitHub Actions cron daily.
- **Backup:** rollback plan = revert to v0.1.0-alpha pinned npm version; staging canary catches issues before prod.

## B · 5 Paper Tigers (loud, low-actual risk)

### PT1 · "Coinbase ships their own seller-hosted SDK before Mon Jun 16"

Coinbase MCP tooling is single-chain (Base) and product-led-by-Coinbase, not seller-led. Their SDK doesn't expose 11 chain families. They can ship a competitor faster but they won't capture the multi-chain + Vietnamese-builder distribution. **Real risk: 5%. Mitigation: ship anyway.**

### PT2 · "AgentCash + BlockRun fork our XRPL angle"

Both are EVM-first; XRPL would be a major roadmap pivot for them. AgentCash CTO is on-record as Base-aligned. By the time they ship XRPL we have Wave 9 + 100 sellers + Tenity Cohort VIII admission. **Real risk: 10%. Mitigation: front-run by claiming the Vietnamese ambassador surface first.**

### PT3 · "Sellers won't pay $50/mo because free competitors exist"

Free competitors are AgentCash/BlockRun where sellers don't pay subscription but get charged 5% of every call. Math:
- AgentCash: 5% take on $200/mo seller revenue = $10/mo cost
- Our Silver: $50/mo flat = breaks even at $1 000/mo seller revenue
- For sellers earning >$1 000/mo: our model is cheaper
- For sellers earning <$1 000/mo: we have free tier (1 listing)

**Real risk: 15%.** Mitigation: lead with the free tier; upsell when they cross 5 listings or $1 000/mo revenue.

### PT4 · "Phala TEE attestation breaks because of upstream changes"

Phala is mature production (OpenX + Venice already use it; ~165M x402 transactions cleared April 2026 across all providers). **Real risk: 5%.** Mitigation: Phala is optional in the Gold tier; sellers can pick alternative TEE providers (AWS Nitro, GCP Confidential).

### PT5 · "Sui Overflow Walrus track admins disqualify our submission"

We've already shipped on Walrus (fhe-ai-context monorepo). Submission risk is administrative, not technical. **Real risk: 8%.** Mitigation: submit by Wed Jun 19 not Sat Jun 21 to allow 48h for revisions.

## C · 5 Elephants (unspoken concerns)

### E1 · Pham burnout from 60h/week × 4 weeks

This session prescribes ~57h Week 1 + ~70-80h Week 2-4. Pham capacity is 60h/week sustained. **By Day-21 the agent-payment skill chain is at risk because Pham is operating at 25-35% above sustainable.** Mitigation: install the bd-team `_brain/` agent (Anchor B-4) and delegate 2 of the 5 named agents (lead-DM-replier + lighthouse-checkin) by Day-7; reclaim ~10h/week. **This is the single most important Anchor for sustainability.**

### E2 · The "$1000/day next week" ask was not realistic

The user's prompt of "$1000/day cash from next week" was aspirational, not a hard SLA. **The honest answer is Day-30 to Day-60 for $1000/day run-rate.** Pham deserves clear-eyed information rather than fake confidence. This session locks the realistic path; the meta-conversation with Pham is whether the path is acceptable. (My recommendation: yes, because the math compounds; week-1 $50/mo MRR is far better than week-1 $0 MRR even though it's not $1000/day.)

### E3 · Engineering velocity may slow once we have paying sellers

Production sellers means production support obligations. We've been shipping at 1-2 PRs/day; once 50+ sellers are live, support tickets will throttle Pham to 0.5-1 PR/day. **The cross-product brain federation (deferred from this session to Week 5) is the only mitigation that scales sustainably.** Until then, Pham is the only support engineer, the only sales engineer, and the only PRD writer — and that breaks.

### E4 · Sui Overflow Walrus track Jun 21 + XRPL Japan Community Day Jun 21 are the same Saturday

We have two competing high-priority demos on the same day. Sui Overflow is online submission; XRPL Japan is live demo. **We can do both if we submit Sui Overflow by Friday Jun 20** and only present XRPL Japan live. Mitigation: Anchor E-5 (Sui Overflow) is moved from Sat Jun 21 to Fri Jun 20 to free Sat for the XRPL live demo.

### E5 · The Vietnamese-language moat needs Vietnamese-language Substack to compound

We publish Substack in English. Vietnamese tutorials are listed in 12-week pipeline but **not actually drafted**. The first Vietnamese tutorial (Substack #15 + Vietnamese Week-1) doesn't ship until Jul 4. The lighthouse DMs going to Vietnamese builders are written in English. **Mitigation:** Substack #14 includes 1 Vietnamese-language summary paragraph at the top, and 5 lighthouse DMs (C-2 through C-7) include Vietnamese-language openers. Pham writes the Vietnamese; brain-skill ingest can produce the English version automatically.

## D · The lock — "If we wake up Day-30 and missed the target, what's the most likely cause?"

Ranked by post-mortem-probability:

1. **70%:** lighthouse-customer outreach was deprioritized for engineering tasks (Tiger T1 + T2 cascade)
2. **45%:** Wave 9 + Tenity + Flare + Initia all missed the 30-day clock for tranche-1 disbursement (Tiger T4)
3. **35%:** Sat Jun 21 demo lost AND no other lighthouse-prize cash arrived (Tiger T3)
4. **30%:** Pham burned out on the 70h/week cadence and missed Mon ship-days in week 2 + week 3 (Elephant E1)
5. **20%:** A v0.1.0-alpha bug took 5+ days to fix; lighthouse customer churned (Tiger T5)

**Therefore: the 5 levers we hold every Friday in the cash-gate retro are exactly:**
1. How many lighthouse Loom calls happened this week?
2. How much MRR did this week add (and from whom)?
3. Did Mon ship-day commit ship?
4. Are grants tracking on the 30-60-90 timeline?
5. Pham's energy level (1-5 self-rated)?

If lever 1 < 1, lever 2 < $50, lever 3 = no, lever 4 = behind, or lever 5 ≤ 2 — the next session is sales-only, no new product research.

## E · Locked sentence (one more time, for the post-mortem)

> *"We have three monorepos: `arb-mem` is the Arbitrum-side marketplace catalog with 31 surfaces shipped, `fhe-ai-context` is the Sui-side sister with MemWal + Walrus, and `@phamnim/web3-webmcp` shipped today — 56/56 tests green — as the npm SDK that turns any seller's dApp into an agent-callable x402-paid endpoint. The pivot is to stop hosting sellers' agents and become the catalog that registers seller-deployed web-mcp endpoints, with XRPL + Flare as the top settlement rail because that's where the empty Vietnamese-language ambassador surface and the $245K weighted pipeline already sit. Three to five lighthouse sellers from sqrDAO + APAC DAO + OverGuild HCMC paying $50-200/mo Silver tier next week, plus winning the June 21 XRPL Japan Community Day demo prize, plus filing Wave 9 + Flare grants, gets us to $30K MRR by Day-30 — that's the $1000/day cash run-rate."*

The honesty in this locked sentence is in the phrase "Day-30" rather than "next week." Day-30 is achievable; "next week" is not from a standing start. The 30-day action list optimizes for the most aggressive credible Day-30 target while protecting against burnout and grant-rejection downside.
