# 02 — The Rebrand & Aave v1: The Invention of Flash Loans

**Session Date:** 2026-11-01  
**Topic:** [Aave](../README.md)  
**Session:** `2026-11-01-the-journey-of-aave-ethlend-to-v4`

---

## 1. The Architectural Paradigm Shift: P2P to Pooled P2C

When Stani Kulechov and his engineering team discarded ETHLend, they made the definitive transition from **Peer-to-Peer (P2P)** to **Pooled Peer-to-Contract (P2C)**:

```
┌─────────────────────────────────────────────────────────────────────────────────────────────┐
│                           THE POOLED LIQUIDITY PARADIGM (AAVE V1)                           │
├─────────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                             │
│     [ Suppliers / Lenders ]                                                                 │
│     - Deposit assets (ETH, DAI, USDC) into a single, global smart contract reserve.         │
│     - Receive minted aTokens (aDAI, aUSDC) that accrue interest in real time.              │
│     - Can withdraw available liquidity at any time (instant liquidity).                     │
│                                      │                                                      │
│                                      ▼                                                      │
│                        ┌──────────────────────────┐                                         │
│                        │       LendingPool        │                                         │
│                        │ (Pooled Smart Contract)  │                                         │
│                        └──────────────────────────┘                                         │
│                                      ▲                                                      │
│                                      │                                                      │
│     [ Borrowers ]                                                                           │
│     - Deposit approved collateral into the pool.                                            │
│     - Instantly borrow against pooled liquidity in 1 block without asking anyone.           │
│     - Interest rates adjust dynamically based on the Pool Utilization Rate (U).             │
│                                                                                             │
└─────────────────────────────────────────────────────────────────────────────────────────────┘
```

### The Algorithmic Interest Rate Curve:
Interest rates were no longer negotiated between individuals. They were governed by a continuous mathematical function based on **Utilization ($U$)**:

$$U = \frac{\text{Total Borrows}}{\text{Total Available Liquidity} + \text{Total Borrows}}$$

* **Below Optimal Utilization ($U < U_{\text{optimal}}$):** Interest rates remain low and stable to stimulate borrowing.
* **Above Optimal Utilization ($U > U_{\text{optimal}}$):** The interest rate curve spikes steeply upward (e.g. up to 50%+ APR), forcing borrowers to repay debt and attracting fresh liquidity back into the pool.

---

## 2. The Launch of Aave v1 (January 8, 2020)

On **January 8, 2020**, Aave v1 was officially deployed to Ethereum Mainnet. 

It launched with support for **16 distinct ERC-20 assets** (including ETH, DAI, USDC, SUSD, TUSD, USDT, BUSD, BAT, KNC, LEND, LINK, MANA, MKR, REP, SNX, WBTC, ZRX)—vastly outstripping competitor Compound, which only supported a handful of tokens.

Aave v1 introduced three radical innovations that established it as the technological vanguard of DeFi:

---

## 3. The Invention of Flash Loans: Zero-Collateral Atomic Debt

Before January 8, 2020, uncollateralized lending in crypto was considered impossible due to the pseudonymous nature of blockchain addresses (anyone could borrow and vanish).

Aave solved this by exploiting a fundamental property of the Ethereum Virtual Machine: **Transaction Atomicity**.

### How a Flash Loan Works:
A Flash Loan allows any user to borrow up to **100% of all available liquidity in an Aave pool with exactly $0 in collateral**, under one absolute condition: **the borrowed principal plus a 0.09% fee must be returned within the exact same Ethereum transaction block.**

```mermaid
sequenceDiagram
    autonumber
    actor Dev as Developer / Arbitrageur Contract
    participant Pool as Aave v1 LendingPool
    participant DEX as External AMM (Uniswap / Kyber)

    Dev->>Pool: flashLoan(amount, asset, params)
    Pool->>Dev: Transfer borrowed capital ($10,000,000 USDC)
    Note over Dev,DEX: Custom Logic Executes Inside Callback executeOperation()
    Dev->>DEX: Buy discounted asset on DEX A
    DEX->>Dev: Deliver asset
    Dev->>DEX: Sell asset on DEX B for profit
    DEX->>Dev: Receive capital ($10,050,000 USDC)
    Dev->>Pool: Repay principal + 0.09% fee ($10,009,000 USDC)
    Pool-->>Pool: Assert: balanceAfter >= balanceBefore + fee
    alt Repayment Succeeded
        Pool->>Dev: Transaction Confirmed (Keep $41,000 Net Profit)
    else Repayment Failed (Underfunded)
        Pool->>Dev: EVM REVERT! Entire block unwinds; $0 capital lost.
    end
```

### Why Flash Loans Revolutionized Decentralized Finance:
1. **Zero Credit Risk for the Protocol:** If the borrower makes a bad trade, runs out of gas, or fails to repay, the EVM rolls back state. The funds never leave the pool.
2. **Democratization of Arbitrage:** Previously, only wealthy hedge funds with $10M of balance-sheet capital could close large pricing discrepancies between exchanges. Flash loans allowed a solo developer with $100 in gas to execute 8-figure arbitrage trades, equalizing markets.
3. **Self-Liquidation & Collateral Swapping:** If a borrower's collateral was approaching liquidation, they could take a flash loan, repay their debt, withdraw their collateral, swap it to stablecoins on Uniswap, redeposit, and repay the flash loan—all in one atomic transaction, saving themselves from punitive liquidation penalties.

---

## 4. The Invention of aTokens (Yield-Bearing Rebasing Tokens)

Prior to Aave, money market tokens (like Compound’s cTokens) used an exchange-rate model: you deposited 100 DAI and received 4,000 cDAI; over time, the cDAI exchange rate rose to 1 cDAI = 0.026 DAI. Users found this math confusing and tax-inefficient.

Aave pioneered **`aTokens`** (such as `aDAI`, `aUSDC`, `aETH`):
* **1:1 Peg:** 1 aDAI is always redeemable for exactly 1 DAI plus accrued interest.
* **Wallet Balance Rebasing:** Instead of changing the exchange rate, **the number of aTokens in your wallet increases every second**. If you deposit 1,000 DAI, you wake up the next morning and your MetaMask wallet shows 1,000.19 aDAI without you having to submit any transaction.
* **Composability:** aTokens were standard ERC-20 tokens that could be freely transferred, used as collateral elsewhere, or sent to another wallet, with interest automatically following the recipient.

---

## 5. Stable vs. Variable Interest Rates

Aave recognized that crypto borrowers had different risk profiles:
* **Speculative Traders:** Preferred **Variable Rates** (floating rates based on pool utilization, often very cheap when liquidity was high).
* **Businesses & Institutions:** Demanded **Stable Rates** (a fixed interest rate that locked in predictable borrowing costs for the duration of a loan, shielding them from sudden volatility spikes).

Aave v1 became the first DeFi protocol to offer both options side-by-side, allowing users to rebalance between stable and variable borrowing with a single click.

Within six months of launch, Aave's TVL skyrocketed from **`$1 Million in January 2020 to over $1 Billion by July 2020`**, positioning it directly at the center of the upcoming **DeFi Summer**.
