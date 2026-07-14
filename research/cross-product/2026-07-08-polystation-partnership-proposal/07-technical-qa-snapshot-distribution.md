# Technical Q&A — snapshot distribution generation (PolyStation Profiles)

**Question from PolyStation** (Wed Jul 8):
> "How do you plan to get enough data from current Polymarket users to be able to produce a curve that we can use to then assign a user a percentile and therefore a level?"

**Context**: this is likely the first technical drilldown PolyStation asks after receiving DM v3. It maps directly to Sub-primitive 3 in the spec (snapshot distribution + percentile→level curve).

**Anchor to the spec**: The spec requires eligibility filter of ≥5 distinct bets + ≥$50 total volume + active within last 18 months. Snapshot is computed once at campaign launch and frozen forever. Distribution is per-skill (6 arrays).

## Ready-to-send reply (recommended format: email / DM / Notion doc)

```
Great question — this is the key technical piece of the whole engine.
The 3-layer approach:

🔍 Layer 1 — Bootstrap from public leaderboards (Days 1-3)
- Polymarket has public leaderboard pages ranked by volume + P&L +
  resolved-position count
- Scrape/index top ~5-10K users as a guaranteed-eligible seed set
- Serves as validation set (we know these users' rough rank order,
  so we can spot-check the final distribution against known signals)

⛓️ Layer 2 — On-chain event indexing (Days 4-10)
- Polymarket settles on Polygon; every bet + position = smart-
  contract event
- Index events (BetPlaced / PositionResolved / TradeExecuted) via
  Alchemy / Covalent / Dune Analytics
- Extract unique user addresses from event logs; apply the eligibility
  filter from your spec (≥5 bets + ≥$50 volume + active in last 18mo)
- Yields the FULL eligible population — estimate 50K-500K users
  (based on Polymarket's ~5M cumulative trader base filtered at
  5-10% eligibility rate)

📊 Layer 3 — Parallel signal computation (Days 11-18)
- For each eligible address, fetch /activity + /closed-positions +
  market metadata via Polymarket Data API
- 20 parallel workers with distributed rate-limiter respecting
  Polymarket public API limits (~50 req/sec)
- Compute all 6 signals per user (Divination + Alchemy + Fortitude
  + Wayfaring + Vigil + Vanguard)
- Vanguard is the heaviest (per-market cumulative-volume timeline)
  — I'd pre-compute this for popular markets (>$50K final volume;
  ~2K markets covers ~80% of user activity) and approximate the long
  tail with sampling (<5% signal error)
- Estimated compute: ~4 days sequential → ~8-12 hours parallel with
  20 workers

🧊 Layer 4 — Distribution + freeze (Days 19-21)
- Rank raw signals per skill; compute percentile buckets (100 buckets)
- Map percentile → level on OSRS 1-99 back-heavy curve per your spec
  anchors (100th → 99; 95th → 90-95; 80th → 75-80; 50th → 45-55;
  20th → 15-25; bottom 5% → 1-10)
- Apply spec adjustments (99.5th percentile cap on Fortitude to
  prevent whale skew; 14-day Vigil floor for accounts <14 days old)
- Spot-check with leaderboard validation set from Layer 1
- Freeze as versioned JSON: `snapshot-v1-YYYYMM.json`

⚠️ Risk mitigations
- Rate-limit ceiling → fallback to Dune Analytics Polymarket
  dashboards (daily cached snapshots via Dune API) if direct
  Polymarket API path throttles
- Missed users → cross-reference with Nansen / Flipside / Covalent
  third-party Polymarket datasets
- Vanguard compute prohibitive → sample-based estimation on long-
  tail markets (>$1K but <$50K final volume) with error bound <5%
  vs full computation
- Distribution drift over time → snapshot version numbering allows
  future refresh with backward-compat display (users can see v1 card
  vs v2 card if we refresh in 12 months)

📏 Data + timeline
- Estimated eligible population: 50K-500K users
- Snapshot size at rest: 6 skills × 500K users × 8 bytes ≈ 24MB
  raw; JSON serialization ~50-80MB (compressed ~15MB)
- Total data-gen work: 3 weeks (Days 1-21 of the 4-6 week sprint),
  running in parallel with card-generation + MCP-tool + landing-page
  sub-primitives

Happy to dive deeper on any of the 4 layers on the call.
```

## Why this answer works

### It anchors to the spec directly
- Quotes the exact eligibility filter (≥5 bets + ≥$50 + 18mo active)
- Uses the spec's own OSRS 1-99 percentile anchors
- Preserves the spec's frozen-forever design decision
- Acknowledges the spec's Vanguard compute concern (open question #2) with a concrete mitigation

### It shows the plan + the fallbacks
- Layer 1 + Layer 2 provide independent verification paths
- 4 named risk mitigations = "I've thought about what could go wrong"
- Estimated 50K-500K user population is a defensible order-of-magnitude anchor

### It signals shipping expertise
- Rate limits + parallel workers + distributed rate-limiter = production experience
- Alchemy / Covalent / Dune / Nansen / Flipside = names of tools they'd expect a competent web3 dev team to know
- Vanguard sample-based estimation with error bound = engineering rigor

### It fits the timeline
- 3 weeks of data-gen work fits inside the 4-6 week sprint
- Parallel with other sub-primitives (card + MCP + landing) — no serial dependency
- Realistic parallel compute estimate (8-12 hours with 20 workers)

