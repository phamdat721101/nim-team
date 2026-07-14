# Daily XRPL Research Prompt v3.4 — Patch (2026-06-25)

> **What changed vs v3.3:** Day 1 v3.3 run (Thu Jun 25, ad-hoc — KFIP DEMO DAY T0 cascade + user invocation) caught the largest single-day stacked-signal day of June 2026, but revealed 6 NEW gaps the v3.3 spec did not fully cover:
>
> 1. **Japan institutional rail signal class missing** — RLUSD-becomes-Japan's-first-regulated-USD-stablecoin via SBI VC Trade + JFSA Type-4 EPM framework (Jun 24-25) was the single largest signal of the day, surfaced via general Ripple query, not dedicated tracking. JPYSC trust-bank yen stablecoin co-launch ($63M-backed) also surfaced same-day, same-class.
> 2. **Ripple Prime as dedicated tracked surface missing** — Mike Higgins quotes (revenue-3x-since-Hidden-Road + "much more to come this year" + RLUSD-as-settlement-and-collateral-asset) are 3 distinct quoteable narratives from the same speaker in 24h. Currently surfaced via aggregator pickup, not dedicated source tracking.
> 3. **Coinbase Payments API expansion event-trigger missing** — Coinbase Agentic Checkout going default across ALL Coinbase Payments APIs (Jun 24, cryptobriefing) is a Critical-class signal that surfaced via the x402 general query, not dedicated event-trigger.
> 4. **Swell + Apex 2026 speaker watch missing as monthly first-Monday sub-prompt** — Adena Friedman (Nasdaq CEO) + Matt Damon (Water.org/RLUSD) speaker lineup surfaced via general query. Deserves dedicated monthly tracking as the event approaches (Oct 27-29 = T+125 days from Jun 25).
> 5. **Rule #8 (JS API fallback) refinement needed for JSON endpoints** — api.rl-tracker.com root docs page IS web_fetchable (returns 5-endpoint spec); JSON endpoints (`/v1/stats?timeframe=24h`, `/v1/supply?network=all&timeframe=30d`) are NOT web_fetchable (`Unsupported content type: application/json`). Numeric extraction needs a curl-style workaround.
> 6. **Non-USD regulated stablecoin signal class missing** — MXNB (Mexican peso, Bitso) on XRPL Permissioned DEX + JPYSC (yen, trust bank model) both surfaced Jun 24-25 as NEW non-USD regulated stablecoin signals. v3.3 LatAm + Japanese surfaces are coverage-only, not a unified signal class.
>
> Plus 1 metric refinement: **Korean T+1 settlement countdown** in v3.3 was incorrectly anchored to Sep 14, 2026 (which is the after-market session start, not T+1 effective date). T+1 full implementation roadmap unveils October 2026 with TBD effective date.
>
> **Verification:** v3.3 Day-1 retro shows 7 of 9 rules fired correctly + 2 correctly skipped per cadence/Rule #7 + 6 NEW gaps caught (all addressed below). v3.4 is a strict superset of v3.3.
>
> **Adoption:** effective **Fri Jun 26** in-cadence Mon-Wed-Fri run onward.

