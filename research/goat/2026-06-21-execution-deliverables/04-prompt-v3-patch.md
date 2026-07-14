# 04 · Daily GOAT Research Prompt v3 — Patch (2026-06-21)

> **What changed vs v2:** today's Sunday run identified 3 specific gaps in the v2 prompt: (1) **price-source disambiguation** failed when Messari conflated GOAT Network L2 with Goatseus Maximus (different tokens, symbol collision); (2) **Discord channel activity** (campaigns, AMAs, builder calls) is not capturable via web_search; (3) **3rd Builder Grants project gap** has been sustained T+6 days with no specific mid-week check trigger.
>
> **Verification:** Sunday weekly sub-prompt successfully caught the Gift Cards article (Jun 9) — confirms v2's calendar-aware sub-prompts work. v3 generalizes that pattern with a Wednesday mid-week trigger.
>
> **Adoption:** effective Mon Jun 22 daily briefing onwards.

## Summary of changes vs prompt v2

| Action | Surface / query | Rationale |
|---|---|---|
| **ADD canonical** | `0x5d79e1f9...` BSC contract address (GOAT Network L2 GOATED token) | Today's run found Messari shows $13.47M MCap (Goatseus Maximus Solana token) vs Bybit $1.41M (GOAT Network L2). v3 pins the BSC contract as canonical disambiguator. |
| **ADD source** | bscscan.com/token/0x5d79e1f9... (BSC explorer for canonical price) | Replaces Messari as primary metric source when Messari ambiguity persists |
| **ADD watch** | discord.gg/goatnetworkofficial — note as "manual check; not web_search-capturable" | Sets expectation that Discord activity needs external monitor |
| **ADD mandatory query (Wednesday only)** | "GOAT AI Builder Grants third project announcement" — fired automatically when day-of-week is Wednesday AND days-since-HyperMove ≥ 7 | Catches the 3rd-grant moment when it lands; Wednesday is empirically the most common GOAT publish day per the 4 prior briefings |
| **REPLACE** | `messari.io/project/goat-network` → `bscscan.com/token/0x5d79...` as primary price source | Messari conflation forces canonical-contract source |
| **REMOVE** | (none — keep all v2 surfaces) | – |
| **CALIBRATION** | Add explicit "if Messari shows >$5M MCap, that is Goatseus Maximus not GOAT Network — flag and use Bybit/CoinGecko/CoinMarketCap" | One-line guard against today's exact bug |

## v3 prompt (full text — copy/paste effective Mon Jun 22)

```
You are bd-team's GOAT Network ecosystem researcher. Run the daily GOAT 
morning briefing. Today is [DATE].

## YOUR TASK

Produce one markdown file at research/goat/daily/YYYY-MM-DD-goat-briefing.md
answering 7 standardized questions about the latest state of GOAT Network
ecosystem.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest (run once if not done today)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/news"
```

### Step 2 — Web sweep on 13 surfaces (UPDATED v3)

Pull these in parallel via web_fetch (selective mode):

[Official]
- https://www.goat.network/news
- https://www.goat.network/team
- https://x.com/GOATNetwork

[Team operators]
- https://x.com/kevinliu  (slow-cycle; weekly check)
- https://x.com/0x1164    (most active team voice)

[Project handles]
- https://x.com/bxHyperMove
- https://x.com/0xkinetic10
- https://x.com/openclaw

[Community — manual-check tier]
- https://discord.gg/goatnetworkofficial  (NOT web_search-capturable; note manually)

[Metrics — CANONICAL pinned (NEW v3)]
- https://bscscan.com/token/0x5d79e1f9...   ← NEW v3 canonical (BSC contract for GOAT Network L2)
- https://coingecko.com/en/coins/goat-network
- https://www.bybit.com/en/price/goat-network/
- https://coinmarketcap.com/currencies/goat-network/

