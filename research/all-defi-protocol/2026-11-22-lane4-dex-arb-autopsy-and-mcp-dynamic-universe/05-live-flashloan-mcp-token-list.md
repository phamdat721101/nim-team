# 05 — Live Flashloan MCP token discovery

The connected `flashloan.public.v3` service lists `flashloan_get_arb_universe_v1`, `flashloan_get_watchlist_v1`, and `flashloan_quote_cycle_v1`. The November 22 UTC probe returned **zero cycle-backed tokens** and **14 watchlist token IDs** across Arbitrum, Base, and Ethereum. The evidence projection preserves the request IDs, pinned blocks, returned token IDs, coverage, and the universe envelope's content hashes. [MCP evidence](evidence/mcp-live-token-discovery-20261122.json)

| Network | Universe block | Outcome | Universe pools | Cycles | Watchlist tokens | Watchlist pools |
| --- | ---: | --- | ---: | ---: | ---: | ---: |
| Arbitrum | 526463029 | `PARTIAL` | 6 | 0 | 12 | 24 |
| Base | 60724649 | `EMPTY` | 0 | 0 | 1 | 4 |
| Ethereum | 26469390 | `EMPTY` | 0 | 0 | 1 | 12 |

All three universe requests initially returned `UNIVERSE_WARMING`. Polling the same input recovered each result. One simultaneous Arbitrum watchlist request returned `CAPACITY_EXCEEDED` and succeeded after retry. The service advertised one public computation at a time. Arbitrum reported three lender RPC rejections and zero cycle-search nodes visited. All three universes reported non-exhaustive coverage and no recent realized-arbitrage ranking evidence. The server reported HS256 proof envelopes with a ten-minute lifetime. This probe inspected the envelopes through the connected MCP and did not independently verify the signatures.

## Watchlist token IDs in returned order

All three watchlists returned `PARTIAL` and a 120-second TTL. Watchlist blocks were 526463463 on Arbitrum, 60725317 on Base, and 26469407 on Ethereum. The score orders the screening results within each chain. The on-chain address plus chain ID identifies each token.

| Network | Rank | ERC-20 address | Score |
| --- | ---: | --- | ---: |
| arbitrum | 1 | `0x912ce59144191c1204e64559fe8253a0e49e6548` | 4.802 |
| arbitrum | 2 | `0xf97f4df75117a78c1a5a0dbb814af92458539fb4` | 4.139 |
| arbitrum | 3 | `0x0c880f6761f1af8d9aa9c466984b80dab9a8c9e8` | 3.913 |
| arbitrum | 4 | `0x6985884c4392d348587b19cb9eaaf157f13271cd` | 3.438 |
| arbitrum | 5 | `0xfc5a1a6eb076a2c7ad06ed22c90d7e710e35ad0a` | 3.428 |
| arbitrum | 6 | `0xba5ddd1f9d7f570dc94a51479a000e3bce967196` | 3.408 |
| arbitrum | 7 | `0x004b506865409877c9fa29bfb1eba929984b9bbc` | 2.900 |
| arbitrum | 8 | `0xcbb7c0000ab88b473b1f5afd9ef808440eed33bf` | 2.324 |
| arbitrum | 9 | `0x9623063377ad1b27544c965ccd7342f7ea7e88c7` | 2.090 |
| arbitrum | 10 | `0x45d9831d8751b2325f3dbf48db748723726e1c8c` | 2.079 |
| arbitrum | 11 | `0x0c1c1c109fe34733fca54b82d7b46b75cfb71f6e` | 1.413 |
| arbitrum | 12 | `0x11cdb42b0eb46d95f990bedd4695a6e3fa034978` | 1.264 |
| base | 1 | `0x4200000000000000000000000000000000000006` | 2.924 |
| ethereum | 1 | `0x45804880de22913dafe09f4980848ece6ecbaf78` | 1.248 |

## Proposed consumer contract

- Use `flashloan_get_arb_universe_v1({"network":"arbitrum","max_cycles":30})` to request candidates supported by directed cycles. Base and Ethereum use the same shape. When the MCP returns `UNIVERSE_WARMING`, poll with identical arguments using `retry_after_ms` and a bounded deadline. Preserve `PARTIAL`, `EMPTY`, and transport outcomes in the result.
- Build the cycle-backed token list from the funding asset and hop assets of the **returned cycles**, deduplicated by chain-qualified address. Retain cycle IDs, the pinned block, universe content hash, coverage, and expiration. An empty cycle array yields an empty cycle-backed list, including when pools are present.
- Use `flashloan_get_watchlist_v1({"network":"arbitrum","max_tokens":12,"max_pools":24})` for liquidity-screened leads. Keep the token address, watchlist score, block, and coverage. A fresh exact quote with funding and cost evidence is required to assess profitability.
- The connected `flashloan_quote_cycle_v1` advertises a data-only quote. A returned cycle can supply its ID and universe hash. This probe had zero cycles to quote.

The earlier [upgrade spec](04-flashloan-mcp-upgrade-spec.md) records the proposal. The live tool contract and responses above establish what the connected service returned.
