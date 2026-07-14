# Morph Fit Map — Which Track Does Kinetic Win?

A track-by-track scoring of Kinetic against each of the 5 Build In! Payments tracks, then a recommended primary lane and a credible secondary frame.

## Scoring methodology

Each track scored on five axes (1–5 each, max 25):
1. **Existing fit** — does Kinetic already do this?
2. **Effort to fit** — how much new work to ship a credible submission in this track?
3. **Differentiation** — how unique would Kinetic look against likely competing teams?
4. **Spotlight upside** — how much would Morph want to feature this?
5. **Accelerator path** — does this track lead naturally to the $150M Payment Accelerator?

## Track 1 — Cross-Border Remittance

**Build target:** Payment app cutting friction/fees for OFWs and international transfers.

| Axis | Score | Why |
|---|---|---|
| Existing fit | 1 | Kinetic doesn't do remittance today. |
| Effort to fit | 2 | Would need fiat off-ramp partner, KYC flow, recipient UX, corridor pricing. Big new build. |
| Differentiation | 2 | Crowded space. Rates, Normal, dozens of teams will fight here. |
| Spotlight upside | 4 | Morph wants this domain badly. |
| Accelerator path | 4 | Strongest fit for accelerator funding. |
| **Total** | **13/25** | Wrong wedge — too much new work, too crowded. |

## Track 2 — SME Payments

**Build target:** Merchant payment system with fast settlement and transparent fees on stablecoin rails.

| Axis | Score | Why |
|---|---|---|
| Existing fit | 1 | Kinetic isn't a POS / merchant tool. |
| Effort to fit | 1 | Would need merchant dashboard, QR codes, onboarding flow, payout UX. |
| Differentiation | 2 | Aeon and Paydify already exist. |
| Spotlight upside | 3 | Yes, but Morph already has live partners here. |
| Accelerator path | 3 | Possible, but partner-saturated. |
| **Total** | **10/25** | Worst fit. |

## Track 3 — Payroll + B2B

**Build target:** Payroll/treasury with batch payouts and onchain accounting.

| Axis | Score | Why |
|---|---|---|
| Existing fit | 1 | Kinetic doesn't handle payroll. |
| Effort to fit | 1 | Treasury dashboard, recurring schedules, employee directory, accounting export. Multi-week build. |
| Differentiation | 2 | Specialized vertical; Kinetic has no payroll DNA. |
| Spotlight upside | 4 | Morph published a "broken payroll" thesis post in May. |
| Accelerator path | 4 | Strong for accelerator. |
| **Total** | **12/25** | Wrong wedge. |

## Track 4 — FX Treasury

**Build target:** FX, conversion, treasury tooling for businesses using digital dollars.

| Axis | Score | Why |
|---|---|---|
| Existing fit | 2 | Kinetic has multi-asset backend (USDC + multiple rails) but no FX engine. |
| Effort to fit | 2 | FX rate engine, treasury rules, multi-currency reporting. New surface. |
| Differentiation | 3 | Less crowded than remittance. Reap-style positioning. |
| Spotlight upside | 4 | Morph x Reap at Money 20/20 Asia signals appetite. |
| Accelerator path | 4 | Strong fit. |
| **Total** | **15/25** | Possible but still requires significant new product. |

## Track 5 — x402 Agentic Payments ⭐

**Build target:** AI-native or API-based **micropayment systems** with low-cost settlement. *"Build the money layer the agentic internet is waiting for."*

| Axis | Score | Why |
|---|---|---|
| Existing fit | **5** | Kinetic already ships 8 paid x402 routes on three rails (Base, Morph, X Layer). 5,816+ resolved predictions of monetizable AI output. Live `/morph-api/*` endpoint. **Literally the canonical reference architecture for this track.** |
| Effort to fit | **5** | The submission is mostly *repositioning* and a Morph-specific demo, not new code. Maybe 6–10 hours of focused work. |
| Differentiation | **5** | No other team in the cohort can credibly claim 5,816 on-chain resolved predictions, three live rails, an existing Skill Hub manifest, *and* an already-deployed Morph integration. The competition is shipping skeletons; Kinetic is shipping a system. |
| Spotlight upside | **5** | This is the only track without a live Morph partner already serving it. Win it = become the named reference for x402 agentic payments on Morph. |
| Accelerator path | **5** | Track 5 is infra. Infra plays of this caliber are exactly what a $150M Payment Accelerator funds. |
| **Total** | **25/25** | **Bullseye.** |

