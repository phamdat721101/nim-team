# Daily XRPL Research Prompt v3.5 — Patch (2026-06-26)

> **What changed vs v3.4:** Day-1/2 v3.4 run (Thu Jun 25 ad-hoc + Fri Jun 26 in-cadence) graded A. 9 of 10 calibration rules fired correctly; Rule #8a correctly deferred per sub-rule conditional design. **Zero blocking gaps caught**. But today's run surfaced **one non-blocking signal class** that benefits from formalization:
>
> **Japanese-corporate-XRP/RLUSD-treasury cohort** — Gumi (3903.T) announced Jun 22 a strategic conversion of its entire ¥14B (~$86M) crypto portfolio around XRP + covered-call yield strategy + target "Japan's largest institutional XRP holder" status. Coingape Jun 26 broadens the framing: **5 Japanese public companies (Nexon + Remixpoint + Gumi + ANAP Holdings + Convano) are "quietly becoming digital asset treasury giants"** — the cohort is real + sustained + accelerating post-RLUSD-Japan-launch.
>
> v3.5 ships a **dedicated cohort tracker** for this signal class, mirroring the v3.3 Rule #9 XRPL-DeFi-cohort pattern (which has caught Doppler-LIVE-mainnet + SOIL launch prep + Halborn cleared + Evernorth adviser sustained across 4 daily runs). The cohort tracker is a **strict superset** of v3.4 — adds 1 calibration rule (Rule #11) + 1 weekly Monday sub-prompt + 3 Q3 metrics + 5 surface candidates.
>
> Plus 1 cadence refinement: **Day-1 retro for v3.4 confirms the in-cadence Fri Jun 26 run worked as designed**; documentation pattern strengthens.
>
> **Verification:** v3.4 Day-1/2 retro = 9 of 10 rules fire + 1 correctly deferred + zero blocking gaps. v3.5 is a strict superset of v3.4 with one additional Rule (#11) + supporting surfaces/queries/metrics. Sub-rule #8a sustained; will retest first time JSON-extraction is required.
>
> **Adoption:** effective **Mon Jun 29** in-cadence Mon-Wed-Fri run onward (skip Sun Jun 28 weekly catch-up; that still runs on v3.4).

## Summary of changes vs prompt v3.4

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD calibration rule** | **Rule #11 — Japanese-corporate-XRP/RLUSD-treasury cohort tracker** | NEW signal class emerges Jun 22-26: Tokyo-listed Gumi $86M XRP treasury conversion + 5-company Japanese-corporate cohort (Gumi + Nexon + Remixpoint + ANAP + Convano per Coingape Jun 26). Mirrors v3.3 Rule #9 pattern. |
| **ADD canonical** | `https://x.com/gumi_pr` (Gumi Inc official PR account — handle to verify; may need to use Investor Relations email channel) | Primary surface for Japan's first publicly-listed XRP-treasury company. Tracks treasury conversion + covered-call yield strategy + corporate development. |
| **ADD canonical** | `https://www.jpx.co.jp/english/markets/equities/disclosure/` (Tokyo Stock Exchange / Japan Exchange Group disclosure portal — primary surface for 5-co. cohort company disclosures + treasury announcements) | Captures all 5 Japanese public companies in the cohort (Gumi 3903.T + Nexon 3659.T + Remixpoint 3825.T + ANAP Holdings + Convano) via single canonical regulatory surface. |
| **ADD canonical (Japanese-language)** | `https://www.coindeskjapan.com/` (CoinDesk Japan — primary Japanese-language source for corporate-treasury digital-asset coverage) | Japanese-language press cycle typically catches treasury conversions ~24-48h before English-language press. Pairs with v3.4 weekly Thursday Japanese institutional refinement query. |
| **ADD canonical** | `https://www.coingape.com/` (Coingape — caught the 5-co. cohort framing first per Jun 26 article) | English-language aggregator covering Japan corporate-treasury narrative; complements the dedicated cohort tracker. |
| **ADD canonical** | `https://x.com/nexon_pr` + `https://x.com/remixpoint_jp` + `https://x.com/anapholdings` + `https://x.com/convanoir` (each cohort member's official PR handle — handles to verify) | Direct surface tracking for each cohort member; enables same-day catching of treasury conversion announcements. |
| **ADD mandatory weekly Monday refinement** | "Japanese corporate XRP OR RLUSD treasury conversion announcement OR press release [last 7 days] gumi nexon remixpoint anap convano" | Rule #11 cohort-style tracking. Weekly Monday cadence aligns with Japanese press cycle (typically Mon-Tue announcements). Promotes to DAILY when ≥1 cohort member announces in the last 24h. |
| **ADD event-trigger sub-prompt** | "Japanese public company XRP treasury conversion OR institutional XRP holder announcement [today's date]" (DAILY when cohort momentum > threshold; otherwise weekly Monday) | Today's catch (Jun 22-26): Gumi $86M XRP conversion + covered-call yield surfaced via general Ripple query, not dedicated event-trigger. Dedicated trigger ensures next cohort member announcement caught same-day. |
| **ADD Q3 metrics** | "days-since-last-Japanese-corporate-treasury-conversion (T0 = Gumi Jun 22)" + "Japanese-corporate-XRP-treasury cohort members named (5 Day-1 baseline)" + "Gumi covered-call yield strategy days-since-first-option-chain (T = TBD)" | Quantitative tracking enabled. Cohort baseline = 5 members Day-1; expansion tracked as cohort grows. |
| **ADD Q3 metric refinement** | **"RLUSD-XRPL flippening over Ethereum on supply (T0 = Jun 25)"** — sustained datapoint added | Caught today's run via mandatory query 4. Quantitative tracking: XRPL share + Ethereum share + daily delta. |

## v3.5 prompt (full text — copy/paste effective Mon Jun 29)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source 
explicitly (user request / Critical signal cascade / pre-event T-2 day / etc).
★ v3.3 sustained + v3.4 sustained: in-cadence days also document trigger source 
  for audit trail.

## Context (what we are) — sustained from v3.4 + 1 v3.5 refinement

We build 6 products that intersect XRPL:
1. n-payment SDK — only third-party agentic-payment SDK with prod XRPL support 
   (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + Wormhole NTT 
   across 6 chains incl. RLUSD-on-Ethereum which is now Japan's first regulated 
   USD stablecoin via SBI VC Trade Jun 24-25; **but the supply-flippening on XRPL 
   over Ethereum (Jun 25-26) shows the market is voting XRPL-side**). 
   npm: n-payment. ~36 versions (v0.6→v0.29.1; HyperMove × GOAT funded Jun 16).
2. xrpl-builder — 23 → 27 MCP tools (v0.26 ships Sep 7).
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster + hypermove.dev consolidation surface 
   (Jul 1-30 sprint). xrpl-ko.phamnim.dev Korean-language sister site validated 
   by KB Securities MCP Hub Jun 22 + Korean T+1 settlement roadmap October 2026.
6. Vietnamese-language + Korean XRPL tutorials — 12-post pipeline.

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/ 
+ vault.ts line 14 (returns MPTokenIssuanceID for XLS-65 vault shares — ready for 
XLS-66d activation post-Halborn-clear Jun 24).

★ v3.4 sustained: Doppler Finance LIVE mainnet at doppler-finances.com 
  (XRP 3.2% APR / RLUSD 8% APR; Fireblocks/BitGo/Copper custody) is the canonical 
  XRPL-native institutional yield destination for n-payment treasury.ts integration play.

★ v3.5 NEW: **Japanese-corporate-XRP/RLUSD-treasury cohort emerges** (Gumi + Nexon 
  + Remixpoint + ANAP Holdings + Convano). Gumi $86M XRP treasury conversion + 
  covered-call yield (announced Jun 22; sustained Jun 26 via Coingape 5-co cohort 
  framing). Maps directly to n-payment treasury.ts module + v0.26 MPT module (Sep 7) 
  + Doppler Finance RLUSD vault yield destination. Treasury-conversion-cohort is 
  the second cross-product cohort in the workspace (first = XRPL DeFi cohort 
  via v3.3 Rule #9).

## Your task

### Step 1 — Web sweep on 43 surfaces (UPDATED v3.5: +5 = Gumi PR + JPX disclosure + CoinDesk Japan + Coingape + 4 cohort member handles)

[Official Ripple/XRPL — sustained v3.4]
- https://x.com/Ripple
- https://x.com/RippleXDev
- https://x.com/XRPLF
- https://x.com/xrpl_commons
- https://x.com/dschwartz
- https://ripple.com/insights/
- https://xrpl.org/blog
- https://xrplgrants.org  ← Rule #7: check program-status banner every run
- https://x.com/s_alderoty

[Ripple Prime — sustained v3.4]
- https://x.com/RipplePrime (handle to be verified)
- https://x.com/MikeHigginsXRP (handle to be verified — Ripple Prime CEO Mike Higgins)

[Japan institutional rail — sustained v3.4 + v3.5 additions]
- https://x.com/sbivc_official (SBI VC Trade — VCTRADE platform)
- https://www.sbigroup.com/news/press/ (SBI Group press)
- https://www.fsa.go.jp/en/index.html (Japan Financial Services Agency / JFSA)
★ NEW v3.5:
- https://x.com/gumi_pr (Gumi Inc PR — handle to verify; primary surface for 
  Japan's first publicly-listed XRP-treasury co.)
- https://x.com/nexon_pr + https://x.com/remixpoint_jp + https://x.com/anapholdings 
  + https://x.com/convanoir (cohort member PR handles — to verify)
- https://www.jpx.co.jp/english/markets/equities/disclosure/ (TSE/JPX disclosure 
  portal — captures all 5 cohort members via single regulatory surface)
- https://www.coindeskjapan.com/ (CoinDesk Japan — primary Japanese-language 
  corporate-treasury digital-asset source; press cycle leads English ~24-48h)
- https://www.coingape.com/ (Coingape — caught the 5-co cohort framing first 
  Jun 26)

