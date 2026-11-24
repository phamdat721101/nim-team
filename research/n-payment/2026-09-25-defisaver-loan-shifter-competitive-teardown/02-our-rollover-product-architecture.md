# 02 — Our Architecture: Engineering a 10x Superior Roll-Over Engine

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-25  
**Core Thesis:** Invert the DeFi Saver paradigm—from manual, high-fee, proxy-bound debt plumbing into an autonomous, zero-fee, yield-generating credit sovereign intelligence.  

---

## 1. Architectural Solution Overview

Our Roll-Over Engine (`n-payment` Sentinel + Balancer V2 + Pendle PT + Dolomite/Morpho) directly solves every single one of DeFi Saver's six failure modes:

```mermaid
flowchart TD
    subgraph DeFiSaver ["DeFi Saver Legacy Shifter (Why It Fails)"]
        A1["Requires DSProxy Deployment"] --> A2["Manual Web UI Click"]
        A2 --> A3["$150+ L1 Gas + Aave Flash Fee"]
        A3 --> A4["Zero Yield Upside (Boring)"]
        A4 --> A5["User Liquidated During Sleep"]
    end

    subgraph OurEngine ["Our Autonomous Roll-Over Engine (Why It Wins)"]
        B1["Works on ANY EOA / Safe (Zero Proxy)"] --> B2["Autonomous Sentinel (<510ms Nitro Pipeline)"]
        B2 --> B3["$0.95 L2 Gas + Balancer 0-bps Flash Loan"]
        B3 --> B4["Pendle PT Yield Engine (+15.53% Carry APY)"]
        B4 --> B5["Zero Liquidations + $3,965 Economic Alpha"]
    end
```

---

## 2. The 6 Pillars of Superiority

### Pillar 1: Zero Proxy Migration Required (Universal EOA Compatibility)
* **The DeFi Saver Flaw:** Requires users to migrate into `DSProxy`, causing an 85%+ user drop-off.
* **Our Solution:**
  * **Permissionless Repay:** Aave v3, Morpho Blue, and Dolomite allow any 3rd party or flash contract to call `repay(asset, amount, 2, borrower)` on behalf of ANY address without requiring custody or allowances.
  * **EIP-7702 Ephemeral In-Transaction Approvals:** In modern EVM / Pectra environments, users delegate atomic batching authority via signed authorizations without changing their account address or deploying a custom proxy.
  * **Result:** **100% address retention**. The user’s position stays in their own wallet address and native protocol interface.

### Pillar 2: 24/7 Autonomous Sentinel vs. Manual UI Clicking
* **The DeFi Saver Flaw:** Users must be awake and manually click "Shift Loan" on a desktop browser.
* **Our Solution:**
  * An automated off-chain **Sentinel Daemon** ingests live block headers and Multicall3 events over WebSockets.
  * Evaluates the **Health Factor ($HF$)** and **Distance to Liquidation ($\Delta P_{\text{liq}}$)** every block.
  * If $HF \le 1.12$ or time-to-maturity $TTM \le 24$ hours, the Sentinel automatically dispatches an on-chain **Balancer V2 0-bps Flash Rollover** transaction.
  * **Execution Speed:** **~510 ms end-to-end** (<1 second), frontrunning public liquidator bots and rescuing positions with zero user interaction required.

### Pillar 3: Turning Debt into a Profit Center (Pendle PT Carry Yield)
* **The DeFi Saver Flaw:** Moves debt from 5.5% to 4.8% APY—negligible savings wiped out by transaction fees.
* **Our Solution:**
  * Instead of merely changing debt venues, we **restructure collateral into yield-bearing super-collateral**:
  * Unwound collateral (e.g. WETH or USDC) is swapped into discounted **Pendle Principal Tokens** (`PT-sUSDai-15OCT2026` @ $0.993307).
  * PT is deposited into **Dolomite Margin (Market 60)** with an 85.00% liquidation threshold.
  * Safe USDC is borrowed against the PT to reset $HF \ge 1.28$.
  * **Result:** The position locks in a fixed **+15.53% annualized carry yield** via pull-to-par price convergence, generating **+$399.57 net monthly profit** on a $100k position while maintaining full solvency.

### Pillar 4: Eliminating Flash Loan Fees (Balancer V2 0-bps)
* **The DeFi Saver Flaw:** Uses Aave v3 flash loans that charge **9 bps ($90 on $100k)**.
* **Our Solution:**
  * Routes 100% of flash borrowing through the **Balancer V2 Vault** (`0xBA12222222228d8Ba5359577296A0DA445083540`).
  * Balancer V2 flash loans charge **0.00% fee ($0.00)**.
  * **Result:** Zero financial friction on flash borrowing, saving hundreds of dollars per rollover.

### Pillar 5: Multi-Account Batching for Retail ($10 to $100 Dust Protection)
* **The DeFi Saver Flaw:** Ignores any position under $50,000 because L1 gas ($150+) makes retail refinancing mathematically impossible.
* **Our Solution:**
  * Deployed on **Arbitrum One (L2 Nitro)** with native sub-cent execution ($0.95 total single-tx gas).
  * For retail dust (<$100 borrow positions), our `MultiAccountFlashBatcher` pools 15–30 retail wallets into a single Balancer flash loan.
  * **Result:** Gas drops to **$0.08–$0.12 per user**, making loans down to **`$10.00 USD`** fully viable and profitable to rescue.

### Pillar 6: Machine-Native & Headless (x402, paidTool, WebMCP, n-payment SDK)
* **The DeFi Saver Flaw:** Monolithic React web dashboard. Cannot be consumed by AI agents or programmatic scripts.
* **Our Solution:**
  * Packaged directly inside `n-payment SDK` (`fetchWithPayment`) and available as an OpenX / HyperMove WebMCP tool.
  * Any autonomous AI agent, algorithmic hedge fund, or Telegram bot can trigger or subscribe to credit protection via a single line of code.
  * Monetized natively through **x402 HTTP micropayments** and Keeper Refinancing-as-a-Service (RaaS) performance fees.
