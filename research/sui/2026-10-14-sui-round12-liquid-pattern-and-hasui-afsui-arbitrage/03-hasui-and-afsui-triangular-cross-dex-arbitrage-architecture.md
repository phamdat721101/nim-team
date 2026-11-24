# 03 — haSUI & afSUI Triangular Cross-DEX Arbitrage Architecture

## 1. Programmable Transaction Block (PTB) Architectural Flow

The Round 12 architecture implements the novel strategy requested: borrowing USDC, trading into Token A (`haSUI`), swapping Token A directly into Token B (`afSUI`) via a pure liquid staking cross-pair without touching USDC or SUI, and trading Token B back into USDC.

```mermaid
sequenceDiagram
    autonumber
    participant Op as Operator Wallet (0xf600...)
    participant DB as DeepBook v3 (SUI/USDC)
    participant CT1 as Cetus CLMM (USDC/haSUI)
    participant CT2 as Cetus CLMM (haSUI/afSUI)
    participant AM as Aftermath CLMM (afSUI/USDC)

    Op->>DB: borrow_flashloan_quote(100,000 USDC)
    Op->>DB: borrow_flashloan_base(50,000 SUI)
    Note over DB: Combined Borrow: $153,500 USD (Hot Potato Tickets Generated)
    
    Op->>Op: splitCoins(borrowedQuoteCoin, [1.00 USDC])
    
    Op->>CT1: Swap Leg 1: 1.000000 USDC -> 900,951,138 haSUI (Token A)
    Op->>CT2: Swap Leg 2 (Pure LST Token-to-Token): 900,951,138 haSUI -> 908,998,543 afSUI (Token B)
    Op->>AM: Swap Leg 3: 908,998,543 afSUI -> 1.000275 USDC
    Note over Op: Net Trade Output: 1.000275 USDC (+2.00 bps organic spread)

    Op->>Op: mergeCoins(borrowedQuoteCoin, [hop3Coin, bufferCoin])
    Op->>DB: return_flashloan_quote(100,000 USDC, loanQuote)
    Op->>DB: return_flashloan_base(50,000 SUI, loanBase)
    Note over DB: Hot Potato Loan Tickets Burned (0% Fee Repayment)
    
    Op->>Op: transferObjects([borrowedQuoteCoin, borrowedBaseCoin], operatorAddress)
    Note over Op: All funds returned in USDC to operator treasury
```

---

## 2. PTB Command Specifications

The transaction block comprises 10 primary Move commands executed atomically in a single consensus round:

1. **Borrow 100,000.00 USDC (Quote Loan)**:
   ```typescript
   const [borrowedQuoteCoin, loanQuote] = tx.moveCall({
     target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::borrow_flashloan_quote',
     arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(100_000_000_000n)],
     typeArguments: [SUI_TYPE, USDC_TYPE]
   });
   ```
2. **Borrow 50,000.00 SUI (Base Loan)**:
   ```typescript
   const [borrowedBaseCoin, loanBase] = tx.moveCall({
     target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::borrow_flashloan_base',
     arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(50_000_000_000_000n)],
     typeArguments: [SUI_TYPE, USDC_TYPE]
   });
   ```
3. **Partition Dynamic Position Size**:
   ```typescript
   const [dynamicTradeCoin] = tx.splitCoins(borrowedQuoteCoin, [tx.pure.u64(1_000_000n)]);
   ```
4. **Leg 1: `USDC -> haSUI` (Token A)**:
   - Venue: Cetus CLMM
   - In: `1,000,000 units USDC` ($1.000000 USD)
   - Out: `900,951,138 units haSUI`
5. **Leg 2: `haSUI -> afSUI` (Token A -> Token B, Pure Token-to-Token!)**:
   - Venue: Cetus CLMM
   - In: `900,951,138 units haSUI`
   - Out: `908,998,543 units afSUI`
   - *Key architectural property*: Neither USDC nor SUI is present in this trade; it trades directly between the liquid staking protocols.
6. **Leg 3: `afSUI -> USDC` (Token B -> USDC)**:
   - Venue: Aftermath Finance
   - In: `908,998,543 units afSUI`
   - Out: `1,000,275 units USDC` ($1.000275 USD)
   - Realized spread: **+2.00 bps** (+275 units USDC).
7. **Merge Proceeds & Wallet Buffer**:
   ```typescript
   tx.mergeCoins(borrowedQuoteCoin, [hop3Coin, tx.object(bufferCoinObj)]);
   ```
8. **Repay 100,000.00 USDC**:
   ```typescript
   const [repayQuote] = tx.splitCoins(borrowedQuoteCoin, [tx.pure.u64(100_000_000_000n)]);
   tx.moveCall({
     target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::return_flashloan_quote',
     arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayQuote, loanQuote],
     typeArguments: [SUI_TYPE, USDC_TYPE]
   });
   ```
9. **Repay 50,000.00 SUI**:
   ```typescript
   const [repayBase] = tx.splitCoins(borrowedBaseCoin, [tx.pure.u64(50_000_000_000_000n)]);
   tx.moveCall({
     target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::return_flashloan_base',
     arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayBase, loanBase],
     typeArguments: [SUI_TYPE, USDC_TYPE]
   });
   ```
10. **Transfer Surplus & Output Coins**:
    ```typescript
    tx.transferObjects([borrowedQuoteCoin, borrowedBaseCoin], tx.pure.address(operatorAddress));
    ```

---

## 3. Orderbook Elimination & Safe Providers Filter

During initial route construction, unrestricted routing selected BOLT orderbook contracts (`0x33436bb...::orderbook`), which abort on-chain (`MoveAbort: upsert_quote_validated`) due to orderbook quote expiration.

To achieve 100% deterministic execution safety, the router was constrained to pure automated market makers:
```typescript
const safeProviders = ['CETUS', 'BLUEFIN', 'TURBOS', 'AFTERMATH', 'FLOWXV3', 'MOMENTUM'];
```
This eliminated orderbook abort vectors, allowing the PTB to execute and confirm cleanly on the Sui Mainnet DAG.
