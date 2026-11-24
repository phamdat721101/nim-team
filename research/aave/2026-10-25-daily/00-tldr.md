# TL;DR — Aave Daily Research, 2026-10-25

**Date:** 2026-10-25 (Sun — in-cadence weekly catch-up; first Aave daily briefing)
**Prompt:** [`../00-daily-research-prompt.md`](../00-daily-research-prompt.md) v1.00 bootstrap → **v1.01** ([patch](./PROMPT-UPGRADE-2026-10-25.md))
**Method:** 15 AutoResearch web queries + 3 primary-source fetches (Aave changelog, Aave Labs Sept 2026 development update, governance threads) + **live JSON-RPC calls to `mcp.aave.com`** (`initialize` → `tools/list` → `get_chains`) + repo greps across 8 sibling product repos. Prior context: the three [2026-10-23 Aave sessions](../README.md#sessions).

---

## 1. Context (what we already knew)

- Aave's agent surface is "prepare, don't sign": `mcp.aave.com` returns unsigned transactions; 53 tools counted on Oct 23 ([02-aave-mcp-agents.md](../2026-10-23-agent-mcp-and-frontend-tx-flow/02-aave-mcp-agents.md)).
- V3 has no cross-pool rebalancing. V4 Hub & Spoke is the real answer ([01-liquidity-pool-management-and-rebalancing.md](../2026-10-23-liquidity-management-rebalancing-and-flashloan-sources/01-liquidity-pool-management-and-rebalancing.md)).
- Our products integrate Aave **V3 only**: n-payment `src/aave/*` (Ethereum/Base/Arbitrum pool addresses), `AutonomousDeFiAllocationVault` (`IAaveV3Pool`), openx-rollover + rollover-skill (Arbitrum/Base). **Zero V4 references** in any product repo (grep verified today).

## 2. Signals — 3 KILLER new since Oct 23

### 🚨🚨 1. V4 has gone multi-chain and multi-asset-class: tokenized equities, Arc, and an RWA credit hub queued
- **Changelog-live:** V4 Arc market (Circle's USDC L1) **2026-09-16** with a Core Hub plus Main and Forex Spokes (USDC, EURC, cirBTC, WETH). V4 Base market **2026-10-07** with the **Equities Hub + MAG7 Spoke** (AAPLc, AMZNc, GOOGLc, METAc, MSFTc, NVDAc, TSLAc; USDC is the only borrowable asset). [Aave changelog](https://aave.com/docs/resources/changelog)
- Equities Hub launch caps: ~$29M collateral, $32M USDC supply, $21M borrow, collateral factors 65–79%, Chainlink feeds, non-US users only ([The Block](https://theblock.co/news/defi/2026-09-25-aave-v4-on-base-adds-coinbase-tokenized-stocks-as-collateral-for-usdc-loans-416372)). Deposits: $4.7M → **$10.1M** (~53% of the niche) per [CMC AI digest](https://coinmarketcap.com/cmc-ai/aave/latest-updates/) (secondary). 3 of 4 borrowers are new to Aave on Base ([Crypto Briefing](https://cryptobriefing.com/aave-tokenized-stocks-new-borrowers-base/)).
- **Pending (ARFC/Direct-to-AIP):** SpaceX `SPCXc` as Equities Hub collateral (Oct 15). LlamaRisk recommends a 55% CF, a 6.5% max liquidation bonus, and a ~37k-token cap after modeling a 41% off-hours drawdown ([Crypto Briefing](https://cryptobriefing.com/aave-spacex-share-collateral-llamarisk/)). Tether/Anchorage **USAT** on V4 Avalanche Core (Direct-to-AIP, Oct 19) is the first borrowable asset of a planned Avalanche RWA credit hub ([CryptoDaily](https://cryptodaily.co.uk/2026/10/aave-labs-usat-avalanche-v4-core-instance)). A Custodied Collateral Lending ARFC proposes a new isolated institutional hub.
- **Live-API finding (this session, provisional):** `get_chains` returns **5 V4 chains, 4 served (Ethereum, Avalanche, Arc, Base) plus OP Mainnet with `notServed: true`**. That reads as an OP Mainnet V4 deployment being staged, but it is an inference, not an announcement. **Arbitrum is not in the V4 list.**
- *Why it matters:* V4 is where Aave's growth now lands (V4 deposits >$1B and $310M active loans per the [AL Sept update](https://governance.aave.com/t/al-development-update-september-2026/25744)), and none of our tooling can read it yet.

### 🚨 2. The agent stack splits cleanly into "prepare" (Aave) and "authorize" (wallet), and risk management is automating
- `mcp.aave.com` live today: **53 tools** (unchanged from Oct 23), `serverInfo aave-mcp 1.0.0`, no auth. The tools cover hubs/spokes (`get_hubs`, `get_hub_assets`, `get_spoke_configs`, `get_risk_premium`), `preview_action`, `prepare_action`, swaps/orders, sGHO/stkGHO, vaults, and governance.
- MetaMask Agent Wallet (public Aug 6, 2026) integrates the Aave MCP. **Guard Mode** (default) adds network/address/recipient allowlists and a 24h outbound limit; **Beast Mode** removes them ([Forklog](https://forklog.com/en/metamask-opens-agent-wallet-for-ai-agents-to-all-users/), [docs](https://docs.metamask.io/agent-wallet)). Sources disagree on the integration date (Aug 6 vs Oct 9, [Crypto Times](https://www.cryptotimes.io/2026/10/09/aave-mcp-integrates-with-metamask-agent-wallet-for-defi-transactions/)). Supported networks and limits are not confirmed.
- Risk automation went live: **Risk Stewards** on Ethereum, Avalanche, and Base (AIP 523) make bounded parameter changes, and they ran cap round 18. The **LlamaGuard PT risk oracle** runs on Chainlink CRE and manages Pendle PT collateral dynamically ([AL Sept update](https://governance.aave.com/t/al-development-update-september-2026/25744)).
- *Why it matters:* this is the exact layering HyperMove (connectivity + policy + payment) and OpenX (hire an attested agent) are built around. Aave gives data and calldata away free, so our value has to sit in **policy, simulation, attestation, and settlement**.

### 🚨 3. A periphery exploit shows the bug class our own flashloan executors must avoid
- **Oct 1, 2026, FlashLoopAdapter** (third-party leverage module for Aave V3, not core): the attacker deployed a fake Safe whose `isModuleEnabled` always returned true. The adapter then accepted a **caller-chosen router and calldata**. The attacker repaid ~1,300 WETH of debt with a **Morpho flashloan**, freed ~1,306 weETH of collateral, and stole ~114 ETH (~$305–310K) from 2 Safes ([Cointelegraph](https://cointelegraph.com/news/aave-v3-third-party-adapter-exploit-305k), [crypto.news](https://crypto.news/flashloopadapter-exploit-drains-305k-from-aave-linked-safe-wallets/)). Stani Kulechov: "zero effect on Aave v3."
- **Our-code check (Rule #03, this session):** rollover-skill's `contracts/PortableMultiSplitFlashExecutor.sol` also takes router/approveTarget tuples, but entry is `onlyOwner onlyIdle`, and the callback checks `msg.sender == splitLender`, `keccak256(data) == splitHash`, and the lender's codehash. The FlashLoopAdapter class **does not apply to this contract**. The other executors (`AeroSplitFlashExecutorV2`, `MultiVenueArbitrageExecutor`, `ImmutableArbitrageExecutor`) were **not** checked. See action #3.

## 3. Sustained / awareness signals
- 🟡 **Babylon native-BTC Spoke** (vaultBTC, Taproot-locked BTC): "under review and hardening, launch coordination ongoing" — still not live ([Babylon](https://babylonlabs.io/blog/babylon-labs-and-aave-labs-partner-to-bring-native-bitcoin-backed-lending-to-aave-v4)).
- 🟡 **GHO:** the Aave Savings Rate for **sGHO rose to 4.50% APR**. A USDC GSM was deployed on Arbitrum (AIP 518), and the Horizon GHO borrow rate was raised. GHO supply ~$584M (May 2026 figure, stale; re-check on DefiLlama).
- 🟡 **Horizon RWA:** HINC (Neuberger/Securitize) and mWIN (Wellington/Midas) are onboarding. The last hard deposit figure is ~$550M (April, stale).
- 🟡 **V3 hygiene:** Low Adoption Asset Deprecation (AIP 521). A V2/V3 oracle deprecation AIP is in preparation. V3 Monad went live Jul 2. X Layer is nearing $200M in deposits.
- 🟢 **Privacy Pools v2** (0xbow, Oct 22) routes deposit yield via Aave (single secondary source).
- 🟢 **Whale moved 134M USDC to Aave** on Oct 25 (`unconfirmed`, social only).
- 🟢 AAVE fell **−5.14%** to ~$140.44 on Oct 24, with rising open interest and seller-dominated flow ([Blockchain.News](https://blockchain.news/news/20261024-price-prediction-aave-sharp-selloff-tests-support-as-open)).

## 4. Metrics (baseline: first daily, so no prior column)

| Metric | Today | Evidence tier |
|---|---|---|
| Aave TVL (DefiLlama, all versions) | ~$17.08B (data to Oct 20) | primary-ish, check live |
| Aave V3 TVL (DefiLlama) | ~$16.95B (data to Oct 18) | primary-ish |
| V3 active loans | $12.5B (Sept, AL update); DefiLlama snapshots $11.8–12.6B | primary (AL) |
| V4 deposits / active loans | >$1B / $310M (Sept) | primary (AL) |
| V4 Avalanche deposits | ~$20M → $30M (Sept) | primary (AL) |
| AAVE price | ~$140.44 (Oct 24, −5.14% 24h) | secondary |
| sGHO savings rate | 4.50% APR | primary (AL) |
| GHO supply | ~$584M (May, stale) | secondary |
| Horizon net deposits | ~$550M (Apr, stale) | secondary |
| V4 Equities Hub deposits (Base) | ~$10.1M | secondary |
| `mcp.aave.com` tool count | **53** | **live-verified today** |
| V3 chains / V4 chains | **21 / 4 served + 1 notServed (OP)** | **live-verified today** |

## 5. Latest tech stack (Oct 2026)

| Layer | Component | State |
|---|---|---|
| Core lending | **V3**: per-market `Pool` + logic libraries, eMode, isolation, flashloans (5 bps) | 21 chains; deprecations under way |
| Core lending | **V4**: Liquidity Hubs (Core / Plus / Prime / USDG / Equities) + Spokes (Main, Forex, AVAX-correlated, MAG7, PAXG Gold, Pendle…), risk premium per spoke | Ethereum, Avalanche, Arc, Base |
| Risk | Risk Stewards (bounded auto-params), Security Council cap rounds, LlamaGuard PT risk oracle on **Chainlink CRE**, Chainlink price feeds | live |
| Stablecoin | GHO + sGHO (4.50%) + stkGHO migration + GSMs (USDC on Arbitrum) | live |
| RWA / institutional | Horizon (permissioned), Equities Hub, planned Avalanche RWA hub (USAT), Custodied Collateral hub (ARFC) | mixed |
| Agent / dev surface | `mcp.aave.com` (53 tools), GraphQL `api.v4.aave.com`, SDK/API (Aug 2025), MetaMask Agent Wallet integration | live |
| Apps | Aave App (Ghost Pass early access), Aave Pro (Base tokenized-equity trading), redesigned V3 interface, CoW-powered position swaps on Plasma | live |

## 6. Trending use cases
1. **Tokenized-equity-backed USDC loans** (Base Equities Hub, with SPCXc next). This is the fastest-growing new collateral class.
2. **Institutional RWA credit** (Horizon, the Avalanche USAT hub, custodied collateral).
3. **Agent-operated positions** via MCP plus an agent wallet with spend policy: monitoring, liquidation protection, auto-repay.
4. **Yield as a primitive inside other apps**: sGHO savings, and Privacy Pools v2 earning on deposits.
5. **Leverage/loop tooling and flashloan-funded refinancing.** This is also where the periphery risk sits (FlashLoopAdapter).

## 7. Feature highlights for builders
- **`preview_action` + `prepare_action`** give simulation and an unsigned tx in one free endpoint.
- **Spoke-level risk premium + `get_spoke_configs`** expose per-collateral risk pricing that V3 never did, so agents can compare borrowing cost across spokes.
- **Risk Stewards / risk oracles** mean parameters can change without a full AIP. Agents must re-read config near send time, never cache it.

## Locked sentence

*"Aave's growth has moved to V4 — four live chains, a tokenized-equities hub on Base, an RWA credit hub queued on Avalanche, and OP Mainnet already registered in its own API — while its free, 53-tool MCP plus MetaMask's policy-gated Agent Wallet split agentic DeFi into 'Aave prepares, the wallet authorizes'; every one of our products still speaks only V3, and the value left for us to capture is the policy, simulation, attestation, and paid settlement layer between those two halves."*
