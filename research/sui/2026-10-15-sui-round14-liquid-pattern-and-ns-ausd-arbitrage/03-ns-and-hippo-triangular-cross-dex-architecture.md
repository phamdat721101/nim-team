# 03 — NS & HIPPO Triangular Cross-DEX Architecture

## DeepBook v3 Dual-Asset Flash Loan

DeepBook v3 implements flash loans with zero fee using the Sui Move hot-potato design pattern. To satisfy the $> \$100,000 \text{ USD}$ requirement, Round 14 combined two flash loan borrow calls into a single atomic Programmable Transaction Block (PTB):

```text
1. borrow_flashloan_quote(pool, 100,000.00 USDC)  -> (borrowedQuoteCoin, loanQuoteHotPotato)
2. borrow_flashloan_base(pool, 50,000.00 SUI)      -> (borrowedBaseCoin, loanBaseHotPotato)
Total Principal: $153,500.00 USD (> $100,000 USD requirement)
```

Because hot potatoes have no `store`, `copy`, or `drop` abilities in Move bytecode, they must be resolved before the PTB terminates:

```text
3. return_flashloan_quote(pool, repayQuoteCoin, loanQuoteHotPotato)
4. return_flashloan_base(pool, repayBaseCoin, loanBaseHotPotato)
```

## Multi-Hop Tri-DEX Topology

The trade route expanded across non-USDC cross-pairs:

```mermaid
flowchart LR
    A["Flash Loan (100k USDC)"] -->|"Dynamic Split ($1.00)"| B["Leg 1: USDC -> NS<br>(Cetus/Bluefin)"]
    B -->|"Leg 2: NS -> SUI<br>(Cetus CLMM Non-USDC Pool)"| C["Token B (SUI)"]
    C -->|"Leg 3: SUI -> USDC<br>(Bluefin CLMM)"| D["Proceeds (USDC)"]
    D --> E["Merge with Borrowed Coin"]
    E --> F["Repay 100k USDC Loan"]
```

1. **Leg 1**: `USDC -> NS` via Cetus CLMM (`1,000,000` units in $\to$ `76,248,612` units `NS` out).
2. **Leg 2 (Non-USDC Cross-Pair Hop)**: `NS -> SUI` via Cetus CLMM (`76,248,612` units `NS` in $\to$ `966,712,918` MIST `SUI` out).
3. **Leg 3**: `SUI -> USDC` via Bluefin CLMM (`966,712,918` MIST `SUI` in $\to$ `996,369` units `USDC` out).

All proceeds were merged back into the flash loan quote coin, repaid to DeepBook v3, and the excess coins returned to the operator address in USDC.
