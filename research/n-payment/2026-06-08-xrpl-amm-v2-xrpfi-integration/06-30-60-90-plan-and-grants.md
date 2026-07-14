# 06 — 30/60/90 GTM plan + grants/partners playbook

**Cadence:** Day 0 = 2026-06-08 (today). v0.24 ships 2026-07-06. 30-day GTM target = 2026-08-05. 60-day = 2026-09-04. 90-day = 2026-10-04.

**Prerequisites:**
- v0.22 RLUSD × Wormhole NTT — ships Jun 12 ✓ (locked)
- v0.23 iUSD × Initia × LayerZero — ships Jun 22 ✓ (locked)
- AMM v2 amendment activation — predicted Q3 2026; SDK ships against XRPL devnet (`dangell7/amm-curves`) regardless

---

## Day 0 → Day 9 — sprint to ship (June 8 → July 6)

The full sprint table is in [`README.md`](./README.md). Highlights:

| Day | Date | Milestone |
|---|---|---|
| 0 | Sun Jun 8 | This research session ✓ |
| 1 | Mon Jun 28 | PRD-A asset registry + types in n-payment repo |
| 2-3 | Tue-Wed Jun 29-30 | PRD-B SwapClient + curve-aware routing + tests |
| 3-4 | Wed-Thu Jun 30-Jul 1 | PRD-C CL position SDK + tick math + tests |
| 5-6 | Fri-Sat Jul 2-3 | PRD-D CL-LP self-funding treasury + tests |
| 7 | Sun Jul 4 | PRD-E demo + Kinetic xrpfi-pools endpoint + skill |
| 8 | Mon Jul 5 | v0.24.0-rc.0 + README rewrite + Substack #6 written |
| 9 | Tue Jul 6 | **v0.24.0 npm publish + 5 grant/partner submissions** |

---

## Day 0 → Day 30 (June 8 → August 5) — distribution + lighthouse

### Engineering (post-ship polish)

- v0.24.1 patch release (Day 16, Jul 13) — incorporate any rippled / `dangell7/amm-curves` upstream changes
- v0.24.2 patch release (Day 23, Jul 20) — incorporate AMM v2 amendment-activation code path validation when devnet flips to v2-required
- Full E2E test suite passing against XRPL devnet AMM v2

### Lighthouse customer #1 — bd-team operator (Pham himself)

