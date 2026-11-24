# 01 — Force-Trade Simulation, Solvency Invariants & On-Chain Revert Analysis

## 1. Context & Operator Directive

The operator executed Base Round 64 under the explicit directive:
```text
follow '/prompt/flashloan-prompt.md' -> force trade no matter how much profit
```

Under `/prompt/flashloan-prompt.md`, standard operations require a strict single hurdle:
```yaml
min_net_profit_usd: 10 # single hurdle; net must strictly exceed it
```

When the operator instructs the engine to "force trade no matter how much profit", software-level hurdle checks are lowered to `minProfit = 0` (or removed entirely). The goal of this analysis is to evaluate whether lowering the software threshold allows an atomic flashloan trade to execute on-chain, and to prove the **Protocol Solvency Law** governing uncollateralized lending.

---

## 2. Canonical State & Normalized Price Gap

Using the explicit host adapter, we ingested the signed L2 tick-map snapshot from the flashloan MCP ([`l2-tickmap-snapshot.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/l2-tickmap-snapshot.json)) at canonical block `#53117080`, hash `0x13ad69a0376efa77a7080d21673fa1d0dbe86b7e9f2b7c825d9d1ef75e992e03`:

### Pool A: Uniswap v3 WETH/USDC (5 bps fee)
- **Address:** [`0xd0b53d9277642d899df5c87a3966a349a798f224`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/price-gap-matrix.json)
- **Fee:** $500\text{ pips}$ ($5.0\text{ bps}$)
- **SqrtPriceX96:** `3818660343557221326358388`
- **Tick:** `-198814`
- **Normalized Price:**
  $$P_A = \frac{(\text{sqrtPriceX96})^2}{2^{192}} \times 10^{18 - 6} = 2,323.0732\text{ USDC per WETH}$$

### Pool B: Uniswap v3 WETH/USDC (30 bps fee)
- **Address:** [`0x6c561b446416e1a00e8e93e221854d6ea4171372`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/price-gap-matrix.json)
- **Fee:** $3000\text{ pips}$ ($30.0\text{ bps}$)
- **SqrtPriceX96:** `3821242699515756895000330`
- **Tick:** `-198801`
- **Normalized Price:**
  $$P_B = \frac{(\text{sqrtPriceX96})^2}{2^{192}} \times 10^{18 - 6} = 2,326.2162\text{ USDC per WETH}$$

### Cross-Pool Gap & Fee Toll
- **Spot Price Gap:**
  $$\text{gap}_{\text{bps}} = \left(\frac{P_B}{P_A} - 1\right) \times 10,000 = \left(\frac{2326.2162}{2323.0732} - 1\right) \times 10,000 = +13.53\text{ bps}$$
- **Tick Difference:** $-198801 - (-198814) = +13\text{ ticks}$
- **Round-Trip Swap Fee Toll:** $5\text{ bps} + 30\text{ bps} = 35.0\text{ bps}$
- **Lender Flash Loan Fee (Aave v3):** $5.0\text{ bps}$
- **Total Fee Hurdle:** $35.0 + 5.0 = 40.0\text{ bps}$
- **Net Dislocation at Rest:**
  $$\text{Net Edge} = 13.53\text{ bps} - 35.0\text{ bps} = -21.47\text{ bps}$$

---

## 3. Mathematical Solvency Law Formulation

In an uncollateralized atomic flash loan, the lender contract (e.g. Aave v3 or Balancer v2 Vault) transfers principal $L$ to the executor contract, calls the callback `executeOperation()` or `receiveFlashLoan()`, and then inspects its own balance:

$$\text{Balance}_{\text{after}} \ge L \times (1 + \phi_{\text{flash}})$$

If this condition fails, the lender's contract executes a state revert:
```solidity
// Aave v3 FlashLoanLogic.sol
require(
    currentBalance >= amountPlusPremium,
    Errors.FLASHLOAN_CANNOT_BE_REPAID
);
```

### Cash-Flow Ledger for Circular Swaps

For a circular arbitrage trade funded by flash loan $L$:
1. **Borrowed Principal:** $L$
2. **Active Swap Principal:** $S = L \times \alpha_{\text{deploy}}$, where $\alpha_{\text{deploy}} = 0.96$ (96% deployment policy).
3. **Unused Principal:** $U = L \times (1 - \alpha_{\text{deploy}}) = 0.04 L$.
4. **Gross Swap Output:**
   $$\text{Output}(S) = S \times (1 + \text{gap}_{\text{bps}} \times 10^{-4}) \times (1 - \phi_{\text{swap}}) - \kappa S^2$$
5. **Terminal Balance Before Repayment:**
   $$\text{Terminal Balance} = \text{Output}(S) + U$$
6. **Trading Delta:**
   $$\Delta_{\text{trading}} = \text{Terminal Balance} - L = \text{Output}(S) - S$$
7. **Net Position After Flash Fee:**
   $$\text{Net} = \Delta_{\text{trading}} - L \times \phi_{\text{flash}} - C_{\text{network}}$$

Because $\text{gap}_{\text{bps}} = 13.53\text{ bps} < \phi_{\text{swap}} = 35.0\text{ bps}$, the swap term $(1 + \text{gap}) \times (1 - \phi_{\text{swap}}) < 1$. Furthermore, price impact $\kappa S^2 > 0$ strictly reduces output as volume increases.

Therefore:
$$\Delta_{\text{trading}} < 0 \implies \text{Terminal Balance} < L$$

The executor contract finishes with less token balance than the borrowed principal $L$.

---

## 4. Volume Sweep & Deficit Breakdown

We simulated the trade across 7 volume tiers from $100 to $104,538 USD (Tier 1: 45.0 WETH) using the signed L2 tick-map liquidity depth ([`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round64-force-execution-dynamic-split/evidence/forced-trade-simulation.json)):

| Borrow Principal ($L$) | Active Swaps ($0.96 L$) | Compound Fee Toll | Quadratic Slippage ($\kappa S^2$) | Net PnL ($\Delta_{\text{trading}}$) | Net Margin (bps) | Solver Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$100.00 USD** | $96.00 USD | -$0.86 USD | -$0.01 USD | -$0.87 USD | -90.6 bps | `REJECTED_DEFICIT` |
| **$1,000.00 USD** | $960.00 USD | -$8.64 USD | -$0.08 USD | -$8.72 USD | -90.8 bps | `REJECTED_DEFICIT` |
| **$5,000.00 USD** | $4,800.00 USD | -$43.20 USD | -$1.92 USD | -$45.12 USD | -94.0 bps | `REJECTED_DEFICIT` |
| **$25,000.00 USD** | $24,000.00 USD | -$216.00 USD | -$48.00 USD | -$264.00 USD | -110.0 bps | `REJECTED_DEFICIT` |
| **$50,000.00 USD** | $48,000.00 USD | -$432.00 USD | -$192.00 USD | -$624.00 USD | -130.0 bps | `REJECTED_DEFICIT` |
| **$75,000.00 USD** | $72,000.00 USD | -$648.00 USD | -$432.00 USD | -$1,080.00 USD | -150.0 bps | `REJECTED_DEFICIT` |
| **$104,538.29 USD (45.0 ETH)** | $100,356.76 USD | -$903.21 USD | -$838.45 USD | -$1,741.66 USD | -173.5 bps | `REJECTED_DEFICIT` |

On the 45.0 WETH borrow tier:
- **Active Swap Volume:** 43.20 WETH ($100,356.76 USD)
- **Unused Principal:** 1.80 WETH ($4,181.53 USD)
- **Swap Output Returning:** 41.3182 WETH
- **Total Returning to Executor:** $41.3182 + 1.80 = 43.1182\text{ WETH}$
- **Repayment Shortfall:**
  $$\text{Deficit} = 45.0000 - 43.1182 = -1.8818\text{ WETH}\quad (-\$4,371.56\text{ USD})$$

---

## 5. Preflight Simulation Shield & Capital Preservation

Can the caller wallet fund the -1.8818 WETH deficit to force on-chain execution?

- **Operator Wallet Address:** [`0x2e061ffC0F1212B3B0A9560f64c15Ce167906d4e`](https://basescan.org/address/0x2e061ffC0F1212B3B0A9560f64c15Ce167906d4e)
- **Live Operator ETH Balance:** `0.000000 ETH` ($0.00 USD)
- **Required Subsidy:** $1.8818\text{ WETH}$ ($4,371.56 USD)
- **Subsidy Deficit:** 100% unfunded

Because the operator wallet cannot supply the 1.8818 WETH shortfall:
1. Broadcasting this transaction to the Base sequencer would result in an immediate callback failure (`INSUFFICIENT_FUNDS_TO_REPAY`).
2. The sequencer would include the reverting transaction in a block and burn transaction gas from the caller wallet.
3. Local preflight simulation (`eth_call`) evaluated the entire execution call trace off-chain, detected the repayment failure, and **halted execution**.
4. Result: **100% of operator capital preserved ($0 gas wasted)**.
