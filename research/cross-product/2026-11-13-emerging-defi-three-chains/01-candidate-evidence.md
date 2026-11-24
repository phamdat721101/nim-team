# Candidate evidence ledger

The [DefiLlama `/protocols` snapshot](https://api.llama.fi/protocols) was queried on 2026-11-13. `listedAt` reflects directory inclusion. Rounded chain TVL estimates below are discovery signals only and do not measure pool depth, exit capacity, safety or returns.

| Candidate | Directory listedAt; relevant chain TVL | Protocol-owned evidence | Evidence gap |
|---|---|---|---|
| Fables | 2026-08-26; Robinhood ~$13.34m | [Docs](https://www.fables.fi/docs) explicitly say live on Robinhood, Uniswap v4 dynamic fees by trading session/volatility, LP staking and voting | Verify hook addresses, actual pool-level fee bounds, active liquidity and oracle behavior |
| Nami | 2026-10-19; Base ~$359k, Robinhood ~$129k | [App](https://nami.fi/) shows Base and describes V4 DEX, cross-chain routing and Nami Credit; [docs](https://docs.nami.fi/introduction/the-nami-ecosystem) describe architecture | Docs mix product architecture with live state; verify credit and Omni features per chain |
| Bitty Vaults | 2026-11-08; Base ~$4k, Arbitrum ~$15k, Robinhood ~$163 | [Site](https://bitty.io/) describes allowlisted non-custodial vaults, timelocks and AI/manager role that cannot withdraw; linked app defaults to Ethereum | Confirm contract deployment, audit scope and usable depth on each target chain |
| PendleLoop | 2026-11-11; Base ~$379k, Arbitrum ~$547, Robinhood $0 | [Live app](https://app.pendle.finance/trade/loop/) explains supply→borrow→buy more asset/PT and shows market-level LLTV and liquidity | Directory's 3-chain label does not mean usable markets on all three; verify chain per opportunity |
| DAMM Capital | 2026-09-10; Arbitrum ~$1.51m | [Site](https://dammcap.finance/) describes self-custodial funds, money-market curation and DeFi-as-a-Service | Identify exact vaults, strategy mandates, fees, withdrawal constraints and audit artifacts |
| Delta Liquidity | 2026-08-19; Robinhood ~$81k | [Same-day local study](../../robinhood/2026-11-13-delta-liquidity-lp-manager-niches/) measured 12 tx/29h, 21 vaults and a pair-tax trap | Quiet sample, many unresolved pool keys, no demonstrated keeper income |
| Arcus pTokens | 2026-08-27; Robinhood ~$233k | [Site](https://arcus.xyz/) describes spot stock products; [incident report](https://arcus.xyz/blog/arcus-incident-report-november-9-2026) says $2,234,391 USDG was withdrawn through a subaccount accounting bug, now covered | Independent fix verification, current venue contracts, eligibility and perps status |

**Source conflicts:** [Pangolins](https://pangolins.io/) labels its public data preview/not live while the directory reports Base TVL; [Nova docs](https://docs.nova.markets/) emphasize Hyperliquid, while the directory tags Arbitrum. These are not accepted as chain-native live integrations.
