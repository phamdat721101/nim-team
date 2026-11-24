# 05 -- Non-EVM Flash Primitives: Sui Move "Hot Potato" Architecture & Programmable Transaction Blocks

> **Session:** [`2026-11-06-frontier-defi-architectures-and-emerging-protocols`](./README.md)  
> **Topic:** [All DeFi Protocol](../README.md)  

---

## 1. Why EVM Flashloans Are Structurally Flawed

In the EVM (Ethereum, Arbitrum, Base), executing an uncollateralized flashloan requires a complex, multi-contract architecture:
1. The searcher must deploy a custom smart contract (`FlashLoanReceiver.sol`).
2. The lender transfers funds to the receiver contract and triggers an external callback (`executeOperation` or `onFlashLoan`).
3. The receiver contract executes swaps across external DEXs, then approves the lender to pull back the principal plus fee.
4. **Vulnerabilities:** This execution pattern relies on runtime dynamic dispatch, creating the exact conditions for **re-entrancy attacks**, read-only re-entrancy exploits, and callback re-entrancy. Protocol engineers must litter codebases with `nonReentrant` mutexes, increasing gas costs and introducing subtle state lockups.

---

## 2. The Move "Hot Potato" Primitive: Zero Smart Contracts, Zero Re-entrancy

On Sui (Move VM), uncollateralized flashloans are handled through **linear types** and **Programmable Transaction Blocks (PTBs)**. No receiver contract is deployed, and re-entrancy is mathematically impossible at the bytecode verification level.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                          SUI MOVE "HOT POTATO" EXECUTION                               │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [ Step 1: Client Crafts a Programmable Transaction Block (PTB) ]                      │
│  • The searcher calls `flash_borrow` on Navi / DeepBook / Scallop directly from client │
│  • NO smart contracts deployed by the searcher                                         │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 2: Protocol Returns Borrowed Assets + The "Hot Potato" Receipt ]               │
│  • The receipt struct has NO abilities (lacks `drop`, `store`, `key`, `copy`)          │
│  • In Move, a struct without `drop` CANNOT be discarded or ignored                     │
│  • A struct without `store` CANNOT be saved to global storage                          │
│  • IT MUST BE CONSUMED within the exact same transaction block or execution FAILS      │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 3: Arbitrary Swaps & Arbitrage Executed in the Same PTB ]                      │
│  • Leg A: Swap borrowed SUI on DeepBook v3 CLOB                                        │
│  • Leg B: Swap returned USDC on Cetus CLMM for SUI                                      │
│                                       │                                                │
│                                       ▼                                                │
│  [ Step 4: The Hot Potato Is Consumed by `flash_repay` ]                               │
│  • The searcher passes the receipt and the repayment coin to `flash_repay`             │
│  • The lender verifies repayment amount and destroys the receipt                       │
│  • If the receipt is unconsumed, the Move bytecode verifier aborts the whole PTB       │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### Mathematical Proof of Solvency via Move Typing
In Move:
```move
public struct FlashReceipt {
    pool_id: ID,
    borrow_amount: u64,
    fee: u64,
}
```
Because `FlashReceipt` has no `has drop` ability, the compiler guarantees:
$$\forall \text{ tx}, \quad \text{Issued}(\text{Receipt}) \implies \text{Consumed}(\text{Receipt})$$
If a transaction finishes step 3 and fails to pass `FlashReceipt` into `flash_repay`, the transaction cannot be serialized or committed to consensus. The virtual machine throws an unhandled object abort, reverting all prior balance shifts with zero state persistence.

---

## 3. Commercial Advantages for Autonomous Keepers & Searchers

1. **Zero Deployment Capital:** An autonomous agent does not need to deploy an executor smart contract ($50–$300 in deployment gas). It constructs the entire flashloan, multi-DEX swap, and repayment pipeline client-side in TypeScript using `@mysten/sui/transactions`.
2. **Absolute Zero Re-entrancy Attack Surface:** There are no external contract callbacks or untrusted code execution. The lender does not call the borrower; the client orchestrates pure function calls within a single execution envelope.
3. **0 bps Flashloan Fees on DeepBook v3:** DeepBook v3 (Sui’s native CLOB primitive) offers 0 bps statutory flash fees, allowing micro-arbitrageurs to extract 0.5–2 bps market dislocations profitably.

---

## 4. Builder Takeaways for Workspace Products

- **`flashloan-agent` Sui PTB Pipeline:** Build a client-side PTB generator in `scripts/sui-ptb-flashloan.ts`. Execute uncollateralized flash arbitrage between DeepBook v3 CLOB and Cetus CLMM with zero deployed contracts.
- **`HyperMove` Sui WebMCP Tools:** Expose `sui_construct_ptb_flashloan` in HyperMove. Enable AI agents to dynamically generate and execute Move flashloans from prompt intent.
- **`openx-rollover` Non-EVM Sentinel:** Expand position monitoring to Sui lending markets (Navi Protocol, Scallop). When loans near liquidation, execute 0-fee PTB debt rebalancing.
