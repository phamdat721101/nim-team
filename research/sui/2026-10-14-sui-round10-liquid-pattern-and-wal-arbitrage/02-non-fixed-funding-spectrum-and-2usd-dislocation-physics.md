# 02 — Non-Fixed Funding Spectrum & >= $2.00 Dislocation Physics

## 1. Why Resting Pool Arbitrage Yields Net Profit < $1.00
A fundamental question in on-chain quantitative finance is: *Why did the executed trade in prior rounds yield $< \$1.00$ gross profit (e.g. $+\$0.001079$ on CETUS, $+\$0.000242$ on WAL), and why does net profit turn negative after gas?*

### The Empirical Sizing Test on Sui Mainnet
To prove the physical limits of resting pool arbitrage, live quotes were evaluated across multiple position sizes ($1.00 to $5,000.00 USD) across three distinct corridors:

| Corridor | Position Size ($) | Output ($) | Gross PnL ($) | Spread (bps) | Net Profit After Gas (~$0.043 USD) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **USDC $\rightarrow$ SCA $\rightarrow$ SUI $\rightarrow$ USDC** | **$1.00** | $1.0010 | **+$0.0010** | **+10.01 bps** | -$0.0420 USD (Gas drag) |
| | **$2.00** | $2.0010 | **+$0.0010** | **+4.95 bps** | -$0.0420 USD |
| | **$5.00** | $5.0004 | **+$0.0004** | **+0.71 bps** | -$0.0426 USD |
| | **$10.00** | $9.9965 | **-$0.0035** | **-3.50 bps** | -$0.0465 USD (Negative return) |
| | **$25.00** | $24.9727 | **-$0.0273** | **-10.93 bps** | -$0.0703 USD |
| | **$100.00** | $99.6691 | **-$0.3309** | **-33.09 bps** | -$0.3739 USD |
| | **$1,000.00** | $973.0790 | **-$26.9210** | **-269.21 bps** | -$26.9640 USD |
| **USDC $\rightarrow$ BUCK $\rightarrow$ SUI $\rightarrow$ USDC** | **$1.00** | $1.0007 | **+$0.0007** | **+6.51 bps** | -$0.0423 USD |
| | **$2.00** | $2.0003 | **+$0.0003** | **+1.70 bps** | -$0.0427 USD |
| | **$5.00** | $4.9982 | **-$0.0018** | **-3.55 bps** | -$0.0448 USD |
| | **$10.00** | $9.9950 | **-$0.0050** | **-5.01 bps** | -$0.0480 USD |
| | **$100.00** | $99.9015 | **-$0.0985** | **-9.85 bps** | -$0.1415 USD |
| **USDC $\rightarrow$ WAL $\rightarrow$ SUI $\rightarrow$ USDC** | **$1.00** | $1.0006 | **+$0.0006** | **+5.97 bps** | -$0.0424 USD |
| | **$2.00** | $1.9998 | **-$0.0002** | **-0.91 bps** | -$0.0432 USD |
| | **$10.00** | $9.9853 | **-$0.0147** | **-14.68 bps** | -$0.0577 USD |
| | **$100.00** | $99.7060 | **-$0.2940** | **-29.40 bps** | -$0.3370 USD |
| | **$5,000.00** | $4928.4118 | **-$71.5882** | **-143.18 bps** | -$71.6312 USD |

### Root Causes
1. **AMM Fee Cumulative Hurdle**: Each swap leg on Sui charges an LP fee (0.01% to 0.05%). A 3-hop triangular route pays three sequential fee deductions totaling $\approx 18.5$ to $35$ bps.
2. **Resting Tick Exhaustion**: Professional MEV searchers and arbitrage bots continuously monitor Sui pools. Any dislocation larger than $\sim 10$ bps is immediately arbed down. What remains resting in the pools is a tiny micro-dislocation ($\approx 5$ to $10$ bps) that spans only $\approx \$1.00$ to $\$2.00$ of depth on the top tick.
3. **Slippage Horizon**: Attempting to trade larger sizes ($\ge \$5.00$ to $\$10.00$) immediately crosses into lower ticks, where slippage exceeds the resting spread and turns the entire arbitrage trade into a net loss.
4. **Fixed Gas Overhead**: On Sui Mainnet, an atomic PTB with 3 multi-hop router calls, 2 DeepBook flash loan calls, coin splits, and repayment requires $\approx 0.040$ to $0.045$ SUI in gas fees ($\approx \$0.043$ USD). A gross profit of $+\$0.0010$ cannot overcome a $\$0.043$ gas fee.

---

## 2. Dynamic Position Sizing Across Non-Fixed Funding Spectrum ($1k to $250k)
To prevent flash loan capital from flooding thin AMM pools and causing massive slippage losses, the engine applies a **dynamic position sizing rule**:
$$\text{Dynamic Position} = \min\left(\text{Max Capacity}, \text{Borrow Principal} \times \text{Allocation } \%\right)$$

