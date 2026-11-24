# Robinhood Chain stack and use cases

The official docs at docs.robinhood.com were reachable. They identify 4663 as an Ethereum L2 built on Arbitrum, with blob data availability and ETH gas. Network marketing describes 100 ms blocks. This run did not measure ordering or provider receipt behavior. Classic Stock Tokens run on Arbitrum One, while the July 1 public Mainnet hosts the new Stock Tokens. [Connection docs](https://docs.robinhood.com/chain/connecting/) · [Chain](https://robinhood.com/chain) · [Launch factsheet](https://forum.arbitrum.foundation/t/arbitrumdao-factsheet-robinhood-chain-mainnet-launch/31041)

| Capability | Stage | Build implication |
|---|---|---|
| Read-only Stock Token API, ERC-8056 and oracle | Official docs, current domain confirmed | Preserve UID and chain-specific address. REST bid/ask is underlying price, Chainlink is multiplier-adjusted. Reconcile the multiplier once. |
| Stock Token market access | Issuer-defined window and per-asset sessions | Treat mint/burn availability, off-hours onchain swaps, eligibility, quote freshness and redemption as separate checks. |
| Robinhood Earn and Morpho | Documented USDG self-custody lending | Compute current vault and borrow capacity independently. |
| Uniswap v4 and third-party hooks | Official deployment and vendor-specific evidence | Verify PoolManager, exact pool/hook permissions, liquidity and freshness. |
| Hookr and Buttonwood | Directory listings plus project pages | Research only until contract, usable depth and actual market evidence are present. |

[Stock API](https://docs.robinhood.com/chain/stock-token-apis/) · [Asset docs](https://docs.robinhood.com/chain/stock-tokens/) · [Earn](https://robinhood.com/us/en/support/articles/robinhood-earn/) · [Uniswap](https://developers.uniswap.org/docs/protocols/v4/deployments) · [Hookr](https://hookr.fun/) · [Buttonwood](https://button.finance/)

## Market and product fit

The chain API gave $989.88M DeFi TVL. The chain page reports $524.76M 24h DEX volume and 63.03% USDG share of stablecoins. Morpho is the largest protocol row by tracked chain TVL, followed by a curator row that can overlap. Uniswap, Lighter, Arcus and Fables merit venue-level checks. Maple's memo specifically identifies syrupUSDG collateral on Arrow. [DefiLlama](https://defillama.com/chain/robinhood-chain) · [Maple](https://maple.finance/insights/maple-memo-september-2026)

Build an OpenX/HyperMove unit and session statement for three assets. Verify real issuer address, units, data timestamp and price freshness before adding a quote. A documented stock token, a collateral market and a flash-loan facility each have distinct support.

