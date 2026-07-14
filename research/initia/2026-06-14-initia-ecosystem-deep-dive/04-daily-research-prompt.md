# 04 — Daily Research Prompt for bd-team (the reusable Initia briefing)

> **Purpose**: a copy-paste prompt that triggers bd-team / brain-skill / Pham's AI-native operator stack to deliver a **30-minute morning Initia briefing every day**. Run once per morning. Output: 1 markdown file in `research/initia/daily/YYYY-MM-DD-initia-briefing.md` with structured 6-question format.
>
> **Why this matters**: maintaining current intel on a 9-handle ecosystem is impossible manually at daily cadence. This prompt automates the 80% of repeating signal collection, leaving Pham's manual time for the 20% strategic synthesis.

---

## The prompt (paste this verbatim into bd-team / Claude / Codex / Cursor / any LLM agent)

```
You are bd-team's Initia ecosystem researcher. Run the daily Initia morning briefing.

## YOUR TASK

Produce one markdown file at `research/initia/daily/YYYY-MM-DD-initia-briefing.md` answering 6 standardized questions about the latest state of Initia ecosystem.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest the official site (run once if not done today)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://initia.xyz/"
```

If today's ingest already exists at `_ingest/YYYY-MM-DD-initia/`, skip and use cached.

### Step 2 — Pull the 9 X surfaces

Use `web_fetch` on each of these in parallel (selective mode, no full-fetch):

1. https://x.com/initia
2. https://x.com/0xPortola
3. https://x.com/Sukriti2108
4. https://x.com/RedactedRed_
5. https://x.com/tansawit
6. https://x.com/ItsAlwaysZonny
7. https://x.com/EchelonMarket
8. https://x.com/initia/following (look for newly-followed accounts as ecosystem signal)
9. https://medium.com/@initialabs (latest blog post)

### Step 3 — AutoResearch sweep (3 parallel queries)

1. "Initia ecosystem update [today's date]" — for general news
2. "Initia VIP rollup whitelist proposal" — for governance signals
3. "iUSD AUSD Echelon Market TVL" — for ecosystem health metrics

### Step 4 — Cross-reference Pham's existing source code

Check if any of today's signals trigger updates to:
- `payment/n-payment/src/initia/` (5 files)
- `payment/n-payment/src/wormhole/` (AUSD bridge)
- `payment/n-payment/src/payrouter/corridor.ts`

## OUTPUT FORMAT (the 6 standardized questions)

Produce a markdown file with these exact sections:

```markdown
# Initia Daily Briefing — YYYY-MM-DD

## Q1: What ecosystem-level moves happened in the last 24 hours?
- [bullet list of significant events from official @initia + Medium + Discord]
- [include URL + 1-line summary per event]

## Q2: What did the team operators say? (Zon, Sukriti, Red, tansawit, Portola)
- @ItsAlwaysZonny (Zon Mangalji): [most recent substantive post in last 24h, full content + thread context]
- @Sukriti2108: [...]
- @RedactedRed_: [...]
- @tansawit: [...]
- @0xPortola: [...]
[skip any handle that didn't post substance in 24h]

## Q3: What's the ecosystem health snapshot?
- iUSD circulating supply: [number from Minity dashboard or DeFi Llama]
- INIT price + 24h change: [from CoinGecko]
- Echelon Market TVL: [from minity.xyz or echelon's own dashboard]
- New Interwoven Rollups whitelisted via VIP: [count + names from Initia governance proposals]
- AUSD bridged volume to Initia in last 24h: [from LayerZero scan if available]

## Q4: What's the @initia/following list signal?
- New accounts followed in last 7 days: [list from `/following` page]
- Why each matters: [1-line guess based on the account's bio]

## Q5: What does this mean for Pham's 6 matching points?
Cross-reference today's signals against the 6 matching points in
`research/initia/2026-06-14-initia-ecosystem-deep-dive/03-matching-points.md`:
- Match 1 (iUSD adapter v0.23): [strengthened / weakened / neutral, why]
- Match 2 (Echelon paid-MCP): [...]
- Match 3 (arb-mem translator port): [...]
- Match 4 (AUSD LayerZero bridge): [...]
- Match 5 (Vietnamese pipeline): [...]
- Match 6 (umbrella $100K grant): [...]

## Q6: What's today's recommended action?
Pick exactly ONE action from this list, justified by today's signal:
A. Send DM to [team operator] about [specific match point]
B. Ship [specific code change] in n-payment src/initia/
C. Publish [specific Substack post] in Vietnamese tutorial pipeline
D. Apply for [specific grant program] that opened today
E. Attend [specific event] this week
F. No action — monitor only

Justification (2-3 sentences):
[why this action over the others, given today's signal]

## Q7 (optional, if user asked specifically): Cross-product impact
- Does today's Initia signal affect arb-mem / OpenX / Kinetic / xrpl-builder / payment-skill?
- If yes, what's the second-order action?
```

