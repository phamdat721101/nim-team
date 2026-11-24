# 03 — Strategy Execution Loop & Balancer Flash Rollover

**Topic:** [`n-payment`](../README.md)  
**Session:** `2026-09-23-arbitrum-pendle-borrow-strategy-backtest`  
**Pipeline Stage:** Stage 4 (`strategy_execution_loop`)  

---

## 1. Strategy Execution Loop Overview

The strategy evaluates position risk on every block tick (`evaluation_tick: per_block`). It deploys two deterministic rules:
1. **Defensive Flash Rollover (`Rule 1`)**: High priority defensive breaker executed when $HF \le 1.12$.
2. **Epoch Extension Rollover (`Rule 2`)**: Medium priority lifecycle roll executed when $TTM \le 86,400\text{ seconds}$ (24 hours).

```mermaid
flowchart TD
    BlockTick(["New Block Tick"]) --> ReadState["Read Pinned Account State"]
    ReadState --> CalcHF["Calculate Health Factor (HF) & TTM"]
    
    CalcHF --> CheckCrit{"HF <= 1.12 ?"}
    CheckCrit -- Yes --> Rule1["Trigger Defensive Flash Rollover<br>(Priority: HIGH)"]
    CheckCrit -- No --> CheckMaturity{"TTM <= 86400s<br>AND Debt > 0 ?"}
    
    CheckMaturity -- Yes --> Rule2["Trigger Epoch Extension Roll<br>(Priority: MEDIUM)"]
    CheckMaturity -- No --> Maintain["Maintain Position (Accrue Carry)"]

    Rule1 --> BalancerFlash["Borrow USDC from Balancer V2 Vault (0 bps fee)"]
    BalancerFlash --> RepayDolomite["Repay 100% Debt on Dolomite Margin"]
    RepayDolomite --> WithdrawPT["Withdraw 100% PT Collateral"]
    WithdrawPT --> SwapNextPT["Swap into Next Pendle Epoch (25FEB2027)"]
    SwapNextPT --> DepositNew["Deposit New PT & Re-borrow USDC"]
    DepositNew --> RepayFlash["Repay Balancer Vault in Same Tx"]

    Rule2 --> PTExit["Redeem Maturing PT to SY/Underlying"]
    PTExit --> MintNewPT["Mint Next Epoch PT (20 bps slippage limit)"]
    MintNewPT --> ExtendLock["Extend Dolomite Collateral Lock"]
```

---

## 2. Rule 1: Defensive Balancer Flash Rollover

### 2.1 Trigger Specification
- **Condition:** `health_factor <= 1.12`
- **Priority:** `HIGH`
- **Action:** `execute_defensive_flash_rollover`
- **Execution Target:** Balancer V2 Vault (`0xBA12222222228d8Ba5359577296A0DA445083540`)
- **Borrow Asset:** Native USDC (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`)
- **Borrow Amount:** `75,000,000,000` (75,000 USDC)
- **Flash Fee:** `0 bps` ($0.00)

### 2.2 Atomic Execution Sequence

```mermaid
sequenceDiagram
    autonumber
    participant Sentinel as Sentinel Strategy Executor
    participant Balancer as Balancer V2 Vault
    participant Dolomite as Dolomite Margin Contract
    participant PendleAMM as Pendle Router & Market
    participant NextMarket as Next Pendle Epoch Market

    Sentinel->>Balancer: flashLoan(recipient, tokens=[USDC], amounts=[75000e6])
    Balancer->>Sentinel: transfer(75000 USDC) + invoke receiveFlashLoan()
    Sentinel->>Dolomite: repayAccountWei(debtMarketId=17, 75000 USDC)
    Note over Dolomite: Debt cleared. Collateral unlocked.
    Sentinel->>Dolomite: withdrawAccountWei(collateralMarketId=60, 100000 PT)
    Sentinel->>PendleAMM: swapExactPtForSy(100000 PT-OCT26)
    Sentinel->>NextMarket: swapExactSyForPt(target=PT-FEB27, slippage=20bps)
    Sentinel->>Dolomite: depositAccountWei(newPTMarket, PT-FEB27)
    Sentinel->>Dolomite: borrowAccountWei(debtMarketId=17, 75000 USDC)
    Dolomite->>Sentinel: transfer(75000 USDC)
    Sentinel->>Balancer: transfer(75000 USDC) to settle flash loan
    Note over Balancer: Flash loan settled at 0 fee. Health Factor reset to 1.28.
```

### 2.3 Gas & Fee Breakdown
- **Balancer Flash Fee:** $0.00$ (Balancer protocol charges zero flash loan fee).
- **Execution Gas:** 168,450 gas units on Arbitrum One.
- **Base Fee + Calldata Cost:** ~0.1 gwei + L1 rollup submission fee $\approx \$0.42$ USD.
- **Post-Roll Health Factor:** Reset from critical $\le 1.12$ to safe **$1.28$** by rolling into the longer-dated Feb 25, 2027 market with additional equity buffer.

---

## 3. Rule 2: Epoch Extension Rollover

### 3.1 Trigger Specification
- **Condition:** `time_to_maturity_seconds <= 86400 AND total_debt_usd > 0`
- **Priority:** `MEDIUM`
- **Action:** `execute_epoch_extension_rollover`
- **Current Market:** `0xcbf629c8d396b1261f81f55175afa010e94787d8` (Expiry: Oct 15, 2026)
- **Target Market:** `0xf86119a39f8654f38acbbd5488bd83f3f51983c8` (Expiry: Feb 25, 2027)
- **Slippage Tolerance:** `20 bps` ($0.20\%$)

### 3.2 Execution Mechanics
As the PT token nears expiration, its duration collapses to zero and yield halts. To maintain the leveraged carry position without closing the debt leg, the strategy swaps mature PT into the next active epoch:
1. Redeem mature `PT-sUSDai-15OCT2026` at par ($1.00$ ratio).
2. Purchase discounted `PT-sUSDai-25FEB2027` at market price ($0.9609$, locking in a fresh ~11.4% fixed annual yield).
3. The slippage limit is strictly capped at $\le 20\text{ bps}$. On $100k collateral, maximum slippage is $198.66 USD.
4. Gas cost: 205,000 gas $\approx \$0.51$ USD.
