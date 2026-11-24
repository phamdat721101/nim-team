# Contract ↔ BE/FE Integration, and Which Liquidity Flashloan Arbitrage Actually Uses

## 1. How the contracts connect to a backend and frontend

Three layers sit between a raw `Pool.sol` contract and an end-user-facing app, each confirmed from different evidence this workspace has gathered across today's sessions:

### 1a. On-chain read-helper contracts (the "batched view" layer)

Aave ships dedicated read-only contracts whose entire purpose is to let a frontend fetch everything it needs about every reserve in one call, instead of hundreds of individual `eth_call`s. The fields returned by this layer map directly onto what `aave.com`'s own MCP server returns (confirmed by comparing last session's `get_reserve_details` JSON — `maxLtvPct`, `liquidationThresholdPct`, `reserveFactorPct`, `optimalUsageRatePct`, `variableRateSlope1Pct/2Pct`, `aToken`, `vToken`, `interestRateStrategy`, `oracle` — against this session's `PoolConfigurator`/`DefaultReserveInterestRateStrategy` docs read): these are exactly the configuration/rate-curve parameters those contracts expose, aggregated.

### 1b. Aave's own backend/indexer (the real "BE")

Two confirmed public endpoints sit between the chain and any app/agent:

- **GraphQL API**: `https://api.v4.aave.com/graphql` — "public endpoint for v4 market data, user positions, and transaction building. No API key required," with an OpenAPI description at `aave.com/openapi.json` describing it as "the GraphQL-over-HTTP transport of the v4 API... permissionless: no keys and no sign-in of any kind" (confirmed from `aave.com/llms.txt` this session).
- **MCP server**: `https://mcp.aave.com` (audited in full last session) — 53 tools covering markets/positions/actions/swaps/governance, built on top of the same kind of aggregated backend data, adding `preview_action`/`prepare_action` transaction-building on top.

Both are read-plus-prepare services: they index/format chain state and build unsigned transactions, but — confirmed last session — never hold keys or sign anything. The actual signature always happens in the user's own wallet.

### 1c. The frontend (`app.aave.com`)

Confirmed last session by decompiling the live Next.js bundle: even a "fancy" flow (a cross-chain checkout widget routed through a Relay-protocol executor) still ultimately ABI-encodes the exact same `Pool.supply(asset, amount, onBehalfOf, referralCode)` call signature documented in this session's `01-liquidity-pool-management-and-rebalancing.md` §... — i.e. no matter how many layers of UI/aggregation/routing sit on top, the write path always terminates in the plain `Pool.sol` function signatures Aave documents publicly. This is a useful, concrete confirmation that "BE/FE integration" never changes *what* gets called on-chain, only who builds the calldata and how many steps are shown to the user first.

## 2. Which liquidity resource flashloan arbitrage actually uses

### 2a. It's the reserve's own pooled liquidity — not a separate pot

Per `aave.com/docs/aave-v3/guides/flash-loans` (read this session): "Flash-loan allows users to access liquidity of the pool (only for reserves for which borrow is enabled) for one transaction." There is no dedicated flash-loan liquidity pool — the flash-borrowed asset comes directly out of the same reserve ordinary suppliers have deposited into, momentarily "rented" within a single atomic transaction, and returned (plus fee) before the transaction ends. This means the *usable* liquidity resource for arbitrage, on any given reserve, is exactly its `availableLiquidity` figure (confirmed last session's live `get_markets`/`get_reserve_details` calls, e.g. Arbitrum USDC at ~$48.2M available) and is gated by the reserve's `flashLoanEnabled` flag (also confirmed in the same `get_reserve_details` payload).

### 2b. Two call shapes, two different capabilities

- **`flashLoanSimple(receiverAddress, asset, amount, params, referralCode)`** — single reserve, gas-efficient, fee is never waived, no option to leave an open debt position. The receiver implements `IFlashLoanSimpleReceiver.executeOperation(asset, amount, premium, initiator, params)`, approves `amount + premium` back to the Pool before returning, and the Pool pulls the repayment itself — this is exactly the pattern this workspace's `rollover-skill` audit (earlier today) found implemented in `ImmutableArbitrageExecutor.sol`/`MultiVenueArbitrageExecutor.sol`.
- **`flashLoan(receiverAddress, assets[], amounts[], interestRateModes[], onBehalfOf, params, referralCode)`** — multiple reserves in one call, and critically, for any asset where `interestRateModes[i] == 2`, the borrower can choose to **not** repay within the transaction and instead open a real variable-rate borrow position against `onBehalfOf`'s collateral/credit-delegation instead. Fee is waived entirely for an address approved as a `FLASH_BORROWER` by `ACLManager`. Per last session's audit, `rollover-skill` only uses `flashLoanSimple` today — the multi-asset/open-debt-position capability of `flashLoan()` is unused there, which is a concrete, real capability gap if multi-asset or "flash-then-hold" strategies were ever wanted.

### 2c. The fee, and where it goes

`FLASHLOAN_PREMIUM_TOTAL` defaults to 0.05% of the amount borrowed, settable via governance vote (`PoolConfigurator.updateFlashloanPremiumTotal`). It splits into:

- **Fee to LPs**: `FLASHLOAN_PREMIUM_TOTAL − FLASHLOAN_PREMIUM_TO_PROTOCOL`, credited as extra one-time accumulated interest to aToken holders (raises the liquidity index for everyone who supplied that reserve).
- **Fee to Protocol**: `FLASHLOAN_PREMIUM_TO_PROTOCOL`, which (like the reserve-factor skim) ultimately gets minted to the treasury via `mintToTreasury` — see [`03-onchain-case-study-arbitrum-collector.md`](./03-onchain-case-study-arbitrum-collector.md) for a live, on-chain-verified example of that treasury contract on Arbitrum holding real aToken balances.

### 2d. The two canonical applications Aave itself names

Aave's own flash-loan guide explicitly lists: **"Arbitrage between assets, without needing to have the principal amount to execute the arbitrage"** and **"Liquidating borrow positions, without having to repay the debt of the positions and using discounted collateral claimed to payoff flashLoan amount + fee."** These are the exact two things `rollover-skill` (audited earlier today) implements: `ImmutableArbitrageExecutor`/`MultiVenueArbitrageExecutor` for the first (DEX arbitrage funded by an Aave `flashLoanSimple`), and `src/dynamic.ts`/`src/scan/scanner.ts`'s `executeFlashLiquidation`/`executeFlashLiquidationSplit` for the second.

### 2e. Which reserves are actually usable, practically

A reserve is a viable flashloan-arbitrage liquidity source only if, at call time: `flashLoanEnabled == true`, `isFrozen == false` / `isPaused == false` (a frozen reserve still allows flash loans per the freeze semantics in file 01, but a paused one blocks everything), and `availableLiquidity` comfortably exceeds the amount needed. In practice this concentrates on a market's highest-TVL stablecoin and major-asset reserves — exactly the USDC/WETH-class reserves `rollover-skill`'s scanner and executors already target on Arbitrum and Base.
