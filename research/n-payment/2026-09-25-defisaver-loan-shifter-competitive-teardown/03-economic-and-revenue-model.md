# 03 — Economic Model, Revenue Streams & Go-To-Market Moats

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-25  
**Core Goal:** Transform refinancing from an occasional high-friction transaction into a scalable, continuous revenue engine.  

---

## 1. Unit Economics Comparison: $100k Loan Rollover

Below is a detailed side-by-side financial teardown of refinancing a **$100,000 USD borrow position**:

| Cost / Revenue Component | DeFi Saver Loan Shifter (Ethereum L1) | Our Autonomous Roll-Over Engine (Arbitrum Nitro) | Net Advantage |
| :--- | :---: | :---: | :---: |
| **Flash Loan Borrow Fee** | -$90.00 USD (Aave 9 bps) | **$0.00 USD (Balancer V2 0 bps)** | **+$90.00 USD** |
| **On-Chain Gas Cost** | -$160.00 USD (L1 45 Gwei) | **-$0.95 USD (Arbitrum L2)** | **+$159.05 USD** |
| **DEX Swap Slippage** | -$250.00 USD (0.25%) | **-$150.00 USD (Pendle / Curve)** | **+$100.00 USD** |
| **Platform Service Fee** | -$250.00 USD (0.25% fee) | **-$100.00 USD (0.10% fee)** | **+$150.00 USD** |
| **TOTAL UPFRONT FRICTION** | **-$750.00 USD (0.75%)** | **-$250.95 USD (0.25%)** | **66.5% lower cost** |
| **30-Day Financial Value Created** | +$41.67 USD (0.5% rate delta) | **+$400.52 USD (Pendle PT Carry)**| **+$358.85 USD** |
| **Direct Penalty Avoided** | $0.00 (Often too late) | **+$2,500.00 USD (Avoided 5% liq)**| **+$2,500.00 USD** |
| **NET 30-DAY VALUE TO USER** | **-$708.33 USD (Net Loss)** | **+$2,649.57 USD (Net Profit)** | **+$3,357.90 Alpha** |

---

## 2. Tripartite Revenue Model (How Our Engine Makes Money)

Unlike DeFi Saver’s one-time 0.25% fee that discourages user activity, our engine captures value across three distinct stakeholders:

```mermaid
flowchart LR
    Engine["Autonomous Roll-Over Engine"]
    
    Engine --> User["1. Borrowers & Treasuries"]
    User -->|Retains 80% of saved penalty + PT yield| U_Val["$2,649+ Net Value Created"]
    
    Engine --> Keeper["2. Keeper Bots (RaaS)"]
    Keeper -->|50 bps debt fee / 20% penalty share| K_Val["+$395.55 Net Profit per 250ms Tx"]
    
    Engine --> Protocol["3. n-payment Platform / Protocol"]
    Protocol -->|10 bps fee + x402 query fees| P_Val["Continuous Recurring ARR"]
```

### 1. Refinancing-as-a-Service (RaaS) for Keepers
* Keepers earn **50 bps (0.50%)** on total debt refinanced, or a **20% share of avoided liquidation penalties**.
* On a $100k debt rollover, the keeper nets **$396.50 USD revenue** against a **$0.95 L2 gas cost** = **+$395.55 net profit**.
* 5 automated executions per day yields **~$720,000 USD/year** in high-margin keeper cash flow.

### 2. Protocol Platform Fee (10 bps)
* The protocol levies a lean **10 bps (0.10%)** fee on successful restructurings ($100 per $100k position).
* Because the fee is charged out of newly generated carry yield and avoided liquidation penalties, users never pay out-of-pocket cash.

### 3. Agentic Intelligence & x402 Micropayments
* Autonomous agent fleets in OpenX and HyperMove query the **Liquidation Radar API** via HTTP 402 (`$0.01 to $0.05 per query`).
* Generates continuous high-frequency data revenue even when positions do not require immediate restructuring.

---

## 3. Go-To-Market Strategy & Strategic Moats vs. DeFi Saver

```
[ Phase 1: The Liquidation Defense Wedge ]
  ├── Scan live Aave v3, Dolomite, and Morpho borrowers on Arbitrum One
  ├── Send proactive alerts (Telegram bot / Arbiscan messaging / WebMCP notifications)
  └── Offer 1-click zero-capital rescue (Zero Proxy required!)
         │
         ▼
[ Phase 2: Yield-Bearing Super-Collateral Integration ]
  ├── Partner with Pendle Finance & Dolomite to offer "Leveraged Carry Protection"
  └── Users opt-in to auto-compound discount capture (15.53% APY)
         │
         ▼
[ Phase 3: Autonomous Agent Treasury Standard ]
  ├── Package into n-payment SDK (fetchWithPayment) and HyperMove WebMCP
  └── Default debt-management layer for every AI agent holding leveraged loans
```

### Strategic Moats DeFi Saver Cannot Replicate Quickly:
1. **The Zero-Proxy Moat:** DeFi Saver’s entire codebase, frontend, and smart contract history are deeply coupled to `DSProxy`. Rewriting their core to support permissionless EIP-7702 and headless execution would require abandoning their legacy smart wallet architecture.
2. **The L2 Flash Advantage:** DeFi Saver’s brand and user base are anchored on Ethereum L1. Operating sub-second on Arbitrum Nitro with Balancer V2 0-bps flash loans requires an L2-first architectural DNA.
3. **The Carry-Yield Hook:** DeFi Saver has no integrations with fixed-yield protocols (Pendle PT) or isolated multi-market money venues (Dolomite Market 60). They only move collateral between traditional variable pools.
4. **Agent-Commerce Distribution:** We leverage OpenX (the App Store for AI agents) and HyperMove (WebMCP connectivity), embedding the engine where autonomous machines transact daily.
