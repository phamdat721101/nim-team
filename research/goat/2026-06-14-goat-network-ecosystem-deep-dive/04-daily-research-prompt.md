# 04 — Daily Research Prompt for bd-team (the reusable GOAT briefing)

> **Purpose**: copy-paste prompt that triggers bd-team / brain-skill / Pham's AI-native operator stack to deliver a **30-minute morning GOAT Network briefing every day**. Same template structure as the Initia daily prompt shipped earlier today. Output: 1 markdown file in `research/goat/daily/YYYY-MM-DD-goat-briefing.md`.

---

## The prompt (paste this verbatim into bd-team / Claude / Codex / Cursor / any LLM agent)

```
You are bd-team's GOAT Network ecosystem researcher. Run the daily GOAT morning briefing.

## YOUR TASK

Produce one markdown file at `research/goat/daily/YYYY-MM-DD-goat-briefing.md` answering 6
standardized questions about the latest state of GOAT Network ecosystem.

## STANDARD METHODOLOGY (in order)

### Step 1 — Brain-skill ingest the official sites (run once if not done today)

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/"

BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest "https://www.goat.network/news"
```

If today's ingest already exists, skip and use cached.

### Step 2 — Pull the 8 X surfaces

Use `web_fetch` on each of these in parallel (selective mode):

1. https://x.com/GOATNetwork
2. https://x.com/GOATNetwork/following (look for newly-followed accounts as ecosystem signal)
3. https://x.com/0x1164
4. https://x.com/kevinliu
5. https://x.com/ClawUpAI
6. https://x.com/sd_eigen
7. (Optional) https://www.goat.network/team — refresh if any new team members posted
8. (Optional) https://wublock.substack.com — Kevin Liu interview source

### Step 3 — AutoResearch sweep (3 parallel queries)

1. "GOAT Network update [today's date]" — for general news
2. "GOAT BitVM2 mainnet timeline TGE GOATED token" — for token launch signals
3. "Bounty Market GOAT Network launch" — for the trust-pillar pillar 3

### Step 4 — Cross-reference Pham's existing source code

Check if any of today's signals trigger updates to:
- `payment/n-payment/src/goat/` (7 files, 1528 LOC)
- `payment/n-payment/src/agent/delegation.ts` (Claw Connect integration point)
- `payment/n-payment/src/celo/agent-visa.ts` (ERC-8004 cross-ecosystem)
- `~/.kiro/skills/agent-payment/SKILL.md` (skill description currency)

## OUTPUT FORMAT (the 6 standardized questions)

Produce a markdown file with these exact sections:

```markdown
# GOAT Network Daily Briefing — YYYY-MM-DD

## Q1: What ecosystem-level moves happened in the last 24 hours?
- [bullet list of significant events from goat.network/news + official @GOATNetwork + Discord]
- [include URL + 1-line summary per event]

## Q2: What did the team operators say? (Kevin, 0x1164, sd_eigen, ClawUpAI)
- @kevinliu (Kevin Liu): [most recent substantive post in last 24h, full content + thread context]
- @0x1164: [...]
- @sd_eigen: [...]
- @ClawUpAI: [...]
[skip any handle that didn't post substance in 24h — write "no substantive post"]

## Q3: What's the ecosystem health snapshot?
- BitVM2 Testnet V3 active addresses + tx volume: [number from goatscan.io if available]
- GOATED token TGE status + price (if launched): [from CoinGecko]
- Bounty Market launch status + count of active bounties: [from goat.network/bounty]
- Ziren ZKM proof-generation latency / volume: [from zkm.io blog if updated]
- Sleeping BTC liquidity activated metric: [from official Kevin Liu posts or chaincatcher]

## Q4: What's the @GOATNetwork/following list signal?
- New accounts followed in last 7 days: [list from `/following` page]
- Why each matters: [1-line guess based on the account's bio]

## Q5: What does this mean for Pham's 6 matching points?
Cross-reference today's signals against the 6 matching points in
`research/goat/2026-06-14-goat-network-ecosystem-deep-dive/03-matching-points.md`:
- Match 1 (n-payment v0.X GOAT release): [strengthened / weakened / neutral, why]
- Match 2 (Bounty Market paid-MCP): [...]
- Match 3 (arb-mem translator on BitVM2 V3): [...]
- Match 4 (ERC-8004 cross-chain bridge): [...]
- Match 5 (Vietnamese BTCFi pipeline): [...]
- Match 6 (umbrella $100K-$200K grant): [...]

## Q6: What's today's recommended action?
Pick exactly ONE action from this list, justified by today's signal:
A. Send DM to Kevin Liu about [specific match point]
B. Ship [specific code change] in n-payment src/goat/
C. Publish [specific Substack post] in Vietnamese BTCFi pipeline
D. Apply for [specific grant program] that opened today
E. Attend [specific event/AMA] this week
F. No action — monitor only

Justification (2-3 sentences):
[why this action over the others, given today's signal]

## Q7 (optional): Cross-product impact
- Does today's GOAT signal affect arb-mem / OpenX / Kinetic / xrpl-builder / Initia integration?
- If yes, what's the second-order action?
```

