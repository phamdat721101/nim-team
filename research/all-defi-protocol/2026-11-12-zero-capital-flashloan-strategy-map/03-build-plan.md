# 03 — Impact and build-with-products plan

**State covered:** Impact + Build-with-products.

## 1. Impact on the current engine

The sentinel currently has **one real signal path** (Base/Arbitrum Morpho, reading on-chain state). The other vectors render constants. As a result, the dashboard cannot distinguish "nothing to do" from "profit available", and every prior bounty headline overstated reachable profit (see [02](02-live-signals.md) § 1). The first upgrade is therefore a truth layer, not a new strategy.

## 2. Build order

| Priority | Build | Lanes | Done when |
|---|---|---|---|
| **P0 — truth layer** | Remove every hardcoded HF, debt, price, and intent from `sui-vector2-engine.ts`, `robinhood-v4-arb-engine.ts`, `robinhood-intent-solver-engine.ts`, and `unified-lever-2-3-engine.ts`. Every displayed number must come from chain state or a simulation balance delta, and anything else is labelled `UNVERIFIED`. | All | The dashboard shows $0 when there is $0. |
| **P1 — universal Morpho liquidator** | One executor per chain using the `liquidate` + `onMorphoLiquidate` callback (no flash loan). Target discovery from the Morpho API on every Morpho chain. HF includes accrued interest projected to the next block. Bonus from the LLTV formula. Full-position sizing. **A pre-trade exit-route check per collateral** (DEX quote or native redemption). Execute only if simulated profit > 3× gas. | A1 | Dry-run catches a real crossing on any chain with correct profit, ±10%. |
| **P1b — ynETHx lead** | Quote 546 ynETHx → msETH/WETH (DEX and native redeem) from an environment that can reach aggregators. If impact < 2%, simulate the full liquidation on a mainnet fork. | A1 | A go/no-go with numbers. |
| **P2 — Morpho pre-liquidations** | Index `PreLiquidationFactory` deployments, track opted-in borrowers, and simulate `preLiquidate` when LTV enters the window. | A2 | A list of live pre-liquidation contracts with their current LTVs. |
| **P3 — Euler v2 + Aave forks on newer chains** | Liquidator via EVC batch (Euler) and `liquidationCall` with a Balancer/Morpho flash loan (Aave forks). Start with the 2–3 chains with the most debt and the fewest bots. | A3, A4 | Dry-run coverage, plus a count of how many competitor liquidations happen per week on those chains. |
| **P4 — event-driven monitors** | Liquity v1/v2 and fork redemptions, GHO GSM, LitePSM, crvUSD PegKeeper `update()`, LLAMMA band arbitrage, matured PTs. Idle by default; armed on a depeg or volatility trigger. | B1–B4 | Alerts fire on historical replay of a known depeg day. |
| **P5 — Sui rebuild** | Real NAVI/Scallop/Suilend borrower discovery, NAVI-stored oracle vs Pyth gap, repay-merge fix, swap route sized to the seized collateral. | A5 | A real borrower list with live HFs. |
| **Kill** | Across synthetic intents (needs capital: C3) and HIMS single-leg (not atomic: C4). | C3, C4 | Removed from the sentinel. |

## 3. Measuring success

Track per lane, per week: **candidates → simulation-profitable → submitted → won → realized USD**, plus **gas lost**. A lane continues only if realized USD > gas lost over 2 weeks. Without this funnel, "armed" and "bounty" labels can't be checked against what was actually earned.

## 4. Build with the product family

| Product | Move |
|---|---|
| **flashloan MCP** (`mcp__flashloan__*`) | Add a `morpho_liquidation_candidates` tool (accrual-aware HF + exit-route check) so any agent can query the radar. |
| **OpenX** (CORE: hire) | Publish the *radar*, not the strikes, as a paid agent: "Lending risk radar: positions within X% of liquidation, by chain". It earns per-query x402 USDC even in weeks when no strike wins, which is a more reliable revenue line than the race itself. |
| **HyperMove** (CORE: pay) | Expose the radar as a WebMCP `.well-known/webmcp.json` tool with an x402-paid endpoint. |
| **n-payment** (RAIL: integrate) | Settles the radar's per-query fees. |
| **openx-rollover** (LIGHTHOUSE: simulate) | Reuse the accrual-aware HF + exit-route engine as the borrower-side view: "how close you are, and what it would cost you". The same math serves both sides. |

## 5. Guardrails (unchanged)

- Read-only and dry-run by default. **Every live transaction requires explicit owner approval.**
- Bounded RPC scans: about a 1-hour window, under 1 minute per run.
- Lane X strategies are never built.