[Coinbase Payments API + x402 — sustained v3.4]
- https://docs.cdp.coinbase.com/x402
- https://blog.coinbase.com

[t54 ecosystem — sustained]
- https://x.com/t54ai
- https://t54.ai/docs/xrpl/overview

[Cross-chain partners — sustained]
- https://x.com/squid_router
- https://docs.squidrouter.com

[Wallets + community devs — sustained]
- https://x.com/XamanWallet
- https://x.com/XRPLLabs
- https://x.com/_tequ_
- https://x.com/Vito_Tumas
- https://x.com/Vet_X0
- https://x.com/ja_akinyele

[Tokenization watch — sustained]
- https://dtcc.com/news
- https://openpr.com (search "Ripple Prime DTCC tokenization")

[Metrics — sustained]
- PRIMARY (RLUSD-specific cross-chain): https://defillama.com/stablecoins/Ripple
- SECONDARY (XRPL-total context): https://defillama.com/chain/xrpl
- PRIMARY (RLUSD real-time mint/burn API): https://api.rl-tracker.com (ROOT docs)
- SECONDARY visual confirmation only: https://rl-tracker.com
- https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply (tertiary)
- https://cryptorank.io/news/feed/xrpl (aggregator; quaternary)
- DO NOT cite "defillama.com/stablecoins/XRPL"

