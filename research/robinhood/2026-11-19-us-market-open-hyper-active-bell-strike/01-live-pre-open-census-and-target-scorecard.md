# 01 — Live Pre-Open Census & Target Scorecard

**Session:** `2026-11-19-us-market-open-hyper-active-bell-strike`  
**Topic:** [Robinhood Chain Research](../../README.md)  
**Status:** Ingested & Verified  

---

## 1. Market Open Context (14:30:00 UTC / 09:30:00 EST)

The transition from pre-market to the cash trading session on US equity exchanges creates the highest volume and volatility cluster of the day.

At 14:30:00 UTC, the opening cross auction prices are struck on Nasdaq and NYSE. Pyth publishers immediately transmit high-frequency `AnswerUpdated` events to on-chain aggregators on Robinhood Chain (Arbitrum Orbit Nitro).

```
14:15 UTC                     14:30:00 UTC                    14:45 UTC
   │                               │                              │
   ▼                               ▼                              ▼
[Pre-Market Standby] ──────► [OPENING BELL STRIKE] ──────► [Cluster Rebalancing]
HF buffers mapped            Pyth burst prints            Uniswap v4 dislocations
75ms sequencer loop armed    Sub-0.05ms trigger checks    Zero-gas FIFO execution
```

---

## 2. Tokenized Stock Borrowers Inventory on Morpho Blue

Live on-chain census conducted via [`scripts/check-stock-market-state.ts`](../../../scripts/check-stock-market-state.ts) at block `#118279549` (14:17 UTC):

### 1. SPY Market (`0x50bc39b5...`)
- **Collateral:** SPY (S&P 500 ETF) | **Loan:** USDG
- **Live Price:** $739.41 USD | **LLTV:** 62.5% | **LIF:** 12.7%
- **Total Market Borrow:** $6,923.06 USDG | **Monitored Borrowers:** 30
- **Primary Targets:**
  * `0x32b02f5b70D0aa192F531f62E777aFb6cb8b4C36`: Debt **$1.60 USDG** | **HF: 1.0622** (Needs -6.22% drop)
  * `0x532ac0a2...`: Debt **$0.85 USDG** | **HF: 1.0836** (Needs -8.36% drop)
  * `0xc66Bf3A0...`: Debt **$2,466.41 USDG** | **HF: 1.2221** (Needs -22.21% drop, Bounty: **+$313.23 USDG**)

### 2. GOOGL Market (`0x7408b08b...`)
- **Collateral:** GOOGL (Alphabet Inc.) | **Loan:** USDG
- **Live Price:** $293.89 USD | **LLTV:** 77.0% | **LIF:** 7.5%
- **Total Market Borrow:** $34,518.11 USDG | **Monitored Borrowers:** 18
- **Primary Targets:**
  * `0xB99CfcbdF0Db63b9A6f9781dc3442d4Dda6201C3`: Debt **$0.01 USDG** | **HF: 1.0921** (Needs -9.21% drop)
  * `0x2bD8fcd6...`: Debt **$69.15 USDG** | **HF: 1.1699** (Needs -16.99% drop, Bounty: **+$5.18 USDG**)
  * `0xDa4AA671...`: Debt **$7,515.70 USDG** | **HF: 1.1751** (Needs -17.51% drop, Bounty: **+$563.68 USDG**)

### 3. AAPL Market (`0xdeb4782d...`)
- **Collateral:** AAPL (Apple Inc.) | **Loan:** USDG
- **Live Price:** $353.99 USD | **LLTV:** 62.5% | **LIF:** 12.7%
- **Total Market Borrow:** $203,410.77 USDG | **Monitored Borrowers:** 12
- **Primary Targets:**
  * `0x7F7F08b2aCe7DfF14530EFfe43851C127Bdb7656`: Debt **$22.88 USDG** | **HF: 1.1222** (Needs -12.22% drop, Bounty: **+$2.91 USDG**)
  * `0x11795958...`: Debt **$13.91 USDG** | **HF: 1.2560** (Needs -25.60% drop)

### 4. NVDA Market (`0x66306c08...`)
- **Collateral:** NVDA (Nvidia Corp) | **Loan:** USDG
- **Live Price:** $153.27 USD | **LLTV:** 62.5% | **LIF:** 12.7%
- **Total Market Borrow:** $302.25 USDG | **Monitored Borrowers:** 33
- **Primary Targets:**
  * `0x22B1Eab2f5ecfd930e68E3D659Ca017b7112E8c9`: Debt **$20.01 USDG** | **HF: 1.1446** (Needs -14.46% drop, Bounty: **+$2.54 USDG**)
  * `0x4631C54E...`: Debt **$274.80 USDG** | **HF: 1.1663** (Needs -16.63% drop, Bounty: **+$34.90 USDG**)

### 5. TSLA Market (`0xb41b34c5...`)
- **Collateral:** TSLA (Tesla Inc.) | **Loan:** USDG
- **Live Price:** $392.56 USD | **LLTV:** 62.5% | **LIF:** 12.7%
- **Primary Target:** `0x0a2b2e10...`: Debt **$12.45 USDG** | **HF: 1.3390**

---

## 3. Best Uniswap v4 Liquidity Pools for Instant Unwinding

Extracted from on-chain storage slot inspection (`extsload` slot `keccak256(poolId, 6) + 3` on PoolManager `0x8366a39cc670b4001a1121b8f6a443a643e40951`):

| Symbol | Pool ID Prefix | Currency 0 | Currency 1 | Fee | In-Range Liquidity |
|---|---|---|---|---|---|
| **NVDA** | `0x3bb34a44` | USDG | NVDA | 0.05% | Deepest in-range |
| **TSLA** | `0x8517f807` | USDG | TSLA | 0.05% | Deepest in-range |
| **SPY** | `0xe5923c8a` | USDG | SPY | 0.05% | Deepest in-range |
| **COIN** | `0x007a13fa` | USDG | COIN | 0.05% | Deepest in-range |
| **GOOGL** | `0xd4ecb79f` | USDG | GOOGL | 0.05% | Deepest in-range |
| **AAPL** | `0xc748f467` | USDG | AAPL | 0.05% | Deepest in-range |