## Summary of changes vs prompt v3.3

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD canonical** | `https://x.com/sbivc_official` (SBI VC Trade — VCTRADE platform; primary surface for RLUSD-Japan availability + JFSA filing trackers) | Today's largest signal: RLUSD becomes Japan's first regulated USD stablecoin via SBI VC Trade Jun 24-25. Surfaced via general Ripple query, not dedicated tracking. SBI VC Trade is now the **canonical Japan institutional XRPL signal surface**. |
| **ADD canonical** | `https://www.sbigroup.com/news/press/` (SBI Group press releases — parent company; tracks broader institutional XRPL/RLUSD/JPYSC announcements) | Same-day-launch coverage: JPYSC trust-bank yen stablecoin ($63M-backed) + RLUSD-Japan + Yoshitaka Kitao Ripple board signal class. |
| **ADD canonical** | `https://www.fsa.go.jp/en/index.html` (Japan Financial Services Agency — JFSA English press; tracks Type-4 Electronic Payment Method approvals + regulatory framework updates) | Japan's regulatory framework for foreign-issued stablecoins (Type 4 EPM) is now the gating layer for institutional XRPL adoption. JFSA approval = institutional milestone trigger. |
| **ADD canonical** | `https://x.com/RipplePrime` + `https://x.com/MikeHigginsXRP` (handles to be verified — Mike Higgins as Ripple Prime CEO) | Higgins gave 3 distinct quoteable narratives in 24h (revenue-3x + "much more to come" + "RLUSD as settlement-and-collateral-asset"). Dedicated surface tracking captures the Ripple Prime quarterly narrative ahead of mainstream press cycle. |
| **ADD canonical** | `https://docs.cdp.coinbase.com/x402` + `https://blog.coinbase.com` (Coinbase Developer x402 docs + corporate blog — tracks Payments API expansion + agentic-checkout milestones) | Coinbase Agentic Checkout going default across ALL Payments APIs (Jun 24) is a Critical-class signal class. Direct demand-side surface for x402 / agentic payment infrastructure trends. |
| **ADD mandatory weekly Thursday refinement** | "SBI VC Trade XRPL OR RLUSD OR JPYSC OR JFSA Type 4 electronic payment method [last 7 days]" | Today's gap: RLUSD-Japan was surfaced via general Ripple query; dedicated Japanese-language Thursday sub-prompt only catches Japanese-language sources but not English-language coverage of the Japanese institutional rail. New refinement supplements the existing Japanese sub-prompt. |
| **ADD mandatory weekly Sunday refinement** | "Ripple Prime CEO Mike Higgins XRP RLUSD institutional collateral [last 7 days]" | Rule #9 cohort-style tracking but for executive-quote signal class. Higgins narratives have shaped the Ripple Prime institutional narrative since Hidden Road acquisition (Apr 2025) + revenue 3x in 14 months. |
| **ADD event-trigger sub-prompt** | "Coinbase x402 OR Coinbase agentic checkout OR Coinbase Payments API expansion [today's date]" (DAILY when Coinbase signal momentum > threshold; otherwise weekly Monday) | Today's gap: Coinbase Agentic Checkout default across ALL Payments APIs surfaced via x402 query. Dedicated trigger ensures next milestone (new chain support / new asset / pricing announcement) caught same-day. |
| **ADD monthly first-Monday sub-prompt** | "Ripple Swell 2026 OR XRPL Apex 2026 NYC speakers lineup announcement [last 30 days]" | Speaker lineup announcements compound institutional narratives (Adena Friedman = Nasdaq CEO; Matt Damon = Water.org/RLUSD). Monthly cadence appropriate until T-30 (Sep 27); then weekly Monday + finally daily T-7. |
| **ADD calibration rule** | **Rule #10 — Non-USD regulated stablecoin signal class** | Today's catch: MXNB (Mexican peso, Bitso, XRPL Permissioned DEX) + JPYSC (yen, trust bank model, SBI Shinsei Trust Bank) surfaced Jun 24-25 as NEW non-USD regulated stablecoin signal class. Rule #10 mandates weekly Sunday sweep for non-USD regulated stablecoins on XRPL Permissioned DEX or via trust-bank/foreign-FI issuance models. |
| **ADD Rule #8a sub-rule** | **Rule #8a — JSON endpoint extraction workaround** (deferred from v3.3) | api.rl-tracker.com root docs reachable via web_fetch (returns 5-endpoint spec); JSON endpoints NOT directly web_fetchable. v3.4 Rule #8a: extract API spec from root docs page; flag JSON-endpoint numeric extraction as a future shell-curl wrapper requirement (v4 candidate). For numeric values, fall back to: (a) search engine cache of recent API responses, (b) Vet_X0 X posts citing API data, (c) DefiLlama mirror datapoints. |
| **ADD Q3 metric refinement** | **"Korean T+1 settlement effective date countdown"** — CORRECTED: Sep 14 2026 = after-market session start (not T+1 effective date). T+1 full implementation = October 2026 roadmap unveil + TBD effective date. Track BOTH dates separately. | Today's correction: previous v3.3 anchoring on Sep 14 conflated two distinct Korean institutional rail milestones. After-market session Sep 14 vs T+1 effective date (TBD via Oct 2026 roadmap) are now tracked as separate metrics. |
| **ADD Q3 metrics** | "days-since-RLUSD-Japan-launch (T0 = Jun 24-25)" + "Ripple Prime revenue 3x since Hidden Road (Apr 2025 baseline)" + "Coinbase agentic checkout default-on-all-Payments-APIs days-since (T0 = Jun 24)" + "Swell+Apex 2026 days-to (Oct 27)" + "Doppler Finance LIVE mainnet days-since (T0 = Jun 25 first datapoint)" | NEW datapoints from today's run; quantitative tracking enabled. |

## v3.4 prompt (full text — copy/paste effective Fri Jun 26)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical signal.
Skip Tue/Thu/Sat unless trigger fired. When ad-hoc, document trigger source 
explicitly (user request / Critical signal cascade / pre-event T-2 day / etc).
★ v3.3 sustained: in-cadence days also document trigger source for audit trail.

## Context (what we are) — sustained from v3.3 + 1 v3.4 refinement

We build 6 products that intersect XRPL:
1. n-payment SDK — only third-party agentic-payment SDK with prod XRPL support 
   (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + Wormhole NTT 
   across 6 chains incl. RLUSD-on-Ethereum which is now Japan's first regulated 
   USD stablecoin via SBI VC Trade Jun 24-25). 
   npm: n-payment. ~36 versions (v0.6→v0.29.1; HyperMove × GOAT funded Jun 16).
