# 12 — Pre-mortem: 5 Tigers + 5 Paper Tigers + 5 Elephants

> *Per the pre-mortem skill. Imagine `hypermove.dev` launches Jul 30 and fails — what went wrong? This file separates real risks from overblown worries and identifies the unspoken assumptions the team isn't discussing.*

## Tigers (real, evidence-backed risks)

### T1 — Chrome 146 native WebMCP spec changes break v0.3 SDK compatibility

**Why it's a Tiger**: WebMCP v0.3 ships against a draft spec. The Chrome team has changed the spec at least twice in 2026. If Chrome 146 stable ships with a breaking change to `navigator.webMCP.registerTool()` signature, every Mode A bundle we shipped becomes broken on the day visitors open it in Chrome 146 stable.

**Probability**: 30%.
**Blast radius**: high — every Mode A self-host bundle breaks; Mode B keeps working because the page reloads the IIFE from our hosted-proxy on every visit.

**Mitigation**:
- Keep the polyfill code path live in the SDK; never drop it before Chrome 146 stable + 3 months.
- Add a Chrome 146 nightly CI test that fails the build if the spec drifts.
- Build the `<LiveAgentDemo>` against both the polyfill AND the native API so we catch drift on the homepage immediately.

**Classification**: **Fast-follow** (not launch-blocking; Chrome 146 stable ships post-Day-30).

### T2 — GOAT Network ships a competing `goat.network/registry` Mode-B-like surface within Day-60

**Why it's a Tiger**: The GOAT Builder Grants Program is actively recruiting. If a 3rd or 4th grantee builds an alternative registry on `goat.network/registry`, GOAT may default-link to that surface in future articles instead of `hypermove.dev`. We lose the canonical brand reference.

**Probability**: 25%.
**Blast radius**: medium — F4 leader-in-growing-space delays; expansion grant probability drops.

**Mitigation**:
- Send Kevin Liu DM in S1 (T-001 to T-022) confirming the `hypermove.dev` domain ownership AND requesting a cross-link in `goat.network/news/meet-hypermove…`.
- Offer to co-host `hypermove.dev/registry` content on `goat.network` as a JSON feed (partnership not replacement).
- Get a public quote from Kevin Liu for the Substack #17 post by Day-26.

**Classification**: **Track** (monitor; respond if it materializes).

### T3 — Live agent panel cost runs away (Anthropic Haiku abuse / bot DDoS)

**Why it's a Tiger**: If a bot farm hits the homepage 100K times in a day, the Anthropic Haiku gateway burns through the daily $5 budget cap, then 429s for every legitimate visitor for the rest of the day. The marketing site silently degrades.

**Probability**: 40%.
**Blast radius**: medium — homepage cinematic stops working during peak interest hours; F8 quantified proof drops to 2/3 for that day.

**Mitigation**:
- Daily budget cap of $5 enforced at the gateway (already specced in S2 T-024).
- 24h cache rolls so identical prompts only call the model once per day.
- Rate-limit per IP: 10 prompts / hour / IP.
- Graceful degradation: 429 returns the cached "yesterday's prompt result" with a banner "demo in cache mode — Anthropic budget reset at midnight".
- Pre-render the most common 50 prompt-response pairs into a static HTML fallback that serves when the API budget is exhausted.

**Classification**: **Launch-blocking** for S2 acceptance (verify before flipping `FEATURE_HYPERMOVE_LIVE_AGENT=true`).

### T4 — Pham calendar overflow during Sprint 1 (Jul 1-7)

**Why it's a Tiger**: Sprint 1 overlaps with the OpenLoop heavy v0.1 sprint (Jul 1-30, ~186h engineering) which is already in the Q3 plan. If both sprints contend for Pham's morning hours, Sprint 1 ships partial → S2 starts on a broken foundation → cascade.

