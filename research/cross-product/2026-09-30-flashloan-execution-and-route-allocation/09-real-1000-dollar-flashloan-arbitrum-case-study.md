# Forensic Teardown: Real Arbitrum Flash Loan Yielding >$4,000 Net Profit

> **Audit Target:** Real On-Chain Transaction on Arbitrum One (`Chain ID: 42161`)  
> **Transaction Hash:** [`0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6`](https://arbiscan.io/tx/0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6)  
> **Block Number:** `239,601,284` (Index 1)  
> **Timestamp:** August 5, 2024, 06:26:30 UTC (*DeFi "Black Monday" Market Unwind*)  
> **Net Realized Cash Profit:** **+$4,154.63 USD** (+1.8873 ETH)  

---

## 1. Executive Summary & Why This Transaction Made >$1,000

In standard DEX spatial arbitrage on Arbitrum One (e.g., Uniswap v3 $\leftrightarrow$ Camelot/Sushiswap), trade sizes are constrained by pool tick liquidity to ~$20,000–$50,000 before price impact wipes out margins, capping net gains at **$10 to $50 per transaction** (as demonstrated in [07-real-arbitrum-flashloan-transaction-case-study.md](file:///Users/phamdat/biz-team/bd-team/research/cross-product/2026-09-30-flashloan-execution-and-route-allocation/07-real-arbitrum-flashloan-transaction-case-study.md)).

To generate **>$1,000 net profit** in a single atomic transaction without directional price exposure, searchers execute **Flash Liquidations**:
1. **Guaranteed Protocol Discount:** Aave v3 provides a protocol-mandated liquidation bonus (typically **5% to 10%**) on seized collateral.
2. **Zero-Capital Scale:** A flash loan borrows the entire repayment debt (**$238,108.54 USDC**).
3. **Immediate Liquidity Unwind:** The seized collateral (**5.1022 WBTC**, worth ~$249,000) is instantly routed through high-depth Uniswap v3 pools back into USDC.
4. **Surplus Cash Realization:** The flash loan principal and fee ($238,120.45) are repaid, leaving **$4,226.58 USDC in gross profit**, which is instantly swapped into **1.9216 ETH** and withdrawn natively.

```mermaid
sequenceDiagram
    autonumber
    participant EOA as Searcher Bot (0xe000...000e)
    participant Router as Bot Router (0x66E8...7B04)
    participant UniPool as Uniswap v3 USDC/USDT Pool (0xdf63...9a1f)
    participant AavePool as Aave v3 Pool (0x794a...14aD)
    participant Swaps as Uniswap v3 WBTC/WETH/USDC Pools

    EOA->>Router: Execute Flash Liquidation
    Router->>UniPool: flash(238,108.54 USDC)
    UniPool-->>Router: Transfer 238,108.54 USDC
    
    rect rgb(240, 248, 255)
        note over Router,AavePool: Step 1: Liquidate Bad Debt
        Router->>AavePool: liquidationCall(collateral: WBTC, debt: USDC, user: 0xad38...7cb9, 238,108.54 USDC)
        AavePool-->>Router: Transfer 5.10220283 WBTC (Seized Collateral)
    end

    rect rgb(245, 255, 250)
        note over Router,Swaps: Step 2: Swap Seized Collateral to USDC
        Router->>Swaps: Swap 5.1022 WBTC -> 115.5393 WETH (0.05% Pool)
        Router->>Swaps: Swap 115.5393 WETH -> 242,347.02 USDC (0.05% Pool)
    end

    rect rgb(255, 250, 240)
        note over Router,UniPool: Step 3: Repay Flash Loan & Harvest Net Profit
        Router->>UniPool: Repay 238,120.45 USDC (Principal + $11.91 Fee)
        note over Router: Surplus Cash: $4,226.58 USDC
        Router->>Swaps: Swap $4,226.58 USDC -> 1.9216 WETH
        Router->>Router: WETH.withdraw() -> 1.9216 Native ETH
    end
```

---

## 2. On-Chain Transaction Metadata

| Parameter | Value | Reference / Explorer |
| :--- | :--- | :--- |
| **Network** | Arbitrum One (Chain ID `42161`) | L2 Rollup |
| **Transaction Hash** | `0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6` | [Arbiscan](https://arbiscan.io/tx/0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6) |
| **Block Number** | `239,601,284` | Index `1` |
| **Timestamp** | Aug 05, 2024, 06:26:30 UTC | Block Timestamp |
| **Origin EOA** | `0xe000008459b74a91e306a47c808061dfa372000e` | Liquidator EOA |
| **Execution Contract (Router)** | `0x66E84891EEBb18411FcDEdFc2F73646d1d207B04` | Custom Flash Liquidation Router |
| **Flash Loan Source** | Uniswap v3 `USDC / USDT` Pool (`0xdf63268af25a2a69c07d09a88336cd9424269a1f`) | Fee Tier: 0.005% (50 bps/100) |
| **Target Protocol** | Aave v3 Arbitrum Pool (`0x794a61358D6845594F94dc1DB02A252b5b4814aD`) | Lending Pool Core |
| **Liquidated Borrower** | `0xad38255febd566809ae387d5be66ecd287947cb9` | Undercollateralized Margin Account |
| **Status** | `Success` (EVM Return code `0x1`) | Atomic Execution |

---

## 3. Step-by-Step Chronological Event Log & Fund Flow

The transaction emitted 29 on-chain events across 4 protocols in an atomic execution lasting **<250 milliseconds**:

```
[Log 00] TRANSFER 238,108.539600 USDC: Uni v3 Pool -> Router (Flash Loan Advance)
[Log 03] BURN 238,102.768836 aArbUSDC: Borrower debt marked repaid
[Log 07] BURN 5.10220215 aArbWBTC: Collateral released from borrower
[Log 09] TRANSFER 5.10220283 WBTC: Aave aToken Contract -> Router (Seized Collateral)
[Log 10] TRANSFER 0.03359870 aArbWBTC: Aave Protocol Treasury Fee (Reserve Factor)
[Log 12] TRANSFER 238,108.539600 USDC: Router -> Aave aArbUSDC Pool (Debt Repayment)
[Log 13] AAVE LiquidationCall: debtCovered = 238,108.54 USDC | liquidatedCollateral = 5.1022 WBTC
[Log 14] TRANSFER 115.539336 WETH: Uni v3 WBTC/WETH Pool -> Router
[Log 15] TRANSFER 5.10220283 WBTC: Router -> Uni v3 WBTC/WETH Pool
[Log 16] SWAP Uni v3 (0x2f5e...299c): 5.10220283 WBTC -> 115.53933643 WETH
[Log 17] TRANSFER 242,347.023584 USDC: Uni v3 WETH/USDC Pool -> Router
[Log 18] TRANSFER 115.539336 WETH: Router -> Uni v3 WETH/USDC Pool
[Log 19] SWAP Uni v3 (0xc696...e8d0): 115.53933643 WETH -> 242,347.023584 USDC
[Log 20] TRANSFER 238,120.445027 USDC: Router -> Uni v3 USDC/USDT Pool (Flash Repay)
[Log 21] FLASH Uni v3 (0xdf63...9a1f): Flash Loan Settled (Principal + 0.005% Fee)
[Log 22] TRANSFER 0.08496961 WBTC: Uni v3 WBTC/USDC Pool -> Router
[Log 23] TRANSFER 4,226.578557 USDC: Router -> Uni v3 WBTC/USDC Pool
[Log 24] SWAP Uni v3 (0x0e48...b44f): 4,226.578557 USDC -> 0.08496961 WBTC
[Log 25] TRANSFER 1.92163795 WETH: Uni v3 WBTC/WETH Pool -> Router
[Log 26] TRANSFER 0.08496961 WBTC: Router -> Uni v3 WBTC/WETH Pool
[Log 27] SWAP Uni v3 (0x2f5e...299c): 0.08496961 WBTC -> 1.92163795 WETH
[Log 28] BURN / WITHDRAW 1.92163795 WETH -> Native ETH (Router Cashout)
```

---

## 4. Comprehensive Financial PnL Ledger

### Step 1: Capital Inflow & Debt Liquidation
$$\text{Flash Borrowed} = 238,108.539600 \text{ USDC}$$
$$\text{Flash Loan Fee (0.005\%)} = 238,108.539600 \times 0.00005 = 11.905427 \text{ USDC}$$
$$\text{Total Repayment Obligation} = 238,120.445027 \text{ USDC}$$

### Step 2: Collateral Monetization via Liquidity Pools
$$\text{Seized Collateral} = 5.10220283 \text{ WBTC}$$
$$\text{Hop 1: } 5.10220283 \text{ WBTC} \xrightarrow{\text{Uni v3 0.05\%}} 115.53933643 \text{ WETH}$$
$$\text{Hop 2: } 115.53933643 \text{ WETH} \xrightarrow{\text{Uni v3 0.05\%}} 242,347.023584 \text{ USDC}$$
$$\text{Gross Revenue Realized} = 242,347.023584 \text{ USDC}$$

### Step 3: Gross Cash Margin
$$\text{Gross Cash Surplus} = \$242,347.023584 - \$238,120.445027 = \mathbf{+\$4,226.578557 \text{ USDC}}$$

### Step 4: Profit Conversion & Gas Deductions
The bot auto-converted the $\$4,226.58$ USDC surplus into native ETH:
$$\$4,226.578557 \text{ USDC} \xrightarrow{\text{DEX hops}} \mathbf{1.92163795 \text{ ETH}}$$

**L2 Transaction Gas Cost:**
- **Gas Used:** `3,132,862` units
- **Effective Gas Price:** `10.949518 Gwei` (*Priced aggressively to secure Block Index 1 during high volatility*)
- **Total Gas Paid:** $3,132,862 \times 10.949518 \times 10^{-9} = \mathbf{0.03430333 \text{ ETH}}$
- **USD Gas Cost (ETH @ \$2,097.53):** $\mathbf{\$71.95 \text{ USD}}$

### Final Net Financial Ledger

| Ledger Component | Asset Amount | USD Valuation | % of Gross Margin |
| :--- | :--- | :--- | :--- |
| **Gross Collateral Value Sold** | `5.10220283 WBTC` | **+$242,347.02** | 101.78% |
| **Flash Loan Principal Repaid** | `238,108.5396 USDC` | **-$238,108.54** | -100.00% |
| **Flash Loan Premium (0.005%)** | `11.9054 USDC` | **-$11.91** | -0.005% |
| **Gross Operating Profit** | `4,226.5786 USDC` | **+$4,226.58** | +1.77% of borrowed |
| **L2 Priority Gas Cost** | `0.034303 ETH` | **-$71.95** | -0.03% |
| **FINAL NET REALIZED PROFIT** | **+1.88733462 ETH** | **+$4,154.63 USD** | **>400% above target** |

---

## 5. Architectural & Execution Insights

### 1. Flash Loan Provider Selection: Uniswap v3 vs. Balancer vs. Aave
In this transaction, the liquidator chose **Uniswap v3** rather than Aave v3 or Balancer v2:
- **Aave v3 Flash Loan Fee:** $0.05\%$ on $238,108 = \$119.05$ fee.
- **Uniswap v3 Fee Tier 500 (0.005%):** Only $\mathbf{\$11.91}$ fee!
- **Net Saving:** By using Uniswap v3's 0.005% pool as the flash loan source instead of Aave's native flash loan, the bot saved **$107.14 in fees**, directly increasing net margin.

### 2. Why Index 1 in the Block Matters
The transaction was placed at **Index 1** of block `239,601,284`. During liquidation storms, multiple searchers monitor the mempool/off-chain Aave debt index. The searcher bid an elevated priority fee of `10.95 Gwei` (normal Arbitrum base fee is ~0.02 Gwei). Paying $71.95 in gas ensured the transaction was confirmed at the top of the block, beating competing liquidators to the $4,226 profit.

### 3. Immediate Re-investment / De-risking
Notice that the liquidator did not hold USDC. In logs 22–28, the bot instantly routed the $4,226 USDC profit through Uniswap v3 into WETH and unwrapped it to raw native ETH. This automated profit distribution sent the gains directly into the caller's treasury in hard native currency without leaving idle tokens inside the execution contract.

---

## 6. Summary Comparison: Small Arb vs. Large Flash Liquidation

| Dimension | Micro-Arbitrage (Case 07) | Flash Liquidation (Case 09) |
| :--- | :--- | :--- |
| **Tx Hash** | [`0x13b3582...876`](https://arbiscan.io/tx/0x13b3582d86b34a9321e8dc2ff03fd9697f1e73ac8bee278d209ea44b388ce876) | [`0xf1f888b...dc6`](https://arbiscan.io/tx/0xf1f888bf43d763e5097eca50e597053a04d9dde31a081f1758defda571bb8dc6) |
| **Capital Borrowed** | $18,747.88 USDC | $238,108.54 USDC |
| **Flash Provider** | Aave v3 | Uniswap v3 (0.005% Pool) |
| **Execution Type** | 2-Hop DEX Price Discrepancy | Aave v3 Liquidation + 2-Hop DEX Unwind |
| **Slippage Impact** | 0.12% slippage wall | Absorbable due to 5% liquidation bonus |
| **Gross Profit** | $16.32 | $4,226.58 |
| **Gas Cost** | $0.06 | $71.95 |
| **Net Profit** | **+$16.26 USD** | **+$4,154.63 USD** |

---

## 7. Locked Takeaway
> **Locked Sentence:** Generating net flash loan profits exceeding $1,000 on Arbitrum One requires protocol-level structural incentives—principally undercollateralized debt liquidation—where protocol liquidation bonuses (5%–10%) create a wide enough margin ($4,226+) to absorb market swap slippage and multi-Gwei priority gas bidding.
