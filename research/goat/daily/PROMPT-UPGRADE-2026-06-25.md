# Daily GOAT Network Research Prompt v3 — Patch (2026-06-25)

> **What changed vs v2:** today's first v2-prompt run after 4-day gap (Mon Jun 22 + Wed Jun 24 missed due to XRPL + Flare workspace priority) caught 3 NEW Critical signals but revealed 6 NEW gaps the v2 spec did not fully cover:
>
> 1. **GOAT Prime program rebrand (Apr 3 article)** — Vanguard → GOAT Prime upper-tier ambassador career path. v2 prompt's selective web_fetch on goat.network/news MISSED this article since Jun 17 launch of v1. Today's full-fetch via web_fetch caught it. **Direct match for Pham's Dev Advocates Program application as a graduation path** — should be cited explicitly.
> 2. **Coinbase Agentic Checkout default-on-ALL Payments APIs (Jun 24)** — surfaced via general "x402 Bitcoin agent" query, not via v2 surfaces (no Coinbase Developer Docs / blog in v2 surface list). Largest cross-product validation of x402 + ERC-8004 thesis underpinning GOAT.
> 3. **DeFi TVL -39% YTD macro decline (Jun 24)** — surfaced via general "Bitcoin DeFi BTCFi" query, not dedicated. $115B → $70B; only TRON + Hyperliquid buck the trend. **F12 contrarian-defensible for Bitcoin-secured GOAT strengthens**.
> 4. **OpenClaw Bootcamp T+N post-deadline selection-result tracking missing** — v2 tracked T-N countdown but NOT T+N post-deadline cohort-result tracking. Today's gap: deadline passed Jun 24; selection results not tracked.
> 5. **Stabled Up #38 / Jess Hogan WalletConnect cross-product (Jun 24)** — workspace catch-up not surfaced by GOAT-side prompt; Pham's stack triple-validated within 10 days (Eddie Lazerin a16z + Jess Hogan + HyperMove × GOAT) deserves dedicated cross-product tracking.
> 6. **Messari/CoinGecko GOAT-name disambiguation** — flagged Jun 21 but not codified into a Calibration Rule. Today's confirmation: Messari `goatseus-maximus` slug ($0.0123) ≠ CoinGecko `goat-network` slug ($0.01328). Needs Rule #1 codification.
>
> Plus 1 cadence-discipline gap: **4-day cadence gap Mon-Wed Jun 22-24 skipped** due to other workspace priorities. v2 had no explicit "skip-if-other-prompt-overflows" rule. Today's run is **first v2-prompt test after 4-day gap**; revealed that real-world cadence discipline benefits from explicit "honest skip" rule rather than pretending the briefing happened.
>
> **Verification:** v2 Day-1 retro (today) shows 3 of 7 v2 features fired correctly + 4 NEW gaps caught (all addressed below). v3 is a strict superset of v2.
>
> **Adoption:** effective **Fri Jun 26** in-cadence Mon-Wed-Fri run onward.

## Summary of changes vs prompt v2

