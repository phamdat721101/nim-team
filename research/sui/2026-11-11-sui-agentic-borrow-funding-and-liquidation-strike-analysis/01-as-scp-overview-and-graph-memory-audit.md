# 01 — AS-SCP Overview & Graph Memory Audit: Sui Agentic Borrow Funding

## 1. Formal AS-SCP Specification

- **System Intent (≥3 Words):** `INVESTIGATE AND SYNTHESIZE AGENTIC SUI PROTOCOL INTEGRATIONS FOR ATOMIC BORROW FUNDING STRIKES WITH MATHEMATICAL INVARIANT RISK ELIMINATION`
- **Context Boundaries:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`), Move 2024 edition, Programmable Transaction Blocks (PTB).
- **Node State Registry:**
  - `Node_SuiOperator`: Address `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (Gas: `0.7938 SUI` / 793,826,081 MIST).
  - `Node_DeepBookV3`: Package `0x337f...497`, Pool `0xe05d...4407` (SUI/USDC 0% Flashloan Facility).
  - `Node_Scallop`: Package `0xefe8...ddf`, Market `0xa757...1311` (Money Market, 0% Flashloans, >$150M Liquidity).
  - `Node_Navi`: Package `0x8344...720`, Storage `0xbb4e...42fe` (Money Market, >$400M TVL, 5-8% Liq Bonus).
  - `Node_CetusCLMM`: Package `0x1eab...2fb` (Concentrated Liquidity DEX + Aggregator SDK).
  - `Node_TerminalGuard`: Package `0x9685...0c81` (`terminal_profit_guard.move`).

```mermaid
graph TD
    Op["Operator Node (0xf600...)"] -->|1. Build PTB| PTB["Programmable Transaction Block"]
    
    subgraph SUI_PTB_ATOMIC_COMMANDS ["Atomic PTB Execution (Single Transaction)"]
        PTB -->|Cmd 1: Borrow 0%| FlashBorrow["DeepBook v3 / Scallop Flashloan"]
        FlashBorrow -->|Emits Hot Potato| HP["FlashLoanReceipt (No Drop)"]
        FlashBorrow -->|Yields Coin| Capital["Borrowed Capital (SUI/USDC)"]
        
        Capital -->|Cmd 2: Strike Action| StrikeAction["Liquidation on NAVI / Scallop OR Spatial Arbitrage"]
        StrikeAction -->|Seizes / Swaps| GrossReturn["Gross Return Asset"]
        
        GrossReturn -->|Cmd 3: splitCoins| Splitter{"Split Repayment"}
        Splitter -->|Exact Principal| RepayCoin["Repay Coin"]
        Splitter -->|Surplus Delta| SurplusCoin["Net Profit Coin"]
        
        RepayCoin -->|Cmd 4: Consume Hot Potato| FlashRepay["return_flashloan (DeepBook / Scallop)"]
        FlashRepay -.->|Consumes| HP
        
        SurplusCoin -->|Cmd 5: Move Assertion| ProfitGuard["terminal_profit_guard::assert_min_profit"]
        ProfitGuard -->|Cmd 6: Transfer| Payout["Transfer to Operator Wallet"]
    end
    
    HP -.->|If Not Consumed| Abort["Move Verifier Aborts PTB ($0 Gas)"]
    Splitter -.->|If Return < Principal| Abort
```

---

## 2. Invariant & Trust Boundaries

1. **Move Type-System Invariant:** A Hot Potato struct cannot be stored in global storage, cannot be dropped out of scope, and cannot be copied. The transaction bytecode will fail verification unless the function consuming the struct is executed.
2. **Capital Invariant:** $0.00 operator capital is exposed. The borrowed principal is sourced dynamically from protocol liquidity pools.
3. **Execution Invariant:** If the gross return from the liquidation or arbitrage swap is less than the borrowed principal plus the minimum target profit floor ($\Pi_{\text{min}}$), `splitCoins` throws an `InsufficientCoinBalance` exception, aborting the transaction before state modification occurs.