## SUCCESS CRITERIA

The briefing is valid if:
1. All 6 (or 7) sections are populated with concrete data, not placeholders
2. At least 2 of the 4 team operators (Kevin, 0x1164, sd_eigen, ClawUpAI) have substantive recent posts cited
3. Q3 has at least 2 quantitative metrics (BitVM2 V3 addresses, GOATED price, Bounty count, etc.)
4. Q6 picks ONE action, not "all of the above"
5. Total reading time of the briefing is ≤5 minutes

## OPERATIONAL NOTES

- Do NOT speculate beyond available data. Cite source URLs.
- If a handle is silent in last 24h, write "no substantive post in last 24h" — don't fabricate.
- If web_fetch fails, note "[lookup failed]" and continue.
- Total runtime target: ≤30 minutes wall clock.
- After producing the briefing, append a 1-line summary to
  `research/goat/daily/INDEX.md` for ease of scanning.

## ARCHIVE PATH

Save to: `/Users/phamdat/biz-team/bd-team/research/goat/daily/YYYY-MM-DD-goat-briefing.md`

Index file (auto-append): `/Users/phamdat/biz-team/bd-team/research/goat/daily/INDEX.md`

Format of index entry:
`| YYYY-MM-DD | [briefing](./YYYY-MM-DD-goat-briefing.md) | [Q6 action] | [Q3 BitVM2 V3 addresses] |`
```

---

## How to use this prompt

### Manual mode (5 min/day Pham time)

1. Open Cursor / Claude Desktop / any LLM agent
2. Paste the prompt above
3. Wait 30 minutes for completion
4. Read the resulting briefing for 5 minutes
5. Execute Q6 action if it requires Pham (otherwise skip)

### Automated mode (per the 2026-06-09 AI-native plan)

Wire this prompt into bd-team's daily cron via the `lead-DM-replier` agent or a dedicated `goat-researcher` agent. Output goes to:

- `research/goat/daily/YYYY-MM-DD-goat-briefing.md` (the briefing itself)
- `research/goat/daily/INDEX.md` (auto-appended index)
- Slack/Telegram alert if Q6 action requires Pham response within 24h

### Weekly aggregation

Every Sunday, produce a separate weekly digest at `research/goat/weekly/YYYY-WK##-goat-digest.md` aggregating 7 daily briefings into:
- Top 5 ecosystem signals of the week
- Match-point status changes
- Total Q6 actions taken vs. recommended
- Pipeline EV update (recompute from `03-matching-points.md`)

## Test run (2026-06-14)

When you run this prompt today, the expected output references:
- Kevin Liu: most recent post on BitVM2 mainnet timeline or sleeping BTC liquidity
- ClawUpAI: recent activity (because Claw Connect is already wired into Pham's `agent-payment` skill — high-leverage warm-DM target)
- @GOATNetwork/following: any new ecosystem additions
- Q5: probably "Match 1 (v0.X release) and Match 6 (umbrella grant) strengthened by Testnet V3 momentum"
- Q6: likely action A (Send DM to Kevin Liu about umbrella grant) given the 4-of-5 thesis-pillar fit identified in §03

If the test run fails to produce structured output, refine the prompt before adopting daily.

## Why this is more leverage than yesterday's research-strong outputs

Per yesterday's [meta-review](../../cross-product/2026-06-14-gstack-review-of-yesterday.md): the workspace produces too much research-strong / execution-light output. **A daily briefing prompt is execution-strong** — it converts open-ended research into a 30-minute repeatable artifact that compounds Pham's intel without burning manual time.

GOAT gets the second daily-prompt (after Initia earlier today) because:
1. **Highest structural-fit ecosystem** Pham has researched (Gstack 44/45 — workspace 1st-tier)
2. **1528 LOC already shipped** — daily intel directly compounds with existing code
3. **Time-sensitive**: BitVM2 mainnet + GOATED TGE pending; first-mover Vietnamese DevRel slot is open

The pattern can be replicated for other high-priority topics:
- `research/initia/daily/` — Initia briefing (shipped earlier today)
- `research/xrpl/daily/` — XRPL morning briefing (next priority)
- `research/cross-product/daily/` — competitor watch (AgentCash, BlockRun, Coinbase market)

## The compounding logic

Every morning briefing → Q6 picks ONE action → Pham executes the action (or skips with rationale) → over 30 days, ~10-15 actions execute against the 6 matching points → Q3 2026 GOAT sub-pipeline closes at $80K-$130K weighted EV per the §03 calculation.

Without the prompt: Pham checks GOAT signals weekly at best, misses BitVM2 mainnet announcement timing, lets the Vietnamese DevRel first-mover slot get filled by a competitor.

With the prompt: 30 min/day automated check → 5 min/day Pham reading → high-fidelity intel without context-switching cost.

End of daily research prompt.