- **Day 9 (Jul 6):** every BD AI call routed through `n-payment@0.24` cl-lp mode
- **Day 16 (Jul 13):** first weekly fee-revenue report published (Substack #6 follow-up tweet thread)
- **Day 23 (Jul 20):** $50 RLUSD treasury → CL position → 7 days of fee accumulation → public dashboard updated
- **Day 30 (Aug 5):** retrospective post — "30 days of self-funding agent: what worked, what didn't"

### Substack drip campaign

- **Substack #6 (Mon Jul 6):** *"We shipped the first AMM v2 SDK on XRPL. Here's how every paid agent now earns LP fees while it works."*
- **Substack #7 (Mon Jul 13):** *"Self-funding agents — what 7 days of cl-lp position fees taught us about XRPFi LP economics."*
- **Substack #8 (Mon Jul 20):** *"How to ship the first agentic-payment SDK on a chain in 14 days (XRPL AMM v2 case study)."*
- **Substack #9 (Mon Jul 27):** *"State of XRPFi — June + July 2026 — through the lens of 27,000 AMM pools and 1 SDK that knows them."*
- **Substack #10 (Mon Aug 4):** *"30 days of n-payment v0.24: 5 agent operators in production, 3 paid Kinetic queries / day, $X in fees."*

### npm + GitHub traction

- Day 9: launch announcement on Hacker News, Reddit r/Ripple + r/CryptoCurrency, X (Pham + retweet network), n-payment Discord
- Day 16: ProductHunt launch (Wed Jul 22)
- Day 23: appearance on a relevant podcast (target: Bankless, The Block, Unchained, or XRPL-focused dev show)
- Day 30 npm download target: **500/week** (vs ~50/week at v0.21 baseline)

### Lighthouse external customers

- **Target 5 named external lighthouse customers by Day 30**, drawn from:
  - Existing n-payment paid users (12 known, ranked by RLUSD usage in v0.22)
  - Doppler Finance (likely partner, see grants below)
  - Flare ecosystem agents (FXRP holders building agentic apps)
  - Olas mech.market (cross-chain agent platform — could integrate as one of their tools)
  - SBI Holdings dev relations (Japan agentic-payment angle)
  - Standard Chartered RLUSD pilot team (institutional)

---

## Day 30 → Day 60 (Aug 5 → Sep 4) — Kinetic + OpenX feedback loop

### Engineering

- **Kinetic Day-30 GA endpoint live** (Day 32, Aug 7): `/api/v2/agent/xrpfi-pools` priced at $0.05/call goes from beta → GA
- v0.24.3 minor (Day 45, Aug 20): adds `binStep` configuration for binned-pool LP (when `featureAMMBinnedCurve` activates)
- v0.25.0-rc.0 (Day 60, Sep 4): drafts XLS-66 lending integration for the v0.25 release

### Cross-product integrations

- **OpenX brain skill — XRPFi-CL-MM Brain** (start Day 30, ship Day 50): paid skill on the OpenX marketplace at $0.05/query; uses Walrus/MemWal for cognitive memory of RLUSD volatility regimes
- **Doppler Finance partner integration** (Day 45 if signed): n-payment cl-lp mode can route into Doppler-managed XRPfi vaults as the underlying yield source, hybridizing trading-fee yield with auto-compound staking yield
- **Flare partner integration** (Day 50): FXRP composability — agents bridging from EVM via Flare can configure `xrpl: { sourceAsset: 'FXRP' }` and have the SDK auto-unwrap to RLUSD before entering cl-lp

### Distribution + traction

- Day 60 npm download target: **2,000/week**
- Day 60 weekly fee-revenue across all n-payment-managed cl-lp positions: **$500/week** (assuming 50 active operators × $10/week average)
- Day 60 Kinetic xrpfi-pools queries: **100/day** ($5/day = $1,825/yr ARR baseline)

### Content + ecosystem

- Substack #11 (Mon Sep 1): *"60-day update — XRPFi infrastructure adoption, lessons from 50 agent operators."*
- Conference talk submission: XRPLF DevConference 2026 (location TBD; submission window Aug 1-15)
- Co-authored research piece with Flare Foundation: *"FXRP × CL — composing wrapped XRPL assets into capital-efficient AMM v2 positions"*

---

## Day 60 → Day 90 (Sep 4 → Oct 4) — institutional + AMM v2 mainnet activation

### Engineering

- v0.24.4 minor (Day 75, Sep 19): production hardening based on 60-day operator feedback
- v0.25.0 (Day 90, Oct 4): **XLS-66 Lending integration + structured-product treasury mode**

### AMM v2 mainnet activation (predicted Day 90)

- If amendment vote clears and `featureAMMCurves` activates on XRPL mainnet, n-payment v0.24 lights up automatically (no SDK update required — the feature flag is read at runtime)
- Within 24 hours of activation: publish "Day 1 of AMM v2 mainnet — n-payment routes the first agentic CL-LP transactions"
- Within 7 days: institutional customer outreach burst (Standard Chartered, BNY Mellon, SBI Holdings, Japan Post Bank — all known RLUSD pilot operators)

### Day 90 institutional pivot

- **Target 1 institutional pilot** — a known RLUSD pilot operator (Standard Chartered or BNY Mellon) running n-payment v0.24 in their internal agentic-payment proof-of-concept
- **Target 1 enterprise concierge contract** — $5K-$25K/mo for managed CL-LP operations on RLUSD/USDC StableSwap pool

### Distribution + traction

- Day 90 npm download target: **10,000/week**
- Day 90 weekly fee-revenue across all n-payment-managed cl-lp positions: **$5,000/week** (assuming 200 active operators + 5 institutional pilots)
- Day 90 Kinetic xrpfi-pools queries: **1,000/day** = $50/day = $18K/yr ARR

### Content + ecosystem

- Substack #15 (Mon Oct 5): *"90 days of n-payment v0.24: where XRPFi agentic infrastructure lands by Q4 2026."*
- The Rollup / Bankless / The Block podcast appearance (one of the three; Q4 2026 target)
- Sui Overflow 2026 / XRPL DevCon submission (late 2026 conferences — long-form workshop)

---

## Grants + partners — Day 9 ship-day burst

On the day of npm publish (Tue Jul 6), submit 5 simultaneous applications + 3 partner DMs:

### Grant #1 — XRPL Grants Wave 9 ($75K ask)

- **Applicant:** Pham (n-payment maintainer)
- **Title:** "n-payment v0.24 — first AMM v2 curve-aware agentic-payment SDK on XRPL"
- **Ask:** $75K over 6 months
- **Milestones:**
  1. v0.24.0 ship (already done at submission) — $15K
  2. 5 lighthouse external operators in production — $20K
  3. Kinetic xrpfi-pools paid endpoint live + earning revenue — $15K
  4. AMM v2 mainnet integration validated within 7 days of activation — $15K
  5. v0.25 (XLS-66 Lending integration) shipped — $10K
- **Why XRPL Grants:** XRPLF directly funds XRPL ecosystem dev; v0.24 is the biggest agentic-payment SDK move on XRPL in 2026.

### Grant #2 — Ripple Ventures $25M XRP-denominated grant program ($150K ask)

- **Applicant:** Pham (n-payment maintainer) + Ripple BD partnership (sales-led)
- **Title:** "RLUSD distribution co-marketing via npm install n-payment"
- **Ask:** $150K over 12 months for co-marketing + integration labor
- **Pitch angle:** every n-payment agent on `xrpl-mainnet` defaults to RLUSD as the settlement asset. Direct revenue impact for Ripple = **RLUSD volume on XRPL AMM v2 from day 1 of mainnet activation**, attributable to the SDK distribution.
- **Why Ripple:** they directly benefit from RLUSD volume; their grant program funds projects that drive RLUSD ecosystem adoption.

### Grant #3 — Flare Foundation $2M XRPFi-specific allocation ($50K ask)

- **Applicant:** Pham (n-payment maintainer)
- **Title:** "FXRP × n-payment cl-lp composability — bridging EVM agentic operators into XRPFi"
- **Ask:** $50K over 6 months for FXRP integration labor + co-marketing
- **Pitch angle:** Flare's $200M XRP TVL becomes addressable to EVM-native agents via n-payment; FXRP holders can enter XRPFi CL-LP positions through a single SDK call.
- **Why Flare Foundation:** they fund XRPFi ecosystem; we are direct distribution.

### Grant #4 — Tatum × Walrus hackathon (June 6) — DEAD (already passed)

(Not a v0.24 target — for reference only; OpenX's v0.6 used this slot.)

### Grant #5 — Sui Overflow 2026 Walrus track (June 21) — DEAD (already passed)

(Not a v0.24 target — for reference only.)

### Grant #6 — Doppler Finance partner DM ($25K co-marketing if signed)

- **DM target:** Doppler Finance founders (Twitter / docs.doppler.finance)
- **Pitch:** "Your auto-compound XRPfi vaults can be the yield-source endpoint for n-payment v0.24 cl-lp mode in `mode: 'doppler-vault'`. Co-marketing the integration grows both products."
- **Ask:** $25K co-marketing over 6 months OR equivalent in Doppler vault deposit credits (whichever fits their budget cycle)

### Partner DM #1 — t54.ai facilitator integration

- **DM target:** t54.ai team (their X account, blog)
- **Pitch:** "Your x402-XRPL facilitator currently routes via AMM v1 marginal-price. n-payment v0.24 can be your client-side counterpart for v2 curve-aware routing. We do not compete — we are downstream of your facilitator."
- **Ask:** non-financial — public listing in t54.ai's "compatible client SDKs" catalog + cross-link in their blog post about XRPL agentic payments

### Partner DM #2 — Olas mech.market (cross-chain agentic ops)

- **DM target:** Olas (autonolas) team via Discord + X
- **Pitch:** "Olas agents currently can't speak XRPL. n-payment v0.24 is the bridge. Your agents on mech.market can list XRPFi-specific tasks at the prices and yields RLUSD CL-LP can deliver."
- **Ask:** non-financial — pilot integration + listing

### Partner DM #3 — XRPL-Commons / Risen Stellar workshop circuit

- **DM target:** XRPL-Commons team (xrpl-commons.org) + Risen team (per [`../../stellar/2026-06-02-risein-stellar-monthly-builder-playbook/`](../../stellar/2026-06-02-risein-stellar-monthly-builder-playbook/))
- **Pitch:** "n-payment is the canonical agentic-payment workshop project for XRPL devs. Run a 12-week 'Karate Belt' cohort using v0.24."
- **Ask:** workshop slot + co-marketing + lead generation for new n-payment users

---

## 90-day cumulative grant + partner targets

| Source | Ask | Status by Day 90 |
|---|---|---|
| XRPL Grants Wave 9 | $75K | Approved + Milestone 1 paid out ($15K) |
| Ripple Ventures | $150K | In review or partial approval |
| Flare Foundation | $50K | Approved + co-marketing live |
| Doppler Finance partnership | $25K | Signed if relationship clicks |
| t54.ai listing | non-$ | Live |
| Olas pilot | non-$ | In progress |
| XRPL-Commons workshop | non-$ | Slot confirmed for Q4 2026 |

**Total grant pipeline at Day 90:** ~$300K identified; ~$90K-$150K likely received in 90 days; rest in 6-12 month tail.

---

## KPI dashboard (public)

To be live at `n-payment.app/xrpfi` on Day 9:

| Metric | Day 30 target | Day 60 target | Day 90 target |
|---|---|---|---|
| npm downloads / week | 500 | 2,000 | 10,000 |
| Active cl-lp positions | 5 | 50 | 200 |
| Cumulative LP fees collected | $50 | $1,000 | $10,000 |
| Active Kinetic xrpfi-pools queries / day | 5 | 100 | 1,000 |
| Lighthouse customer testimonials | 1 (Pham) | 5 | 10 |
| Institutional pilots in flight | 0 | 1 | 1-3 |
| Grants approved | 0-1 | 1-2 | 2-3 |

The dashboard is itself the **burden-of-proof artifact** (Frame 8). Every claim in the v0.24 README is backed by a number on the dashboard, on-chain.

---

## What we are explicitly NOT doing in 90 days

- **Token launch** — n-payment is a free MIT SDK; no token, no presale, no airdrop. v0.24 reinforces this stance.
- **Centralized MCP gateway** — competitors will offer hosted gateways with vendor lock-in. n-payment ships only the SDK; gateway-as-a-service is a v0.26 candidate (Play #6 in [`03`](./03-xrpfi-amm-v2-integration-thesis.md)) IF the demand surface is strong by Day 90.
- **Smart AMM (CurveType 4) integration** — XLS-100/101/102 must mainnet first; that's a v0.25 / v0.26 horizon.
- **RWA-stablecoin StableSwap pool seeding** — bootstrapping LP positions on RWA pairs is institutional BD work that requires direct customer engagement; not a v0.24 scope item.
- **Permissioned DEX (XLS-81) integration** — relevant for institutional customers but lands cleanly on top of v0.24's architecture; defer to v0.25.

---

## Risk register

| Risk | Likelihood | Impact | Mitigation |
|---|---|---|---|
| AMM v2 amendment activation slips past Q3 2026 | Medium | Low | SDK works against XRPL devnet (`dangell7/amm-curves`); npm publishes regardless |
| `dangell7/amm-curves` branch has implementation bugs that get fixed before mainnet | High | Low | Pin SDK to spec text; re-test against final activated rippled |
| Competitor SDK ships AMM v2 adapter within 60 days | Low | High | Convergence head-start (4 weeks of dev + content + lighthouse) likely sufficient; if matched, fall back to differentiation via cl-lp self-funding loop (harder to copy) |
| RLUSD/USDC StableSwap pool TVL stays low (< $5M for first 60 days) | Medium | Medium | Cl-lp loop math still works at low TVL — small operators (treasury < $50) just get sub-bp APR but the SDK still functions; pivot to RLUSD/EURC or RLUSD/MGUSD-bridged pairs as alternatives |
| XRPL devnet rippled binary incompatibility with our SDK | Low | Medium | Keep SDK upstream-compatible; CI runs against latest dangell7 branch nightly |
| Pham's bd-team operator dashboard shows negative fees in first 30 days | Medium | Low | Frame as "we're at sub-scale; loop activates at $5K treasury" — transparency is the proof |
| Substack #6 doesn't gain traction | Medium | Low | Not load-bearing — npm + on-chain dashboard are the primary distribution; Substack is a multiplier |

---

## Locked sentence (for use in every BD outreach)

> *"Ripple built the institutional dollar. Angell and Thpt shipped the curves. Flare anchored the yield. n-payment is the only agentic-payment SDK that lets an AI agent pay in RLUSD on XRPL, swap any USDC into RLUSD via the StableSwap pool with sub-basis-point slippage, deploy idle treasury into a concentrated-liquidity RLUSD/USDC position with auto-rebalancing, and collect AMM fees back into its own wallet — turning every API call into an LP-fee revenue stream."*

That sentence shows up verbatim in every grant submission, partner DM, and BD pitch from Day 9 onward. **Repetition is the moat.**
