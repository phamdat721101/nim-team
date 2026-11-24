# Arbitrum One technical stack and use cases

ArbOS 61 Elara and Nitro underpin Arbitrum One. Operator docs confirm PGA is active and has replaced the Timeboost express lane. 250 ms blocks contain two 125 ms rounds. The USDG-ticketed Fast Feed publishes earlier ordering/execution evidence. Standard receipts remain appropriate for a canonical transaction result. [ArbOS 61](https://docs.arbitrum.io/run-a-node/arbos-releases/arbos61) · [PGA](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/pga) · [Fast Feed](https://docs.arbitrum.io/how-arbitrum-works/priority-gas-auction/fast-feed)

| Capability | Stage | Build implication |
|---|---|---|
| EVM/Solidity | Available | Use this for new components in the near-term roadmap. |
| Stylus/Rust/WASM | New/expired activation pause on One/Nova; active and eligible renewal carve-outs | Offchain Nov 18 says feedback is being integrated before advancing the proposal. Track onchain execution and chain-specific activation. |
| Nitro raw submission changes | Announced, pending | Test queue-ack versus canonical receipt. Future sync responses can have an all-zero blockHash. Check provider Nitro version and observed method semantics. |
| USDG lending/GMX perps/Pendle yield | Sustained | Pull market-specific utilization, maturity, margin or exit liquidity per report. |
| Robinhood Orbit L2 | Separate chain with independent settings | Apply its own docs, status and chain ID. |

[Stylus notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice) · [Nov 18 governance update](https://forum.arbitrum.foundation/t/constitutional-aip-stylus-activation-contract/31605/18) · [RPC announcement](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) · [October USDG program](https://dashboard.arbitrum-opco.com/grc-42-october-2026.pdf)

## Market and product fit

DefiLlama reports $1.303B DeFi TVL in the chain API, with $136.78M 24h DEX and $2.622B 24h perps volume on the chain page. Aave v3, Morpho, Fluid, GMX, Spark and Uniswap are substantial tracked rows. Pendle/Boros supports the yield research lane. PendleLoop is a carry-forward listing with market-specific availability. [Chain market data](https://defillama.com/chain/arbitrum) · [PendleLoop](https://app.pendle.finance/trade/loop/)

Prototype an OpenX/HyperMove provider compatibility fixture with queue admission, early execution, canonical inclusion and a dropped/no-receipt case. OpenX Rollover can then compare cases from supported markets using a canonical snapshot and explicit freshness.

