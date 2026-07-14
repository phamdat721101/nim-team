# 2026-06-19 — WebMCP Generator Full PRD Package (Mode A + Mode B, pm-skill 8-section)

> **What this is:** the implementation-grade PRD package for the WebMCP Generator product proposed earlier today at [`../2026-06-19-webmcp-generator-product-proposal/`](../2026-06-19-webmcp-generator-product-proposal/). That proposal was design-grade (locked sentence + 3 anchors + 14-day calendar). This package adds (a) honest Gstack verification of yesterday's 39/45 claim, (b) full pm-skill 8-section PRDs split per-mode (A self-host + B hosted-proxy), (c) 60+ bite-sized tasks, (d) 30+ testable acceptance criteria across 3 ship-gates.
>
> **The Gstack review found inflation.** Yesterday's claim of **39/45** was inflated; honest score is **36/45** (3 points lower because pre-implementation items can't score 3/3 on F8 burden-of-proof). **The plan still ships** (36/45 = workspace 2nd-tier minimum ship threshold), and Day-30 evidence can lift it to 41-43/45 honestly.

## Files

| # | File | Purpose | Reading time |
|---|---|---|---|
| 0 | [`00-gstack-15-frame-verification.md`](./00-gstack-15-frame-verification.md) | Honest re-score; calibrates yesterday's 39/45 → 36/45 | 5 min |
| 1 | [`01-prd-master.md`](./01-prd-master.md) | pm-skill 8-section master PRD covering both modes | 8 min |
| 2 | [`02-prd-A1-generator-shared.md`](./02-prd-A1-generator-shared.md) | Sub-PRD for the URL→bundle generator (used by BOTH modes) | 6 min |
| 3 | [`03-prd-mode-a-self-host.md`](./03-prd-mode-a-self-host.md) | Sub-PRD for Mode A: ZIP download + signing CLI + Vercel/CF/Node deploy | 7 min |
| 4 | [`04-prd-mode-b-hosted-proxy.md`](./04-prd-mode-b-hosted-proxy.md) | Sub-PRD for Mode B: Cloudflare Workers + Bright Data + 90/10 split | 7 min |
| 5 | [`05-implementation-tasks-bite-sized.md`](./05-implementation-tasks-bite-sized.md) | 65 pm-skill writing-plans tasks (Days 1-14) | 8 min |
| 6 | [`06-acceptance-criteria-checklist.md`](./06-acceptance-criteria-checklist.md) | 32 testable acceptance criteria + 3 ship-gates | 5 min |

**Total reading time: ~46 minutes.**

## How this composes with prior work

| Prior session | What it shipped | What this PRD adds |
|---|---|---|
| Jun 12 mcp-generator skill | manifest-to-MCP CLI design | Web UI on top of the generator engine |
| Jun 14 web3-webmcp portal | vision document | concrete pm-skill 8-section spec |
| Jun 17 honest-web v0.2 | F1 discovery + F2 honesty + F3 proxy spec | wired into Mode B exactly per the spec |
| Jun 19 product proposal | locked sentence + 3 anchors + design package | full PRD productionization |
| Jun 19 daily Flare/XRPL prompt v2 | (parallel work, no overlap) | – |

This package is **purely additive** to the proposal package — same 14-day sprint Aug 11-24, same 3 anchors, but rendered as 8-section PRDs with explicit Mode A vs Mode B split.

## The 3 anchors (honest scores)

| # | Anchor | Yesterday claimed | Honest | Mode |
|---|---|---|---|---|
| **A1** | URL → WebMCP generator (shared) | 42/45 | **39/45** | Both |
| **A2** | Hosted proxy + honesty layer | 39/45 | **36/45** | Mode B only |
| **A3** | n-payment monetization wiring | 42/45 | **39/45** | Both |
| **Aggregate** | | 39/45 | **36/45** | |

Pessimistic floor: 32/45. Path to 42/45 by Day-30 documented in [`00-gstack-15-frame-verification.md`](./00-gstack-15-frame-verification.md).

## Single-line decision rule

If the Gstack verification puts the design below 35/45 honestly OR Day-7 ship-gate fails (5+ of 7 standard sites), defer A2 (hosted-proxy) to standalone mini-sprint Aug 25-29 and ship A1 + A3 (Mode A only) at ~38/45. **Mode A alone is shippable**; Mode B is the friction-removal layer.

## What's NEW in this package (vs the design proposal)

- **Explicit Mode A vs Mode B split** — yesterday's proposal merged them; this PRD treats Mode A as the principled path + Mode B as the friction-removal path
- **Per-mode acceptance criteria** — 12 AC for Mode A + 10 AC for Mode B + 10 shared AC = 32 total
- **65 bite-sized tasks** with day-by-day Aug 11-24 calendar
- **3 explicit ship-gates** (Day-7 generator, Day-11 proxy, Day-14 monetization)
- **Honest Gstack verification** with calibration discipline applied
- **Per-mode revenue model** documented explicitly: Mode A = 100% to owner / no platform fee; Mode B = 90/10 split

End of README.
