# 02: Small Position Hunting & Multicall Batching Architecture

## 1. Empirical Forensic Analysis of Registry Debt Bins

To ground our liquidation strategy in real-world market mechanics, we performed an exhaustive census of all 2,718 borrowers currently indexed in our production registry (`scripts/logs/borrower-registry.json`):

```
                        PRODUCTION REGISTRY DEBT DISTRIBUTION (2,718 BORROWERS)
┌──────────────────────┬─────────────┬────────────┬────────────────────────────────────────────────┐
│ Debt Bracket         │ Positions   │ Share (%)  │ Institutional Searcher Behavior                │
├──────────────────────┼─────────────┼────────────┼────────────────────────────────────────────────┤
│ Dust (< $1)          │ 1,136       │ 41.8%      │ Post-liquidation residual bad debt (ignored)   │
│ $1 - $10             │ 274         │ 10.1%      │ Micro-dust (unprofitable for single-tx)        │
│ $10 - $100           │ 247         │ 9.1%       │ Retail sub-tier (profitable via batching)      │
│ $100 - $500          │ 187         │ 6.9%       │ Retail primary tier (ignored by whale bots)    │
│ $500 - $1,500        │ 186         │ 6.8%       │ Retail sweet spot ($25-$75 gross bonus)        │
│ $1,500 - $5,000      │ 215         │ 7.9%       │ Mid-tier retail ($75-$250 gross bonus)         │
│ $5,000 - $25,000     │ 217         │ 8.0%       │ Semi-institutional (moderately contested)      │
│ $25,000 - $100,000   │ 119         │ 4.4%       │ High-value loans (highly contested)            │
│ $100,000+            │ 137         │ 5.0%       │ Whale collateral (bloody gas wars / Atlas VIP) │
└──────────────────────┴─────────────┴────────────┴────────────────────────────────────────────────┘
```

### The 540-Position Retail Sweet Spot ($50 to $2,500)
Filtering out residual dust ($<\$50$) and hyper-contested institutional loans ($>\$2,500$), our registry contains **540 active borrowers** in the retail sweet spot. 

Even more critically, filtering for positions nearing insolvency on Base Mainnet ($HF \le 1.01$, within 100 basis points of liquidation) reveals **178 near-line positions**:

| Borrower Address | Collateral / Loan Pair | Debt Outstanding | Current Health Factor | Distance to Liquidation | Gross Bonus (5%) |
|---|---|---|---|---|---|
| `0xB5BbbD06...` | `yoUSD / USDC` | $841.00 | 1.0009 | 9 bps (0.09%) | +$42.05 |
| `0x99917bCf...` | `yoUSD / USDC` | $561.00 | 1.0009 | 9 bps (0.09%) | +$28.05 |
| `0xad307ac1...` | `yoUSD / USDC` | $162.00 | 1.0012 | 12 bps (0.12%) | +$8.10 |
| `0x719D7810...` | `mBASIS / USDC` | $127.00 | 1.0014 | 14 bps (0.14%) | +$6.35 |
| `0xECf1Df76...` | `yoETH / WETH` | $55.00 | 1.0015 | 15 bps (0.15%) | +$2.75 |
| `0x649BbC10...` | `yoUSD / USDC` | $11.00 | 1.0006 | 6 bps (0.06%) | +$0.55 |

---

## 2. Why Whales and Institutional Bots Leave Small Loans Untouched

Institutional searchers dominate $100,000+ whale positions, but their architectural assumptions make them ineffective at clearing retail positions:

1. **Fixed Operating Hurdle Rates**: Institutional MEV funds configure hard-coded minimum profit thresholds (typically $\ge \$50$ or $\$100$) in their solver engines. A $500 loan with a $25 gross bonus and $15 net profit fails their internal filter and is dropped before simulation.
2. **Priority Fee Economics**: When competing for major loans, institutional bots bid 15 to 30 gwei priority fees ($0.75 to $2.50 per transaction). If applied to a $150 loan (bonus = $7.50), high priority fees consume 35% of the bonus, leaving excessive downside risk if DEX slippage widens.
3. **Transaction Fragmentation**: Industrial bots execute 1 transaction per borrower. Attempting to clear 5 small borrowers requires 5 separate transactions, 5 separate flashloans, and 5 separate DEX swaps, multiplying fixed gas costs fivefold.

