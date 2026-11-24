# Arcadia Finance v2 Architecture & `flashAction` Mechanics

**Session:** [2026-11-11-arcadia-finance-v2-lending-and-liquidation-analysis](./README.md)  
**Repositories Analyzed:**
- `arcadia-finance/lending-v2` ([`_ingest/arcadia-finance/lending-v2/`](../../../_ingest/arcadia-finance/lending-v2/))
- `arcadia-finance/accounts-v2` ([`_ingest/arcadia-finance/accounts-v2/`](../../../_ingest/arcadia-finance/accounts-v2/))

---

## 1. System Topology & Core Contracts

Arcadia Finance v2 is a modular margin lending protocol operating on Base Mainnet (Chain ID 8453). Unlike traditional pool-based protocols (Compound/Aave) where users deposit tokens directly into shared collateral pools, Arcadia introduces isolated **Margin Accounts** paired with singleton **LendingPools**.

```mermaid
graph TD
    subgraph Lending Engine
        Pool_USDC["USDC LendingPool<br/>0x3ec4a... ($2.37M debt)"]
        Pool_WETH["WETH LendingPool<br/>0x803ea... (73.5 WETH debt)"]
        Pool_cbBTC["cbBTC LendingPool<br/>0xa37E9..."]
    end

    subgraph Margin Accounts Architecture
        Factory["AccountFactory<br/>0xDa14F... (15,080 Accounts)"]
        Account["Account #15046 Proxy<br/>0xBd71e... (ERC-721 Owned)"]
        AssetMgr["AssetManagementL2<br/>(Risk & Oracle Valuation)"]
    end

    subgraph Liquidation Engine
        Liquidator["LiquidatorL2<br/>0xA4B0b... (Dutch Auction Engine)"]
    end

    Factory -->|Deploys| Account
    Account -->|Collateral Valuation| AssetMgr
    Account -->|Borrows From| Pool_USDC
    Account -->|Borrows From| Pool_WETH
    Liquidator -->|Initiates Auction & Pulls Collateral| Account
    Liquidator -->|Repays Debt & Collects Bounties| Pool_USDC
```

### Verified Base Mainnet Deployments
- **AccountFactory:** `0xDa14Fdd72345c4d2511357214c5B89A919768e59`
- **LiquidatorL2:** `0xA4B0b9fD1d91fA2De44F6ABFd59cC14bA1E1a7Af`
- **USDC LendingPool:** `0x3ec4a293Fb906DD2Cd440c20dECB250DeF141dF1`
- **WETH LendingPool:** `0x803ea69c7e87D1d6C86adeB40CB636cC0E6B98E2`
- **cbBTC LendingPool:** `0xa37E9b4369dc20940009030BfbC2088F09645e3B`

---

## 2. In-Depth Analysis of `flashAction`

The user's inquiry hypothesized using `flashAction` to hit liquidations or execute zero-capital arbitrage. Let's analyze the exact implementation in [`_ingest/arcadia-finance/lending-v2/src/LendingPool.sol`](../../../_ingest/arcadia-finance/lending-v2/src/LendingPool.sol#L804-L890).

### `flashAction` Function Signature & Flow

```solidity
function flashAction(
    uint256 amountBorrowed,
    address account,
    address actionTarget,
    bytes calldata actionData,
    address referrer
) external override whenNotPaused nonReentrant returns (bytes memory result)
```

The function executes the following sequence:

1. **Authorization Gate (Lines 820–825):**
   ```solidity
   address accountOwner = IAccount(account).owner();
   if (
       accountOwner != msg.sender &&
       creditAllowance[account][accountOwner][msg.sender] != type(uint256).max
   ) {
       revert LendingPoolErrors.Unauthorized();
   }
   ```
   **Security Implication:** A searcher cannot invoke `flashAction` on arbitrary margin accounts (e.g., target accounts #15046 or #14961). It is strictly gated to the account owner or an address granted explicit `creditAllowance`.

2. **Capital Borrow & Fee Computation (Lines 835–842):**
   ```solidity
   if (amountBorrowed > 0) {
       uint256 fee = (amountBorrowed * originationFee) / 1e18;
       totalFee += fee;
       // Transfers amountBorrowed to account
       asset.safeTransfer(account, amountBorrowed);
   }
   ```
   **Economic Implication:** Unlike Morpho Blue or Balancer v2 flashloans which are **0.0% fee**, Arcadia charges an `originationFee` on borrowed funds.

3. **Delegated Call via Account (Lines 850–858):**
   ```solidity
   // Account executes actionTarget with actionData
   result = IAccount(account).executeAction(actionTarget, actionData);
   ```

4. **Terminal Margin & Solvency Check (Lines 865–880):**
   ```solidity
   (uint256 collateralValue, uint256 usedMargin) = IAccount(account).getMarginBalance();
   if (collateralValue < usedMargin) {
       revert LendingPoolErrors.InsufficientMargin();
   }
   ```
   **Fatal Constraint for Liquidations:** Even if a searcher held account rights, `flashAction` explicitly enforces that the account remains fully solvent at transaction termination. It cannot leave an account with zero collateral or unpaid debt.

---

## 3. Comparison Matrix: `flashAction` vs True Zero-Capital Flash Facilities

| Feature | Arcadia `flashAction` | Morpho Blue Flashloan | DeepBook v3 (Sui) | Balancer v2 Flashloan |
|---|---|---|---|---|
| **Upfront Capital Required** | Requires Margin Account | **$0.00** | **$0.00** | **$0.00** |
| **Protocol Fee** | `originationFee` (10–50 bps) | **0.00% (0 bps)** | **0.00% (0 bps)** | **0.00% (0 bps)** |
| **Collateral Requirement** | Account Must Hold Collateral | None (Atomic Callback) | None (Hot Potato PTB) | None (Atomic Callback) |
| **Permissioning** | Account Owner Only | Public (`msg.sender`) | Public (Any PTB caller) | Public (`msg.sender`) |
| **Usefulness for Circular Arb** | ❌ Inefficient & costly | ✅ **Best in Class on EVM** | ✅ **Best in Class on Sui** | ✅ Highly Liquid |
| **Usefulness for Liquidations**| ❌ Cannot liquidate 3rd parties | ✅ Perfect for repaying debt | ✅ Perfect for repaying debt | ✅ Highly Liquid |

---

## 4. Architectural Verdict

1. **`flashAction` is a Margin Trading Facility, NOT an MEV Searcher Flashloan:**
   `flashAction` was designed to let margin account owners perform leveraged position adjustments, collateral swaps, or debt refinancing in a single transaction while guaranteeing account solvency.
2. **Third-Party Liquidations do NOT use `flashAction`:**
   Third-party searchers never touch `flashAction` during liquidations. Instead, Arcadia features a dedicated, highly lucrative **Dutch Auction Liquidator (`LiquidatorL2`)**, which natively provides an optimistic collateral transfer callback (`IBidCallback`).
3. **The Optimal Arbitrage Strategy:**
   - To liquidate Arcadia: Call `LiquidatorL2.bid(...)` directly (zero capital needed via optimistic collateral delivery).
   - If auxiliary liquidity is needed to settle auction debt: Use **Morpho Blue 0% flashloans** on Base, never `flashAction`.
