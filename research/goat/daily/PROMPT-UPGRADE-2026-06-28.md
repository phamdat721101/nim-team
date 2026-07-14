# Daily GOAT Network Research Prompt v3.2 — Patch (2026-06-28)

> **What changed vs v3.1:** Day-1/2 v3.1 run (Fri Jun 26 in-cadence + Sun Jun 28 weekly catch-up) graded A−. 10 of 11 rules fired correctly; **1 calibration error caught** in v3.1 Rule #5 BotanIX T0 (was Jun 24-25 per v3.1 prompt; CORRECTED to Jun 10 per 9 primary sources). Plus today's run surfaced **3 new signal classes** that benefit from formalization:
>
> 1. **BotanIX T0 calibration correction (CRITICAL)** — v3.1 cited follow-up commentary articles (Jun 24-25 cointelegraph "Botanix Shutdown Sparks Debate" + Jun 26 kucoin "Sparks Debate") as if they were the original shutdown announcement. **Actual T0 = Jun 10, 2026** per cointelegraph + coindesk + decrypt + kucoin + bitcoin.com + thedefiant + spark.money + coinlaw + einnews ALL primary-source dated Jun 10. **Withdrawal deadline = July 9, 2026** is the actual upcoming critical timing event (T-11 days from Sun Jun 28). v3.2 corrects Rule #5 BotanIX T0 + adds Jul 9 withdrawal deadline as calendar trigger.
>
> 2. **General-purpose Bitcoin L2 vs Bitcoin-backed lending/staking/yield sub-cohort distinction** — einnews Jun 17 (via Bitcoin Magazine): *"Bitcoin builders say general-purpose layer-2 ecosystems are struggling, but bitcoin-backed lending, staking and yield still have demand."* This is **the strongest single quote-line of the BTCFi survivorship narrative** + empirically validated Jun 28 (BotanIX winding down + Bitlayer -5% week + Mintlayer sidechain-based stagnant = struggling general-purpose L2 sub-cohort vs Babylon $3.3B + Stacks sBTC $545M + Sovryn legacy = Bitcoin-backed sub-cohort with demand). v3.1 Rule #5 had 7-member cohort flat; v3.2 splits into 2 sub-cohorts (3+3+1) for sharper tracking.
>
> 3. **OpenAI AgentKit + Evals sunset Nov 30, 2026** (announced Jun 3 via openai.com/index/introducing-agentkit; surfaced today via mandatory daily query 4): *"OpenAI is winding down the Agent Builder and Evals products. From November 30, 2026 onward, they will no longer be available on the OpenAI platform."* **5-month displacement window** for Coinbase x402 + n-payment + HyperMove + ERC-8004 stack to capture displaced OpenAI Agent Builder users seeking successor agentic-payment infrastructure. v3.1 has no dedicated tracker; v3.2 ships Rule #8.
>
> 4. **DeFi macro context formalization** — v3.1 weekly Sunday DeFi TVL sub-prompt surfaced -39% YTD sustained ($70B) + Babylon -14% week + Bitlayer -5% week + Bitcoin DeFi $4.0B aggregate (-2.9% in 3 days). Currently surfaced via sub-prompt but not formalized as dedicated cohort metric class. v3.2 Rule #6 formalizes.
>
> **Verification:** v3.1 Day-1/2 retro = 10 of 11 rules fire correctly + 1 calibration error caught + 4 v3.2 candidates flagged. v3.2 is a strict superset of v3.1 with 1 calibration correction + 3 new rules + supporting surfaces/queries/metrics.
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward.

