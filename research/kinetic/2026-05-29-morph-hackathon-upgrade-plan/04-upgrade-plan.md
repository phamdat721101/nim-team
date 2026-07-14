# Upgrade Plan — How to Win Track 5 (x402 Agentic Payments)

A concrete, time-boxed shipping plan. Ordered by impact × effort. Designed for a 2-person team with ~2 focused days of work. Written so any teammate can pick up a task and execute without re-reading the analysis.

## Strategic frame (one paragraph)

> Kinetic is repositioning, not rebuilding. The product is already a multi-rail x402 agentic-payments service with a live Morph deploy and 5,816 resolved predictions. The Morph hackathon is the forcing function to (a) flip the front door from "Uniswap v4 card game" to "x402 agentic payments on Morph," (b) anchor the story to a Cebu OFW persona named Maria Reyes, (c) ship a 2-minute video that judges will rewatch, and (d) build in public on `#MorphBuildSprint` so the Community Choice prize and Morph spotlight are both in play. New code matters less than new framing. AI compresses the framing work to ~39 hours.

## The hour-by-hour shipping schedule

### Block A — Today (May 29, evening) — 8 hours

Goal: lock submission-ready spine and start build-in-public.

| Time | Owner | Task | Output |
|---|---|---|---|
| H1 | Person A | Register team on the form | Confirmation email |
| H1 | Person B | Write the persona doc — `docs/MORPH-PERSONA-Maria.md` | 800 words, Maria Reyes biography |
| H2 | Person A | Rewrite README top: lead with Morph + Track 5 + Maria | New README header with diagram placeholder |
| H2 | Person B | Cite stats: BSP, World Bank, Bloomberg signal pricing | Sources bibliography |
| H3 | Person A | Mermaid diagram: 3-rail x402 architecture | `docs/morph-architecture.mmd` rendered to PNG |
| H3 | Person B | Build-in-public post #1: "Day 1 — repositioning Kinetic for #MorphBuildSprint #MorphBuildPH @MorphNetwork" | X / LinkedIn post |
| H4 | Person A | Add `morph_settlements` table mirror of `x402_settlements` | New migration + reuse settle.py |
| H4 | Person B | Draft the 200-word submission write-up | `docs/morph-submission-writeup.md` |
| H5 | Person A | Implement `GET /api/v2/agent/stats` for live Morph paid-call counter | Endpoint live, returning JSON |
| H5 | Person B | Draft 2-min video script (3 acts × structure in `05-submission-strategy.md`) | `docs/morph-video-script.md` |
| H6 | Person A | Build `/morph` landing page on frontend (persona + 3-rail diagram + stats + try-paying-me CTA) | URL: `https://ai.overguild.com/morph` |
| H6 | Person B | Build-in-public post #2: architecture diagram screenshot + stats endpoint | Posted |
| H7 | Person A | Wire Bitget Wallet via wagmi connector | Frontend supports Bitget |
| H7 | Person B | First take of the demo video — screen recording of `/morph` page + agent payment flow | Raw recording |
| H8 | Both | Sync. Smoke-test ai.overguild.com end-to-end on mobile + desktop. Commit everything with `[#MorphBuildSprint]` prefix. | Clean commits, green deploy |

### Block B — Tomorrow morning (May 30, 4 hours)

Goal: video done, submission draft submitted.

| Time | Owner | Task |
|---|---|---|
| H1 | Person A | Re-record demo video with subtitles, 1920×1080 |
| H1 | Person B | Submission form draft — fill out everything except the YouTube URL |
| H2 | Person A | Edit + upload to YouTube + cross-post to X with `#MorphBuildSprint` |
| H2 | Person B | Final pass on README; verify all links; tag a `morph-hackathon-submission` git tag |
| H3 | Person A | Build-in-public post #3: video drop |
| H3 | Person B | Health endpoint dashboard → screenshot for build diary post #4 |
| H4 | Both | Submit the form. Done. |

### Block C — Sat–Sun (May 31 – Jun 1, 6 hours)

