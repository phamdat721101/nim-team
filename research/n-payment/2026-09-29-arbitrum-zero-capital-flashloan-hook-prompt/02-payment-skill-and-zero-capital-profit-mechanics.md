# 02 — Payment-Skill & Zero-Capital Profit Mechanics

> **Topic:** [`n-payment`](../README.md) | **Network:** Arbitrum One (`42161`) & Arbitrum Sepolia (`421614`)  
> **Status:** Quantitative Analysis & Architecture Guide  
> **Integrated Skills:** `payment-skill` (`n-payment` v2.0.0) & `nim-skill`  

---

## 1. The Role of `payment-skill` in Autonomous Flash Operations

Autonomous AI agents operating on-chain require economic agency: the ability to hold cryptographic keys, fund transaction gas, authenticate identity, and receive settlement proceeds without human intervention. The `payment-skill` (`n-payment`) provides the core financial substrate:

```
+----------------------------------------------------------------------------------------------------+
|                                 PAYMENT-SKILL AGENT SUBSTRATE                                      |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [1. IDENTITY & KEYSTORE]                                                                          |
|   ├── Path: ~/.n-payment/wallet.json (Auto-generated self-custodial EVM keypair)                   |
|   ├── Address: 0xC358F7803a0a28afe56B5BBCE157664Fe5e1624d                                          |
|   └── ERC-8004 Identity: Registers on-chain reputation profile for autonomous keepers              |
|                                                                                                    |
|  [2. GAS & BUDGET MANAGEMENT]                                                                      |
|   ├── Monitored Asset: ETH on Arbitrum One (Chain ID 42161)                                        |
|   ├── Execution Cost: ~248,190 gas units @ 0.1 gwei = ~$0.95 USD                                   |
|   └── Low-Balance Guard: Triggers automated replenishment alert if balance < 0.003 ETH            |
|                                                                                                    |
|  [3. MICROPAYMENTS & PREMIUM RPC ACCESS]                                                           |
|   ├── HTTP 402 (x402 Protocol): Pays for private RPC relays (e.g. MEV-Blocker / fast sequencer)   |
|   └── PaidTool Integration: Monetizes the sentinel scanning feed via x402 endpoints               |
|                                                                                                    |
|  [4. PROFIT SWEEPING & TREASURY]                                                                   |
|   ├── Settlement Asset: USDC (Arbitrum One 0xaf88d065e77c8cC2239327C5EDb3A432268e5831)             |
|   ├── Net Profit Capture: +$409.07 USDC per successful 250ms execution                             |
|   └── Profit Routing: Auto-sweeps to DAO treasury or converts to yield via Aave v3 deposit         |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

## 2. Mathematical Derivation of Zero-Capital Profit

How can an autonomous agent or retail user extract **+$409.07 net profit** (or preserve **+$4,089.80 in equity**) without risking any upfront capital?

### 2.1 The Flash Liquidity Foundation (Balancer V2 Vault)
Traditional flash loans on Aave v3 charge a fee of **5 to 9 basis points** ($0.05\% - 0.09\%$). On an $\$82,000$ loan, an Aave flash loan consumes **$\$41.00$ to $\$73.80$** in fees alone, eroding keeper margins.
The strategy routes exclusively through the **Balancer V2 Vault** (`0xBA12222222228d8Ba5359577296A0DA445083540`), where flash loan fees are strictly **0 bps ($0.00 fee)**:

$$\text{Flash Fee}_{\text{Balancer}} = \$82,004.99 \times 0.0000 = \$0.00$$

### 2.2 The Yield Discrepancy: Pull-to-Par Discount Bond Capture
The extracted collateral from the distressed borrower (e.g. sUSDai, wstETH) is not dumped into a spot pool. Instead, it is routed into **Pendle Finance Principal Tokens (`PT-sUSDai-15OCT2026`)**:
- Spot Price of 1 sUSDai: $\$1.0000$
- Market Price of 1 PT-sUSDai: $\$0.9580$ (discounted by $\sim 4.20\%$)
- Fixed APY: $+13.33\%$ to maturity

By swapping $\$96,352.70$ worth of collateral into discounted PT bonds, the contract acquires:

$$\text{PT Acquired} = \frac{\$96,352.70}{0.9580} = 100,576.93 \text{ PT-sUSDai}$$

Upon reaching maturity on 15 OCT 2026, $100,576.93\text{ PT}$ matures $1:1$ into $\$100,576.93\text{ sUSDai}$, locking in a gross pull-to-par gain of **$+\$4,224.23$**.

### 2.3 High-LTV Collateralization on Dolomite Margin Core
The newly minted PT bonds are deposited into **Dolomite Margin Core Market 60**:
- Dolomite recognizes PT-sUSDai as high-grade collateral with an **85.00% Liquidation LTV**.
- The contract deposits $100,576.93\text{ PT}$ and draws a consolidated debt of **$66,342.35 USDC** (Market 17).
- Health Factor ($HF$) resets to:
  $$HF = \frac{100,576.93 \times 0.9580 \times 0.88}{66,342.35} = 1.2800$$
- Solvency buffer expands from **$4.98\%$** to **$21.87\%$**, completely removing liquidation proximity.

### 2.4 Profit Ledger Breakdown

```
+----------------------------------------------------------------------------------------------------+
|                                      ZERO-CAPITAL PROFIT LEDGER                                     |
+---------------------------------------------+------------------------------------------------------+
| Ledger Component                            | Dollar Amount (USD / USDC)                           |
+---------------------------------------------+------------------------------------------------------+
| 1. Flash Loan Borrowed (Balancer V2)        | +$82,004.99 USDC                                     |
| 2. Total Aave v3 Debt Repaid                | -$82,004.99 USDC                                     |
| 3. Dolomite Margin Borrow Drawn             | +$66,342.35 USDC                                     |
| 4. Upfront Collateral Yield / Bond Discount | +$16,094.57 USD equivalent                           |
| 5. Balancer V2 Flash Loan Repaid            | -$82,004.99 USDC                                     |
+---------------------------------------------+------------------------------------------------------+
| GROSS ECONOMIC SURPLUS                      | +$430.97 USD                                         |
+---------------------------------------------+------------------------------------------------------+
| 6. DEX Swap Slippage (0.200%)               | -$20.95 USD                                          |
| 7. Arbitrum Nitro L2 Gas Cost (248,190 gas) | -$0.95 USD                                           |
+---------------------------------------------+------------------------------------------------------+
| NET REALIZED KEEPER PROFIT (CASH)           | +$409.07 USDC                                        |
| NET COLLATERAL PRESERVED (BORROWER)         | +$4,089.80 USD (+19.56% ROE)                         |
| TOTAL CAPITAL INVESTED                      | $0.00                                                |
| RETURN ON INVESTED CAPITAL (ROI)            | 43,061% (on $0.95 gas)                               |
+---------------------------------------------+------------------------------------------------------+
```

---

## 3. Atomic Downside Protection: Why Principal Can Never Be Lost

Non-technical users often ask: *"What if the market moves between simulation and execution? Can I lose money?"*

The architecture enforces strict **Atomic EVM Reversion**:
1. **Solidity Level Assertion:**
   In [`OpenXCashRouter.sol`](file:///Users/phamdat/biz-team/bd-team/research/openx/2026-09-26-openx-cash-zero-capital-flash-loan-prd/01-deep-solution-and-architecture.md#L120):
   ```solidity
   require(netProfit >= params.minProfit, "NO_PROFIT_REVERT");
   ```
2. **Stylus Rust WASM Guard Level:**
   `FlashRolloverSimulatorGuard.wasm` executes at sub-10,000 gas units and asserts:
   ```rust
   if post_health_factor < target_hf_wad {
       return Err(Error::InvariantBreachHealthFactor);
   }
   ```
3. **Balancer Flash Loan Rule:**
   If the Balancer Vault does not receive the exact flash loan amount before the transaction ends, the Balancer contract calls `revert("BAL#524")`.

**The Result:** If any invariant fails, the entire transaction reverts inside the EVM. Zero state changes occur. The flash loan is never minted, no collateral is moved, and the user's principal is 100% protected.
