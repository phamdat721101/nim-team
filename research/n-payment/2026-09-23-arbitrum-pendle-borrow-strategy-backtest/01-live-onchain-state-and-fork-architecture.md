# 01 — Live On-Chain State Reconstruction & Ephemeral Fork Architecture

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-arbitrum-pendle-borrow-strategy-backtest`  
**Pipeline Stages:** Stage 1 (`state_snapshot`) & Stage 2 (`ephemeral_fork_setup`)  

---

## 1. Stage 1: Live State Snapshot Specification

The first stage captures atomic, block-pinned on-chain state directly from Arbitrum One (`chain_id: 42161`).

```mermaid
flowchart TD
    subgraph ArbitrumOne ["Arbitrum One (Chain 42161, Pinned Block: 508158603)"]
        Dolomite["Dolomite Margin<br>0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072"]
        PendleOct26["Pendle Market (15OCT2026)<br>0xcbf629c8d396b1261f81f55175afa010e94787d8"]
        PendleFeb27["Pendle Market (25FEB2027)<br>0xf86119a39f8654f38acbbd5488bd83f3f51983c8"]
        Chainlink["Chainlink Feeds<br>USDC / USD & ETH / USD"]
    end

    subgraph StateCapture ["Stage 1: State Capture Engine"]
        Q1["getAccountWei(borrower, PT_MARKET_ID=60)"]
        Q2["getAccountWei(borrower, DEBT_MARKET_ID=17)"]
        Q3["getMarketCurrentIndex(DEBT_MARKET_ID=17)"]
        Q4["readState(Pendle Router 0x0)"]
    end

    Dolomite --> Q1
    Dolomite --> Q2
    Dolomite --> Q3
    PendleOct26 --> Q4

    Q1 --> Snapshot["Atomic Snapshot Payload"]
    Q2 --> Snapshot
    Q3 --> Snapshot
    Q4 --> Snapshot
```

### 1.1 Contract Verification & Addressing

A critical discovery made during live RPC investigation resolved an address typo in historical documentation:
- **Canonical Dolomite Margin Contract on Arbitrum One:** `0x6Bd780E7fDf01D77e4d475c821f1e7AE05409072` (46,162 bytes bytecode; 77 registered markets).
- **Target Debt Market:** Market `17` = Native USDC (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`, 6 decimals).
- **Target Collateral Market:** Market `60` = `dPT-weETH-26DEC2024` / Pendle PT collateral wrapper.
- **Active Current Pendle Market:** `0xcbf629c8d396b1261f81f55175afa010e94787d8` (Expiry: `2026-10-15T00:00:00.000Z`, 18 decimals).
- **Target Rollover Epoch Market:** `0xf86119a39f8654f38acbbd5488bd83f3f51983c8` (Expiry: `2027-02-25T00:00:00.000Z`, 18 decimals).
- **Flash Liquidity Provider:** Balancer V2 Vault `0xBA12222222228d8Ba5359577296A0DA445083540` (0 bps flash loan fee).

### 1.2 Captured Live Values (Block 508,158,603)

| Metric | Raw Captured Value | Normalized Display | Provenance Method |
|:---|:---|:---|:---|
| **Collateral Amount** | `100,000,000,000,000,000,000,000` | 100,000.00 PT units | `getAccountWei((owner, 0), 60)` |
| **Borrow Shares** | `75,000,000,000` | 75,000.00 USDC units | `getAccountWei((owner, 0), 17)` |
| **Borrow Index** | `1,430,953,192,558,869,540` | `1.430953` | `getMarketCurrentIndex(17)` |
| **Pendle Total PT** | `2,698,940,217,958,903,921,363,098` | 2,698,940.22 PT | `readState(address(0)).totalPt` |
| **Pendle Total SY** | `7,915,013,225,007,885,067,251,735` | 7,915,013.23 SY | `readState(address(0)).totalSy` |
| **Last ln Implied Rate** | `113,624,736,090,358,511` | `11.36%` APY | `readState(address(0)).lastLnImpliedRate` |
| **PT Market Price** | `0.993307 USD` | $0.9933 | `Pendle Core v1 Market API` |
| **Underlying SY Price** | `1.114143 USD` | $1.1141 | `Pendle SY / Chainlink Oracle Feed` |
| **Maturity Expiry** | `1,792,022,400` | `2026-10-15T00:00:00Z` | `readState(address(0)).expiry` |
| **Time to Maturity** | `1,846,366 seconds` | `21.37 days` | $\text{Expiry} - \text{BlockTimestamp}$ |
| **Liquidation LTV** | `85.00%` | $0.85$ | `Dolomite Margin Parameters` |
| **Initial Health Factor** | `1.1257` | $\frac{\$99,330.70 \times 0.85}{\$75,000.00}$ | Closed-form risk formula |

---

## 2. Stage 2: Ephemeral Fork Setup (Foundry Anvil)

To test stress scenarios, state overrides, and multi-block execution deterministically without risking live funds or requiring real wallet keys, Stage 2 initializes a local Foundry Anvil testbed forked from the pinned Arbitrum One block.

### 2.1 Anvil Fork Launch Configuration

```bash
# Launch Anvil pinned to Arbitrum One at block 508158603
anvil \
  --fork-url https://arb1.arbitrum.io/rpc \
  --fork-block-number 508158603 \
  --port 8545 \
  --chain-id 42161 \
  --gas-price 100000000 \
  --block-time 1
```

### 2.2 Impersonation & Gas Seeding

Via Anvil's custom RPC methods, the target borrower account is impersonated and funded with native gas:

```typescript
// Impersonate the borrower address (no private keys required)
await anvilClient.request({
  method: 'anvil_impersonateAccount',
  params: ['0x76E4772D17437B3fFa7b241eD56644844C2576AA']
});

// Seed 1.0 ETH for transaction gas on the ephemeral testbed
await anvilClient.request({
  method: 'anvil_setBalance',
  params: ['0x76E4772D17437B3fFa7b241eD56644844C2576AA', '0x1000000000000000000']
});
```

### 2.3 State Override Mechanics

Anvil allows direct memory and storage manipulation:
- `anvil_setStorageAt`: Overrides Chainlink aggregator answer slots to simulate oracle shocks without waiting for off-chain market moves.
- `evm_increaseTime`: Advances block timestamps to simulate time warps and pull-to-par maturity compression.
- `evm_mine`: Advances block numbers to test historical and future block evaluation ticks.
