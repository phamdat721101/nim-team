# 08 — Pre-Mortem (5 Tigers + 5 Paper Tigers + 5 Elephants)

> Stress test of the 30-day bd-team agent-OS upgrade plan. Tiger = real risk; Paper Tiger = sounds scary, isn't; Elephant = unspoken concern.

## 5 Tigers (real launch-blocking risks)

### Tiger T1 — GOAT bootcamp deadline displaces bd-studio time

**Probability**: 60%
**Impact**: Week 1 bd-studio work delayed by 3-5 days
**Why it's real**: GOAT bootcamp deadline is Jun 24. bd-studio Week 1 ends Jun 22. If GOAT submission needs more than 1.5h/day on Jun 23-24, the bd-studio T1.6/T1.7/T1.8 prompt-file tasks slip.
**Mitigation**:
- Front-load the simple bd-studio tasks (T1.1, T1.2) on Mon Jun 16 evening
- The orchestrator scaffold (T1.9, 90 min) is the only critical path; protect that slot
- If slip happens, defer Week 1 widget (T1.10) to Week 2 — total deliverable count unchanged

### Tiger T2 — Agent at Rung 2 produces drift faster than Pham can correct

**Probability**: 50%
**Impact**: 1-2 weeks of cleanup; possible R2 → R1 demotion
**Why it's real**: lead-DM-replier sending DMs in Pham's voice can leak in 7 days. Drift that takes 5 min to spot but compounds.
**Mitigation**:
- Validators (T2.5 + T2.6 + T3.6) catch most drift before it ships
- Evals (T2.9, T3.4, T4.2) detect drift across drafts
- Promotion rule (7 days zero-edits) is conservative; demotion is fast
- Pham's morning bootup includes "agent rung-log review" — 30 sec scan

### Tiger T3 — Validators + evals add more friction than they remove

**Probability**: 40%
**Impact**: Pham bypasses the validators to ship faster, debt accumulates
**Why it's real**: Validators that are slow or noisy get disabled. Evals that don't catch real bugs get ignored.
**Mitigation**:
- Each validator must run in <2 seconds (CI-test locally before adding)
- Each eval test must be a regression Pham *actually* cares about, not a synthetic
- Friday cash-gate retro audits "was the validator useful this week?" — kill non-useful ones

### Tiger T4 — bd-studio orchestrator becomes its own product surface that needs maintenance

**Probability**: 35%
**Impact**: Pham spends 5 hr/week maintaining bd-studio instead of shipping product
**Why it's real**: We've all seen "internal tool" projects swallow team time. This is exactly that risk.
**Mitigation**:
- Orchestrator scope locked: 200 LOC Python, no DB, no web UI, no auth
- Every Friday cash-gate, audit "did bd-studio save more time than it cost?" — if no for 2 weeks, freeze + revert
- Use Claude Cowork or LangGraph standard patterns; don't invent

### Tiger T5 — Substack #16 exposes the agent-OS pattern, competitors copy

**Probability**: 25%
**Impact**: Loss of contrarian-defensible (F12) — 3/3 → 2/3
**Why it's real**: Public Substack post about a working pattern invites duplication. Theo Taba pattern is already public so the moat is execution, but exposing it earlier reduces lead time.
**Mitigation**:
- Substack #16 publishes Day-30 (Jul 14), AFTER 4 weeks of working state. Imitators need 4 weeks lead time.
- The Vietnamese-language layer + Pham's specific 14-topic brain remains non-forkable
- Substack itself drives subscribers (F4 leader-in-growing-space) — net positive

## 5 Paper Tigers (sound scary, aren't)

### Paper Tiger PT1 — "I need a fancy LangGraph setup with multi-agent coordination"

**Reality**: bd-studio v0 is single-agent-at-a-time. Multi-agent coordination is Week 5+ aspirational. For 30 days, one orchestrator + per-agent context is enough.

### Paper Tiger PT2 — "I need a vector DB for the brain"

**Reality**: Garrett (WorkOS) explicitly said "no RAG database for us." Smart context-injection beats RAG for our scale (~800K markdown). Brain is queryable via grep + structured markdown sections; no embeddings needed.

### Paper Tiger PT3 — "Claude Opus is too expensive"

**Reality**: Garrett said the same and they pay Opus pricing willingly because quality > cost. For Pham's volume (estimated ~$50/mo Opus + $20/mo Sonnet for execution), this is non-issue.

