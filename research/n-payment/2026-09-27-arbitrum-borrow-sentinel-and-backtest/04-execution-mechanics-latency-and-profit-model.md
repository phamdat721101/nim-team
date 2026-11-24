# 04 — Execution Mechanics, Latency Profile & Comprehensive Profit Model

**Topic:** [`n-payment`](../README.md)  
**Date:** 2026-09-27  
**Focus:** On-Chain Latency, Keeper Pipeline, and Dual Economic Profit Models  

---

## 1. End-to-End Latency Profile (< 510 ms Pipeline)

On Arbitrum One (Nitro stack), blocks are produced with a target time of **~250 milliseconds**. The Sentinel and Backtesting pipeline is engineered to detect, simulate, bundle, and confirm the refinancing transaction within a single block window:

```mermaid
gantt
    title Sentinel Event-to-Confirmation Pipeline (< 510 ms)
    dateFormat X
    axisFormat %s ms
    section Pipeline
    WebSocket Event Ingestion & Decoding     :active, a1, 0, 50
    Health Factor & Liquidation Risk Check    :active, a2, 50, 60
    Balancer Flash Bundle Construction        :active, a3, 60, 160
    Arbitrum Sequencer RPC Submission        :active, a4, 160, 260
    Nitro Block Inclusion & Execution        :crit, a5, 260, 510
```

### Latency Budget Breakdown

| Phase | Operation | Duration (ms) | Infrastructure / Mechanism |
| :--- | :--- | :---: | :--- |
| **Stage 1: Detection** | Multicall3 event stream ingestion | **50 ms** | Dedicated Arbitrum Nitro RPC WebSocket |
| **Stage 2: Risk Scoring** | Mathematical $HF$ and $\Delta P_{\text{liq}}$ evaluation | **10 ms** | In-memory Rust / TypeScript worker |
| **Stage 3: Calldata Generation**| Construct Balancer V2 flash loan calldata | **100 ms** | Pre-compiled bytecode templates |
| **Stage 4: Broadcast** | Direct Sequencer Feed submission | **100 ms** | P2P Sequencer RPC submission |
| **Stage 5: Settlement** | Arbitrum Nitro block confirmation | **250 ms** | Single-block atomic execution |
| **TOTAL PIPELINE** | **Event to On-Chain Confirmation** | **~510 ms** | **Sub-second automated rescue** |

Because the entire operation completes in ~510 ms, the Sentinel comfortably outruns public mempool liquidators and liquidation bots that rely on standard polling intervals (typically 2,000–5,000 ms).

---

## 2. Multi-Horizon Lifecycle Management

The refinancing strategy is not a one-off patch; it operates across continuous lifecycle horizons:

```
[ Day 0: Rescue Event ] 
  ├── Address 2 rescued from Aave v3 at HF = 1.0566
  ├── Collateral converted to PT-sUSDai-15OCT2026 on Dolomite Margin (Market 60)
  └── Health Factor safely established at HF = 1.2800
         │
         ▼
[ Day 18: Maturity Date (October 15, 2026) ]
  ├── PT-sUSDai converges to par ($1.00); 14.53% annualized yield realized
  ├── Sentinel detects Time-to-Maturity <= 24 hours
  └── Automated Epoch Rollover fires: rolls collateral into PT-sUSDai-25FEB2027
         │
         ▼
[ Day 151: Secondary Maturity Date (February 25, 2027) ]
  └── Continuous automated carry yield compounding without manual user intervention
```

---

## 3. Comprehensive Profit & Economic Model

### Model A: For the Position Owner (Borrower Capital Preservation)

The borrower enjoys three layers of quantitative alpha:

```
1. Avoided Aave v3 Liquidation Penalty (5% of 50% close factor):
   $79,303.48 * 0.50 * 0.05 = +$1,982.59 USD

2. Avoided Secondary Market Auction Slippage (est. 4% on collateral dump):
   $39,651.74 * 0.04 = +$1,586.07 USD

3. Net 30-Day PT Carry Yield (Gross yield minus borrow cost and gas):
   +$400.52 - $0.95 = +$399.57 USD
---------------------------------------------------------------------------------
TOTAL NET ECONOMIC ALPHA PRESERVED: +$3,968.23 USD
RETURN ON INITIAL EQUITY ($20,569.31): +19.29% in 30 days
```

### Model B: For the Keeper Bot Operator (Refinancing-as-a-Service · RaaS)

Keeper bots executing the flash rollover can monetize the service via multiple proven fee schedules without requiring user pre-funding:

| Monetization Model | Fee Schedule | Revenue per $79.3k Position | Gas Cost (L2) | Net Keeper Profit per Tx | ROI on Gas |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **Option 1: Debt Surcharge (Recommended)** | 50 bps (0.50%) on debt refinanced | **$396.52 USD** | $0.95 USD | **+$395.57 USD** | **41,639%** |
| **Option 2: Penalty Share** | 20% of avoided liquidation penalty | **$396.52 USD** | $0.95 USD | **+$395.57 USD** | **41,639%** |
| **Option 3: Flat Protocol Fee** | $250.00 flat fee per rescue | **$250.00 USD** | $0.95 USD | **+$249.05 USD** | **26,216%** |
| **Option 4: Carry Yield Sharing** | 25% performance fee on 30d yield | **$100.13 USD** | $0.95 USD | **+$99.18 USD** | **10,440%** |

#### Keeper Annualized Economics
If an autonomous sentinel bot protects only **5 positions per day** across Arbitrum One with an average debt of $50,000 at a 50 bps refinancing fee:
- **Daily Gross Revenue:** $1,250.00 USD
- **Daily L2 Gas Costs:** $4.75 USD
- **Daily Net Profit:** **$1,245.25 USD**
- **Annualized Net Keeper Revenue:** **~$454,516 USD / year**
