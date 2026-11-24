# Prompt upgrade — v4.59 -> v4.60

> **Change type:** decision-week scheduling + listing-event discipline. **Rules:** 74 -> 75. **Surfaces:** 106 -> 110.

## Rationale

Oct 8-9 compresses three amendment decisions and a Nasdaq listing into ~96 hours alongside a record ETF week. Secondary timestamps risk being treated as launch facts; listing announcements risk being treated as deployment proof. v4.60 adds a dated-checkpoint rule and four event surfaces.

## Rule #75 — dated checkpoint + listing-observation discipline

1. A secondary timestamp (e.g. per-amendment Oct 8-9 times) is a re-check schedule input, never an activation fact. Each checkpoint needs a live amendment-state observation before any canBroadcast flip.
2. A listing event (XRPN Oct 8) is observable post-open only: record debut facts (price, volume) from market sources; never infer treasury on-chain deployment from a merger announcement or S-4.
3. ETF weekly aggregates are snapshots with issuer split + methodology label; never present flows as price causation.
4. When two catalysts share a date (Oct 8: delegation + XRPN), report them as independent tracks with separate evidence — no convergence narrative without joint primary proof.

## New surfaces

| Surface | Purpose |
|---|---|
| xrpl.upgrade.oct8_9_window | Triple-amendment timestamp schedule (secondary, re-check trigger). |
| nasdaq.xrpn.listing_oct8 | XRPN debut + 473M XRP + ~300M cash terms (secondary, observable post-open). |
| etf.xrp.record_week_2026 | 110.49M week / 1.79B cumulative / issuer split (secondary aggregation). |
| xrpl.defi.clearpool_clear | CPOOL->CLEAR migration + RLUSD settlement + Devnet state (historical). |

## Adoption test

- A checkpoint plan names the exact re-check time + RPC/explorer URL per amendment.
- A listing card shows pre-open (terms) vs post-open (market facts) sections.
- An ETF table carries issuer split + week-over-week delta + no-causation footnote.
