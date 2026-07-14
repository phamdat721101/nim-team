# Daily GOAT Network Research Prompt v3.1 — Patch (2026-06-26)

> **What changed vs v3:** First v3 in-cadence run (Fri Jun 26) graded A. Rule #1 (CoinGecko canonical) + Rule #3 (full-fetch goat.network/news ad-hoc) + NEW daily query 4 (Coinbase x402) + NEW Bootcamp T+1 to T+10 DAILY sub-prompt + NEW Sunday sub-prompts (DeFi TVL Bitcoin + agent merchant stablecoin) all fired correctly. **Zero blocking gaps caught.** But today's run surfaced **3 non-blocking signal classes** that benefit from formalization:
>
> 1. **BTCFi competitor cohort failure tracker** — BotanIX (Bitcoin DeFi competitor on Bitcoin sidechain approach) shut down Jun 24-25, sparking debate about Bitcoin DeFi viability (cointelegraph + kucoin). First major Bitcoin-aligned execution chain failure of 2026. **This is the structural validation moment for GOAT's BitVM2 + zkRollup + ecosystem-funded approach.** v3 caught it via general "Bitcoin DeFi TVL" query, not dedicated cohort tracking. Mirrors XRPL v3.3 Rule #9 XRPL-DeFi-cohort pattern; needs dedicated GOAT-side equivalent for BTCFi competitor cohort (BotanIX + Stacks + Babylon + Bitlayer + Sovryn + Mintlayer + ZEUS Network).
>
> 2. **BTCFi competitive grants tracker** — Stacks Endowment Q2 Bitcoin Builder Grants deadline TODAY Jun 26 (cryptobriefing Jun 5); funding decisions Jul 1. Adjacent Bitcoin-builder grant competition; could surface ≥1 new competitive Bitcoin agent project. v3 has no dedicated tracker for Bitcoin-builder grant programs running parallel to GOAT AI Builder Grants.
>
> 3. **Cadence trigger source codification (Rule #4 from XRPL pattern)** — v3 doesn't formally codify the "document trigger source for ad-hoc + in-cadence runs" rule that XRPL v3.4 has. Today's run is first GOAT in-cadence Friday primary; trigger source (user invocation) noted in preamble but not formalized. Audit-trail discipline benefits from explicit rule.
>
> Plus 1 metric refinement: **GOATED ATL set Jun 22 ($0.01328)** sustained datapoint; track recovery trajectory daily.
>
> **Verification:** v3 Day-1/2 retro = all rules that should have fired fired correctly + 3 NEW candidates flagged. v3.1 is a strict superset of v3 with 1 additional Rule (#4) + 1 new Rule (#5 BTCFi competitor cohort) + supporting surfaces/queries/metrics.
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward. Sun Jun 28 weekly catch-up still runs on v3.

## Summary of changes vs prompt v3

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #4 — Cadence trigger source documentation** (codification of XRPL v3.4 pattern) | Even on in-cadence days, document trigger source explicitly (user invocation / scheduled cron / pre-event T-N / etc.) for audit trail. Sustained discipline. |
| **ADD calibration rule** | **Rule #5 — BTCFi competitor cohort failure tracker** (mirrors XRPL v3.3 Rule #9) | NEW signal class: BotanIX shutdown Jun 24-25 is first major Bitcoin-aligned execution chain failure of 2026. Cohort of competitors (BotanIX + Stacks + Babylon + Bitlayer + Sovryn + Mintlayer + ZEUS Network) needs weekly Sunday health tracking + escalation on any new shutdown/pivot/material TVL collapse. |
| **ADD canonical** | `https://x.com/Stacks` + `https://stacks.org/endowment` (Stacks Endowment Q2 Builder Grants surface) | Adjacent Bitcoin-builder grant competition. Stacks Q2 deadline Jun 26; funding decisions Jul 1. |
| **ADD canonical** | `https://x.com/babylon_chain` + `https://babylonlabs.io/` (Babylon Labs — Bitcoin staking + restaking project; adjacent BTCFi competitor) | Bitcoin restaking cohort; primary competitive surface. |
| **ADD canonical** | `https://x.com/Bitlayer_Labs` + `https://www.bitlayer.org/` (Bitlayer — Bitcoin L2 / BitVM2-adjacent; competitive surface) | Most direct competitor to GOAT BitVM2 approach. |
| **ADD canonical** | `https://x.com/SovrynBTC` + `https://sovryn.com/` (Sovryn — Bitcoin DeFi on RSK sidechain; sustained BTCFi competitor) | Long-standing Bitcoin DeFi competitor; BotanIX-adjacent failure-risk profile. |
| **ADD canonical** | `https://x.com/ZeusNetworkHQ` + `https://zeusnetwork.xyz/` (ZEUS Network — Bitcoin/Solana bridge with BTCFi positioning) | Emerging BTCFi competitor cohort member. |
| **ADD canonical** | `https://x.com/MintlayerOrg` + `https://www.mintlayer.org/` (Mintlayer — Bitcoin sidechain DeFi; BotanIX-adjacent profile) | Sidechain-based BTCFi competitor; failure-risk cohort. |
| **ADD canonical** | `https://defillama.com/chain/Bitcoin` (DefiLlama Bitcoin chain TVL primary metrics) | Primary surface for Bitcoin DeFi TVL aggregate ($4.12B sustained Jun 25-26) + per-chain breakdown. |
| **ADD weekly Sunday sub-prompt** | **"BTCFi competitor cohort health BotanIX Stacks Babylon Bitlayer Sovryn Mintlayer ZEUS shutdown OR pivot OR TVL collapse [last 7 days]"** | Rule #5 weekly cohort sweep. Catches future Bitcoin DeFi project closures + validates F12 contrarian-defensible for GOAT. |
| **ADD weekly Monday sub-prompt** | **"Stacks Endowment OR Babylon Foundation OR Bitlayer grants Bitcoin builder funding [last 7 days]"** | Competitive Bitcoin-builder grant tracking. Catches any cohort member announcing new funding round / new grant program / new builder project funded. |
| **ADD calendar-triggered sub-prompt** | **T-3 / T-1 / T0 / T+1 / T+7 to Stacks Endowment Q2 funding decisions (Jul 1 = T-5 today)**: "Stacks Endowment Q2 Bitcoin Builder Grants funding decisions winners [date]" | Catches Stacks Q2 funding announcement (expected Jul 1) within 24h; surfaces ≥1 new competitive Bitcoin agent project for cohort intelligence. |
| **ADD Q3 metrics** | "BotanIX days-since-shutdown (T0 = Jun 24)" + "Bitcoin DeFi TVL aggregate (DefiLlama)" + "BTCFi competitor cohort members named (7 Day-1 baseline)" + "Stacks Endowment Q2 days-to-funding-decisions (T = Jul 1)" + "GOATED days-since-ATL (T0 = Jun 22 $0.01328)" | NEW datapoints; quantitative tracking enabled. |
| **ADD Q3 metric refinement** | **"GOATED CoinGecko canonical 30d % change (Rule #1)"** — sustained tracking; **TRACK ATL recovery trajectory daily** (today: $0.01328 → $0.01421 +7%) | Captured today's run via Rule #1; daily delta tracking enabled. |

## v3.1 prompt (full text — copy/paste effective Mon Jun 29)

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

### Step 2 — Web sweep on 27 surfaces (UPDATED v3.1: +9 BTCFi competitor cohort)

Pull these in parallel via web_fetch (selective mode for most; full mode 
for goat.network/news WEEKLY SUNDAY per Rule #3):

[Official — sustained]
- https://www.goat.network/news (Rule #3: weekly Sunday FULL mode)
- https://www.goat.network/team
- https://x.com/GOATNetwork

[Team operators — active]
- https://x.com/kevinliu (weekly not daily)
- https://x.com/0x1164 (Ben — most active team voice)

[Project handles]
- https://x.com/bxHyperMove
- https://x.com/0xkinetic10
- https://x.com/openclaw

[Community]
- https://discord.gg/goatnetworkofficial

[Metrics — UPDATED v3 (Rule #1)]
- PRIMARY (Rule #1): https://www.coingecko.com/en/coins/goat-network
- SECONDARY (verify ticker first!): https://messari.io/project/goat-network
- ⛔ DO NOT cite https://messari.io/project/goatseus-maximus (Solana meme coin)
- Tertiary: https://coinmarketcap.com/currencies/goat-network/

[Career-path tracking — v3]
- https://www.goat.network/news/goat-prime-a-new-framework-for-content-driven-ecosystem-expansion
- https://www.goat.network/news/from-discovery-to-on-chain-ambassadors-growing-with-goat-rewards
- https://www.goat.network/news/gift-cards-on-goat-network

[Coinbase Payments API + x402 — v3]
- https://docs.cdp.coinbase.com/x402
- https://blog.coinbase.com

[★ NEW v3.1 — BTCFi competitor cohort (Rule #5)]
- ★ https://x.com/Stacks + https://stacks.org/endowment (Stacks Endowment grants)
- ★ https://x.com/babylon_chain + https://babylonlabs.io/ (Babylon Labs)
- ★ https://x.com/Bitlayer_Labs + https://www.bitlayer.org/ (Bitlayer — direct BitVM2 competitor)
- ★ https://x.com/SovrynBTC + https://sovryn.com/ (Sovryn — Bitcoin DeFi on RSK)
- ★ https://x.com/ZeusNetworkHQ + https://zeusnetwork.xyz/ (ZEUS Network — Bitcoin/Solana bridge)
- ★ https://x.com/MintlayerOrg + https://www.mintlayer.org/ (Mintlayer — Bitcoin sidechain DeFi)
- ★ https://defillama.com/chain/Bitcoin (Bitcoin DeFi aggregate TVL)

### Step 3 — AutoResearch (4 mandatory daily queries — sustained v3)

1. "GOAT Network announcement [today's date]" — general daily news
2. "GOAT AI Builder Grants third project announcement" — catches 3rd-grant moment
3. "OpenClaw Summer Bootcamp deadline updates OR cohort selection results 
    [today's date]" — pre-deadline + post-deadline tracking
4. "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]"
   — cross-ecosystem x402 / ERC-8004 / agentic-payment milestone tracking

### Step 4 — AutoResearch sub-prompts (UPDATED v3.1: +3)

[Sustained from v3]
- If T-7 days or less to OpenClaw Bootcamp deadline: pre-deadline query
- T+1 to T+10 post-Bootcamp-deadline: post-deadline DAILY tracking
- If GOATED price <$0.01 OR >$0.05: drivers + analyst commentary
- WEEKLY SUNDAY: ecosystem partnership announcements [last 7 days]
- WEEKLY SUNDAY: DeFi TVL Bitcoin-secured chains BTC L2 BTCFi [last 7 days]
- WEEKLY SUNDAY: agent merchant ecommerce stablecoin volume Visa Mastercard 
  WalletConnect Frax [last 7 days]
- Monthly first-Mon: Coinbase Payments API expansion + x402 new chains assets

[★ NEW v3.1]
- ★ WEEKLY SUNDAY (BTCFi competitor cohort, Rule #5):
  "BTCFi competitor cohort health BotanIX Stacks Babylon Bitlayer Sovryn 
   Mintlayer ZEUS shutdown OR pivot OR TVL collapse [last 7 days]"
  → catches future Bitcoin DeFi project closures + validates F12 contrarian-defensible
- ★ WEEKLY MONDAY (BTCFi competitive grants tracker):
  "Stacks Endowment OR Babylon Foundation OR Bitlayer grants Bitcoin builder 
   funding [last 7 days]"
  → catches competitor cohort grant programs + new builders funded
- ★ CALENDAR-TRIGGERED sub-prompt (T-3 / T-1 / T0 / T+1 / T+7 to known 
  competitor cohort grant decision dates):
  "Stacks Endowment Q2 Bitcoin Builder Grants funding decisions winners 
   [date]" — next fire T-5 to T+1 around Jul 1 2026
  → catches Stacks Q2 funding announcement within 24h

### Step 5 — Cross-reference Pham's existing source code (sustained)

Check if today's signals trigger updates to:
- `payment/n-payment/src/goat/` (7 files, ~1528 LOC)
- `payment/n-payment/src/agent/delegation.ts` (Claw Connect integration)
- `payment/n-payment/src/celo/agent-visa.ts` (ERC-8004 cross-ecosystem)
- `~/.kiro/skills/agent-payment/SKILL.md`
- `research/hypermove/2026-06-24-deep-research-and-prd-package/`
- `research/cross-product/2026-06-24-stabled-up-38-stablecoin-agentic-ecommerce-1000-usd-24h.md`

★ NEW v3.1: cross-reference BTCFi competitor cohort failure events with:
- HyperMove × GOAT positioning differentiation (BitVM2 + zkRollup vs sidechain)
- Substack #17 BTCFi survivorship narrative (added pillar Jun 26 v3 Day-2)

## OUTPUT FORMAT (the 7 standardized questions)

[Format unchanged from v3]

★ v3.1 ADDITIONS (on top of v3):
- Q3 metrics MUST track:
  * BotanIX days-since-shutdown (T0 = Jun 24)
  * Bitcoin DeFi TVL aggregate (DefiLlama; current $4.12B sustained Jun 25-26)
  * BTCFi competitor cohort members named (7 Day-1 baseline: BotanIX/Stacks/
    Babylon/Bitlayer/Sovryn/Mintlayer/ZEUS)
  * Stacks Endowment Q2 days-to-funding-decisions (T = Jul 1)
  * GOATED days-since-ATL (T0 = Jun 22 $0.01328) + recovery trajectory
- Q4 net-new signals MUST cross-link to BTCFi competitor cohort + competitive 
  grants when active
- Q5 matching points MUST consider BTCFi survivorship narrative (M6 + M2 
  contrarian-defensible)

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.

### Step 7 — One-line summary for workspace README

Unchanged from v3.

### Step 8 — v3.1 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3 retro tests sustained
- ★ NEW v3.1: Did Rule #4 (trigger source documentation) fire? Confirm source 
  listed in preamble.
- ★ NEW v3.1: Did Rule #5 (BTCFi competitor cohort) fire if today is Sunday?
- ★ NEW v3.1: Did NEW BTCFi competitor cohort surfaces return data?
- ★ NEW v3.1: Did Stacks Endowment Q2 calendar-triggered sub-prompt fire 
  if active window?
- ★ NEW v3.1: Did GOATED ATL recovery trajectory tracking work?

## ★ CALIBRATION RULES (UPDATED v3.1 — now 5 rules)

Rules #1-#3 sustained from v3.

★ NEW v3.1 Rule #4 — Cadence trigger source documentation:

  EVERY briefing (in-cadence OR ad-hoc) MUST document trigger source 
  explicitly in the preamble:
    - User invocation (Pham asks via Kiro CLI)
    - Scheduled cron (in-cadence Mon-Wed-Fri primary)
    - Pre-event T-N day (e.g., DTCC T-1 ad-hoc)
    - Critical signal cascade (e.g., KFIP T0 cascade)
    - 4-day-gap-recovery (Rule #2 catch-up)
    - Other (specify)
  
  WHY: audit trail for in-cadence vs ad-hoc runs; catches if cron skipped 
  silently or ad-hoc overuse displaces in-cadence discipline.
  
  EXAMPLE FROM JUN 26:
    Fri Jun 26 in-cadence primary: trigger source = user invocation 
    + first v3 in-cadence run (Rule #4 codification ad-hoc per v3.1 today).

★ NEW v3.1 Rule #5 — BTCFi competitor cohort failure tracker 
                     (mirrors XRPL v3.3 Rule #9):

  WEEKLY SUNDAY: sweep for Bitcoin DeFi competitor cohort health via:
    1. BotanIX (Bitcoin L2 / RGB++) — shutdown status (T0 = Jun 24)
    2. Stacks (Bitcoin sidechain) — TVL trajectory + grant program
    3. Babylon Labs (Bitcoin restaking) — restaking TVL + partnerships
    4. Bitlayer (Bitcoin L2 / BitVM2-adjacent — most direct GOAT competitor)
    5. Sovryn (Bitcoin DeFi on RSK) — TVL trajectory + product activity
    6. Mintlayer (Bitcoin sidechain DeFi) — sidechain-based; BotanIX-adjacent 
       failure-risk profile
    7. ZEUS Network (Bitcoin/Solana bridge with BTCFi positioning) — emerging 
       BTCFi cohort member
  
  IF any cohort member announces shutdown / pivot away from BTCFi / TVL 
  collapse > 50% / major governance failure / project-level shutdown:
    1. Escalate to Critical (BTCFi competitor cohort failure event)
    2. Cite in cross-product Substack narrative (BTCFi survivorship validates 
       GOAT's BitVM2 + zkRollup + ecosystem-funded approach)
    3. Reinforce F12 contrarian-defensible for GOAT in M6 expansion grant 
       narrative
  
  IF Bitcoin DeFi TVL aggregate (DefiLlama) drops > 10% week-over-week:
    Escalate to Critical (BTCFi macro deterioration); cite as M6 expansion 
    grant rationale.
  
  EXAMPLE FROM JUN 24-26:
    BotanIX shutdown Jun 24-25 (cointelegraph + kucoin) is first major 
    Bitcoin-aligned execution chain failure of 2026. Escalated to Critical. 
    F12 contrarian-defensible for GOAT strengthens further. M6 pipeline 
    weighted EV up $10K (Jun 25 $250-310K → Jun 26 $260-320K).

## SUCCESS CRITERIA (UPDATED v3.1)

The briefing is valid if v3 criteria + the following:
1. ★ NEW v3.1: Q3 metrics include BotanIX days-since-shutdown + Bitcoin DeFi 
   TVL aggregate + BTCFi competitor cohort members named + Stacks Endowment 
   Q2 days-to-funding-decisions + GOATED days-since-ATL + recovery trajectory
2. ★ NEW v3.1: Rule #4 (trigger source documentation) executed every run 
   (in-cadence + ad-hoc)
3. ★ NEW v3.1: Rule #5 (BTCFi competitor cohort failure tracker) sweep 
   completed weekly Sunday OR daily if cohort member signals active
4. ★ NEW v3.1: BTCFi competitor cohort surfaces checked when due

## OPERATIONAL NOTES (UPDATED v3.1)

[Inherited from v3 unchanged.]

★ NEW v3.1:
- DO document trigger source for every briefing (Rule #4)
- DO check 7 BTCFi competitor cohort surfaces weekly Sunday + escalate any 
  shutdown / pivot / TVL collapse > 50% to Critical (Rule #5)
- DO track Stacks Endowment Q2 Jul 1 funding decisions ad-hoc trigger
- DO track Bitlayer specifically as most-direct GOAT BitVM2 competitor
- DO track GOATED ATL recovery trajectory daily (Jun 22 $0.01328 baseline; 
  recover or fall)

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md
Index file (append + Rule #2 honest-skip rows): /Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md
```

## Why these fixes

### Fix 1 — Rule #4 Cadence trigger source documentation codification

XRPL v3.4 has this rule; GOAT v3 doesn't. Today's run (Fri Jun 26 in-cadence) documented trigger source manually in preamble but not formalized. Rule #4 codification ensures every briefing (in-cadence + ad-hoc) carries audit-trail metadata. Mirrors XRPL pattern.

**Cost:** 0h (codification only).
**Catches:** Silent cron skips + ad-hoc overuse + cadence-discipline drift over multi-month horizon.

### Fix 2 — Rule #5 BTCFi competitor cohort failure tracker (the major v3.1 addition)

Today's BotanIX shutdown (Jun 24-25) is **the first major Bitcoin-aligned execution chain failure of 2026** — a structural validation moment for GOAT's BitVM2 + zkRollup + ecosystem-funded approach over Bitcoin-sidechain approach. Rule #5 mirrors XRPL v3.3 Rule #9 XRPL-DeFi-cohort pattern with 7-member BTCFi cohort.

The cohort:
1. **BotanIX** (Bitcoin L2 / RGB++) — already-failed; T0 = Jun 24-25
2. **Stacks** (Bitcoin sidechain) — long-standing competitor; healthy
3. **Babylon Labs** (Bitcoin restaking) — adjacent BTCFi
4. **Bitlayer** (Bitcoin L2 / BitVM2-adjacent) — **most direct GOAT competitor** (both are BitVM2 approaches)
5. **Sovryn** (Bitcoin DeFi on RSK) — long-standing; declining TVL
6. **Mintlayer** (Bitcoin sidechain DeFi) — sidechain-based; BotanIX-adjacent failure-risk
7. **ZEUS Network** (Bitcoin/Solana bridge with BTCFi positioning) — emerging cohort member

**Cost:** +9 surface URLs (free) + 1 weekly Sunday sub-prompt + 1 calendar-triggered Stacks Endowment Q2 sub-prompt + 5 Q3 metrics.
**Catches:** Future BTCFi competitor cohort failures + competitive grants + cohort TVL trajectories. Validates F12 contrarian-defensible for GOAT continuously.

### Fix 3 — Stacks Endowment Q2 funding decisions calendar trigger

Stacks Q2 Bitcoin Builder Grants deadline Jun 26 (TODAY) + funding decisions Jul 1 (T-5). Calendar-triggered sub-prompt (T-3 / T-1 / T0 / T+1 / T+7) ensures Stacks Q2 funding announcement caught within 24h. Surfaces ≥1 new competitive Bitcoin agent project for cohort intelligence.

**Cost:** +1 calendar-triggered sub-prompt (~30 sec).
**Catches:** Stacks Q2 funding announcement + winners list + new competitive projects for cross-check vs GOAT Builder Grants Program.

## Adoption plan

| Date | Action |
|---|---|
| **Sun Jun 28** | Weekly catch-up runs on v3 (last v3 run before v3.1 effective Mon Jun 29). |
| **Mon Jun 29** | First v3.1-prompt run (in-cadence Mon). Test NEW Rule #4 + Rule #5 + 9 NEW BTCFi competitor cohort surfaces + 2 NEW sub-prompts (Sunday cohort + Monday competitive grants). |
| **Wed Jul 1** | DTCC T0 (cross-product) + **Stacks Endowment Q2 funding decisions T0** — first v3.1 calendar-triggered Stacks Q2 sub-prompt firing. Expected: ≥1 new Stacks-funded Bitcoin agent project surface. |
| **Sun Jul 5** | First v3.1 weekly Sunday Rule #5 BTCFi competitor cohort sweep. |
| **Mon Jul 6** | First v3.1 weekly Monday BTCFi competitive grants tracker + first-Mon Coinbase Payments API expansion sub-prompt. |
| **Sun Jul 27** | Day-30 v3.1 retro vs v3 baseline. If v3.1 effectiveness ≥ v3 baseline, lock; else iterate to v3.2. |

## Comparison vs prior prompt patches

This is the **11th prompt patch** in the workspace (9 XRPL + 1 Flare + **2 GOAT now**):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| GOAT v2 (Jun 19) | – | +6 / -2 | +3 mandatory | – |
| GOAT v3 (Jun 25) | – | +6 (GOAT Prime + On-Chain Ambassador + Gift Cards + Coinbase Dev docs + Coinbase blog) | +1 mandatory daily + 2 weekly Sunday + 1 calendar T+N + 1 monthly first-Mon | +3 (Rule #1 + Rule #2 + Rule #3) → 3 total |
| **GOAT v3.1 (this file)** | – | **+9** (Stacks + Babylon + Bitlayer + Sovryn + ZEUS + Mintlayer + DefiLlama Bitcoin = 6 X handles + 6 websites + 1 DefiLlama URL) | **+2 (1 weekly Sunday Rule #5 + 1 weekly Monday competitive grants) + 1 calendar-triggered (Stacks Q2 Jul 1)** | **+2 (Rule #4 + Rule #5) → 5 total** |

GOAT v3.1 brings the prompt to 5 calibration rules + 27 surfaces. Cumulative GOAT surface count is now **27 surfaces** (up from 18 in v3; up from 12 in v2; up from 8 in v1).

## Comparison: what GOAT v3.1 catches that v3 missed

| Today's signal | Caught by v3? | Caught by v3.1? |
|---|---|---|
| BotanIX shutdown Jun 24-25 (Bitcoin DeFi competitor failure) | ⚠️ partial (via general Bitcoin DeFi TVL query) | ✅ explicit via 7-member BTCFi competitor cohort + Rule #5 weekly Sunday tracker + escalation rule |
| Stacks Endowment Q2 Bitcoin Builder Grants deadline Jun 26 / Jul 1 decisions | ⚠️ partial (via general GOAT Builder Grants query) | ✅ explicit via Stacks Endowment surface + weekly Monday competitive grants tracker + calendar-triggered sub-prompt |
| Bitlayer (most direct GOAT BitVM2 competitor) status | ❌ not tracked | ✅ explicit canonical surface + Rule #5 cohort tracker |
| Cadence trigger source for in-cadence vs ad-hoc audit | ⚠️ documented in preamble but not formalized | ✅ Rule #4 codification |
| GOATED ATL Jun 22 + recovery trajectory daily tracking | ⚠️ datapoint captured but not formalized | ✅ Q3 metric refinement + daily delta tracking |

**5 of 5 today's gaps closed by v3.1.**

## Backward compatibility

v3 prompt stays in `2026-06-25/PROMPT-UPGRADE-2026-06-25.md` for reference. v3.1 is a strict superset. Old briefings (Jun 14-26) stay unchanged. v3.1 only affects future runs Mon Jun 29 onward. Sun Jun 28 weekly catch-up still runs on v3.

## Honest open items (deferred to v3.2 or v4)

1. X auth gap (sustained — v4 candidate; direct Twitter API would catch handle activity better than web_search)
2. Discord activity (v4 candidate)
3. APAC builder funnel cohort tracking (v4 candidate)
4. GOAT Prime cohort selection criteria + member list (v3.2 candidate post-first-cohort-cycle)
5. On-chain BTCFi-specific metrics surface (BitVM2 V3 testnet activity + Reese mainnet TPS + FBTC/wBTC L2 balance trackers) — currently zero on-chain metric tracking in v3.1. v3.2 candidate.
6. ★ NEW v3.1 deferred: **BTCFi competitor cohort expansion** — if cohort grows beyond 7 to ≥10 members, OR if non-Bitcoin-aligned chains start positioning as Bitcoin-DeFi-alternatives (Solana BTCFi, Sui BTCFi, etc.), formalize as Rule #6 (Cross-chain-Bitcoin-DeFi cohort). v3.2 candidate.
7. ★ NEW v3.1 deferred: **n-payment src/goat/ module update tracker** — when Pham ships v0.30 Coinbase Payments API interop adapter, formalize as Rule #7 (n-payment GOAT module deployment tracker). v3.3 candidate.

## End of patch.
