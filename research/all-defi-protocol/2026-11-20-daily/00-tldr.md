# November 20 market and builder brief

**Base is the strongest next build.** The read-only Morpho REST API returned a Base cbBTC/USDC Blue market with **143.14M USDC** in reported market liquidity and a separate Midnight inventory with **332 active listed markets**. Sampled order-book depth varies. Seven rows reported positive borrow-side depth. This is enough to test a statement that compares the two structures using existing products. [Morpho API](https://docs.morpho.org/api/) · [Midnight discovery](https://docs.morpho.org/api/midnight/markets/list-markets/) · [Market evidence](./02-protocol-inventory.md)

**Robinhood Chain is a stock and USDG evidence pilot.** The public Midnight filter returned **zero active listed markets** and reported 25 unlisted active rows when the listing filter was removed. Morpho Blue’s exact USDG/BABA market exists, with **19.29 USDG** of indexed liquidity at the observation block. One listed market does not imply capacity across the chain. [Morpho Blue market](https://app.morpho.org/robinhood-chain/variable/0xdd578ca54b4ef6a7827c6e9fc06905699a577f6e2f00712853d8aab13383bc38/usdg-baba) · [Stock Token APIs](https://docs.robinhood.com/chain/stock-token-apis/)

**XRPL has a verified RLUSD supply move.** Live `gateway_balances` returned **745.79M RLUSD** issuer obligations, up **38.66M (+5.47%)** from yesterday’s direct snapshot. DefiLlama matches this chain-scoped reading. The observations establish an obligations change. Attribution to a bridge, exchange or counterparty remains open. Direct node evidence confirms native Lending and Vault amendments remain disabled. [Prior supply capture](../../xrpl/2026-11-19-rlusd-state-utility-and-liquidity/README.md) · [November 20 vote sample](https://xrpldashboard.com/amendments/2026-11-20)

**Arbitrum release and rollout are separate.** Nitro v3.12.4 was published November 19 at 22:21 UTC. The operator’s announcement requires Nitro 3.14.x for the upcoming sync submission behavior. The official Stylus pause and governance review still apply. Arbitrum and Robinhood builders have the Foundation mentorship cohort with a December 6 application deadline. [Nitro release](https://github.com/OffchainLabs/nitro/releases/tag/v3.12.4) · [RPC notice](https://docs.arbitrum.io/notices/transaction-submission-changes-notice) · [Stylus notice](https://docs.arbitrum.io/notices/stylus-activation-pause-notice) · [Cohort](https://blog.arbitrum.foundation/arbitrum-mentorship-program-cohort-2-applications-now-open/)

| Network | DeFi TVL | USD-pegged stablecoin supply | DEX volume 24h | DEX volume 7d vs prior 7d |
| --- | ---: | ---: | ---: | ---: |
| Base | $4.907B | $4.928B | $1.224B | +24.99% |
| Arbitrum One | $1.286B | $4.043B | $144.81M | +26.47% |
| Robinhood Chain | $993.25M | $988.78M | $643.89M | +1.45% |
| XRPL native | $30.80M | $823.04M | $6.53M | +27.09% |
| XRPL EVM sidechain | $22.38K | $52.70M | — | — |

Capture times and denominations are in the [evidence ledger](./01-network-evidence.md). Volume is activity evidence and supports prioritizing reads. Exact market data determines usable size. [DeFi TVL API](https://api.llama.fi/v2/chains) · [Stablecoin API](https://stablecoins.llama.fi/stablecoinchains)

**Coverage.** Five folder prompts drove the sweep. The 1,814-row snapshot covers all matching entries in the captured public directory, including inactive and adjacent categories. Exact deployments and all news on each project were outside this directory-level coverage. [Catalog evidence and protocol coverage](./02-protocol-inventory.md)
