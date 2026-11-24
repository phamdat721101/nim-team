# 02 — Sui Move "Hot-Potato" Flash Borrow Architecture

## 1. Hot-Potato Primitive vs EVM ERC-3156 Callbacks

In traditional EVM architectures (Ethereum, Arbitrum, Base), flash loans rely on external callback functions:
- The lending pool transfers funds and invokes an interface on the borrower contract (e.g. `onFlashLoan` or `executeOperation`).
- The borrower contract must be deployed on-chain in advance, implementing specific interfaces and managing re-entrancy protections.
- Failed transactions consume execution gas on-chain, requiring off-chain RPC simulation wrappers.

In **Sui Move**, the architecture is fundamentally different:
- **No smart contract deployment is required** for the borrower. A client-side SDK (TypeScript or Rust) constructs a Programmable Transaction Block (PTB) containing commands directly interacting with published packages.
- Flash loans are governed by **Hot-Potato Structs**:
  ```move
  public struct FlashLoan<phantom BaseAsset, phantom QuoteAsset> {
      pool_id: ID,
      borrow_quantity: u64,
      type: u8
  }
  ```
- Because this struct declares **zero abilities** (no `copy`, `drop`, `store`, or `key`), Move's linear type system enforces that the struct **must be consumed by value** inside the very same PTB.
- The only function capable of consuming this struct is the protocol's matching return function (e.g. `deepbook::pool::return_flashloan_base`).

---

## 2. Sui Protocols Providing 0%-Fee Flash Borrow Funding

### A. DeepBook v3 (Native Sui Central Limit Order Book)
- **Package ID:** `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`
- **SUI/USDC Pool:** `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`
- **Borrow Function:** `borrow_flashloan_base` (for SUI) or `borrow_flashloan_quote` (for USDC).
- **Fee:** **0.00% (0 bps)**.
- **Available Liquidity:** Up to 1,000,000 SUI and 2,500,000 USDC.

### B. Scallop Protocol (Primary Sui Money Market)
- **Package ID:** `0xefe8b36d5b2e43728cc323298626b83177803521d195cfb11e15b910e892fddf`
- **Market Object:** `0xa757975255146dc9686aa823b783871c3f8081fa2906a81509673f52337b1311`
- **Borrow Function:** `scallop_protocol::flash_loan::borrow_flash_loan`
- **Fee:** **0.00% (0 bps)**.
- **Available Liquidity:** >$150,000,000 across SUI, USDC, USDT, and native bridged assets.

### C. NAVI Protocol (Largest Sui Lending Market by TVL)
- **Package ID:** `0x8344602a39e70775d7149a405903b9b008d51b32943e8bb5ea0c86ffb00e5720`
- **Storage Object:** `0xbb4e2f4b6205c2e2a2db47aeb4f830796ec7c005f88537ee775986639bc442fe`
- **Borrow Function:** `navi::lending::borrow_flash_loan`
- **Fee:** **0.00%**.
- **Available Liquidity:** >$400,000,000 in TVL.

---

## 3. Mathematical Profit Invariant via `splitCoins`

In a Sui PTB, handling repayment and profit capture does not require an `if (profit > 0)` conditional check in a smart contract. It is achieved natively using Sui's built-in `splitCoins` command:

```
Command 1: Borrow Flash Loan (Amount: B) -> Returns Coin_In, Receipt
Command 2: Execute Arbitrage / Liquidation -> Returns Coin_Out
Command 3: splitCoins(Coin_Out, [B]) -> Returns Coin_Repay, Coin_Surplus
Command 4: Return Flash Loan (Coin_Repay, Receipt) -> Consumes Receipt
Command 5: Transfer Coin_Surplus -> Operator Wallet
```

**The Invariant:**
If $\text{Coin\_Out} < B$ (even by 1 MIST):
`splitCoins` immediately aborts with `InsufficientCoinBalance`.
The abort halts the transaction block before any coin transfer or state update occurs.
**Network Gas Cost:** **$0.00** when caught in preflight simulation; `< 0.005 SUI` ($0.004 USD) if executed on-chain.
