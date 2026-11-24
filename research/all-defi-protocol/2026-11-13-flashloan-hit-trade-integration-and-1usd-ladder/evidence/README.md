# Evidence — 2026-11-13 hit-trade integration and $1 → $5,000

| File | Contents |
|---|---|
| `morpho-liquidations-base-10h.json` | Morpho API `marketTransactions(type_in:[Liquidation])`: latest 496 items (countTotal 4,703 over 7 d), 2026-11-12 14:44 → 11-13 00:36 UTC |
| `scripts/morpho-liquidations-query.json` | The exact GraphQL body (schema: `Liquidation` enum, `price { usd }`) |
| `scripts/bal.mts` | Operator and executor token balances on Robinhood / Base / Arbitrum |
| `scripts/winners.mts` | Who traded the SPY/USDG v4 cluster in blocks 112,670,900–965, plus RPC RTT |
| `scripts/comp.mts` | Profile of backrun contract `0x8b738c62…4c87` (receipt, 1 h swap count) |

The window-value inputs come from [the Nov-12 evidence](../../../robinhood/2026-11-12-tokenized-stock-flashloan-ground-truth/evidence/spy-1h.json).