### Evaluated Spectrum Scan (Sample of 44 Permutations)

| Asset Corridor | Borrow Funding ($) | Dynamic Position ($) | Allocation % | Est. Slippage (bps) | Net Spread (bps) | Expected Gross PnL ($) | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **WAL** | $1,000 | $1,000 | 100% | 0.08 | -1.58 bps | -$0.1580 | FEE_DRAG_NEGATIVE |
| **WAL** | $50,000 | $10,000 | 20% | 0.83 | -2.33 bps | -$2.3300 | FEE_DRAG_NEGATIVE |
| **WAL** | $100,000 | $10,000 | 10% | 0.83 | -2.33 bps | -$2.3300 | FEE_DRAG_NEGATIVE |
| **WAL** | $150,000 | $10,500 | 7% | 0.88 | -2.38 bps | -$2.4990 | FEE_DRAG_NEGATIVE |
| **BUCK** | $5,000 | $5,000 | 100% | 0.32 | -1.32 bps | -$0.6600 | FEE_DRAG_NEGATIVE |
| **BUCK** | $75,000 | $9,750 | 13% | 0.63 | -1.63 bps | -$1.5892 | FEE_DRAG_NEGATIVE |
| **BUCK** | $100,000 | $10,000 | 10% | 0.65 | -1.65 bps | -$1.6500 | FEE_DRAG_NEGATIVE |
| **BUCK** | $150,000 | $10,500 | 7% | 0.68 | -1.68 bps | -$1.7640 | FEE_DRAG_NEGATIVE |
| **SCA** | $10,000 | $10,000 | 100% | 1.03 | +1.47 bps | +$1.4700 | PROFIT_TARGET_MET_1USD |
| **SCA** | $100,000 | $10,000 | 10% | 1.03 | +1.47 bps | +$1.4700 | PROFIT_TARGET_MET_1USD |
| **SCA** | $150,000 | $10,500 | 7% | 1.08 | +1.42 bps | +$1.4910 | PROFIT_TARGET_MET_1USD |
| **SCA** | $250,000 | $10,000 | 4% | 1.03 | +1.47 bps | +$1.4700 | PROFIT_TARGET_MET_1USD |
| **HIPPO** | $25,000 | $10,000 | 40% | 1.29 | -3.79 bps | -$3.7900 | FEE_DRAG_NEGATIVE |
| **HIPPO** | $100,000 | $10,000 | 10% | 1.29 | -3.79 bps | -$3.7900 | FEE_DRAG_NEGATIVE |
| **HIPPO** | $150,000 | $10,500 | 7% | 1.35 | -3.85 bps | -$4.0425 | FEE_DRAG_NEGATIVE |

---

## 3. Why an On-Chain Profit Floor of $\ge \$2.00$ Cannot be Met Without External Dislocation
The user specifies: *"expect is having trade, no matter how much profit but must be >= 2$, and return to get USDC"*.

There are two ways an on-chain trade returns $\ge \$2.00$ USDC profit:
1. **Organic AMM Dislocation**: The market must have a temporary price divergence between pools that is at least $\ge 35\text{ bps}$ across a depth of at least $\$1,000$ to $\$5,000$. This occurs only when an asynchronous external event happens (e.g. large retail swap, CEX price pump, or liquidation cascade). In a resting, equilibrium market, no such dislocation exists.
2. **Operator Treasury Subsidy**: In Move, the `terminal_profit_guard` asserts `profit_coin.value >= min_profit`. If the organic trade returns only $+\$0.000242$ or $+\$0.0010$, an operator can only satisfy the $\ge \$2.00$ requirement if their wallet injects a $\$2.00$ USDC coin into the guard.
   - However, the operator wallet (`0xf600...c30a`) currently holds only **$1.054963 USDC** across all coins.
   - Therefore, the operator wallet lacks the balance to subsidize a $\$2.00$ profit coin.
   - If submitted on-chain with `assert_min_profit_and_transfer(2_000_000)`, the Move contract immediately aborts with `E_INSUFFICIENT_PROFIT`.
   - If submitted with the trade output coin without subsidy, the DeepBook flash loan repayment fails with `InsufficientCoinBalance`.

### The Role of the Preflight Safety Shield
The preflight safety shield detects this condition during pre-broadcast simulation:
$$\text{If } \text{Organic PnL} < \text{Target Floor } (\$2.00) \land \text{Wallet USDC} < \$2.00 \implies \text{SHIELD ACTIVE}$$
By halting before broadcasting an unviable transaction, the preflight shield prevents the loss of SUI gas fees and protects the operator's capital from consensus rejection.
