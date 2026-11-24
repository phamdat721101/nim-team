# DeFi protocol inventory and emerging listings

The attached [CSV](./04-directory-snapshot.csv) includes every row tagged Base, Arbitrum, Robinhood Chain, Ripple or XRPL EVM in the captured DefiLlama protocol directory. It retains non-DeFi and inactive rows so the data is auditable. A row contains tracker ID, slug, protocol URL, category, listing date, per-chain flags and chain TVL where available. The catalog has 9,076 entries globally and 1,813 unique rows in this slice. Scope is the public catalog at capture plus the sourced review below. Unindexed deployments fall outside this inventory.

**Capture:** Nov 19, 03:59 UTC. Raw SHA-256 bd2b4cc474cab8af4d610531d77f1c9c093484c1198e7590ab80f3006c6f545d. CSV SHA-256 c498dce3ddcbfb25e9064304e210252529038fbf541530e79baab6f45415e25e. Per-tag counts overlap across chains: Base 932, Arbitrum 1,056, Robinhood Chain 325, Ripple 54 and XRPL EVM 7.

The Nov 17 local catalog had 1,811 rows and omitted tracker IDs. A slug-based comparison recorded the addition of escapehub-launchpad, lista-lending and polydash and the removal of escapehub. EscapeHub appears to be a rekeyed listing. Confirm identity before counting a new project. Lista Lending is a new directory association in the baseline comparison, not a proven new launch on Robinhood.

## Protocol and product map

| Network | Core build surfaces | Emerging or gated surfaces |
|---|---|---|
| XRPL native | Native CLOB, AMM, permissioned DEX and issuer-qualified XRP/RLUSD payments. | Vault/lending amendments are disabled in X1. TVL attributed to Maple, Templar or THORChain under the Ripple directory alias is a discovery signal. Verify whether each activity uses native transactions, a bridged token, custody or external integration. |
| Base | Morpho Blue, Aave v3 and stock-backed v4, Aero/Slipstream, Uniswap, Base Markets, Moonwell, Extra Finance, Euler V2, Pendle. Base Earn and x402 are integration surfaces. | PendleLoop, Bitty Vaults, DeltaUSD, Flowlex and Gully Core were recently listed. Check exact product endpoint, deployment and segregation for each. |
| Robinhood Chain | Morpho and curated USDG vaults, Uniswap v4, Robinhood Earn and stock metadata/Chainlink. The directory also surfaces Lighter Robinhood Perps, Arcus, Uniswap v3, Fables, Nami and Delta Liquidity. | Hookr and Buttonwood have chain-specific project pages. HedgeHood, Paboxo and launchpads remain discovery. Incident or hook status needs first-party and chain evidence before any capability upgrade. |
| Arbitrum One | Aave v3, Morpho, Fluid, GMX, Uniswap, Spark, Pendle/Boros and USDG opportunities. PGA and Fast Feed infrastructure do not set market eligibility. | PendleLoop, Bitty Vaults, Dexalot OmniVaults, Camelot V4 and Stryke RFQ appear in the recent directory. Require a chain-specific product rather than parent branding. |
| XRPL EVM | Axelar, Wormhole’s documented EVM routes and XRP gas. | XRiSE33, SurgeDefi, Riddle, Moai V2/V3 and Hyperithm directory rows. No new in-window listing in this capture. |

## Recent listings and actions

The listing window starts November 13 at 00:00 UTC and ends at the capture time. The snapshot’s latest qualifying listings are below. TVL is rounded and scoped to the listed chain. A listing date measures the directory event, while the deployment date and usable depth need direct checks.

| Listed UTC | Network | Candidate | Directory TVL | Research disposition |
|---|---|---|---:|---|
| Nov 17 | Base / Robinhood | EscapeHub Launchpad | $314 / $139 | Directory only. No integration priority. |
| Nov 17 | Robinhood | Polydash (Launchpad) | $21 | Directory only. No integration priority. |
| Nov 16 | Robinhood | Buttonwood Cash | $15 | Project advertises equity credit. Verify contract, market constraints and borrowing evidence. [Project](https://button.finance/) |
| Nov 15 | Robinhood | Hookr | $13,955 | Project names 4663 and links a contract. Verify bytecode, hook permissions and indexed pool liquidity. [Project](https://hookr.fun/) |
| Nov 14 | Robinhood | Paboxo | $4,844 | Directory only. Trace exact venue before making a support claim. |
| Nov 11 | Base / Arbitrum / Robinhood | Pendle Loop | $337,421 / $547 / $0 | Carry-forward. Base and Arbitrum parent deployment documented. Check operation and route per market. [PendleLoop](https://app.pendle.finance/trade/loop/) |
| Nov 8 | Base / Arbitrum / Robinhood | Bitty Vaults | $4,064 / $15,387 / $149 | Carry-forward. Verify market identity and authorized role from exact contracts. [Project](https://bitty.io/) |

No Arbitrum, native XRPL or XRPL EVM directory date on or after November 13 was captured. This reports the captured listing set. Fables, Nami, Bitty, PendleLoop, Delta Liquidity and Arcus remain on the [earlier evidence-led watchlist](../../cross-product/2026-11-13-emerging-defi-three-chains/01-candidate-evidence.md).

## Market admission

Read and display market evidence after resolving chain, version, asset identity and source freshness. For operation-specific claims, verify protocol-owned deployment evidence and the exact market or pool, policy and live data at a stated block or time. Record total deposits, active borrows, withdrawable liquidity, quote and incentive dates as separate quantities. Curator and underlying protocol figures can overlap. Directory IDs are useful for change tracking and do not identify contracts.

The best observed themes are tokenized-asset credit, stablecoin vault distribution, structured yield, and paid agent data. The small new listings support research leads. They do not yet establish a demand or profitability trend for those particular projects.
