# 03 — WAL & BUCK Triangular Cross-DEX Arbitrage Architecture

## 1. Candidate Corridor Selection
In Round 10, the engine enforced strict token rotation:
- Excluded tokens: `USDB` (Round 6), `DEEP` (Rounds 7/8), `CETUS` (Round 9).
- Evaluated candidates:
  1. `WAL` (`0x356a26eb9e012a68958082340d4c4116e7f55615cf27affcff209cf0ae544f59::wal::WAL`)
  2. `BUCK` (`0xce7ff77a83ea0cb6fd39bd8748e2ec89a3f41e8efdc3f4eb123e0ca37b184db2::buck::BUCK`)
  3. `SCA` (`0x7016aae72cfc67f2fadf55769c0a7dd54291a583b63051a5ed71081cce836ac6::sca::SCA`)

Primary execution was routed across `WAL`, using `BUCK` and `SCA` as comparative benchmarks.

---

## 2. Programmable Transaction Block (PTB) Command Flow
The atomic execution is structured as a 12-command sequence within a single Sui transaction block:

```mermaid
flowchart TD
    subgraph Borrow ["Phase 1: DeepBook v3 Flash Loan (> $100k USD)"]
        B1["borrow_flashloan_quote(Pool, 100,000 USDC)"]
        B2["borrow_flashloan_base(Pool, 50,000 SUI)"]
    end

    subgraph DynamicPartition ["Phase 2: Dynamic Position Sizing"]
        S1["splitCoins(borrowedQuoteCoin, [1,000,000 units = $1.00])"]
    end

    subgraph MultiHop ["Phase 3: 3-Hop Triangular Routing"]
        H1["Leg 1: CetusDLMM swap(USDC -> WAL)\nOutput: 20,603,988,599 WAL"]
        H2["Leg 2: CetusCLMM swap(WAL -> SUI)\nNon-USDC Cross-Pair!\nOutput: 951,325,758 SUI"]
        H3["Leg 3: CetusCLMM swap(SUI -> USDC)\nOutput: 1,000,242 USDC"]
    end

    subgraph Repayment ["Phase 4: Repayment & Capital Reclamation"]
        M1["mergeCoins(borrowedQuoteCoin, [returnTradeCoin])\nSpread: +242 units"]
        M2["mergeCoins(borrowedQuoteCoin, [bufferCoinObj])"]
        R1["splitCoins(borrowedQuoteCoin, [100,000 USDC])"]
        R2["return_flashloan_quote(Pool, repayQuote, loanQuote)"]
        R3["splitCoins(borrowedBaseCoin, [50,000 SUI])"]
        R4["return_flashloan_base(Pool, repayBase, loanBase)"]
    end

    subgraph Return ["Phase 5: Treasury Preservation"]
        T1["transferObjects([borrowedQuoteCoin, borrowedBaseCoin], operatorAddress)"]
    end

    B1 --> S1
    S1 --> H1
    H1 --> H2
    H2 --> H3
    H3 --> M1
    M1 --> M2
    M2 --> R1
    R1 --> R2
    B2 --> R3
    R3 --> R4
    R2 --> T1
    R4 --> T1
```

---

## 3. Detailed Move Target Specifications
1. **Flash Loan Quote Borrow**:
   - Target: `0x337f...::pool::borrow_flashloan_quote`
   - Pool: `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
   - Amount: `100_000_000_000` ($100,000.00 USDC)
   - Type Args: `[SUI, USDC]`
2. **Flash Loan Base Borrow**:
   - Target: `0x337f...::pool::borrow_flashloan_base`
   - Pool: `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
   - Amount: `50_000_000_000_000` (50,000.00 SUI, $\approx \$53,500$ USD)
   - Type Args: `[SUI, USDC]`
3. **Dynamic Split**:
   - Amount: `1_000_000` units ($1.00 USDC)
4. **Leg 1 (USDC $\rightarrow$ WAL)**:
   - Aggregator swap via Cetus DLMM router
   - Slippage tolerance: 0.05%
5. **Leg 2 (WAL $\rightarrow$ SUI)**:
   - Intermediate cross-pair swap via Cetus CLMM router
   - Completely non-USDC pair
6. **Leg 3 (SUI $\rightarrow$ USDC)**:
   - Return swap back to USDC via Cetus CLMM router
7. **Repayment**:
   - `return_flashloan_quote` with exact borrowed quote principal
   - `return_flashloan_base` with exact borrowed base principal
   - 0% fee hot-potato destruction
8. **Settlement**:
   - Transfer remaining coins back to operator wallet.
