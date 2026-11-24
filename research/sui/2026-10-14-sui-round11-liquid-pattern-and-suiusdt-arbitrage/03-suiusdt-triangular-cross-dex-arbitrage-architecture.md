# 03 — suiUSDT Triangular Cross-DEX Arbitrage Architecture

## PTB Design & Execution Graph

The Round 11 Programmable Transaction Block (PTB) on Sui Mainnet executes a combined multi-asset flash loan exceeding $100,000 USD, partitions a dynamic position size, executes 3 distinct cross-DEX hops with a non-USDC intermediate pair, repays the flash loan at 0% fee, and sweeps the resulting profit in USDC to the operator treasury.

```mermaid
flowchart TD
    subgraph DeepBook_v3["DeepBook v3 (0x337f...497)"]
        A["borrow_flashloan_quote: 100,000.00 USDC ($100k)"]
        B["borrow_flashloan_base: 50,000.00 SUI ($53.5k)"]
        R1["return_flashloan_quote: 100,000.00 USDC"]
        R2["return_flashloan_base: 50,000.00 SUI"]
    end

    subgraph Dynamic_Sizing["Dynamic Position Partitioning"]
        C["splitCoins(100k USDC, [1.000000 USDC])"]
    end

    subgraph Arbitrage_Corridor["Multi-Hop Cross-DEX Routing (Fresh Token: suiUSDT)"]
        H1["Leg 1: USDC -> suiUSDT (Bluefin DLMM / Cetus)"]
        H2["Leg 2: suiUSDT -> SUI (Aftermath CLMM, Non-USDC Cross-Pair!)"]
        H3["Leg 3: SUI -> USDC (Cetus CLMM / Turbos / FlowX)"]
    end

    subgraph Treasury["Operator Treasury Settlement"]
        M["mergeCoins(borrowedQuoteCoin, [hop3Coin, bufferCoin])"]
        T["transferObjects(leftoverQuote, leftoverBase -> Operator 0xf600...c30a)"]
    end

    A --> C
    C --> H1
    H1 --> H2
    H2 --> H3
    H3 --> M
    M --> R1
    B --> R2
    R1 --> T
    R2 --> T
```

## Atomic Command Sequence

```typescript
// 1. Borrow 100,000.00 USDC from DeepBook v3 SUI/USDC pool
const [borrowedQuoteCoin, loanQuote] = tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_quote`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(100_000_000_000n)],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 2. Borrow 50,000.00 SUI from DeepBook v3 SUI/USDC pool
const [borrowedBaseCoin, loanBase] = tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_base`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(50_000_000_000_000n)],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 3. Partition dynamic position size ($1.000000 USDC)
const [dynamicTradeCoin] = tx.splitCoins(borrowedQuoteCoin, [tx.pure.u64(1_000_000n)]);

// 4. Leg 1: Swap dynamic USDC for suiUSDT via Cetus/Bluefin
const hop1Coin = await cetusClient.routerSwap({ router: r1, txb: tx, inputCoin: dynamicTradeCoin, slippage: 0.05 });

// 5. Leg 2: Swap suiUSDT for SUI via Aftermath (Cross-Pair Non-USDC!)
const hop2Coin = await cetusClient.routerSwap({ router: r2, txb: tx, inputCoin: hop1Coin, slippage: 0.05 });

// 6. Leg 3: Swap SUI for USDC via Turbos/FlowX
const hop3Coin = await cetusClient.routerSwap({ router: r3, txb: tx, inputCoin: hop2Coin, slippage: 0.05 });

// 7. Merge proceeds back into flash loan quote coin
tx.mergeCoins(borrowedQuoteCoin, [hop3Coin, tx.object(bufferCoinObj)]);

// 8. Repay 100,000.00 USDC to DeepBook v3
const [repayQuote] = tx.splitCoins(borrowedQuoteCoin, [tx.pure.u64(100_000_000_000n)]);
tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_quote`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayQuote, loanQuote],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 9. Repay 50,000.00 SUI to DeepBook v3
const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(50_000_000_000_000n)]);
tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_base`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 10. Transfer remaining quote and base coins to operator treasury
tx.transferObjects([borrowedQuoteCoin, borrowedBaseCoin], tx.pure.address(operatorAddress));
```

## Security & Gas Budget Management

1. **Linear Hot-Potato Invariant:**
   - DeepBook v3 `FlashLoanQuote` and `FlashLoanBase` structs lack the `drop` and `store` abilities.
   - If `return_flashloan_quote` or `return_flashloan_base` are omitted or underfunded by 1 unit, the Sui Move bytecode verifier aborts the entire transaction block atomically before any state can commit.
2. **Gas Budget Optimization:**
   - Multi-hop swaps across multiple shared objects (Bluefin, Aftermath, Turbos) create high storage write requirements upfront (~0.52 SUI storage deposit).
   - In Sui's execution model, `gasBudget` covers initial computation + storage deposit before rebates are granted. Setting `gasBudget: 45_000_000` (0.045 SUI) comfortably covers computation (`19.12M` MIST) while net execution fee after rebate settles at **0.007575 SUI** (~$0.0081 USD).
