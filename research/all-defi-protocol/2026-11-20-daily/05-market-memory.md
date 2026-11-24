# Market memory delta

The November 20 sweep expands the existing `bd-team` knowledge scope with freshness observations, a reproducible stable-key directory delta, and market-level distinctions between variable-rate liquidity and fixed-rate depth.

| Memory family | Timestamped identity | What can be recalled |
| --- | --- | --- |
| Network state | Chain namespace, environment, node or registry, capability and revision | XRPL enabled flags, Base RPC head levels, Arbitrum release and operator rollout requirements, Robinhood 4663 stock data boundaries. |
| Protocol directory | Provider and tracker ID, chain tags, capture time and raw hash | 1,814-row slice and new BIMA Lending ID 9478. Preserve finding type as directory discovery. |
| Market | Chain, protocol, protocol version, market ID, asset and observation block | Three Morpho Blue endpoint observations. Preserve atomic amount, decimals and asset exactly. |
| Fixed-rate liquidity | Chain, Midnight market ID, maturity, listing status, side and capture time | Base and Robinhood listings, cursor completion and positive-depth counts, separate from a final user quote. |
| Issuer obligations | Network, issuer, currency, validated ledger | Native XRPL issued RLUSD obligations on Nov 20 and prior independent capture. No flow attribution inferred. |

Keep the canonical prompt byte-stable as the reusable prefix. Maintain a compact capture packet with timestamps, identifiers, key changes, and evidence boundaries. For recall, query by `BIMA 9478`, `Midnight 8453 4663`, `LendingProtocolV1_1`, or `Nitro 3.14.x`. Hydrate only the records required to resolve scope or an apparent conflict.

**Proposed reusable learning.** A documented network can return zero listed live markets and still publish unlisted markets. Indexers can also use different aliases for the same chain across endpoints. Carry both conditions as fields in a market capability record. This interpretation is provisional and requires owner review before adoption as a reusable operating procedure.
