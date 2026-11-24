# 03 — Atomic PTB Hot Potato Guard Simulation

## 1. Programmable Transaction Block (PTB) Structure

On Sui Network, a flash loan is executed as a single atomic Programmable Transaction Block (PTB). No custom routing contracts or callback receivers are required.

### The Constructed Transaction Commands

```typescript
// 1. Borrow 100 USDC flash loan from DeepBook v3
const [quoteCoin, flashLoan] = tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::borrow_flashloan_quote`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), tx.pure.u64(100_000_000n)],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 2. Split exact principal for linear repayment
const [repayment] = tx.splitCoins(quoteCoin, [tx.pure.u64(100_000_000n)]);

// 3. Repay flash loan, linearly consuming the Hot Potato struct
tx.moveCall({
  target: `${DEEPBOOK_PACKAGE_ID}::pool::return_flashloan_quote`,
  arguments: [tx.object(DEEPBOOK_SUI_USDC_POOL), repayment, flashLoan],
  typeArguments: [SUI_TYPE, USDC_TYPE]
});

// 4. Terminal Guard: assert minimum profit >= $1.00 USD (1,000,000 units of USDC)
tx.moveCall({
  target: `${GUARD_PACKAGE_ID}::terminal_profit_guard::assert_min_profit_and_transfer`,
  arguments: [
    tx.object(OPERATOR_CAP_ID),
    quoteCoin,
    tx.pure.u64(1_000_000n), // $1.00 USD minimum profit floor
    tx.pure.vector('u8', [0xde, 0xad, 0xbe, 0xef])
  ],
  typeArguments: [USDC_TYPE]
});
```

---

## 2. On-Chain Simulation Telemetry & Guard Invariant Verification

The PTB was simulated directly against Sui mainnet RPC (`client.simulateTransaction({ transaction: tx, include: { effects: true } })`) using the verified local wallet (`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`).

### Verified Simulation Telemetry

```json
{
  "$kind": "FailedTransaction",
  "FailedTransaction": {
    "epoch": "1279",
    "status": {
      "success": false,
      "error": {
        "$kind": "MoveAbort",
        "message": "MoveAbort in 4th command, abort code: 2, in '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81::terminal_profit_guard::assert_min_profit_and_transfer' (instruction 26)",
        "command": 3,
        "MoveAbort": {
          "abortCode": "2",
          "location": {
            "package": "0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81",
            "module": "terminal_profit_guard",
            "function": 4,
            "instruction": 26,
            "functionName": "assert_min_profit_and_transfer"
          }
        }
      }
    },
    "gasUsed": {
      "computationCost": "118000",
      "storageCost": "5122400",
      "storageRebate": "4133987",
      "nonRefundableStorageFee": "413"
    }
  }
}
```

---

## 3. Invariant Analysis

1. **Abort Code 2 Verification**:
   The Move source in [`terminal_profit_guard.move`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/move/terminal-profit-guard/sources/terminal_profit_guard.move#L10) specifies:
   ```move
   const E_MIN_PROFIT_NOT_MET: u64 = 2;
   ...
   let amount = coin::value(&profit);
   assert!(amount >= min_profit, E_MIN_PROFIT_NOT_MET);
   ```
   The on-chain abort code `2` matches `E_MIN_PROFIT_NOT_MET` exactly.

2. **Capital Protection Mechanism**:
   Because the preflight simulation shield detected that net profit was $< \$1.00$ ($0 < 1,000,000$ USDC units), the trade was cleanly halted in simulation. The engine did not submit the transaction to the network, ensuring:
   - Zero SUI burned on gas.
   - Zero capital exposure.
   - Complete preservation of operator wallet balances (`0.896473 SUI` and `0.1694 USDC`).
