# 05 — Camcorder method 30-day rollout

> Day-by-day plan to move the bd-team from "Pham does everything" to "Pham + 4 named agents." Mirrors the structure of the existing 30/60/90 plans in [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/04-action-list-by-project.md`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/04-action-list-by-project.md). Every day has a numbered task, an output, and an acceptance criterion.

---

## Pre-Day-1 setup (Sunday Jun 7 — today)

| # | Task | Output | Time |
|---|---|---|---|
| 0.1 | This research session ✅ | 6-file session at `cross-product/2026-06-07-ai-as-employee-business-frame/` | 2h |
| 0.2 | DM Dan Martell "YouTube OS" on Instagram for the AI Company OS playbook | Reference-architecture document in inbox | 5 min |
| 0.3 | Subscribe to Liam Ottley + Florian Darroman newsletters (cohort context) | Inbox feeds | 10 min |
| 0.4 | Create `bd-team/_agents/` directory in workspace | Empty directory ready for prompt-library files | 1 min |
| 0.5 | Create `bd-team/_agents/README.md` listing the 4 named agents to ship | Decision artifact | 15 min |

---

## Week 1 (Mon Jun 8 → Sun Jun 14) — record + bootstrap

### Day 1 — Mon Jun 8 — Camcorder method × 5 workflows

> *"Get on a Zoom session by yourself, share screen, record. While you're talking, you record the screen. AI takes snapshots and the transcript."* — Dan Martell

| # | Task | Output | Time |
|---|---|---|---|
| 1.1 | Record Pham doing 5 representative workflows (1 hour each, screen + audio + transcript) | 5 raw transcript files in `_ingest/2026-06-08-bd-team-camcorder/` | 5h |
| 1.2 | Workflow 1: Discord DM read + reply session (live during recording) | `wf-01-discord-dm-reply.md` | 60min |
| 1.3 | Workflow 2: Cold outbound DM drafting | `wf-02-cold-outbound.md` | 60min |
| 1.4 | Workflow 3: Grant portal application drafting (live, against current open grant) | `wf-03-grant-drafting.md` | 60min |
| 1.5 | Workflow 4: Substack drafting (live, take Substack #4 first 10%) | `wf-04-substack-drafting.md` | 60min |
| 1.6 | Workflow 5: Lighthouse-customer 14-day check-in (template for future agent) | `wf-05-lighthouse-checkin.md` | 60min |

**Acceptance:** 5 transcripts in `_ingest/`, total ~25–35K chars. Workflow 1's transcript is the input for the lead-DM agent (highest priority).

### Day 2 — Tue Jun 9 — agent prompt library scaffold

| # | Task | Output |
|---|---|---|
| 2.1 | Feed Workflow-1 transcript into Claude Code with prompt: *"Distill this into a 2000-word agent system-prompt for replying to X/Discord DMs in Pham's voice"* | `_agents/lead-dm-replier.md` (system prompt) |
| 2.2 | Feed Workflow-3 transcript → grant-drafting agent prompt | `_agents/grant-drafter.md` |
| 2.3 | Feed Workflow-4 transcript → Substack-drafting agent prompt | `_agents/substack-drafter.md` |
| 2.4 | Feed Workflow-5 transcript → lighthouse-checkin agent prompt | `_agents/lighthouse-checkin.md` |
| 2.5 | Create the operator-meta-agent prompt (delegates to specialists) | `_agents/operator-meta.md` |
| 2.6 | Document the n-payment MCP route for each agent | `_agents/README.md` extended |

**Acceptance:** 5 system prompts checked into git. Each is ≤ 2K words; each names its specific scope.

### Day 3 — Wed Jun 10 — wire n-payment MCP as agent runtime (the dogfood)

| # | Task | Output |
|---|---|---|
| 3.1 | Spin up `n-payment@0.22.1` MCP server locally | `npx n-payment mcp` running |
| 3.2 | Connect Manus / Claude Code subagent to the local MCP | First paid agent call routed |
| 3.3 | Generate dashboard URL for dogfood revenue tracking | `localhost:8080` showing $0.001 per agent call |
| 3.4 | Document the dogfood pattern in `_agents/dogfood-config.md` | Repeatable for other operators |

**Acceptance:** First AI agent call completes via n-payment MCP server. **bd-team is officially lighthouse customer #1 for n-payment.**

### Day 4 — Thu Jun 11 — Get Revieo for X/Discord DMs (the Stage-2 unblock)

| # | Task | Output |
|---|---|---|
| 4.1 | Sign up for Get Revieo Pro tier (~$99/mo) | account live |
| 4.2 | Connect X/Twitter and Discord accounts | inbound DMs feed Get Revieo |
| 4.3 | Upload `_agents/lead-dm-replier.md` system prompt | agent configured |
| 4.4 | **Manual approval mode** — every AI reply gated on Pham's click | quality gate |
| 4.5 | First 5 replies sent (with Pham approving each) | First measurable lead-stage acceleration |

**Acceptance:** ≥5 X/Discord DMs replied to via AI on Day 4. Approval rate ≥80% (lower threshold during shakeout).

### Day 5 — Fri Jun 12 — refine + measure

| # | Task | Output |
|---|---|---|
| 5.1 | Review approval rate from Day 4 | Doc in `_agents/lead-dm-replier-iteration-log.md` |
| 5.2 | Tighten system prompt based on rejected replies | v2 prompt |
| 5.3 | Re-record 1 corrective DM session (Camcorder iteration) | Workflow refinement |
| 5.4 | Send 10 more DMs Day 5 with v2 prompt | Approval rate measured |

**Acceptance:** Approval rate ≥90% on Day 5 with v2 prompt.

### Day 6 — Sat Jun 13 — Apex (lead scraping)

| # | Task | Output |
|---|---|---|
| 6.1 | Sign up for Apex (~$50/mo) | account live |
| 6.2 | Configure 4 weekly scrapes — XRPL/Stellar/Initia/NEAR foundation/grant-officer roster | 4 named pipelines |
| 6.3 | Run first scrape | Initial lead list (~50–200 contacts) |
| 6.4 | Pipe leads into Get Revieo (qualified outbound DM cohort) | First outbound campaign queued |

**Acceptance:** First Apex scrape completes; ≥50 prospects identified for cold outbound.

### Day 7 — Sun Jun 14 — Week-1 retro

| # | Task | Output |
|---|---|---|
| 7.1 | Measure: Pham hours reclaimed (Day 4–7); DMs replied; cold outbound queued; dogfood revenue | `_agents/week-1-retro.md` |
| 7.2 | Decide: any agent retired? any new agent prioritized? | Updated 30-day plan |
| 7.3 | Mid-roll Substack draft started: *"Day 7 of replacing my BD ops with AI agents."* | First teaser post |

**Acceptance:** Public-Day-7 status snapshot ready (could be tweet or Substack teaser).

---

## Week 2 (Mon Jun 15 → Sun Jun 21) — go autonomous on leads + add outbound

### Day 8 — Mon Jun 15 — autonomous DM mode

| # | Task | Output |
|---|---|---|
| 8.1 | Switch Get Revieo from manual-approval to autonomous mode for replies < 100 chars | First fully-AI-handled DM thread |
| 8.2 | Manual approval retained for replies ≥ 100 chars (the high-stakes ones) | Hybrid mode |
| 8.3 | Pham checks log every morning; spot-check + correction | Daily 15-min ritual |

**Acceptance:** ≥30 DMs handled autonomously by Day 14; <2 corrective interventions.

### Day 9–11 — Cold outbound activation

| # | Task | Output |
|---|---|---|
| 9.1 | Manus + Get Revieo combined: cold outbound to Apex's 50+ qualified leads | First batch of 50 cold DMs sent |
| 10.1 | Track open / reply rates; A/B 3 prompt variants | Quantified per-prompt metrics |
| 11.1 | Iterate winning prompt to v3 | Next batch of 100 cold DMs |

**Acceptance:** First measurable inbound conversion (≥2 grant-officer / foundation-lead replies) by Day 11.

### Day 12 — Thu Jun 18 — Substack-drafting agent live

| # | Task | Output |
|---|---|---|
| 12.1 | Substack #4 first-10% session (Pham defines: title + thesis + 5 anchor sentences + dashboard screenshots reference) | `_agents/substack-drafter.md` v1 input |
| 12.2 | Claude Code drafts middle 80% (~2500 words) | Draft ready for review |
| 12.3 | Pham final-10% (voice edits, cut 200 words, schedule) | Substack #4 drafted (post-only-on-Day-30) |

**Acceptance:** First AI-drafted Substack reads like Pham wrote it (subjective; Pham approves).

### Day 14 — Sat Jun 20 — Week-2 retro

| # | Task | Output |
|---|---|---|
| 14.1 | Measure: hours reclaimed, conversions, dogfood revenue | `_agents/week-2-retro.md` |
| 14.2 | Decide: which agent has earned full autonomy? | Decision log |

**Acceptance:** Net Pham time reclaimed ≥ 10 hrs/wk by Day 14. Dogfood revenue ≥ $1.

---

## Week 3 (Mon Jun 22 → Sun Jun 28) — retention + grant agent

### Day 22 — Mon Jun 22 — Latch (or DIY) for lighthouse retention

> Note: this aligns with v0.23 ship day for n-payment. Pham can go quieter on engineering and lean into BD agent build.

| # | Task | Output |
|---|---|---|
| 22.1 | Sign up for Latch (or build a DIY n-payment-MCP-served check-in agent) | retention pipeline live |
| 22.2 | Load all current grant recipients + lighthouse customers | ~5–10 customers in pipeline |
| 22.3 | Configure 14/30/60/90-day check-in cadence | First check-in fires Day 23 |
| 22.4 | Pipe responses into Pham's Discord (escalation channel) | One-touch retention layer |

**Acceptance:** ≥3 lighthouse customers receive Day-22 check-in; ≥1 reply within 48h.

### Day 23–28 — refine grant-drafting agent + Your Atlas activation

| # | Task | Output |
|---|---|---|
| 23.1 | Sign up for Your Atlas (~$200/mo) | call-qualifying ready |
| 24.1 | First Your Atlas call (Pham listens in initially) | first prospect-qualification recording |
| 26.1 | Grant-drafting agent runs on next 3 grant submissions (auto-drafted, Pham final-10%) | 3 grants submitted at AI speed |
| 28.1 | Cross-product agent persona library refined (n-payment / OpenX / Kinetic personas) | per-product context snippets |

---

## Week 4 (Mon Jun 29 → Mon Jul 6) — ship the retro + open-source

### Day 29 — Mon Jul 6 — Substack #4 publish

| # | Task | Output |
|---|---|---|
| 29.1 | Final-10% on Substack #4 | Post live |
| 29.2 | Tweet thread (8 tweets) | Thread fired |
| 29.3 | DM Dan Martell with the post + thanks | Outreach sent |

**Acceptance:** Substack #4 live; tweet thread fired; ≥1 reply from anyone in the named tools' communities (Manus, Get Revieo, Your Atlas, Latch, Apex).

### Day 30 — Mon Jul 6 — open-source `bd-team-agents`

| # | Task | Output |
|---|---|---|
| 30.1 | Create public repo `bd-team-agents` on GitHub | Public link |
| 30.2 | Add the 5 system-prompt files (sanitized — no Pham private context) | Reusable scaffolding |
| 30.3 | README explains the dogfood + n-payment integration | Repo readable |
| 30.4 | Tweet the repo link | Open-source amplifier |

**Acceptance:** Repo live with ≥3 stars by Day 32 (organic).

---

## Day 30 measurable targets

| Metric | Day 0 | Day 30 target | How measured |
|---|---|---|---|
| Pham BD hours / week | ~45 | ≤ 25 | Self-reported |
| BD-output / Pham-hour | 1× (baseline) | ≥ 2× | Outputs counted (DMs / grants / posts / check-ins) |
| AI-handled DMs / week | 0 | ≥ 50 | Get Revieo dashboard |
| Cold outbound DMs / week | 0 | ≥ 100 | Manus + Get Revieo |
| Lighthouse customer touches / month | 0 | ≥ 8 | Latch dashboard |
| Dogfood revenue routed via n-payment MCP | $0 | ≥ $5 | n-payment dashboard |
| Substack reads (cumulative #4) | 0 | ≥ 1000 | Substack analytics |
| Open-source repo stars | 0 | ≥ 3 | GitHub |
| New leads in pipeline | baseline | ≥ 200 | Apex + Get Revieo |
| Foundation/grant-officer replies | baseline | ≥ 5 | Inbox |

---

## Day 60 + Day 90 (forward-look)

| Day | Focus |
|---|---|
| **Day 60** | Hire fractional human operator (5 hrs/week, ~$500–1500/mo). They review the AI-agent output queue + escalate edges. Pham now has 1 human + 4 agents. **The bd-team is officially "operator-led" per the Forbes definition.** |
| **Day 90** | Add agent #5 — a content-repurposing agent (HeyGen / Submagic). Substack #4–8 content gets repurposed to 5 channels (X, LinkedIn, YouTube short, TikTok, Substack Notes). Distribution surface 5×. |

---

## Risk register

| Risk | Likelihood | Severity | Mitigation |
|---|---|---|---|
| AI reply embarrasses bd-team in public DM | Medium | High | Manual-approval mode Days 4–7; autonomous only after >90% approval rate |
| AI hallucinates a project fact in a grant pitch | Medium | High | Grant agent has read-only access to PRD-F templates only; all final-10% reviewed by Pham |
| Tool stack subscription cost exceeds reclaimed Pham value | Low | Low | Day-30 retro evaluates cost-vs-time-saved; cancel underperformers |
| Dogfood-via-n-payment-MCP breaks during sprint | Low | Medium | Use Claude Code direct API as fallback; n-payment route is the headline narrative, not a hard runtime dependency |
| Pham burns out during 30-day rollout (energy budget) | Medium | Medium | Day-7 retro is the early-warning signal; permission to slip individual days as needed |
| Get Revieo / Your Atlas raise prices or pivot during the 30 days | Low | Low | All four are venture-backed and stable; no pricing risk in this window |
| Lighthouse customers find AI check-in inappropriate | Low | Medium | Day-22 first batch sent to ONE customer first; iterate before scaling |

---

## Cross-references

- Source: [`01-source-summary.md`](./01-source-summary.md) (the playbook)
- Market context: [`02-market-intel-ai-as-employee.md`](./02-market-intel-ai-as-employee.md)
- BD chain audit: [`03-bd-team-application-matrix.md`](./03-bd-team-application-matrix.md)
- Gstack scoring: [`04-gstack-15-frame-application.md`](./04-gstack-15-frame-application.md)
- Companion playbook in workspace: [`../2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../2026-06-03-capitalflows-purr-gstack-universal-playbook/)