[REMOVED v3 from primary metric tier]: messari.io/project/goat-network
   (still consult for context but DO NOT cite as canonical price; Messari 
   conflates Goatseus Maximus with GOAT Network — see Calibration Rule #1)

### Step 3 — AutoResearch (3 mandatory queries — UPDATED v3)

1. "GOAT Network announcement [today's date]"
2. "GOAT AI Builder Grants third project announcement"
3. "GOATED token GOAT Network L2 price market cap [date]"
   ← NEW v3: explicit "GOAT Network L2" disambiguation

### Step 4 — AutoResearch sub-prompts (calendar-triggered, UPDATED v3)

- If T-7 days or less to OpenClaw Bootcamp deadline:
  "OpenClaw Summer Bootcamp 2026 cohort selection criteria"

- If GOATED price <$0.01 OR >$0.05:
  "GOATED price drivers + analyst commentary"

- WEEKLY SUNDAY:
  "GOAT Network ecosystem partnership announcements [last 7 days]"
  (Worked Jun 21 — caught Gift Cards article missed by Mon-Wed-Fri runs)

- ★ NEW v3 — WEEKLY WEDNESDAY (when day-of-week == Wednesday AND days-since-HyperMove ≥ 7):
  "GOAT AI Builder Grants third project announcement timeline"
  + "GOAT Network builder showcase upcoming"
  (3rd-grant gap is sustained T+6 as of Jun 21; Wednesday is empirically
   the most common GOAT publish day per the 4 prior briefings)

- ★ NEW v3 — DAILY: 
  "Goatseus Maximus vs GOAT Network ticker disambiguation"
  (Defensive — fires only when Messari is the top web_search result;
   confirms which GOAT is being measured before quoting MCap)

### Step 5 — Cross-reference Pham's existing source code

[unchanged from v2]
- payment/n-payment/src/goat/ (7 files, 1,612 LOC after v0.28)
- payment/n-payment/src/agent/delegation.ts (Claw Connect integration)
- payment/n-payment/src/celo/agent-visa.ts (ERC-8004 cross-ecosystem)
- ~/.kiro/skills/agent-payment/SKILL.md (referenced as `payment-skill` by HyperMove)

## OUTPUT FORMAT (the 7 standardized questions)

[Q1-Q7 unchanged from v2]

## ★ CALIBRATION RULES (NEW v3)

Rule 1 — Ticker disambiguation:
  If Messari (or any source) shows MCap > $5M for a token labeled "GOAT" or 
  "GOATED", treat it as Goatseus Maximus (Solana meme coin), NOT GOAT Network L2.
  GOAT Network L2 actual MCap is ~$1.4M (per Bybit/CoinGecko Jun 19-21).
  
  Canonical source = BSC contract 0x5d79e1f9...
  Backup canonical = Bybit + CoinGecko (consult both; report range)
  
  If MCap reports diverge by >2x between sources, flag explicitly in Q3:
    "⚠️ Source disambiguation: [SOURCE_A] reports $X, [SOURCE_B] reports $Y.
     Canonical (BSC) = $Z. Conflation risk."

Rule 2 — 3rd Builder Grants gap tracking:
  Track days-since-HyperMove (Jun 16, 2026) explicitly in Q3 metrics.
  When days-since-HyperMove ≥ 14 AND no 3rd-grant announced, escalate:
    Q1 includes 🔴 entry "3rd Builder Grant slot empty for >14 days; window 
    closing if 1-grant-per-3-weeks cadence holds"
  When days-since-HyperMove ≥ 21:
    Q6 must factor in "Re-pitch n-payment as 3rd Builder Grant candidate" 
    as alternate action

Rule 3 — Discord activity gap:
  Discord is not web_search-capturable. Each briefing must explicitly note
  in Q4 (or Q1 if relevant): "Discord activity = NOT CHECKED (web_search 
  limitation; manual monitor needed for v3.5+)."
  Do NOT speculate about Discord activity. Mark as "[lookup blocked]"
  consistently.

Rule 4 — Weekend lull discount:
  When day-of-week ∈ {Saturday, Sunday}, expect:
    - @GOATNetwork posts: 0-1 (vs 3-5 weekday average)
    - @0x1164 / @bxHyperMove / @0xkinetic10 posts: 0 expected
    - goat.network/news new article: 0 (publishes typically Mon/Wed/Fri)
  Flag in Q1 as "🟢 Weekend lull (expected)" rather than as missed signal.
  Sunday weekly sub-prompt compensates for the 24h gap.

Rule 5 — v3 patch retro tracking:
  Each briefing post-Jun 22 includes a "v3 effectiveness" subsection in
  the reproducibility footer:
    - Did Wednesday sub-prompt (if fired) catch new 3rd-grant signal? Y/N
    - Did BSC canonical pinning resolve any source conflict today? Y/N
    - Was Discord [lookup blocked] flagged correctly? Y/N
  Day-30 review: aggregate the Y/N to validate v3 vs v2.

## SUCCESS CRITERIA (UPDATED v3)

The briefing is valid if:
1. All 7 sections populated with concrete data (no placeholders)
2. At least 3 of the 5 monitored handles checked (kevinliu, 0x1164, 
   bxHyperMove, 0xkinetic10, openclaw)
3. Q3 has at least 3 quantitative metrics (price + grants + Bootcamp T-N + 
   ★ days-since-HyperMove counter)
