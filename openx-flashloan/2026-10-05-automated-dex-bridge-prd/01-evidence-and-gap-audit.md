# 01 — Evidence and Gap Audit

## Verified current behavior

The installed runtime already has three separately sound boundaries:

| Boundary | Existing evidence | Limitation |
|---|---|---|
| Read-only scanner | `ArbitrumScanner` finalizes blocks, detects reorgs, persists discovered borrowers, and reads current Aave/Morpho state | It emits observations, not executable liquidations |
| Dynamic plan builder | `buildDynamicPlan` applies the Aave close-factor rule, quote freshness, capability checks, and calldata encoding | It requires an externally assembled candidate, quote set, USD valuation, and proof of capability |
| Executor | `ArbitrumExecutorAdapter` verifies chain, bytecode, owner, selector, simulation, private relay, and receipt P&L | It cannot create a route or supply missing economic evidence |

The source-anchored contract in `08-automated-dex-bridge.spec.json` references only real symbols and must remain compile-verifiable as implementation changes.

## What scan data means

### Aave v3

The scanner indexes `Borrow` events, batches current `getUserAccountData`, and classifies:

```text
HF > warning threshold          ignore
1.0 ≤ HF ≤ warning threshold    validated watch
HF < 1.0                        actionable liquidation observation
```

The scanner observes a borrower and a pool, `reserves` seen in its borrow logs, current total collateral/debt in base units, and the health factor. It does **not** select which debt asset to cover or which collateral asset to seize.

### Morpho Blue

The scanner indexes `Borrow` events and queries `position`, `market`, `idToMarketParams`, and the market’s own oracle `price()`.

```text
borrowedAssets = borrowShares × totalBorrowAssets / totalBorrowShares
collateralValue = collateral × marketOraclePrice / 1e36
HF = collateralValue × LLTV / borrowedAssets
```

It is an observation of live risk, not a route quote or liquidation call.

### Balancer v2 and Uniswap v4

These channels deliberately emit non-broadcastable observations. A Balancer callback or Uniswap v4 unlock/delta-settlement transformer must be separately executor-capability-proven; the bridge must never reinterpret pool-liquidity observations as generic arbitrage calldata.

## Missing components

| ID | Gap | Consequence | Required remedy |
|---|---|---|---|
| G1 | Candidate enricher | Scanner records are insufficient to choose a liquidation leg | Query reserve/user data, token metadata, incentives/fees, and protocol close-factor/bonus inputs at a pinned block |
| G2 | Route discovery adapter | No CLI-owned `ExactInputQuoteReader` or venue registry | Query vetted quoters for collateral `→` debt token on exact size and return block-bound evidence |
| G3 | Conservative valuation | `quotedNetProfitUsd` and token/USD values arrive externally | Attest all token and gas USD values from live primary/fallback oracle sources with staleness bounds |
| G4 | Actual impact model | Current 99% minimum output is not measured impact | Compare exact quote against oracle fair value and pool-depth constraints |
| G5 | Scanner-to-solver orchestration | `scan`, `solve`, and `execute-auto` are separate CLI operations | Add a bridge command that invokes only read-only components until a plan is ready |
| G6 | Capability truth | Historic logs report an absent split selector in a deployed executor | Fork-test and bytecode/selector-check every route capability before it is enabled |
| G7 | E2E evidence | Unit tests do not prove live data flow or no-send behavior | Add public-RPC fixture, fork, private-relay stub, and receipt-halt tests |

## Lessons carried forward

- Tick-derived price differences are leads, not execution signals. Exact-size quoter output and reserves decide profitability.
- A large flash borrow is not evidence of arbitrage profit; receipt flows must show net return to the operator.
- Do not hardcode token decimals, USD prices, borrower lists, pool addresses, close factors, or liquidation bonuses.
- A bounded, finalized scanner window begins with an incomplete borrower universe. Bootstrap history and persist state before evaluating coverage.

## Scope boundary

This PRD does not authorize deployment, upgrades, funding, or live execution. It specifies the work necessary before a later explicit operator go/no-go.