## Summary of changes vs prompt v3.1

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **CORRECT calibration rule** | **Rule #5 BotanIX T0** — was Jun 24-25 (wrong; cited follow-up commentary articles); **CORRECTED to Jun 10, 2026** (per 9 primary sources) | v3.1 miscoded follow-up commentary article dates as original announcement date. v3.2 corrects. Adds Jul 9 withdrawal deadline as calendar trigger (T-11 from Sun Jun 28). |
| **ADD calibration rule** | **Rule #6 — DeFi macro context tracker** (formalizes weekly Sunday DeFi TVL sub-prompt) | Quantitative DeFi macro tracking; escalate to Critical when total TVL drops >5% week-over-week OR Bitcoin DeFi TVL drops >5% week-over-week. |
| **ADD calibration rule** | **Rule #7 — General-purpose Bitcoin L2 vs Bitcoin-backed lending/staking/yield sub-cohort classification** (splits v3.1 Rule #5 7-member cohort into 2 sub-classes) | NEW signal class: einnews Jun 17 key validation quote. Sub-cohort A = general-purpose L2 (BotanIX winding down + Bitlayer -5% week + Mintlayer sidechain-stagnant) struggling. Sub-cohort B = Bitcoin-backed yield (Babylon $3.3B + Stacks sBTC $545M + Sovryn legacy declining). Cohort tracker SPLITS classification = sharper positioning for GOAT (Bitcoin-secured + Bitcoin-backed payment = NEITHER general-purpose L2 NOR pure lending/staking; a NEW third class). |
| **ADD calibration rule** | **Rule #8 — OpenAI AgentKit + Evals sunset competitive displacement tracker** (T-156 days to Nov 30 2026 sunset) | NEW signal class: OpenAI AgentKit users seeking successor agentic-payment infrastructure between Jun 3 announce and Nov 30 sunset = 5-month displacement window for Coinbase x402 + n-payment + HyperMove stack. Daily mention tracking + escalate to Critical when adjacent SDK announces AgentKit migration path OR new agentic-payment standards consortium forms. |
| **ADD canonical** | `https://www.einnews.com/article/920335862` (einnews Jun 17 "Bitcoin (BTC) layer-2s face a bear-market reality check" — primary surface for general-purpose L2 vs Bitcoin-backed distinction) | Direct empirical validation quote of GOAT positioning side. |
| **ADD canonical** | `https://www.spark.money/research/botanix-evm-bitcoin-mainnet-analysis` (spark.money Jun 16 — BotanIX post-mortem analysis "Technology worked. Demand did not") | Canonical post-mortem analysis surface for BTCFi survivorship narrative + Substack #17 quote source. |
| **ADD canonical** | `https://openai.com/index/introducing-agentkit/` (OpenAI AgentKit + Evals sunset Nov 30 2026 announce) | Primary surface for Rule #8 competitive displacement tracker. |
| **ADD calendar-triggered sub-prompt** | "Jul 9, 2026 = BotanIX withdrawal deadline T-N" (T-3 / T-1 / T0 / T+1 / T+7): "Botanix withdrawal deadline July 9 Bitcoin Layer 2 winding down final transactions" | NEW BotanIX critical timing event. Day+18 from shutdown announce; final wind-down event T-11 today. |
| **ADD calendar-triggered sub-prompt refinement** | **Stacks Q2 T-2 = Mon Jun 29 (today T-3)** — refine v3.1 T-3/T-1/T0/T+1/T+7 to fire on Mon Jun 29 specifically | First v3.1 Stacks Q2 calendar trigger fires Mon Jun 29 = T-2. |
| **ADD weekly Wednesday sub-prompt** | **"OpenAI AgentKit Evals migration path Coinbase x402 n-payment ERC-8004 successor agentic payment infrastructure [last 7 days]"** | Rule #8 displacement tracker fires weekly Wednesday (5-month window split into ~20 weekly fires; surfaces SDK migrations as they happen). |
| **ADD Q3 metrics** | (1) "BotanIX days-since-shutdown (CORRECTED T0 = Jun 10; today T+18)" + (2) "BotanIX withdrawal-deadline-days-to (Jul 9 = T-11 today)" + (3) "DeFi total TVL macro YTD % change (sustained -39% YTD)" + (4) "Bitcoin DeFi aggregate TVL (DefiLlama; current $4.0B Jun 28)" + (5) "Sub-cohort A (general-purpose Bitcoin L2): BotanIX wind-down + Bitlayer -5% week + Mintlayer track-only" + "Sub-cohort B (Bitcoin-backed lending/staking/yield): Babylon $3.3B -14% week + Stacks sBTC $545M sustained + Sovryn legacy declining" + (6) "Days-to-OpenAI-AgentKit-sunset (T-156 today; Nov 30 2026)" + (7) "OpenAI AgentKit Evals successor-stack mentions (Coinbase x402 + n-payment + HyperMove + ERC-8004 in same context)" | Quantitative tracking enabled. |