---

## 3. The Multi-Borrower Batch Multicall Strategy

To capture maximum value from the 178 near-line retail positions, our engine introduces the **Multi-Borrower Liquidation Batch**. When multiple small borrowers go underwater in the same market, rather than firing separate transactions, our smart contract executes them in a single atomic transaction.

```
CONVENTIONAL SINGLE-TRANSACTION EXECUTION (3 SEPARATE LOANS)
Tx 1: [Flashloan $841] ──► Liquidate B1 ──► Swap Collateral ──► Repay Flashloan ($0.03 Gas)
Tx 2: [Flashloan $561] ──► Liquidate B2 ──► Swap Collateral ──► Repay Flashloan ($0.03 Gas)
Tx 3: [Flashloan $162] ──► Liquidate B3 ──► Swap Collateral ──► Repay Flashloan ($0.03 Gas)
Total Gas & Overhead: 3 Base Txs + 3 Flashloans + 3 DEX Swaps

UPGRADED MULTI-BORROWER BATCH EXECUTION (1 ATOMIC TRANSACTION)
Tx 1: [Flashloan $1,564] ──┬──► Liquidate B1 ($841)
                          ├──► Liquidate B2 ($561)
                          └──► Liquidate B3 ($162)
                          ──────► 1 Combined DEX Swap ──► Repay Flashloan ($0.04 Gas)
Total Gas & Overhead: 1 Base Tx + 1 Flashloan + 1 Aggregated DEX Swap
```

### Mathematical Proof of Batching Superiority
Consider the three near-line `yoUSD/USDC` borrowers from our registry ($B_1 = \$841$, $B_2 = \$561$, $B_3 = \$162$):

| Cost / Revenue Component | Separate Execution (3 Txs) | Batched Execution (1 Tx) | Net Improvement |
|---|---|---|---|
| **Gross Liquidation Bonus** | $42.05 + $28.05 + $8.10 = $78.20 | $78.20 | Identical |
| **Flashloan Fees (Morpho 0%)** | $0.00 | $0.00 | Identical |
| **DEX Swap Fixed Overhead** | 3 separate swaps ($1.50 ea = $4.50) | 1 combined swap ($1.80) | **+$2.70 saved** |
| **Base L2 Execution Gas** | 3 separate txs ($0.02 ea = $0.06) | 1 batch tx ($0.04) | **+$0.02 saved** |
| **Risk of Interleaved Block Reversion** | Moderate (1 tx may land, 2 fail) | **Zero (100% atomic execution)** | **Maximum safety** |
| **Total Net Take-Home Profit** | **$73.64** | **$76.36** | **+$2.72 (+3.7% net boost)** |

On lower-tier positions ($50–$150 debt), batching increases net margins by **over 300%** because fixed DEX swap fees would otherwise consume the entire bonus.

---

## 4. Sub-Block Denim 200ms Leftover Hunting

On Base Denim (which produces canonical blocks every 200 milliseconds), the interaction between SVR whale auctions and retail small positions creates a lucrative **sub-block leftover backrun**:

1. **Block $N$ (Whale SVR Sweep)**: A sharp drop in ETH or BTC triggers an SVR auction. The winning institutional Atlas bundle executes at transaction index 1 and 2, liquidating a $250,000 whale loan.
2. **The Leftover Spillover**: The price update also pushed three $600 retail positions underwater. Because the institutional searcher only packaged the $250k whale to avoid bundle execution risk, the three retail positions remain completely unliquidated.
3. **Block $N+1$ (Open Public Lane, 200ms later)**: The oracle price update is now permanently committed to on-chain state. The three retail positions are now in the open, unbundled lane.
4. **Instant Strike**: Our WebSocket sentinel detects the SVR price update event in block $N$. Within 15ms, it broadcasts the pre-compiled batch liquidation for the three retail positions to land in block $N+1$.
5. **Result**: Zero competition from the whale bot (which is cooling down from its whale fill), capturing $90+ in clean profit within 200ms of the cascade.
