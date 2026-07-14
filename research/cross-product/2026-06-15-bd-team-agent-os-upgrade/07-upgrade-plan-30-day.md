# 07 — 30-Day Upgrade Plan (bd-team Agent-OS v2)

> Sprint window: **Jun 16 → Jul 15, 2026**. Total Pham time: ~42h. Avg: 1.4h/day. Fits inside existing GOAT bootcamp Jun 24 + n-payment v0.26 Sep 7 sprints.

## Week 1 (Jun 16-22) — Sequencing + 1st widget + 1st agent

### Day 1 — Mon Jun 16 (also GOAT bootcamp day 1 + Mon ship-day)

**bd-studio time slot**: 19:00-19:45 (inside the Substack/US-DM evening block; bd-studio work doesn't displace ship-day deep blocks)

- [ ] **T1.1** Create `_brain/prompts/` folder + `base.md` skeleton (15 min)
- [ ] **T1.2** Create `_brain/prompts/sequencing.md` with preflight checklist + context-injection rules (30 min)

### Day 2 — Tue Jun 17

- [ ] **T1.3** Create `_brain/prompts/org-rules.md` (file locations, voice, anti-patterns) (30 min)
- [ ] **T1.4** Create `_brain/prompts/agents/lead-DM-replier.md` per-agent prompt with sequencing wired in (45 min)

### Day 3 — Wed Jun 18

- [ ] **T1.5** Add the **distrust-outdated rule** as Section 1 of `base.md` (15 min)
- [ ] **T1.6** Create `_brain/prompts/tools/lighthouse-pipeline.md` per-tool context (30 min)

### Day 4 — Thu Jun 19

- [ ] **T1.7** Create `_brain/prompts/tools/research-search.md` per-tool context (30 min)
- [ ] **T1.8** Create `_brain/prompts/tools/brain-query.md` per-tool context (30 min)

### Day 5 — Fri Jun 20 (cash-gate day)

- [ ] **T1.9** Implement minimal `bd-studio.py` orchestrator (single Python file, 200 LOC) — accepts a question, runs preflight, layers prompts, calls Claude Opus, returns output (90 min — this is the deep-block work)

### Day 6 — Sat Jun 21 (XRPL Japan demo day, only if buffer permits)

- [ ] **T1.10** First widget v0: `lighthouse-pipeline.html` — 1 HTML file with embedded JS that reads `_brain/sales/lighthouse-pipeline.md` and renders a live-status table (60 min)

### Day 7 — Sun Jun 22 (REST DAY — DO NOT WORK)

- ❌ Sun rest is mandatory. This is the cadence rule. Don't violate it.

**Week 1 deliverables**: Sequencing layer installed (5 prompt files) + 1 orchestrator scaffold + 1 widget. **Total time: ~6 hours.**

---

## Week 2 (Jun 23-29) — Layering + agent-1 (lead-DM-replier R1) + 2nd widget

### Day 8 — Mon Jun 23

- [ ] **T2.1** Wire `lead-DM-replier` agent at Rung 1 — uses Pham's voice, drafts a Mon morning DM to sqrDAO (45 min)
- [ ] **T2.2** Run the agent. Pham reviews. Track: did the agent's output need edit, or send-as-is? Log in `_brain/cadence/agent-rung-log.md` (15 min)

### Day 9 — Tue Jun 24 (GOAT bootcamp deadline — bd-studio low priority)

- [ ] **T2.3** Quick fix: agent's prompt iteration based on Day-8 feedback (30 min)

### Day 10 — Wed Jun 25

- [ ] **T2.4** Begin 2nd widget: `cash-arrival-trend.html` — chart of weekly cash + MRR (60 min)
- [ ] **T2.5** Add validator: `_brain/validators/check-links.py` — for any agent output, verify all referenced URLs resolve (30 min)

### Day 11 — Thu Jun 26

- [ ] **T2.6** Add validator: `_brain/validators/check-files.py` — verify all referenced files exist (30 min)
- [ ] **T2.7** Wire validators into `bd-studio.py` — every agent output runs validators before returning (45 min)

### Day 12 — Fri Jun 27 (cash-gate)

- [ ] **T2.8** Cash-gate retro now reads from `cash-arrival-trend.html` widget instead of manual log scan (15 min — saves time every Friday after this)

### Day 13 — Sat Jun 28

- [ ] **T2.9** Eval harness scaffold: `_brain/evals/lead-DM-replier.yaml` — 3 test cases (45 min)

### Day 14 — Sun Jun 29 (REST)

- ❌ Sun rest.

**Week 2 deliverables**: 1 agent at R1 + 2nd widget + 2 validators + 1st eval. **Total time: ~5.5 hours.**

---

## Week 3 (Jun 30-Jul 6) — Validation + agent-2 (lighthouse-checkin R1) + grant-drafter R2 + 3rd widget

### Day 15 — Mon Jun 30 (Mon ship-day)

- [ ] **T3.1** Wire `lighthouse-checkin` agent at Rung 1 (45 min)

### Day 16 — Tue Jul 1 (OpenLoop sprint Day 1 — bd-studio low priority)

- [ ] **T3.2** Wire `grant-drafter` agent at Rung 2 — drafts grant sections, Pham approves (60 min)

### Day 17 — Wed Jul 2

- [ ] **T3.3** 3rd widget: `weekly-retro.html` — Fri cash-gate dashboard (75 min)

### Day 18 — Thu Jul 3

- [ ] **T3.4** Eval suite: 3 test cases each for `lighthouse-checkin` + `grant-drafter` (60 min)

### Day 19 — Fri Jul 4 (cash-gate)

- [ ] **T3.5** First Friday cash-gate that uses all 3 widgets in retro (15 min — bd-studio output is the retro)

### Day 20 — Sat Jul 5

- [ ] **T3.6** Add `validate-output-completeness.py` — for grant-drafter output, verifies all required sections present (45 min)

### Day 21 — Sun Jul 6 (REST)

**Week 3 deliverables**: 2 more agents (R1 + R2) + 3rd widget + completeness validator + 9 eval test cases. **Total time: ~5 hours.**

---

## Week 4 (Jul 7-13) — substack-drafter R2 + operator-meta R1 + Rung promotion

### Day 22 — Mon Jul 7 (Mon ship-day)

- [ ] **T4.1** Wire `substack-drafter` agent at Rung 2 (45 min)

### Day 23 — Tue Jul 8

- [ ] **T4.2** Eval test for substack-drafter (30 min)
- [ ] **T4.3** Audit: which Week-1 agents have run 7+ days at Rung 1 with zero edits? Promote to Rung 2 (15 min)

### Day 24 — Wed Jul 9

- [ ] **T4.4** Wire `operator-meta` agent at Rung 1 — once a week, audits the cadence files and flags drift (45 min)

### Day 25 — Thu Jul 10

- [ ] **T4.5** Brain-query skill: `_brain/skills/brain-query.md` — agent invokes this to read `_brain/` natively (60 min)

### Day 26 — Fri Jul 11 (cash-gate, Day-30 retrospective)

- [ ] **T4.6** Day-30 retro using `weekly-retro.html` widget. Score Gstack 15-frame again. Compare to baseline. (45 min)
- [ ] **T4.7** Decide: does anything from P2 (gaps 6, 8, 10, 11) start now or defer to Q3? (15 min)

### Day 27 — Sat Jul 12

- [ ] **T4.8** Documentation: `bd-studio/README.md` — 1 page on how the agent-OS works for Pham's future self (45 min)

### Day 28 — Sun Jul 13 (REST)

**Week 4 deliverables**: 2 more agents + brain-query skill + Day-30 retro. **Total time: ~4.5 hours.**

---

## Days 29-30 (Jul 14-15) — buffer + Substack + retro publish

### Day 29 — Mon Jul 14

- [ ] **T5.1** Substack #16: "How I Built bd-team's Agent-OS in 30 Days" (90 min — Mon ship-day Substack publish)

### Day 30 — Tue Jul 15

- [ ] **T5.2** Tweet thread + LinkedIn drop linking to Substack (15 min)
- [ ] **T5.3** Telegram drop to Vietnamese-language audience (15 min)
- [ ] **T5.4** Final Gstack score + workspace README update (15 min)

---

## Total time budget

| Week | Time | Cum |
|---|---|---|
| Week 1 | ~6h | 6 |
| Week 2 | ~5.5h | 11.5 |
| Week 3 | ~5h | 16.5 |
| Week 4 | ~4.5h | 21 |
| Days 29-30 | ~3h | 24 |
| **Plus implicit time** (running agents daily, reviewing outputs, ~30 min/day x 30) | **~15h** | **~39h** |
| **Total Pham time over 30 days** | **~39h** | **avg 1.3h/day** |

## Success criteria (Day-30 checkpoint Jul 14)

| Criterion | Threshold | How to verify |
|---|---|---|
| Sequencing layer installed | All 5 prompt files exist | `ls _brain/prompts/sequencing.md` etc. |
| Layering layer installed | base + org-rules + 5 per-tool + 5 per-agent = 12 files | `ls _brain/prompts/` |
| Validation gate active | Every agent runs validators | Check `bd-studio.py` orchestrator |
| Distrust-outdated rule active | First section of `base.md` | `head -20 _brain/prompts/base.md` |
| 3 widgets shipped | lighthouse + cash + retro | Open each `.html` |
| 5+ agents at R1+ | lead-DM-replier R2, lighthouse-checkin R1, grant-drafter R2, substack-drafter R2, operator-meta R1 | `cat _brain/cadence/agent-rung-log.md` |
| Evals harness | 3-5 test cases per agent | `_brain/evals/*.yaml` |
| Substack #16 published | Public URL live | phamnim.substack.com |
| Gstack 44/45 | F3 + F10 + F11 + F12 all at 3/3 | Re-score per `05-gstack-15-frame-scoring.md` |

## What success unlocks

After Day-30, Pham has:

1. **Reliable agent layer** — agents that work without supervision (Rung 2-3) on routine tasks
2. **Self-serve dashboards** — Pham checks lighthouse + cash + retro in seconds, not minutes
3. **Compounding intelligence** — every week, the brain layer + skills + agents get more powerful without proportional effort
4. **Public proof** — Substack #16 = public artifact validating the pattern; potential cross-link to Anthropic Claude Skills + WorkOS DevRel
5. **Day-60 acceleration** — the $1K/day cash run-rate target moves from "possible with overtime" to "comfortable inside 50h/week"

## What's NOT in this plan

Explicit non-goals:

- ❌ Building a SaaS product called "bd-studio" — this is internal infra, not a productized SaaS
- ❌ Open-sourcing the orchestrator before Day-90 (needs proven internal use first)
- ❌ Multi-user / multi-tenant — Pham only
- ❌ Web UI — Telegram + dashboard widgets only
- ❌ Vector DB / RAG — confirmed not needed (Studio talk + market consensus)
- ❌ Deferring Mon Jun 16 ship-day for bd-studio — bd-studio always slots into 19:00-19:45 evening block, never displaces deep blocks

## Risks (full pre-mortem in `08-pre-mortem.md`)

Top 3 risks:
1. **GOAT bootcamp Jun 24 deadline eats more than expected time** — mitigation: Week 1 bd-studio work is small (6h total), most of it can defer to Week 2 if needed
2. **Studio-pattern is over-engineered for 1 person** — mitigation: ship v0 minimal (12 prompt files + 200 LOC orchestrator + 3 widgets), iterate
3. **Agents at R2 produce more drift than no agents** — mitigation: validators + evals catch drift; if drift > Pham's edit time, demote agent back to R1 or pause it