| Action | Surface / query / rule | Rationale |
|---|---|---|
| **ADD canonical** | `https://www.goat.network/news/goat-prime-a-new-framework-for-content-driven-ecosystem-expansion` (GOAT Prime upper-tier ambassador article) | Today's largest miss: Apr 3 article identifying Vanguard → GOAT Prime career path. Direct match for Match 5 Vietnamese-language pipeline graduation track. v2 missed because selective web_fetch did not surface Apr-month articles. |
| **ADD canonical** | `https://www.goat.network/news/from-discovery-to-on-chain-ambassadors-growing-with-goat-rewards` (On-Chain Ambassador GOAT Rewards) | Identifies the Vanguard → GOAT Prime → On-Chain Ambassador career stack; complements GOAT Prime article. |
| **ADD canonical** | `https://www.goat.network/news/gift-cards-on-goat-network` (Jun 8 article — caught Jun 21 but not pinned) | Direct framing of "agent payments connecting to everyday spending" gap; load-bearing reference for n-payment paid-MCP positioning + Substack #17 narrative. |
| **ADD canonical** | `https://docs.cdp.coinbase.com/x402` + `https://blog.coinbase.com` (Coinbase Developer x402 docs + corporate blog — cross-ecosystem surface for x402 / ERC-8004 / agentic-checkout milestone tracking) | Today's catch: Coinbase Agentic Checkout default-on-ALL Payments APIs Jun 24. Direct demand-side surface for x402 / agentic payment infrastructure (mirrors XRPL v3.4 patch). Critical-class signal class for GOAT. |
| **ADD mandatory daily query** | "Coinbase x402 OR agentic checkout OR Payments API expansion [today's date]" (DAILY) | Today's gap: Coinbase Agentic Checkout default-on-Payments-APIs surfaced via general x402 query. Dedicated trigger ensures next milestone (new chain / new asset / pricing announcement) caught same-day. **Mirrors XRPL v3.4 query 7 exactly.** |
| **ADD weekly Sunday sub-prompt** | "DeFi TVL Bitcoin-secured chains BTC L2 BTCFi [last 7 days]" | Today's catch: DeFi TVL -39% YTD; only TRON + Hyperliquid grew. F12 contrarian-defensible for GOAT's Bitcoin-secured narrative strengthens when DeFi bleeds. Weekly Sunday cadence captures macro decline + Bitcoin-secured-chain-relative-growth trends. |
| **ADD weekly Sunday sub-prompt** | "agent merchant ecommerce stablecoin volume Visa Mastercard WalletConnect Frax [last 7 days]" | Today's cross-product: Stabled Up #38 (Jess Hogan WalletConnect $6B/wk stablecoin volume) + Mastercard $1.8B BVNK + USDT loses MiCA Jul 1 + Visa stablecoin settlement. Cross-product agentic-ecommerce stablecoin signal class belongs in GOAT briefings (n-payment is the BTCFi-x-stablecoin bridge SDK). |
| **ADD calendar-triggered sub-prompt** | "OpenClaw Bootcamp Toronto cohort selection results [date]" (DAILY when **T+1 to T+10** post-deadline; monthly thereafter) | Today's gap: deadline passed Jun 24 = T+1; selection results not tracked. Dedicated sub-prompt now fires Day-1 post-deadline through Day-10; rolls off to monthly check after. |
| **ADD calibration rule** | **Rule #1 — GOAT-name disambiguation** | Pin **CoinGecko `coingecko.com/en/coins/goat-network` as PRIMARY** for GOATED L2 price ($0.01328 / $1.39M MC Jun 22+). Messari `messari.io/project/goatseus-maximus` ($0.0123) is a separate Solana meme coin token. Messari `messari.io/project/goat-network` exists but secondary — verify ticker before citing. **Rule #1 fires whenever a numeric GOATED price is cited**: confirm the source URL slug is `goat-network` (or BSC contract address `0x5d79...`); reject any source citing `goatseus-maximus` slug. |
| **ADD calibration rule** | **Rule #2 — Honest skip cadence discipline** | When Mon-Wed-Fri cadence is missed due to other workspace priorities (e.g., XRPL or Flare sprint overflow), **document the skip honestly** rather than pretending the briefing happened. v2 had no such rule; today's run revealed Jun 22-24 gap. Rule #2 mandates: in `INDEX.md` and next-briefing's preamble, explicitly note the skip + reason. Resume next in-cadence day with "first briefing after N-day gap" prefix. |
| **ADD calibration rule** | **Rule #3 — Full-fetch weekly Sunday on goat.network/news** | v2 prompt §"OPERATIONAL NOTES" said *"Check goat.network/news article-list weekly via `web_fetch full` mode"* but didn't codify into a Rule. Today's gap: GOAT Prime article (Apr 3) missed by selective sweep for 9 days (Jun 16-25). Rule #3 mandates weekly Sunday full-fetch + diff vs prior week's article list; any NEW article = NEW Critical signal class. |
| **ADD Q3 metrics** | "Days since HyperMove Builder Grant Jun 16 (T+N counter)" + "Bootcamp T+N post-deadline" + "Dev Advocates Program days-since-launch (T+N from Jun 19/20)" + "DeFi TVL macro YTD change %" + "GOATED CoinGecko 30d % change (canonical Rule #1)" | NEW datapoints from today's run; quantitative tracking enabled. |