### Paper Tiger PT4 — "I need to learn LangGraph deeply first"

**Reality**: bd-studio v0 uses ONE LangGraph node (the orchestrator) and 4-6 tool nodes (one per integration). Total LangGraph surface = ~30 lines of Python. Learn-by-doing, no upfront tutorial cycle.

### Paper Tiger PT5 — "Agents will fail at Vietnamese-language outputs"

**Reality**: Claude Sonnet 3.5+ is fluent in Vietnamese. The lead-DM-replier draft for sqrDAO has been tested informally already (Pham's manual prompts). Quality at R1 (Pham reviews) is verifiable; promotion to R2 only if 7 days zero-edits.

## 5 Elephants (unspoken worries)

### Elephant E1 — "Am I building infra instead of revenue?"

**Honest answer**: bd-studio is internal infra; it doesn't generate revenue directly. The justification is leverage: 39h invested over 30 days returns ~30h/week of saved future time. Break-even at Day-37. But this is real risk if the leverage doesn't materialize.

**Test**: Friday Jul 11 cash-gate. If GOAT bootcamp submission Jun 24 + n-payment v0.26 progress + Substack throughput haven't accelerated by Jul 11, bd-studio is over-engineered. Cut scope.

### Elephant E2 — "Pham is already doing 60h/week. Adding 1.4h/day = 65h/week. Is this sustainable?"

**Honest answer**: 60h target was inclusive of "tool-building + research-session-writing" generally. bd-studio time displaces some of the manual-research time (because agents start handling parts of it). Net new time should be closer to 0.5h/day after Day-7.

**Test**: L5 energy lever. If Pham scores ≤ 2 for 3 days in any week, pause bd-studio Work and execute only the Sun-rest-mandatory rule.

### Elephant E3 — "Will agents actually work for an Asian operator? Most agent-OS examples are SF-centric."

**Honest answer**: Florian Darroman is in France, runs 13 agents from a $600 Mac Mini. Pham is in HCMC. Geography doesn't change the orchestration. Vietnamese-language layer is an *advantage* (less competition for that DevRel surface).

### Elephant E4 — "What if Anthropic ships a bd-studio competitor in Q3?"

**Honest answer**: They will. Claude Cowork is already 80% of bd-studio. Claude Skills (June 2026 launch) overlaps with bd-team's skill folder. Net effect: our bd-studio v0 should be **portable** — when Claude ships native, we migrate. Don't lock into LangGraph if it slows the migration.

**Mitigation**: Keep orchestrator code under 200 LOC. Keep prompts in markdown not in code. Keep widgets in pure HTML/JS. All of these port to Claude Cowork in <1 day each.

### Elephant E5 — "The Studio pattern is great for WorkOS at 200 employees. Is it overkill for 1 Pham?"

**Honest answer**: At 1 person, you don't need Studio's per-user permissioning. You don't need org-level connectors. You don't need a Slack bot front-end if Telegram is your home. **You need: Sequencing + Layering + Validation. Three layers.** The other layers are aspirational.

The 30-day plan is honest about this — Gaps 6, 8, 10, 11 are explicitly P2/Week-5+, not Day-30.

## The cross-cutting verdict

**The plan is right-sized.** Tigers T1-T5 are all manageable. Paper Tigers PT1-PT5 are correctly named (don't waste time on them). Elephants E1-E5 are honest concerns; mitigations are concrete.

**Highest-leverage risk reduction**: aggressive scope-locking at v0. 12 prompt files + 200-LOC orchestrator + 3 widgets + 5 validators + 5 eval files = the entire surface. Anything beyond this in the first 30 days is scope creep.

## The single-line decision rule

> If at the Friday Jul 11 cash-gate, **fewer than 3 of the following are true**, cut bd-studio scope:
> 1. Sequencing layer installed and used by every agent invocation
> 2. ≥ 2 agents running at Rung 2 with zero edits in last 7 days
> 3. ≥ 2 widgets shipped and used in Friday cash-gate retro
> 4. Pham's L5 energy avg ≥ 3.5 across the 4 weeks
> 5. GOAT bootcamp submission + n-payment v0.26 progress + 1 Substack post each shipped on schedule

If 3+ are true: continue + extend.
If 2 are true: hold scope, ship Substack #16, defer further work.
If <2 are true: revert to pre-Jun-15 state, lessons-learned post.

The decision rule prevents sunk-cost commitment.
