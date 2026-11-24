# How Aave Manages Liquidity Pool Activity, Including "Rebalancing"

**Sources:** live reads of `aave.com/docs/aave-v3/concepts/liquidity-pool`, `aave.com/docs/aave-v3/smart-contracts/pool`, `aave.com/docs/aave-v3/smart-contracts/pool-configurator`, `aave.com/docs/aave-v3/smart-contracts/interest-rate-strategy`, `aave.com/docs/aave-v3/guides/flash-loans`, and `aave.com/docs/aave-v4` (the Hub & Spoke liquidity model). All function signatures below are quoted/paraphrased from Aave's own current documentation, not from memory.

## 1. What "liquidity pool activity" actually means in Aave

A liquidity pool in Aave is one market instance (e.g. "Aave V3 Arbitrum") where suppliers deposit assets that borrowers draw against, overcollateralized, with governance-approved parameters per reserve (per-asset market within the pool). The four core user actions are **Supply, Withdraw, Borrow, Repay** — each one is a state-changing call into `Pool.sol` that updates the reserve's liquidity index, recalculates interest rates, and mints/burns the corresponding aToken/debt-token balances.

## 2. The three real "rebalancing" mechanisms (there is no automatic cross-pool reallocation)

### 2a. Utilization-priced interest rate curve — the actual rebalancing engine

Every reserve has its own `DefaultReserveInterestRateStrategy` instance (an instance cannot be shared across markets — it caches the `PoolAddressesProvider`). Its core function:

```
function calculateInterestRates(DataTypes.CalculateInterestRatesParams memory params)
  external view override returns (uint256 liquidityRate, uint256 variableBorrowRate)
```

The model uses two slopes around an `OPTIMAL_USAGE_RATIO`: below it, the variable borrow rate rises gradually (`variableRateSlope1`); above it, it rises much more sharply (`variableRateSlope2`). This is Aave's real rebalancing lever — as a reserve gets more utilized, rates rise to pull in more suppliers and push out borrowers, and vice versa as utilization drops. `getVariableRateSlope1`/`getVariableRateSlope2`/`getBaseVariableBorrowRate`/`getMaxVariableBorrowRate` are the read-side accessors. Every supply/withdraw/borrow/repay call triggers a fresh `calculateInterestRates` call, so rates are always current as of the last on-chain action, not polled periodically.

### 2b. Governance/risk-admin levers (PoolConfigurator) — manual rebalancing

`PoolConfigurator.sol` is the admin contract (callable only by roles managed by `ACLManager` — `POOL_ADMIN`, `RISK_ADMIN`, `EMERGENCY_ADMIN`, `ASSET_LISTING_ADMIN`). The functions that directly manage a reserve's liquidity behavior:

| Function | Role required | Effect |
|---|---|---|
| `setSupplyCap(asset, newSupplyCap)` | Risk or Pool Admin | Caps total suppliable liquidity for a reserve (0 = no cap) |
| `setBorrowCap(asset, newBorrowCap)` | Risk or Pool Admin | Caps total borrowable amount for a reserve |
| `setReserveFactor(asset, newReserveFactor)` | Risk or Pool Admin | Sets the % of interest that goes to the protocol treasury instead of suppliers |
| `setReserveFreeze(asset, freeze)` | Risk or Pool Admin | Freezes new supply/borrow but still allows repayments, liquidations, **rate rebalances**, and withdrawals |
| `setReservePause(asset, paused)` | Emergency or Pool Admin | Suspends *all* interaction with the reserve (emergency stop) |
| `setPoolPause(paused)` | Emergency Admin | Pauses the entire protocol's reserves at once |
| `setReserveBorrowing(asset, enabled)` | Risk or Pool Admin | Turns borrowing on/off for a reserve |
| `setReserveFlashLoaning(asset, enabled)` | Risk or Pool Admin | Turns flash-loan eligibility on/off for a reserve |
| `configureReserveAsCollateral(asset, ltv, liquidationThreshold, liquidationBonus)` | Risk or Pool Admin | Sets collateral risk parameters |
| `setSiloedBorrowing` / `setBorrowableInIsolation` / `setDebtCeiling` | Risk or Pool Admin | Isolation-mode / siloed-borrowing risk containment |
| `setEModeCategory` / `setAssetCollateralInEMode` / `setAssetBorrowableInEMode` | Risk or Pool Admin | Groups correlated assets for higher capital-efficient borrowing power |
| `setReserveInterestRateStrategyAddress(asset, rateStrategyAddress, rateData)` | Risk or Pool Admin | Swaps or re-parameterizes a reserve's rate curve entirely |
| `updateFlashloanPremiumTotal` / `updateFlashloanPremiumToProtocol` | Pool Admin | Changes the flash-loan fee and its LP/treasury split |