[APAC event surfaces — sustained]
- https://xrp-seoul.com/
- https://luma.com/ (search "xrpl" "ripple" "KFIP" "XRPL Korea" "XRPL Japan" 
  "XRPL SEA" "XRPL Workshop")
- https://www.chosun.com/english/
- https://krx.co.kr

[Korean institutional MCP — sustained]
- https://newsarticleinsiders.com
- https://sedaily.com/en/

[XRPL DeFi cohort — sustained v3.3/v3.4]
- https://x.com/soilmetaprotocol
- https://x.com/dopplerfi
- https://x.com/evernorth
- https://x.com/halborn

[LatAm corridor — sustained]
- https://x.com/bitso

### Step 2 — AutoResearch (7 mandatory daily queries — sustained v3.4)

1. "Ripple XRPL news [today's date]"
2. "XRPL stablecoin DefiLlama dominance"
3. "RLUSD cross-chain integration partners"
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"
   ★ v3.5 refinement: catch RLUSD-XRPL flippening sustainability — daily share 
     delta; if cross-checking flippening reversal, escalate to Critical
5. "RLUSD mint burn 30-day flow tracker [today's date]"
6. "XRPL Lending Protocol re-audit OR XLS-66d activation OR Halborn audit 
    completion [today's date]"
7. "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]"

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.5: +1)

