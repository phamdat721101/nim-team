# XRPL Daily Research — 2026-10-18

> Ad-hoc session (3-day gap since 2026-10-15). Prompt upgraded v4.65 → v4.66 (Rule #85 + 4 refinements).

## Contents

- [`00-tldr.md`](./00-tldr.md) — executive summary, 3 KILLER signals, product-grounding corrections table
- [`01-build-with-all-products.md`](./01-build-with-all-products.md) — 13-product build brainstorm (n-payment, OpenX, openx-rollover, payment-skill)
- [`02-evidence-ledger.md`](./02-evidence-ledger.md) — every claim classified by evidence tier (live-observation / secondary / primary-current)
- [`PROMPT-UPGRADE-2026-10-18.md`](./PROMPT-UPGRADE-2026-10-18.md) — the v4.66 patch (Rule #85 — Code-Reality Attribution Gate)

## Headline

A live-RPC-verified correction session: two load-bearing capability claims from prior sessions (payment-skill's "PolicyEngine," n-payment's "delegate.ts") were traced to the wrong product or the wrong mechanism via direct repo grep. `fixCleanup3_4_0`'s Oct 23 09:34:30 UTC ETA is independently re-confirmed via live `feature` RPC; the three lending-framework amendments have never crossed majority (confirmed `majority: null`, not just "below threshold"). RLUSD's chain=xrpl supply moved −$30.4M in 3 days ($1.0598B → $1.0294B, live `gateway_balances`). New signal: Ripple × Privy (Stripe) embedded-wallet partnership — compositional opportunity since OpenX already uses Privy.

## Locked sentence

*"The amendment telemetry holds (fixCleanup3_4_0 still on track for Oct 23 09:34:30 UTC, lending amendments still at zero majority), but the bigger finding this session is that two prior claims about which product owns which safety mechanism were wrong — payment-skill has no PolicyEngine, n-payment's real one is address-scoped not permission-scoped, and the actual XLS-75 hazard gate remains fully unbuilt. New Rule #85 exists so this doesn't happen a third time."*
