# 02 -- How Retail Users Execute Complex On-Chain Transactions & Why They Fail

**Date:** 2026-09-26  
**Topic:** [Cross-Product](../README.md)  
**Session:** `2026-09-26-retail-user-profit-strategy-and-complex-execution`  
**Standard:** Pure ASCII Markdown  

---

## 1. Anatomy of a Complex Multi-Hop DeFi Strategy

To understand why retail execution breaks down, consider a standard real-world scenario:
A retail DeFi user holds **$70,000 in WETH collateral** on **Aave v3** and has borrowed **$50,000 in USDC**.
- Current Health Factor: **1.14** (High risk; floating borrow rate is 8.5% APR).
- Target Goal: Refinance debt into **Dolomite Margin (Market 60)** backed by **Pendle PT-sUSDai**, locking in **15.53% fixed APY** and resetting the Health Factor to a safe **1.28**.

```
+----------------------------------------------------------------------------------------------------+
|                         THE 11-STEP MANUAL EXECUTION NIGHTMARE (WITHOUT FLASH LOANS)               |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [Step 1]  Deposit $50,000 fresh cash from bank to wallet (FATAL: retail lacks $50k idle cash!)    |
|  [Step 2]  Open MetaMask -> Approve Aave v3 to spend $50,000 USDC (Wait for Tx confirmation)       |
|  [Step 3]  Repay $50,000 USDC debt on Aave v3 (Wait for Tx confirmation)                           |
|  [Step 4]  Withdraw $70,000 WETH collateral from Aave v3 (Wait for Tx confirmation)                 |
|  [Step 5]  Open Uniswap/Camelot DEX -> Approve WETH to Router (Wait for Tx confirmation)           |
|  [Step 6]  Swap $70,000 WETH to $70,000 sUSDai (Slippage: 0.35% = $245 lost; Wait for Tx)          |
|  [Step 7]  Open Pendle Finance -> Approve sUSDai to Pendle Router (Wait for Tx confirmation)       |
|  [Step 8]  Swap $70,000 sUSDai for Pendle PT-sUSDai (Wait for Tx confirmation)                     |
|  [Step 9]  Open Dolomite Margin -> Approve PT-sUSDai to Dolomite Vault (Wait for Tx confirmation)  |
|  [Step 10] Deposit PT-sUSDai into Dolomite Market 60 (Wait for Tx confirmation)                    |
|  [Step 11] Borrow $50,000 USDC on Dolomite Margin to withdraw cash back to bank (Wait for Tx)     |
|                                                                                                    |
|  TOTAL TIME: 35 - 50 Minutes  |  TOTAL TRANSACTIONS: 11  |  TOTAL APPROVALS: 5  |  STRESS: MAXIMUM |
+----------------------------------------------------------------------------------------------------+
```

### 1.1 The Capital Barrier
Step 1 exposes the fatal flaw of manual DeFi: **retail users do not have $50,000 in liquid idle cash sitting in their wallet to pay off an existing loan before touching their collateral**. The only way this transaction is economically possible is through an **atomic flash loan**, where $50,000 is borrowed, used to extinguish the old debt, and repaid within the same execution block.

---

## 2. The Tooling Landscape: Why Current Solutions Fail Retail

Several protocols and developer tools attempt to streamline multi-step transactions, but each imposes severe compromises on retail users:

```
+----------------------------------------------------------------------------------------------------+
|                                CURRENT RETAIL EXECUTION TOOLING LANDSCAPE                          |
+----------------------------------------------------------------------------------------------------+
| Tool / Category    | Core Mechanism           | Critical Flaw / Why It Fails Retail                |
+--------------------+--------------------------+----------------------------------------------------+
| DeFi Saver         | Recipe Creator & Loan    | Proprietary DSProxy lock-in; charges 0.25%-0.50%   |
| (Loan Shifter)     | Shifter (Flash Loans)    | protocol fee; high L1 gas ($100-$300); non-AI.     |
+--------------------+--------------------------+----------------------------------------------------+
| Instadapp /        | Modular Smart Account    | Extreme cognitive overhead; requires dragging raw  |
| Furucombo          | Legos (Drag & Drop)      | parameter hex cubes; intermediate reverts waste gas|
+--------------------+--------------------------+----------------------------------------------------+
| Telegram Bots      | Fast private-key signer  | Limited to simple 1-hop DEX swaps; cannot handle   |
| (Maestro, Trojan)  | on centralized cloud     | complex multi-protocol debt; severe security risk. |
+--------------------+--------------------------+----------------------------------------------------+
| Pendle Zap /       | In-protocol 1-click      | Siloed to single protocol boundary; cannot execute |
| 1inch Fusion       | routing                  | cross-protocol debt refinances or atomic unwinds.   |
+--------------------+--------------------------+----------------------------------------------------+
```

