# Robinhood Chain daily briefing

November 24, 2026 ad-hoc owner request. Baseline was the [November 23 briefing](../2026-11-23-daily/README.md). The topic prompt was [v1.09](../00-daily-research-prompt.md).

- **Network stack.** Mainnet 4663 is an Ethereum L2 using the Arbitrum Platform and ETH gas. Stock Token integrations use ERC-8056, the issuer’s contract mapping and appropriately adjusted price data. [Network](https://docs.robinhood.com/chain/connecting/) · [Stock Token APIs](https://docs.robinhood.com/chain/stock-token-apis/)
- **Market delta.** DefiLlama DEX volume rose from $422.82M to $795.32M between captures. Morpho BABA/USDG stayed at 19.289944 USDG of indexed liquidity. Midnight returned zero listed rows and 25 active unlisted rows with zero depth. [DEX feed](https://api.llama.fi/overview/dexs/Robinhood%20Chain) · [Credit samples](../../all-defi-protocol/2026-11-24-daily/02-protocol-inventory.md)
- **Discovery and product fit.** NOUNY was the sole new provider row and its contract mapping is unresolved. Use an issuer-confirmed asset in the HyperMove and OpenX statement and report multiplier timing, market session, and stale feed status. [Directory](https://api.llama.fi/protocols) · [Issuer APIs](https://docs.robinhood.com/chain/stock-token-apis/)

See the [portfolio matrix](../../all-defi-protocol/2026-11-24-daily/03-build-with-products.md).
