---
name: cash-gate
description: Weekly Friday-afternoon reflexive-loop retro. Reads cash-arrival-log + updates lighthouse-pipeline + locks next Mon ship commit + appends cash-gate footer to today's session. This is the F6 reflexive-loop primitive that closes the workspace's operator learning cycle.
disable-model-invocation: true
---

You are running the weekly cash-gate retro. The whole point of bd-team is that research + cadence + comms compound into shipped revenue. If the weekly loop doesn't close on Fri afternoon, the workspace decays into a research library without a business.

Triggered via `/cash-gate` on Friday afternoon (or via `askAgent` hook if configured).

---

## Phase 0.a: Product state sync (auto, weekly staleness audit)

**Before Phase 0**, auto-invoke [`/product-sync`](../product-sync/SKILL.md) — refreshes [`_brain/product-state.md`](../../../_brain/product-state.md) with live product monorepo state (git commit hashes + branches + package versions across 12 workspace products) and diffs against `AGENTS.md`.

The weekly Friday cash-gate is the natural checkpoint for **workspace-wide drift audit**: if any product has shipped a new version since last Friday, the cash-gate flags it, prompts a targeted `AGENTS.md` patch, and re-scores the lighthouse pipeline weighted-EV with the fresh state (a shipped product often bumps weighted probability 15-30 points on any related grant/DM).

Execution:

```bash
bash scripts/product-status.sh          # writes _brain/product-state.md
bash scripts/product-status.sh --diff   # diff against previous week's snapshot
```

Report to Phase 1 (Read this week's actuals) the list of products that shipped commits this week — these directly inform lighthouse-pipeline conversion prob updates.

Continue to Phase 0.

---

## Phase 0: Preconditions

Verify:
- Today is Friday (or explicitly ok'd Sat morning catch-up)
- `_brain/cadence/cash-arrival-log.md` exists (if not, create it via v0.2 template)
- `_brain/sales/lighthouse-pipeline.md` exists (created Jun 14; update in place)
- `_brain/cadence/mon-ship-day.md` exists (if not, create empty template)

If any file missing, print setup instructions and END. Do not silently create files with placeholder content.

---

## Phase 1: Read this week's actuals

Read:
- `_brain/cadence/cash-arrival-log.md` — full file
- `_brain/sales/lighthouse-pipeline.md` — full file
- All session `research/*/YYYY-MM-DD-*/README.md` from this week (Mon-Fri)

Extract:
- **Cash arrivals this week**: named payments + amounts (from cash-arrival-log)
- **Lighthouse pipeline moves**: any status column change (from lighthouse-pipeline)
- **Sessions shipped this week**: count + topic breakdown

Print a compact summary:
```
Week of <Mon date> - <Fri date>

Cash arrivals: $<N> ($<breakdown>)
Lighthouse pipeline changes: <N> status moves (<summary>)
Sessions shipped: <N> across <N> topics
Substack posts published: <N> (<titles>)
DMs sent: <N> approved / <N> pending
```

---

## Phase 2: Update cash-arrival-log

Prompt user for this week's actuals:
- Any new cash arrivals? (grant paid, pilot invoice, Substack sponsor, other)
- Any invoices sent that haven't cleared yet? (accounts receivable)
- Any lighthouse pipeline conversion this week? (LOI signed, pilot started, DM reply)

Propose the new row for cash-arrival-log:
```
| Week of <date> | Arrived: $<N> | AR: $<N> | Lighthouse moves: <summary> | Notes: <1-liner> |
```

Wait for user `approved` or corrections. Do NOT auto-write.

---

## Phase 3: Update lighthouse-pipeline status

Prompt user to review each lighthouse row status:
- Which lighthouses had activity this week (DM sent/received/no-reply/converted)?
- Which lighthouses should be promoted to next stage?
- Which should be deprioritized (no reply Day+21 → cold)?

Propose diffs to lighthouse-pipeline.md.

Wait for user `approved` per row. Do NOT auto-commit.

---

## Phase 4: Lock next Monday's ship commit

Ask user: "What ships Mon <next-Mon-date>?"

Get one concrete deliverable. Propose the mon-ship-day.md update:
```
# Mon <next-Mon date> ship commit (locked Fri <today> during cash-gate)

**Deliverable**: <one sentence>
**Effort size**: S / M / L
**Success criteria**: <bullet list>
**Blocker check**: <any dependency blocking this?>
```

Wait for user `approved`.

## Phase 5: Append cash-gate footer to today's daily-research session

Today's daily-research session (if one ran) gets a cash-gate footer appended:

```markdown
## Cash-gate footer (Fri YYYY-MM-DD)

- **Cash arrivals this week**: $<N>
- **Lighthouse pipeline moves**: <summary>
- **Next Mon ship commit**: <one sentence>
- **Blockers surfaced**: <bullet list or "none">
```

If today's daily-research session shipped, append; otherwise create a `_brain/cadence/cash-gate-YYYY-MM-DD.md` file with the same content.

---

## Phase 6: Report back

Print:
```
✅ Cash-gate retro complete for week of <Mon date> - <Fri date>

Files updated: _brain/cadence/cash-arrival-log.md, _brain/sales/lighthouse-pipeline.md, _brain/cadence/mon-ship-day.md
Cash arrivals: $<N>
Lighthouse moves: <N>
Mon <next-Mon> ship commit locked: <one sentence>

Next cash-gate: Fri <next-Fri date>
```

---

## Constraints

- Never write to `_brain/` files without user `approved` per phase
- Never skip Phase 4 (Mon ship-day lock) — this is the reflexive-loop closing action
- Never lie about cash arrivals; if user reports $0, log $0 honestly
- Every cash-gate produces at least one artifact update (even a 0-cash week gets a `Notes: no new arrivals; <reason>` row)

## Why this skill matters (F6 reflexive-loop primitive)

The whole bd-team workspace lives or dies on whether research + cadence compound into shipped revenue. This skill is the F6 reflexive-loop primitive — the mechanism that turns weekly research into weekly cash accounting.

Without the cash-gate skill running weekly, F6 = 2/3 (reflexive loop identified but not enforced). With cash-gate live, F6 = 3/3 (reflexive loop auto-fires every Friday, brain gets updated by convention).

## Cross-references

- `_brain/README.md` — persistent operator context (this skill reads + writes here)
- `_brain/cadence/daily-routine.md` — the hour-by-hour weekly routine
- `_brain/cadence/cash-arrival-log.md` — weekly cash + MRR ledger
- `_brain/cadence/mon-ship-day.md` — next Mon ship commit
- `_brain/sales/lighthouse-pipeline.md` — 5 named lighthouse sellers + status
