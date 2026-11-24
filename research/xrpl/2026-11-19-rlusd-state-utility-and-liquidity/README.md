# RLUSD state, utility, and liquidity flows

**November 19, 2026.** The market and ledger capture ran at 13:51 UTC. The analysis covers all eight networks on Ripple’s support list, selected execution venues, and announced institutional workflows with evidence of their current stage.

## Takeaways

- Direct contract and ledger reads returned **2.797B gross units**. Ethereum held **2.074B (74.1%)**, XRPL **707.1M (25.3%)**, and Base **16.21M (0.58%)**. The official Robinhood Chain proxy returned zero at the sampled block despite announced availability. The other four EVM networks held about 539 RLUSD combined. [Ripple token addresses](https://docs.ripple.com/products/stablecoin/overview/token-addresses)
- DefiLlama’s daily series rose **402.2M** over 30 days. Ethereum added **613.0M**, and the XRPL daily balance declined **227.0M**. The same-day direct XRPL read was another **7.25M** below the 00:11 UTC tracker observation. An Ethereum event window independently verifies **24.00M net mints**. The destination and economic cause of the XRPL change remain unresolved. [DefiLlama](https://defillama.com/stablecoin/ripple-usd)
- Ethereum and Binance offered the strongest measured conversion routes. The Ethereum Curve pool quoted **999,821.02 USDC for 1M RLUSD** before gas. The XRPL RLUSD/USDC book showed **486k bid / 572k ask** in USDC within 10 bps of mid. Base’s largest visible pool held around **$1.99M** and traded about **$4k in 24 hours** in the sampled feed. [Curve pool](https://etherscan.io/address/0xd001ae433f254283fece51d4acce8c53263aa186), [Base pool](https://www.geckoterminal.com/base/pools/0x091cd0ab1b5a131cf92a76700a77b48c7bee7985)
- Observable institutional uses include lending against tokenized collateral, custody, and exchange conversion. Aave Horizon had **138.47M RLUSD supplied and 71.60M borrowed**. Coinbase confirms three-chain access. Ripple and Robinhood disclosed an XRPL institutional settlement integration with no channel-specific volumes in their announcement. [Aave Horizon](https://aave.com/docs/aave-v3/horizon), [Horizon market snapshot](https://aavetracker.com/markets/ethereum-horizon/rlusd/), [Coinbase](https://www.coinbase.com/blog/rlusd-is-now-available-on-coinbase), [Robinhood partnership](https://ripple.com/ripple-press/ripple-and-robinhood-partner-to-power-the-next-generation-of-finance/)

## Files

| File | Coverage |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Changed state and practical implications by rail |
| [01-state-and-utility.md](./01-state-and-utility.md) | Reserves, redemption, chain footprint, and integration stages |
| [02-liquidity-flows-and-execution.md](./02-liquidity-flows-and-execution.md) | Supply history, Ethereum event attribution, liquidity and route sizes |
| [03-evidence-ledger.md](./03-evidence-ledger.md) | Public source links, block and ledger anchors, formulas, and evidence gaps |

## Cross-references

- [November 19 XRPL daily briefing](../2026-11-19-daily/00-tldr.md) for native lending vote evidence.
- [Prior RLUSD measurement specification](../2026-09-04-rlusd-onchain-data-scope-and-dashboard-report/01-onchain-rlusd-metrics-specification.md) for issuer identity, settlement, and order-book metrics.
- [RLUSD liquidity and XRPL lending](../2026-09-25-lending-protocol-rlusd-liquidity-retail-builders/README.md) for the earlier lending thesis.

**Locked sentence.** Ethereum now holds most RLUSD and provides the strongest observed DeFi conversion and credit markets, XRPL supports live settlement and smaller stablecoin trades, and matching fund flows still requires transaction-level evidence.
