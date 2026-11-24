# Four-network DeFi brief

Tuesday ad-hoc run requested by the owner. Public API and RPC responses were captured on November 24, 2026 from 06:27:03 to 06:27:07 UTC. The [November 23 brief](../2026-11-23-daily/README.md) is the comparison baseline.

1. **Base fixed-term credit broadened in the catalogue while positive borrow depth narrowed.** The active listed set rose from 329 to 495, with 167 additions and one removal. None of the additions returned positive cached borrowing depth. Across all listed markets, five returned positive borrowing depth, down from six. The matched December 25 cbBTC/USDC market improved from 160,241.404826 to 168,173.410605 USDC on the borrow side. Try one read-only fixed-credit readiness report with openx-rollover and HyperMove. [Morpho market endpoint](https://api.morpho.org/v0/midnight/markets?chain_ids=8453&active_only=true&listed=true&limit=1000) · [Market evidence](evidence/market-observations.json)
2. **Aave proposed tighter factors for six existing Base equity reserves.** The November 23 ARFC includes MSFTc at 79% → 65% and SPCXc at 55% → 53%. The separate six-asset expansion proposal also drew fresh discussion. OpenX can show the applicable risk configuration on a position and render the proposal as a scenario. [Risk configuration ARFC](https://governance.aave.com/t/arfc-collateral-factor-update-for-coinbase-tokenized-equities-on-base/26482) · [Expansion ARFC](https://governance.aave.com/t/arfc-expand-coinbase-tokenized-equities-on-base/26441)
3. **Robinhood Chain DEX volume rose 88% between captures while the sampled BABA credit market held at 19.289944 USDG.** The protocol directory added NOUNY with a blank project URL and $19.99748625 in chain-attributed TVL. Symbol searches returned different contracts. An equity statement using canonical asset identifiers, multiplier-adjusted prices and market-session context is the strongest Robinhood pilot. [DEX data](https://api.llama.fi/overview/dexs/Robinhood%20Chain) · [Stock Token APIs](https://docs.robinhood.com/chain/stock-token-apis/) · [Directory and pinned liquidity](02-protocol-inventory.md)

**XRPL.** Validated Mainnet issuer obligations were 756,222,947.8115169 RLUSD, down about 6.88M. Three native lending or vault amendments each had 25 of 35 votes and stayed disabled. The November 25 Testnet and Devnet reset remains scheduled. Keep native settlement receipts and post-reset credit fixtures on their respective networks. [Amendments](https://xrpl.org/resources/known-amendments) · [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset) · [XRPL brief](../../xrpl/2026-11-24-daily/README.md)

**Arbitrum.** Indexed syrupUSDG/USDG Blue liquidity fell about 199.8k USDG to 13.62M. The transaction submission changes are still planned, and the operator still reports a pause on new Stylus activations. Track the exact USDG market and receipt stage in openx-rollover. [Receipt notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) · [Stylus notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice) · [Arbitrum brief](../../arbitrum/2026-11-24-daily/README.md)

| Network | DeFi TVL | USD-pegged stablecoin value | DEX volume, 24h | DEX volume change between snapshots |
| --- | ---: | ---: | ---: | ---: |
| Native XRPL | $30.63M | $832.70M | $5.12M | −29.47% |
| Base | $5.06B | $4.78B | $1.21B | +25.03% |
| Robinhood Chain | $975.69M | $992.89M | $795.32M | +88.10% |
| Arbitrum One | $1.24B | $4.12B | $210.04M | +53.98% |

Changes use the two saved rolling UTC snapshots. DefiLlama also exposes its own previous-window change, which uses different cutoffs. Chain aggregates describe market context. The [protocol census](02-protocol-inventory.md) includes 1,818 unique IDs, and the [source manifest](evidence/source-manifest.json) records the capture clocks and hashes.
