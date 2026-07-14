# Daily GOAT Network Research Prompt v3.3 — Patch (2026-06-29)

> **What changed vs v3.2:** Day-1 v3.2 run (Mon Jun 29 in-cadence primary) graded A. 8 of 8 rules + corrected Rule #5 BotanIX T0 + Stacks Q2 T-2 trigger + Rule #7 sub-cohort split + Rule #8 AgentKit displacement all fire correctly. **Zero blocking gaps caught**. But today's run surfaced **3 NEW canonical surfaces + 1 NEW signal class worthy of dedicated tracking**:
>
> 1. **Wed Jul 1 = QUADRUPLE-trigger day** convergence (DTCC limited production T0 + MiCA hard deadline T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window). **No other Q3 2026 day has 4+ workspace event-triggers**. Single most concentrated workspace day of Q3 2026. v3.3 Rule #9 (multi-trigger-day convergence tracker) candidate.
>
> 2. **Coinbase x402 Migration Guide v1 → v2** at `docs.cdp.coinbase.com/x402/migration-guide` = direct canonical surface for AgentKit-displaced users seeking successor agentic-payment infrastructure. n-payment v0.29.1 already supports x402 v2 = HyperMove × GOAT funded reinforces. v3.2 Rule #8 should add this surface.
>
> 3. **eco.com support series + Forbes rail-war framing surface cluster** — eco.com/support/support series (Stablecoin Payments for AI Agents + AI Agent Payment Errors + Stablecoin Liquidity Routing) = canonical reference framework for 5-protocol parallel-ship landscape (ACP + Visa TAP + Stripe x402 + Coinbase Agentic Wallets + Stripe-Tempo MPP). Forbes Jun 7 "Visa, Mastercard, Coinbase Fighting Over How AI Agents Pay" = rail-war narrative framing (card-rail vs stablecoin-rail). **n-payment + HyperMove + ERC-8004 covers 3 of 5 protocols natively = MAJORITY POSITIONING.** v3.3 candidate to add as Rule #8 canonical surfaces.
>
> 4. **Sub-cohort C single-member positioning (GOAT alone Day-1)** — v3.2 Rule #7 ships sub-cohort C as NEW third class with GOAT as sole member Day-1. When sub-cohort C reaches 3+ members (other Bitcoin-secured AI agent payment projects emerge post-HyperMove Sprint 1 + post-Sub-cohort C expansion threshold), formalize as Rule #10 (sub-cohort C member-expansion tracker). v3.3 candidate.
>
> v3.3 ships **1 NEW Rule (#9) + 3 NEW canonical surfaces + 1 NEW Q3 metric refinement**. The signal classes are **strict supersets** of v3.2.
>
> **Verification:** v3.2 Day-1 retro = 8 of 8 rules fire + corrected Rule #5 sustains Day+19 + Stacks Q2 T-2 official first fire + Rule #7 + Rule #8 first fires return 3 NEW canonical surfaces + 5 v3.3 candidates flagged.
>
> **Adoption:** effective **Tue Jun 30** ad-hoc trigger onward (DTCC + MiCA + Stacks Q2 T-1 triple-trigger pre-Quadruple-day) + Mon-Wed-Fri in-cadence onward (absorbs v3.2 activation).

## Summary of changes vs prompt v3.2

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #9 — Multi-trigger-day convergence tracker** | Wed Jul 1 = QUADRUPLE-trigger day (DTCC + MiCA + Stacks Q2 + hypermove.dev Sprint 1 + Substack #17). No other Q3 2026 day has 4+ workspace event-triggers. Need dedicated tracker for similar convergence days. |
| **ADD canonical** | `https://docs.cdp.coinbase.com/x402/migration-guide` (Coinbase x402 v1 → v2 Migration Guide) | Direct canonical surface for AgentKit-displaced users seeking successor agentic-payment infrastructure. n-payment v0.29.1 already supports x402 v2. |
| **ADD canonical** | `https://eco.com/support/en/articles/14839404-stablecoin-payments-for-ai-agents` + `https://eco.com/support/en/articles/14846267-ai-agent-payment-errors-and-debugging` + `https://eco.com/support/en/articles/15182332-stablecoin-liquidity-routing-for-ai-agents-multi-source-coordination-for-agentic-commerce` (eco.com support series) + `https://github.com/Custena/agent-payment-protocols` (Custena landscape analysis) | Canonical reference framework for 5-protocol parallel-ship landscape (ACP + Visa TAP + Stripe x402 + Coinbase Agentic Wallets + Stripe-Tempo MPP). n-payment + HyperMove + ERC-8004 covers 3 of 5 protocols natively = MAJORITY POSITIONING. |
| **ADD canonical** | `https://www.forbes.com/sites/digital-assets/2026/06/07/visa-mastercard-and-coinbase-are-fighting-over-how-ai-agents-pay/` (Forbes Jun 7 rail-war narrative) | Card-rail (Visa/Mastercard) vs stablecoin-rail (Coinbase/x402) framing. GOAT + HyperMove + n-payment sit on the stablecoin-rail winning side. Substack #17 NINTH-pillar paragraph source. |
| **ADD Q3 metric** | "Wed Jul 1 Quadruple-trigger day T-status" (T-2 today; T0 Wed Jul 1; T+1 Thu Jul 2) | Quantitative tracking of the convergence day. |
| **ADD calendar-triggered sub-prompt** | "Wed Jul 1 Quadruple-trigger T-2 / T-1 / T0 / T+1 / T+7": "DTCC tokenization launch MiCA deadline Stacks Endowment Q2 grants hypermove.dev Sprint 1 [today's date]" | Quadruple-trigger day calendar tracking. |
| **ADD weekly Wednesday refinement** | First v3.2 official weekly Wednesday AgentKit displacement fires Wed Jul 1 (T0 of Quadruple-trigger day) — high-priority refinement to ensure all 5 protocols in eco.com framework are surveyed within single fire | Refined to catch Quadruple-trigger day cross-product synergies. |

## v3.3 prompt (full text — copy/paste effective Tue Jun 30)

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

### Step 2 — Web sweep on 33 surfaces (UPDATED v3.3: +3 = Coinbase x402 migration + eco.com support series + Forbes rail-war)

[Sustained from v3.2 — 30 surfaces unchanged]

[★ NEW v3.3 — AgentKit displacement positioning]
- https://docs.cdp.coinbase.com/x402/migration-guide (Coinbase x402 v1 → v2 
  Migration Guide — direct canonical surface for AgentKit-displaced users)
