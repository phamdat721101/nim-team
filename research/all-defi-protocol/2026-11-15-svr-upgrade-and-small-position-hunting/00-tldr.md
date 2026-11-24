# 00-TLDR: SVR Engine Upgrade & Small Position Liquidation Hunting

## 1. The Core Breakthrough

This briefing operationalizes the Chainlink SVR PRD ([docs/svr-prd.md](file:///Users/phamdat/biz-team/bd-team/docs/svr-prd.md)) alongside empirical forensics from our live tri-chain registry. Over the past 4 days, $35M+ in DeFi liquidations generated zero profit for our engine because **95% to 98.6% of liquidation volume ($33.8M) operates inside Chainlink SVR (Smart Value Recapture) `DualAggregator` feeds** on Base and Arbitrum. In these markets, price updates and liquidations are bundled atomically at transaction index 2 by Atlas private searchers.

Public mempool polling is structurally incapable of capturing SVR markets because the underwater condition only exists *inside* the private auction block. However, SVR is **not restricted to institutions**—the auction stream is completely permissionless, requires zero upfront capital via flashloans, and eliminates 100% of failed gas waste via private bundle inclusion rules.

Furthermore, forensic analysis of our 2,718-borrower registry reveals that institutional bots suffer from high hurdle rates and high priority fee overhead, systematically ignoring **540 retail positions in the $50–$2,500 debt bracket**. 178 of these on Base are currently hovering within 100 basis points of liquidation ($HF \le 1.01$).

```
                      ┌──────────────────────────────────────────────┐
                      │        TRI-CHAIN DEFI LIQUIDATION FLOW       │
                      └──────────────────────┬───────────────────────┘
                                             │
                      ┌──────────────────────┴───────────────────────┐
                      │                                              │
         ▼                                              ▼
┌─────────────────────────────────┐            ┌──────────────────────────────────┐
│    LANE 1: CHAINLINK SVR        │            │   LANE 2: SMALL POSITION HUNT    │
│    (Atlas / MEV-Share Private)  │            │   ($50 - $2,500 Retail Bracket)  │
├─────────────────────────────────┤            ├──────────────────────────────────┤
│ • 95-98.6% of Market Volume     │            │ • 540 Monitored Registry Loans   │
│ • DualAggregator Oracle Hints   │            │ • 178 Near-Line on Base (HF<1.01)│
│ • Sealed 2-Tx Backrun Bundles   │            │ • Ignored by Whale Searchers     │
│ • Bid: 80% Surplus to Coinbase  │            │ • Sub-Cent Base L2 Gas (~$0.02)  │
│ • Zero Gas Lost on Revert ($0)  │            │ • Multi-Borrower Batch Multicall │
│ • Target: $1,500 - $100k+ Loans │            │ • Target: $50 - $1,500 Loans     │
└────────────────┬────────────────┘            └────────────────┬─────────────────┘
                 │                                              │
                 └──────────────────────┬───────────────────────┘
                                        │
                                        ▼
                      ┌──────────────────────────────────┐
                      │   ATOMIC FLASHLOAN EXECUTOR      │
                      │   - Morpho Blue 0% Fee Flashloan │
                      │   - Aave v3 FlashLoanSimple      │
                      │   - Aero Universal Router CLAMM  │
                      │   - Net Profit to Treasury       │
                      └──────────────────────────────────┘
```

---

## 2. Concrete Unit Economics: The $1,500 Retail Loan

Under SVR on Base, a retail loan is liquidated with zero personal capital and zero downside risk:

| Parameter | Value | Formula / Source |
|---|---|---|
| **Collateral Deposited** | 0.88 WETH ($1,850.00) | Morpho Blue / Aave v3 Position |
| **Debt Outstanding** | 1,500.00 USDC | Borrowed Principal |
| **Liquidation Bonus** | 5.0% ($75.00) | Protocol Liquidation Incentive ($LLTV = 86\%$) |
| **Flashloan Principal** | 1,500.00 USDC | Morpho Blue Flashloan (0.00% fee) |
| **Gross Collateral Seized** | $1,575.00 USDC equiv | $Debt \times (1 + BonusRate)$ |
| **DEX Swap Fee & Slippage** | -$1.50 USDC | Aero Slipstream CLAMM (0.05% fee + 0.05% slip) |
| **Base L2 Execution Gas** | -$0.02 (0.00001 ETH) | Base Denim Canonical Block ($0.005\text{ gwei}$) |
| **Available Surplus** | **$73.48 USDC** | Gross Bonus - DEX Slippage - Base Gas |
| **SVR Auction Bid (80%)** | -$58.78 USDC equiv | Transferred to `block.coinbase` via bundle |
| **Net Take-Home Profit** | **+$14.70 USDC** | **Clean profit retained in wallet ($0 capital)** |

If another bot outbids our bundle with an 85% bid, our bundle is dropped before block inclusion. **Gas spent: $0.00.**

---

## 3. The Small Position Advantage & Batch Multicall

Why do institutional searchers leave $50–$2,500 positions unliquidated?

1. **High Priority Gas Sizing**: Institutional bots often bid 15–25 gwei priority fees ($0.75–$2.00) to compete for $100k whales. On a $150 loan with a $7.50 bonus, high gas destroys their margin.
2. **High Minimum Profit Filters**: Industrial MEV frameworks configure a $50 to $100 minimum profit floor, discarding smaller positions from simulation pipelines.
3. **Single-Target Inefficiency**: Liquidating small positions individually incurs redundant base transaction costs and separate DEX swap fees.

### The Batch Multicall Solution
By grouping 3 near-line borrowers in the same market (`yoUSD/USDC` on Base: `0xB5BbbD06` $841, `0x99917bCf` $561, `0xad307ac1` $162 = $1,564 total debt):
- **Flashloan Borrowed**: 1,564 USDC in a single loan.
- **Liquidations Executed**: 3 borrowers liquidated in one contract loop.
- **Collateral Swapped**: 1 combined DEX swap of seized `yoUSD` into `USDC`.
- **Combined Gross Bonus**: $78.20.
- **Total Transaction Cost**: ~$0.04 (single L2 transaction).
- **Net Profit**: **+$76.66** in a single block.

---

## 4. Immediate Action Roadmap

1. **Contract Upgrade**: Deploy `BaseSvrAndBatchLiquidationExecutor.sol` combining 0%-fee Morpho flashloans, Aave v3 `flashLoanSimple`, SVR `block.coinbase` transfers, and `executeBatchMorphoLiquidation`.
2. **Atlas / MEV-Share Stream Integration**: Connect WebSocket client to FastLane Atlas SVR event stream on Base and Arbitrum to ingest pending price update hints.
3. **Denim 200ms Leftover Scanner**: Trigger sub-block backrun scans on Base Denim block $N+1$ immediately following an SVR oracle update in block $N$ to capture retail leftovers ignored by whale searchers.
4. **Registry Expansion**: Lower Morpho and Aave indexing thresholds from $1,000 to $50, activating 540 retail positions into the active tick radar.