## Track scoring summary

| Track | Score | Verdict |
|---|---|---|
| 1. Cross-Border Remittance | 13 | Wrong wedge |
| 2. SME Payments | 10 | Wrong wedge |
| 3. Payroll + B2B | 12 | Wrong wedge |
| 4. FX Treasury | 15 | Possible but requires new product |
| **5. x402 Agentic Payments** | **25** | **Win lane** |

## The "secondary frame" optimization

The hackathon allows one track per submission. But a smart 200-word write-up can *gesture* at a second use case to maximize PH/SEA narrative.

**Primary frame:** "Kinetic is the x402 agentic-payments reference for Morph."
**Secondary frame:** "Built initially for OFWs and SEA retail traders who can't afford expensive trading-signal services."

Why the secondary frame helps:
- Anchors the persona to PH/SEA explicitly (helps Use Case rubric).
- Narrates the user benefit (cheap signal access) without changing the technical pitch.
- Connects Kinetic to the underlying remittance/SME use case Morph cares about.
- Distinguishes from a pure-infrastructure pitch that would lose Use Case points.

The framing sentence:

> *"Kinetic is the x402 agentic-payments rail on Morph. Backstory: AI agents pay $0.001 per call to fetch crypto trading signals — the same signals that an OFW saving for a sari-sari store in Cebu uses to decide if a $50 BTC bet is worth it this month."*

That sentence does double duty — Track 5 + PH/SEA persona — in 50 words.

## The persona we're inventing for the submission

**Name:** Maria Reyes
**Age:** 34
**Job:** OFW domestic helper, Hong Kong → home in Cebu
**Income:** ₱18,000/month sent home (~$330)
**Tech:** Phone-only, Bitget Wallet, prefers GCash
**Pain:** Can't afford $50/month Bloomberg-style trading signal services. Buys BTC in $20 chunks via Bitget when she has spare cash. No analytics. No edge.
**Kinetic for Maria:** Free consumer feed (no API key). Each card shows the AI's confidence + track record. She swipes APE only on high-confidence cards. Behind the scenes, AI agents that pull the same signal pay Kinetic $0.001 per call — that revenue subsidizes Maria's free access.

This persona is **fictional but coherent**. It anchors the Track 5 pitch in a real human. It justifies the dual-revenue model (agents pay, retail uses for free).

## What "winning Track 5" looks like

To take Track 5's $300, you need:
- A demo that shows an AI agent paying USDC on Morph for a Kinetic API call, *live*.
- A Morph Rails reference key + on-chain Hoodi explorer link.
- A PH/SEA hook in the persona section.

To take the **Grand Prize ($1,200 + spotlight + accelerator intro)**, you need:
- All of the above, plus
- The repositioned README, the polished video, 5+ build-diary posts, and a Year-1 business framing in the submission.

## The non-obvious ecosystem-spotlight angle

Reading Morph's homepage more carefully, the **single biggest thing they don't have today** is a **named x402 agentic-payments partner**. Their five live partners are all consumer/merchant/wallet (OSL Pay, Alchemy Pay, Paydify, Aeon, Bitget Wallet). Track 5 was added to the hackathon because *they want to fill that gap*.

A team that wins Track 5 is, by definition, the **first credible candidate** to occupy that empty slot in Morph's live-partner stack. That is worth far more than the $1,200 cash prize.

Kinetic is uniquely positioned because it doesn't have to *become* an x402 service for Morph — it already is one, with the highest verifiable track record in the cohort.

## Conclusion

**Pick Track 5. Don't waver. Don't try to span two tracks.** Lead with x402 agentic payments, anchor with a Cebu OFW persona, and submit before the deadline.

The next file (`03-gap-analysis.md`) details what's missing to actually win it.
