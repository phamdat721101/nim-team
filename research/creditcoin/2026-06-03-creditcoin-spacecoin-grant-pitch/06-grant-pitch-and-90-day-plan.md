# 06 — CEIP Grant Pitch + 90-Day Plan (the executable spec)

**Generated:** 2026-06-03
**Audience:** Pham (executor), Credit Labs investment committee (reviewer), Tae's office (warm intro)
**Status:** ready to apply. Print this file, attach the Substack walkthrough + GitHub repo + a short demo video, hit "submit" at https://creditcoin.org/CEIP

This file operationalizes the strategic synthesis in §05. It is the **pitch deck outline + exact $ ask + 90-day milestone plan + KPI dashboard + risk register**. Read top-to-bottom; print and check off as you go.

---

## A. The pitch deck (10 slides, founder mode)

Each slide is a **single bullet idea**. No filler. Print on one page if you can.

| # | Slide title | Key message | Visual |
|---|---|---|---|
| **1** | **n-payment + Creditcoin = the agentic-payment SDK** | *"22 chains, 11 protocols, 13 flows. Creditcoin and SpaceRouter are first-class."* | npm screenshot + chains.ts excerpt |
| **2** | **The problem** | *"AI agents need to pay (x402, MPP) AND reach the web (residential IPs). Nobody has solved both. We did."* | Cloudflare 1010 block screenshot side-by-side with a SpaceRouter response |
| **3** | **The wedge** | *"`pay for httpbin.org/ip through SpaceRouter, region KR, residential IPs.` Two prompts. Zero crypto setup."* | Live demo loop GIF (record from Substack walkthrough) |
| **4** | **The proof** | *"Public May 19 2026 walkthrough. v0.19 on npm. 1,200+ LOC of dedicated SpaceRouter code. Mainnet contract addresses inline."* | Substack screenshot + npm screenshot + GitHub stats |
| **5** | **Market** | *"75M agent-payment tx / 30d on x402 alone. $24M USDC volume. 94K buyers. 22K sellers. Creditcoin lane is open."* | x402.org metrics chart + competitor matrix from §02-E |
| **6** | **Why Creditcoin** | *"Tae's stack design — Creditcoin + Spacecoin + SpaceRouter — is built for agentic payments. We're already wired in. CEIP is investing in this thesis."* | The Tae founder graph from §03-B |
| **7** | **The roadmap** | *"90 days: 3 lighthouse paid MCPs + hosted gateway + USC oracle MVP. 180 days: catalog network effect. 365 days: USC reputation oracle as cross-chain primitive."* | Gantt-lite from §B below |
| **8** | **Traction & metrics** | *"Day 60: $1.5K MRR. Day 90: $5K MRR. Day 180: $15K MRR. Public dashboard at n-payment.dev/dashboard. Volume routes through Creditcoin."* | Modeled MRR table from §05-F2 |
| **9** | **The team** | *"Pham — founder, builder, shipped 0 → v0.19 in 30 days. Public substack. 27-tool skill repo. Single-engineer cadence with extension capacity for 2 part-time helpers via grant capital."* | Pham photo + GitHub commit graph + Substack |
| **10** | **The ask** | *"$100K equity for 4% on a CEIP-standard SAFE. Milestone-gated (M1, M2, M3). Use of funds: 60% engineering, 25% Gateway infra + design, 15% BD travel."* | Use-of-funds donut chart |

### Deck production notes

- **Length:** 10 slides max. Don't pad to 15.
- **Format:** Google Slides → PDF export. Public link OK.
- **Tone:** Founder-mode (first person, definite). Avoid passive voice.
- **Slide 4 (proof):** the **single most important slide**. CEIP committee reviews dozens of decks; the public Substack walkthrough is the credibility artifact that wins the read.
- **Slide 6 (Why Creditcoin):** **mandatory.** Generic agent-payment-SDK pitches lose. Tying into Tae's stack design wins.
- **Slide 10 (ask):** keep dilution number negotiable in conversation. **Anchor at 4%, accept down to 2.5%, walk at <2%.**

---

## B. The 90-day milestone plan

Three milestones (M1, M2, M3) gated to grant tranches. Each ships one **concrete artifact** plus measurable KPIs.

