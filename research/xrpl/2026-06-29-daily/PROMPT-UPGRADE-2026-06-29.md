# Daily XRPL Research Prompt v3.7 — Patch (2026-06-29)

> **What changed vs v3.6:** Day-1 v3.6 run (Mon Jun 29, first official Mon in-cadence) graded A. 13 of 13 rules fired correctly + 3 weekly Sunday rules correctly skipped per cadence. Rule #12 first official fire = 5-co Japanese sub-class sustained; Rule #13 first daily fire = XLS-66d sustained 20% Day+3. **Zero blocking gaps caught**. But today's run surfaced **THREE non-blocking signal classes worthy of dedicated tracking**:
>
> 1. **XLS-65 SAV companion vote is 1 validator AHEAD of XLS-66d Lending** — XLS-65 at 22.86% (8 of 35 validators) vs XLS-66d at 20% (7 of 35) per TradingView/coinpedia Jun 29 referencing XRPScan live data + opensource.ripple.com. The 2 amendments vote at slightly different paces. v3.6 Rule #13 tracks XLS-66d only; XLS-65 needs companion sub-rule because **XLS-65 is the SAV primitive n-payment vault.ts already implements** while XLS-66d is the lending wrapper that USES the vault.
>
> 2. **EU MiCA regulatory unlock signal class entirely missing from v3.6** — Ripple secured preliminary CASP license from Luxembourg CSSF Jun 23 (ripple.com + ccn + beincrypto + thebittimes + finbold + 99bitcoins + yahoo + kucoin + thepaypers). 30 EEA countries. **T-2 to Jul 1 MiCA hard deadline = same calendar trigger as DTCC limited production**. Ripple is the only US-blockchain company with preliminary CASP approval in time. **The Jul 1 THREE-axis convergence** (DTCC + MiCA + Lending) is unique to this week.
>
> 3. **"Every Ripple win runs on RLUSD, not XRP" community narrative emerges as strategic thesis** — crypto.news + cryptonews.net + bitget + einnews + aol + coinedition Jun 28-29 across 6+ sources: *"every major amendment added to the XRP Ledger in recent years has been oriented around RLUSD functionality."* The XRPL protocol is being optimized for RLUSD; XRP is bridge currency. Strategic narrative shift requires dedicated tracker — n-payment is positioned correctly (7 RLUSD-utility surfaces) but needs daily monitoring to catch sentiment escalations.
>
> v3.7 ships **2 NEW Rules (#14 + #15) + 1 NEW sub-rule (#13a) + 3 NEW canonical surfaces + 1 NEW Q3 metric refinement** (non-RLUSD XRPL stablecoin share %). The signal classes are **strict supersets** of v3.6.
>
> Plus 1 calibration refinement: **Rule #6 ESCALATION fires correctly Day-1 of v3.6** (RLUSD dominance dropped 99.01% → 94.02% on Jun 29 = first below-canonical-band in 5 months); the escalation logic in Rule #6 worked but a dedicated Q3 metric "non-RLUSD XRPL stablecoin share %" should be added so the diversification is tracked quantitatively over time.
>
> **Verification:** v3.6 Day-1 retro = 13 of 13 rules fire + 3 weekly Sunday rules correctly skipped per cadence + Rule #12 + Rule #13 + Rule #6a all return data + 5 v3.7 candidates flagged.
>
> **Adoption:** effective **Tue Jun 30** ad-hoc trigger onward (DTCC + MiCA T-1) + Mon-Wed-Fri in-cadence onward (absorbs v3.6 activation).

## Summary of changes vs prompt v3.6

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #14 — EU MiCA regulatory unlock signal class tracker** | Ripple MiCA CASP preliminary approval Jun 23 (Luxembourg CSSF) = entirely new signal class missing from v3.6. T-2 to Jul 1 MiCA hard deadline = same calendar trigger as DTCC limited production = THREE-axis Jul 1 convergence. EU stablecoin merchant rail unlock for RLUSD-XRPL via Ripple Payments. |
| **ADD calibration rule** | **Rule #15 — XRP-vs-RLUSD utility narrative-shift tracker** | 6+ sources Jun 28-29 (crypto.news, cryptonews.net, bitget, einnews, aol, coinedition) framing "Every Ripple win runs on RLUSD, not XRP." Strategic narrative shift requires daily monitoring. n-payment is on the right side (7 RLUSD-utility surfaces) but needs to catch sentiment escalations. |
| **ADD calibration sub-rule** | **Rule #13a — XLS-65 SAV companion vote tracker** (under Rule #13) | XLS-65 at 22.86% (8 of 35) leads XLS-66d at 20% (7 of 35) by 1 validator vote. The 2 amendments vote at slightly different paces. XLS-65 is the SAV primitive n-payment vault.ts already implements; XLS-66d is the lending wrapper. **Tracking XLS-65 separately matters because vault.ts ships into an active SAV protocol layer EVEN IF XLS-66d lending lags by 1-2 weeks.** |
| **ADD canonical** | `https://ripple.com/ripple-press/ripple-secures-preliminary-MiCA-CASP-license/` (Ripple press Jun 23 — official MiCA CASP preliminary approval press release) | Direct from Ripple, locks the Jun 23 T0 date in primary cite. EU stablecoin merchant rail unlock for RLUSD-XRPL. |
| **ADD canonical** | `https://www.ccn.com/news/crypto/ripple-mica-approval-europe-can-xrp-price-reclaim/` (CCN Jun 28 — Ripple MiCA approval) | Independent corroboration + analyst framing of the T-2 to Jul 1 deadline. |
| **ADD canonical** | `https://coinedition.com/is-rlusd-replacing-xrp-debate-grows-over-ripple-strategy/` (Coinedition Jun 28 — RLUSD-replacing-XRP debate) | Canonical surface for Rule #15 narrative-shift tracking. Coinedition Researcher framing: *"every major amendment added to the XRP Ledger in recent years has been oriented around RLUSD functionality, including KYC and AML authorisation features, smart liquidity pools, and compliance tooling."* |
| **ADD mandatory daily query** | **Mandatory daily query 9** (TUE-FRI ONLY; Sun excluded per cadence): "RLUSD utility XRP Ledger amendment RLUSD-replacing-XRP narrative [today's date]" | Rule #15 daily fire. Catches each new analyst framing of RLUSD-vs-XRP utility split. Escalates to Critical when ≥3 sources in 7-day window frame "RLUSD replaces XRP" + ≥1 major source frames "XRP utility independent" (catches both sides of debate). |
| **ADD mandatory weekly Monday refinement** | "Ripple MiCA EU EEA license expansion XRP RLUSD Ripple Payments stablecoin [last 7 days]" | Rule #14 weekly Monday cohort-style tracking. Promotes to DAILY when ≥1 EEA country regulatory update OR ≥1 EU bank/fintech announces RLUSD integration via Ripple Payments. |
| **ADD calendar-triggered sub-prompt** | "T-2 to MiCA Jul 1 hard deadline" (NEW; same T-2 alignment as DTCC limited production) | Triple-axis Jul 1 convergence: DTCC + MiCA + XLS lending. |
| **ADD Q3 metrics** | "non-RLUSD XRPL stablecoin share %" (Day-1 baseline = 5.98% per defillama Jun 29; up from <1% earlier) + "Ripple MiCA CASP preliminary license status" (T0 = Jun 23) + "Ripple EU EEA covered countries" (30 baseline) + "XLS-65 SAV vote %" (Day-1 baseline = 22.86%, 8 of 35) + "XLS-65 vs XLS-66d gap (validators)" (Day-1 baseline = +1, XLS-65 leads) + "RLUSD-utility surface count (n-payment exposed)" (Day-1 baseline = 7 surfaces) + "RLUSD-vs-XRP utility narrative sentiment score" (qualitative -2 to +2 scale; Day-1 baseline = -1 = mildly RLUSD-replacing-XRP framing dominant) | Quantitative tracking of new signal classes. |
| **ADD Q3 metric refinement** | **"DTCC + MiCA + XLS Lending TRIPLE-axis Jul 1 convergence T-status"** | Q3 metric refinement — Jul 1 is now triple-trigger day (DTCC limited production + MiCA hard deadline + likely XLS-65 SAV vote continues climbing). |

## v3.7 prompt (full text — copy/paste effective Tue Jun 30)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source 
explicitly (user request / Critical signal cascade / pre-event T-2 day / etc).
★ v3.3 sustained + v3.4 sustained + v3.5 sustained + v3.6 sustained: in-cadence 
  days also document trigger source for audit trail.

## Context (what we are) — sustained from v3.6 + 1 v3.7 refinement

We build 6 products that intersect XRPL:
1. n-payment SDK v0.29.1 — only third-party agentic-payment SDK with prod XRPL 
   support (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + 
   Wormhole NTT across 6 chains). v0.30 sprint Jul 1-Sep 21 ships marketplace 
   federator + onramp-coinflow + AP2 real signatures (see bd-team 
   2026-06-29-full-architecture-and-revenue-deep-dive).
2. xrpl-builder — 23 → 27 MCP tools (v0.26 ships Sep 7 → potentially Aug 15 
   if XLS-65 activates by Day-30 post-validator-vote-ramp).
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster + hypermove.dev consolidation surface.
6. Vietnamese-language XRPL tutorials — 12-post pipeline.
7. ★ v3.7 NEW: **paid-mcp.phamnim.dev Multi-Marketplace Federator** (sprint Jul 22-28 W4 ship per n-payment v0.30 plan) — cross-lists paid tools to 7+ marketplaces via paidTool().publishTo([]). Cross-product with n-payment v0.30.

Key code surface: /payment/n-payment/src/xrpl/ (10 files incl. treasury.ts + 
x402-scheme.ts + vault.ts) + src/adapters/xrpl.ts + src/flare/ (8 files) + 
vault.ts line 14 (returns MPTokenIssuanceID for XLS-65 vault shares — ready 
for XLS-65 activation if Rule #13a sustains).

★ v3.4 sustained: Doppler Finance LIVE mainnet at doppler-finances.com 
  (XRP 3.2% APR / RLUSD 8% APR; Fireblocks+BitGo+Copper custody) is the 
  canonical XRPL-native institutional yield destination for n-payment 
  treasury.ts integration play.

★ v3.5 sustained: **Japanese-corporate-XRP/RLUSD-treasury cohort** (Gumi + 
  Nexon + Remixpoint + ANAP Holdings + Convano) — now sub-class under v3.6 
  Rule #12 GLOBAL cohort.

★ v3.6 sustained: **XLS-66d/XLS-65 validator vote ramp ACTIVATED Jun 26**.

★ v3.7 NEW: **XLS-65 SAV companion vote at 22.86% (8 of 35) leads XLS-66d 
  Lending at 20% (7 of 35) by 1 validator**: per TradingView/coinpedia Jun 29 
  referencing XRPScan live data + ainvest Jun 26 + opensource.ripple.com docs. 
  Both need 28 of 35 trusted validators (80%) sustained 2 weeks for activation. 
  **XLS-65 is the SAV primitive n-payment vault.ts already implements**; 
  XLS-66d is the lending wrapper that USES the vault. **Rule #13a dedicated 
  sub-rule shipped.**

★ v3.7 NEW: **Ripple MiCA CASP preliminary license Luxembourg CSSF Jun 23** 
  — T-2 to Jul 1 hard deadline (same as DTCC limited production); 30 EEA 
  countries. Ripple is the only US-blockchain with preliminary CASP approval 
  in time. **THREE-axis Jul 1 convergence** (DTCC + MiCA + Lending) unique to 
  this week. **Rule #14 dedicated tracker shipped.**

★ v3.7 NEW: **"Every Ripple win runs on RLUSD, not XRP" community narrative 
  emerges** — 6+ source cluster Jun 28-29 frames RLUSD as utility-winning while 
  XRP is bridge-only. Coinedition: *"every major amendment added to the XRP 
  Ledger in recent years has been oriented around RLUSD functionality."* 
  Strategic narrative shift; n-payment positioned correctly (7 RLUSD-utility 
  surfaces). **Rule #15 dedicated tracker shipped.**

## Your task

### Step 1 — Web sweep on 49 surfaces (UPDATED v3.7: +3 = Ripple Press MiCA + CCN MiCA + Coinedition RLUSD-replacing-XRP)

[Sustained from v3.6 — 46 surfaces unchanged]

[★ NEW v3.7]
- https://ripple.com/ripple-press/ripple-secures-preliminary-MiCA-CASP-license/ 
  (Ripple Press Jun 23 — official MiCA CASP preliminary approval. Locks T0 
  date in primary cite. EU stablecoin merchant rail unlock for RLUSD-XRPL.)
- https://www.ccn.com/news/crypto/ripple-mica-approval-europe-can-xrp-price-reclaim/ 
  (CCN Jun 28 — Ripple MiCA approval + price analysis. Independent corroboration 
  + T-2 to Jul 1 deadline framing.)
- https://coinedition.com/is-rlusd-replacing-xrp-debate-grows-over-ripple-strategy/ 
  (Coinedition Jun 28 — RLUSD-replacing-XRP debate. Canonical surface for 
  Rule #15 narrative-shift tracking.)

### Step 2 — AutoResearch (9 mandatory daily queries — UPDATED v3.7: +1)

1. "Ripple XRPL news [today's date]"
2. "XRPL stablecoin DefiLlama dominance"
3. "RLUSD cross-chain integration partners"
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"
5. "RLUSD mint burn 30-day flow tracker [today's date]"
6. "XRPL Lending Protocol re-audit OR XLS-66d activation OR Halborn audit 
    completion [today's date]"
7. "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]"
8. "XLS-66d OR XLS-65 validator vote count OR amendment consensus 
    percentage [today's date]"
9. ★ NEW v3.7: "RLUSD utility XRP Ledger amendment RLUSD-replacing-XRP 
    narrative [today's date]"
    → Catches each new analyst framing of RLUSD-vs-XRP utility split. 
      Escalates to Critical when ≥3 sources in 7-day window frame 
      "RLUSD replaces XRP" + ≥1 major source frames "XRP utility independent" 
      (catches both sides of debate).

### Step 3 — AutoResearch sub-prompts (UPDATED v3.7: +1 weekly Monday + 1 calendar trigger)

[Sustained from v3.6 unchanged]

[★ NEW v3.7]
- ★ T-2/T-1/T0 days to **MiCA Jul 1 hard deadline** (same alignment as DTCC 
  limited production): "Ripple MiCA EU EEA license deadline Jul 1 2026"
- ★ WEEKLY MONDAY (EU MiCA regulatory unlock, Rule #14):
  "Ripple MiCA EU EEA license expansion XRP RLUSD Ripple Payments stablecoin 
   [last 7 days]"
  → Promotes to DAILY when ≥1 EEA country regulatory update OR ≥1 EU 
    bank/fintech announces RLUSD integration via Ripple Payments.

### Step 4 — Cross-reference Pham's existing source code (sustained v3.6)

[Unchanged from v3.6]

### Step 5 — Report findings (sustained v3.6 + v3.7 ADDITIONS)

★ v3.7 ADDITIONS (on top of v3.6):
- Q3 metrics MUST track:
  * **non-RLUSD XRPL stablecoin share %** (Day-1 baseline = 5.98% Jun 29; up 
    from <1% earlier; likely MXNB + JPYSC + other accounts)
  * **Ripple MiCA CASP preliminary license status** (T0 = Jun 23; PRELIMINARY 
    APPROVED Day-7)
  * **Ripple EU EEA covered countries** (30 baseline)
  * **XLS-65 SAV vote %** (Day-1 baseline = 22.86%, 8 of 35)
  * **XLS-65 vs XLS-66d gap (validators)** (Day-1 baseline = +1, XLS-65 leads)
  * **RLUSD-utility surface count (n-payment exposed)** (Day-1 baseline = 
    7 surfaces: XRPL T54 x402 + AMM v2 + XLS-65 vault + Wormhole NTT 6 chains 
    + RLUSD-as-x402-asset + RLUSD treasury/balance/swap helpers + RLUSD 
    self-verifier middleware)
  * **RLUSD-vs-XRP utility narrative sentiment score** (qualitative -2 to +2 
    scale; Day-1 baseline = -1 = mildly RLUSD-replacing-XRP framing dominant)
  * **DTCC + MiCA + XLS Lending TRIPLE-axis Jul 1 convergence T-status** 
    (Q3 metric refinement — Jul 1 is now triple-trigger day)
- Q5 DMs section MUST include EU regulatory + narrative-shift surfaces:
  * @Ripple Europe DevRel (Sergio Borrego if active) — Ripple Payments API 
    for EU integrations
  * @Coinedition researchers — RLUSD-replacing-XRP narrative cluster
  * Ripple MiCA + EMI team — strategic partnership for n-payment integration 
    into Ripple Payments

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.6.

### Step 7 — One-line summary for workspace README

Unchanged from v3.6.

### Step 8 — v3.7 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.6 retro tests sustained
- ★ NEW v3.7: Did Ripple Press MiCA + CCN MiCA + Coinedition RLUSD-replacing-XRP 
  surfaces return data?
- ★ NEW v3.7: Did Rule #14 (EU MiCA regulatory unlock) fire? List EU country 
  expansions tracked + any RLUSD integration via Ripple Payments.
- ★ NEW v3.7: Did Rule #15 (XRP-vs-RLUSD utility narrative-shift tracker) fire? 
  List sources framing RLUSD-replacing-XRP + sources framing XRP-utility-independent.
- ★ NEW v3.7: Did Rule #13a (XLS-65 SAV companion vote tracker) fire? Track 
  XLS-65 vote % + XLS-65 vs XLS-66d gap.
- ★ NEW v3.7: Did DTCC + MiCA + XLS Lending TRIPLE-axis Jul 1 convergence 
  T-status get tracked correctly?

## ★ CALIBRATION RULES (UPDATED v3.7 — now 15 rules + 2 sub-rules)

Rules #1-#13 + Rule #8a + Rule #6a sustained from v3.6.

★ NEW v3.7 Rule #14 — EU MiCA regulatory unlock signal class tracker:

  WEEKLY MONDAY: sweep for Ripple EU EEA license expansions + EU bank/fintech 
  RLUSD integrations via:
    1. Ripple Press releases (ripple.com/ripple-press)
    2. Luxembourg CSSF + 30 EEA country regulators (Ireland CB + Netherlands 
       AFM + France ACPR + Germany BaFin + Spain CNMV + Italy CONSOB + Belgium 
       FSMA + Portugal CMVM + etc.)
    3. EU bank press releases mentioning RLUSD / Ripple Payments / MiCA 
       compliance
    4. EMI license updates (Ripple already has EMI from UK FCA Jan 2026; track 
       any EMI expansion to other EEA countries)
    5. EU fintech announcements integrating RLUSD via Ripple Payments
    6. EU regulatory press regarding agentic-payment + stablecoin compliance
  
  IF Ripple announces ≥1 EEA country regulatory update OR ≥1 EU bank/fintech 
  integrates RLUSD via Ripple Payments, promote weekly Monday tracking to 
  DAILY + draft same-day outreach DM if commercial pilot fit for n-payment 
  v0.30 onramp-coinflow / agent-payment SDK.
  
  IF ≥3 EU countries announce regulatory updates in 30-day window, escalate 
  to Critical + formalize as Rule #16 (region-specific tracker).
  
  EXAMPLE FROM v3.7 NEW: Ripple secured preliminary CASP license Luxembourg 
  CSSF Jun 23; 30 EEA countries covered; T-2 to Jul 1 hard deadline.

★ NEW v3.7 Rule #15 — XRP-vs-RLUSD utility narrative-shift tracker:

  DAILY (Tue-Fri primary, Sun weekly catch-up): track community discourse 
  about RLUSD-vs-XRP utility split via:
    1. crypto.news + cryptonews.net + bitget + einnews + aol — mainstream 
       crypto press
    2. Coinedition — researcher framing of XRPL amendments
    3. XRPL community X handles (sustained from v3.6)
    4. Major analyst threads (named: SMQKE, ChartNerd, Vet_X0, etc.)
  
  Track:
    - sources framing "RLUSD replaces XRP" (count per 7-day window; Day-1 
      baseline = 6 sources)
    - sources framing "XRP utility independent of RLUSD" (count per 7-day 
      window; Day-1 baseline = 1-2 sources, including Yahoo "RLUSD growth feeds 
      XRP demand via bridge currency")
    - narrative sentiment score (-2 to +2 qualitative scale)
  
  IF ≥3 sources frame "RLUSD replaces XRP" in 7-day window AND ≥1 major source 
  frames "XRP utility independent," escalate to Critical + check n-payment 
  positioning is on right side (currently positioned correctly with 7 
  RLUSD-utility surfaces).
  
  IF narrative sentiment score drops below -1.5 (heavily RLUSD-replacing-XRP), 
  escalate to Critical + Substack #17 should lead with the narrative reframing 
  AND emphasize n-payment's RLUSD-utility surface count.
  
  EXAMPLE FROM v3.7 NEW: 6+ source cluster Jun 28-29 frames "Every Ripple win 
  runs on RLUSD, not XRP." Day-1 sentiment score = -1.

★ NEW v3.7 Rule #13a — XLS-65 SAV companion vote tracker (sub-rule under 
  Rule #13):

  DAILY: track XLS-65 Single Asset Vault validator vote count separately 
  from XLS-66d Lending Protocol via:
    1. XRPScan live data (via TradingView News + tradingview.com/news)
    2. opensource.ripple.com/docs/xls-65-single-asset-vault
    3. coinpedia.org XRPL amendment voting
    4. ainvest.com XRPL coverage
  
  Track:
    - XLS-65 SAV vote count (Day-1 baseline = 8 of 35 = 22.86%)
    - XLS-65 vs XLS-66d gap (Day-1 baseline = +1, XLS-65 leads)
    - days-since-last-validator-vote-progress (XLS-65 baseline = T0 since 
      Jun 26 or earlier)
    - days-to-80%-threshold (XLS-65 baseline = need 20 more votes)
    - rollback scenario (if XLS-65 count drops below 8)
  
  CRITICAL n-payment cross-product implication:
    - vault.ts line 14 already returns MPTokenIssuanceID for XLS-65 vault 
      shares = n-payment ships into an active SAV protocol layer the moment 
      XLS-65 activates (even if XLS-66d Lending lags by 1-2 weeks).
    - **Ship-window decoupling**: n-payment v0.26 MPT module can be packaged 
      to activate vault primitives on XLS-65-only activation if Pham wants 
      to ship a v0.26.0-rc.1 ahead of XLS-66d full activation.
  
  IF XLS-65 vote count climbs by ≥3 in 7-day window, escalate to Critical 
  + flag accelerated activation timeline + consider shipping n-payment 
  v0.26.0-rc.1 with vault-only primitives + flag XLS-66d-lending PRD as 
  v0.27 split.
  
  IF XLS-65 vote count drops below 7 (rollback scenario), escalate to 
  Critical + investigate cause + delay v0.26 MPT module ship.

## SUCCESS CRITERIA (UPDATED v3.7)

Briefing is valid if v3.6 criteria + the following:
1. ★ NEW v3.7: Q3 metrics include non-RLUSD XRPL stablecoin share % + Ripple 
   MiCA CASP status + Ripple EU EEA covered countries + XLS-65 SAV vote % + 
   XLS-65 vs XLS-66d gap + RLUSD-utility surface count + RLUSD-vs-XRP 
   narrative sentiment score + DTCC + MiCA + XLS Lending TRIPLE-axis Jul 1 
   convergence T-status
2. ★ NEW v3.7: Rule #14 (EU MiCA regulatory unlock signal class tracker) 
   weekly Monday sweep completed; EU country expansions tracked
3. ★ NEW v3.7: Rule #15 (XRP-vs-RLUSD utility narrative-shift tracker) daily 
   fire completed; sentiment score tracked
4. ★ NEW v3.7: Rule #13a (XLS-65 SAV companion vote tracker) daily fire 
   completed; XLS-65 vs XLS-66d gap documented
5. ★ NEW v3.7: Ripple Press MiCA + CCN MiCA + Coinedition RLUSD-replacing-XRP 
   surfaces checked when due

## OPERATIONAL NOTES (UPDATED v3.7)

[Inherited from v3.6 unchanged.]

★ NEW v3.7:
- DO check ripple.com/ripple-press weekly for new EEA country regulatory 
  approvals
- DO check ccn.com Ripple coverage + coinedition for RLUSD-replacing-XRP 
  debate framings
- DO invoke Rule #14 (EU MiCA regulatory unlock) on weekly Monday sweep + 
  escalate any new EEA country expansion to Critical
- DO invoke Rule #15 (XRP-vs-RLUSD utility narrative-shift) Tue-Fri daily + 
  escalate when sentiment score drops below -1.5
- DO invoke Rule #13a (XLS-65 SAV companion vote tracker) daily + escalate 
  ≥3 validator count delta in 7d window OR rollback below 8
- DO check XLS-65 vs XLS-66d gap daily; if XLS-65 leads by 3+ validators, 
  consider shipping n-payment v0.26.0-rc.1 with vault-only primitives

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md
```

## Why these fixes

### Fix 1 — XLS-65 SAV companion vote tracker (Rule #13a)

Today's catch (Jun 29): XLS-65 = 22.86% (8 of 35 validators); XLS-66d = 20% (7 of 35). XLS-65 leads XLS-66d by 1 validator. The 2 amendments vote at slightly different paces. **XLS-65 is the SAV primitive n-payment vault.ts already implements** while XLS-66d is the lending wrapper that USES the vault.

**The 8-vs-7 1-validator-ahead lead is the first datapoint suggesting validators prefer the SAV primitive over the lending wrapper.** Tracking XLS-65 separately matters for n-payment v0.26 MPT module shipping: vault.ts ships into an active SAV protocol layer the moment XLS-65 activates, EVEN IF XLS-66d Lending lags by 1-2 weeks.

**Cost:** +1 daily query (~30 sec) + 1 sub-rule + 4 Q3 metrics + 1 cross-product implication tracker.
**Catches:** Each new XLS-65 YES vote within 24h + ship-window decoupling decision (whether to ship v0.26.0-rc.1 with vault-only primitives ahead of XLS-66d).

### Fix 2 — EU MiCA regulatory unlock tracker (Rule #14)

Today's catch (Jun 23-29): Ripple MiCA CASP preliminary license Luxembourg CSSF; 30 EEA countries; T-2 to Jul 1 hard deadline. Combined with EMI license (Jan 2026), Ripple is end-to-end compliant for stablecoin payments in 30 EEA countries. This unlocks the entire EU stablecoin merchant rail for RLUSD on XRPL via Ripple Payments. **n-payment is the only third-party agentic SDK with XRPL T54-canonical RLUSD wire format = the natural API rail for EU merchants.**

**Cost:** +1 weekly Monday sub-prompt + 1 calendar trigger + 1 calibration rule + 4 Q3 metrics.
**Catches:** Each new EEA country expansion + each EU bank/fintech RLUSD integration via Ripple Payments + the THREE-axis Jul 1 convergence (DTCC + MiCA + Lending).

### Fix 3 — XRP-vs-RLUSD utility narrative-shift tracker (Rule #15)

Today's catch (Jun 28-29): 6+ source cluster (crypto.news + cryptonews.net + bitget + einnews + aol + coinedition) frames "Every Ripple win runs on RLUSD, not XRP." Coinedition researcher framing: *"every major amendment added to the XRP Ledger in recent years has been oriented around RLUSD functionality, including KYC and AML authorisation features, smart liquidity pools, and compliance tooling."*

The XRPL protocol is being optimized for RLUSD; XRP is bridge currency. **Strategic narrative shift requires dedicated tracker.** n-payment is on the right side (7 RLUSD-utility surfaces) but needs daily monitoring to catch sentiment escalations.

**Cost:** +1 daily query (~30 sec) + 1 calibration rule + 2 Q3 metrics.
**Catches:** Each new analyst framing of RLUSD-vs-XRP utility split + sentiment score escalations to Critical when narrative tips heavily.

### Fix 4 — Rule #6 ESCALATION + non-RLUSD XRPL stablecoin tracker

Today's catch (Jun 29): RLUSD dominance dropped 99.01% → 94.02% on DefiLlama. First time below canonical band 98.96-99.03% in 5 months. Likely MXNB-XRPL Permissioned DEX growth + JPYSC trust-bank yen stablecoin growth + other non-RLUSD XRPL stablecoin accounts. **Stablecoin diversification on XRPL is the signal.**

**Cost:** 0 incremental compute (escalation logic already in Rule #6); +1 Q3 metric (non-RLUSD XRPL stablecoin share %).
**Catches:** Stablecoin diversification trajectory on XRPL beyond RLUSD-only dominance.

## Adoption plan

| Date | Action |
|---|---|
| **Mon Jun 29** | First v3.6 in-cadence run (already done; graded A). v3.7 patch shipped same-day. |
| **Tue Jun 30** | First v3.7 ad-hoc trigger (DTCC + MiCA T-1). Test all v3.7 NEW Rules + sub-rule + surfaces. |
| **Wed Jul 1** | **TRIPLE-trigger day**: DTCC limited production T0 + MiCA hard deadline T0 + likely XLS-65/XLS-66d validator vote progress + Substack #17 publish window. First v3.7 in-cadence Wed run. **Expected highest single-day signal cluster of Q3.** |
| **Fri Jul 3** | In-cadence Fri + first v3.7-cadenced weekly Sunday Rule #9 + Rule #10 sweep deferred by 2 days due to Jul 1 priority. |
| **Sun Jul 5** | Weekly Sunday catch-up + first v3.7-cadenced weekly Sunday Rule #9 + Rule #10 + Rule #14 sweeps fire correctly. |
| **Mon Jul 6** | Monthly first-Monday Ripple GenAI roadmap + Swell+Apex 2026 speaker watch + first weekly Monday Rule #12 + Rule #14 + Rule #6-MXNB sweep. |
| **Sat Jul 11** | DTCC T-2 + Swell+Apex early-bird deadline T0. |
| **Mon Jul 13** | **DTCC institutional showcase one-day live event** — ad-hoc trigger + in-cadence Mon. **Expected highest single-day signal cluster of Q3.** |
| **Mon Jul 27** | Day-30 v3.7 retro vs v3.6 baseline. If v3.7 effectiveness ≥ v3.6 baseline, lock; else iterate to v3.8. |

## Comparison vs prior prompt patches

This is the **12th prompt patch** in the workspace (11 XRPL + 1 Flare):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| XRPL v2 (Jun 19) | – | +7 / -4 | +3 mandatory | – |
| XRPL v3 (Jun 21) | – | +4 / 0 | +2 mandatory + 3 weekly | +5 (NEW pattern) |
| XRPL v3.1 (Jun 22) | – | +3 / 0 | +1 Korean MCP weekly | +1 (Rule #6) → 6 total |
| XRPL v3.2 (Jun 23) | – | +1 | +1 mandatory daily | +1 (Rule #7) → 7 total |
| XRPL v3.3 (Jun 24) | – | +5 | +1 mandatory daily + 2 weekly Sunday + 1 monthly | +2 (Rule #8 + #9) → 9 total |
| XRPL v3.4 (Jun 25) | – | +5 | +4 sub-prompts | +1 Rule + 1 sub-rule → 10 + 1 sub-rule |
| XRPL v3.5 (Jun 26) | – | +5 | +1 weekly Monday | +1 Rule → 11 + 1 sub-rule |
| XRPL v3.6 (Jun 28) | – | +3 | +1 mandatory + 1 weekly Monday + 1 calendar | +2 Rules + 1 refinement → 13 + 1 sub-rule + 1 refinement |
| **XRPL v3.7 (this file)** | – | **+3** (Ripple Press MiCA + CCN MiCA + Coinedition RLUSD-replacing-XRP) | **+1 mandatory daily (Rule #15) + 1 weekly Monday (Rule #14) + 1 calendar trigger (MiCA Jul 1 T-2)** | **+2 Rules (Rule #14 + Rule #15) + 1 sub-rule (Rule #13a) → 15 + 2 sub-rules + 1 refinement total** |

XRPL v3.7 is the **seventh .X patch** in the workspace. The cumulative surface count is now **49 surfaces** (up from 46 in v3.6). Pattern: same-week iteration when Day-1 v3.x test reveals new signal classes worthy of dedicated tracking.

## Comparison: what XRPL v3.7 catches that v3.6 missed

| Today's signal | Caught by v3.6? | Caught by v3.7? |
|---|---|---|
| XLS-65 SAV at 22.86% (8 of 35) leads XLS-66d Lending at 20% (7 of 35) by 1 validator | ⚠️ partial (Rule #13 caught XLS-66d only) | ✅ explicit via NEW Rule #13a (XLS-65 SAV companion tracker) + 4 Q3 metrics + cross-product implication tracker |
| Ripple MiCA CASP preliminary license Luxembourg CSSF Jun 23, T-2 to Jul 1 deadline | ❌ entirely missing | ✅ explicit via NEW Rule #14 (EU MiCA regulatory unlock) + NEW Ripple Press MiCA + CCN MiCA surfaces + 4 Q3 metrics + weekly Monday + calendar trigger |
| "Every Ripple win runs on RLUSD" community thesis (6+ sources Jun 28-29) | ❌ entirely missing | ✅ explicit via NEW Rule #15 (XRP-vs-RLUSD utility narrative-shift tracker) + NEW Coinedition surface + 2 Q3 metrics |
| RLUSD dominance dropped 99.01% → 94.02% Day-1 of v3.6 (first below-band in 5 months) | ⚠️ Rule #6 ESCALATION fired correctly | ✅ explicit via NEW Q3 metric "non-RLUSD XRPL stablecoin share %" + Rule #6 refinement |
| DTCC + MiCA + XLS Lending TRIPLE-axis Jul 1 convergence | ⚠️ DTCC dual-date trigger only (Jul 1 + Jul 13) | ✅ explicit via NEW Q3 metric refinement + NEW MiCA T-2 calendar trigger |
| n-payment's 7 RLUSD-utility surfaces uncodified | ❌ entirely missing | ✅ explicit via NEW Q3 metric "RLUSD-utility surface count (n-payment exposed)" |

**6 of 6 today's gaps closed by v3.7.**

## Backward compatibility

v3.6 prompt stays in `2026-06-28-daily/PROMPT-UPGRADE-2026-06-28.md` for reference. v3.7 is a strict superset. Old briefings (Jun 16-29) stay unchanged. v3.7 only affects future runs Tue Jun 30 onward.

## Honest open items (deferred to v3.8 or v4)

1. X auth gap (sustained — v4 candidate)
2. Discord activity (v4 candidate)
3. API JSON-endpoint shell-curl wrapper (v4 candidate per Rule #8a)
4. APAC builder funnel cohort tracking (v4 candidate)
5. Cross-program status synchronization (v3.8 candidate)
6. Japanese-language DeFi cohort tracker (v3.8 candidate)
7. Validator handle tracker — top 10 XRPL validators by stake/influence (v3.8 candidate)
8. Korean financial press cohort (v3.8 candidate)
9. Doppler Finance product line tracker (v3.8 candidate)
10. n-payment treasury.ts module dedicated integration tracker (v3.8 candidate)
11. XLS-66d post-activation tracker (v3.8 candidate after 80% reached)
12. ★ NEW v3.7 deferred: **Ripple Bitso Mexico/Brazil partnership cohort tracker** — Jun 9 + Jun 13 announcements should be added to Rule #10 explicitly (currently grouped with MXNB-XRPL Permissioned DEX). v3.8 candidate.
13. ★ NEW v3.7 deferred: **EU EEA per-country regulator tracker** (Ireland CB + Netherlands AFM + France ACPR + Germany BaFin + Spain CNMV + Italy CONSOB + Belgium FSMA + Portugal CMVM + etc.) — Rule #14 currently uses CSSF Luxembourg as canonical; needs per-country expansion if ≥3 EEA countries announce in 30-day window. v3.8 candidate.
14. ★ NEW v3.7 deferred: **n-payment v0.26.0-rc.1 vault-only ship-window decoupling decision tracker** — if XLS-65 SAV activates 1-2 weeks before XLS-66d Lending, formalize the decision as Rule #16 (n-payment v0.26 split-release tracker). v3.8 candidate.

## End of patch.