## v3.2 prompt (full text — copy/paste effective Mon Jun 29)

```
You are bd-team's GOAT Network ecosystem researcher. Today is [DATE].

## YOUR TASK

Produce one markdown file at research/goat/daily/YYYY-MM-DD-goat-briefing.md
answering 7 standardized questions about the latest state of GOAT Network
ecosystem.

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical 
signal. Per Rule #2: if skipped, document honestly in INDEX.md. Per Rule #4: 
even on in-cadence days, document trigger source explicitly.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest (run once if not done this week)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/news"
```

### Step 2 — Web sweep on 30 surfaces (UPDATED v3.2: +3 = einnews + spark.money + openai.com/agentkit)

[Sustained from v3.1 — 27 surfaces unchanged]

[★ NEW v3.2 — sub-cohort + macro + competitive displacement]
- https://www.einnews.com/article/920335862 (einnews Jun 17 "Bitcoin (BTC) 
  layer-2s face a bear-market reality check" — Rule #7 sub-cohort key 
  validation quote source)
- https://www.spark.money/research/botanix-evm-bitcoin-mainnet-analysis 
  (spark.money Jun 16 BotanIX post-mortem "Technology worked. Demand did not")
- https://openai.com/index/introducing-agentkit/ (Rule #8 OpenAI AgentKit + 
  Evals sunset Nov 30 2026 announce)

### Step 3 — AutoResearch (5 mandatory daily queries — UPDATED v3.2: +1 OpenAI AgentKit displacement)

