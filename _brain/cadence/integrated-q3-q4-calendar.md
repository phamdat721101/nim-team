# Integrated Q3-Q4 2026 Calendar

> **Owner:** Pham · **Last regenerated:** 2026-07-09 · **Single source of truth** for active sprints + rolling cadence. **Open this file before defining any new commitment.** If the new commitment doesn't fit, it doesn't ship.
>
> **The discipline this file enforces:**
> 1. No day above **8.0h** of focused output
> 2. No two-sprint overlap window above **9.5h/day**
> 3. Every sprint has explicit Day-7 / 14 / 21 / 30 kill criteria
> 4. This file gets updated **before** any new sprint is added — never after

---

## Status

The prior calendar (2026-06-18 revision) was built around sprints that no longer apply:
- **PRD-G "Privacy v1"** — sui-memory product, deprecated
- **PRD-W "Workflow v1"** — sui-memory product, deprecated
- **arb-loop heavy v0.1** — deprecated (topic removed 2026-07-09)
- **n-payment v0.26 MPT** — already shipped as **v0.30.0 (2026-07-06)** with MoneyGram-on-Stellar rail

This file was reset on **2026-07-09** to reflect the current 10-product workspace (arb-loop / openloop / sui-memory removed).

---

## Active sprint inventory (goes here when planned)

| # | Sprint | Window | Duration | Hours | h/day | Status |
|---|--------|--------|----------|-------|-------|--------|
| _(none locked as of 2026-07-09; add rows before starting new work)_ | | | | | | |

---

## Rolling cadence (~13.5h/week rolling)

| Cadence | Activity | Hours/week | Slot |
|---------|----------|------------|------|
| Daily | Initia + GOAT + XRPL + Flare research prompts (5-15min each) | ~3h | morning, 0700-0800 ICT |
| Daily | DM follow-ups + lighthouse pipeline (per `_brain/sales/lighthouse-pipeline.md`) | ~2.5h | afternoon, ~1530 ICT |
| Mon | Ship-day commit (per `_brain/cadence/daily-routine.md`) | ~2h | 0900-1100 ICT |
| Wed/Thu | Substack draft cadence | ~3h | evenings |
| Fri | Cash gate retro (1h ship/no-ship review) | ~1h | 1700 ICT |
| Sat | bd-team `_brain/` updates + workspace README refresh | ~2h | flexible |
| Sun | **Mandatory rest day** | 0h | — |

**Sustained: ~13.5h/week rolling = 1.9h/day on weekdays only.** Adds to whatever active sprints are booked in the inventory above.

---

## Update protocol

| When to update this file | Who | What |
|--------------------------|-----|------|
| Before adding a NEW sprint | Pham | Add row to inventory + recompute h/day + check no overlap >9.5h |
| When a sprint slips its window | Pham | Update window dates + propagate downstream sprints + re-verify conflicts |
| When a kill criterion fires | Pham | Mark sprint scope cut + log decision in retro doc |
| Friday cash gate (weekly) | Pham | Note progress per active sprint; flag any sprint at risk |
| Sunday rest day | nobody | DON'T touch this file |

---

## Cross-references

- **Product state (live)**: [`../product-state.md`](../product-state.md) — machine-authored snapshot of every product monorepo's git state
- **Daily routine**: [`daily-routine.md`](./daily-routine.md)
- **7-day $1K cash sprint template**: [`7-day-1000-cash-sprint.md`](./7-day-1000-cash-sprint.md)
- **Lighthouse pipeline**: [`../sales/lighthouse-pipeline.md`](../sales/lighthouse-pipeline.md)
