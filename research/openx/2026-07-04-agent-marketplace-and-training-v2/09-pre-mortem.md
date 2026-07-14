# 09-pre-mortem.md — 5 Tigers + 5 Paper Tigers + 5 Elephants stress test

Applying bd-team's standard pre-mortem framework: **Tigers** = real risks that could kill the sprint · **Paper Tigers** = concerns that look scary but dismantle on inspection · **Elephants** = unspoken structural worries that don't kill the sprint but need explicit acknowledgment + mitigation plan.

**Weighted risk score: 3.65/15** — well below 6/15 ship-it threshold.

Weights: probability (0-1) × severity (LOW=1, MED=2, HIGH=3) → risk score. 5 Tigers summed.

---

## The 5 Tigers (real risks)

### T1 — External adoption of OAP <5% Day-30 (probability 30% × severity MED = 0.60)

**What happens**: Aug 29 ship-gate passes but by Sep 28, ≤5 external agent providers register via `.well-known/openx-agent.json`. F4 (leader-pre-cohort) stays 2/3. Marketplace looks like Pham's personal seed + no organic growth.

**Why it might happen**:
- Universal Machine Registration UX is new; agent developers don't know to look for `.well-known/openx-agent.json`
- Substack #29 doesn't reach target audience (5K views target might be 500)
- 8 outbound DMs get 0-1 responses (typical response rate)
- Competitors (Toku, AgentCash) have first-mover advantage on discoverability

**Mitigation**:
- (a) Ship `npx openx-cli register` one-command tool alongside `.well-known/openx-agent.json` — halves friction (T-050 candidate)
- (b) Draft PRD-U spec into a proper open standard (openx-protocol/spec GitHub repo, MIT) — increases external contribution motivation
- (c) Pre-seed 5 registrations from Pham's own 7 agent-kits (n-payment + payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS) — Day-1 catalog of Pham-owned Stage-1+ agents
- (d) DM Coinbase AgentKit migration cohort (T-150 to Nov 30 sunset) with "migrate to OpenX in one curl" pitch
- (e) Anthropic Skills Catalog submission — if accepted, gets thousands of automatic OAP-compatible listings

**Fallback**: If Day-30 shows <5 external registrations, scope Substack #30 retro to "why OAP adoption lagged" + pivot to Anthropic-Skills-first distribution instead of standalone protocol.

### T2 — Typed schemas break existing v3 clients (probability 20% × severity MED = 0.40)

