# HyperMove — XRPL Builder Skills + Exa Premium Research (RLUSD/x402) — PRD

**Date**: 2026-07-12 · **Status**: ✅ **PROCESSED — execution-ready** (decisions locked; open items resolved; no HyperMove code edits per instruction).

## What this is
A PRD to ship **2 XRPL-builder skills** in HyperMove `/tools`:
1. **`xrpl-search`** (FREE) — effective search for the latest XRPL resources to build products (reuses HyperMove's shipped `mcp/search.ts` + pgvector + curated XRPL source allowlist).
2. **`xrpl-research-pro`** (PAID) — Exa-powered deep XRPL research (neural search + highlights + summaries + structured output), **unlocked by a $5/month package paid in RLUSD on XRPL via x402**, settled by n-payment.

## Key findings
- **~80% is already shipped** — `/tools` registry, MCP search + pgvector, tiered x402 paywall, 10-free/24h rate-limit, WorkOS auth, $5/mo Pro tier (BTC-on-GOAT today), and n-payment's XRPL x402 + RLUSD (`rlusd-exact.ts`) all exist. This is wire-up + curation + one new payment method, not a from-scratch build.
- **Exa is natively x402-payable** → composes cleanly with n-payment's x402.
- **x402 (per-call) ↔ $5/mo (subscription) reconciled** as *subscription-as-prepaid-x402*: one $5 RLUSD payment → 30-day Pro entitlement + hard monthly Exa-query cap.
- **Gstack ≈ 40/45** — rare 3/3 on **F1 cash flow** (real recurring RLUSD revenue).
- **Pre-mortem ≈ 3.5/15**, CONDITIONAL on resolving 2 open items before build: (a) exact Exa per-query price vs $5 margin, (b) Exa redistribution ToS.

## Files
- [`00-prd.md`](./00-prd.md) — master PRD (context + Exa research w/ resolved pricing + 2-skill spec + RLUSD/x402 paywall + reuse map + Gstack ~40/45 + pre-mortem + ship-gate + **§10 decisions LOCKED**).
- [`01-sub-prds.md`](./01-sub-prds.md) — PRD-A `xrpl-search` + PRD-B `xrpl-research-pro`/Exa (margin model) + PRD-C RLUSD/x402 30-day entitlement: data model, API/tool contracts, harness wiring, acceptance.
- [`02-implementation-tasks.md`](./02-implementation-tasks.md) — T-01→T-11 + acceptance + 1-week sprint calendar + test plan + ship-gate + KPIs.
- [`03-skill-manifests.md`](./03-skill-manifests.md) — the two `hypermove.json` + `SKILL.md` manifests + one-command install.

## Resolved this session
- **Exa pricing** ✅ $0.007/query (Search) + **20k free requests/mo** + $1k grant → margin ≥72% at a 200-query cap (T1 defused).
- **Redistribution ToS** ✅ largely resolved (Exa's business = powering downstream paid products); residual = confirm caching clause (spec'd as TTL-24h cache as the safe default).
- **6 decisions** ✅ LOCKED on recommended defaults (see 00-prd §10).

## Next
Package is execution-ready and can be handed to implementation in `hypermove-app` (behind `FEATURE_XRPL_SKILLS=false`). Before flag-on: confirm the Exa ToS caching clause + run the margin check (§02 ship-gate). This workspace produced the plan; it does not modify the app repo.
