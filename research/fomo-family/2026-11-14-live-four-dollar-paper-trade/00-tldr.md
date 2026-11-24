# 00 — Result

**Question:** Does an external live Solana pool snapshot verify that $4 can become $500 on Fomo now? This was an external-pool proxy; the later [Fomo-feed Dacity session](../2026-11-14-fomo-feed-dacity-paper-trade/README.md) addresses Fomo's own public token data.

**Result:** No. A public Solana FOOD/SOL pool was active, but this short, unfilled paper trade did not show a profitable round trip after Fomo's published fees. Fomo-specific token availability, deposit minimum, routing, token tax and live quote remain unknown.

| Item | Observation or model |
| --- | --- |
| Pool | [FOOD/SOL on PumpSwap](https://www.geckoterminal.com/solana/pools/2XhQqp1vDVxtaa21bPsekQF5gjts9euqRPSZ6Urs41qk); FOOD mint `FTu55MyigXns96jz4nTCDDiTCjYJjyrHSceCgG9Upump` |
| First displayed price | $0.0008664 per FOOD near 08:32 UTC |
| Second displayed price | $0.0008738 per FOOD near 08:35 UTC, +0.854% |
| $4 paper cash after sale | About $3.83 on the lowest-fee Solana route; $2.13 on another ordinary route, before DEX spread, slippage and tax |
| $500 hurdle | 128.85× or 164.76× executable token price appreciation under the same fee-only assumptions |

The [first finalized transaction](https://explorer.solana.com/tx/8FDjaPGKhXRxYb875kEtLaYz97Auxq9Jr633GrnoWqAXaJ37J1CpqDtHFdRPXibmtHoWkZptZA9Boa3vWnHx9GE) and [second finalized transaction](https://explorer.solana.com/tx/3gXGVyKtjPntCk48Cduj4u7XDCdUdD46BKCfcLEXXmHAeCNgRCPyrnrD3kdiypzBZPfiPwLLJ1HYngQMv3L8FEju) verify live pool activity and token-vault changes. GeckoTerminal supplied the displayed USD prices; those are not signed Fomo quotes. See [evidence ledger](01-evidence-ledger.md) and [calculation](02-paper-trade-model.md).