### B1. Days 1-30 — M1: "v0.20 ships, README leads with Creditcoin"

| Workstream | Deliverable | Owner | Status |
|---|---|---|---|
| **Engineering** | n-payment **v0.20** released on npm. README.md leads with the Creditcoin + SpaceRouter quickstart (currently leads with Base x402). The Substack walkthrough becomes the canonical "first 5 minutes" tutorial. | Pham | Day 30 |
| **Engineering** | **Creditcoin Research MCP** lighthouse #1 published. Reads CTC tx, USC verification status, Spacecoin satellite telemetry (mock if no public API). $0.05 per call in $SPACE. Hosted at `creditcoin-research.spacerouter.run` (or backup `creditcoin-research.n-payment.dev` if domain not ready). | Pham + 1 helper | Day 25 |
| **Engineering** | `policy_check` integration with $SPACE — spending caps in SPACE-equivalent + USDC-equivalent (uses simple Coingecko price fetch). | Pham | Day 22 |
| **Content** | **Substack post #2** — "Why we built n-payment on Creditcoin" — reviewer-mode (CEIP committee can read in 8 minutes). Includes use-of-funds table + KPIs. | Pham | Day 14 |
| **BD** | **CEIP application submitted** at creditcoin.org/CEIP. Includes deck + Substack #1 + Substack #2 + GitHub link + this `06-grant-pitch-and-90-day-plan.md`. | Pham | Day 7 |
| **BD** | **Warm intro to Tae's office.** LinkedIn DM via taelimoh.com → 1-pager + 2-min Loom demo. | Pham | Day 7 |
| **BD** | **3 letters of intent** from prospective lighthouse-MCP builders. Approach via Creditcoin Discord + Twitter + the prior n-payment SoSoValue cohort. | Pham | Day 21 |
| **Telemetry** | `n-payment.dev/dashboard` v0 — basic counters: SDK installs, gateway uptime, $SPACE volume routed. Cron-published. | helper | Day 28 |

**M1 KPIs (Day 30):**

- npm `n-payment@0.20.0` published with Creditcoin-first README ✅/❌
- Creditcoin Research MCP receives **first 100 calls** ✅/❌
- 3 LOIs collected ✅/❌
- CEIP application + warm intro both sent ✅/❌
- Substack #2 published (≥ 100 reads in first 7 days) ✅/❌

**M1 stretch goals:**

- BUIDL CTC 2026 submission (if cycle live)
- Creditcoin Discord office-hours channel arranged

### B2. Days 31-60 — M2: "Hosted Gateway live, 3 paid MCPs in catalog"

| Workstream | Deliverable | Owner | Status |
|---|---|---|---|
| **Engineering** | **Hosted Gateway** `agents.spacerouter.run` (or `gateway.n-payment.dev` if domain not ready). Cloudflare Worker / Bun edge + multi-tenant. $19/$49/$99 SaaS tiers + 0.5% volume fee active. | Pham + 1 helper | Day 50 |
| **Engineering** | **SpaceRouter Provider Onboarding MCP** lighthouse #2. `onboard_provider`, `verify_stake`, `serve_first_request`. $5 SPACE flat. | Pham | Day 45 |
| **Engineering** | **Cloudflare-Block Bypass MCP** lighthouse #3. `fetch_with_fallback(url, region?, ipType?)`. $0.10 SPACE per call. | Pham | Day 55 |
| **Engineering** | `SpaceRouterClient.healthcheck()` + dashboard. Per-region availability, $SPACE volume, provider count. Public. | helper | Day 50 |
| **Engineering** | `@n-payment/skill` upstream PR into SpaceCoin's `skills/space-router/` directory. | Pham | Day 60 |
| **Content** | **Substack post #3** — "60 days in: 3 lighthouse paid MCPs and what we learned." Co-tag @taelimoh + @spacecoin + @creditcoin. | Pham | Day 60 |
| **BD** | **Discord office hours** — weekly 1-hour session in Creditcoin Discord, focused on n-payment SDK help. Records published. | Pham | Day 35-60 |
| **BD** | **Penguin Base feature request** — formally request a feature listing as the default agent-payment SDK for the ecosystem. | Pham | Day 50 |

**M2 KPIs (Day 60):**