### 2.1 DeFi Saver: The Custodial Proxy Jail
DeFi Saver is the incumbent in multi-protocol debt management, but it forces users into a **proprietary smart contract proxy (DSProxy)**:
1. **Asset Disconnection**: Once collateral is migrated to a DSProxy, the user can no longer view or manage their loan from the official Aave or Compound interfaces.
2. **Migration Gas Tax**: Migrating an existing Aave loan into a DSProxy requires an expensive upfront multi-call transaction costing $50 to $200 in gas.
3. **Triple Fees**: The user pays the protocol borrow interest, the flash loan fee (typically Aave's 5 bps), AND DeFi Saver's 0.25% service fee.

### 2.2 Furucombo / Instadapp: The Engineering Burden
Furucombo popularized the visual "DeFi lego" block interface. While powerful for smart contract developers, it is completely unsuitable for retail:
- The user must manually input token contract addresses, decimal precision, function selectors, and flash loan callback hooks.
- If the user miscalculates the slippage allowance on block 3, the entire bundle reverts on-chain, and the user forfeits the gas fee without explanation.

---

## 3. The 6 Critical Failure Modes of Retail Execution

### Failure Mode 1: The Custodial Proxy Jail
Retail users value self-custody. Forcing a user to transfer their position into an opaque third-party proxy wallet introduces smart contract risk and psychological resistance. If the proxy contract contains a vulnerability, all deposited collateral is exposed.

### Failure Mode 2: Blind Approval Fatigue & Permit Phishing
Executing a 7-step strategy requires signing 4 to 5 separate ERC-20 `approve(spender, uint256(-1))` transactions. 
- Retail users quickly succumb to "signature fatigue", clicking "Approve" on every popup without reading the spender address or allowance limits.
- Malicious frontends and phishing drainers exploit this exact habit: an attacker injects a rogue `permit2` or approval signature into a multi-hop flow, draining the user's entire wallet balance.

### Failure Mode 3: The Intermediate Revert Trap
When executing multi-step trades sequentially rather than atomically:
- Suppose a user borrows $50,000 USDC on Protocol A, intending to deposit it into Protocol B.
- Protocol B's deposit cap fills or its oracle temporarily pauses before the user's second transaction lands.
- **The Disaster**: The user is now stuck holding $50,000 in borrowed USDC accruing interest at 12% APR, unable to deploy into the intended strategy, and forced to pay DEX swap fees to unwind the position.

### Failure Mode 4: MEV Sandwich Attacks & Compounding Slippage Drag
When converting intermediate collateral (e.g. WETH -> sUSDai -> PT-sUSDai):
- Each swap routed through public AMMs without private order flow or MEV protection is vulnerable to searcher sandwich attacks.
- Searchers detect the pending swap in the mempool, front-run by buying the target asset, let the retail swap execute at the maximum allowable slippage (e.g. 1.0%), and back-run to sell for a risk-free profit.
- Compounding this across 2-3 intermediate swaps erodes **1.5% to 3.0% of the user's principal capital** before the strategy even begins earning yield.

### Failure Mode 5: Sub-Optimal Flash Loan Fee Waste
Most existing flash loan aggregators default to **Aave v3 flash loans**, which charge a mandatory **0.05% (5 bps) fee**:
- On an $80,000 debt refinance, the user pays **$40.00** in flash fees alone.
- In contrast, **Balancer V2 flash loans charge 0.00% (0 bps)**. Failing to route through 0-bps liquidity pools represents pure deadweight loss.

### Failure Mode 6: The Debt-Lock Paradox
When a position's Health Factor drops below 1.15, the protocol mathematically locks the collateral. The user is trapped in an accelerating feedback loop:
$$\text{Floating Borrow Rate Spikes} \longrightarrow \text{Debt Accrues Faster} \longrightarrow \text{Health Factor Collapses} \longrightarrow \text{Liquidation}$$
Because retail users lack automated flash loan tooling, they watch helplessly as their collateral is liquidated for a 5% to 10% penalty bonus awarded to searcher bots.
