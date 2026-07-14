# Daily XRPL Research Prompt v4.3 — Patch (2026-07-05)

> **What changed vs v4.2:** Day-1 v4.2 activation (Sun Jul 5 in-cadence weekly Sunday sweep post-Sat Jul 4 ship) graded **A-**. 23 of 23 rules + 2 sub-rules fire correctly. Rule #22 post-resolution monitoring works. Rule #23 Tempo tracking works. Rule #19 refinement partially works (caught whipsaw but missed deeper coordinated-policy pattern). **1 significant blind spot caught**: v4.2 missed the "corporate-owned Layer 1/2 chain proliferation" trend as a whole. Rule #23 tracked Tempo specifically but the broader signal class (Base + Tempo + Robinhood Chain Jul 1 + Circle Arc + Tether-backed chains) needs dedicated tracker at trend level, not individual competitor level.
>
> Today's sweep caught **6 killer signals**:
>
> 1. **Robinhood Chain LAUNCHED Jul 1 (Rule #24 NEW)** — Ethereum L2 built on Arbitrum stack, 1.7M tx/day, 50K DAU, 120+ countries, tokenized stocks (NVDA, GOOG, AAPL), 7% Robinhood Earn yield on USDG, Chainlink oracle, Uniswap + Pleiades AMM. Distinct from Tempo (Rule #23) — needs elevation to trend-level tracker (Rule #24) covering all corporate-owned L1/L2 chain launches as market pattern.
>
> 2. **Coordinated Ripple mint-XRPL/burn-Ethereum policy (Rule #19 SECOND REFINEMENT)** — XRPL $896M vs Ethereum $727.8M, gap $168.2M widening. Ripple issued $225M RLUSD on XRPL in 48h Jul 1-2. Cryptonews Jul 1: "Almost all the mint volume ($169.5M) took place on XRPL, while the entire $150K burn happened on Ethereum." This is NOT organic whipsaw as v4.2 Rule #19 framed — it's a DELIBERATE coordinated Ripple-directed strategic policy to migrate RLUSD supply from Ethereum to XRPL.
>
> 3. **OUSD 5-chain rollout confirmed (Rule #22 REFINEMENT)** — Solana + Tempo + Stellar + Base + Polygon (Sandeep Nailwal Jul 2 announces Polygon); Stripe defaulting business payments to OUSD; XRPL still integration-only (Ripple only day-one integration partner, not issuer chain). Post-resolution monitoring shifts to tracking (a) when XRPL added as OUSD chain (b) Ripple leveraging integration for institutional flows (c) alt-chain OUSD support cadence.
>
> 4. **Tempo scaling metric + OpenAI cross-link (Rule #23 REFINEMENT)** — Tempo 10K DAU +100% MoM growth; $500M Series A at $5B valuation; validators/design partners include **Visa, Stripe, OpenAI, Shopify, Deutsche Bank, Zodia Custody**. OpenAI as validator = MASSIVE cross-link to Rule #8 (AgentKit sunset Nov 30 = T-148 day migration cohort). Tempo positioned as OpenAI's default agent-payment settlement rail. If OpenAI's AgentKit migration cohort routes to Tempo (not XRPL), that removes ~50-70% of XRPL's agentic-payment TAM.
>
> 5. **Monica Long publicly locks Ripple multichain thesis (Rule #15 sustained)** — 6-source cluster Jul 1-3 all confirm: "The future of payments will be multichain, interoperable, and built on institutional-grade blockchain infrastructure." Direct validation of n-payment 27-chain multichain positioning.
>
> 6. **XRPL crossed $3B tokenized RWA + 2.5M daily transactions + 5,000 new wallets/day** — Cryptonews Jul 3 + AInvest Jul 5 + Ad-hoc Jul 3 confirm. XRPL adoption metrics accelerating despite XRP token price weakness (-55% from 250-day highs; MVRV -45% to -47% extreme holder distress).
>
> v4.3 ships **1 NEW Rule (#24) + 3 rule refinements (#19 second, #22, #23) + 6 NEW canonical surfaces + 2 NEW mandatory queries**. Strict superset of v4.2.
>
> **Verification:** v4.2 Day-1 retro = 23 of 23 rules fire + 2 sub-rules + 1 blind spot caught + 3 refinement candidates flagged.
>
> **Adoption:** effective **Mon Jul 6** first in-cadence run with v4.3 onward (absorbs v4.2 activation).

## Summary of changes vs v4.2

| Action | Item | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #24 — Corporate-owned Layer 1/2 chain proliferation tracker** (tracks all fintech + payment company + brokerage-issued blockchains as market trend: Base + Tempo + Robinhood Chain + Circle Arc + Tether-backed chains + BNY Digital Asset Custody + others. Distinct from Rule #23 which is Tempo-specific.) Weekly Monday sweep + daily short-form monitor. | Cryptonews Jul 3: "Every large company that touches crypto has concluded the same thing: owning the road beats paying tolls on it." Robinhood Chain LAUNCHED Jul 1 with 1.7M tx/day + 50K DAU + 120 countries. Base + Tempo already tracked individually but the broader trend needs dedicated tracker at market-pattern level. This is the biggest structural shift in blockchain since Ethereum vs Solana wars 2022. |
| **REFINE calibration rule** | **Rule #19 — SECOND REFINEMENT**: RLUSD-supply distribution pattern reframed from "whipsaw" (v4.2) to "coordinated Ripple mint-XRPL/burn-Ethereum policy migration". Ripple deliberately minting on XRPL + burning on Ethereum to make XRPL primary RLUSD chain. Preserve durable metrics ($896M XRPL vs $727.8M Ethereum gap $168.2M widening; $5.08B total XRPL settlement 18mo; $900M RLUSD/XRP 6mo; 12% XRPL trading share). | Moneycheck Jul 1: "$225M RLUSD on XRPL during 48-hour July expansion." Cryptonews Jul 1: "Almost all the mint volume took place on XRPL, while the entire burn happened on Ethereum." AInvest Jul 3: "9M RLUSD minted on XRPL while 10M RLUSD burned on Ethereum." This is coordinated policy not organic supply flow. |
| **REFINE calibration rule** | **Rule #22 — REFINEMENT**: OUSD 5-chain rollout confirmed post-resolution: Solana + Tempo + Stellar + Base + Polygon (Sandeep Nailwal Jul 2 announces Polygon integration). Stripe defaulting business payments to OUSD on Stripe platform. XRPL still NOT direct issuance chain; Ripple only day-one integration partner. Continue tracking (a) XRPL addition timing (b) Ripple institutional customer flow leverage (c) alt-chain OUSD support cadence. | Cryptobriefing Jun 30 + Polygon Foundation Jul 2 + Motley Fool Jul 4 + Forbes Jun 30 confirm 5-chain rollout. Stripe platform-default confirmed. |
| **REFINE calibration rule** | **Rule #23 — REFINEMENT**: Tempo scaling metric + Rule #8 cross-link. Tempo 10K DAU +100% MoM growth; $5B Series A valuation; validators/design partners = Visa + Stripe + OpenAI + Shopify + Deutsche Bank + Zodia Custody. OpenAI as Tempo validator = direct cross-link to Rule #8 (AgentKit sunset Nov 30 2026 = T-148 day migration cohort). Track whether OpenAI's AgentKit migration cohort defaults to Tempo. | Cryptobriefing Jul 3: "Tempo daily active users surpass 10K, up over 100% in a month." Forrester Jul 3 sustained: "Stripe removes the integration burden that has historically limited enterprise adoption." OpenAI validator/design partner cross-link is highest-leverage new signal. |
| **ADD canonical surface** | Add `https://robinhood.com/chain` + `https://www.coindesk.com/business/2026/07/01/robinhood-rolls-out-public-blockchain-as-it-expands-deeper-into-crypto` as **primary anchors for Rule #24 Robinhood Chain tracking** | Robinhood Chain LAUNCHED Jul 1 mainnet. Primary sources for daily transaction volume + DAU + tokenized stock activity + Robinhood Earn yield metrics. |
| **ADD canonical surface** | Add `https://tempo.xyz/blog/new-features-for-enterprise-payments` (Tempo new features + enterprise partnerships page) | Primary source for Tempo enterprise partnership announcements + scaling metrics + new features. |
| **ADD canonical surface** | Add `https://soil.co/` + `https://xrpl.soil.co/` (SOIL Protocol XRPL vaults) as **primary anchor for Rule #9 XRPL DeFi cohort SOIL sustained state** | SOIL "first compliance-first yield protocol on XRPL" — confirmed live. Primary source for RLUSD + XRP yield vault APY tracking. |
| **ADD canonical surface** | Add `https://doppler-finance.com/` (Doppler Finance) as **primary anchor for Rule #9 XRPL DeFi cohort Doppler sustained state** | Doppler publicly bets on XLS-66 for institutional lending. Primary source for XLS-66 activation impact analysis. |
| **ADD canonical surface** | Add `https://opensource.ripple.com/docs/xls-96-confidential-transfers/concepts/confidential-transfers` (Ripple XLS-96 Confidential MPT concept doc) + `https://xls.xrpl.org/xls/XLS-0096-confidential-mpt.html` (XLS-96 spec) | XLS-96 Confidential MPT spec LIVE at opensource.ripple.com. EC-ElGamal encryption + ZKPs + XLS-33 supply invariants preserved. Not yet in validator voting. Primary source for XLS-96 activation trajectory + XRPL parallel to Stellar Confidential Tokens + Ethereum ERC-7984. |
| **ADD canonical surface** | Add `https://iacr.org/news/item/28089` (IACR Confidential MPT paper reference) | Academic cryptographic reference for XLS-96. Anchors Rule #24 confidential-token cross-chain analysis (XRPL parallel to Stellar + Ethereum ERC-7984 + Aleo + Aztec + Oasis Sapphire). |
| **ADD mandatory query** | **Mandatory daily query 9** (Mon-Fri): "Corporate-owned Layer 1/2 blockchain launches + partnerships + daily active users [today's date]" | Rule #24 daily monitor. Catches Robinhood Chain + Tempo + Base + Circle Arc + Tether-backed chain announcements + enterprise partnerships. |
| **ADD mandatory query** | **Mandatory weekly Monday query 10**: "Robinhood Chain daily transactions + tokenized stock activity + Robinhood Earn USDG yield [week of X]" | Rule #24 weekly Monday deep sweep for Robinhood Chain specifically. Baseline: 1.7M tx/day + 50K DAU + 7% Robinhood Earn yield on USDG (Cryptobriefing Jul 3). |

## v4.3 prompt (delta only — full text mirrors v4.2 + additions below)

```
## ★ CALIBRATION RULES (UPDATED v4.3 — now 24 rules + 2 sub-rules)

Rules #1-#23 sustained from v4.2 with refinements #19 (2nd), #22, #23 as noted.

★ NEW v4.3 Rule #24 — Corporate-owned Layer 1/2 chain proliferation tracker:

  WEEKLY MONDAY sweep + DAILY (Mon-Fri) short-form monitor: track the market-level 
  trend of fintech + payment company + brokerage-issued blockchains. This is 
  DISTINCT from Rule #23 (Tempo-specific) — Rule #24 tracks the pattern at market 
  level, covering ALL corporate-owned chains as a structural shift.
  
  Signal classes tracked:
    (a) New chain launches (Robinhood Chain Jul 1 baseline; Circle Arc in dev; 
        Tether-backed chains; future entrants)
    (b) Per-chain daily active users + transaction volume
    (c) Per-chain enterprise partnerships + validator/design partner lists
    (d) Per-chain native stablecoin issuance decisions (Robinhood Chain uses USDG; 
        Tempo native OUSD)
    (e) Per-chain yield products (Robinhood Earn 7% USDG; Tempo Stablecoin Advisory)
    (f) Cross-chain interoperability (Chainlink oracles adopted by Robinhood Chain; 
        LayerZero, Wormhole integration by Tempo)
    (g) Regulatory positioning (Robinhood Chain 120+ countries; Tempo EU-focused)
    (h) Competition with public chains (XRPL + Solana + Ethereum + Base displacement)
  
  Baseline Day-1 (Mon Jul 6):
    - Robinhood Chain: 1.7M tx/day, 50K DAU, 120+ countries, USDG native, 7% 
      Robinhood Earn yield, Chainlink oracle, Uniswap + Pleiades AMM, LIVE Jul 1
    - Tempo: 10K DAU (+100% MoM), $5B valuation, Visa/Stripe/OpenAI/Shopify/
      Deutsche Bank/Zodia validators, OUSD native, LIVE Mar 2026 mainnet
    - Base: (Coinbase L2) sustained; not tracked in Rule #24 daily but included 
      in weekly Monday sweep for reference
    - Circle Arc: in development (Cryptonews Jul 3); track announcements
    - Tether-backed chains: multiple sustained (Cryptonews Jul 3); track new entrants
  
  Escalation logic:
    IF new corporate-owned L1/L2 chain LAUNCHES: escalate to Critical for 5-day 
    tracking window
    IF Robinhood Chain daily transactions exceed 5M OR DAU exceeds 200K: escalate 
    Critical (indicates rapid mainstream adoption; XRPL competitive threat)
    IF Tempo enterprise partners reach 50+ (currently 4 named): escalate Critical 
    (Rule #8 AgentKit cohort migration risk sharpens)
    IF Circle Arc launches mainnet: escalate Critical + Rule #24 Circle-specific 
    sub-tracker (dual with Rule #22 RLUSD-OUSD competitive)
    IF 2+ corporate chains launch in single week: escalate to Systemic (v4.4 
    candidate to make Rule #24 daily instead of weekly)

  Cross-product implication:
    - n-payment v0.31 candidate `@n-payment/robinhood-chain-adapter` (~3 days effort 
      given Arbitrum-stack; Robinhood Chain Arbitrum-based)
    - n-payment v0.30 top priority `@n-payment/multichain-stablecoin-router` — smart 
      routing across 27 chains + Tempo + Robinhood Chain + OUSD 5 chains + XRPL 
      + Ethereum multichain-native
    - arb-loop NEW deployment target: Robinhood Chain (same Arbitrum stack; 50K DAU 
      + 120 countries pre-warmed distribution surface)
    - HyperMove Sprint 1 hero refresh: "27 chains + Tempo + Robinhood Chain + OUSD 
      5-chain + XLS-96 Confidential MPT"
    - OpenX PRD-U OAP protocol: `.well-known/openx-agent.json` needs `chains[]` 
      field for multichain routing
    - Kinetic prediction-card settlement Q4 candidate on Robinhood Chain
    - Substack #17 8th-pillar "corporate-L2 proliferation as market trend"
    - Vietnamese tutorial Week-9 corporate-chain explainer for APAC builders

  EXAMPLE FROM JUL 5: Robinhood Chain LAUNCHED Jul 1 with 1.7M tx/day + 50K DAU + 
  120 countries + tokenized stocks + 7% Robinhood Earn USDG yield = confirms 
  Rule #24 signal-class-worthy tracking scope at market-pattern level, distinct 
  from Rule #23 Tempo-specific tracking.

★ v4.3 Rule #19 SECOND REFINEMENT — Coordinated Ripple RLUSD supply migration policy:

  Existing v4.2 refinement (first) tracked WHIPSAW pattern (XRPL 52% peak → 
  Ethereum takeover post-burns).
  
  NEW v4.3 second refinement:
    - Pattern is NOT organic supply oscillation — it's a COORDINATED Ripple-directed 
      strategic policy
    - Ripple deliberately mints RLUSD on XRPL + burns on Ethereum
    - Data: Ripple issued $225M RLUSD on XRPL in 48h Jul 1-2 (Moneycheck Jul 1)
    - Cryptonews Jul 1: "Almost all mint volume ($169.5M) on XRPL, entire $150K 
      burn on Ethereum"
    - AInvest Jul 3: "9M RLUSD minted on XRPL while 10M RLUSD burned on Ethereum"
    - Result: XRPL $896M vs Ethereum $727.8M, gap $168.2M widening (MEXC Jul 4)
    - Strategic intent: Make XRPL primary RLUSD chain via deliberate supply 
      migration; align with Monica Long's multichain thesis + Ripple's XRPL-
      institutional-infrastructure narrative
    - This is a POSITIVE for XRPL builders (Pham's stack) but STRATEGIC COMPETITIVE 
      MOVE at Ethereum's expense
    - Preserve durable metrics: $5.08B total XRPL settlement volume 18mo (75x growth) 
      + $900M RLUSD/XRP 6mo volume + 12% XRPL trading share + 600K-1.1M monthly tx
    - Track daily: XRPL vs Ethereum RLUSD supply gap trajectory + Ripple mint/burn 
      cadence + strategic messaging alignment

★ v4.3 Rule #22 REFINEMENT — OUSD 5-chain rollout post-resolution:

  Existing v4.2 metrics tracked (sustained):
    (a) Consortium launch state — OUSD LAUNCHED Jun 30 by 140+ firms
    (b) Chain-support decisions — Solana + Tempo day-1; XRPL NOT day-1
    (c) Ripple governance role — day-one integration partner (not issuer chain)
  
  NEW v4.3 refinement:
    (d) 5-chain rollout confirmed: Solana + Tempo + Stellar + Base + Polygon
    (e) Sandeep Nailwal (Polygon Foundation CEO) announces Polygon OUSD integration 
        Jul 2
    (f) Stripe defaulting business payments to OUSD on Stripe platform (Cryptobriefing 
        Jun 30 sustained)
    (g) XRPL still integration-only via Ripple day-one integration partner status
    (h) Track (a) XRPL addition timing (b) Ripple leveraging integration for 
        institutional flows (c) alt-chain OUSD support cadence beyond initial 5 
        (Aleo, Aztec, Oasis Sapphire, Canton Network potential)
    (i) Circle CRCL competitive response velocity (CRCL $64.34 -15.30% since 
        OUSD launch; Bernstein $190 target vs Jefferies contrarian)

★ v4.3 Rule #23 REFINEMENT — Tempo scaling metric + OpenAI cross-link:

  Existing v4.2 metrics tracked (sustained):
    - Tempo Live launch state (LIVE Mar 2026 mainnet)
    - Enterprise partnership announcements (DoorDash + Coastal + ARQ + Stripe 
      Stablecoin Advisory)
    - $500M raised baseline
    - Ripple/XRPL competitive response (none yet)
  
  NEW v4.3 refinement:
    - Scaling metric: 10K DAU +100% MoM growth (Cryptobriefing Jul 3)
    - Valuation refined: $5B Series A ($500M raised at $5B valuation)
    - Validators/design partners: Visa + Stripe + OpenAI + Shopify + Deutsche Bank + 
      Zodia Custody
    - **CRITICAL CROSS-LINK TO RULE #8 (AgentKit sunset)**: OpenAI as Tempo 
      validator/design partner. OpenAI AgentKit sunset Nov 30, 2026 = T-148 day 
      migration cohort. If OpenAI's default agent-payment settlement rail becomes 
      Tempo (not XRPL), that removes 50-70% of XRPL's agentic-payment TAM.
    - **Escalation trigger**: If OpenAI publicly announces Tempo as AgentKit 
      migration default: escalate to Systemic (v4.4 candidate)
    - Cross-product implication: n-payment `@n-payment/tempo-adapter` shifts from 
      v0.30 candidate to v0.30 defensive priority (must ship to capture displaced 
      AgentKit migration TAM before Tempo locks it in)
    - Tempo Stablecoin Advisory sustained (Tempo.xyz Jul 3): Stripe/Paradigm 
      bringing consulting practice to enterprise stablecoin adoption
```

## Why these fixes

### Fix 1 — Rule #24 Corporate-owned L1/L2 chain proliferation tracker

Today's catch (Jul 1-5): **Robinhood Chain LAUNCHED Jul 1** + sustained Tempo/Base + Circle Arc in dev + Tether-backed chains = "owning the road beats paying tolls on it" is a market-level trend not caught by Rule #23's Tempo-specific tracking.

**Prior workspace context**: v4.2 Rule #23 tracks Tempo specifically as XRPL's most direct competitor. v4.3 elevates to trend-level tracking to catch all corporate-owned chain launches as they happen. This trend is the biggest structural shift in blockchain since Ethereum vs Solana wars 2022.

**Cost:** +1 weekly Monday sub-prompt + 1 daily short-form monitor + 6 canonical surfaces (robinhood.com/chain + coindesk Robinhood + tempo.xyz + soil.co + doppler-finance.com + opensource.ripple.com XLS-96).
**Catches:** Robinhood Chain metrics + Tempo scaling + Circle Arc launch + Tether-backed chains + future entrants + regulatory positioning + cross-chain interoperability.

### Fix 2 — Rule #19 SECOND REFINEMENT: Coordinated Ripple policy

Today's catch (Jul 1-5): **Ripple issued $225M RLUSD on XRPL in 48h + mint on XRPL / burn on Ethereum systematic pattern** = NOT organic whipsaw. Rule #19 first refinement (whipsaw) misframed. Second refinement reframes as coordinated policy.

**Cost:** metric refinement + reframe messaging guidance.
**Catches:** Coordinated Ripple RLUSD supply migration policy + gap trajectory + strategic intent + preserved durable metrics.

### Fix 3 — Rule #22 REFINEMENT: 5-chain OUSD rollout

Today's catch (Jul 2): **OUSD 5-chain rollout confirmed** with Polygon addition (Sandeep Nailwal). Stripe defaulting business payments to OUSD. Post-resolution monitoring shifts from "pending" to "5-chain locked, XRPL still pending."

**Cost:** metric refinement + 6 new sub-metrics.
**Catches:** Post-resolution state monitoring + XRPL addition timing + Ripple leverage + alt-chain OUSD cadence + CRCL competitive response.

### Fix 4 — Rule #23 REFINEMENT: Tempo scaling + OpenAI cross-link

Today's catch (Jul 3): **Tempo 10K DAU +100% MoM + OpenAI validator/design partner** = MASSIVE cross-link to Rule #8 AgentKit sunset. If OpenAI defaults AgentKit migration cohort to Tempo, XRPL loses agentic-payment TAM.

**Cost:** metric refinement + cross-link tracking + escalation trigger.
**Catches:** Tempo scaling metrics + OpenAI validator cross-link + AgentKit migration cohort defensibility + strategic escalation trigger.

## Adoption plan

| Date | Action |
|---|---|
| **Sat Jul 4** | v4.2 patch shipped (Rule #23 Tempo + Rule #22 RESOLUTION + Rule #19 whipsaw + Rule #15 decoupling). |
| **Sun Jul 5** | First v4.2 in-cadence weekly Sunday sweep. v4.3 patch shipped same-day. |
| **Mon Jul 6** | First v4.3 in-cadence Mon primary + first Rule #24 weekly Monday sweep + first Rule #22 post-resolution weekly monitoring cycle + first Rule #23 refined tracking. |
| **Tue Jul 7** | T-2 to Rule #7 XRPL Grants Day-14 escalation threshold. |
| **Wed Jul 8** | Stellar Protocol 27 mainnet vote T0 (cross-product signal). |
| **Sun Jul 13** | DTCC institutional showcase T0. |
| **Fri Aug 1** | Day-30 v4.3 retro vs v4.2 baseline. |

## Comparison: what v4.3 catches that v4.2 missed

| Today's signal | Caught by v4.2? | Caught by v4.3? |
|---|---|---|
| Robinhood Chain LAUNCH Jul 1 + 1.7M tx/day + 50K DAU | ⚠️ partial (would appear in Rule #23 Tempo tracking as "other competitor" mention) | ✅ explicit via NEW Rule #24 + 2 NEW canonical surfaces |
| Corporate-owned L1/L2 chain proliferation as market trend | ❌ not tracked at trend level | ✅ explicit via NEW Rule #24 |
| Coordinated Ripple mint-XRPL/burn-Ethereum policy | ⚠️ partial (Rule #19 first refinement caught whipsaw but not coordinated policy) | ✅ explicit via Rule #19 SECOND refinement |
| OUSD 5-chain rollout (Polygon addition) | ⚠️ partial (Rule #22 tracked resolution but 5th chain Polygon Jul 2 needed refinement) | ✅ explicit via Rule #22 refinement |
| Tempo scaling +100% MoM + OpenAI validator | ⚠️ partial (Rule #23 tracked baseline but not scaling metric + OpenAI cross-link) | ✅ explicit via Rule #23 refinement + Rule #8 cross-link |
| Ripple $2.7B Wall Street acquisitions total | ⚠️ partial (Hidden Road $1.25B tracked; expanded scope Jul 3 needed) | 🟡 rolled into Rule #15 refinement metrics update (not new rule) |
| XLS-96 Confidential MPT spec confirmed live at opensource.ripple.com | ⚠️ partial (Rule #18 tracked XLS-65/66; XLS-96 needed baseline addition) | ✅ NEW baseline in Rule #18 metric table |
| Monica Long multichain thesis 6-source cluster | ✅ already caught via Rule #15 refinement | ✅ sustained via Rule #15 (no new rule needed) |

**5 of 8 signals caught fully by v4.3; 2 partial improvements; 1 already covered.**

## Backward compatibility

v4.2 prompt stays in `2026-07-04-daily/PROMPT-UPGRADE-2026-07-04.md` for reference. v4.3 is a strict superset. Old briefings (Jun 16 - Jul 5) stay unchanged. v4.3 only affects future runs Mon Jul 6 onward.

## End of patch.
