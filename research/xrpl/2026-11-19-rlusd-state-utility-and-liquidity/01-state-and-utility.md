# State and utility

## 1. Issuer, backing, and redemption

| View | Date | Units or reserve dollars | Interpretation |
| --- | --- | --- | --- |
| Deloitte examination | Sep 30, 2026, 5 p.m. ET | **2,399,995,528 RLUSD**, **$2,524,008,274 reserves**, **105.17%** coverage | Latest monthly report linked on Ripple’s reserve page at review. The report is dated Oct 26 and covers defined points in time. |
| Ripple balance publication | Nov 12, 2026 | **2,689.9M RLUSD**, **$2,826.5M reserve funds**, **105.08%** coverage | Dated issuer disclosure. |
| DefiLlama daily | Nov 19, 2026 | **2,804.59M RLUSD**, price about **$1** | Public daily circulating-supply series. |
| Direct contract and ledger sample | Nov 19, 13:51 UTC | **2,797.34M** gross units | Sum of the official ERC-20 `totalSupply()` readings and XRPL issuer obligations. Gross contract units can include inventory and cross-chain backing. |

[Issuer reserve page](https://ripple.com/products/stablecoin/transparency/), [September examination](https://cdn.sanity.io/files/ior4a5y3/production/850ed07e8f0556b3b1c1d43eb2a0fc4ef6538ce1.pdf/RLUSD%20Attestation%20Report%20%28Sep%29_Final%20Signed.pdf), [September number transcription](https://stableradar.com/coin/rlusd), [DefiLlama historical and current balances](https://stablecoins.llama.fi/stablecoin/250)

The November 16 terms identify **Ripple Custody & Trust Co. (RCTC)** as the issuer. The September report uses **Standard Custody & Trust Company, LLC**. Reserve assets are segregated, and BNY is identified as primary reserve custodian. Direct USD redemption requires qualifying for and holding a Ripple customer account and is subject to the customer agreement. Exchange conversion remains subject to venue access. The OCC records October 26 as the effective date of **Ripple National Trust Bank’s** national trust charter. The current RLUSD terms continue to name RCTC as issuer. A same-date reserve figure was unavailable for the live supply reading. [RLUSD terms](https://ripple.com/legal/stablecoin/), [BNY custody statement](https://ripple.com/ripple-press/ripple-expands-collaboration-with-bny-across-custody-and-tokenized-trade-finance/), [OCC filing](https://apps.occ.gov/CAS/home/details?FilingID=RjzoD2gxmYOv&FilingSubtypeID=1093&FilingTypeID=2)

## 2. Documented networks and observed supply

| Network | Gross token units | Sample anchor |
| --- | ---: | ---: |
| Ethereum | 2,073,990,325.30 | block 26,449,541 |
| XRP Ledger | 707,135,877.40 | validated ledger 108,433,481 |
| Base | 16,211,575.79 | block 59,529,563 |
| Optimism | 143.24 | block 159,748,755 |
| Ink | 139.02 | block 61,597,876 |
| Unichain | 136.10 | block 64,347,928 |
| XRPL EVM Sidechain | 121.06 | block 8,679,298 |
| Robinhood Chain | 0 | block 118,265,105 |

All seven EVM proxies returned 18 decimals. XRP Ledger RLUSD is a trust-line issued token with currency code `524C555344000000000000000000000000000000` and issuer `rMxCKbEDwqr76QuheSUMdEGf4B9xJ8m5De`. Ethereum uses `0x8292bb45bf1ee4d140127049757c2e0ff06317ed`. The other six EVM chains use `0x8d58c0c60b8d6b88fa98b291a646db34d0f98258`. Match the chain ID as well as the address. Robinhood Chain (4663) returned a valid `decimals()` result alongside zero `totalSupply()` at the sampled block. [Ripple chain list](https://docs.ripple.com/products/stablecoin/overview/supported-chains-and-networks), [Token identifiers and official explorer links](https://docs.ripple.com/products/stablecoin/overview/token-addresses), [Robinhood chain configuration](https://docs.robinhood.com/chain/connecting/)

## 3. Utility in production and announced adoption

| Use | Evidence and stage |
| --- | --- |
| Issuance, treasury, and cross-chain operations | Ripple Mint launched July 23 for institutions. It supports fiat funding, mint and redeem, plus cross-chain routing to an institution’s wallet with flexible redemption. Wormhole NTT is documented for RLUSD’s L2 expansion. Confirm the specific source/destination path and token role before mapping flows. [Mint launch](https://ripple.com/insights/ripple-mint/), [Ripple Mint bridge workflow](https://docs.ripple.com/products/stablecoin/user-interface/tutorials/bridge-rlusd), [Wormhole](https://wormhole.com/blog/ripple-usd-rlusd-expands-to-l2s-with-wormholes-ntt-standard) |
| Exchange settlement and conversion | Binance has actively traded RLUSD/USDT. On Oct 28 Coinbase confirmed access through Prime, Exchange and its app in supported regions, 1:1 USD conversion, and deposits/withdrawals on XRPL, Base and Ethereum. The Global Exchange collateral feature was described as forthcoming. Coinbase’s sampled public product feed returned no RLUSD product and `RLUSD-USD` returned 404, leaving public order-book depth unverified. [Binance listing](https://www.binance.com/en-IN/support/announcement/detail/29ba8e4cfa1b45ea88653c029cedd0cd), [Coinbase release](https://www.coinbase.com/blog/rlusd-is-now-available-on-coinbase), [Coinbase public products](https://api.exchange.coinbase.com/products) |
| Robinhood / Bitstamp | Ripple announced live Bitstamp and Robinhood Chain availability on Oct 27, future availability in the main Robinhood app, and use of XRPL RLUSD for institutional settlement. Observed Robinhood Chain token supply was zero. Net settlement volumes or identifiers were unavailable. [Partnership](https://ripple.com/ripple-press/ripple-and-robinhood-partner-to-power-the-next-generation-of-finance/), [Robinhood Chain token](https://robinhoodchain.blockscout.com/token/0x8d58c0c60b8d6b88fa98b291a646db34d0f98258) |
| Custody and prime collateral | BNY announced live XRP/RLUSD asset custody in addition to its reserve custody role. Standard Chartered announced live XRPL RLUSD custody through its DIFC branch, with LMAX collateral work planned. Ripple reports live RLUSD collateral within Ripple Prime and use in its payments infrastructure. Public RLUSD-only corridor and collateral volumes were unavailable. [BNY](https://ripple.com/ripple-press/ripple-expands-collaboration-with-bny-across-custody-and-tokenized-trade-finance/), [Standard Chartered](https://ripple.com/ripple-press/standard-chartered-launches-rlusd-custody-and-joins-planned-collateral-integration-with-ripple-and-lmax-group/), [Ripple Prime and payments](https://ripple.com/ripple-press/ripple-receives-final-occ-approval-to-establish-national-trust-bank/) |
| RWA and crypto credit | Aave V3 Horizon accepts permissioned RWAs as collateral and provides permissionless RLUSD supplying. At 11:49 UTC, **138.47M supplied, 71.60M borrowed, 66.87M available**, 51.7% utilization, **1.35% base supply APY** and **2.91% borrow APY**. Aavescan’s midnight reading was 138.5M supplied and 69.9M borrowed. Aave V4 Sentora’s Ethereum pool showed about **71.75M supplied and 41.87M borrowed** in the 03:48 UTC index. V4 hub liquidity and multiple spoke metrics can overlap. [Aave Horizon](https://aave.com/docs/aave-v3/horizon), [Horizon snapshot](https://aavetracker.com/markets/ethereum-horizon/rlusd/), [Aavescan](https://aavescan.com/horizon-v3/rlusd), [Sentora launch](https://aave.com/blog/sentora-aave-launch), [V4 tracker](https://aavetracker.com/assets/rlusd/) |
| Invoice financing and card settlement | BNY and Ripple are exploring C2FO supply-chain finance and intend to enable BNY customer mint and redeem. C2FO Instant Pay offered a waitlist. Ripple’s Mastercard/WebBank/Gemini release described an exploration of RLUSD card settlement. These sources provide no production settlement volumes. [C2FO](https://ripple.com/ripple-press/c2fo-and-ripple-partner-to-modernize-trade-finance-using-the-xrp-ledger/), [BNY](https://ripple.com/ripple-press/ripple-expands-collaboration-with-bny-across-custody-and-tokenized-trade-finance/), [Card settlement announcement](https://ripple.com/ripple-press/ripple-teams-up-with-mastercard-webbank-and-gemini/) |
| XRPL native credit | XRPL `feature` reported `SingleAssetVault`, `LendingProtocol` and `LendingProtocolV1_1` disabled on mainnet. XRPL’s production utility currently includes trust-line payment and native DEX/AMM execution. [Known amendments](https://xrpl.org/resources/known-amendments), [Same-day XRPL briefing](../2026-11-19-daily/00-tldr.md) |
