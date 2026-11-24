# XRPL native daily briefing

November 24, 2026 ad-hoc owner request. Baseline was the [November 23 briefing](../2026-11-23-daily/README.md). The topic prompt was [v4.74](../00-daily-research-prompt.md).

- **Settlement.** The 3.4.1 node validated ledger 108,534,669. Ripple’s issuer returned 756,222,947.8115169 RLUSD in obligations, down 6,880,687.4099994 from the prior capture. The companion study sampled roughly 1.89M RLUSD on the stable side of the XRP/RLUSD AMM. [Gateway RPC](https://xrpl.org/docs/references/http-websocket-apis/public-api-methods/account-methods/gateway_balances) · [Liquidity study](../2026-11-24-onchain-liquidity-activity-and-flashloan-mcp/README.md)
- **Feature support.** AMM, PriceOracle, PermissionedDEX and BatchV1_1 were enabled. XLS-65 and both sampled XLS-66 flags stayed disabled, with 25/35 votes each. The test networks are due to reset November 25. [Dated votes](https://xrpldashboard.com/amendments/2026-11-24.json) · [Reset](https://xrpl.org/blog/2026/testnet-devnet-reset)
- **Product fit.** Pair n-payment’s issuer-aware receipt with HyperMove holder evidence and an OpenX report. Recreate the native credit lifecycle with the XRPL Foundation’s reference app in a post-reset Devnet fixture. [Reference app](https://github.com/XRPLF/XRPL-LendingReference)

See the [portfolio matrix](../../all-defi-protocol/2026-11-24-daily/03-build-with-products.md).
