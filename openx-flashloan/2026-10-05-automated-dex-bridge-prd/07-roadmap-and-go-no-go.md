# 07 — Roadmap and Go/No-Go

## Milestone 0 — Evidence and contract lock

- Keep `08-automated-dex-bridge.spec.json` compiling against the installed runtime.
- Add fixture schemas for enriched candidates, attestations, exact quotes, and bridge decisions.
- Define source allowlists and block/time freshness policy.

**Exit:** all types are explicit; no current symbol is invented; no secret is represented in a fixture.

## Milestone 1 — Read-only bridge

- Implement enrichment and route/valuation adapters.
- Add `bridge --once` that never builds a wallet client.
- Emit reason-coded decisions and coverage telemetry.

**Exit:** healthy, ambiguous, stale, shallow, and unproven-capability fixtures are rejected deterministically.

## Milestone 2 — Fork proof

- Validate a supported Aave and a supported Morpho liquidation flow from scan record to exact executor calldata.
- Assert close factor, decimals, flash fee, actual impact, min-output, quote freshness, and selector match.
- Assert all unsupported Balancer/v4/split paths stop before a relay request.

**Exit:** `nim-skill deliver verify` passes all EDGE-01 through EDGE-05 proofs.

## Milestone 3 — Shadow operations

- Run bounded read-only cycles with per-channel telemetry.
- Measure: indexed borrowers, near-risk candidates, quote success rate, simulation pass rate, expected net-profit distribution, and decision latency.
- Reassess the Gstack score with actual results.

**Exit:** measured evidence supports a dedicated-wallet pilot; no unknown P&L or control breach.

## Milestone 4 — Explicit operator pilot

Only after the user explicitly authorizes it:

- Confirm `MIN_NET_PROFIT_USD >= 50`.
- Confirm current wallet/executor ownership, private relay, live valuation, daily loss cap, and selector capability.
- Run one bounded pilot with final-preflight and receipt-valuation evidence.

**Hard no-go conditions:** missing live valuation, stale oracle/quote, public broadcast fallback, unsupported selector, unknown realized P&L, daily loss halt, or any unverifiable route input.
