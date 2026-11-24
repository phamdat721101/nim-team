# 01 — End-to-End Process & Running Jobs Forensics

**Session:** `2026-11-18-relayer-fill-engine-and-instant-profit-upgrade`  
**Topic:** [All DeFi Protocol Research](../../README.md)  
**Status:** Ingested & Verified  

---

## 1. Complete Census of Active Background Jobs

At timestamp 06:05 UTC (13:05 GMT+7, Nov 18, 2026), four background daemons are actively executing across four independent blockchains:

```mermaid
graph TD
    A[Autonomous MEV Sentinel Suite] --> B[Task-14315: Across v3 Intent Relayer]
    A --> C[Task-14170: Tri-Chain EVM Sentinel]
    A --> D[Task-13685: Robinhood Stock Oracle Backrunner]
    A --> E[Task-13683: Fast Sui NAVI / DeepBook Sentinel]

    B -->|Stream Logs| B1["Base (8453) + Arbitrum (42161) SpokePools<br/>Audited: 935 | Public: 157 | CoW: 64"]
    C -->|Multicall 304ms| C1["Base, Robinhood, Arbitrum<br/>4,616 Markets | Solvency: 100% OK"]
    D -->|Pyth Oracles 1500ms| D1["Robinhood Chain (4663)<br/>Block 117182209 | Standby Mode"]
    E -->|RPC Stream 4186ms| E1["Sui Mainnet<br/>53 Live Borrowers | Whales HF 1.0341"]
```

### Detailed Daemon Telemetry & Status

1. **Task-14315 (`scripts/multi-chain-intent-relayer-daemon.ts`):**
   - **Scope:** Real-time event streaming over Across v3 SpokePool contracts on Base (`0x09aea4b2...`) and Arbitrum (`0xe35e9842...`).
   - **Cadence:** Dynamically adjusted to **800ms** during the Morning High-Expiry Window (00:00 to 08:00 UTC).
   - **Metrics:**
     - Total deposits audited: **935+**.
     - Currently active in-flight deposits: **159**.
     - Open in public unreserved window: **157** (98.7% exclusivity expiration rate!).
     - CoW reciprocal netting opportunities matched: **64**.
     - Cumulative simulated yield: **+$0.02 USD** (telemetry tracking).
   - **Current Operational Role:** Detection, benchmarking, and cross-chain flow matching radar.

2. **Task-14170 (`scripts/fast-multicall-evm-sentinel.ts --daemon`):**
   - **Scope:** Fast multicall loop across 4,616 lending markets on Base (3,084), Robinhood (1,112), and Arbitrum (420).
   - **Performance:** Completed **29,220+ cycles** with an average loop latency of **304 ms**.
   - **Monitored Positions:**
     - Robinhood `spUSDG/USDG` ($948k debt): HF 1.0025 (+25.2 bps safety buffer).
     - Robinhood `wsNET/USDG` ($5.6k debt): HF 1.0121 $\rightarrow$ projected liquidation in ~82.3 hours via 128.5% borrow interest compounding.
     - Base Arcadia Finance Account #15062 ($46.1k debt): HF 1.2030 (+2030 bps safety buffer).
     - Arbitrum `K/USDC` zombie pool (14 loans, $5,875 debt): SVR/Batch radar armed.
   - **Solvency Status:** 100% solvent. No positions below HF 1.0000.

3. **Task-13685 (`scripts/robinhood-stock-oracle-backrunner.ts`):**
   - **Scope:** Monitors 10 Robinhood stock-backed loans (`COIN`, `SPY`, `TSLA`, `AAPL`, `NVDA`) against live Pyth oracle updates.
   - **Current Status:** Block 117182209. Operating in **STANDBY / OVERNIGHT MODE**.
   - **Key Finding:** U.S. stock markets are closed overnight (06:05 UTC / 01:05 EST). The closest target, `COIN` borrower `0x12Bed481...` ($20.00 debt), sits at HF 1.0211 (+2.11% price drop buffer). Pyth stock oracle prices are frozen at closing levels until the pre-market / cash session open (14:30 UTC / 09:30 EST).

