# 02 — CETUS Triangular Cross-DEX Arbitrage Architecture

## 1. Programmable Transaction Block (PTB) Sequence

```mermaid
sequenceDiagram
    autonumber
    actor Operator as Operator Wallet (0xf600...)
    participant DB as DeepBook v3 (0xe05d...)
    participant Split as PTB SplitCoins
    participant BF as Bluefin DLMM
    participant Cetus as Cetus CLMM
    participant Dip as Dipcoin Router
    participant Guard as Terminal Profit Guard (0x9685...)

    Operator->>DB: borrow_flashloan_quote(100,000.00 USDC)
    Operator->>DB: borrow_flashloan_base(50,000.00 SUI)
    Note over Operator,DB: Combined Borrow: $153,500 USD (> $100k)

    Operator->>Split: splitCoins(borrowedQuoteCoin, [1.00 USDC dynamic])
    Split-->>Operator: dynamicTradeCoin ($1.00 USDC)

    Note over Operator,Dip: 3-Hop Triangular Cross-Asset Routing
    Operator->>BF: routerSwap(dynamicTradeCoin: USDC -> CETUS)
    BF-->>Operator: cetusCoin (39,951,990,601 CETUS)

    Operator->>Cetus: routerSwap(cetusCoin: CETUS -> SUI) [Non-USDC Pair]
    Cetus-->>Operator: suiCoin (951,865,289 SUI)

    Operator->>Dip: routerSwap(suiCoin: SUI -> USDC)
    Dip-->>Operator: returnTradeCoin (1,001,079 USDC)

    Note over Operator: Dynamic Surplus: +1,079 units USDC (+10.79 bps)

    Operator->>Operator: mergeCoins(borrowedQuoteCoin, [returnTradeCoin, bufferCoin])
    Operator->>Split: splitCoins(borrowedQuoteCoin, [100,000.00 USDC])
    Split-->>Operator: repayQuoteCoin
    Operator->>DB: return_flashloan_quote(repayQuoteCoin, loanQuote)

    Operator->>Split: splitCoins(borrowedBaseCoin, [50,000.00 SUI])
    Split-->>Operator: repayBaseCoin
    Operator->>DB: return_flashloan_base(repayBaseCoin, loanBase)

    Operator->>Guard: assert_min_profit_and_transfer(profitCoin, 1,000,000, 'CETUS_R9_T')
    Guard-->>Operator: Emits ProfitSwept<USDC> & transfers to Treasury
```

---

## 2. Anatomical Breakdown of the 3 Triangular Legs

### Leg 1: `USDC -> CETUS` via Bluefin DLMM
- **Input Amount:** `1,000,000` units ($1.000000 USDC)
- **Output Amount:** `39,951,990,601` units CETUS
- **Provider:** Bluefin DLMM (`0x3492...::events::AssetSwap`)

### Leg 2: `CETUS -> SUI` via Cetus CLMM (Cross-Asset Non-USDC Pair)
- **Input Amount:** `39,951,990,601` units CETUS
- **Output Amount:** `951,865,289` units SUI
- **Provider:** Cetus Concentrated Liquidity (`0x1eab...::pool::SwapEvent`)
- **Significance:** Crosses between CETUS governance token and native SUI gas asset entirely independent of USDC pool depth, exploiting the cross-venue price dislocation.

### Leg 3: `SUI -> USDC` via Dipcoin / Cetus Router
- **Input Amount:** `951,865,289` units SUI
- **Output Amount:** `1,001,079` units USDC
- **Provider:** Dipcoin Router (`0x0c6b...::pool::SwapExecutedV2`)
- **Outcome:** Dynamic leg delivered **`+1,079 units`** (`+$0.001079 USD`) pure organic spread above the initial $1.00 position!
