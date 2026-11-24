# 00 — TL;DR: Unlock the Automated DEX Bridge

## Decision

Implement an **Automated DEX Bridge** inside the installed `flashloan-agent` runtime. It converts a live Aave v3 or Morpho Blue liquidation observation into an executor-ready `AllocationPlan` only after protocol enrichment, exact DEX quotes, live valuation, capability verification, and EVM simulation.

This is not a “borrow first, scan later” design. A flash loan exists only within the final atomic transaction:

```text
finalized state → liquidation candidate → exact route + live valuation
→ calldata → eth_call + gas estimate → private relay
→ flash borrow + liquidation + collateral unwind + repayment → receipt valuation
```

## Why the engine has not traded

1. The current scan found no actionable Aave candidate; a liquidation is legal only below `HF < 1.0`.
2. `scan` emits a `ScanEnvelope`, while `solve` expects richer `DynamicCandidate` plus `RouteQuote` input. No production adapter connects them.
3. Current scanner output lacks the selected debt reserve, exact repayable debt, liquidation bonus, token decimals, and executor-compatible unwind route.
4. `ConfiguredRouteSolver` requires an injected live quote reader and venue registry; the CLI does not construct either.
5. USD P&L is caller-supplied today. The runtime does not itself attest the token/USD price, flash fee, or native-gas USD price at the proposal block.
6. The current route solver encodes a 1% `minAmountOut` safety margin as `100` bps impact; it does not derive realized price impact from oracle fair value and exact-size quotes.
7. The current environment validation has no wallet, executor, private relay, or native-token valuation, so even an eligible plan cannot safely execute.

## Product outcome

For a candidate position, the bridge produces exactly one of these typed outcomes:

| Outcome | Meaning | May broadcast? |
|---|---|---|
| `blocked` | Missing or stale protocol/route/valuation/capability evidence | No |
| `rejected` | Exact economics or simulation fail a risk gate | No |
| `ready` | Fully evidenced plan that passes simulation and risk | Yes, subject to final preflight |
| `executed` | Private-relay receipt with conservatively valued P&L | Already sent |
| `halted` | Receipt P&L cannot be valued or daily-loss control fired | No |

## Initial channel priority

1. Aave v3 liquidation collateral unwind.
2. Morpho Blue liquidation collateral unwind.
3. Only then, a separate DEX-arbitrage strategy with its own discovery schema, economics, and capability—not piggybacked onto liquidation logic.

The historic evidence is clear: liquidations can contain protocol-defined bonus economics, while circular AMM spreads usually disappear under exact quoting, fees, and slippage.