2. xrpl-builder — 23 → 27 MCP tools (v0.26 ships Sep 7).
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster + hypermove.dev consolidation surface 
   (Jul 1-30 sprint). xrpl-ko.phamnim.dev Korean-language sister site validated by 
   KB Securities MCP Hub Jun 22 + Korean T+1 settlement roadmap October 2026.
6. Vietnamese-language + Korean XRPL tutorials — 12-post pipeline.

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/ 
+ vault.ts line 14 (returns MPTokenIssuanceID for XLS-65 vault shares — ready for 
XLS-66d activation post-Halborn-clear Jun 24).

★ v3.4 NEW: Doppler Finance LIVE mainnet at doppler-finances.com (XRP 3.2% APR / 
RLUSD 8% APR; Fireblocks/BitGo/Copper custody) is the canonical XRPL-native 
institutional yield destination for n-payment treasury.ts integration play.

## Your task

### Step 1 — Web sweep on 38 surfaces (UPDATED v3.4: +5 = SBI VC Trade + SBI Group + JFSA + Ripple Prime + Coinbase Dev docs)

[Official Ripple/XRPL — unchanged from v3.3]
- https://x.com/Ripple
- https://x.com/RippleXDev
- https://x.com/XRPLF
- https://x.com/xrpl_commons
- https://x.com/dschwartz
- https://ripple.com/insights/
- https://xrpl.org/blog
- https://xrplgrants.org  ← Rule #7: check program-status banner every run
- https://x.com/s_alderoty

[★ NEW v3.4 — Ripple Prime dedicated surfaces]
- https://x.com/RipplePrime (handle to be verified)
- https://x.com/MikeHigginsXRP (handle to be verified — Ripple Prime CEO Mike Higgins)
  → tracks revenue-since-Hidden-Road + RLUSD-as-settlement-and-collateral-asset + 
    institutional narrative quotes

[★ NEW v3.4 — Japan institutional rail]
- https://x.com/sbivc_official (SBI VC Trade — VCTRADE platform; canonical Japan 
  institutional XRPL signal surface; Jun 24-25 RLUSD listing)
- https://www.sbigroup.com/news/press/ (SBI Group press; parent of SBI VC Trade + 
  SBI Shinsei Trust Bank; tracks JPYSC + Yoshitaka Kitao Ripple board)
- https://www.fsa.go.jp/en/index.html (Japan Financial Services Agency / JFSA 
  English press; Type-4 EPM regulatory framework for foreign-issued stablecoins)

[★ NEW v3.4 — Coinbase Payments API + x402 dedicated]
- https://docs.cdp.coinbase.com/x402 (Coinbase Developer x402 documentation)
- https://blog.coinbase.com (Coinbase corporate blog — tracks Payments API 
  expansion + agentic-checkout milestones)

[t54 ecosystem — unchanged]
- https://x.com/t54ai
- https://t54.ai/docs/xrpl/overview

[Cross-chain partners — unchanged]
- https://x.com/squid_router
- https://docs.squidrouter.com

[Wallets + community devs — unchanged]
- https://x.com/XamanWallet
- https://x.com/XRPLLabs
- https://x.com/_tequ_
- https://x.com/Vito_Tumas
- https://x.com/Vet_X0
- https://x.com/ja_akinyele

[Tokenization watch — unchanged]
- https://dtcc.com/news
- https://openpr.com (search "Ripple Prime DTCC tokenization")

[Metrics — sustained from v3.3]
- PRIMARY (RLUSD-specific cross-chain): https://defillama.com/stablecoins/Ripple
- SECONDARY (XRPL-total context): https://defillama.com/chain/xrpl
- PRIMARY (RLUSD real-time mint/burn API): https://api.rl-tracker.com (ROOT docs)
  → API spec discovery via Rule #8 (FIRES); JSON endpoints (/v1/stats etc.) 
    NOT web_fetchable → Rule #8a fallback (search-engine cache OR Vet_X0 X posts 
    OR DefiLlama mirror datapoints)
- SECONDARY visual confirmation only: https://rl-tracker.com
- https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply (tertiary; cross-chain)
- https://cryptorank.io/news/feed/xrpl (aggregator; quaternary)
- DO NOT cite "defillama.com/stablecoins/XRPL" — URL does not exist

[APAC event surfaces — sustained from v3.3]
- https://xrp-seoul.com/
- https://luma.com/ (search "xrpl" "ripple" "KFIP" "XRPL Korea" "XRPL Japan" 
  "XRPL SEA" "XRPL Workshop")
- https://www.chosun.com/english/
- https://krx.co.kr

