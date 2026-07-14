# Daily GOAT Network Research Prompt v2 — Upgrade Proposal (2026-06-19)

> **What changed:** today's run discovered **@bxHyperMove publicly marketing `payment-skill`** (Jun 18 tutorial post) — a critical signal the prompt v1 missed because @bxHyperMove wasn't on the watch list, even though it's the canonical channel for HyperMove-side content per the Jun 16 GOAT article. Plus 2 days of run-by-run learnings from Jun 17 + Jun 18 + Jun 19 reveal 6 surfaces to add, 2 to remove (confirmed dormant), and 3 mandatory AutoResearch queries to make first-class.
>
> **Verification:** 4 prior daily briefings (Jun 14 anchor + Jun 15 + Jun 17 + Jun 18 + Jun 19) provide the calibration evidence.

## Summary of changes vs prompt v1

| Action | Surface | Rationale |
|---|---|---|
| **ADD** | `x.com/bxHyperMove` | The canonical HyperMove project handle marketing payment-skill (Jun 18 tutorial) |
| **ADD** | `x.com/0xkinetic10` | Named Kinetic handle in HyperMove Jun 16 article |
| **ADD** | `x.com/openclaw` | Bootcamp orchestrator (replaces dormant @ClawUpAI) |
| **ADD** | `discord.gg/goatnetworkofficial` | New community campaign launched Jun 18 |
| **ADD** | `messari.io/project/goat-network` | Canonical GOATED price + research source |
| **ADD** | `coingecko.com/en/coins/goat-network` | Live price aggregator |
| **REMOVE** | `x.com/sd_eigen` | Confirmed silent across 5 briefings (last Sep 2025) |
| **REMOVE** | `x.com/ClawUpAI` | Confirmed dormant Jun 17 (197 lifetime posts, 0 indexed visible) |
| **DOWN-PRIORITIZE** | `x.com/kevinliu` | Active but slow-cycle (1-2 posts/quarter); skip if time-budget tight |
| **ADD** | Mandatory AutoResearch query: "GOAT AI Builder Grants third project announcement" | Catches 3rd-project moment when it lands |
| **ADD** | Mandatory AutoResearch query: "OpenClaw Bootcamp deadline updates" | Tracks bootcamp grant pathway as it activates |
| **ADD** | Mandatory AutoResearch query: "GOATED price market cap [date]" | Macro datums (today caught $0.01355 + ATL signal) |

## v2 prompt (full text — copy/paste)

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

### Step 2 — Web sweep on 12 surfaces (UPDATED v2)

Pull these in parallel via web_fetch (selective mode):

[Official]
- https://www.goat.network/news
- https://www.goat.network/team
- https://x.com/GOATNetwork

[Team operators — active]
- https://x.com/kevinliu  (slow-cycle; check weekly not daily if budget tight)
- https://x.com/0x1164    (Ben — most active team voice)

[Project handles — NEW v2 critical]
- https://x.com/bxHyperMove   ← NEW v2 (canonical HyperMove marketing)
- https://x.com/0xkinetic10   ← NEW v2 (Kinetic named handle)
- https://x.com/openclaw      ← NEW v2 (replaces ClawUpAI dormant)

[Community — NEW v2]
- https://discord.gg/goatnetworkofficial  ← NEW v2 (Jun 18 campaign)

[Metrics — NEW v2 canonical]
- https://messari.io/project/goat-network   ← NEW v2
- https://coingecko.com/en/coins/goat-network ← NEW v2
- https://coinmarketcap.com/currencies/goat-network/

[REMOVED v2: @sd_eigen (Sep 2025 silent), @ClawUpAI (dormant)]
[DOWN-PRIORITIZE v2: @kevinliu (weekly check, not daily)]

### Step 3 — AutoResearch (3 mandatory queries — UPDATED v2)

1. "GOAT Network announcement [today's date]" — general daily news
2. "GOAT AI Builder Grants third project announcement" ← NEW v2 — catches 3rd-grant moment
3. "OpenClaw Summer Bootcamp deadline updates" ← NEW v2 — calendar-locked event

### Step 4 — AutoResearch sub-prompts (when applicable)

- If T-7 days or less to OpenClaw Bootcamp deadline (Jun 24 active until Jul):
  "OpenClaw Bootcamp 2026 cohort selection criteria"
- If GOATED price <$0.01 OR >$0.05:
  "GOATED price drivers + analyst commentary"
- Weekly Sunday:
  "GOAT Network ecosystem partnership announcements [last 7 days]"

### Step 5 — Cross-reference Pham's existing source code

Check if today's signals trigger updates to:
- `payment/n-payment/src/goat/` (7 files, 1528 LOC)
- `payment/n-payment/src/agent/delegation.ts` (Claw Connect integration)
- `payment/n-payment/src/celo/agent-visa.ts` (ERC-8004 cross-ecosystem)
- `~/.kiro/skills/agent-payment/SKILL.md` (referenced as `payment-skill` by HyperMove)

## OUTPUT FORMAT (the 7 standardized questions)