Goal: maximize Community Choice + accelerator-pitch readiness.

| Time | Owner | Task |
|---|---|---|
| 1h | A | Build-in-public post #5: "Behind Kinetic — how 5,816 resolved predictions trained the AI agents that pay us" |
| 1h | B | Write `docs/morph-accelerator-pitch.md` — Year 1 business plan framing |
| 2h | A | Add Tagalog "Maria mode" UI toggle on `/morph` route |
| 1h | B | Build-in-public post #6: Tagalog UI screenshot |
| 1h | Both | Engage replies in `#MorphBuildSprint` hashtag — boost others, get reciprocal signal |

Total: **~18 hours of focused work** across 3 days, vs. the 39 estimated. Compression comes from running A/B in parallel and front-loading the highest-leverage tasks.

## Detailed: New code to ship

These are the concrete diffs against the existing repo. Everything else is text and storytelling.

### Code change #1 — Idempotent Morph settle

**File:** `backend/app/x402_settler.py`
**Change:** Generalize the `x402_settlements` table to support a `rail` column (`'base' | 'morph' | 'somnia'`). Existing rows stay `rail='base'`. Insert Morph settlements with `rail='morph'`. Reconcile loop iterates by rail.

**Effort:** 2h (mostly schema migration + a switch statement).

**Why:** Closes the only real production-hygiene gap on the Morph rail. Judges score it.

### Code change #2 — `GET /api/v2/agent/stats` endpoint

**File:** `backend/app/agent_api.py` or new `backend/app/agent_stats.py`
**Returns:**
```json
{
  "rails": {
    "base":  {"calls_30d": 14823, "revenue_usdc_30d": 18.42},
    "morph": {"calls_30d": 412,   "revenue_usdc_30d": 0.61},
    "x_layer": {"calls_30d": 0,   "revenue_usdc_30d": 0.0}
  },
  "track_record": {"resolved": 5816, "accuracy": 0.608},
  "skill_hub_indexed": true
}
```

**Effort:** 2h.
**Why:** Demo gold. Numbers on screen during the video build credibility instantly.

### Code change #3 — `/morph` frontend route

**File:** `frontend/src/pages/Morph.tsx` (new)
**Sections:**
1. Hero: "x402 Agentic Payments rail on Morph"
2. Maria persona panel (with stock photo)
3. 3-rail architecture diagram
4. Live stats from `/api/v2/agent/stats`
5. "Try paying me" — CTA opens a guided agent-payment flow with Hoodi tx hash output.
6. Build-in-public feed embed (X widget on `#MorphBuildSprint`)

**Effort:** 4h.
**Why:** Single canonical landing page for judges + Morph spotlight panel.

### Code change #4 — Bitget Wallet support

**File:** `frontend/src/main.tsx` (or wherever wagmi connectors live)
**Change:** Add `bitgetWallet` connector via RainbowKit.

**Effort:** 1h.
**Why:** Ecosystem alignment. BGB / Bitget Wallet is the bonus signal in the rubric.

### Code change #5 — `morph_settle_demo` script

**File:** `backend/agent-provider/scripts/morph-demo.ts`
**Behavior:** Prints a paid call, captures `x-morph-reference-key`, follows up with a reconcile call, prints the Hoodi explorer link.

**Effort:** Already partly done per `MORPH-DEPLOY.md`. Polish to ~1h.
**Why:** This *is* the live demo segment in the video.

## Detailed: Everything else (text/storytelling)

These are edits and writes, not code:

| File | Owner | Effort | Purpose |
|---|---|---|---|
| `README.md` (top section rewrite) | A | 1h | Lead with Morph, not v4 |
| `docs/MORPH-PERSONA-Maria.md` | B | 2h | Maria Reyes persona doc |
| `docs/morph-submission-writeup.md` | B | 1h | The 200-word write-up |
| `docs/morph-video-script.md` | B | 1h | 2-min video script |
| `docs/morph-accelerator-pitch.md` | B | 2h | Year-1 business framing |
| `docs/morph-architecture.mmd` | A | 1h | Mermaid → PNG |
| Build-in-public posts (×5–6) | Either | 3h total | `#MorphBuildSprint` cadence |
| `LICENSE` (verify MIT) + `CONTRIBUTING.md` | A | 30min | Open-source quality bonus |