This is the actual "liquidity pool management" surface a human (or governance vote) touches — none of it moves funds between reserves; it only changes the rules each reserve plays by.

### 2c. The legacy stable-rate `rebalanceStableBorrowRate` — now largely irrelevant

Older Aave V2/V3 markets had `rebalanceStableBorrowRate(asset, user)`: anyone could force-reset a borrower's stable interest rate to the current market stable rate if their rate had drifted too far from it. **This function is absent from the current official `Pool.sol` reference entirely** — the reserve-configuration bitmap documented today still has a bit for "Stable rate borrowing enabled" but it's explicitly flagged `(deprecated)`. Current V3 deployments disable stable-rate borrowing; this mechanism should be treated as legacy, not a live rebalancing tool on modern markets.

## 3. Where the skimmed interest/fees actually go: `mintToTreasury`

```
function mintToTreasury(address[] calldata assets) external virtual override
```

Mints the assets accrued through the reserve factor to the treasury, as aTokens, for the given list of reserves. This is the literal mechanism that turns "X% reserve factor" into real aToken balance sitting in a treasury contract — see [`03-onchain-case-study-arbitrum-collector.md`](./03-onchain-case-study-arbitrum-collector.md) for a live, RPC-verified example of exactly this treasury contract on Arbitrum.

## 4. Aave V4: real cross-market liquidity rebalancing via Hub & Spoke

Aave V4 (per `aave.com/docs/aave-v4`) replaces V3's "one isolated pool per market" design with a **Hub & Spoke** model — this is the actual architectural answer to rebalancing liquidity across markets without migration:

- **Liquidity Hub**: the central liquidity source. Centralizes liquidity and accounting, issues each Spoke a **credit line** (how much it can borrow from the Hub) and a **debit line** (how much it can supply into the Hub), enforces system-wide constraints, and provides emergency stop controls.
- **Hub Assets**: the ERC-20 tokens registered in the Hub — the shared liquidity pool that every Spoke draws from and supplies to.
- **Spokes**: modules for specific supply/borrow use cases, asset types, or risk profiles. Users interact with Spokes directly; Spokes route liquidity to/from the Hub. Each Spoke has its own local risk parameters, oracle wiring, and emergency stops, and spokes can be added/removed independently.
- **Reserves** (within a Spoke): define how a Hub asset is supplied/borrowed in that specific Spoke, with its own risk settings — but the Hub still controls how much liquidity can flow in/out via the credit/debit lines.
- **Interest Rates**: same utilization-curve philosophy as V3 (base rate + two slopes around an optimal usage ratio), but V4 adds a **User Risk Premium** — a per-user surcharge on top of the shared borrow rate, weighted by how much collateral quality is backing the specific debt, recalculated as the position changes. This is a genuinely new "rebalancing" idea: pricing risk per-position, not just per-reserve.
- **Liquidations** are redesigned: a **Target Health Factor** (set at the Spoke level) replaces V3's fixed 50% close factor — liquidators repay only enough to restore the position to that target, preventing over-liquidation; a **Variable Liquidation Bonus** scales inversely with health factor (Dutch-auction style, riskier positions get bigger bonuses); and **Dust Prevention** forces a full close if the remainder would fall below $1,000 USD.

**In short**: V3 "rebalances" within a single pool (rates + admin levers); V4 adds a second, higher level of rebalancing — liquidity flowing between Spokes through Hub-issued credit/debit lines, governed by system-wide caps rather than per-reserve caps alone.