```markdown
# GOAT Network Daily Briefing — YYYY-MM-DD

## Q1: What ecosystem-level moves happened in last 24-48h?
[bullet list with 🔴 / 🟡 / 🟢 priority + URL + 1-line summary]

## Q2: What did the team operators say? (Kevin, 0x1164, sd_eigen, ClawUpAI, +project handles)
- @kevinliu: [last substantive post]
- @0x1164: [...]
- @bxHyperMove (NEW v2): [...]
- @0xkinetic10 (NEW v2): [...]
[skip silent handles]

## Q3: Ecosystem health snapshot
| Metric | Value | Δ |
|---|---|---|
| GOATED price | from messari/coingecko | |
| GOATED market cap | | |
| Builder Grants funded projects | from goat.network/news | |
| 3rd Builder Grant announcement | (gap or YES) | |
| OpenClaw Bootcamp T-N days | | |
| @bxHyperMove activity | | |

## Q4: Net-new signals in graph (since last briefing)
[New accounts, new articles, new partnerships]

## Q5: What this means for Pham's 6 matching points
[Match-by-match: strengthened / neutral / weakened with rationale]

## Q6: Today's recommended action
ACTION X: [specific, time-bounded, with named target]
Justification: [2-3 sentences]

## Q7 (optional): Cross-product impact
[arb-mem / OpenX / Kinetic / OpenLoop / arb-loop / sui-memory ride-alongs]

## Briefing-day signals score (Gstack F2 convergence 1-5)
[score + 5 active unlocks]

## One-line summary for workspace README
[1-line update]
```

## SUCCESS CRITERIA (UPDATED v2)

The briefing is valid if:
1. All 7 sections populated with concrete data (no placeholders)
2. At least 3 of the 5 monitored handles (kevinliu, 0x1164, bxHyperMove, 
   0xkinetic10, openclaw) checked + status reported (active/silent)
3. Q3 has at least 3 quantitative metrics (price + grants + Bootcamp T-N)
4. Q6 picks ONE action, not a list
5. Total reading time ≤ 5 minutes

## OPERATIONAL NOTES (UPDATED v2)

- Use messari + coingecko as canonical price sources (replaces ad-hoc CoinMarketCap)
- Do NOT recommend X DMs to confirmed-silent handles (sd_eigen, ClawUpAI)
- Disambiguate "GOAT" naming: GOAT Network L2 ≠ Goatseus Maximus meme coin
- Check goat.network/news article-list weekly via `web_fetch full` mode 
  (selective mode misses articles buried mid-page; today's run found 2 catch-up 
  articles via full fetch)
- Days when 3rd Builder Grants project announces: produce a 🔴 Critical entry 
  + cross-reference to expansion grant pitch + reframe Pham's positioning

## ARCHIVE PATH

Save to: /Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md
Index file (auto-append): /Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md
```

## Why this v2 is calibrated to actual signal

### Lesson 1 — @bxHyperMove is the canonical HyperMove channel

Today's biggest find was @bxHyperMove's *"One Prompt, Real BTC → Stablecoin"* tutorial Jun 18 — first independent content publicly marketing Pham's `payment-skill`. v1 prompt missed this because @bxHyperMove wasn't in the watch list. **v2 makes it explicit.**

### Lesson 2 — Dormant handles waste budget

@sd_eigen (Sep 2025 last post) and @ClawUpAI (197 lifetime, 0 visible) burned tool budget across 5 briefings with zero signal. **v2 removes both.**

### Lesson 3 — GOATED price needs canonical metric source

v1 had no specific URL for tracking GOATED price. Today's run pulled from Bybit + CoinGecko + Messari ad-hoc. **v2 makes messari + coingecko canonical.**

### Lesson 4 — Discord is the new community surface

Jun 18 saw the GOAT Network Discord campaign launch — the new structured engagement layer. v1 didn't watch Discord. **v2 adds it.**

### Lesson 5 — 3rd Builder Grants project is the next big binary signal

The 3rd-project announcement is THE next high-signal event for Pham's positioning. v1 had no specific AutoResearch query for it. **v2 makes it mandatory.**

### Lesson 6 — Calendar-locked Bootcamp deadline tracking

OpenClaw Bootcamp Jun 24 deadline is a sub-prompt trigger. **v2 activates it when T-7 days or less.**

## Adoption plan (matches Flare/XRPL v2 pattern)

1. **Today (Jun 19)**: v2 prompt documented (this file)
2. **Mon Jun 22 next briefing**: switch to v2; record coverage delta vs v1
3. **Day-7 (Jun 26)**: review whether v2 caught more critical signals than v1
4. **Day-30 (Jul 19)**: v2 effectiveness review; v3 if warranted

## Cross-prompt parity (now 3 prompts upgraded today)

| Prompt | v2 changes shipped today |
|---|---|
| **Flare** ([`../../flare/daily/PROMPT-UPGRADE-2026-06-19.md`](../../flare/daily/PROMPT-UPGRADE-2026-06-19.md)) | +7 surfaces / -4 dormant / +3 AutoResearch queries |
| **XRPL** ([`../../xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md`](../../xrpl/2026-06-19-daily/PROMPT-UPGRADE-2026-06-19.md)) | +7 surfaces / -4 low-signal / +3 AutoResearch queries |
| **GOAT** (this file) | +6 surfaces / -2 dormant + 1 down-prioritized / +3 AutoResearch queries |

**Same calibration discipline applied across 3 ecosystem prompts in one day.** Pattern locked. Future ecosystem prompts (Initia, Stellar, Celo) follow the same template.

## Backward compatibility

Old briefings (Jun 14-19) stay in `daily/` directory unchanged. v2 prompt only affects future runs Mon Jun 22 onward.

End of GOAT prompt upgrade.
