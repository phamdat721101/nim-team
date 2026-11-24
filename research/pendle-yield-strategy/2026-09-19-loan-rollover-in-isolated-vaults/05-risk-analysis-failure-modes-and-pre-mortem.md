# 05 — Risk Analysis, Failure Modes & Pre-Mortem Defense

> **Session:** 2026-09-19 · **Topic:** Threat Modeling, Failure Modes, and Defensive Engineering for Isolated Vault Loan Rollovers  
> **Framework:** 6 Real Failure Modes · Pre-Flight Invariant Checks · Mathematical Defenses

---

## 1. Threat Modeling Overview

Because isolated vault loan rollovers execute multi-hop financial operations across independent contracts, they introduce unique systemic, smart contract, and market risks. An error in any single hop can cause transaction failure, unexpected liquidation, or capital loss.

```
┌──────────────────────────────────────────────────────────────────────────────────────────────────┐
│                             THE 6 ROLLOVER FAILURE MODES                                         │
├────────────────────────────────┬───────────────────────────────┬─────────────────────────────────┤
│ Failure Mode                   │ Root Cause                    │ Risk Severity                   │
├────────────────────────────────┼───────────────────────────────┼─────────────────────────────────┤
│ 1. Target Market Cap Hit       │ Borrow cap reached in Vault B │ HIGH (Tx Reversion / Lock)      │
│ 2. Flash Liquidity Drought     │ Core pool utilized > 99%      │ MEDIUM (Execution Blocked)      │
│ 3. Oracle Desync / Asymmetry   │ Price feed latency difference │ CRITICAL (Instant Liquidation)  │
│ 4. AMM Slippage & MEV Sandwich │ Public mempool sandwiching    │ HIGH (Capital Extraction)       │
│ 5. Debt Accrual Drift          │ Stale calldata vs real debt   │ MEDIUM (Partial Debt Residual)  │
│ 6. Signature Phishing / Abuse  │ Malicious delegation hook     │ CRITICAL (Full Position Drain)  │
└────────────────────────────────┴───────────────────────────────┴─────────────────────────────────┘
```

---

## 2. Exhaustive Analysis of the 6 Failure Modes

### Failure Mode 1: Target Market Supply / Borrow Cap Hit

#### The Mechanics
A borrower successfully repays $\text{Market}_{old}$ via a flash loan and withdraws their collateral. However, when the router attempts to borrow from $\text{Market}_{new}$, the transaction encounters a borrow cap restriction:

$$D_{new} + \text{TotalBorrows}_{new} > \text{BorrowCap}_{new}$$

#### Consequence
The router cannot borrow the required debt to repay the flash loan. In EVM semantics, the entire transaction reverts. While no funds are lost, the user remains stuck in an expired or high-interest market.

#### Concrete Defensive Engineering
1. **Pre-Flight Simulation**: The off-chain keeper or UI executes an `eth_call` static simulation verifying:
   $$\text{AvailableLiquidity}_{new} \ge D_{new} \times 1.02$$
2. **Multi-Market Fallback Routing**: If $\text{Market}_{new}$ on Morpho Blue is saturated, the contract architecture supports multi-protocol fallbacks (e.g. routing debt to a Silo v2 or Euler v2 vault that accepts the same collateral).

---

### Failure Mode 2: Flash Liquidity Drought

#### The Mechanics
During periods of extreme market volatility, lending utilization across protocols can spike to $99\%-100\%$, or major depositors may withdraw liquidity in the same block. If the designated flash loan provider (e.g. Morpho Blue Core) lacks the liquid balance $D_{repay}$, the flash loan call reverts.

#### Concrete Defensive Engineering
**Multi-Source Flash Loan Aggregation Router**:
The router implements an cascading flash loan fallback pattern conforming to EIP-3156:

```
[ Attempt 1: Morpho Blue Core Flash Loan (0.00% fee) ]
                     │ (If insufficient liquid cash)
                     ▼
[ Attempt 2: Balancer v2 Vault Flash Loan (0.00% fee) ]
                     │ (If insufficient liquid cash)
                     ▼
[ Attempt 3: Uniswap v3 Flash Swap (0.01% - 0.05% fee) ]
                     │ (If insufficient liquid cash)
                     ▼
[ Attempt 4: Aave v3 Pool Flash Loan (0.05% fee) ]
```

---

### Failure Mode 3: Oracle Desync & Asymmetric Valuation

#### The Mechanics
In an isolated architecture, $\text{Market}_{old}$ and $\text{Market}_{new}$ rely on independent oracle configurations (e.g. $Oracle_{old}$ uses a Chainlink Push Feed while $Oracle_{new}$ uses a Pyth Pull Feed).