- `agents.spacerouter.run` live and serving paid traffic ✅/❌
- 3 lighthouse paid MCPs published, each receives ≥ **1,000 cumulative paid calls** ✅/❌
- **$1,500 MRR** baseline hit ✅/❌
- 5 paying customers on Hobbyist+ tier ✅/❌
- Public dashboard shows ≥ **$500 in $SPACE volume routed** through SDK ✅/❌

**M2 stretch goals:**

- 1 enterprise pilot conversation (any tier paying $99/mo + a custom SOW).
- Bedrock AgentCore catalog listing.

### B3. Days 61-90 — M3: "Catalog network effect, USC oracle MVP, $5K MRR"

| Workstream | Deliverable | Owner | Status |
|---|---|---|---|
| **Engineering** | **`UscReputationOracle` MVP** on Creditcoin testnet (cc3-testnet, chainId 102031). Reads ERC-8004 reputation from Base via USC. Solidity contract + viem client wrapper in `src/usc/`. | Pham + 1 helper | Day 85 |
| **Engineering** | **MCP catalog page** at `n-payment.dev/catalog` — discoverable list of all paid MCPs registered with the Gateway, with $SPACE-equivalent pricing + sample agent prompts. | helper | Day 75 |
| **Engineering** | **Code coverage 80% on `src/spacerouter/*` + `src/usc/*`.** v1.0 hardening continues. | Pham | Day 90 |
| **Engineering** | **Public dashboard v1** at `n-payment.dev/dashboard` — live $SPACE volume routed, MCP catalog, gateway uptime per region, paid-call heatmap. | helper | Day 80 |
| **Content** | **Substack post #4** — "USC for agent reputation: a single Creditcoin contract reads ERC-8004 across every chain." Technical post for builders. | Pham | Day 85 |
| **Content** | **Demo video** (5 min, screencast) — full builder flow from `npx` install → first paid call → dashboard. Embed on docs + npm + Substack. | Pham | Day 88 |
| **BD** | **Pitch update to Credit Labs** — share dashboard + KPI screenshot + Substack series. Re-up conversation primed. | Pham | Day 90 |
| **BD** | **Conference / event presence** — present at Token2049 Singapore or Consensus HK 2026 (whichever is in window). 1 lightning talk + 5 1:1s. | Pham | Day 60-90 (live) |

**M3 KPIs (Day 90):**

- USC oracle MVP deployed on cc3-testnet, callable from any contract ✅/❌
- 3 paid MCPs cumulative paid calls ≥ **10,000** ✅/❌
- **$5,000 MRR** baseline hit ✅/❌
- ≥ 15 paying customers across Hobbyist+ ✅/❌
- Public dashboard shows ≥ **$2,500 in $SPACE volume routed** ✅/❌
- 4 Substack posts published; npm package downloads >= 1K/week ✅/❌

---

## C. Use of funds — exact dollar breakdown

**Ask: $100,000 equity at 4% (negotiable)** — CEIP-standard SAFE / equivalent.

| Line | Amount | What it pays |
|---|---:|---|
| **Engineering** (60%) | **$60,000** | Pham full-time-equivalent for 90 days at sub-market rate (~$45K) + 1 part-time helper for 30-60 day window (~$15K) covering Gateway infra, Hosted dashboard, and MCP catalog page. Day-rate aligned with what Credit Labs has approved for prior CEIP recipients. |
| **Hosted infra + design** (25%) | **$25,000** | Cloudflare Workers + Bun runtime + DB (Neon / Turso) for `agents.spacerouter.run` (Year 1 = $300/mo × 12 + setup overage). Domain costs (n-payment.dev, agents.spacerouter.run, creditcoin-research.spacerouter.run = $200). Logo + landing-page redesign by a freelance designer (~$3K). Demo videos production (~$1.5K). $SPACE seed for Provider Onboarding MCP rebates ($5K). |
| **BD travel + ecosystem** (15%) | **$15,000** | One conference (Token2049 Singapore Sept 2026 OR Consensus HK Q1 2027) — flights + hotel + booth/co-marketing slot ($8-10K). Discord ambassador-led campaign in Creditcoin server ($2K). Open-source maintainer micro-grants for first 3 community paid-MCP contributors ($3-5K). |

