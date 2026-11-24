# Evidence — float liquidity (2026-11-13)

| File | Contents |
|---|---|
| `skim.json` | Newest-1,500-pair excess scan (Base Uniswap v2, Aerodrome; Arbitrum Uniswap v2, Sushi, Camelot) |
| `skim-full.json` | Full-factory scan (Aerodrome 30,002; Arbitrum Uniswap v2 8,889; Camelot 4,454) plus Sushi oldest 3,000 and Base Uniswap v2 oldest 3,000 (run 1) |
| `why-aero.json` | Top-12 Aerodrome excess pools: pair names, `skim` simulation result, gas USD |
| `routers.json` | Router balances and detected public sweep selectors (Base, Arbitrum) |
| `scripts/` | `skim.mts` (Multicall3 scan), `why.mts` (skim sim), `origin.mts` (excess trace), `routers.mts`, `dead.mts` (tokens stuck in token contracts; output in [02](../02-measurements.md#f6-dead-float)) |