If an adverse price movement occurs and $Oracle_{new}$ updates ahead of $Oracle_{old}$, the collateral valuation in the new market drops:

$$V_{c, new} = C_{new} \times P_{oracle, new} < V_{c, old}$$

If the borrower is leveraged at high LTV (e.g. $88\%$ against a $91.5\%$ LLTV), the maximum debt that can be borrowed from the new market will be strictly less than the debt needed to repay the flash loan:

$$D_{borrow, max} = V_{c, new} \times \text{LLTV}_{new} < D_{repay}$$

#### Concrete Defensive Engineering
1. **Dynamic Safety Margin**: Never roll loans at the maximum theoretical LLTV. Enforce a minimum safety buffer:
   $$\text{LTV}_{target} \le \text{LLTV}_{new} - 4.5\%$$
2. **Sponsor / Margin Buffer Deposit**: The user or auto-roller vault maintains a small liquid cash reserve ($2\%-3\%$ of position NAV). If an oracle gap appears, the contract pulls the shortfall from the reserve to settle the flash loan rather than reverting.

---

### Failure Mode 4: AMM Slippage & MEV Sandwich Attacks on Collateral Swaps

#### The Mechanics
When rolling over Pendle PTs (Archetype 1) or rotating collateral (Archetype 4), large market orders are executed on decentralized exchanges (Pendle AMM, Uniswap, Curve). If submitted to the public Ethereum mempool, searchers execute a sandwich attack:
1. Front-run by buying the target token, pushing up the price.
2. The user's rollover executes at the worst possible slippage.
3. Back-run by selling, extracting value.

#### Mathematical Impact
A $1.5\%$ sandwich extraction on a $\$1,000,000$ collateral swap costs the borrower $\$15,000$ in equity, immediately pushing their new position into high liquidation risk.

#### Concrete Defensive Engineering
1. **Private RPC Endpoints**: Keepers and relayers must submit rollover bundles exclusively through private builder endpoints (Flashbots Protect, Titan, BeaverBuild, MEV-Blocker).
2. **Strict Limit Orders & Off-Chain RFQ**: Utilize CoW Swap or UniswapX intent hooks where coincidence-of-wants (CoW) or professional market makers fill the trade with zero on-chain price impact.
3. **Hardcoded On-Chain Slippage Floor**: Revert if:
   $$C_{received} < C_{expected} \times (1 - \text{maxSlippageBps} / 10000)$$
   Where $\text{maxSlippageBps} \le 15 \text{ bps} (0.15\%)$.

---

### Failure Mode 5: Dynamic Borrow Interest Accrual Drift

#### The Mechanics
In protocols with continuous block-by-block interest accrual (like Morpho Blue), debt grows on every second:

$$D(t) = D_0 \times e^{r \times \Delta t}$$

If an off-chain keeper calculates debt at block $N$, encodes $D_{repay} = \$40,542.46$ into the transaction calldata, but the transaction is mined at block $N + 4$, the true debt has grown to $\$40,542.58$. Repaying only $\$40,542.46$ leaves a residual debt balance of $\$0.12$. In an isolated vault, **even 12 cents of outstanding debt will completely block the withdrawal of the borrower's entire collateral balance**.

#### Concrete Defensive Engineering
**Dynamic In-Contract Debt Resolution**:
Never pass static repay amounts in calldata. The contract must query the live dynamic debt directly on-chain:

```solidity
// Query exact live debt including accrued interest up to current block
(uint256 supplyShares, uint128 borrowShares, uint128 collateral) = morpho.position(marketId, borrower);
uint256 exactDebtToRepay = morpho.expectedBorrowAssets(marketParams, borrower);

// Flash borrow the exact live debt + 1 dollar buffer to absorb same-block accrual
uint256 flashAmount = exactDebtToRepay + 1e6; // +1 USDC
```

Any residual flash loan dust is refunded to the borrower at the end of the transaction.

---

### Failure Mode 6: Malicious Delegation & Phishing Exploits

#### The Mechanics
Because the rollover router requires authorization to repay debt, withdraw collateral, and borrow on behalf of the borrower via Morpho's `isAuthorized(user, router)`, a compromised or malicious router contract could steal user collateral.

#### Concrete Defensive Engineering
1. **Stateless Immutable Router**: Deploy the router as an immutable, non-upgradeable contract with verified bytecode.
2. **Ephemeral Authorization**: Rather than setting permanent on-chain approval, users sign single-use EIP-712 authorizations with a tight expiration window (e.g. $\le 15$ minutes).
3. **ERC-4337 Session Key Restriction**: For smart account users, session keys restrict authorization strictly to calls matching `executeRollover()` where the collateral receiver is guaranteed to be the user's own address.