**Why this allocation:**

- Engineering > infra > BD respects the bias of the committee (build first, market second).
- BD travel is intentionally constrained — one conference, not three.
- $SPACE rebates and ambassador micro-grants seed the two-sided flywheel without depending on token-emission economics.
- Sub-market salary signals founder skin-in-game; doesn't burn the entire grant on payroll.

### C1. What we will NOT spend on

- **Paid acquisition** — won't run Google Ads / Twitter Ads. PMF first, paid-acquisition later.
- **Mercenary advisors** — no $5K/mo retainers to "agentic-economy thought leaders".
- **Speculative token plays** — no buying $SPACE on the open market with grant capital. Grant capital is for *building*; staking and providing requires its own justification.
- **Legal entity setup beyond minimum** — keep cap table simple, lean on CEIP's standard SAFE.

---

## D. Term sheet — what we propose

**This is the negotiation anchor, not the final paper.** Open with these terms; settle within bounds.

| Term | Anchor | Floor | Walk |
|---|---|---|---|
| Investment amount | **$100,000** | $75,000 | <$50,000 |
| Instrument | CEIP-standard SAFE (or token warrant, dealer's choice) | Either | Anything with onerous control rights |
| Valuation cap | **$2.5M post-money** | $3.5M | $5M+ (too aggressive for a CEIP first-round) |
| Equity (effective at cap) | **4%** | 2.5% | <2% |
| Discount | 20% | 15% | None (with valuation cap, OK) |
| Pro rata rights | Yes | Yes | No |
| Information rights | Quarterly reporting + monthly metrics dashboard | Yes | No |
| Use-of-funds covenant | 60/25/15 split, modifications via Credit Labs approval | Same | Tighter than this |
| Tranche schedule | $40K at signing + $30K at M1 + $30K at M2 | $50K + $50K | All-up-front (we lose milestone discipline) |
| Anti-dilution | Standard CEIP boilerplate | Same | Full ratchet |
| Re-up commitment | Right of first offer on a $250K follow-on if all 3 milestones met | Same | (waived if hard) |
| Public attribution | Display "Backed by Creditcoin Ecosystem Investment Program" on n-payment.dev + npm | Yes | No |

### D1. Why milestone-tranches matter

A 3-tranche structure (M1: $40K → M2: $30K → M3: $30K) does three things at once:

1. **Lowers the committee's risk** — they fund $40K to start; the next $60K is dependent on shipped milestones.
2. **Forces founder discipline** — Pham has to ship Substack #2 and 3 LOIs by Day 30 to unlock the next tranche.
3. **Surfaces traction publicly** — by M2, the dashboard exists. By M3, the dashboard shows $5K MRR.

If the committee insists on all-up-front, accept on the condition of a public quarterly milestone scorecard. **Don't trade milestone discipline for cash convenience.**

---

## E. KPIs (the quantified scorecard)

These are what we report monthly to Credit Labs and publish on `n-payment.dev/dashboard`.

| Metric | Day 30 | Day 60 | Day 90 | Day 180 |
|---|---:|---:|---:|---:|
| npm `n-payment` weekly downloads | 200 | 600 | 1,000 | 2,500 |
| Paid MCPs published on Gateway | 1 | 3 | 5 | 10 |
| Cumulative paid calls (all MCPs) | 100 | 1,000 | 10,000 | 100,000 |
| Paying customers (Hobbyist+) | 0 | 5 | 15 | 50 |
| MRR | $0 | $1,500 | $5,000 | $15,000 |
| $SPACE volume routed (cumulative, $-equivalent) | $50 | $500 | $2,500 | $25,000 |
| Active SpaceRouter providers onboarded via SDK | 0 | 3 | 10 | 30 |
| Substack post engagement (avg reads / post) | 200 | 500 | 1,000 | 2,000 |
| GitHub stars on n-payment | 100 | 250 | 500 | 1,500 |
| LOIs / signed integration partners | 3 | 5 | 8 | 20 |
| BUIDL CTC submissions or wins | (TBD) | (TBD) | (TBD) | top-3 if cycle runs |

### E1. Reporting cadence

- **Weekly internal review** — Pham checks all metrics + dashboard; updates Substack drafts.
- **Monthly Credit Labs report** — 1-page email with KPI deltas + next 30-day plan + asks (intros, ecosystem feature requests).
- **Quarterly board-style review** — call with Credit Labs partner; 3 highlights, 3 lowlights, 3 asks. Drives re-up conversation.

### E2. The "lose-the-grant" thresholds

If at Day 60 we have:

- **0 paid MCPs** in Gateway, OR
- **< $500 MRR**, OR
- **< 1,000 cumulative paid calls**

…we trigger an honest review with Credit Labs. Options: pivot, return remaining capital, or extend timeline. **Don't fight reality with marketing.**

---

## F. Risk register (the formal version)

| # | Risk | Likelihood | Impact | Mitigation owner | Mitigation action |
|---|---|:-:|:-:|---|---|
| R1 | CEIP committee declines or asks for major narrative change | M | H | Pham | Lead with Creditcoin + DePIN angle, NOT generic agent-payment. Anchor to Tae's stack design. Have the warm intro lined up before submission. |
| R2 | Halliday / Skyfire / ClawRouter ships Creditcoin adapter in <90 days | M | H | Pham | Ship Gateway + 3 lighthouse MCPs in 60 days, lock distribution channels. Move fast. |
| R3 | SpaceRouter Provider count fails to grow | M | H | Pham | Provider Onboarding MCP in M1 + co-fund Discord ambassador push. |
| R4 | $SPACE token volatility crushes provider economics | M | M | Pham | Document as known risk; ship USDC-equivalent quote layer in v0.21 (post-grant). |
| R5 | n-payment SDK security incident (e.g. 18-decimal corner-case bug or escrow contract misuse) | L | H | Pham | 80% test coverage on `src/spacerouter/*` + fuzz tests on `parseUnits` paths. Code in §H of file 05. |
| R6 | Pham burnout — solo-builder cadence breaks | M | H | Pham | Calibrate milestones for 50h/wk, hire 1 part-time helper from Day 14, rest one weekend per month. |
| R7 | Spacecoin satellite incident (e.g. CTC-1 launch failure) | L | M | Spacecoin | Out of our control. Stay diversified across 22 chains; don't anchor SDK identity solely on satellite milestones. |
| R8 | Cloudflare blocks SpaceRouter providers (residential IPs flagged) | L | M | SpaceRouter | Out of our direct control; share intel via the SpaceRouter community when patterns emerge. |
| R9 | USC v2 mainnet launch slips past Day 90 | M | L | Creditcoin | Ship the USC oracle MVP on testnet only at Day 90; mainnet upgrade is a non-blocking follow-up. |
| R10 | npm package gets typosquatted or supply-chain attack | L | H | Pham | Enable npm 2FA, pin dependencies, run `npm audit` weekly, document SBOM. |
| R11 | Domain `agents.spacerouter.run` not available | L | L | Pham | Backup `gateway.n-payment.dev` already in plan. |
| R12 | Credit Labs prefers token investment, not equity | L | M | Pham | Term sheet (§D) says "either OK". Don't fight on instrument. |

---

## G. Templates — copy/paste ready

### G1. CEIP application form — short answers

> *Project name:* **n-payment**
>
> *One-line description:* The multi-protocol agent-payment SDK natively built on Creditcoin and Spacecoin. 22 chains, 11 protocols, 13 flows.
>
> *Stage:* Live (npm `n-payment@0.19.0`, MIT-licensed, public Substack walkthrough May 19 2026).
>
> *Cross-chain compatibility:* 22 chains in production. Creditcoin first-class.
>
> *Real-world problem:* AI agents are blocked from datacenter IPs by Cloudflare and similar; they need crypto-payable residential proxy. We're the only SDK that ships the integration with SpaceRouter on Creditcoin.
>
> *Use of funds:* 60% engineering / 25% hosted infra + design / 15% BD travel + ecosystem.
>
> *Roadmap:* 90-day plan with 3 milestones (M1 v0.20 + first lighthouse MCP, M2 hosted Gateway + 3 paid MCPs + $1.5K MRR, M3 USC oracle MVP + $5K MRR).
>
> *Emerging-market benefit:* SpaceCoin's 2.9B-unconnected mission; agents in emerging markets disproportionately face datacenter-IP blocks (cheaper hosting, more aggressive blocking); the SDK lowers their fee-payment friction.
>
> *Sustainability:* SaaS Gateway ($19/$49/$99 tiers + 0.5% volume fee). Modeled MRR $5K Day 90, $15K Day 180. Not unlock-dependent.
>
> *Team size:* 1 (Pham, full-time) + 1 part-time helper to be hired with grant capital.
>
> *Ask:* $100K equity at $2.5M post-money cap, 3 milestone tranches.

### G2. Cold email to Tae's office (warm-intro version)

> Subject: **n-payment SDK on $SPACE — already shipped, applying to CEIP**
>
> Hi Tae,
>
> I'm Pham, builder of n-payment — the multi-protocol agent-payment SDK that already ships first-class **Creditcoin + SpaceRouter** integration in v0.19. Public walkthrough here: https://phamnim.substack.com/p/pay-per-call-ai-agents-on-spacecoin
>
> I'm submitting to CEIP this week with a 90-day plan to make n-payment the default agent-payment SDK in the Creditcoin ecosystem: 3 lighthouse paid MCPs in $SPACE + a hosted gateway demo + an open-source USC reputation oracle module. Modeled MRR target $5K by Day 90.
>
> Two things I'd love your help with, no pressure on either:
>
> 1. A 15-minute call to share the plan — happy to take whatever time works.
> 2. An intro to whoever at Credit Labs reviews CEIP applications, so I can make sure the deck speaks their language.
>
> Repo: https://github.com/phamdat721101/n-payment (MIT). 1-pager attached.
>
> Either way — congratulations on the CTC-0 transmission milestone. The decentralized-satellite-internet narrative is a once-in-a-decade thing to build.
>
> — Pham
> https://phamnim.substack.com

**Notes:**
- Use the Substack link as the credibility artifact. Anyone can write a deck; not many ship a working integration.
- Don't ask for money in the cold email. Ask for time + intro.
- Reference the Oct 2025 satellite milestone — shows you actually follow the project.

### G3. Discord intro (Creditcoin server)

> Hey everyone — I'm Pham, builder of **n-payment**, the multi-protocol agent-payment SDK that ships Creditcoin + SpaceRouter first-class. v0.19 on npm now (MIT). Built a one-line UX for pay-per-call AI agents on $SPACE — repo: github.com/phamdat721101/n-payment, walkthrough: phamnim.substack.com/p/pay-per-call-ai-agents-on-spacecoin
>
> Working on a 90-day plan: 3 paid MCPs in $SPACE + hosted gateway. Would love to talk to anyone building agent-payment use cases on Creditcoin. DMs open.

### G4. LOI template (for prospective lighthouse-MCP builders)

> **Letter of Intent**
>
> [Builder name] intends to build and publish a paid Model Context Protocol (MCP) server using the n-payment SDK and the n-payment Hosted Gateway, on or before [date], priced in $SPACE on Creditcoin mainnet.
>
> Use case: [one-sentence description]
> Target paid call price: [$X SPACE per call]
> Estimated initial volume: [N calls / month]
>
> This LOI is non-binding but expresses good-faith intent to integrate. We acknowledge the n-payment open-source SDK (MIT-licensed) and the n-payment Hosted Gateway pricing tiers.
>
> [Builder signature, date]

---

## H. Communication plan — keeping the relationship warm

### H1. With Credit Labs / CEIP committee

| Cadence | Channel | Content |
|---|---|---|
| Day 0 | Application form | Submit deck + Substack series + repo + this file as supporting docs |
| Day 7 | Email | "Just submitted — here's the 1-pager and the warm intro from Tae's office (if available)." |
| Day 30 | Email (M1 report) | Public dashboard URL + Substack #2 + 3 LOIs. Status update on M1 deliverables. |
| Day 60 | Email (M2 report) | Hosted Gateway live URL + 3 paid MCPs published + $1.5K MRR screenshot. |
| Day 90 | Call (M3 review) | Dashboard tour + USC oracle MVP demo + re-up ask conversation. |
| Day 90+ | Quarterly | KPI deltas, next-30 plan, asks. |

### H2. With Tae's office / Spacecoin / SpaceRouter team

| Cadence | Channel | Content |
|---|---|---|
| Day 0 | LinkedIn DM via taelimoh.com | Cold-but-warm intro per §G2. |
| Day 14 | Substack #2 | Tag @taelimoh, @spacecoin, @creditcoin. Ask for a retweet, not money. |
| Day 30 | Email follow-up | "v0.20 shipped, here's the README." Send the Provider Onboarding MCP for review. |
| Day 60 | Email follow-up | "Hosted Gateway live. SpaceCoin `skills/space-router/` upstream PR opened." Request review. |
| Day 90 | Call | Long-tail roadmap conversation: USC reputation oracle, Onion-network paid-call layer, CTC-1 satellite telemetry MCP. |
| Day 90+ | Conference 1:1 | Token2049 SG / Consensus HK — meet in person if window aligns. |

### H3. With the broader Creditcoin community

- Weekly office hours in Creditcoin Discord (Day 35 onwards).
- Monthly Substack post (4 total in the 90 days).
- Quarterly (after Day 90) live demo at Creditcoin Town Hall if invited.

---

## I. Post-grant scenarios — what re-up looks like

### I1. The "everything works" case (Day 90+)

- 5 paid MCPs in catalog, $5K+ MRR, 15+ paying customers, USC oracle MVP working
- Re-up ask: **$250K** at higher valuation cap, used for v1.0 hardening + 1 full-time hire + Bedrock AgentCore Gateway + Stellar SCF parallel grant
- Likely outcome: **Yes** (CEIP loves momentum projects)

### I2. The "partial success" case

- 2-3 paid MCPs, $1-3K MRR, 5-10 paying customers, no USC MVP yet
- Re-up ask: **$100K extension** at same cap, used for finishing M3 deliverables + USC mainnet readiness
- Likely outcome: **Maybe** — demonstrate path to $5K MRR within 60 more days

### I3. The "wrong wedge" case

- 0-1 paid MCPs, < $500 MRR, no Gateway customers
- Re-up ask: **No re-up.** Pivot conversation: maybe agent-DeFi via USC (Halliday-style), maybe RWA agents (Credal-composing).
- Likely outcome: **End the engagement gracefully** — return any remaining tranche capital, publish a public retro.

**What we control:** scenario I1 vs I2 vs I3. The 90-day plan is calibrated for I2 as the **realistic** outcome and I1 as the **achievable** outcome. I3 only happens if we ignore §F's lose-the-grant thresholds.

---

## J. The 7-day pre-flight checklist

Before the application is submitted on Day 7:

- [ ] Read this entire file end-to-end and edit any number that no longer feels right.
- [ ] Update the deck (Slides 1-10) to match this file.
- [ ] Re-record the demo video in landscape — 5 minutes max — `npx install` → first paid call → dashboard.
- [ ] Write Substack #2 ("Why we built n-payment on Creditcoin") and publish before submission.
- [ ] Verify creditcoin.org/CEIP is the active application URL.
- [ ] Send LinkedIn DM to Tae (per §G2). Wait 2 days for a reply before submitting cold.
- [ ] Open 3 LOI conversations — Discord, Twitter, n-payment npm package issues.
- [ ] Buy `agents.spacerouter.run` (or backup) + `n-payment.dev`.
- [ ] Lint + run full test suite + bump `package.json` to v0.20.0-pre.0.
- [ ] Set up cron + dashboard scaffold (don't ship UI; just data points).
- [ ] Print this file. Tape it above the desk for 90 days.

---

## K. The thesis the agent (you) repeats every time

**"n-payment is the agentic-payment SDK natively built on Creditcoin. We ship today, scale via 3 lighthouse paid MCPs + hosted Gateway, and platform via the USC reputation oracle. CEIP funds the bridge from wedge to platform. $100K equity, 3 milestones, 90 days, $5K MRR."**

That's the answer. The rest of this file is supporting evidence.

---

## Cross-references

- §00 (TL;DR), §01 (product context), §02 (market intel), §03 (Creditcoin deep-dive), §04 (SpaceCoin/SpaceRouter deep-dive), §05 (integration thesis)
- Prior n-payment session attack plan (the general 90-day plan that this Creditcoin-specific plan refines): [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md)
- Source-grounded engineering action list: §05-H
- Live application URL: https://creditcoin.org/CEIP