1. "GOAT Network announcement [today's date]"
2. "GOAT AI Builder Grants third project announcement"
3. "OpenClaw Summer Bootcamp deadline updates OR cohort selection results 
    [today's date]"
4. "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]"
5. ★ NEW v3.2: "OpenAI AgentKit OR Evals sunset OR Coinbase x402 OR n-payment 
    OR HyperMove OR ERC-8004 successor agentic payment infrastructure 
    migration [last 7 days]" (Rule #8 competitive displacement tracker)

### Step 4 — AutoResearch sub-prompts (UPDATED v3.2: +2)

[Sustained from v3.1]
- If T-7 days or less to OpenClaw Bootcamp deadline: pre-deadline query
- T+1 to T+10 post-Bootcamp-deadline: post-deadline DAILY tracking
- If GOATED price <$0.01 OR >$0.05: drivers + analyst commentary
- WEEKLY SUNDAY: ecosystem partnership announcements [last 7 days]
- WEEKLY SUNDAY: DeFi TVL Bitcoin-secured chains BTC L2 BTCFi [last 7 days]
- WEEKLY SUNDAY: agent merchant ecommerce stablecoin volume Visa Mastercard 
  WalletConnect Frax [last 7 days]
- Monthly first-Mon: Coinbase Payments API expansion + x402 new chains assets
- WEEKLY SUNDAY (BTCFi competitor cohort, Rule #5): "BTCFi competitor cohort 
  health BotanIX Stacks Babylon Bitlayer Sovryn Mintlayer ZEUS shutdown OR 
  pivot OR TVL collapse [last 7 days]"
- WEEKLY MONDAY (BTCFi competitive grants tracker): "Stacks Endowment OR 
  Babylon Foundation OR Bitlayer grants Bitcoin builder funding [last 7 days]"
- CALENDAR-TRIGGERED (Stacks Q2 Jul 1 funding decisions): T-3 / T-1 / T0 / 
  T+1 / T+7

[★ NEW v3.2]
- ★ CALENDAR-TRIGGERED (BotanIX withdrawal deadline Jul 9 2026):
  "Botanix withdrawal deadline July 9 Bitcoin Layer 2 winding down final 
   transactions" (T-7 = Jul 2 / T-1 = Jul 8 / T0 = Jul 9 / T+1 = Jul 10 / 
   T+7 = Jul 16)
- ★ WEEKLY WEDNESDAY (OpenAI AgentKit sunset displacement, Rule #8):
  "OpenAI AgentKit Evals migration path Coinbase x402 n-payment ERC-8004 
   successor agentic payment infrastructure [last 7 days]"
  → 5-month window split into ~20 weekly fires
  → escalate to Critical when adjacent SDK announces AgentKit migration 
    path OR new agentic-payment standards consortium forms

### Step 5 — Cross-reference Pham's existing source code (sustained v3.1)

[Unchanged from v3.1]

★ NEW v3.2: cross-reference Rule #7 sub-cohort distinction with HyperMove 
positioning:
- HyperMove sits in NEW third sub-class: "Bitcoin-secured + Bitcoin-backed 
  AI agent payment" (NEITHER general-purpose L2 NOR pure lending/staking)
- Substack #17 + hypermove.dev landing should reflect this 3-way classification

★ NEW v3.2: cross-reference Rule #8 OpenAI AgentKit sunset with displacement 
roadmap:
- n-payment v0.30 candidate: explicit AgentKit migration adapter
- ERC-8004 cross-ecosystem helper expansion for AgentKit-displaced users
- Substack #17 EIGHTH-pillar paragraph (AgentKit sunset displacement)

## OUTPUT FORMAT (the 7 standardized questions)

[Format unchanged from v3.1]

★ v3.2 ADDITIONS (on top of v3.1):
- Q3 metrics MUST track:
  * BotanIX days-since-shutdown (CORRECTED T0 = Jun 10; daily delta)
  * BotanIX withdrawal-deadline-days-to (Jul 9 = T-11 on Jun 28 baseline)
  * DeFi total TVL macro YTD % change (current -39% YTD sustained)
  * Bitcoin DeFi aggregate TVL (DefiLlama; current $4.0B Jun 28)
  * Sub-cohort A (general-purpose Bitcoin L2) members + states
  * Sub-cohort B (Bitcoin-backed lending/staking/yield) members + states
  * Days-to-OpenAI-AgentKit-sunset (T-156 today; Nov 30 2026)
  * OpenAI AgentKit Evals successor-stack mentions
- Q4 net-new signals MUST cross-link to Rule #7 sub-cohort classification + 
  Rule #8 AgentKit displacement when active
- Q5 matching points MUST consider HyperMove's NEW third sub-class positioning 
  (Bitcoin-secured + Bitcoin-backed AI agent payment)

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.1.

### Step 7 — One-line summary for workspace README

Unchanged from v3.1.

### Step 8 — v3.2 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.1 retro tests sustained
- ★ NEW v3.2: Did corrected Rule #5 BotanIX T0 (Jun 10) hold up against 
  new evidence?
- ★ NEW v3.2: Did Rule #6 (DeFi macro context) fire correctly with current 
  -39% YTD / $4.0B Bitcoin DeFi metric snapshot?
- ★ NEW v3.2: Did Rule #7 (general-purpose L2 vs Bitcoin-backed sub-cohort) 
  fire? List sub-cohort A members + states + sub-cohort B members + states.
- ★ NEW v3.2: Did Rule #8 (OpenAI AgentKit sunset displacement) fire? List 
  any successor-stack mentions captured.
- ★ NEW v3.2: Did BotanIX Jul 9 withdrawal deadline calendar trigger fire 
  if active window?
- ★ NEW v3.2: Did weekly Wednesday AgentKit displacement sub-prompt catch 
  anything new?

## ★ CALIBRATION RULES (UPDATED v3.2 — now 8 rules)

Rules #1-#4 sustained from v3 + v3.1 unchanged.

Rule #5 (BTCFi competitor cohort failure tracker) — sustained from v3.1 with 
**CORRECTED T0 = Jun 10 for BotanIX**.

★ NEW v3.2 Rule #6 — DeFi macro context tracker:

  WEEKLY SUNDAY (or DAILY when DeFi total TVL drops > 5% week-over-week):
  Track:
    - DeFi total TVL (sustained -39% YTD = $70B baseline Jun 28 2026)
    - Bitcoin DeFi aggregate TVL (sustained $4.0B Jun 28 2026)
    - Bitcoin DeFi week-over-week % change (escalate >5% drop)
    - DeFi total TVL week-over-week % change (escalate >5% drop)
  
  IF DeFi total TVL drops > 5% week-over-week OR Bitcoin DeFi TVL drops > 5% 
  week-over-week:
    Escalate to Critical + cite as Q3 macro context for GOAT positioning 
    + reinforce F12 contrarian-defensible (Bitcoin-secured ecosystem-funded 
    approach is survivor narrative in -39% DeFi market)

★ NEW v3.2 Rule #7 — General-purpose Bitcoin L2 vs Bitcoin-backed 
                       lending/staking/yield sub-cohort classification:

  WEEKLY SUNDAY (sub-classification of Rule #5 7-member cohort):
  
  Sub-cohort A (general-purpose Bitcoin L2 — struggling per einnews Jun 17):
    - BotanIX (T0 Jun 10 shutdown; T+18 today Jun 28; withdrawal deadline 
      Jul 9 = T-11)
    - Bitlayer (Bitcoin L2 / BitVM2-adjacent; -5% TVL this week per DefiLlama)
    - Mintlayer (Bitcoin sidechain DeFi; track-only sustained)
  
  Sub-cohort B (Bitcoin-backed lending/staking/yield — has demand per 
                einnews Jun 17):
    - Babylon Protocol (Bitcoin restaking; $3.3B TVL -14% this week per 
      DefiLlama)
    - Stacks (Bitcoin sidechain; sBTC TVL $545M Q1 2026 sustained)
    - Sovryn (Bitcoin DeFi on RSK; legacy declining sustained)
  
  Sub-cohort C (NEW third class — GOAT positioning side):
    Bitcoin-secured + Bitcoin-backed AI agent payment 
    (NEITHER general-purpose L2 NOR pure lending/staking)
    Members: GOAT Network (BitVM2 V3 testnet + Reese mainnet + Builder Grants 
    Program funded HyperMove + ThoughtProof). NEW class as of v3.2.
  
  IF any sub-cohort A member announces shutdown / pivot / TVL collapse > 50%:
    Reinforce sub-cohort B + sub-cohort C survivorship narrative in M6 + 
    Substack #17 + HyperMove launch positioning.
  
  IF any sub-cohort B member announces TVL growth > 20% week-over-week:
    Cite as positive demand signal for Bitcoin-backed approach + reinforce 
    GOAT positioning.
  
  EXAMPLE FROM JUN 17 + JUN 28:
    einnews Jun 17 quote: "Bitcoin builders say general-purpose layer-2 
    ecosystems are struggling, but bitcoin-backed lending, staking and 
    yield still have demand"
    Jun 28 sub-cohort A: BotanIX winding down + Bitlayer -5% week (2 of 3 
    struggling). Jun 28 sub-cohort B: Babylon $3.3B (though -14% week) + 
    Stacks $545M sustained (healthy demand).
    Sub-cohort C (GOAT): NEW third class; HyperMove × x402 + n-payment 
    + ERC-8004 = Bitcoin-backed AI agent payment infrastructure.

★ NEW v3.2 Rule #8 — OpenAI AgentKit + Evals sunset competitive 
                       displacement tracker:

  WEEKLY WEDNESDAY (5-month window Jun 3 announce → Nov 30 2026 sunset):
  Track:
    - Days-to-OpenAI-AgentKit-sunset (T-156 on Jun 28 baseline)
    - Successor-stack mentions: "Coinbase x402" + "n-payment" + "HyperMove" 
      + "ERC-8004" appearances in adjacent SDK migration paths
    - Adjacent SDK announces AgentKit migration path
    - New agentic-payment standards consortium forms (counter-positioning 
      vs AgentKit displacement)
  
  IF adjacent SDK announces AgentKit migration path:
    Escalate to Critical + flag potential cross-product partnership opportunity 
    + cite in HyperMove + n-payment positioning
  
  IF new agentic-payment standards consortium forms Q3 2026:
    Escalate to Critical + flag competitive vs collaborative path + cite in 
    M4 ERC-8004 cross-ecosystem expansion
  
  EXAMPLE: Jun 3 announce (sustained Jun 28 = T+25 from announce; T-156 to 
  sunset). 5-month displacement window starts now.

## SUCCESS CRITERIA (UPDATED v3.2)

The briefing is valid if v3.1 criteria + the following:
1. ★ NEW v3.2: Q3 metrics include BotanIX days-since-shutdown (CORRECTED 
   T0 = Jun 10) + withdrawal-deadline-days-to + DeFi macro -39% YTD + 
   Bitcoin DeFi $4.0B + sub-cohort A/B/C states + days-to-AgentKit-sunset + 
   successor-stack mentions
2. ★ NEW v3.2: Rule #6 (DeFi macro context) sweep completed
3. ★ NEW v3.2: Rule #7 (sub-cohort classification) sweep completed
4. ★ NEW v3.2: Rule #8 (AgentKit sunset displacement) sweep completed
5. ★ NEW v3.2: BotanIX Jul 9 withdrawal deadline + Stacks Q2 Jul 1 calendar 
   triggers checked when due

## OPERATIONAL NOTES (UPDATED v3.2)

[Inherited from v3.1 unchanged.]

★ NEW v3.2:
- DO use CORRECTED BotanIX T0 = Jun 10, 2026 (NOT Jun 24-25 as v3.1 stated)
- DO check Jul 9 withdrawal deadline as separate calendar trigger
- DO sub-classify Rule #5 7-member cohort into 3 sub-cohorts (A general-purpose 
  L2 / B Bitcoin-backed lending-staking-yield / C GOAT-NEW)
- DO track OpenAI AgentKit sunset displacement weekly Wednesday + escalate 
  successor-stack mentions to Critical when ≥3 adjacent SDKs announce 
  AgentKit migration paths
- DO cite einnews Jun 17 quote verbatim in Substack #17 + HyperMove launch 
  positioning (key validation quote)
- DO cite spark.money Jun 16 BotanIX post-mortem ("Technology worked. Demand 
  did not") in Substack #17 BTCFi survivorship paragraph

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md
Index file (append + Rule #2 honest-skip rows): /Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md
```

## Why these fixes

### Fix 1 — BotanIX T0 calibration correction (CRITICAL Rule #5 fix)

v3.1 Rule #5 cited Jun 24-25 cointelegraph + Jun 26 kucoin "Botanix Shutdown Sparks Debate" as if they were the original BotanIX shutdown announcement. Today's Day-2 retro caught this via 9 primary sources ALL dated Jun 10:
- cointelegraph "Botanix Shuts Down as Bitcoin Defi Demand Falls Short" Jun 10
- coindesk "Botanix bet big on 'Bitcoin DeFi'. Its shutdown suggests users never cared" Jun 10
- decrypt "Botanix Will Shut Down Bitcoin Layer-2 Network in July, Citing Lack of DeFi Demand" Jun 10
- kucoin Jun 10 (first article; the Jun 26 article was follow-up commentary)
- bitcoin.com "Botanix Pulls Plug on Bitcoin L2 After 4 Years" Jun 10
- thedefiant "Botanix Shuts Down Bitcoin L2 Spiderchain After Four Years" Jun 10
- spark.money Jun 16 post-mortem "Eleven months later, on June 10, 2026, the team announced it was winding down the network"
- coinlaw Jun 10
- einnews Jun 10

**Corrected timeline**: T0 = Jun 10 shutdown announcement; Jul 9 = withdrawal deadline (T-11 from Sun Jun 28); BotanIX final stats: 25M transactions + 200K wallets + 100% uptime + zero security incidents = "Technology worked. Demand did not" (spark.money).

**Cost:** 0h (calibration correction only).
**Catches:** Critical date error in v3.1; Jul 9 withdrawal deadline now tracked as separate calendar trigger.

### Fix 2 — Rule #7 sub-cohort classification (the major v3.2 addition)

einnews Jun 17 (via Bitcoin Magazine) published the strongest single quote-line of the BTCFi survivorship narrative: *"Bitcoin builders say general-purpose layer-2 ecosystems are struggling, but bitcoin-backed lending, staking and yield still have demand."* Empirically validated Jun 28 (BotanIX winding down + Bitlayer -5% week + Mintlayer stagnant = struggling general-purpose L2 sub-cohort vs Babylon $3.3B + Stacks $545M + Sovryn legacy = Bitcoin-backed sub-cohort with demand).

v3.2 splits v3.1's 7-member cohort into 3 sub-classes:
- **Sub-cohort A** (general-purpose Bitcoin L2 — struggling): BotanIX + Bitlayer + Mintlayer
- **Sub-cohort B** (Bitcoin-backed lending/staking/yield — has demand): Babylon + Stacks + Sovryn
- **Sub-cohort C** (NEW third class — GOAT-positioning side): GOAT Network (BitVM2 + Bitcoin-secured + Bitcoin-backed AI agent payment) — NEITHER general-purpose L2 NOR pure lending/staking; a NEW class

This sub-classification gives GOAT (and HyperMove) **structurally distinct positioning**: not a general-purpose Bitcoin L2 attempt (BotanIX path), not a pure Bitcoin-backed yield protocol (Babylon path), but a Bitcoin-secured AI agent payment infrastructure (NEW class).

**Cost:** 0h (sub-classification of existing 7-member cohort; +1 sub-class member = GOAT itself).
**Catches:** Sharper positioning + structural validation argument for Substack #17 SEVENTH-pillar paragraph + M6 expansion grant case.

### Fix 3 — Rule #8 OpenAI AgentKit + Evals sunset competitive displacement tracker

OpenAI's Jun 3 announce (sustained Jun 28 = T+25 from announce; T-156 to Nov 30 2026 sunset) creates a **5-month displacement window** for successor agentic-payment infrastructure. Coinbase x402 + n-payment + HyperMove + ERC-8004 stack is one viable migration path.

Tracker fires weekly Wednesday + escalates when adjacent SDK announces AgentKit migration path OR new agentic-payment standards consortium forms.

**Cost:** +1 weekly Wednesday sub-prompt + 1 mandatory daily query (5th) + 1 canonical surface.
**Catches:** AgentKit displacement migration paths + new standards consortia formations.

### Fix 4 — Rule #6 DeFi macro context formalization

v3.1 weekly Sunday DeFi TVL sub-prompt surfaced -39% YTD sustained ($70B) + Babylon -14% week + Bitlayer -5% week + Bitcoin DeFi $4.0B. v3.2 formalizes as dedicated Rule #6 with escalation thresholds.

**Cost:** 0h (formalization of existing sub-prompt).
**Catches:** Quantitative DeFi macro tracking with escalation rules.

## Adoption plan

| Date | Action |
|---|---|
| **Mon Jun 29** | First v3.2-prompt run (in-cadence Mon). Test CORRECTED Rule #5 BotanIX T0 + Rule #6 + Rule #7 + Rule #8 + 3 NEW surfaces (einnews + spark.money + openai.com/agentkit) + 2 NEW sub-prompts. **Stacks Q2 T-2 first calendar trigger fires today.** |
| **Tue Jun 30** | DTCC T-1 + Stacks Q2 T-1 cross-product double-trigger ad-hoc briefing. |
| **Wed Jul 1** | **TRIPLE-trigger** — DTCC T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window + first v3.2 in-cadence Wed + first v3.2 weekly Wednesday AgentKit displacement sub-prompt. |
| **Sat Jul 4** | BotanIX withdrawal deadline T-5 ad-hoc trigger candidate. |
| **Sun Jul 5** | First v3.2 weekly Sunday Rule #5+#6+#7 sweep (BTCFi cohort + DeFi macro + sub-cohort classification). |
| **Mon Jul 6** | First v3.2 weekly Monday BTCFi competitive grants tracker + monthly first-Mon Coinbase Payments API expansion. |
| **Wed Jul 8** | Second v3.2 weekly Wednesday AgentKit displacement + BotanIX withdrawal deadline T-1 ad-hoc trigger. |
| **Thu Jul 9** | **BotanIX withdrawal deadline T0** — ad-hoc trigger; final BotanIX wind-down event. First v3.2 BotanIX withdrawal calendar trigger fires. |
| **Mon Jul 27** | Day-30 v3.2 retro vs v3.1 baseline. If v3.2 effectiveness ≥ v3.1 baseline, lock; else iterate to v3.3. |

## Comparison vs prior prompt patches

This is the **12th prompt patch** in the workspace (10 XRPL + 1 Flare + 3 GOAT now — v3 + v3.1 + v3.2):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| GOAT v2 (Jun 19) | – | +6 / -2 | +3 mandatory | – |
| GOAT v3 (Jun 25) | – | +6 | +1 daily + 2 weekly Sun + 1 calendar + 1 monthly first-Mon | +3 (Rule #1 + #2 + #3) → 3 total |
| GOAT v3.1 (Jun 26) | – | +9 (BTCFi cohort) | +2 (weekly Sun #5 + weekly Mon competitive grants) + 1 calendar Stacks Q2 | +2 (Rule #4 + Rule #5) → 5 total |
| **GOAT v3.2 (this file)** | – | **+3** (einnews + spark.money + openai.com/agentkit) | **+1 mandatory daily (AgentKit displacement) + 1 weekly Wednesday + 1 calendar (BotanIX Jul 9)** | **+3 (Rule #6 + Rule #7 + Rule #8) → 8 total + 1 calibration correction (Rule #5 BotanIX T0)** |

GOAT v3.2 brings the prompt to **8 calibration rules + 30 surfaces**. Cumulative GOAT surface count is now **30 surfaces** (up from 27 in v3.1; up from 18 in v3; up from 12 in v2).

## Comparison: what GOAT v3.2 catches that v3.1 missed

| Today's signal | Caught by v3.1? | Caught by v3.2? |
|---|---|---|
| BotanIX T0 calibration error (Jun 10 not Jun 24-25) | ❌ miscoded T0 = Jun 24-25 (cited follow-up commentary articles) | ✅ corrected T0 = Jun 10 via 9 primary sources + Jul 9 withdrawal deadline tracked as separate calendar trigger |
| General-purpose Bitcoin L2 vs Bitcoin-backed lending/staking/yield sub-cohort distinction (einnews Jun 17) | ❌ not classified (Rule #5 flat 7-member cohort) | ✅ explicit via Rule #7 sub-cohort classification (A struggling / B has demand / C NEW GOAT class) |
| OpenAI AgentKit + Evals sunset Nov 30 2026 (Jun 3 announce) | ❌ not tracked | ✅ explicit via Rule #8 competitive displacement tracker + 5-month window weekly Wednesday sub-prompt |
| DeFi macro context (-39% YTD $70B + Babylon -14% week + Bitlayer -5% week) | ⚠️ partial (via weekly Sunday DeFi TVL sub-prompt) | ✅ formalized via Rule #6 macro context tracker with escalation thresholds |
| BotanIX withdrawal deadline Jul 9 critical timing event | ❌ not tracked | ✅ explicit calendar trigger T-3 / T-1 / T0 / T+1 / T+7 |
| Sub-cohort C NEW positioning class for GOAT (Bitcoin-secured + Bitcoin-backed AI agent payment) | ❌ not classified | ✅ explicit NEW third sub-class in Rule #7 |

**6 of 6 today's gaps closed by v3.2.**

## Backward compatibility

v3.1 prompt stays in `2026-06-26/PROMPT-UPGRADE-2026-06-26.md` for reference. v3.2 is a strict superset with 1 calibration correction. Old briefings (Jun 14-26) stay unchanged. v3.2 only affects future runs Mon Jun 29 onward.

## Honest open items (deferred to v3.3 or v4)

1. X auth gap (sustained — v4 candidate)
2. Discord activity (v4 candidate)
3. APAC builder funnel cohort tracking (v4 candidate)
4. GOAT Prime cohort selection criteria + member list (v3.3 candidate)
5. On-chain BTCFi-specific metrics surface (BitVM2 V3 testnet activity + Reese mainnet TPS + FBTC/wBTC L2 balance trackers) — v3.3 candidate
6. BTCFi competitor cohort expansion beyond 7 (v3.3 candidate)
7. n-payment src/goat/ module update tracker (v3.3 candidate)
8. ★ NEW v3.2 deferred: **Sub-cohort C member expansion** — when other Bitcoin-secured AI agent payment projects emerge (post-HyperMove + ThoughtProof), formalize as Rule #9 (sub-cohort C cohort tracker). v3.3 candidate.
9. ★ NEW v3.2 deferred: **AgentKit migration path consolidation** — if Stripe Agent Toolkit OR Anthropic Claude Cowork OR AWS AgentCore Payments announces AgentKit migration adapter, formalize as Rule #10 (cross-SDK AgentKit migration tracker). v3.3 candidate.

## End of patch.