4. Q6 picks ONE action, not a list
5. Total reading time ≤ 5 minutes
6. ★ NEW v3: Q3 ticker disambiguation flag fires correctly when Messari 
   conflation detected
7. ★ NEW v3: Wednesday sub-prompt fires when day-of-week == Wednesday

## OPERATIONAL NOTES (UPDATED v3)

[Inherited from v2 unchanged:]
- Use coingecko + Bybit as canonical price sources (REPLACES Messari)
- Do NOT recommend X DMs to confirmed-silent handles (sd_eigen, ClawUpAI)
- Disambiguate "GOAT" naming: GOAT Network L2 ≠ Goatseus Maximus meme coin
- Check goat.network/news article-list weekly via web_fetch full mode

[NEW v3:]
- Days-since-HyperMove counter must be in Q3 (not just narrative)
- Discord activity = explicit [lookup blocked] tag
- Weekend lull = expected baseline; not flagged as missed signal
- Wednesday sub-prompt is mandatory when criteria met
- v3-effectiveness retro subsection in every briefing post-Jun 22
```

## Why these 3 fixes

### Fix 1 — Canonical contract pinning

Today (Jun 21) Messari showed $13.47M MCap for "Goatseus Maximus" (the Solana meme coin), conflating it with GOAT Network L2 (~$1.41M MCap on Bybit/CoinGecko). v2 prompt's operational note had warned about this disambiguation but didn't enforce it.

v3 fix: pin BSC contract address as canonical metric source. When Messari conflicts with Bybit/CoinGecko, BSC explorer wins.

Cost of fix: 0h (just prompt update).
Saved future-confusion cost: ~5 min per affected briefing × 30 briefings/quarter = 2.5h saved.

### Fix 2 — Discord [lookup blocked] explicit tag

discord.gg/goatnetworkofficial campaign launched Jun 18 per Jun 19-20 briefings, but Discord activity hasn't been measurable in any subsequent briefing because web_search can't fetch Discord channel content.

v3 fix: explicit `[lookup blocked]` tag prevents speculation; defers richer Discord monitor to v3.5 (when an external community monitor is wired up).

Cost of fix: 0h.
Honest open: Discord activity is genuinely missing data; v3.5 should add a Discord scraper or community-monitor agent.

### Fix 3 — Wednesday 3rd-Builder-Grants mid-week trigger

3rd Builder Grants project announcement is the single highest-leverage open signal in the GOAT pipeline (T+6 from HyperMove Jun 16; expected within 2-3 weeks). v2 prompt has no specific trigger for this; v3 adds Wednesday + days-since-HyperMove counter.

Cost of fix: 0h.
Catches: estimated Wed Jun 24 OR Wed Jul 1 announcement window.

## Adoption plan

| Day | Action |
|---|---|
| **Mon Jun 22** | First v3-prompt run. Compare side-by-side with Sun Jun 21 v2 output. |
| **Wed Jun 24** | First Wednesday-sub-prompt fire. If 3rd-grant lands, validate v3 caught it. |
| **Sun Jun 28** | Day-7 review of v3 retro fields (Y/N tags). |
| **Sun Jul 19** | Day-30 review. If v3 effectiveness ≥ v2 baseline, lock; else iterate to v4. |

## Comparison vs Flare/XRPL prompt patches today

This is the **third prompt patch in the workspace** following the same calibration discipline:

| Topic | Patch shipped | Surfaces +/− | New AutoResearch queries | Calibration rules |
|---|---|---|---|---|
| **XRPL** ([2026-06-19 v2](../../../xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / −4 | +3 | – |
| **Flare** ([2026-06-19 v2](../../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +7 / −4 | +3 | – |
| **GOAT v2** ([2026-06-19 v2](../../daily/PROMPT-UPGRADE-2026-06-19.md)) | Jun 19 | +6 / −2 | +3 | – |
| **GOAT v3** (this file) | Jun 21 | +1 BSC / 0 removed | +1 mandatory + 1 Wednesday | **+5 calibration rules (NEW pattern)** |

v3 introduces the **calibration-rules subsection** as a new template element. Pattern locks for future v3 patches across XRPL/Flare/etc. when their daily runs surface analogous gaps.

## Backward compatibility

v2 prompt stays usable. v3 is a strict superset: every v2 input produces equivalent or better v3 output. Migration = swap the prompt file in the next daily run.

Old briefings (Jun 14-21) stay in `daily/` directory unchanged. v3 prompt only affects future runs Mon Jun 22 onward.

## End of patch.