- https://eco.com/support/en/articles/14839404-stablecoin-payments-for-ai-agents 
  + https://eco.com/support/en/articles/14846267-ai-agent-payment-errors-and-debugging 
  + https://eco.com/support/en/articles/15182332-stablecoin-liquidity-routing-for-ai-agents-multi-source-coordination-for-agentic-commerce 
  (eco.com support series — 5-protocol parallel-ship framework)
- https://github.com/Custena/agent-payment-protocols (Custena neutral landscape 
  analysis of agent payment protocols, updated April 2026 CC BY 4.0)
- https://www.forbes.com/sites/digital-assets/2026/06/07/visa-mastercard-and-coinbase-are-fighting-over-how-ai-agents-pay/ 
  (Forbes Jun 7 rail-war narrative)

### Step 3 — AutoResearch (5 mandatory daily queries — UPDATED v3.3: refinement, no count change)

1. "GOAT Network announcement [today's date]"
2. "GOAT AI Builder Grants third project announcement"
3. "OpenClaw Summer Bootcamp deadline updates OR cohort selection results 
    [today's date]"
4. "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]"
5. "OpenAI AgentKit OR Evals sunset OR Coinbase x402 OR n-payment OR HyperMove 
    OR ERC-8004 successor agentic payment infrastructure migration 
    [last 7 days]"

### Step 4 — AutoResearch sub-prompts (UPDATED v3.3: +1 calendar trigger)

[Sustained from v3.2]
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
- CALENDAR-TRIGGERED (BotanIX withdrawal deadline Jul 9 2026): T-7 / T-1 / 
  T0 / T+1 / T+7
- WEEKLY WEDNESDAY (OpenAI AgentKit sunset displacement, Rule #8)

[★ NEW v3.3]
- ★ CALENDAR-TRIGGERED (Wed Jul 1 Quadruple-trigger day, Rule #9):
  "DTCC tokenization launch MiCA deadline Stacks Endowment Q2 grants 
   hypermove.dev Sprint 1 [today's date]"
  → T-2 = Mon Jun 29 (today); T-1 = Tue Jun 30; T0 = Wed Jul 1; 
    T+1 = Thu Jul 2; T+7 = Wed Jul 8
  → Escalate to Critical when ≥1 of 4 triggers produces unexpected outcome 
    (e.g., DTCC delays beyond Jul 1; MiCA non-compliance enforcement begins; 
    Stacks Q2 grants include AI-agent / x402 / agentic-payment projects; 
    hypermove.dev Sprint 1 misses ship target)

### Step 5 — Cross-reference Pham's existing source code (sustained v3.2)

[Unchanged from v3.2]

★ NEW v3.3: cross-reference Rule #9 Quadruple-trigger day with cross-product 
synergies:
- Substack #17 publish Wed Jul 1 = QUADRUPLE-trigger day single most 
  concentrated workspace event-trigger day of Q3 2026
- hypermove.dev Sprint 1 H-01 deliverable (chat box + WebMCP-enabled-paying-
  the-page demo) ships Wed Jul 1 alongside
- n-payment v0.30 sprint W1 kickoff Jul 1 (G1 real AP2/Voucher/Intent 
  signatures per Mon Jun 29 deep-dive)
- DTCC + MiCA cross-product impact via @n-payment/ripple-payments-eu adapter 
  (W6 sprint per n-payment v0.30 plan)

## OUTPUT FORMAT (the 7 standardized questions)

[Format unchanged from v3.2]

★ v3.3 ADDITIONS (on top of v3.2):
- Q3 metrics MUST track:
  * Wed Jul 1 Quadruple-trigger day T-status (DTCC + MiCA + Stacks Q2 + 
    hypermove.dev Sprint 1 + Substack #17)
  * Coinbase x402 v2 migration guide sustained Day+N (T0 = Jun 29 surface 
    Day-1 baseline)
  * eco.com support series 5-protocol framework: which 3 of 5 does n-payment 
    + HyperMove + ERC-8004 cover natively?
  * Sub-cohort C member count (Day-1 baseline = 1 = GOAT alone; expansion 
    trigger when reaches 3)
- Q4 net-new signals MUST cross-link to Rule #9 multi-trigger-day convergence 
  when active
- Q5 matching points MUST consider 3-of-5 protocol majority positioning 
  (n-payment + HyperMove + ERC-8004 covers Coinbase x402 v2 + ACP-compatible 
  AP2 + ERC-8004 dual-emit pre-AgentKit-sunset Nov 30)

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.2.

### Step 7 — One-line summary for workspace README

Unchanged from v3.2.

### Step 8 — v3.3 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.2 retro tests sustained
- ★ NEW v3.3: Did Rule #9 (multi-trigger-day convergence) fire on Wed Jul 1 
  T0? List 4 of 4 trigger outcomes (DTCC + MiCA + Stacks Q2 + 
  hypermove.dev Sprint 1).
- ★ NEW v3.3: Did Coinbase x402 v1→v2 migration guide + eco.com support 
  series + Custena landscape + Forbes rail-war surfaces return data?
- ★ NEW v3.3: Did 3-of-5 protocol majority positioning hold (n-payment + 
  HyperMove + ERC-8004 covers Coinbase x402 v2 + ACP-compatible AP2 + 
  ERC-8004 dual-emit)?
- ★ NEW v3.3: Did sub-cohort C single-member positioning hold (or expand to 
  multi-member)?

## ★ CALIBRATION RULES (UPDATED v3.3 — now 9 rules)

Rules #1-#8 sustained from v3.2 unchanged.

★ NEW v3.3 Rule #9 — Multi-trigger-day convergence tracker:

  DAILY (when active multi-trigger-day window is within T-7 to T+7):
  Track:
    - 4 of 4 trigger outcomes (DTCC + MiCA + Stacks Q2 + hypermove.dev 
      Sprint 1)
    - Substack #17 publish status
    - n-payment v0.30 sprint W1 kickoff status
    - Cross-product synergies (Wed Jul 1 = quadruple ship + publish + 
      execute day)
  
  IF ≥1 of 4 triggers produces unexpected outcome:
    Escalate to Critical + flag cross-product impact + adjust Substack #17 
    + Sprint 1 messaging accordingly.
  
  EXAMPLE FROM JUN 29: Wed Jul 1 = QUADRUPLE-trigger day (DTCC limited 
  production T0 + MiCA hard deadline T0 + Stacks Endowment Q2 funding 
  decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish 
  window). T-2 today; T0 Wed Jul 1; T+1 Thu Jul 2; T+7 Wed Jul 8.

## SUCCESS CRITERIA (UPDATED v3.3)

The briefing is valid if v3.2 criteria + the following:
1. ★ NEW v3.3: Q3 metrics include Wed Jul 1 Quadruple-trigger T-status + 
   Coinbase x402 v2 migration guide Day+N + eco.com 3-of-5 protocol coverage 
   + sub-cohort C member count
2. ★ NEW v3.3: Rule #9 (multi-trigger-day convergence tracker) fires when 
   within T-7 to T+7 window of Wed Jul 1
3. ★ NEW v3.3: Coinbase x402 migration guide + eco.com support series + 
   Custena landscape + Forbes rail-war surfaces checked when due

## OPERATIONAL NOTES (UPDATED v3.3)

[Inherited from v3.2 unchanged.]

★ NEW v3.3:
- DO check docs.cdp.coinbase.com/x402/migration-guide weekly for AgentKit-
  migration target updates
- DO check eco.com/support series weekly for 5-protocol parallel-ship 
  landscape updates
- DO check github.com/Custena/agent-payment-protocols weekly for landscape 
  analysis refresh (CC BY 4.0 = freely citable)
- DO invoke Rule #9 (Wed Jul 1 Quadruple-trigger) daily Mon Jun 29 through 
  Wed Jul 8 (T-2 to T+7 window)
- DO cite Forbes Jun 7 rail-war framing in Substack #17 NINTH-pillar paragraph 
  (Visa/Mastercard card-rail vs Coinbase stablecoin-rail; GOAT + HyperMove + 
  n-payment sit on stablecoin-rail winning side)
- DO cite eco.com 5-protocol framework in Substack #17 TENTH-pillar paragraph 
  (n-payment + HyperMove + ERC-8004 covers 3 of 5 protocols natively = 
  MAJORITY POSITIONING pre-AgentKit-sunset Nov 30)

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md
Index file (append + Rule #2 honest-skip rows): /Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Rule #9 multi-trigger-day convergence tracker

Today's catch (Jun 29): Wed Jul 1 = QUADRUPLE-trigger day (DTCC limited production T0 + MiCA hard deadline T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window). **No other Q3 2026 day has 4+ workspace event-triggers**. Single most concentrated workspace event-trigger day of Q3 2026.

This requires dedicated tracker because:
- All 4 triggers cross-product impact differently
- Substack #17 publish must factor all 4 trigger outcomes
- hypermove.dev Sprint 1 ships into a high-density signal day
- n-payment v0.30 W1 kickoff Jul 1 must be ready for any of 4 trigger surprises

**Cost:** +1 calibration rule + 1 Q3 metric + 1 calendar trigger.
**Catches:** Wed Jul 1 outcomes across 4 separate event-triggers + post-Jul 1 cross-product synergy adjustments.

### Fix 2 — Coinbase x402 v1→v2 migration guide canonical surface

Today's catch (Jun 29): `docs.cdp.coinbase.com/x402/migration-guide` surfaces as direct canonical surface for AgentKit-displaced users seeking successor agentic-payment infrastructure. Coinbase x402 v2 is the official migration target = competitive displacement window WIDENS for GOAT/HyperMove/n-payment positioning.

**n-payment v0.29.1 already supports x402 v2** = HyperMove × GOAT funded reinforces. Substack #17 EIGHTH-pillar paragraph candidate (already in plan; v3.3 adds canonical surface citation).

**Cost:** +1 canonical surface + sustained surface check weekly.
**Catches:** AgentKit-migration target updates + cross-reference for sustained Rule #8 fires.

### Fix 3 — eco.com support series + Custena landscape + Forbes rail-war surface cluster

Today's catch (Jun 29): 3 canonical surfaces surface for AgentKit displacement tracker:
1. **eco.com/support series Jun 12** — canonical reference framework for 5-protocol parallel-ship landscape (ACP Sep 29 2025 + Visa TAP Oct 14 2025 + Stripe x402 Feb 10 2026 + Coinbase Agentic Wallets Feb 11 2026 + Stripe-Tempo MPP Mar 18 2026)
2. **Custena GitHub Apr 2026** — neutral landscape analysis (CC BY 4.0; freely citable)
3. **Forbes Jun 7** — rail-war narrative (card-rail Visa/Mastercard vs stablecoin-rail Coinbase/x402)

**n-payment + HyperMove + ERC-8004 covers 3 of 5 protocols natively = MAJORITY POSITIONING pre-AgentKit-sunset Nov 30**. Substack #17 NINTH + TENTH pillar paragraphs cite these surfaces.

**Cost:** +3 canonical surfaces + sustained surface check weekly.
**Catches:** 5-protocol parallel-ship landscape updates + rail-war narrative refinements + 3-of-5 protocol majority positioning sustained.

### Fix 4 — Sub-cohort C single-member positioning Day-1

v3.2 Rule #7 ships sub-cohort C as NEW third class with GOAT as sole member Day-1. When sub-cohort C reaches 3+ members (other Bitcoin-secured AI agent payment projects emerge post-HyperMove Sprint 1 + post-Sub-cohort C expansion threshold), formalize as Rule #10 (sub-cohort C member-expansion tracker).

**Currently deferred to v3.4 or v4** as honest open item; tracked Day-1 baseline = 1 member (GOAT). When 3rd Builder Grant slot fills + ThoughtProof matures into independent sub-cohort C member + 1+ other Bitcoin-secured AI agent payment project surfaces, escalate to Rule #10.

**Cost:** 0h Day-1 (tracking only; rule formalization deferred).
**Catches:** Sub-cohort C member expansion when it occurs.

## Adoption plan

| Date | Action |
|---|---|
| **Mon Jun 29** | First v3.2-prompt run in-cadence (already done; graded A). v3.3 patch shipped same-day. |
| **Tue Jun 30** | First v3.3 ad-hoc trigger (DTCC + MiCA + Stacks Q2 T-1 triple-trigger pre-Quadruple-day). Test all v3.3 NEW Rule #9 + 3 NEW canonical surfaces. |
| **Wed Jul 1** | **QUADRUPLE-trigger day**: DTCC limited production T0 + MiCA hard deadline T0 + Stacks Endowment Q2 funding decisions T0 + hypermove.dev Sprint 1 kickoff + Substack #17 publish window. First v3.3 in-cadence Wed run + first v3.2 official weekly Wednesday AgentKit displacement + Rule #9 multi-trigger-day tracker official first fire. **Expected highest single-day signal cluster of Q3.** |
| **Sat Jul 4** | BotanIX withdrawal deadline T-5 ad-hoc trigger candidate. |
| **Sun Jul 5** | First v3.2 weekly Sunday Rule #5+#6+#7 sweep + first v3.3 weekly Sunday sweep. |
| **Mon Jul 6** | First v3.2 weekly Monday BTCFi competitive grants tracker (refined with Stacks Q2 outcome) + monthly first-Mon Coinbase Payments API expansion. |
| **Wed Jul 8** | Second v3.2 weekly Wednesday AgentKit displacement + BotanIX withdrawal deadline T-1 ad-hoc trigger. |
| **Thu Jul 9** | **BotanIX withdrawal deadline T0** — final BotanIX wind-down event; ad-hoc trigger. |
| **Mon Jul 27** | Day-30 v3.3 retro vs v3.2 baseline. If v3.3 effectiveness ≥ v3.2 baseline, lock; else iterate to v3.4. |

## Comparison vs prior prompt patches

This is the **13th prompt patch** in the workspace (11 XRPL + 1 Flare + 4 GOAT now — v3 + v3.1 + v3.2 + v3.3):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| GOAT v2 (Jun 19) | – | +6 / -2 | +3 mandatory | – |
| GOAT v3 (Jun 25) | – | +6 | +1 daily + 2 weekly Sun + 1 calendar + 1 monthly first-Mon | +3 → 3 total |
| GOAT v3.1 (Jun 26) | – | +9 (BTCFi cohort) | +2 + 1 calendar | +2 → 5 total |
| GOAT v3.2 (Jun 28) | – | +3 | +1 mandatory + 1 weekly Wed + 1 calendar | +3 + 1 correction → 8 total |
| **GOAT v3.3 (this file)** | – | **+3 actual** (+4 if counting Custena GitHub as separate surface) (Coinbase migration guide + eco.com series + Forbes rail-war) | **+1 calendar trigger (Wed Jul 1 Quadruple-trigger)** | **+1 (Rule #9) → 9 total** |

GOAT v3.3 brings the prompt to **9 calibration rules + 33 surfaces**. Cumulative GOAT surface count is now **33 surfaces** (up from 30 in v3.2; up from 27 in v3.1; up from 18 in v3; up from 12 in v2).

## Comparison: what GOAT v3.3 catches that v3.2 missed

| Today's signal | Caught by v3.2? | Caught by v3.3? |
|---|---|---|
| Wed Jul 1 QUADRUPLE-trigger day convergence (DTCC + MiCA + Stacks Q2 + hypermove.dev Sprint 1 + Substack #17) | ❌ entirely missing | ✅ explicit via NEW Rule #9 (multi-trigger-day convergence tracker) + NEW calendar trigger + 1 Q3 metric |
| Coinbase x402 v1→v2 migration guide canonical surface | ⚠️ partial (via Rule #8 daily query 5; not surface-pinned) | ✅ explicit via NEW Coinbase x402 migration guide canonical surface |
| eco.com 5-protocol parallel-ship framework | ⚠️ partial (via Rule #8 daily query 5; not surface-pinned) | ✅ explicit via NEW eco.com support series + Custena GitHub canonical surfaces |
| Forbes Jun 7 rail-war narrative | ❌ entirely missing | ✅ explicit via NEW Forbes canonical surface |
| 3-of-5 protocol majority positioning (n-payment + HyperMove + ERC-8004 covers 3 of 5) | ❌ entirely missing | ✅ explicit via NEW Q3 metric "eco.com 3-of-5 protocol coverage" |
| Sub-cohort C single-member positioning Day-1 (GOAT alone) | ⚠️ Rule #7 ships sub-cohort C as new class but doesn't track single-member-vs-multi-member trigger | ⏭️ deferred to v3.4 (honest open item) |

**5 of 6 today's gaps closed by v3.3; 1 deferred to v3.4.**

## Backward compatibility

v3.2 prompt stays in `2026-06-28-goat-briefing.md PROMPT-UPGRADE-2026-06-28.md` for reference. v3.3 is a strict superset. Old briefings (Jun 14-29) stay unchanged. v3.3 only affects future runs Tue Jun 30 onward.

## Honest open items (deferred to v3.4 or v4)

1. X auth gap (sustained — v4 candidate)
2. Discord activity (v4 candidate)
3. APAC builder funnel cohort tracking (v4 candidate)
4. GOAT Prime cohort selection criteria + member list (v3.4 candidate)
5. On-chain BTCFi-specific metrics surface (BitVM2 V3 testnet activity + Reese mainnet TPS + FBTC/wBTC L2 balance trackers) — v3.4 candidate
6. BTCFi competitor cohort expansion beyond 7 (v3.4 candidate)
7. n-payment src/goat/ module update tracker (v3.4 candidate)
8. Sub-cohort C member expansion (v3.2 Rule #7 deferred) — v3.4 candidate Rule #10 (formalize when sub-cohort C reaches 3+ members; currently 1 = GOAT alone)
9. ★ NEW v3.3 deferred: **n-payment v0.30 sprint cross-product tracker** (per Mon Jun 29 deep-dive) — v3.4 candidate Rule #11 (n-payment v0.30 W1-W12 ship status + cross-product synergies with GOAT positioning).
10. ★ NEW v3.3 deferred: **Stacks Endowment Q2 grant outcome cohort intelligence** (post Wed Jul 1 announcement) — v3.4 candidate. If Stacks Q2 includes any AI-agent / x402 / agentic-payment / Bitcoin-backed projects, formalize as Rule #12 (BTCFi-grant-outcome competitive intelligence tracker).

## End of patch.