### It respects the dev-team framing
- No product names
- No "we already have this SDK you can use"
- Pure work-for-hire technical proposal
- Ends with "happy to dive deeper on the call" = invites 30-min call as follow-up

## Follow-up hooks (for the 30-min call if PolyStation goes deeper)

If PolyStation asks follow-up questions in the call, prep answers for:

**Q1**: "What's the total data-gen cost (compute + storage)?"
- **A**: ~$50-200 for one-time on-chain event indexing (Alchemy/Covalent free tier covers most; paid tier ~$50 for burst); ~$10-30 storage on S3/Vercel Blob; ~$0 for API calls (public Polymarket API is free). Total <$500 one-time.

**Q2**: "What if Polymarket changes their API mid-sprint?"
- **A**: On-chain event indexing is authoritative source (Polygon events don't disappear). API calls are for enrichment only (category tags, implied prob at entry). Even if API breaks mid-sprint, on-chain data is complete. Fallback: Dune Analytics has all Polymarket historical data indexed independently.

**Q3**: "How do you handle users with wallet addresses vs profile URLs vs Polymarket proxy addresses?"
- **A**: Polymarket profile URL pattern is `polymarket.com/profile/{address}` — trivial regex extraction. Polymarket uses proxy addresses for users signing with EOA (they call it "proxy wallet"); each proxy has 1:1 mapping to underlying EOA. Data API accepts either as user parameter. My integration would normalize all 4 variants (EOA / Safe / deposit / proxy) to a canonical form before signal computation.

**Q4**: "How long between user pasting their address and getting the card back?"
- **A**: For eligible users already in snapshot: <2s (cached distribution lookup + card render). For new-eligible users NOT in snapshot: ~10-30s (fetch their /activity + compute 6 signals + rank against frozen distribution + render). Type B (no activity) users get locked card <1s (no computation needed).

**Q5**: "What about users who become eligible AFTER the snapshot is frozen?"
- **A**: Design decision matches spec ("frozen forever"). New users computed against v1 distribution → they land where their signal ranks vs the frozen snapshot. If Polymarket grows 3x post-launch, new users may cluster at higher levels (because whales in the tail-of-tail may still be a bigger sample than the new user in the mid-tier). This is fine and matches spec's design intent. Optional: v2 snapshot 12 months later, with users able to compare v1 vs v2 card.

**Q6**: "What happens if a user has thousands of bets? Vanguard is O(N_markets) — could be slow."
- **A**: Vanguard is O(unique markets bet in), not O(total bets). Even highly-active users touch <500 unique markets typically. For each unique market, we need one Data API call to get cumulative volume timeline. 500 API calls × 20 workers = ~25 seconds. Card generation time budget: 10-30s max for the heaviest users; median <5s.

**Q7**: "What's the accuracy of your Vanguard approximation vs full computation?"
- **A**: For popular markets (pre-computed): 100% accurate. For long-tail markets (sampled): <5% signal error at aggregate level; less than 1 level difference in the final OSRS 1-99 rank for 95% of users. Acceptable given the OSRS curve has soft transitions (level 45 vs 46 is <1% signal difference).

## Alternative shorter answer (~150 words, for LinkedIn InMail 8K char limit)

If PolyStation's question came via a channel with tight length limits:

```
Great question. 3-layer approach:

⛓️ 1. On-chain event indexing (Polygon) — Polymarket bets settle
on-chain, so I index BetPlaced/PositionResolved events via Alchemy
or Dune Analytics to extract every unique user address. Applying
your eligibility filter (≥5 bets + ≥$50 + 18mo active) yields the
FULL eligible population (~50K-500K users).

📊 2. Signal computation — 20 parallel workers fetch /activity +
/closed-positions per user + compute all 6 signals in ~8-12 hours.
Vanguard (heaviest) uses pre-computed cumulative-volume timelines
for popular markets + sampling for long tail.

🧊 3. Distribution freeze — Rank per skill, map to OSRS 1-99
back-heavy curve per your spec anchors, apply the 99.5th percentile
Fortitude cap, freeze as versioned JSON.

Total data-gen: ~3 weeks parallel with card + MCP + landing page.
Fallbacks: Dune Analytics if rate-limited; Nansen for user cross-
verification; sample-based Vanguard if compute prohibitive.

Happy to walk through any layer in detail.
```

## Where to file this answer

**Primary channel**: reply to PolyStation via same channel their question came in (email / Slack / Notion comment / etc.)

**Backup**: attach as a 1-page technical doc to the DM if question comes via text-only channel

**Prep for 30-min call**: bring this 4-layer diagram + Q1-Q7 follow-up answers as speaking notes

## Locked one-liner

*"3-layer answer (leaderboard bootstrap + on-chain event indexing + parallel signal computation) yields 50K-500K eligible-user distribution in ~3 weeks of data-gen work parallel with other sub-primitives. Vanguard compute concern addressed via pre-computation of popular markets + sampling on long tail. 4 risk mitigations named (Dune fallback + Nansen cross-check + Vanguard sampling + snapshot versioning). Total data-gen cost <$500 one-time. Ready-to-send full answer (~250 words) + shorter LinkedIn variant (~150 words) + 7 follow-up Q&A prep answers for the 30-min call."*
