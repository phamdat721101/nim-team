# November 22 market and builder brief

**Priority** Build the Base credit-readiness view around the 330 active listed Midnight markets, of which six had positive cached borrowing depth. A read-only regional rollout can then test whether equivalent evidence is useful for XRPL settlement receipts, Robinhood stock statements and Arbitrum transaction stages. [Exact markets](02-protocol-inventory.md) · [Build matrix](03-build-with-products.md)

| Network | DeFi TVL | USD-pegged stablecoins | DEX volume, rolling 24h |
| --- | ---: | ---: | ---: |
| XRPL | $29.93M | $844.06M | $7.26M |
| Base | $5.107B | $4.870B | $1.287B |
| Robinhood Chain | $951.76M | $970.44M | $477.99M |
| Arbitrum One | $1.232B | $4.212B | $201.16M |

DefiLlama API observations, November 22 around 12:18 UTC. USD-pegged stablecoins use the provider's peggedUSD field. The HTML dashboard can show a different rolling window. XRPL gateway obligations use a single issuer and ledger. [Chain TVL API](https://api.llama.fi/v2/chains) · [Stablecoin API](https://stablecoins.llama.fi/stablecoinchains) · [Source manifest](evidence/source-manifest.json)

The price feed timestamped XRP at $0.9347, ARB at $0.1158 and ETH at $1,724.34 at 12:17:43 UTC. The sampled block base fees were 0.00558 gwei on Base, 0.02007 on Arbitrum One and 0.02040 on Robinhood Chain. Block base fees describe the observed headers. [Source manifest](evidence/source-manifest.json)

## Act within 24 hours

- **Base and Morpho.** Positive lend depth expanded from 49 to 148 across the sampled listed Midnight universe. Positive borrow depth stayed at six. MIP 136 proposes registry listing of the MidnightAdapter subject to review and fixes. Verify listing and the intended capability before representing it as available. [Morpho proposal](https://forum.morpho.org/t/mip-136-list-midnightadapter-in-morpho-registry/2472) · [Exact depth](02-protocol-inventory.md)
- **Arbitrum.** Make queued, provisionally executed, sealed and finalized statuses explicit in a fixture. Pair the upcoming sync receipt change with an endpoint-specific release check, and track the separate conditional-submission retirement notice. [Transaction notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice)
- **XRPL.** Capture the fixture identities that the November 25 Testnet and Devnet reset will invalidate. Mainnet lending remains disabled in the sampled RPC. [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset) · [Votes](https://xrpldashboard.com/amendments/2026-11-22.json)

## This week

- **Robinhood Chain.** Build an issuer-aware statement prototype. Today’s exact BABA/USDG sample has 19.289944 USDG in indexed market liquidity and no reallocation liquidity. The report should show raw equity bid/ask, the multiplier-adjusted oracle value, session timestamp and market liquidity. [Stock Token APIs](https://docs.robinhood.com/chain/stock-token-apis/) · [Market liquidity](02-protocol-inventory.md)
- **Protocol risk change tracking.** Add Aave proposal, risk-steward update and deployed configuration to the same monitor. Morpho’s Managed Account RFC and Aave's dynamic caps discussion make authorization scope and available capacity useful independent fields. [Midnight RFC](https://forum.morpho.org/t/rfc-midnight-managed-account-scoped-authorization-and-risk-limits-for-morpho-midnight/2468) · [Aave ARFC](https://governance.aave.com/t/arfc-dynamic-caps-oracle-rate-limiter/26219)

The provider-tracked universe remained at 1,816 unique IDs across the five tags, including separately labeled XRPL EVM. The 24-hour news sweep found no independently confirmed eligible-market launch that overrides the sampled credit evidence. Reviewed source coverage is listed in the [feature matrix](01-network-evidence.md).
