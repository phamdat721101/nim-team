# Daily XRPL Research Prompt v2 — Upgrade Proposal (2026-06-19)

> **What changed:** today's run + the 4 prior daily briefings (Jun 16, Jun 17, Jun 19) reveal 7 surfaces missing from the current prompt v1, 4 surfaces that are low-signal, and 3 mandatory AutoResearch queries that catch macro datums (RLUSD market cap, XRPL stablecoin volume, RLUSD-cross-chain integrations) the v1 prompt structurally misses.
>
> **Verification:** today's biggest finds — Squid Router integration + XRPL stablecoin market doubling in 30 days — were caught by web_search "RLUSD market cap XRPL share" and "Ripple news June 19", NOT by the v1 prompt's 18 X-handle list. v2 makes those AutoResearch queries first-class.

## Summary of changes vs prompt v1

| Action | Surface | Rationale |
|---|---|---|
| **ADD** | `t54.ai/docs/xrpl/overview` | t54's XRPL docs page — confirmed canonical Jun 17; @t54ai handle alone insufficient |
| **ADD** | `xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply` | Live chain comparison dashboard — canonical metric |
| **ADD** | `cryptorank.io/news/feed/xrpl` | Aggregator catching RWA + stablecoin volume datums |
| **ADD** | `x.com/squid_router` + `docs.squidrouter.com/rlusd` | RLUSD-Squid integration is a critical 2026 signal; missed by v1 |
| **ADD** | `dtcc.com/news` | July 2026 tokenization pilot is calendar-locked; track weekly |
| **ADD** | `x.com/Vito_Tumas` | XLS-66d formal verification author — direct DM target |
| **ADD** | `x.com/dschwartz` (David Schwartz, Ripple CTO Emeritus) | Swell 2026 framing source Jun 17 |
| **REMOVE** | `x.com/chandler_agi` | Low signal across 4 briefings |
| **REMOVE** | `x.com/ghostfacex_0` | Low signal across 4 briefings |
| **REMOVE** | `x.com/rootveg444` | Low signal across 4 briefings |
| **DOWN-PRIORITIZE** | `x.com/krkmu_` | Low signal; keep but skip if time-budget tight |
| **ADD** | Mandatory AutoResearch query: "RLUSD market cap XRPL share Ethereum [date]" | Catches macro datums weekly (today found $907M market cap) |
| **ADD** | Mandatory AutoResearch query: "Ripple Swell 2026 speakers + announcements" | Tracks Q4 Swell narrative ramp |
| **ADD** | Mandatory AutoResearch query: "RLUSD cross-chain integration partners" | Catches Squid-class signals (today's biggest find) |

## v2 prompt (full text — copy/paste)

```
You are bd-team's daily XRPL research agent. Today is [DATE].

## Context (what we are)
We build 6 products that intersect XRPL:
1. n-payment SDK — only third-party agentic-payment SDK with prod XRPL support 
   (x402 + RLUSD + AMM v2 + XLS-65 vault + DIA oracle + treasury + Wormhole NTT). 
   npm: n-payment. ~36 versions shipped (v0.6→v0.28).
2. xrpl-builder — 23 MCP tools for XRPL AI agents.
3. payment-skill — npx-installable agentic payment skill.
4. XLS-x402-on-XRPL — standard we're authoring.
5. *.phamnim.dev — utility cluster.
6. Vietnamese-language XRPL tutorials — 12-post pipeline.

Key code surface: /payment/n-payment/src/xrpl/ + src/adapters/xrpl.ts + src/flare/.

## Your task

1. Web search these 22 surfaces (UPDATED v2):
   
   [Official Ripple/XRPL]
   - https://x.com/Ripple
   - https://x.com/RippleXDev
   - https://x.com/XRPLF
   - https://x.com/xrpl_commons
   - https://x.com/dschwartz  ← NEW v2
   - https://ripple.com/insights/
   - https://xrpl.org/blog
   - https://xrplgrants.org
   - https://x.com/s_alderoty
   
   [t54 ecosystem — explicit docs]
   - https://x.com/t54ai
   - https://t54.ai/docs/xrpl/overview  ← NEW v2 (canonical XRPL spec)
   
   [Cross-chain partners — NEW v2 (Squid is critical)]
   - https://x.com/squid_router  ← NEW v2
   - https://docs.squidrouter.com  ← NEW v2 (RLUSD multichain)
   
   [Wallets + community devs]
   - https://x.com/XamanWallet
   - https://x.com/XRPLLabs
   - https://x.com/_tequ_
   - https://x.com/Vito_Tumas  ← NEW v2 (XLS-66d formal verifier)
   - https://x.com/Vet_X0
   - https://x.com/ja_akinyele
   
   [Tokenization watch — NEW v2 (DTCC pilot)]
   - https://dtcc.com/news  ← NEW v2 (July 2026 pilot)
   
   [Metrics — NEW v2 canonical]
   - https://xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply  ← NEW v2
   - https://cryptorank.io/news/feed/xrpl  ← NEW v2
   
   [REMOVED v2: chandler_agi, ghostfacex_0, rootveg444 — low-signal across 4 briefings]

2. AutoResearch (3 mandatory queries — UPDATED v2):
   - "Ripple XRPL news [today's date]"
   - "RLUSD market cap XRPL share Ethereum [last 7 days]"  ← NEW v2 (macro datums)
   - "RLUSD cross-chain integration partners"  ← NEW v2 (catches Squid-class)
   
3. AutoResearch (sub-prompts when applicable):
   - If T-30 days or less to DTCC July 2026 pilot:
     "DTCC tokenization pilot launch ETA"  ← NEW v2 forcing
   - If approaching Q4 2026 (Swell window):
     "Ripple Swell 2026 speakers announcements"
   - If XLS-66d quorum announced:
     "XLS-66d activation date"
   - Weekly Sunday:
     "XRPL stablecoin market cap [last 7 days]"

4. Report findings in this exact format:

### 🔴 Critical (action within 24h)
[Critical signals: grant deadlines, partnership opportunities, protocol changes 
affecting our code, time-sensitive ecosystem moves]

### 🟡 Important (action within 7 days)
[New ecosystem developments, dApp launches, x402 facilitator updates, 
LayerZero DVN updates, RLUSD distribution shifts]

### 🟢 Awareness (no action needed)
[Price movements, sentiment, tangential news, dormant accounts confirmed silent]

### 📊 Metrics update (UPDATED v2 — explicit canonical sources)
| Metric | Yesterday | Today | Δ | Source |
|---|---|---|---|---|
| RLUSD total market cap | | | | xrpl.to + 247wallst |
| RLUSD on XRPL ($) | | | | xrpl.to/insights |
| RLUSD on Ethereum ($) | | | | xrpl.to/insights |
| RLUSD Eth/XRPL split | | | | xrpl.to/insights |
| XRPL stablecoin total mcap | | | | cryptorank.io/news/feed/xrpl |
| XRPL 30d stablecoin transfer volume | | | | cryptorank.io |
| XRP price | | | | (any source) |
| XRPL daily transactions | | | | xrpl.org or xrpscan |
| XLS-66d vote status | | | | github.com/XRPLF/XRPL-Standards |
| xrpld version status | | | | xrpl.org/blog |
| n-payment weekly downloads | | | | npmjs.com/package/n-payment |
| t54 x402 Facilitator status | | | | t54.ai/docs/xrpl/overview |
| **DTCC pilot ETA** | | | | dtcc.com/news |  ← NEW v2

### 🎯 Match-points to our 6 products
[For each finding, map to which products + action]

### 📝 Suggested DMs / outreach (UPDATED v2 — route correctly)
[Top 3 DM targets — include channel:
  - X DM only for actively-posting handles (verify recency before recommending)
  - GitHub Issue for protocol contributors (Vito_Tumas, t54 team)
  - Email for grants programs + foundations]

5. Score the day using Gstack F2 (convergence): 1-5 scale.

6. One-line summary for workspace README update.

## Key calibration rules (NEW v2)

- DO NOT recommend X DMs to confirmed-low-signal handles 
  (chandler_agi, ghostfacex_0, rootveg444 — verified Jun 19).
- DO use xrpl.to + cryptorank as canonical metric sources 
  (replaces ad-hoc CoinGecko / CoinMarketCap pulls).
- DO disambiguate "Squid" naming: squid_router (RLUSD partner) 
  vs Squid Mining vs other Squid projects.
- DO check t54.ai/docs/xrpl weekly for spec changes — t54 maintains 
  the canonical x402-xrpl PyPI package.
- DO check dtcc.com/news weekly Mon/Wed/Fri — July 2026 pilot is 
  calendar-locked.
- DO cite the Ripple AI Starter Kit (Jun 10) in every n-payment 
  marketing piece — it's THE inflection moment.
```

## Why this v2 is calibrated to actual signal

### Lesson 1 — RLUSD distribution datums need a canonical source

Prompt v1 had no specific URL for tracking RLUSD market cap or XRPL stablecoin share. Today's run found `xrpl.to/insights/rlusd-xrpl-vs-ethereum-supply` (live chain comparison dashboard) and `cryptorank.io/news/feed/xrpl` (aggregator with 30d volume). **v2 makes these canonical.**

### Lesson 2 — Cross-chain partners must be tracked first-class

Today's biggest find was the **RLUSD-Squid integration** (~Jun 16). v1 had no Squid surface. **v2 adds @squid_router + docs.squidrouter.com + an explicit AutoResearch query for "RLUSD cross-chain integration partners".**

### Lesson 3 — Calendar-locked deadlines need surface tracking

DTCC's July 2026 pilot is the most important calendar-locked deadline in our XRPL pipeline. v1 had no DTCC watch. **v2 adds dtcc.com/news + sub-prompt activated when T-30 days.**

### Lesson 4 — Direct-DM targets should be in the prompt, not in retrospective notes

Vito Tumas (XLS-66d formal verifier) was already a recurring DM target across 3 briefings. v1 didn't include @Vito_Tumas. **v2 adds him.** Same for David Schwartz (Swell 2026 framing) and the t54 team (canonical x402-xrpl maintainer).

### Lesson 5 — Prune dead surfaces

Of the 18 v1 surfaces, 4 returned zero substantive signal across 4 daily briefings (chandler_agi, ghostfacex_0, rootveg444, krkmu_). **v2 removes 3, down-prioritizes 1.**

## Adoption plan

1. **Today (Jun 19)**: v2 prompt documented (this file)
2. **Mon Jun 22 next briefing**: switch to v2; record Δ in coverage vs v1
3. **Day-7 (Jun 26)**: review whether v2 caught more critical signals than v1
4. **Day-30 (Jul 19)**: v2 effectiveness review; v3 if warranted

## What stays unchanged

- Output format (🔴/🟡/🟢 + metrics + match-points + DMs + Gstack F2 score + summary)
- 30-min wall-clock target
- Mon-Wed-Fri primary cadence; ad-hoc on 🔴 Critical
- Single-page deliverable per day
- Pessimistic-floor scoring discipline
- No speculation beyond cited sources

## Backward compatibility

Old briefings (Jun 16, 17, 19) stay in `daily/` directory unchanged. v2 prompt only affects future runs Mon Jun 22 onward.

## Cross-prompt parity with Flare v2

Today's Flare prompt v2 ([`../../flare/daily/PROMPT-UPGRADE-2026-06-19.md`](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) ships the same pattern: +7 surfaces, -4 dormant, +3 mandatory AutoResearch queries, +5 calibration rules. **Daily prompts now share a calibration discipline; can be re-applied to GOAT prompt next session.**

End of XRPL prompt upgrade.