4. **Task-13683 (`scripts/fast-sui-sentinel.ts --daemon`):**
   - **Scope:** Real-time stream of 53 active NAVI protocol borrowers on Sui Mainnet, paired with DeepBook v3 / Pyth CLOB price dislocations.
   - **Performance:** Completed **15,240+ cycles** with 4,186ms latency.
   - **Whale Radar:** Whale `0x05118e6933...` ($9,552 debt) sits at HF 1.0341; mid-tier borrower `0xacfc1f9f59...` ($303 debt) sits at HF 1.0751. DeepBook v3 dislocations currently hovering between 0.00 and -25.95 bps.

---

## 2. Forensic Analysis: Why Did We Not Hit Any Trade?

There are three concrete, mathematical reasons why no trades have been executed yet:

### Reason 1: The Binary Solvency Condition of Lending Liquidations
Lending liquidations on Morpho Blue, Arcadia, and NAVI strictly require:
$$\text{Health Factor} = \frac{\text{Collateral Value} \times \text{LLTV}}{\text{Borrow Shares Value}} < 1.0000$$
- If a borrower has an HF of `1.0001` or `1.0211`, calling `liquidate()` will unconditionally revert on-chain.
- In sideways market regimes (such as overnight Asian trading hours where crypto majors drift $\pm 0.3\%$), healthy borrowers remain healthy.
- **Why Competitors Lost Money Yesterday:** On Nov 17, competitor bots on Base attempted to liquidate `cbXRP/USDC` positions during high network gas (45.5 gwei). They spent $34.58 and $40.53 in gas to capture a ~$23 liquidation bonus, suffering **-$12.10 and -$15.53 net losses**.
- Our off-chain simulation shield (`eth_call` / `simulateContract`) evaluated these exact transactions, determined $\text{Net Profit} < 0$, and aborted execution—saving our wallet from capital destruction.

### Reason 2: The Two Missed `yoUSD` Liquidations on Nov 17
Our full 24-hour on-chain census revealed that out of 68 liquidations on Morpho Blue yesterday, only two on Base were genuinely profitable:
- `yoUSD/USDC` at 17:37 UTC: $841.63 repaid $\rightarrow$ **+$13.72 net profit**
- `yoUSD/USDC` at 18:43 UTC: $562.11 repaid $\rightarrow$ **+$12.42 net profit**

Our engine missed them due to two specific software bugs:
1. **Static Oracle Price Scaling:** The sentinel scaled borrower HF purely by `livePrice / baselinePrice`. Because `yoUSD` is a $1.00 pegged stablecoin, the oracle price ratio remained 1.0000, masking the borrower's insolvency caused by interest rate compounding.
2. **Hardcoded DEX Venue:** The executor assumed Uniswap v3 fee tier 100 for collateral liquidation swaps. `yoUSD` has zero liquidity on Uniswap v3; its liquidity is concentrated on Aerodrome pool `0x46415998...`.

### Reason 3: Relayer Daemon Was Deployed in Radar Mode
The newly launched `multi-chain-intent-relayer-daemon.ts` (`task-14315`) was configured to monitor Across v3 `FundsDeposited` events, compute expired exclusivity windows, and test CoW matching algorithms. It did not have the automated signing key and transaction broadcast function enabled.

---

## 3. Lessons Extracted with `nim-skill` & Graph Memory

```json
{
  "recalledLessons": [
    {
      "id": "unlisted-markets-without-baddebt-filter-saturate-loop-20261116",
      "severity": "critical",
      "application": "Filtered zombie loans to prevent RPC saturation."
    },
    {
      "id": "stablecoin-interest-drift-and-dynamic-dex-venue-20261118",
      "severity": "critical",
      "application": "Continual interest rate calculation and dynamic DEX router selection."
    },
    {
      "id": "morning-regime-relayer-exclusivity-gap-and-cow-netting-20261118",
      "severity": "high",
      "application": "800ms morning polling cadence to exploit institutional solver downtime."
    }
  ]
}
```

### Core Synthesized Lesson (Graph Memory Node `L-006`):
> **The Active vs. Passive MEV Paradigm:**  
> A pure liquidation bot is fundamentally a *passive predator* that can starve for days during low-volatility regimes. To generate consistent daily revenue, an autonomous engine must deploy a **dual-track architecture**:
> 1. **Track A (Passive Shield):** Maintain sub-second monitoring of lending liquidations, but strictly gate execution behind zero-capital loss simulation shields.
> 2. **Track B (Active Flow Fulfillment):** Relaying active user intent orders (Across v3, UniswapX, 1inch Fusion, Sui DeepBook v3) where retail order flow is continuous regardless of market direction.