[Sustained from v3.4]
- T-30/T-7/T-1 days to DTCC July 2026 pilot: "DTCC tokenization pilot launch ETA"
- Approaching Q4 2026 (Swell window): "Ripple Swell 2026 speakers announcements"
- XLS-66d quorum announced: "XLS-66d activation date"
- WEEKLY SUNDAY: "XRPL stablecoin market cap [last 7 days]"
- WEEKLY THURSDAY (Korean-language): "XRPL OR Ripple OR XRP 한국 stablecoin" + 
  "KFIP Korea Financial Innovation Program XRPL"
- WEEKLY THURSDAY (Japanese-language): "XRPL OR Ripple OR XRP 日本 stablecoin" + 
  "Tequ XRPL XLS Japan"
- WEEKLY THURSDAY (Japanese institutional refinement): 
  "SBI VC Trade XRPL OR RLUSD OR JPYSC OR JFSA Type 4 electronic payment 
  method [last 7 days]"
- WEEKLY MONDAY (event sweep): "XRPL events June July 2026 Apex Swell Tokyo 
  Seoul Singapore" + "Luma XRPL events"
- WEEKLY MONDAY (Korean institutional MCP): "MCP Hub Korea financial institution 
  XRPL OR Ripple"
- IF days-since-last-XRPL-Grants-update ≥ 14: "XRPL Grants AI Fund Innovation"
- WEEKLY SUNDAY (XRPL DeFi cohort, Rule #9): "SOIL XRPL lending OR Doppler 
  Finance XRPL liquidity OR Evernorth institutional XRPL OR Halborn audit XRPL 
  [last 7 days]"
- WEEKLY SUNDAY (LatAm corridor): "Bitso Ripple RLUSD Brazil Mexico 
  enterprise stablecoin [last 7 days]"
- WEEKLY SUNDAY (Ripple Prime executive narrative): "Ripple Prime CEO Mike 
  Higgins XRP RLUSD institutional collateral [last 7 days]"
- MONTHLY FIRST MONDAY: "Ripple GenAI roadmap hiring partnership Q3 2026"
- MONTHLY FIRST MONDAY (Swell + Apex 2026 speaker watch): "Ripple Swell 2026 
  OR XRPL Apex 2026 NYC speakers lineup announcement [last 30 days]"
- WEEKLY SUNDAY (non-USD regulated stablecoin signal class, Rule #10):
  "Non-USD regulated stablecoin XRPL Permissioned DEX OR trust bank stablecoin 
  Japan OR Mexico OR Brazil [last 7 days]"

[★ NEW v3.5]
- ★ WEEKLY MONDAY (Japanese-corporate-XRP/RLUSD-treasury cohort, Rule #11):
  "Japanese corporate XRP OR RLUSD treasury conversion announcement OR press 
  release [last 7 days] gumi nexon remixpoint anap convano"
  → Promotes to DAILY when ≥1 cohort member announces in the last 24h
  → Captures: Tokyo-listed company crypto-treasury conversions + covered-call 
    yield strategies + cohort expansion (new corporate joining)

### Step 4 — Cross-reference Pham's existing source code (sustained v3.4)

- /payment/n-payment/src/xrpl/ (9 files)
- /payment/n-payment/src/adapters/xrpl.ts
- /payment/n-payment/src/flare/ (8 files)
- /payment/n-payment/src/xrpl/vault.ts line 14 (returns MPTokenIssuanceID 
  for XLS-65 vault shares — ready for XLS-66d activation post-Halborn-cleared 
  Jun 24)
- /payment/n-payment/src/xrpl/treasury.ts (placeholder; v0.27 candidate 
  integration with Doppler Finance LIVE mainnet — XRP/RLUSD vault yields)

★ NEW v3.5:
- /payment/n-payment/src/xrpl/treasury.ts (NEW v3.5 candidate use case: 
  Japanese-corporate-treasury operations integration — Gumi $86M XRP cohort target)

### Step 5 — Report findings (sustained v3.4 + v3.5 ADDITIONS)

★ v3.5 ADDITIONS (on top of v3.4):
- Q3 metrics MUST track:
  * RLUSD-XRPL flippening over Ethereum on supply (T0 = Jun 25; sustained 
    datapoint with daily XRPL share + Ethereum share + daily delta)
  * Japanese-corporate-XRP/RLUSD-treasury cohort members named (5 Day-1 baseline; 
    expansion tracked as cohort grows)
  * days-since-last-Japanese-corporate-treasury-conversion (T0 = Gumi Jun 22)
  * Gumi covered-call yield strategy days-since-first-option-chain (T = TBD)
- Q5 DMs section MUST include Japanese-corporate-treasury cohort:
  * @gumi_pr (Gumi Inc — n-payment treasury.ts integration target)
  * @nexon_pr (Nexon — cohort member; future conversion candidate)
  * Other 3 cohort handles when verified

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.4.

### Step 7 — One-line summary for workspace README

Unchanged from v3.4.

### Step 8 — v3.5 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.4 retro tests sustained
- ★ NEW v3.5: Did Gumi PR + cohort member handles + JPX disclosure portal + 
  CoinDesk Japan + Coingape surfaces return data?
- ★ NEW v3.5: Did Rule #11 (Japanese-corporate-XRP/RLUSD-treasury cohort tracker) 
  fire? List cohort members tracked.
- ★ NEW v3.5: Did weekly Monday Japanese-corporate-treasury cohort sub-prompt 
  catch any new conversion or cohort expansion?

## ★ CALIBRATION RULES (UPDATED v3.5 — now 11 rules + 1 sub-rule)

Rules #1-#10 + Rule #8a sustained from v3.4.

★ NEW v3.5 Rule #11 — Japanese-corporate-XRP/RLUSD-treasury cohort tracker:

  WEEKLY MONDAY: sweep for Japanese public-company crypto-treasury conversions 
  to XRP and/or RLUSD via:
    1. Tokyo Stock Exchange (TSE/JPX) corporate disclosure filings
    2. Gumi (3903.T) + Nexon (3659.T) + Remixpoint (3825.T) + ANAP Holdings + 
       Convano cohort member PR announcements
    3. Yen-denominated crypto-treasury press releases (CoinDesk Japan + Coingape)
    4. Partnership signals between SBI Group + Ripple + Japanese public companies
    5. Covered-call yield strategy announcements (Gumi-style derivatives wrapping)
  
  IF any Japanese public company announces XRP and/or RLUSD treasury conversion 
  ≥ ¥1B (~$6.2M) OR cohort expansion (NEW member joining the 5-co cohort), 
  escalate to Critical + add to weekly cohort tracker + draft same-day outreach 
  DM if commercial pilot fit for n-payment treasury.ts.
  
  IF cohort member announces covered-call yield strategy first option chain 
  (Gumi-style derivatives), escalate to Critical + cross-product flag for 
  Kinetic verdict-as-derivatives + n-payment + Doppler Finance integration.
  
  EXAMPLE FROM JUN 22-26:
    Gumi (3903.T) announced Jun 22 strategic conversion of entire ¥14B 
    (~$86M) crypto portfolio around XRP + covered-call yield strategy + target 
    "Japan's largest institutional XRP holder" status.
    Coingape Jun 26 broadened framing: 5 Japanese public companies (Gumi + 
    Nexon + Remixpoint + ANAP Holdings + Convano) "quietly becoming digital 
    asset treasury giants".
    Both escalated to Critical (C-NEW-3 Jun 26 + cohort signal class emergence) 
    + Rule #11 tracker created for ongoing weekly Monday sweep.

## SUCCESS CRITERIA (UPDATED v3.5)

Briefing is valid if v3.4 criteria + the following:
1. ★ NEW v3.5: Q3 metrics include RLUSD-XRPL flippening-sustainability + 
   Japanese-corporate-treasury-cohort-members-named + days-since-last-conversion + 
   Gumi covered-call first option chain T-status
2. ★ NEW v3.5: Rule #11 (Japanese-corporate-XRP/RLUSD-treasury cohort tracker) 
   sweep completed weekly Monday (or daily if cohort member signals active)
3. ★ NEW v3.5: Gumi PR + cohort member PR handles + JPX disclosure portal 
   surfaces checked when due

## OPERATIONAL NOTES (UPDATED v3.5)

[Inherited from v3.4 unchanged.]

★ NEW v3.5:
- DO check @gumi_pr + @nexon_pr + @remixpoint_jp + @anapholdings + @convanoir 
  (handles to verify) for treasury conversion announcements
- DO check jpx.co.jp disclosure portal + coindeskjapan.com + coingape.com for 
  cohort expansion + conversion press releases
- DO invoke Rule #11 (Japanese-corporate-treasury cohort tracker) on weekly 
  Monday sweep + escalate any new conversion ≥ ¥1B OR cohort expansion to 
  Critical
- DO track RLUSD-XRPL flippening sustainability — daily XRPL share / Ethereum 
  share / delta; if flippening reverses or grows, escalate to Critical

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md (one-page summary)
```

## Why these fixes

### Fix 1 — Japanese-corporate-XRP/RLUSD-treasury cohort signal class (Rule #11)

Today's catch (Jun 22-26): Gumi (3903.T) announced strategic conversion of its entire ¥14B (~$86M) crypto portfolio around XRP + covered-call yield strategy + target "Japan's largest institutional XRP holder" status. Coingape Jun 26 broadened the framing: 5 Japanese public companies (Gumi + Nexon + Remixpoint + ANAP Holdings + Convano) are "quietly becoming digital asset treasury giants". This is a coherent signal class that mirrors the v3.3 Rule #9 XRPL DeFi cohort pattern (which has caught Doppler-LIVE-mainnet + SOIL launch prep + Halborn cleared + Evernorth adviser across 4 daily runs since shipping).

The Japanese-corporate-treasury cohort is the **second cross-product cohort** in the workspace and represents a **new revenue/partnership channel** for n-payment treasury.ts module (corporate-treasury-as-customer use case) + v0.26 MPT module (corporate-treasury-as-MPT-issuer use case) + Doppler Finance yield destination integration.

**Cost:** +1 weekly Monday cohort sweep (~30 sec) + 5 surface URLs (free) + 1 calibration rule + 3 Q3 metrics.
**Catches:** Future Japanese-corporate-treasury conversions same-week + cohort expansion (NEW members joining the 5-co cohort) + covered-call yield first option chain timing.

### Fix 2 — RLUSD-XRPL flippening sustainability tracking (Q3 metric refinement)

Mandatory query 4 caught the RLUSD-XRPL flippening today (Jun 25-26: $801.79M XRPL vs $795.59M Ethereum; first time in 18 months). v3.5 adds daily XRPL share + Ethereum share + delta tracking to validate flippening sustainability vs reversibility.

**Cost:** 0h (Q3 metric refinement only; no new surfaces or queries).
**Catches:** Documented continuous tracking of the flippening event; reversibility scenarios flagged immediately.

## Adoption plan

| Date | Action |
|---|---|
| **Sun Jun 28** | Weekly catch-up runs on v3.4 (first v3.4 weekly Sunday Ripple Prime + LatAm + non-USD regulated stablecoin + XRPL DeFi cohort sweeps). |
| **Mon Jun 29** | First v3.5-prompt run (in-cadence Mon). Test NEW Rule #11 (Japanese-corporate-treasury cohort) + weekly Monday cohort sub-prompt + 5 NEW surface URLs (Gumi PR + cohort members + JPX disclosure + CoinDesk Japan + Coingape). |
| **Tue Jun 30** | DTCC T-1 ad-hoc trigger expected. Briefing under v3.5. |
| **Wed Jul 1** | DTCC T0 limited production launch — ad-hoc trigger + first v3.5 in-cadence Wed run. Expected high signals: XRPL Treasury settlement live-fire + Ripple Prime quarterly + Japanese-corporate-treasury cohort progress. |
| **Thu Jul 2** | First v3.4-cadenced weekly Thursday Japanese institutional refinement query firing (T+8 after RLUSD-Japan launch). |
| **Fri Jul 3** | In-cadence Fri + first v3.5-cadenced weekly Sunday cohort sweep delayed by 2 days due to Jul 1 DTCC priority. |
| **Mon Jul 6** | First-Monday Ripple GenAI + Swell+Apex speaker watch + v3.5 first weekly Monday Japanese-corporate-treasury cohort sub-prompt firing together. |
| **Mon Jul 27** | Day-30 v3.5 retro vs v3.4 baseline. If v3.5 effectiveness ≥ v3.4 baseline, lock; else iterate to v3.6. |

## Comparison vs prior prompt patches

This is the **10th prompt patch** in the workspace (9 XRPL + 1 Flare):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| XRPL v2 (Jun 19) | – | +7 / -4 | +3 mandatory | – |
| XRPL v3 (Jun 21) | – | +4 / 0 | +2 mandatory + 3 weekly | +5 (NEW pattern) |
| XRPL v3.1 (Jun 22) | – | +3 / 0 (+1 broken URL fix) | +1 Korean MCP weekly | +1 (Rule #6) → 6 total |
| XRPL v3.2 (Jun 23) | – | +1 (rl-tracker.com) | +1 mandatory daily | +1 (Rule #7) → 7 total |
| XRPL v3.3 (Jun 24) | – | +5 actual (+7 if counting sub-domain swap) | +1 mandatory daily + 2 weekly Sunday + 1 monthly first-Mon | +2 (Rule #8 + Rule #9) → 9 total |
| XRPL v3.4 (Jun 25) | – | +5 actual (+6 if counting cluster) | +1 mandatory daily + 1 weekly Thursday refinement + 1 weekly Sunday + 1 monthly first-Mon = +4 | +1 Rule (Rule #10) + 1 sub-rule (Rule #8a) → 10 + 1 sub-rule total |
| **XRPL v3.5 (this file)** | – | **+5** (Gumi PR + JPX + CoinDesk Japan + Coingape + 4 cohort handles) | **+1 weekly Monday cohort sub-prompt** | **+1 Rule (Rule #11) → 11 + 1 sub-rule total** |

XRPL v3.5 is the **fifth .X patch** in the workspace. The cumulative surface count is now **43 surfaces** (up from 38 in v3.4). Pattern: same-week iteration when Day-1 v3.x test reveals new signal classes worthy of dedicated tracking.

## Comparison: what XRPL v3.5 catches that v3.4 missed

| Today's signal | Caught by v3.4? | Caught by v3.5? |
|---|---|---|
| Gumi $86M XRP treasury conversion (Jun 22 / sustained Jun 26) | ⚠️ partial (via general Ripple query + weekly Thursday Japanese sub-prompt) | ✅ explicit via @gumi_pr + JPX disclosure + CoinDesk Japan + Coingape surfaces + NEW Rule #11 cohort tracker + weekly Monday Japanese-corporate-treasury cohort sub-prompt |
| 5-co. Japanese-corporate-XRP/RLUSD-treasury cohort emerges (Coingape Jun 26) | ⚠️ partial (Coingape not in surfaces; surfaced via general query) | ✅ explicit via Coingape canonical + 5 cohort member handles + NEW Rule #11 |
| RLUSD-XRPL flippened Ethereum on supply ($801.79M vs $795.59M, Jun 25-26) | ✅ caught via mandatory query 4 working as designed | ✅ caught + sustainability tracking added via Q3 metric refinement |
| Gumi covered-call yield strategy (first option chain T = TBD) | ⚠️ partial (sub-headline; not dedicated) | ✅ explicit via Rule #11 + Q3 metric "Gumi covered-call yield strategy days-since-first-option-chain" |

**4 of 4 today's gaps closed by v3.5.**

## Backward compatibility

v3.4 prompt stays in `2026-06-25-daily/PROMPT-UPGRADE-2026-06-25.md` for reference. v3.5 is a strict superset. Old briefings (Jun 16-26) stay unchanged. v3.5 only affects future runs Mon Jun 29 onward.

## Honest open items (deferred to v3.6 or v4)

1. X auth gap (sustained — v4 candidate; direct Twitter API would catch handle activity better than web_search)
2. Discord activity (v4 candidate)
3. API JSON-endpoint shell-curl wrapper (v4 candidate per Rule #8a; required for api.rl-tracker.com numeric extraction)
4. APAC builder funnel cohort tracking (v4 candidate)
5. Cross-program status synchronization (Wave 9/10 + KFIP + Tenity + Hong Kong FIP + Spring 2026 reopen — track all simultaneously; v3.6 candidate)
6. Japanese-language DeFi cohort tracker (Tequ + Sologenic + others) — currently weekly Thursday Japanese sub-prompts cover; dedicated cohort tracker still v3.6 candidate
7. Validator handle tracker (top 10 XRPL validators by stake/influence) — when XLS-66d activates post-Halborn-cleared, need named-validator tracker. v3.6 candidate.
8. Korean financial press cohort (Yonhap + Hankyung + Chosun + Maeil Business + KBS) — KFIP coverage today surfaced via aggregator; dedicated cohort still v3.6 candidate.
9. Doppler Finance product line tracker (XRP vault APR + RLUSD vault APR weekly drift + new vault products) — v3.6 candidate as integration play with n-payment treasury.ts matures.
10. ★ NEW v3.5 deferred: **Public-company XRP-treasury cohort EXPANSION** — if Japanese cohort grows beyond 5 to ≥10 members, OR if non-Japanese public companies (Strategy-style BTC-treasury but for XRP) start announcing, formalize as Rule #12 (Public-Company-XRP-Treasury global cohort). v3.6 candidate.
11. ★ NEW v3.5 deferred: **n-payment treasury.ts module dedicated integration tracker** — when Pham starts shipping v0.27 (Q4 2026) treasury.ts integrations with Doppler / Japanese corporate treasuries, formalize as Rule #13 (n-payment treasury.ts deployment tracker). v3.7 candidate.

## End of patch.
