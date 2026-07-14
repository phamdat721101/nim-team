# 00 — TL;DR

## What we found

bd-team has a **strong cadence layer** (5 levers + day theme + Mon ship-day + Fri cash-gate + Sun rest mandatory) and a **4-rung autonomy ladder** defined — but is missing the **agent-OS plumbing** underneath that the WorkOS Studio talk + Florian Darroman's 13-agent stack + Claude Cowork all converge on.

## The 3 patterns we're missing (from the video)

1. **Sequencing** — agents run preflight checks (tools connected? enough context?) before invoking; context is injected only at tool-call time, not preloaded
2. **Layering** — base prompt + org rules + per-tool context + explicit "DISTRUST outdated training data, hit primary sources"
3. **Validation** — agent always validates its work (run query → check returns data → only then deploy) before producing output

## The 3 patterns we're missing (from the market)

4. **Declarative-widget reuse** — once an agent produces output, the output runs without LLM cost on refresh (WorkOS Studio: widgets are JS code, not LLM-driven)
5. **Org-level integration proxy** — one person sets up the integration, role-based default access (vs per-user Pham-only setup we have today)
6. **Evals harness** — same evals in staging + production for parity (we have zero evals)

## bd-team Gstack today: 38/45 (per `05-gstack-15-frame-scoring.md`)

- F1 cash flow: 3/3 (cadence locked, $1K/day target, 5-lever morning checklist)
- F2 convergence: 3/3 (5 concurrent ecosystem unlocks across XRPL/GOAT/Initia/Frax/OpenClaw window)
- F3 only-X: **1/3** (we run 6 products + bd-team but no team is doing this composition; could be 3/3 once Studio-pattern installed)
- F11 composability: **2/3** (cadence + brain compose, but brain isn't queryable by agents)
- F15 authenticity: 3/3 (30-day proof of work shipped)

## Path to 44/45 by Day-30

| Frame | Today | Day-30 | Action |
|---|---|---|---|
| F3 only-X | 1/3 | 3/3 | Ship Studio-pattern agent-OS — no other 1-person BD shop has it |
| F10 convenience | 2/3 | 3/3 | One bot replaces 5 dashboards (lighthouse-pipeline + cash-arrival + weekly-retro + grant-status + agent-status) |
| F11 composability | 2/3 | 3/3 | Brain becomes queryable: agent reads `_brain/` + `_ingest/` + `research/` and produces declarative widgets |
| F12 contrarian-defensible | 2/3 | 3/3 | Pham's 60h/week × 13 agents × 3 widgets = a configuration no team can fork |

## Top action: ship `bd-studio` v0 in 5 working days

A minimum-viable Studio for bd-team:
- **Slack-bot front-end** + **Notion/GitHub backend** + **LangGraph orchestrator** + **Claude Opus** for plan + **Claude Sonnet** for execution
- 3 reusable widgets at v0: lighthouse-pipeline-status / cash-arrival-trend / agent-rung-promotion-tracker
- 5 named agents at Rung 1-2: lead-DM-replier · lighthouse-checkin · grant-drafter · substack-drafter · operator-meta
- Sequencing (preflight) + Layering (context-per-tool) + Validation (output-pre-checks) baked in from Day 1

## Pipeline impact

- **No new revenue claim** — this is internal infrastructure, not product
- **Time leverage**: Pham's 60h/week × 1.5x effective output (per Florian's data) = ~90h/week equivalent capacity
- **Flow-on**: at +30 effective hours/week, the existing $30K cash + $5K MRR Day-30 target moves up to **$45K cash + $7.5K MRR Day-30** (50% probability)
- **Pre-mortem floor**: if bd-studio v0 ships at Day 7 instead of Day 5, we lose ~10% of the lift; still positive ROI

## 30-day rollout (top-line, full plan in `07-upgrade-plan-30-day.md`)

```
Week 1 (Jun 16-22):   Sequencing layer + 1 widget (lighthouse-pipeline) + lead-DM-replier R1
Week 2 (Jun 23-29):   Layering layer + 2nd widget (cash-arrival) + lighthouse-checkin R1 + grant-drafter R2
Week 3 (Jun 30-Jul 6): Validation layer + 3rd widget (weekly-retro) + substack-drafter R2 + evals harness
Week 4 (Jul 7-13):    Org-connector layer + 4th-5th widgets + operator-meta R1 + Rung 2→3 promotion candidate
```

**Total Pham time**: ~32 hours over 30 days = ~1.1 hr/day extra (fits inside the existing 60h/week budget without displacing GOAT bootcamp Jun 24 deadline + n-payment v0.26 Sep 7 ship).