## v3 prompt (full text — copy/paste effective Fri Jun 26)

```
You are bd-team's GOAT Network ecosystem researcher. Today is [DATE].

## YOUR TASK

Produce one markdown file at research/goat/daily/YYYY-MM-DD-goat-briefing.md
answering 7 standardized questions about the latest state of GOAT Network
ecosystem.

CADENCE: Mon-Wed-Fri primary + Sunday weekly catch-up + ad-hoc on Critical 
signal. If skipped due to other workspace priority, document the skip 
honestly in INDEX.md (Rule #2).

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest (run once if not done this week)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/news"
```

### Step 2 — Web sweep on 18 surfaces (UPDATED v3: +6)

Pull these in parallel via web_fetch (selective mode for most; full mode 
for goat.network/news WEEKLY SUNDAY per Rule #3):

[Official — sustained]
- https://www.goat.network/news (Rule #3: weekly Sunday FULL mode)
- https://www.goat.network/team
- https://x.com/GOATNetwork

[Team operators — active]
- https://x.com/kevinliu  (slow-cycle; weekly not daily)
- https://x.com/0x1164    (Ben — most active team voice)

[Project handles — v2 sustained]
- https://x.com/bxHyperMove
- https://x.com/0xkinetic10
- https://x.com/openclaw

[Community — v2 sustained]
- https://discord.gg/goatnetworkofficial

[Metrics — UPDATED v3 (Rule #1 codification)]
- PRIMARY (Rule #1): https://www.coingecko.com/en/coins/goat-network
- SECONDARY (verify ticker first!): https://messari.io/project/goat-network
- ⛔ DO NOT cite https://messari.io/project/goatseus-maximus (Solana meme coin; different token)
- Tertiary: https://coinmarketcap.com/currencies/goat-network/

[★ NEW v3 — Career-path tracking]
- ★ https://www.goat.network/news/goat-prime-a-new-framework-for-content-driven-ecosystem-expansion
- ★ https://www.goat.network/news/from-discovery-to-on-chain-ambassadors-growing-with-goat-rewards
- ★ https://www.goat.network/news/gift-cards-on-goat-network (Jun 8; real-world utility bridge framing)

[★ NEW v3 — Coinbase Payments API + x402 dedicated]
- ★ https://docs.cdp.coinbase.com/x402
- ★ https://blog.coinbase.com

### Step 3 — AutoResearch (4 mandatory daily queries — UPDATED v3: +1)

1. "GOAT Network announcement [today's date]" — general daily news
2. "GOAT AI Builder Grants third project announcement" — catches 3rd-grant moment
3. "OpenClaw Summer Bootcamp deadline updates OR cohort selection results 
    [today's date]" — pre-deadline + post-deadline tracking
4. ★ NEW v3: "Coinbase x402 OR agentic checkout OR Payments API expansion 
    [today's date]" — cross-ecosystem x402 / ERC-8004 / agentic-payment 
    milestone tracking; today's catch (Jun 24): Coinbase Agentic Checkout 
    default-on-ALL Payments APIs

### Step 4 — AutoResearch sub-prompts (UPDATED v3: +3)

[Sustained from v2]
- If T-7 days or less to OpenClaw Bootcamp deadline:
  "OpenClaw Bootcamp 2026 cohort selection criteria"
- ★ NEW v3 calendar trigger: T+1 to T+10 post-Bootcamp-deadline:
  "OpenClaw Bootcamp Toronto cohort selection results [date]" (DAILY)
  rolls off to monthly after T+10
- If GOATED price <$0.01 OR >$0.05:
  "GOATED price drivers + analyst commentary"
- WEEKLY SUNDAY (v2 sustained):
  "GOAT Network ecosystem partnership announcements [last 7 days]"
- ★ NEW v3 WEEKLY SUNDAY: 
  "DeFi TVL Bitcoin-secured chains BTC L2 BTCFi [last 7 days]"
  → catches Bitcoin-vs-non-Bitcoin DeFi macro trends; F12 contrarian for GOAT
- ★ NEW v3 WEEKLY SUNDAY:
  "agent merchant ecommerce stablecoin volume Visa Mastercard WalletConnect 
   Frax [last 7 days]"
  → captures cross-product Bitcoin-vs-stablecoin agentic-ecommerce narrative
- ★ NEW v3 calendar trigger: First Monday of month:
  "Coinbase Payments API expansion + x402 new chains assets [last 30 days]"
  → captures Coinbase x402 expansion + new chain rollouts (e.g., XRPL, Sui, etc.)

### Step 5 — Cross-reference Pham's existing source code (sustained)

Check if today's signals trigger updates to:
- `payment/n-payment/src/goat/` (7 files, ~1528 LOC)
- `payment/n-payment/src/agent/delegation.ts` (Claw Connect integration)
- `payment/n-payment/src/celo/agent-visa.ts` (ERC-8004 cross-ecosystem)
- `~/.kiro/skills/agent-payment/SKILL.md` (referenced as `payment-skill` by HyperMove)
★ NEW v3:
- `research/hypermove/2026-06-24-deep-research-and-prd-package/` (hypermove.dev 
  Sprint 1-4 plan Jul 1-30; Substack #17 launch window)
- `research/cross-product/2026-06-24-stabled-up-38-stablecoin-agentic-ecommerce-1000-usd-24h.md` 
  ($1K-in-24h plan; Stabled Up #38 Jess Hogan cross-product context)

## OUTPUT FORMAT (the 7 standardized questions)

[Format unchanged from v2 Q1-Q7]

★ v3 ADDITIONS (on top of v2):
- Q3 metrics MUST track:
  * Days since HyperMove Builder Grant Jun 16 (T+N counter)
  * 3rd Builder Grant slot status (open/announced/withdrawn)
  * Bootcamp T+N post-deadline (replaces T-N countdown after Jun 24)
  * Dev Advocates Program days-since-launch (T+N from Jun 19/20)
  * DeFi TVL macro YTD change %
  * GOATED CoinGecko canonical 30d / 90d % change (Rule #1)
- Q4 net-new signals MUST include Coinbase Payments API expansion when active
- Q5 matching points MUST cross-link to:
  * Stabled Up #38 / Jess Hogan WalletConnect catch (workspace-level)
  * Coinbase Agentic Checkout default-on-ALL Payments APIs catch
  * GOAT Prime program career-path catch
- Q6 single recommended action MUST consider Substack #17 (HyperMove launch 
  post Jul 1) drafting status when within T-7 days

### Step 6 — Score the day using Gstack F2 (convergence)

Unchanged from v2.

### Step 7 — One-line summary for workspace README

Unchanged from v2.

### Step 8 — v3 effectiveness retro (mandatory subsection)

In the reproducibility footer, include:
- v2 retro tests sustained
- ★ NEW v3: Did GOAT Prime / Gift Cards / On-Chain Ambassador surfaces return data?
- ★ NEW v3: Did Coinbase Developer docs / blog return Payments API milestone?
- ★ NEW v3: Did Rule #1 (GOAT-name disambiguation) fire? Confirm canonical 
  source = CoinGecko.
- ★ NEW v3: Did Rule #2 (honest skip cadence) document any missed days 
  since last briefing?
- ★ NEW v3: Did Rule #3 (full-fetch weekly Sunday) fire if today is Sunday?
- ★ NEW v3: Did NEW mandatory daily query 4 (Coinbase x402 / agentic 
  checkout / Payments API expansion) catch anything new?
- ★ NEW v3: Did NEW weekly Sunday sub-prompts fire (DeFi TVL Bitcoin + 
  agent merchant stablecoin)?

## ★ CALIBRATION RULES (UPDATED v3 — now 3 rules)

★ NEW v3 Rule #1 — GOAT-name disambiguation:

  WHEN citing GOATED price / market cap / circulating supply:
    1. ALWAYS confirm source URL slug is `goat-network` (NOT `goatseus-maximus`)
    2. CoinGecko `coingecko.com/en/coins/goat-network` = PRIMARY (Jun 25 = $0.01328 / $1.39M MC)
    3. Messari `messari.io/project/goat-network` = SECONDARY (verify ticker)
    4. Messari `messari.io/project/goatseus-maximus` = ⛔ DO NOT cite (Solana meme coin, $0.0123)
    5. CoinMarketCap = tertiary
    6. BSC contract address `0x5d79...` = on-chain disambiguation reference
  
  EXAMPLE FROM JUN 21 + JUN 25:
    Jun 21 catch: Messari conflation flagged in Q3 metrics (Goatseus $13.47M MC 
    confused with GOAT L2 $1.41M).
    Jun 25 codification: Rule #1 added; CoinGecko canonical pinned.

★ NEW v3 Rule #2 — Honest skip cadence discipline:

  WHEN Mon-Wed-Fri cadence is missed due to other workspace priorities 
  (e.g., XRPL or Flare sprint overflow):
    1. DO NOT pretend the briefing happened
    2. In next-briefing's preamble, explicitly note: "first briefing after 
       N-day gap (Mon X + Wed Y skipped due to [reason])"
    3. In INDEX.md, leave a placeholder row with status: SKIPPED [reason]
    4. Cumulative skipped-days counter tracked in Q3 metrics
  
  EXAMPLE FROM JUN 22-25:
    Jun 22 (Mon) skipped due to XRPL v3.1 patch overflow
    Jun 24 (Wed) skipped due to XRPL v3.3 patch + Flare v3.1 patch overflow
    Jun 25 (Thu) ad-hoc run = "first briefing after 4-day gap"
    INDEX.md row noted accordingly.

★ NEW v3 Rule #3 — Full-fetch weekly Sunday on goat.network/news:

  WEEKLY SUNDAY: run `web_fetch full` mode on goat.network/news (not selective)
    1. Diff article list vs prior week's full-fetch
    2. ANY new article = NEW Critical signal class until disproven
    3. Catch-up articles (e.g., GOAT Prime Apr 3) get logged as catch-up 
       Critical even if older publication date — first-time-surfaced status 
       qualifies for NEW Critical classification
  
  EXAMPLE FROM JUN 25:
    Today's run (Thu) ran full-fetch ad-hoc because of 4-day gap; surfaced 
    GOAT Prime (Apr 3) catch-up. Sunday Jun 28 will be first scheduled 
    full-fetch under Rule #3.

## SUCCESS CRITERIA (UPDATED v3)

The briefing is valid if v2 criteria + the following:
1. ★ NEW v3: Q3 metrics include T+N counters for HyperMove (T+9 today), 
   Bootcamp post-deadline (T+1 today), Dev Advocates (T+5 today)
2. ★ NEW v3: Rule #1 (GOAT-name disambiguation) check performed for any 
   GOATED price citation
3. ★ NEW v3: Rule #2 (honest skip cadence) documented if any prior-day 
   skips occurred
4. ★ NEW v3: Rule #3 (full-fetch weekly Sunday) executed on goat.network/news 
   if today is Sunday
5. ★ NEW v3: NEW mandatory daily query 4 (Coinbase x402 / agentic checkout) 
   executed daily

## OPERATIONAL NOTES (UPDATED v3)

[Inherited from v2 unchanged.]

★ NEW v3:
- DO pin CoinGecko as PRIMARY for GOATED price (Rule #1)
- DO check Messari source URL slug before citing (Rule #1)
- DO use `web_fetch full` mode on goat.network/news every Sunday (Rule #3)
- DO check docs.cdp.coinbase.com/x402 + blog.coinbase.com for Coinbase 
  Payments API expansion milestones (NEW daily query 4)
- DO track DeFi TVL macro trend on Sunday weekly (BTCFi-secured contrarian 
  narrative)
- DO cross-reference Stabled Up #38 / Jess Hogan / Coinbase Agentic Checkout 
  in Substack #17 narrative drafting

## ARCHIVE PATH (unchanged)

Save to: /Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md
Index file (append + Rule #2 honest-skip rows): /Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md
```

## Why these fixes

### Fix 1 — GOAT Prime career-path canonical surface

Today's biggest miss: GOAT Prime article from Apr 3 (the upper-tier ambassador track that Vanguard members graduate into). v2 selective web_fetch missed it for 9 days (Jun 16-25). The full news-page fetch today caught it. **Direct match for Pham's Match 5 (Vietnamese-language BTCFi pipeline) graduation track** — Dev Advocates Program entry → Vanguard → GOAT Prime → On-Chain Ambassador career stack.

**Cost:** +3 surface URLs (free).
**Catches:** Future career-path articles + tier-promotion criteria + Vanguard → GOAT Prime cohort selection signals.

### Fix 2 — Coinbase Payments API + x402 dedicated surfaces + daily query

Today's catch: Coinbase Agentic Checkout default-on-ALL-Payments-APIs Jun 24. Largest single demand-side validation of x402 + ERC-8004 thesis YTD. Surfaced via general "x402 Bitcoin agent" query, not via v2 surfaces. **Mirrors XRPL v3.4 patch query 7 exactly** — same Coinbase x402 / agentic-checkout / Payments API expansion event-trigger.

**Cost:** +2 surface URLs (free) + 1 new mandatory daily query (~30 sec) — query 4 of 4.
**Catches:** Future Coinbase x402 expansion (new chains, new assets, pricing announcements) same-day. Critical-class cross-product signal class.

### Fix 3 — DeFi TVL macro tracking + cross-product agentic-ecommerce sub-prompts

Today's catch: DeFi TVL -39% YTD (Jun 24) + only TRON + Hyperliquid grew. F12 contrarian-defensible for Bitcoin-secured GOAT strengthens. Plus Stabled Up #38 / Jess Hogan WalletConnect cross-product (Jun 24): Pham's stack triple-validated within 10 days. Both signals belong in GOAT briefings.

**Cost:** +2 weekly Sunday sub-prompts (~60 sec).
**Catches:** Macro DeFi trends + cross-product Bitcoin-vs-stablecoin agentic-ecommerce narrative same-week.

### Fix 4 — Bootcamp T+N post-deadline selection tracking

Today's gap: deadline passed Jun 24 = T+1; selection results not tracked. v2 had T-N countdown but not T+N. Dedicated sub-prompt fires Day-1 through Day-10 post-deadline at DAILY cadence; rolls off to monthly after.

**Cost:** +1 calendar-triggered sub-prompt (~30 sec when active).
**Catches:** OpenClaw Bootcamp Toronto cohort selection results within 5-10 days of deadline.

### Fix 5 — Rule #1 GOAT-name disambiguation codification

Jun 21 catch (Messari/Goatseus conflation) was flagged verbally but not codified into a Calibration Rule. Today's confirmation: CoinGecko `goat-network` = $0.01328 / $1.39M MC; Messari `goatseus-maximus` = $0.0123 (different Solana meme coin). Rule #1 makes the disambiguation explicit.

**Cost:** 0h (codification only).
**Catches:** Future GOAT-name conflations in any source. CoinGecko pinned PRIMARY.

### Fix 6 — Rule #2 Honest skip cadence discipline

Today's run was first GOAT briefing in 4 days (Mon Jun 22 + Wed Jun 24 skipped). v2 had no rule for honest cadence-gap documentation. Rule #2 codifies: document the skip honestly rather than pretending it happened.

**Cost:** 0h (operational discipline only).
**Catches:** Cumulative skipped-days tracking + audit trail of when other workspace priorities overflowed.

### Fix 7 — Rule #3 Full-fetch weekly Sunday on goat.network/news

Today's GOAT Prime Apr 3 catch confirmed: selective web_fetch misses older articles. Rule #3 mandates weekly Sunday `web_fetch full` mode + diff vs prior week. Any new article (regardless of publication date) qualifies for NEW Critical first-time-surfaced classification.

**Cost:** +1 Sunday weekly action (~3 min — slightly longer than selective).
**Catches:** Catch-up articles + new articles that selective mode misses.

## Adoption plan

| Date | Action |
|---|---|
| **Fri Jun 26** | First v3-prompt run (in-cadence Fri). Test all 3 new Rules + new mandatory query 4 + new Sunday sub-prompts (deferred to Sun Jun 28). |
| **Sun Jun 28** | First v3 weekly catch-up + Rule #3 full-fetch on goat.network/news. |
| **Mon Jul 6** | First-Monday Coinbase Payments API expansion sub-prompt due. |
| **Sun Jul 26** | Day-30 v3 retro vs v2 baseline. If v3 effectiveness ≥ v2 baseline, lock; else iterate to v4. |

## Comparison vs prior prompt patches

This is the **10th prompt patch** in the workspace (8 XRPL + 1 Flare + 1 GOAT now):

| Topic | Patch | Surfaces +/- | Queries | Calibration rules |
|---|---|---|---|---|
| GOAT v2 (Jun 19) | – | +6 / -2 / +1 down-prioritized | +3 mandatory | – |
| **GOAT v3 (this file)** | – | **+6** (GOAT Prime + On-Chain Ambassador + Gift Cards + Coinbase Dev docs + Coinbase blog → +5 actual) | **+1 mandatory daily + 2 weekly Sunday + 1 calendar T+N + 1 monthly first-Mon = +5** | **+3 (Rule #1 + Rule #2 + Rule #3) → 3 total (first GOAT rules)** |

GOAT v3 brings the same calibration discipline that XRPL has across 5 patches (v2-v3.4) and Flare 1 patch (v3.1). Cumulative GOAT surface count is now **18 surfaces** (up from 12 in v2; up from 8 in v1).

## Comparison: what GOAT v3 catches that v2 missed

| Today's signal | Caught by v2? | Caught by v3? |
|---|---|---|
| GOAT Prime program rebrand (Apr 3 catch-up) | ❌ missed for 9 days due to selective web_fetch | ✅ explicit canonical URL + Rule #3 full-fetch weekly Sunday |
| Coinbase Agentic Checkout default-on-ALL Payments APIs (Jun 24) | ⚠️ partial (via general x402 query) | ✅ explicit via mandatory daily query 4 + Coinbase Dev docs + Coinbase blog surfaces |
| DeFi TVL -39% YTD macro (Jun 24) | ❌ no dedicated tracking | ✅ NEW weekly Sunday sub-prompt |
| Stabled Up #38 / Jess Hogan WalletConnect (Jun 24, workspace-level catch) | ❌ not in GOAT prompt | ✅ NEW weekly Sunday cross-product agentic-ecommerce sub-prompt + Q4 net-new signal MUST cross-link |
| Bootcamp T+N post-deadline tracking | ❌ no rule | ✅ NEW T+1 to T+10 daily sub-prompt; rolls to monthly after |
| Messari/CoinGecko GOAT disambiguation | ⚠️ verbally flagged Jun 21; not codified | ✅ Rule #1 codification |
| 4-day cadence gap (Jun 22-24) | ❌ no rule for honest skip | ✅ Rule #2 honest skip discipline |

**7 of 7 today's gaps closed by v3.**

## Backward compatibility

v2 prompt stays in `2026-06-19/PROMPT-UPGRADE-2026-06-19.md` for reference. v3 is a strict superset. Old briefings (Jun 14-21) stay unchanged. v3 only affects future runs Fri Jun 26 onward.

## Honest open items (deferred to v4)

1. X auth gap (sustained — v4 candidate; direct Twitter API would catch handle activity better than web_search)
2. Discord activity (v4 candidate)
3. APAC builder funnel cohort tracking (v4 candidate)
4. ★ NEW v3 deferred: GOAT Prime cohort selection criteria + member list — once a cohort cycle completes, dedicated tracker for graduate alumni (mirror Tequ-style ambassador-graduate tracker). v4 candidate.
5. ★ NEW v3 deferred: On-chain BTCFi-specific metrics surface (BitVM2 V3 testnet activity + Reese mainnet TPS + FBTC/wBTC L2 balance trackers) — currently zero on-chain metric tracking in v3. v4 candidate.

## End of patch.
