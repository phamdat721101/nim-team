# 02 — Strategy Taxonomy & Route Execution Mechanics

## 1. Core Flash Loan Hit Strategies

### Strategy A: Combined Institutional Dual-Asset Borrow (> $100,000 USD)
In high-frequency DeFi, flash lending protocols typically enforce either single-asset loans or charge percentage fees.
- **DeepBook v3 0% Fee Combined Borrow**:
  DeepBook v3 exposes two native flash loan functions on the `SUI/USDC` liquidity pool:
  ```move
  borrow_flashloan_quote(pool: &mut Pool<Base, Quote>, amount: u64): (Coin<Quote>, FlashLoan<Quote>)
  borrow_flashloan_base(pool: &mut Pool<Base, Quote>, amount: u64): (Coin<Base>, FlashLoan<Base>)
  ```
- By invoking both in the same PTB:
  - Leg 1 Borrow: $100,000.00 USDC ($100k)
  - Leg 2 Borrow: 50,000.00 SUI (~$53,500 USD)
  - **Total Borrowed Principal**: **$153,500.00 USD** (satisfying institutional scale $> \$100\text{k}$).
  - **Flash Fee**: **0.0 bps** ($0.00 fee). This saves up to $76.75 compared to Aave v3's 5.0 bps fee.

---

### Strategy B: Move Zero-Ability Hot Potato vs. EVM Callback Escrow
The architectural difference between EVM and Sui Move flash loans is foundational to execution safety:

```mermaid
sequenceDiagram
    autonumber
    participant Engine as Flashloan Engine
    participant DeepBook as DeepBook v3 Pool
    participant DEX1 as Cetus CLMM
    participant DEX2 as Bluefin / Ferra
    participant Guard as Terminal Profit Guard

    Engine->>DeepBook: borrow_flashloan_quote(100,000 USDC)
    DeepBook-->>Engine: Coin<USDC> + FlashLoan<Quote> (Hot Potato)
    Engine->>DeepBook: borrow_flashloan_base(50,000 SUI)
    DeepBook-->>Engine: Coin<SUI> + FlashLoan<Base> (Hot Potato)

    Note over Engine: Dynamic Trade Partition ($1.00 - $25,000)
    Engine->>DEX1: swap(USDC -> Intermediate Token)
    DEX1-->>Engine: Coin<Token>
    Engine->>DEX2: swap(Token -> SUI) [Non-USDC Cross-Pair]
    DEX2-->>Engine: Coin<SUI>
    Engine->>DEX1: swap(SUI -> USDC)
    DEX1-->>Engine: Coin<USDC> (Arbitrage Proceeds)

    Engine->>DeepBook: return_flashloan_quote(100,000 USDC, FlashLoan<Quote>)
    Engine->>DeepBook: return_flashloan_base(50,000 SUI, FlashLoan<Base>)
    Note over DeepBook: Hot Potato Objects Destroyed (0% Fee)

    Engine->>Guard: assert_min_profit_and_transfer(Cap, ProfitCoin, MinProfit)
    Guard-->>Engine: ProfitSwept Event Emitted
```

- **In EVM (Morpho Blue / Aave v3)**: The lending contract calls a contract callback `onMorphoFlashLoan()` or `executeOperation()`. Re-entrancy guards and approved spend allowances are required. If an unhandled revert occurs, the entire transaction rolls back and burns full gas.
- **In Sui Move (DeepBook v3)**: DeepBook does **not** make an external callback. It returns a `FlashLoan<T>` struct that possesses **zero Move abilities** (no `copy`, no `drop`, no `store`, no `key`). The Move bytecode verifier statically enforces that the `FlashLoan<T>` struct must be passed into `return_flashloan_*` before the PTB terminates. This guarantees zero callback attack surface and zero capital risk.

---

### Strategy C: Dynamic Depth Partitioning vs. Fixed Sizing
A major pitfall in on-chain automated trading is **Fixed Sizing**:

$$\text{Fixed Sizing Pitfall}: \quad \text{Borrow } \$100,000 \implies \text{Swap } \$100,000 \text{ in one AMM pool}$$

In concentrated liquidity pools (Cetus, Bluefin, Turbos), resting top-tick liquidity depth rarely exceeds $\$1,500$ to $\$10,000$. Sizing a full $\$100,000$ swap:
1. Exhausts the active tick immediately.
2. Crosses dozens of initialized ticks via the skip-list.
3. Incurs $0.30\%$ to $2.50\%$ in cumulative price slippage.
4. Generates an immediate net loss ($-\$300$ to $-\$2,500$).

**The Solution: Dynamic Depth Partitioning**:
The engine decouples the **Flash Loan Borrow Volume** ($153,500 USD) from the **Arbitrage Trade Size** ($1.00 to $25,000 USD):
- The full $153.5k is borrowed from DeepBook to satisfy institutional scale.
- The engine dynamically splits only the liquidity capacity ($x^*$) that can execute within the top tick of the AMM.
- The remaining borrow capital sits safely in the PTB execution scope and is immediately returned to DeepBook.

---

## 2. Route Topologies & Non-USDC Cross-Pairs

### Why Pure SUI Swaps Fail to Yield Arbitrage
If an arbitrageur only trades `SUI <-> USDC`, they are restricted to direct 2-pool price discrepancies (e.g. Cetus SUI/USDC vs. DeepBook SUI/USDC). Because high-frequency market makers arbitrage these two major pools constantly, resting price differences are $< 1.0\text{ bps}$, while the cumulative fee to swap across both is $10\text{ to }25\text{ bps}$.

### The 3-Hop Triangular Corridor Architecture
By expanding into a 3-hop triangular route:
$$\text{USDC} \xrightarrow{\text{Leg 1}} \text{Intermediate Token} \xrightarrow{\text{Leg 2}} \text{SUI} \xrightarrow{\text{Leg 3}} \text{USDC}$$

- **Leg 1**: Convert dynamic USDC into an altcoin via DEX A (e.g. Cetus DLMM / Ferra).
- **Leg 2 (The Dislocation Driver)**: Trade the altcoin against SUI on DEX B (e.g. Cetus CLMM / FlowX). **This is a non-USDC cross-pair** (e.g. `DEEP/SUI`, `CETUS/SUI`, `WAL/SUI`). These pairs are heavily driven by retail trading and yield farming, creating real asynchronous price dislocations.
- **Leg 3**: Convert the acquired SUI back into USDC via deep primary liquidity (Cetus CLMM / Turbos), safely closing the loop in USDC.