## Scope discipline (what NOT to do)

The temptation list — things to *not* build before the deadline:

| Tempting | Why to defer |
|---|---|
| New Uniswap v4 hook features | Off-thesis for Morph. Keep the existing hook, mention it once, move on. |
| Morph mainnet contracts (currently testnet) | Insufficient time. Document the Hoodi-testnet status proudly. |
| BGB integration as gas | Useful but requires BGB testnet faucet access; nice-to-have, not need-to-have. |
| New chains (Stellar, Solana, etc.) | Multi-rail is enough. More rails = more bugs in the demo. |
| AI improvements (better signals) | Track record stat is already great. Don't break it. |
| Marketing site refresh | The `/morph` route is the only marketing surface that matters this week. |

## The "two paragraphs to commit" framing for Person A and Person B

Stick this in the team Telegram before starting:

> **What we're committing to:**
> Track 5 — x402 Agentic Payments. Maria Reyes, OFW Cebu, is our persona. Kinetic is the agentic-payments rail on Morph that subsidizes free retail signal access through agent micropayments. We have 5,816 resolved predictions and three live rails. We're shipping a 200-word write-up, a 2-min video, a `/morph` landing page, an idempotent settle for the Morph rail, a stats endpoint, Bitget Wallet support, and 5+ build-diary posts.
>
> **What we're explicitly not doing:**
> No new chains. No new v4 features. No mainnet migration. No new AI agents. No marketing-site rebuild. If a teammate proposes any of these, the answer is "post-hackathon."

## Predicted score after upgrade

Re-running the score-projection from `/morph/.../04-judging-criteria-and-scoring-playbook.md`:

| Criterion | Pre-upgrade | Post-upgrade |
|---|---|---|
| Technical Execution | 24/30 | **29/30** |
| Real-World Use Case | 16/25 | **23/25** |
| Product Design & UX | 12/15 | **14/15** |
| Innovation | 13/15 | **15/15** |
| Demo Quality | 7/10 | **9/10** |
| Build-in-Public | 2/5 | **5/5** |
| **Total** | **74/100** | **95/100** |

A 95 in this rubric is grand-prize-shaped. With Track 5 having the lowest competition (it's the new infra track), the math is favorable.

## Failure modes and what to do if hit

| Failure | Action |
|---|---|
| Submission deadline at midnight tonight | Skip Block C entirely. Ship Block A only. Submit early. Iterate after if window stays open. |
| Video editor crashes / time blows up | Use a 90-second screen recording with voiceover instead of edited video. Worse but valid. |
| Morph Rails down at demo time | Pre-record one good live tx; show that recording in the video. Annotate as "real tx, captured 2026-05-29." |
| Person B unavailable | Person A executes Block A in solo mode at 10h instead of 8h. Skip Bitget Wallet, Tagalog UI, accelerator pitch. Submit the core. |
| Morph judges miss the Track 5 framing | The README, write-up, and video all lead with the same 1-line framing. Three artifacts, one message. Hard to miss. |

## What "winning" actually looks like, line by line

- Track 5 winner — **$300 USDC** + featured on Morph LinkedIn + X.
- Grand Prize — **$1,200 USDC** + Morph ecosystem spotlight + accelerator intro call.
- Community Choice — **$400 USDC** if build-diary cadence delivers.
- Best B4Youth — only if a team member is under 25.
- **Most valuable outcome:** the accelerator intro call. Even if Kinetic doesn't take the grand prize, a strong Track 5 win + an accelerator intro = potential 5-figure-to-7-figure check from Morph's $150M pool.

The hackathon is not the prize. The hackathon is the **interview**.

## Next file

See `05-submission-strategy.md` for the actual write-up draft, video script, and build-diary post templates — copy-pasteable.
