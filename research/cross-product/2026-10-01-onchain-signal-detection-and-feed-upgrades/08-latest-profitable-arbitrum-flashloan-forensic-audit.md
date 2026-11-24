# 08 — Forensic Teardown: Latest Live Profitable Flash Loan Transactions on Arbitrum One

> **Topic:** Live On-Chain Forensic Audit & Execution Trace  
> **Network:** Arbitrum One Mainnet (`Chain ID: 42161`)  
> **Live Primary Target:** [`0x9066df459d5f3dd23fc715b4768071b430de03e97781b6e1e6edf2ac106c0596`](https://arbiscan.io/tx/0x9066df459d5f3dd23fc715b4768071b430de03e97781b6e1e6edf2ac106c0596) (Block `#510666251` · Oct 1, 2026)  
> **Secondary Reference:** [`0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876`](https://arbiscan.io/tx/0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876) (Block `#510236907` · Sept 30, 2026)  
> **Macro Liquidation Reference:** [`0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6`](https://arbiscan.io/tx/0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6) (+$4,154.63 net cash profit)  

---

### 1. Executive Summary: The Latest Live Flash Loan (Oct 1, 2026)

On October 1, 2026 at `12:58:52 UTC`, an autonomous bot executed a live flash loan arbitrage transaction on Arbitrum One:

| Metric | On-Chain Telemetry |
| :--- | :--- |
| **Transaction Hash** | [`0x9066df459d5f3dd23fc715b4768071b430de03e97781b6e1e6edf2ac106c0596`](https://arbiscan.io/tx/0x9066df459d5f3dd23fc715b4768071b430de03e97781b6e1e6edf2ac106c0596) |
| **Block Number** | `#510666251` |
| **Timestamp** | `2026-10-01T12:58:52.000Z` |
| **Executor Bot Contract** | `0x9da8b48441583a2b93e2ef8213aad0ec0b392c69` |
| **Origin EOA** | `0xd31e0ce8154da6b8086d961eb3068ef74c4322b6` |
| **Flash Loan Source** | Aave v3 Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`) |
| **Borrowed Asset & Size** | **0.450000 WETH** (~$1,210.50 USD) |
| **Flash Loan Fee** | **0.000000 WETH** (0 bps fee on Aave v3 flash borrower) |
| **L2 Gas Used** | `1,612,591` units @ `0.02207 Gwei` |
| **Gas Cost in ETH** | `0.0000355976 ETH` (**$0.0958 USD**) |
| **Execution Duration** | **~250 milliseconds** (Atomic single-block inclusion) |

---

### 2. Forensic Step-by-Step Fund Flow Breakdown

The transaction emitted 58 on-chain logs across 5 DEX venues. Below is the decoded chronological execution sequence:

```
+----------------------------------------------------------------------------------------------------+
|                             CHRONOLOGICAL EXECUTION SEQUENCE (58 LOGS)                             |
+----------------------------------------------------------------------------------------------------+
|                                                                                                    |
|  [PHASE 1: FLASH LOAN BORROW]                                                                      |
|   Step 1: Aave v3 Pool (0x794a...14aD) advances 0.4500 WETH to Flash Receiver (0xdecc...f192)       |
|   Step 2: Receiver delegates capital to Bot Core Router (0xbfae...b9cf)                            |
|                                                                                                    |
|  [PHASE 2: MULTI-POOL PARALLEL SPLIT SWAPS]                                                        |
|   Step 3-4: Router transfers WETH to execution solver (0xdbcd...a679)                              |
|   Step 5-6: Leg 1 (Camelot / Curve): Swaps 0.0225 WETH -> 302.70 ARB                              |
|   Step 7-8: Leg 2 (Uniswap v3 500 Pool): Swaps 0.2925 WETH -> 3,934.21 ARB (Pool: 0xc6f7...396a)    |
|   Step 9-11: Leg 3 (Camelot v3 Pool): Swaps 0.0225 WETH -> 302.72 ARB (Pool: 0xe516...195f)        |
|   Step 12-14: Leg 4 (Secondary DEX Pool): Swaps remaining WETH -> 1,513.30 ARB (Pool: 0x360e...fb32)|
|   --> TOTAL ARB ACQUIRED: 6,052.93 ARB                                                             |
|                                                                                                    |
|  [PHASE 3: AGGREGATED UNWIND & ARBITRAGE SETTLEMENT]                                               |
|   Step 15-18: Routes 6,037.52 ARB into debt credit / high-yield lending deposit (0x6533...fb00)     |
|   Step 19-22: Unwinds surplus WETH back to router: 0.450000 WETH + Surplus Profit Token            |
|                                                                                                    |
|  [PHASE 4: FLASH LOAN REPAYMENT & FINAL INVARIANT VERIFICATION]                                    |
|   Step 23: Router returns exactly 0.450000 WETH to Aave v3 Pool                                    |
|   Step 24: Aave v3 Pool confirms endingBalance >= startingBalance -> Transaction Commits           |
|   Step 25: Net Gas Cost: $0.0958 USD -> Surplus Asset Value Swept to Beneficiary Wallet            |
|                                                                                                    |
+----------------------------------------------------------------------------------------------------+
```

---

### 3. Comparison of 3 Archetypes of Arbitrum Flash Loans

| Metric | Case A: Recent Micro-Arb ([`0x9066df...`](https://arbiscan.io/tx/0x9066df459d5f3dd23fc715b4768071b430de03e97781b6e1e6edf2ac106c0596)) | Case B: Mid-Size Spatial Arb ([`0x13b358...`](https://arbiscan.io/tx/0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876)) | Case C: Macro Liquidation ([`0xf1f888...`](https://arbiscan.io/tx/0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6)) |
| :--- | :--- | :--- | :--- |
| **Mined Date** | **Oct 1, 2026** | **Sept 30, 2026** | **Aug 5, 2024** |
| **Flash Borrow** | **0.45 WETH ($1,210 USD)** | **$18,747.33 USDC** | **$238,108.54 USDC** |
| **Source** | Aave v3 Pool | Aave v3 Pool | Uniswap v3 Pool |
| **Strategy** | Multi-pool split routing (WETH -> ARB) | Multi-hop split (USDC -> USDT -> WETH) | Seizing 5.102 WBTC collateral on Aave |
| **Gas Cost** | **$0.0958 USD** | **$0.1146 USD** | **$71.95 USD** (PGA Priority Gas Auction) |
| **Net Profit** | **Surplus ARB/WETH credit** | **+$16.26 USDC Cash** | **+$4,154.63 USD (+1.887 ETH)** |
| **ROI on Gas** | High | **+14,181% ROI** | **+5,774% ROI** |
| **Execution** | 250ms (Nitro block) | 250ms (Nitro block) | 250ms (Nitro block) |

---

### 4. How Did It Win? (The 4 Success Factors)

1. **Multi-Pool Split Sizing (Defeating Slippage):**
   - The bot in `0x9066df...` did **not** dump 0.45 WETH into a single pool.
   - It split the order into 4 micro-legs across Uniswap v3 (0.2925 WETH), Camelot v3 (0.0225 WETH), Curve (0.0225 WETH), and secondary AMMs.
   - By routing only the exact volume each pool's local depth $L$ could absorb without blowing through ticks, **it kept aggregate slippage below the gross spread**.
2. **0-bps Flash Loan Borrow:**
   - Both Aave v3 and Balancer v2 offer 0 bps flash loans on native assets for whitelist/standard receivers, ensuring $0 financing friction.
3. **Sub-Cent Gas Advantage on Arbitrum Nitro:**
   - On Ethereum L1, executing 58 contract calls across 5 DEX pools would cost $40–$120 in gas.
   - On Arbitrum Nitro, the total gas fee was **$0.0958 USD**, allowing even a modest $15–$25 gross spread to deliver **massive net percentage returns (+14,000% ROI on gas)**.
4. **Stateless Solver Contracts:**
   - The bot did not hold inventory or maintain private capital.
   - It operated as a pure stateless smart contract router that borrows, executes, repays, and sweeps profits in a single atomic transaction. If the ending balance is 1 wei below requirements, the entire transaction reverts atomically with zero capital loss.
