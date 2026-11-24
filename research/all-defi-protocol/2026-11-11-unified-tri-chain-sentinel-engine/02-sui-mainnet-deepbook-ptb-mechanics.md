# Sui Mainnet DeepBook v3 PTB Flashloan Mechanics

## Zero-Capital Programmable Transaction Block Architecture

In Sui Move, flashloans utilize the **Hot Potato** pattern: a struct without `drop`, `copy`, or `store` abilities that can only be unpacked/consumed by a matching repayment function within the exact same Programmable Transaction Block (PTB).

```
                      +---------------------------------------+
                      |         DeepBook v3 Pool              |
                      |  borrow_flashloan_base(50 SUI)        |
                      +-------------------+-------------------+
                                          |
                        [Borrowed Coin]   |  [Loan Receipt (Hot Potato)]
                                          v
                      +---------------------------------------+
                      |           Cetus / DipCoin             |
                      |   Swap: 50 SUI -> 41.57 USDC          |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |          Bluefin / Cetus_Tide         |
                      |   Swap: 41.57 USDC -> 50.05 SUI       |
                      +-------------------+-------------------+
                                          |
                                          v
                      +---------------------------------------+
                      |               splitCoins              |
                      |   Exact Debt: 50 SUI                  |
                      |   Net Profit: 0.05 SUI                |
                      +---------+-------------------+---------+
                                |                   |
                 [Repayment]    |                   |  [Net Profit]
                                v                   v
        +-------------------------------+   +-------------------------------+
        |        DeepBook v3 Pool       |   |       Operator Treasury       |
        | return_flashloan_base(receipt)|   |  transferObjects([profitCoin])|
        +-------------------------------+   +-------------------------------+
```

## Key Technical Details
1. **Zero Flashloan Fees:** DeepBook v3 does not charge a fee for flash borrowing, unlike Aave v3 (5 bps on Arbitrum) or Balancer (0 bps).
2. **Move Safety Invariants:**
   - DeepBook strictly enforces that the repayment coin must match the borrowed quantity exactly; passing an excess balance causes a Move abort.
   - The engine splits the exact loan principal via `tx.splitCoins(returnSuiCoin, [tx.pure.u64(borrowSuiUnits)])`, ensuring clean repayment.
3. **HTTP/2 gRPC Transport:**
   - Mysten Labs deprecated JSON-RPC on public fullnodes.
   - The engine uses `SuiGrpcClient` (`@mysten/sui/grpc`) over HTTP/2, achieving <60 ms query latencies.