**Probability**: 50% (Pham's calendar is the constraint, not an external one).
**Blast radius**: high — every downstream sprint slips by 2-4 days.

**Mitigation**:
- Block Jul 1-30 evenings (~3h/day) for hypermove.dev only. Mornings stay on OpenLoop.
- Day-7 ship-gate check: if S1 acceptance criteria fail, freeze OpenLoop work for 2 days to catch up.
- Outbound DMs (S4) can slip 3 days without breaking the chain because they're not on the critical path.
- If T4 fires AND T3 fires together, drop A3 Vietnamese tutorials to 2 published (instead of 4) and ship S1-S3 on the critical-path subset only.

**Classification**: **Launch-blocking** for the 30-day commit (re-evaluate at Day-7).

### T5 — Mode B 90/10 split has zero registrations by Day-30

**Why it's a Tiger**: F6 reflexive loop doesn't fire until at least 10-20 Mode B registrations exist. If only the 5 seed lighthouse registrations (all Pham's) exist at Day-30, the registry looks dead and the network effect never starts.

**Probability**: 35%.
**Blast radius**: high — F6 reflexive loop drops from 3/3 to 1/3; F4 leader stays at 2/3; Day-60 KPI of 50 registrations becomes very hard to hit.

**Mitigation**:
- 4 Vietnamese tutorials (A3) seed the funnel from the Vietnamese builder graph.
- 8 outbound DMs (A2) target named contacts who can syndicate the registration ask.
- $50-100 USDC bounty per first 5 community-submitted Mode B registrations (cap at $500). This is a personal-budget item, not a grant item.
- Position the `/portal` wizard step 4 "Register on hypermove.dev/registry" CTA as **default ON** (not opt-in).

**Classification**: **Fast-follow** (measurable at Day-30; mitigation budget pre-approved).

## Paper Tigers (overblown concerns to dismiss)

### PT1 — "We need fiat onramp / Stripe Connect on Day-1 or buyers won't convert"

**Why this is a Paper Tiger**: The HyperMove ICP is privacy-paranoid prototypers + AI agent builders + dApp operators. All three personas are crypto-tolerant. Stripe Connect adds ~2-3 weeks of engineering and a per-country compliance burden. The Day-30 KPI does not require fiat conversion.

**Dismissed because**: USDC-only is the chosen positioning. The Vietnamese audience pays in USDT/USDC on Tron + Solana already; the privacy-paranoid Western audience prefers USDC on Base/Arbitrum. Stripe adds zero value relative to the brand position.

### PT2 — "Without Kinetic as the live demo, the visitor won't believe the rail works"

**Why this is a Paper Tiger**: The Gstack analysis in `04-gstack-15-frame-scoring.md` shows F7 burden-of-proof and F8 quantified proof are *stronger* without Kinetic because the homepage runs the demo in-page. The visitor never had to leave to verify — that's a structurally stronger demo than citing a sibling app.

**Dismissed because**: The `<LiveAgentDemo>` component IS the demo. The visitor watches the 8-second cinematic and verifies the rail without leaving the page. Stronger evidence than any external app citation could be.

### PT3 — "If we don't ship Chrome 146 native path, we look behind the curve"

**Why this is a Paper Tiger**: Chrome 146 stable doesn't ship until late Q3 / early Q4 2026. By the time it lands, our polyfill code path is already tested across 4+ months of agent traffic. The polyfill IS the curve until Chrome 146 stable lands.

**Dismissed because**: Polyfill code path is the path. Chrome 146 native lands as a v3 enhancement.

### PT4 — "Anthropic might pull WebMCP support / change MCP spec breaking changes"

**Why this is a Paper Tiger**: Anthropic OPEN-SOURCED MCP and ACTIVELY contributes to the W3C WebMCP draft. They have publicly committed to the spec. Breakage probability < 5%.

**Dismissed because**: MCP is now W3C-tracked, not Anthropic-private. Even if Anthropic pulled support, MCP would persist.

### PT5 — "100 Mode B dApps is too few to matter; we need 1 000+ at Day-90"

**Why this is a Paper Tiger**: Each Mode B dApp can serve thousands of agent calls per day. 100 dApps × 100 calls/day each = 10 000 paid calls/day = $100/day GMV = $3K/month. Enough to prove F4 leader-in-growing-space and trigger the expansion grant.

**Dismissed because**: Quality over quantity in the Day-90 window. 100 high-quality registrations beats 1 000 spam registrations.

## Elephants (unspoken assumptions the team isn't discussing)

### E1 — Pham is a single point of failure across 12 product lines simultaneously

**The elephant**: OpenLoop (Jul 1-30) + arb-loop (Aug 1-30) + n-payment v0.X (rolling) + hypermove.dev (Jul 1-30) + Vietnamese tutorials (rolling) + Substack cadence (Monday weekly) + 6 outbound DM follow-ups + Dev Advocates application + Tenity application + Wave 9/10 grant + xrpl-builder + mcp-generator (Sep 8-15). At ~60h/week, Pham is structurally overcommitted by ~15-20% even in the optimistic case.

**Investigation needed**: At Day-7 ship-gate, decide whether to:
- (a) Drop the Vietnamese tutorial #4 (Sprint 4) and re-allocate that 3h to OpenLoop.
- (b) Drop arb-loop's Sprint window by 7 days (Aug 7-Sep 7 instead of Aug 1-30).
- (c) Pause one of mcp-generator / WebMCP v0.4 / xrpl-builder until Day-60.

The honest answer is to pick (b) — arb-loop is the highest single-sprint cost in the calendar and the most deferrable.

### E2 — The brand "HyperMove" was given to us by GOAT; we don't own the trademark

**The elephant**: GOAT Network coined the HyperMove brand name in their announcement article. We adopted it. We don't have a trademark or a contractual brand-license from GOAT. If GOAT decides to give the brand to a different grantee or rebrand themselves, our domain becomes orphaned.

**Investigation needed**: DM Kevin Liu in S1 to clarify (a) whether GOAT considers HyperMove our brand to own or theirs to assign and (b) whether they'd grant a permanent right-to-use for `hypermove.dev` even if their brand priorities shift. If they say "ours to assign," we negotiate a 24-month grandfather clause minimum.

### E3 — Day-30 to Day-90 conversion rates are unknown

**The elephant**: We've never run a Vietnamese-language BTCFi marketing funnel. We don't know what % of Substack readers will register a Mode B dApp. We don't know how many lighthouse dApps it takes to trigger network effects. The 25/50/100 Mode B registration milestones are guesses based on adjacent funnel data (OpenX, AgentCash) — not first-party evidence.

**Investigation needed**: At Day-14 (post-S2), instrument the funnel with PostHog and pull conversion data daily. If Day-14 to Day-21 registrations are < 5, pull the Day-21 ship-gate decision rule (T5 mitigation kicks in early).

### E4 — Enterprise pilot at $2-10K/mo is an unverified ICP

**The elephant**: We're betting Day-90 includes 1 enterprise pilot at $2-10K/mo. We have zero pipeline conversations with enterprise prospects today (Jun 24). The pilot pipeline starts only after Substack #17 publishes Aug 3 + 8 outbound DMs send Day-28.

**Investigation needed**: Define the 3 most likely enterprise pilot ICPs by Day-30 (legal-translation? compliance data room? payment-rail integration?) AND assign one named contact to each ICP. If by Day-60 we have <2 enterprise conversations started, drop the Day-90 pilot KPI to "conversation initiated, not signed" and adjust the pipeline math from $50K weighted to $15K weighted.

### E5 — Mode B 90/10 split is untested at scale

**The elephant**: We haven't run the Mode B weekly batch payout at scale. The cron job `npm run db:payout` is built but has never paid out to >2 domains in a single batch. Atomic 90/10 split via `webmcp.record_paid_call()` SQL function works in tests; real-world edge cases (concurrent payments + DB lock contention + chain reorg on Base) are theoretical.

**Investigation needed**: At Day-21, dry-run the weekly batch payout with all 5 seed registrations + at least 1 community registration. Validate: (a) 90% goes to each dApp owner correctly, (b) 10% retained matches our ledger, (c) atomic across reorg scenarios. If any of (a)/(b)/(c) fails, defer S4 GA by 7 days and fix the payout function first.

## Single ship-gate decision rule (Day-21 = Mon Jul 21)

At Day-21 (end of S3), evaluate the following 5 criteria:

| Criterion | Pass condition |
|---|---|
| 1. S1 + S2 + S3 acceptance criteria met | ≥80% of acceptance criteria across S1/S2/S3 are checked |
| 2. PostHog telemetry pipeline producing data | ≥1 000 events ingested with no schema errors in last 7d |
| 3. Lighthouse Mode B registrations live | ≥3 of the 5 lighthouse domains have ≥10 paid calls in last 7d |
| 4. Day-7 (S1) and Day-14 (S2) PRs landed | All S1 + S2 commits merged to main with no rollback |
| 5. Mode B payout dry-run passes | At least 1 weekly batch dry-run completed with atomic 90/10 split verified |

**Decision rule**: If ≥3 of 5 criteria pass → proceed with S4 as planned. If <3 of 5 pass → freeze S4 launch by 7 days, write a 1-page retro into `bd-team/research/hypermove/2026-07-21-ship-gate-retro/`, re-scope around the weakest 1-2 criteria, then resume.

End of pre-mortem.