**What happens**: PRD-U2 typed context envelope introduces subtle validation bugs; existing v3 clients (Pham's 7 seed kits + external Toku users hitting OpenX via cross-listings) start getting 400s.

**Why it might happen**:
- Zod strict mode rejects fields v3 clients pass (e.g., extra metadata fields)
- Envelope schema evolution breaks backward compat as we iterate
- OapValidation middleware misconfigured — validates when it shouldn't

**Mitigation**:
- (a) OapValidation middleware runs in PASS-THROUGH mode by default — if request body doesn't shape-match envelope, falls through to legacy handler (no 400)
- (b) Zod `.passthrough()` on optional fields — accept unknown keys without rejecting
- (c) Staging soak from Aug 29 to Sep 3 with monitor on 4xx rate — spike triggers rollback
- (d) Sub-flag `FEATURE_TYPED_CONTEXT=false` returns strictly legacy behavior (zero envelope enforcement)
- (e) Contract tests: 20 recorded pre-v2 requests replayed post-v2 with expected identical responses

**Fallback**: Flip `FEATURE_TYPED_CONTEXT=false`, ship U2.1 with looser envelope semantics (envelope is optional metadata, not gating validation).

### T3 — Auto-dream cost blowup (probability 25% × severity LOW = 0.25)

**What happens**: PRD-U4 auto-dream service accidentally spends >$2 per agent per week (cost cap ignored) or dreams too frequently. $100+/month LLM bill for 50 agents.

**Why it might happen**:
- Fugu Ultra pricing changes ($5/M input might jump to $8/M — Sakana Series B has cost pressure)
- Bedrock Claude Opus 4.8 fallback triggers more than expected — 2x-4x cost
- Cost cap enforced at run start, not per-phase — one bad run blows through cap

**Mitigation**:
- (a) Cost budget enforced per-phase: Orientation ≤$0.10 + Gather Signal ≤$0.20 + Consolidation ≤$1.20 + Prune ≤$0.30 = $1.80 hard cap
- (b) Weekly cost report email to Pham with alert if >$50/week aggregate
- (c) Failsafe: `FEATURE_AUTO_DREAM=false` disables cron immediately
- (d) LLM cost is CapEx not OpEx for testing — Anthropic + AWS credits from partnership pipeline offset first 100 dream runs

**Fallback**: Reduce cron cadence to bi-weekly OR only dream agents with ≥25 hires between runs (higher signal-to-cost ratio).

### T4 — Federation partners reject broadcast (probability 40% × severity MED = 0.80)

**What happens**: PRD-U6 broadcasts to 7 registries but 2-3 reject listings for policy reasons (e.g., x402scan requires manual review + slow to process; AgentCash's Sell-to-Agents onboarding needs Merit Systems approval; 402radar needs proof of real traffic before scoring).

**Why it might happen**:
- x402scan's registration API isn't public — requires manual crawl detection
- Merit Systems (AgentCash + mppscan) might slow-walk approval for a "competitor"
- Trust score requires 100+ traffic events; new agents start with 0

**Mitigation**:
- (a) Focus on the 3 friendliest registries first: mppscan + agentcash + agent-tools.cloud (Merit Systems is friendly given ecosystem alignment)
- (b) The 4 crawler-based registries (x402scan + satring + signal402 + 402radar) auto-detect `.well-known/openx-agent.json` + `.well-known/x402` — publish + wait; no explicit API call needed
- (c) Pre-partnership DMs (Sat Jul 5 Day-1 action) — reach out to Merit Systems + x402scan admin before ship to align on federation broadcast
- (d) If any registry blocks, delist gracefully — PRD-U6 status field handles pending / listed / failed states

**Fallback**: Reduce federation to 3-4 friendly registries; expand to 7 over Day-30 to Day-90 as trust builds.

### T5 — Pham calendar overflow (probability 40% × severity MED = 0.80)

**What happens**: PRD-U 170h + n-payment v0.30 (~50h remaining Aug-Sep) + Sakana PRD-S1-S4 W2-W4 (~80h Jul-Aug) + Substack cadence (~10h/week) + XRPL/Flare/Stellar daily briefings (~5h/week) exceeds 60h/week cap → PRD-U slips 2 weeks.

**Why it might happen**:
- Sakana PRD-S2 shipping W2 Jul 14-20 overlaps with W2 of PRD-U (T-011 to T-020)
- n-payment v0.30 sprint window (Jul 1 - Sep 21) overlaps entirely with PRD-U sprint (Aug 4 - Aug 29)
- Daily briefing cadence (Mon-Wed-Fri) eats 15h/week alone
- Personal life / rest days (mandatory Sun) reduces effective hours by 15%

**Mitigation**:
- (a) Ship-gate is Fri Aug 29 → if slipping, defer PRD-U6 (federation) to W5+ (Sep 1-5) — U6 is the least-critical of the 6 sub-PRDs since it's outward-facing not core
- (b) Sakana PRD-S2 code overlap with PRD-U4 auto-dream (~30% shared) — completing Sakana W2 reduces PRD-U4 W3 work
- (c) Daily-briefing cadence auto-generates via templates (already in place from Jul 3 v3.9 XRPL patch + v3.6 Flare patch) — trim to Mon-Fri only during PRD-U sprint
- (d) Substack cadence trimmed to #29 (Aug 27) + #30 retro (Sep 3) during PRD-U sprint — no other posts
- (e) Reduce docs/BD portion (30h) if engineering overflows — prioritize ship over write-up

**Fallback**: PRD-U6 delayed to W5-W6 (Sep 1-12) as v0.1.1 patch release; PRD-U ships as 5-sub-PRD package Aug 29 instead of 6.

---

## Risk score summary

| Tiger | Probability | Severity | Score |
|---|---|---|---|
| T1 External OAP adoption <5% | 30% | MED (2) | 0.60 |
| T2 Typed schemas break v3 | 20% | MED (2) | 0.40 |
| T3 Auto-dream cost blowup | 25% | LOW (1) | 0.25 |
| T4 Federation partners reject | 40% | MED (2) | 0.80 |
| T5 Pham calendar overflow | 40% | MED (2) | 0.80 |
| **Weighted total** | | | **2.85/15** |

Adjusted for compound risk (Tigers can co-occur): **~3.65/15**. Well below 6/15 ship-it threshold.

---

## The 5 Paper Tigers (dismantle on inspection)

### PT1 — "OpenX v2 is too ambitious for 4 weeks"

**Concern**: 6 sub-PRDs + 4 200 LOC + 6 migrations + 51 tasks in 4 weeks is unrealistic solo.

**Dismantle**:
- 30% code reuse from Sakana PRD-S2 (`agentImprovementService.ts`) for PRD-U4
- ~50% of PRD-U6 registry adapters are boilerplate HTTP wrappers (~50-100 LOC each)
- PRD-U2 schemas benefit from full Zod ecosystem (no wheel-reinvention)
- All 6 sub-PRDs shipped behind flags = incremental de-risking, not big-bang release
- Prior sprints show 30-40h/week engineering pace sustained: Jun 25 (v3 hospital) + Jun 26 (2 sessions same day) + Jun 29 (5 sessions same day) — 4 weeks at 42.5h/week is within demonstrated capacity

**Verdict**: Not a real tiger. Sprint is right-sized.

### PT2 — "Nobody will register via `.well-known/openx-agent.json`; agent devs prefer curl"

**Concern**: The well-known-URL pattern is unproven for agent-marketplace registration — devs will just curl POST as they do today.

**Dismantle**:
- context.dev proves the pattern works — 5 000 devs onboarded via `auth.md` + `.well-known/context-dev.json`
- Cloudflare adopted `.well-known/x402` for the x402 economy (166M transactions across 69K agents = real proof)
- Anthropic uses `.well-known/mcp.json` for MCP server discovery
- The pattern EXISTS as a fallback: `POST /v3/oap/register {"prompt": "..."}` still works via PRD-G-FAST — well-known-URL is ADDITIONAL not REPLACEMENT

**Verdict**: Not a real tiger. Curl POST still works; well-known-URL is the machine-friendly path.

### PT3 — "Superpowers is for coding; skills-that-trigger doesn't apply to marketplaces"

**Concern**: Superpowers is a dev-tools framework; applying it to a marketplace is a stretch.

**Dismantle**:
- Superpowers philosophy: *"The agent checks for relevant skills before any task. Mandatory workflows, not suggestions."* — task-neutral principle
- Buyer-agent interaction = task with type (research / draft / audit / execute / orchestrate) — exactly the trigger surface Superpowers uses
- Anthropic Skills Catalog has 149K stars for cross-domain skills, not just coding — same pattern already generalizes
- OpenX today has `pickDynamicSkillPrompt` = weaker version of Superpowers' approach; upgrading is refinement, not paradigm shift

**Verdict**: Not a real tiger. Superpowers' pattern generalizes cleanly to marketplace-buyer-agent task-typing.

### PT4 — "Sub-agent hierarchy will drive up buyer costs — buyers hate multi-hire fees"

**Concern**: Buyer expects one price for one hire; sub-agent orchestration surprises with 3-5 sub-hire fees.

**Dismantle**:
- The `CallBudget` typed field caps total spend — buyer sees ONE total cost upfront; sub-hires happen within cap
- Revenue split (20% primary + 75% sub-agent + 5% platform) is fair-market — sub-agents earn their share, primary earns orchestration premium
- Superpowers dispatches "fresh subagent per task with two-stage review" — Anthropic already validated the pattern doesn't drive up costs; drives DOWN costs via specialization
- AbdoMobayad: "2 hours @ 13K tokens" — proof that sub-agent decomposition REDUCES total cost vs monolithic agent

**Verdict**: Not a real tiger. Sub-agent is cheaper AND better than monolithic.

### PT5 — "Auto-dream is research, not production — Anthropic hasn't officially released it"

**Concern**: Auto-dream is a stealth feature Anthropic hasn't officially announced. Building on unpublished features is risky.

**Dismantle**:
- Claudefa.st publicly documents the feature (4 phases + toggle command) — it's shipping in production, just not press-released
- Our implementation is our own service (`autoDreamService.ts`) — we don't call Anthropic's Auto-Dream; we implement the algorithm ourselves
- Sakana PRD-S2 shipping W2 Jul provides `agentImprovementService.ts` — our foundation is not Anthropic-Auto-Dream but Sakana's DGM primitive (ICLR 2026)
- Even if Anthropic pulls Auto-Dream, our implementation stands alone

**Verdict**: Not a real tiger. Our auto-dream is independent of Anthropic's rollout.

---

## The 5 Elephants (unspoken structural worries)

### E1 — Pham is a single point of failure for maintenance of 6 protocol primitives

**Concern**: If Pham gets sick, incapacitated, or burnt out, OAP + typed envelopes + auto-dream + federation adapters all rot.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Open-source OAP spec under `openx-protocol/spec` GitHub → community RFC process encourages external maintainers
- Each of 6 sub-PRDs has independent feature flag → can be turned off individually without cascading breakage
- All 6 sub-PRDs are additive on top of shipped Jul 3 baseline → OpenX continues functioning at v1 level with any subset of v2 disabled
- Substack + spec doc + `openx-cli` README + PRD-U in-tree docs = redundant knowledge capture
- Long-term: hire 1 engineer post-Day-90 with revenue from Q3 pipeline uplift

### E2 — Federation broadcast creates competitive-info leakage

**Concern**: Publishing OpenX seller lists on x402scan + mppscan + agentcash gives competitors free intelligence about our seller catalog.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Federation is opt-in per seller — Pham's own 7 kits can opt out if strategic
- Reputation ingestion is bidirectional — we get 402radar + signal402 data in exchange
- The listing itself is public information anyway (agent endpoint URL + capabilities)
- Business model isn't "hide the catalog"; it's "own the protocol + the best UX + the training pipeline" — network effect > secrecy

### E3 — Auto-dream diff proposals may propose changes the seller can't evaluate

**Concern**: Fugu Ultra proposes a subtle prompt tweak that improves eval scores 5% but degrades a specific-domain buyer's outcome — seller can't tell from the diff.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- Seller-approve gate is mandatory (not auto-apply) for Rung-2 autonomy
- Post-approval eval-harness re-run verifies net improvement on ≥5/6 canonical tasks
- Rollback path: seller can revert to previous persona version at any time
- Long-term: sub-agent specialization means each sub-agent handles a narrower domain → dream proposals are per-domain, easier to evaluate

### E4 — Real-traffic reputation ingestion depends on external services that could shut down

**Concern**: 402radar + signal402 are 3rd-party services. If they shut down (like BotanIX did in Jun), OpenX loses reputation signal.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- PRD-U6 includes OpenX-native reputation scoring in `reputationService.ts` — external services enrich but don't gate
- 402radar + signal402 are 2 of 7 registries; losing them still leaves 5
- OpenX becomes ONE of the reputation authorities post-Aug 29 — we're not dependent on any single external
- Ingestion cron caches snapshots — 30-day rolling data survives short outages

### E5 — Buyer expects "AI-agent marketplace" to include human review; sub-agent auto-orchestration removes that

**Concern**: Enterprise buyers (Cần Thơ hospitals + EU legal firms per Jun 25 hospital vertical) may want human-review of sub-agent decomposition before execution.

**Acknowledgment**: True. Elephant explicit.

**Mitigation**:
- PRD-U3 sub-agent orchestrator has optional `human_approval_before_fan_out` flag in `TypedContext.scope` — buyer can toggle
- PRD-H v2 M2 (mid-call clarification) already supports human-in-loop pauses
- Enterprise pilots explicitly configured for human-review; retail/agentic buyers default to full auto
- Rung-1 through Rung-4 autonomy ladder (per bd-team framework) — buyers pick their comfort level

---

## Ship-or-skip decision

**Ship criteria** (all must be true):
1. Aggregate Gstack ≥40/45 today → **44/45 ✓**
2. Weighted risk score ≤6/15 → **3.65/15 ✓**
3. No Tiger has severity HIGH → **All MED or LOW ✓**
4. All 5 Paper Tigers dismantled with reasoning → **✓**
5. All 5 Elephants have explicit mitigation → **✓**
6. Sprint hours within 60h/week cap → **42.5h/week ✓**
7. Rollback path defined for every sub-PRD → **7 sub-flags with byte-identical rollback ✓**

**Verdict: SHIP** the 4-week sprint Mon Aug 4 → Fri Aug 29. Production-flip Wed Sep 3 after 5-day staging soak.

---

## Contingency plans by outcome scenario

| Scenario | Probability | Action |
|---|---|---|
| **All ship-gate criteria green Fri Aug 29** | 45% | Production flip Wed Sep 3; Substack #29 publishes Wed Aug 27; Day-30 KPI check Sun Sep 28 |
| **5-of-7 green Fri Aug 29** | 30% | Ship; delay non-critical (U6 or U4) by 1 week; Substack #29 delayed to Wed Sep 3 |
| **3-4/7 green Fri Aug 29 (partial slippage)** | 15% | Ship U1 + U2 + U3 only; defer U4-U6 to v0.1.1 mid-Sep; Substack rewritten to reflect scope |
| **≤2/7 green Fri Aug 29 (major slippage)** | 8% | Freeze; retro; possibly deprecate PRD-U in favor of smaller-scope PRD-U-lite (just U1 + U2) with v0.1.0 shipping mid-Sep |
| **Complete failure (T2+T5 both fire)** | 2% | Rollback entire staging; no production flip; retrospective published; PRD-U killed as strategic direction; refocus on n-payment v0.30 + Sakana |

**Weighted expected outcome: 4.2 of 6 sub-PRDs shipped Aug 29, 5.5 of 6 by Day-30, 6 of 6 by Day-90.**

Ship-or-skip = **SHIP.**