## SUCCESS CRITERIA

The briefing is valid if:
1. All 6 (or 7) sections are populated with concrete data, not placeholders
2. At least 3 of the 5 team operators (Zon, Sukriti, Red, tansawit, Portola) have substantive recent posts cited
3. Q3 has at least 2 quantitative metrics (iUSD supply, INIT price, Echelon TVL, etc.)
4. Q6 picks ONE action, not "all of the above"
5. Total reading time of the briefing is ≤5 minutes

## OPERATIONAL NOTES

- Do NOT speculate beyond available data. Cite source URLs.
- If a handle is silent in last 24h, write "no substantive post in last 24h" — don't fabricate.
- If LLM tools / web_fetch / X lookup fails for a handle, note "[lookup failed]" and continue.
- Total runtime target: ≤30 minutes wall clock.
- After producing the briefing, append a 1-line summary to `research/initia/daily/INDEX.md` for ease of scanning.

## ARCHIVE PATH

Save to: `/Users/phamdat/biz-team/bd-team/research/initia/daily/YYYY-MM-DD-initia-briefing.md`

Index file (auto-append): `/Users/phamdat/biz-team/bd-team/research/initia/daily/INDEX.md`

Format of index entry: `| YYYY-MM-DD | [briefing](./YYYY-MM-DD-initia-briefing.md) | [Q6 action] | [Q3 INIT price] |`
```

---

## How to use this prompt

### Manual mode (5 min/day Pham time)

1. Open Cursor / Claude Desktop / any LLM agent
2. Paste the prompt above
3. Wait 30 minutes for completion
4. Read the resulting briefing for 5 minutes
5. Execute Q6 action if it requires Pham (otherwise skip — many days will be "monitor only")

### Automated mode (per the 2026-06-09 AI-native plan)

Wire this prompt into bd-team's daily cron via the `lead-DM-replier` agent or a dedicated `initia-researcher` agent. Output goes to:

- `research/initia/daily/YYYY-MM-DD-initia-briefing.md` (the briefing itself)
- `research/initia/daily/INDEX.md` (auto-appended index)
- Slack/Telegram alert if Q6 action requires Pham response within 24h

### Weekly aggregation

Every Sunday, produce a separate weekly digest at `research/initia/weekly/YYYY-WK##-initia-digest.md` that aggregates 7 daily briefings into:
- Top 5 ecosystem signals of the week
- Match-point status changes (which of the 6 strengthened or weakened)
- Total Q6 actions taken vs. recommended
- Pipeline EV update (recompute from `03-matching-points.md` table)

## Test run (2026-06-14)

When you run this prompt today, the expected output references:
- ItsAlwaysZonny: most recent post on iUSD or VIP-related theme
- Echelon Market: lending TVL update
- @initia/following: any new ecosystem additions (e.g., a new wallet or DEX getting endorsed)
- Q5: probably "all 6 matches neutral today, no major news" — that's acceptable
- Q6: likely action A (Send DM to Sukriti about iUSD adapter v0.23 ship plans)

If the test run fails to produce structured output matching the 6 questions, refine the prompt before adopting daily.

## Why this prompt is the killer deliverable

Per yesterday's [meta-review](../../cross-product/2026-06-14-gstack-review-of-yesterday.md): the workspace produces too much research-strong / execution-light output. **A daily briefing prompt is execution-strong** — it converts open-ended research into a 30-minute repeatable artifact that compounds Pham's intel without burning manual time.

This pattern can be replicated for other high-priority topics:
- `research/xrpl/daily/` — XRPL morning briefing
- `research/cross-product/daily/` — competitor watch (AgentCash, BlockRun, Coinbase market)
- `research/n-payment/daily/` — npm download trends + GitHub issues triage

The Initia version ships first because it has the cleanest 9-handle target list (per user's request) and the most concrete pipeline ($50K-$80K weighted EV from 6 matching points).

End of daily research prompt.