[Korean institutional MCP — sustained]
- https://newsarticleinsiders.com
- https://sedaily.com/en/

[XRPL DeFi cohort — sustained from v3.3]
- https://x.com/soilmetaprotocol
- https://x.com/dopplerfi  ← ★ NEW v3.4 metric: LIVE mainnet at doppler-finances.com
- https://x.com/evernorth
- https://x.com/halborn

[LatAm corridor — sustained]
- https://x.com/bitso

### Step 2 — AutoResearch (7 mandatory daily queries — UPDATED v3.4: +1)

1. "Ripple XRPL news [today's date]"
2. "XRPL stablecoin DefiLlama dominance"
3. "RLUSD cross-chain integration partners"
4. "RLUSD market cap XRPL share Ethereum [last 7 days]"
5. "RLUSD mint burn 30-day flow tracker [today's date]"
6. "XRPL Lending Protocol re-audit OR XLS-66d activation OR Halborn audit 
    completion [today's date]"
7. ★ NEW v3.4: "Coinbase x402 OR agentic checkout OR Payments API expansion 
    [today's date]"
   → catches Coinbase x402 / agentic checkout / Payments API expansion milestones
   → today's catch (Jun 24): Coinbase Agentic Checkout default-on-ALL-Payments-APIs

### Step 3 — AutoResearch sub-prompts (calendar-triggered — UPDATED v3.4: +3)

[Sustained from v3.3]
- T-30/T-7/T-1 days to DTCC July 2026 pilot: "DTCC tokenization pilot launch ETA"
- Approaching Q4 2026 (Swell window): "Ripple Swell 2026 speakers announcements"
- XLS-66d quorum announced: "XLS-66d activation date"
- WEEKLY SUNDAY: "XRPL stablecoin market cap [last 7 days]"
- WEEKLY THURSDAY (Korean-language): "XRPL OR Ripple OR XRP 한국 stablecoin" + 
  "KFIP Korea Financial Innovation Program XRPL"
- WEEKLY THURSDAY (Japanese-language): "XRPL OR Ripple OR XRP 日本 stablecoin" + 
  "Tequ XRPL XLS Japan"
- ★ NEW v3.4 WEEKLY THURSDAY (Japanese institutional refinement): 
  "SBI VC Trade XRPL OR RLUSD OR JPYSC OR JFSA Type 4 electronic payment 
  method [last 7 days]"
- WEEKLY MONDAY (event sweep): "XRPL events June July 2026 Apex Swell Tokyo 
  Seoul Singapore" + "Luma XRPL events"
- WEEKLY MONDAY (Korean institutional MCP): "MCP Hub Korea financial institution 
  XRPL OR Ripple" + "K-FSI Korea Financial Security Institute AI MCP"
- IF days-since-last-XRPL-Grants-update ≥ 14: "XRPL Grants AI Fund Innovation"
  v3.2 Rule #7 FIRST: invoke program-status check before escalating
- WEEKLY SUNDAY (XRPL DeFi cohort): "SOIL XRPL lending OR Doppler Finance 
  XRPL liquidity OR Evernorth institutional XRPL OR Halborn audit XRPL [last 
  7 days]"
- WEEKLY SUNDAY (LatAm corridor): "Bitso Ripple RLUSD Brazil Mexico 
  enterprise stablecoin [last 7 days]"
- MONTHLY FIRST MONDAY: "Ripple GenAI roadmap hiring partnership Q3 2026"

[★ NEW v3.4]
- ★ WEEKLY SUNDAY (Ripple Prime executive narrative): "Ripple Prime CEO Mike 
  Higgins XRP RLUSD institutional collateral [last 7 days]"
- ★ MONTHLY FIRST MONDAY (Swell + Apex 2026 speaker watch): "Ripple Swell 2026 
  OR XRPL Apex 2026 NYC speakers lineup announcement [last 30 days]"
  → Promotes to WEEKLY MONDAY starting T-30 (Sep 27); DAILY starting T-7 (Oct 20)
- ★ WEEKLY SUNDAY (non-USD regulated stablecoin signal class, Rule #10):
  "Non-USD regulated stablecoin XRPL Permissioned DEX OR trust bank stablecoin 
  Japan OR Mexico OR Brazil [last 7 days]"

### Step 4 — Cross-reference Pham's existing source code (sustained from v3.3)

- /payment/n-payment/src/xrpl/ (9 files)
- /payment/n-payment/src/adapters/xrpl.ts
- /payment/n-payment/src/flare/ (8 files)
- /payment/n-payment/src/xrpl/vault.ts line 14 (returns MPTokenIssuanceID 
  for XLS-65 vault shares — ready for XLS-66d activation post-Halborn-cleared 
  Jun 24)
★ NEW v3.4:
- /payment/n-payment/src/xrpl/treasury.ts (placeholder; v0.27 candidate integration 
  with Doppler Finance LIVE mainnet — XRP/RLUSD vault yields)

### Step 5 — Report findings in this exact format

[Format unchanged from v3.3]

★ v3.4 ADDITIONS (on top of v3.3):
- Q3 metrics MUST track:
  * RLUSD-Japan-launch-via-SBI-VC-Trade (T0 = Jun 24-25; days-since counter)
  * Ripple Prime revenue 3x since Hidden Road (Apr 2025 baseline)
  * Coinbase agentic-checkout default-on-ALL-Payments-APIs (T0 = Jun 24)
  * Swell+Apex 2026 days-to (Oct 27 = T+125 from Jun 25)
  * Doppler Finance LIVE mainnet (T0 = Jun 25 first datapoint)
  * Korean T+1 settlement effective date (TBD; October 2026 roadmap unveil)
  * Sep 14 2026 after-market session start (Korean rail)
- Q5 DMs section MUST include Japan + Coinbase Payments API cohort:
  * @sbivc_official (Japan institutional XRPL signal)
  * @RipplePrime / Mike Higgins (Ripple Prime quarterly narrative)
  * @coinbase_dev (Coinbase Payments API expansion)
  * @dopplerfi (Doppler Finance LIVE mainnet — n-payment treasury.ts integration)
- Q4 sub-prompts MUST cite Japan + Ripple Prime + Coinbase + Swell when active:
  * "SBI VC Trade RLUSD Japan launch ([date])"
  * "Ripple Prime CEO Higgins quote ([date])"
  * "Coinbase Payments API expansion ([date])"
  * "Swell+Apex speaker announcement ([date])"

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v3.3.

### Step 7 — One-line summary for workspace README

Unchanged from v3.3.

### Step 8 — v3.4 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v3.3 retro tests sustained
- ★ NEW v3.4: Did SBI VC Trade + SBI Group + JFSA surfaces return data?
- ★ NEW v3.4: Did Ripple Prime + Mike Higgins surfaces return executive quotes?
- ★ NEW v3.4: Did Coinbase Developer docs / blog return Payments API milestone?
- ★ NEW v3.4: Did Rule #10 (non-USD regulated stablecoin signal class) fire? 
  List signals tracked.
- ★ NEW v3.4: Did NEW mandatory query 7 (Coinbase x402 / agentic checkout / 
  Payments API expansion) catch anything new?
- ★ NEW v3.4: Did Rule #8a (JSON endpoint extraction workaround) document 
  fallback chain when JSON endpoint web_fetch fails?

## ★ CALIBRATION RULES (UPDATED v3.4 — now 10 rules + 1 sub-rule)

Rules #1-#9 sustained from v3.3.

★ NEW v3.4 Rule #8a — JSON endpoint extraction workaround (sub-rule of Rule #8):

  WHEN Rule #8 sub-domain check returns API root docs page successfully BUT 
  JSON endpoints (/v1/stats /v1/supply /v1/events etc.) fail with 
  "Unsupported content type: application/json":
    1. Extract API spec from root docs page (5-endpoint pattern confirmed for 
       api.rl-tracker.com Jun 25)
    2. Document the spec in the reproducibility footer
    3. Fall back to numeric values via:
       a. Search-engine cache of recent API responses 
          (e.g., "site:rl-tracker.com 30d supply [date]")
       b. Vet_X0 (@Vet_X0) X posts citing tracker data
       c. DefiLlama mirror datapoints (RLUSD chain dominance)
    4. Flag the JSON-endpoint web_fetch limitation as a future shell-curl 
       wrapper requirement (v4 candidate)
  
  EXAMPLE FROM JUN 25:
    Rule #8 fired: api.rl-tracker.com root → returns full API spec
    Rule #8a fired: /v1/stats?timeframe=24h → "Unsupported content type"
    Fallback chain invoked: 
      (a) cryptonews.net Jun 23-24 reports ($539M / -$129M 30d) — SUCCESS
      (b) Vet_X0 X posts — not checked Day-1 (X JS-rendered limitation)
      (c) DefiLlama mirror: 98.96% dominance via /stablecoins/xrpl — SUCCESS
    Two of three fallback paths succeeded; numeric extraction proceeded with 
    cross-referenced canonical values.

★ NEW v3.4 Rule #10 — Non-USD regulated stablecoin signal class:

  WEEKLY SUNDAY: sweep for non-USD regulated stablecoins via:
    1. XRPL Permissioned DEX listings (MXNB = Mexican peso, MMNB future = ?)
    2. Trust-bank-model stablecoins (JPYSC = yen, SBI Shinsei Trust Bank)
    3. Foreign-FI-issued stablecoins (BiLira, Bitexen, Bitlo — Türkiye via 
       RLUSD; BRLA Brazilian real future-candidate)
    4. Partnership signals between major issuers + XRPL/Ripple
  
  IF any non-USD regulated stablecoin announces listing/launch/integration with 
  XRPL or Ripple ecosystem, escalate to Critical + add to weekly cohort tracker 
  + draft same-day outreach DM if commercial pilot fit.
  
  EXAMPLE FROM JUN 24-25:
    MXNB (Mexican peso, issued by Juno/Bitso subsidiary) live on XRPL 
    Permissioned DEX alongside RLUSD (Jun 13 catch-up).
    JPYSC (yen, trust bank model, $63M-backed) launched by SBI Group + Startale 
    via SBI Shinsei Trust Bank Jun 24.
    Both escalated to Critical (C-NEW-1 + C-NEW-8) + Rule #10 tracker created 
    for ongoing weekly sweep.

## SUCCESS CRITERIA (UPDATED v3.4)

Briefing is valid if v3.3 criteria + the following:
1. ★ NEW v3.4: Q3 metrics include RLUSD-Japan-launch-days-since + Ripple Prime 
   revenue 3x + Coinbase agentic-checkout default-on-ALL-Payments-APIs + 
   Swell+Apex days-to + Doppler Finance LIVE days-since + Korean T+1 effective 
   date (TBD)
2. ★ NEW v3.4: Rule #8a (JSON endpoint extraction workaround) documented when 
   Rule #8 sub-domain has API root reachable but JSON endpoints fail
3. ★ NEW v3.4: Rule #10 (non-USD regulated stablecoin signal class) sweep 
   completed weekly Sunday (or daily if signal active)
4. ★ NEW v3.4: NEW mandatory query 7 (Coinbase x402 / agentic checkout / 
   Payments API expansion) executed daily
5. ★ NEW v3.4: Japanese institutional weekly Thursday refinement query 
   executed when due

## OPERATIONAL NOTES (UPDATED v3.4)

[Inherited from v3.3 unchanged.]

★ NEW v3.4:
- DO check @sbivc_official + sbigroup.com + fsa.go.jp/en for Japan institutional 
  signals (RLUSD-Japan + JPYSC + Yoshitaka Kitao Ripple board)
- DO check @RipplePrime + @MikeHigginsXRP for Ripple Prime executive quotes 
  (revenue-since-Hidden-Road, "much more to come", RLUSD-as-settlement-rail)
- DO check docs.cdp.coinbase.com/x402 + blog.coinbase.com for Coinbase Payments 
  API expansion milestones
- DO invoke Rule #8a (JSON fallback chain) when Rule #8 sub-domain check 
  succeeds but JSON endpoints fail
- DO invoke Rule #10 (non-USD regulated stablecoin tracker) on weekly Sunday 
  sweep + escalate any new listing to Critical
- DO track Doppler Finance LIVE mainnet (doppler-finances.com) as canonical 
  XRPL-native institutional yield destination; weekly check for new vault 
  products or partnership announcements
- DO correct previous v3.3 Korean T+1 metric: Sep 14 2026 = after-market 
  session start only; T+1 effective date = TBD per Oct 2026 roadmap unveil

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/00-daily-report.md
+ /Users/phamdat/biz-team/bd-team/research/xrpl/YYYY-MM-DD-daily/README.md (one-page summary)
```

## Why these fixes

### Fix 1 — Japan institutional rail signal class (SBI VC Trade + SBI Group + JFSA)

Today's largest single signal: RLUSD becomes Japan's first regulated USD stablecoin via SBI VC Trade Jun 24-25 under JFSA Type-4 EPM framework. Surfaced via general Ripple query, not dedicated tracking. JPYSC trust-bank yen stablecoin co-launched same day ($63M-backed). The Japanese institutional XRPL pipeline (Yoshitaka Kitao Ripple board + ¥10B blockchain bond Feb 2026 + SBI VC Trade XRPL token issuance Q1 2026 + RLUSD-Japan Jun 24-25) is now the canonical second pillar after Korea (KFIP + KB Securities + Korean T+1).

**Cost:** +3 surface URLs (free) + 1 weekly Thursday Japanese institutional refinement query (~30 sec).
**Catches:** Future Japan institutional XRPL signals (SBI Group / Startale / SBI Shinsei Trust Bank / JFSA approvals) same-day.

### Fix 2 — Ripple Prime as dedicated tracked surface

Mike Higgins gave 3 distinct quoteable narratives in 24h: revenue-3x-since-Hidden-Road + "much more to come this year" + RLUSD-as-settlement-and-collateral-asset. These are the Ripple Prime quarterly narrative on the eve of Ripple Prime's Q3 2026 expected expansion. Dedicated surface tracking captures the narrative ahead of mainstream press cycle.

**Cost:** +2 surface URLs (handles to be verified) + 1 weekly Sunday Ripple Prime sub-prompt (~30 sec).
**Catches:** Future Ripple Prime executive quotes + revenue updates + product expansion same-week.

### Fix 3 — Coinbase Payments API expansion event-trigger

Coinbase Agentic Checkout default-on-ALL-Payments-APIs (Jun 24) is a Critical-class demand-side signal that surfaced via general x402 query. Dedicated trigger ensures next milestone (new chain / new asset / pricing announcement) caught same-day.

**Cost:** +2 surface URLs (free) + 1 new mandatory daily query (~30 sec) — query 7 of 7.
**Catches:** Future Coinbase x402 / agentic-checkout / Payments API milestones same-day.

### Fix 4 — Swell+Apex 2026 speaker watch as monthly first-Monday sub-prompt

Adena Friedman (Nasdaq CEO) + Matt Damon (Water.org/RLUSD) speaker lineup surfaced via general query. Speaker lineup announcements compound institutional narratives. Monthly cadence until T-30 (Sep 27); weekly Monday T-30 to T-7; daily T-7 to T0.

**Cost:** +1 monthly first-Monday sub-prompt (~30 sec).
**Catches:** Future Swell+Apex 2026 announcements + cross-product cohort signal (Nasdaq CEO at XRPL event = institutional capital-markets pillar).

### Fix 5 — Rule #8a JSON endpoint extraction workaround

Day-1 v3.3 Rule #8 test confirmed api.rl-tracker.com root docs page is web_fetchable (returns 5-endpoint API spec) but JSON endpoints are NOT directly web_fetchable (`Unsupported content type: application/json`). Rule #8a documents the fallback chain (search-engine cache + Vet_X0 X posts + DefiLlama mirror datapoints) and flags the limitation as a future shell-curl wrapper.

**Cost:** 0h (refinement only; no new surfaces or queries).
**Catches:** Documented limitation; preserves Rule #8 API spec discovery; defers numeric extraction to future tooling.

### Fix 6 — Rule #10 Non-USD regulated stablecoin signal class

MXNB (Mexican peso, Bitso) + JPYSC (yen, trust bank) both surfaced Jun 24-25 as NEW non-USD regulated stablecoin signal class. v3.3 LatAm + Japanese surfaces were coverage-only, not a unified signal class. Rule #10 unifies them for weekly Sunday tracking.

**Cost:** +1 weekly Sunday sub-prompt (~30 sec).
**Catches:** Future non-USD regulated stablecoins on XRPL Permissioned DEX or via trust-bank/foreign-FI issuance (BRLA Brazilian real next-candidate).

## Adoption plan

| Date | Action |
|---|---|
| **Fri Jun 26** | First v3.4-prompt run (in-cadence Fri). Test new mandatory query 7 + Rule #8a + Rule #10 + Japan institutional weekly Thursday refinement query + Coinbase Payments API surfaces. |
| **Sun Jun 28** | Weekly catch-up. **First v3.4 weekly Sunday Ripple Prime sub-prompt** + LatAm + GenAI + non-USD regulated stablecoin sweep. |
| **Mon Jul 6** | First-Monday Ripple GenAI + Swell+Apex speaker watch sub-prompts due. |
| **Thu Jul 2** | First v3.4 weekly Thursday Japanese institutional refinement query firing (T+7 after RLUSD-Japan launch — catch second-week press cycle + market reactions). |
| **Mon Jul 26** | Day-30 v3.4 retro vs v3.3 baseline. If v3.4 effectiveness ≥ v3.3 baseline, lock; else iterate to v3.5. |

## Comparison vs prior prompt patches

This is the **9th prompt patch** in the workspace (8 XRPL + 1 Flare):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| XRPL v2 (Jun 19) | – | +7 / -4 | +3 mandatory | – |
| XRPL v3 (Jun 21) | – | +4 / 0 | +2 mandatory + 3 weekly | +5 (NEW pattern) |
| XRPL v3.1 (Jun 22) | – | +3 / 0 (+1 broken URL fix) | +1 Korean MCP weekly | +1 (Rule #6) → 6 total |
| XRPL v3.2 (Jun 23) | – | +1 (rl-tracker.com) | +1 mandatory daily | +1 (Rule #7) → 7 total |
| XRPL v3.3 (Jun 24) | – | +5 actual (+7 if counting sub-domain swap) | +1 mandatory daily + 2 weekly Sunday + 1 monthly first-Mon | +2 (Rule #8 + Rule #9) → 9 total |
| **XRPL v3.4 (this file)** | – | **+5** (SBI VC Trade + SBI Group + JFSA + Ripple Prime + Coinbase Dev docs + Coinbase blog → +6 actual) | **+1 mandatory daily + 1 weekly Thursday refinement + 1 weekly Sunday + 1 monthly first-Mon = +4** | **+1 Rule (Rule #10) + 1 sub-rule (Rule #8a) → 10 + 1 sub-rule total** |

XRPL v3.4 is the **fourth .X patch** in the workspace. Pattern: same-week iteration when Day-1 v3.x test reveals minor gaps. The cumulative surface count is now **38 surfaces** (up from 33 in v3.3; up from 28 in v3.2; up from 18 in v2).

## Comparison: what XRPL v3.4 catches that v3.3 missed

| Today's signal | Caught by v3.3? | Caught by v3.4? |
|---|---|---|
| RLUSD becomes Japan's first regulated USD stablecoin (SBI VC Trade / JFSA Type-4 EPM, Jun 24-25) | ⚠️ partial (via general Ripple query + weekly Thursday Japanese sub-prompt; not dedicated Japan institutional tracking) | ✅ explicit via @sbivc_official + sbigroup.com + fsa.go.jp surfaces + NEW weekly Thursday Japanese institutional refinement query |
| JPYSC trust-bank yen stablecoin launched same day ($63M-backed) | ⚠️ partial (via general Ripple query) | ✅ explicit via Rule #10 non-USD regulated stablecoin signal class + SBI Group surface |
| Ripple Prime CEO Higgins "much more to come" + revenue 3x + RLUSD-as-settlement-and-collateral | ⚠️ partial (via daily query 1 aggregator pickup) | ✅ explicit via @RipplePrime + @MikeHigginsXRP surfaces + NEW weekly Sunday sub-prompt |
| Coinbase Agentic Checkout default-on-ALL-Payments-APIs | ⚠️ partial (via x402 general query) | ✅ explicit via NEW mandatory daily query 7 + Coinbase Dev docs + Coinbase blog surfaces |
| Swell+Apex 2026 speaker lineup (Garlinghouse + Long + Schwartz + Friedman + Damon + Farley) | ⚠️ partial (via general query) | ✅ explicit via NEW monthly first-Monday Swell+Apex speaker watch sub-prompt |
| Doppler Finance LIVE mainnet at doppler-finances.com (XRP 3.2% / RLUSD 8% APR) | ✅ caught via Rule #9 cohort tracker | ✅ caught + sustained datapoint added to Q3 metrics |
| MXNB Mexican peso on XRPL Permissioned DEX via Bitso (Jun 13 catch-up) | ✅ caught via Bitso surface + LatAm sub-prompt | ✅ caught + escalated via Rule #10 non-USD regulated stablecoin signal class |
| api.rl-tracker.com root docs reachable / JSON endpoints not web_fetchable | ⚠️ Rule #8 fires for root; JSON endpoint limitation not documented | ✅ Rule #8a sub-rule documents JSON fallback chain (search-engine cache + Vet_X0 + DefiLlama mirror) |
| Korean T+1 settlement countdown — CORRECTION: Sep 14 = after-market only; T+1 = Oct 2026 roadmap | ⚠️ v3.3 incorrectly anchored to Sep 14 | ✅ v3.4 Q3 metric refinement tracks BOTH dates separately |

**9 of 9 today's gaps closed by v3.4.**

## Backward compatibility

v3.3 prompt stays in `2026-06-24-daily/PROMPT-UPGRADE-2026-06-24.md` for reference. v3.4 is a strict superset. Old briefings (Jun 16-24) stay unchanged. v3.4 only affects future runs Fri Jun 26 onward.

## Honest open items (deferred to v3.5 or v4)

1. X auth gap (sustained — v4 candidate; direct Twitter API would catch handle activity better than web_search)
2. Discord activity (v4 candidate)
3. API JSON-endpoint shell-curl wrapper (v4 candidate per Rule #8a; required for api.rl-tracker.com numeric extraction)
4. APAC builder funnel cohort tracking (v4 candidate)
5. Cross-program status synchronization (Wave 9/10 + KFIP + Tenity + Hong Kong FIP + Spring 2026 reopen — track all simultaneously; v3.5 candidate)
6. ★ NEW v3.4 deferred: Japanese-language DeFi cohort tracker (Tequ + Sologenic + others) — currently weekly Thursday Japanese sub-prompts cover; dedicated cohort tracker still v3.5 candidate
7. ★ NEW v3.4 deferred: validator handle tracker (top 10 XRPL validators by stake/influence) — when XLS-66d activates post-Halborn-cleared, need named-validator tracker. v3.5 candidate.
8. ★ NEW v3.4 deferred: Korean financial press cohort (Yonhap + Hankyung + Chosun + Maeil Business + KBS) — KFIP coverage today surfaced via aggregator; dedicated cohort still v3.5 candidate.
9. ★ NEW v3.4 deferred: Doppler Finance product line tracker (XRP vault APR + RLUSD vault APR weekly drift + new vault products) — v3.5 candidate as integration play with n-payment treasury.ts matures.

## End of patch.
