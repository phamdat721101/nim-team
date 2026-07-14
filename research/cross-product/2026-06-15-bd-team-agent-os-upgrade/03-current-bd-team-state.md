# 03 — Current bd-team State

> Locked Jun 14, 2026. The cadence + brain layer is solid. The agent layer is partially installed (Week-1 of 2026-06-09 plan starting Mon Jun 16).

## What we have today

### A · Cadence layer (locked)

`_brain/cadence/daily-routine.md` (14.7K) defines:

- **5 daily levers** (L1 lighthouse DM · L2 MRR delta · L3 Mon ship-day status · L4 grant pipeline · L5 Pham energy)
- **Energy-mapped time blocks** — 06:15-09:00 deep block 1, 09:00-10:30 comms, 13:00-15:30 deep block 2, 15:30-17:00 Loom, 19:00-21:00 Substack + US DMs
- **Day-by-day theme rotation** — Mon ship-day · Tue Wave 9 · Wed demo build · Thu Initia grants · Fri cash-gate · Sat special · **Sun rest mandatory**
- **DM-of-day rotation** — Mon sqrDAO · Tue APAC DAO · Wed OverGuild · Thu XRPL VN · Fri Cardano VN
- **Anti-patterns** — 10 explicit don'ts (don't open Telegram before deep block, don't skip Sun rest, etc.)
- **30-day check** — Day-30 KPIs (30 Silver / 5 Gold / $30K cumulative cash / $5K MRR)

### B · 7-day cash sprint (locked)

`_brain/cadence/7-day-1000-cash-sprint.md` (15.8K) — Jun 16-22 specific tactical plan to hit cash inflows.

### C · Lighthouse pipeline (locked)

`_brain/sales/lighthouse-pipeline.md` (6K) — 5 named lighthouse sellers with status columns (signup → published → paid → MRR).

### D · 4-rung autonomy ladder (defined, partially installed)

| Rung | Mode | Examples |
|---|---|---|
| 1 | Pham asks the agent | Draft a DM, summarize a paper |
| 2 | Pham approves output | Substack drafts, grant section drafts |
| 3 | Bounded auto-edit | Reply to DMs in Pham's voice for 24h |
| 4 | Full autonomy | n-payment self-funding loops, lighthouse-checkin |

**Promotion rule**: Rung 1 → 2 after 7 consecutive days of zero edits. Rung 2 → 3 after 30 consecutive days at Rung 2.

### E · Agent install timeline (defined)

| Week | Agent | Rung |
|---|---|---|
| Week 1 (Jun 16-20) | `lead-DM-replier` | R2 |
| Week 1 | `lighthouse-checkin` | R1 |
| Week 2-3 | `grant-drafter` | R2 |
| Week 2-3 | `substack-drafter` | R2 |
| Week 2-3 | `operator-meta` | R1 |
| Week 5+ | `cross-product-brain-federate` | (aspirational) |
| Week 5+ | `lighthouse-loom-recorder` | (aspirational) |

## What we DON'T have today

### Missing layer 1 — Sequencing

There is no preflight check before an agent does anything. When Pham invokes a Substack draft, the agent doesn't first verify that:
- All the relevant `research/<topic>/<recent-session>/` files have been read
- The lighthouse-pipeline status is current
- The cadence file's "today's intent" line has been read
- There's enough context to answer

Today, it's: Pham asks → agent drafts → Pham reviews. Studio's pattern: Pham asks → preflight check → context inject → execute.

### Missing layer 2 — Layering

The 3 layers WorkOS Studio uses (base + org-rules + per-tool) don't exist:
- ❌ No global "base prompt" file (`_brain/prompts/base.md`)
- ❌ No "org rules" file (`_brain/prompts/org-rules.md`)
- ❌ No per-tool context files (`_brain/prompts/tools/research-search.md`, `tools/lighthouse-pipeline.md`, etc.)
- ❌ No explicit "DISTRUST outdated training data" instruction — meaning agents could confidently misstate XRPL features that changed in last 30 days

### Missing layer 3 — Validation

Agents produce drafts. There is no validation step:
- ❌ Lead-DM-replier doesn't check the lighthouse-pipeline before sending
- ❌ Grant-drafter doesn't validate the grant program is still open
- ❌ Substack-drafter doesn't check that referenced links resolve

Today, validation = Pham reads the output. Studio's pattern: agent self-validates, then Pham reads.

### Missing layer 4 — Declarative widgets

There are no reusable agent-produced artifacts. Each session creates new markdown files; nothing compounds beyond Pham reading the markdown.

WorkOS Studio's widgets live forever and answer the same question reliably. bd-team has no equivalent today.

### Missing layer 5 — Org connector / role-based access

Pham personally connects to GitHub, Substack, Notion, Telegram. There's no proxy layer; if Pham hires a VA tomorrow, the VA has to redo all the integrations.

### Missing layer 6 — Evals harness

Zero evals today. We have no way to measure if the lead-DM-replier is improving over time, or if the grant-drafter is consistent across drafts.

## The metric to fix

**Today, `_brain/` is read-only by humans.** Pham reads the cadence Mon morning. The brain doesn't read itself; agents don't read the brain at scale.

After v2 ship: `_brain/` is read-write by agents AND humans, with the 3-layer Studio principles enforced.

## What's working that we keep

| Locked component | Why we keep it |
|---|---|
| 5 daily levers | Simple, fast, energy-aware. Studio doesn't replace this. |
| Sun rest mandatory | Sustainability. Non-negotiable. |
| Mon ship-day + Fri cash-gate | Forcing function for shipping vs research. |
| 4-rung autonomy ladder | Compatible with Studio's progressive autonomy. Rungs map to Studio's "trust but verify" arc. |
| Day-by-day theme rotation | Specialization-by-day = focused agent calls. |
| DM-of-day rotation | Drives lead-DM-replier targeting. |

## The sentence that sums it up

> **Today bd-team has the cadence layer locked but is missing the OS layer underneath. The Studio talk gives us the OS layer pattern: Sequencing + Layering + Validation + Declarative-widget reuse + Evals.**

We don't need to rebuild the cadence. We need to install the agent-OS underneath it.
