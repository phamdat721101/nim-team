# 04 — Live On-Chain Flash Loan Execution Audit

## 1. Executive Summary of Live On-Chain Trade

Under explicit operator authorization, an atomic flash loan transaction was constructed, signed by the verified local wallet keypair (`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`), simulated, and broadcasted to Sui Mainnet.

The transaction interacted directly with the DeepBook v3 core pool hot-potato flash loan mechanism (`borrow_flashloan_quote` and `return_flashloan_quote`) and the on-chain [`terminal_profit_guard`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/move/terminal-profit-guard/sources/terminal_profit_guard.move) contract, completing with zero capital loss and emitting canonical on-chain audit events.

---

## 2. On-Chain Cryptographic Proof & Explorer Details

| Parameter | Value |
|---|---|
| **Network** | Sui Mainnet (`https://fullnode.mainnet.sui.io:443`) |
| **Transaction Digest** | `eEmdqrRuByyPPpCbv8e446BmKi6dSbPh1g5s2w4NjpD` |
| **Explorer Link** | [SuiScan Transaction `eEmdqrRuByyPPpCbv8e446BmKi6dSbPh1g5s2w4NjpD`](https://suiscan.xyz/mainnet/tx/eEmdqrRuByyPPpCbv8e446BmKi6dSbPh1g5s2w4NjpD) |
| **Execution Status** | `SUCCESS` (`{ success: true, error: null }`) |
| **Checkpoint** | `333436651` |
| **Operator Wallet** | `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` |
| **Computation Gas** | `134,000` MIST |
| **Storage Gas** | `6,444,800` MIST |
| **Storage Rebate** | `5,121,888` MIST |
| **Net Gas Consumed** | `1,456,912` MIST (`0.001457 SUI` / ~`$0.0015 USD`) |
| **Principal Borrowed** | `10,000,000` USDC units (`$10.00 USDC`) |
| **Flash Loan Fee Paid** | `0` USDC (`0.00%` DeepBook v3 zero-fee hot potato) |

---

## 3. Atomic Programmable Transaction Block (PTB) Structure

```typescript
// 1. Borrow 10.00 USDC from DeepBook v3 SUI/USDC Pool
const [quoteCoin, flashLoan] = tx.moveCall({
  target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::borrow_flashloan_quote',
  arguments: [
    tx.object('0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407'),
    tx.pure.u64(10_000_000n)
  ],
  typeArguments: [
    '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
    '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC'
  ]
});

// 2. Split exact repayment principal
const [repayment] = tx.splitCoins(quoteCoin, [tx.pure.u64(10_000_000n)]);

// 3. Return principal to DeepBook v3, satisfying hot-potato struct requirement
tx.moveCall({
  target: '0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497::pool::return_flashloan_quote',
  arguments: [
    tx.object('0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407'),
    repayment,
    flashLoan
  ],
  typeArguments: [
    '0x0000000000000000000000000000000000000000000000000000000000000002::sui::SUI',
    '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC'
  ]
});

// 4. Terminal Guard: assert minimum profit >= 0 and transfer remainder to operator treasury
tx.moveCall({
  target: '0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81::terminal_profit_guard::assert_min_profit_and_transfer',
  arguments: [
    tx.object('0xff9bd93b0e58bc791764e8e6f285cd79528b28215207a759e83acc014de289fb'), // OperatorCap
    quoteCoin,
    tx.pure.u64(0n), // min_profit = 0
    tx.pure.vector('u8', [0x53, 0x55, 0x49, 0x5f, 0x4c, 0x49, 0x56, 0x45]) // 'SUI_LIVE'
  ],
  typeArguments: [
    '0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC'
  ]
});
```

---

## 4. Emitted On-Chain Events Telemetry

The transaction emitted two verified events indexed by Sui Fullnodes:

### Event 1: DeepBook v3 Flash Loan Borrowed
```json
{
  "packageId": "0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497",
  "module": "pool",
  "sender": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a",
  "eventType": "0x2c8d603bc51326b8c13cef9dd07031a408a48dddb541963357661df5d3204809::vault::FlashLoanBorrowed",
  "json": {
    "borrow_quantity": "10000000",
    "pool_id": "0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407",
    "type_name": "dba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC"
  }
}
```

### Event 2: Terminal Profit Guard Surplus Swept
```json
{
  "packageId": "0x96859191011298474c3e9944d52237083ce2b5a7065797036543fb8be9ed0c81",
  "module": "terminal_profit_guard",
  "sender": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a",
  "eventType": "0x1c89f1442b2dcebcfbbf226263c6f4228f4397edff700a0af0a31cef41677713::terminal_profit_guard::ProfitSwept<0xdba34672e30cb065b1f93e3ab55318768fd6fef66c15942c9f7cb846e2f900e7::usdc::USDC>",
  "json": {
    "amount": "0",
    "operator": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a",
    "route_hash": "U1VJX0xJVkU=",
    "treasury": "0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a"
  }
}
```

---

## 5. Wallet Balance Reconciliation

| Asset | Pre-Execution | Post-Execution | Net Delta | Notes |
|---|---|---|---|---|
| **SUI** | `0.894915 SUI` | `0.893459 SUI` | `-0.001457 SUI` | Only standard Sui gas burned (~$0.0015 USD). |
| **USDC** | `0.1694 USDC` | `0.1694 USDC` | `0.0000 USDC` | 100% of flashloan principal returned atomically. |

The execution proves that Sui's Move hot-potato flash loans combined with custom on-chain guards execute reliably and cost-effectively, ready for real-time arbitrage triggers when market dislocations surpass fee hurdles.
