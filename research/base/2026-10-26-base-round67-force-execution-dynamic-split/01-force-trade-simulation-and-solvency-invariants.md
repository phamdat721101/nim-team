# 01 — Force-Trade Simulation, Trigger Barriers & Dual-Lender Solvency

## 1. Trigger Dislocation Deficit at Rest

Round 67 directly integrates the core finding formulated in today's daily intelligence report ([`flashloan-report-trigger-first-20261026`](file:///Users/phamdat/biz-team/bd-team/openx-flashloan/daily-reports/2026-10-26/04-learning-and-changed-state.md#L14)):
```text
On WETH/USDC 5+30 bp, break-even is a ~40-tick normalized cross-pool gap (Aave) or ~35 (zero-fee). 
The spot gap is 3–24 ticks. Only a >= $100k trigger sell opens it, and the optimal back-run is then $2k–$42k.
```

Using the signed canonical L2 tick-map snapshot at block `#53120934`, we compare resting state against the required trigger threshold:

| Parameter | Resting State Value | Required Break-Even Threshold | Deficit / Barrier |
| :--- | :--- | :--- | :--- |
| **Uniswap v3 5 bp Price** | $2,320.4889\text{ USDC/WETH}$ | Dynamic | — |
| **Uniswap v3 30 bp Price** | $2,326.1663\text{ USDC/WETH}$ | Dynamic | — |
| **Cross-Pool Tick Difference** | **+24 ticks** (`-198801 - (-198825)`) | **+40 ticks** | **-16 ticks deficit** |
| **Raw Spot Price Gap** | **+24.47 bps** | **+40.00 bps** | **-15.53 bps deficit** |
| **Swap Fee Toll (Round-Trip)**| **35.0 bps** ($5 + 30\text{ bps}$) | 35.0 bps | 0.0 bps |
| **Net Dislocation at Rest** | **-10.53 bps** (Before slippage) | $\ge 0.0\text{ bps}$ | **Negative Edge** |

### Why Rest-State Forcing Fails
At resting state, automated market maker pools are in mechanical equilibrium with negligible cross-tier spread (24 ticks). A circular flash swap must cross the 5 bp fee pool and the 30 bp fee pool, paying a combined $35\text{ bps}$ toll. Because $24.47\text{ bps} < 35.0\text{ bps}$, every dollar swapped loses at least $10.53\text{ bps}$ in fee friction, irrespective of volume or routing tranches.

---

## 2. Dual-Lender Solvency Invariance Proof

We analyzed whether switching from Aave v3 (5 bps fee) to Balancer v2 (0 bps fee) could resolve the repayment deficit under `minProfit = 0` ([`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/base/2026-10-26-base-round67-force-execution-dynamic-split/evidence/forced-trade-simulation.json)):

### Case A: Balancer v2 Vault (Zero Fee)
- **Flashloan Fee:** $0.0\text{ bps}$ ($0\text{ WETH}$)
- **Active Swap Principal:** $43.20\text{ WETH}$
- **Fee Friction (35 bps swaps):** $-0.3888\text{ WETH}$
- **Quadratic Slippage ($\kappa S^2$):** $-1.4930\text{ WETH}$
- **Retained Unused Principal (4%):** $+1.8000\text{ WETH}$
- **Swap Output Returning:** $41.3182\text{ WETH}$
- **Terminal Balance:** $41.3182 + 1.8000 = 43.1182\text{ WETH}$
- **Required Repayment:** $45.0000\text{ WETH}$
- **Repayment Shortfall:**
  $$\Delta_{\text{Balancer}} = 43.1182 - 45.0000 = -1.8818\text{ WETH}\quad (-\$4,366.70\text{ USD})$$
- **On-Chain Revert:** Balancer v2 Vault checks $\text{balanceAfter} \ge \text{balanceBefore}$, throwing `INSUFFICIENT_FUNDS_TO_REPAY`.

### Case B: Aave v3 Pool (5 bps Fee)
- **Flashloan Fee:** $5.0\text{ bps} \implies 45.0000 \times 0.0005 = 0.0225\text{ WETH}\quad (\$52.21\text{ USD})$
- **Terminal Balance:** $43.1182\text{ WETH}$
- **Required Repayment:** $45.0000 + 0.0225 = 45.0225\text{ WETH}$
- **Repayment Shortfall:**
  $$\Delta_{\text{Aave}} = 43.1182 - 45.0225 = -1.9043\text{ WETH}\quad (-\$4,418.91\text{ USD})$$
- **On-Chain Revert:** Aave v3 Pool checks $\text{balanceAfter} \ge \text{amountPlusPremium}$, throwing `FLASHLOAN_CANNOT_BE_REPAID`.

**Conclusion:** Zero-fee flash lending saves 0.0225 WETH ($52.21 USD), but leaves a massive 1.8818 WETH ($4,366.70 USD) deficit caused entirely by pool swap fees and quadratic tick traversal. **Protocol solvency is violated on both venues.**

---

## 3. Sizing Mismatch: Mandate vs. Optimal Back-Run

A critical finding from empirical tick-map traversal is the **Mandate-Absorption Mismatch**:
- **Mandate Sizing:** The user instruction demands evaluating $> \$100\text{k}$ borrow tiers (e.g. 45.0 WETH = $104,422 USD).
- **Post-Trigger Absorption Capacity:** When an exogenous trigger swap ($\ge \$100\text{k}$) occurs, the dislocated liquidity depth in the 5 bp pool allows an optimal back-run size $S^*$ of only:
  $$S^* \in [\$2,000, \$42,000\text{ USD}]$$
- Swapping $>\$100\text{k}$ across the pair exhausts the dislocated depth, pushes execution into uninitialized ticks, and causes quadratic slippage that eliminates the temporary arbitrage gap.
- Forcing a $\$100\text{k}$ trade at resting state without any trigger pushes execution directly into deep fee and slippage losses.

---

## 4. Preflight Simulation Shield Execution

- **Operator Wallet Address:** [`0x2e061ffC0F1212B3B0A9560f64c15Ce167906d4e`](https://basescan.org/address/0x2e061ffC0F1212B3B0A9560f64c15Ce167906d4e)
- **Live Operator ETH Balance:** `0.000000 ETH`
- **Required Caller Collateral Subsidy:** $\ge 1.8818\text{ WETH}$ ($4,366.70 USD)
- **Subsidy Available:** $0.00 USD

Local preflight simulation intercepting the deterministic callback revert (`INSUFFICIENT_FUNDS_TO_REPAY` / `FLASHLOAN_CANNOT_BE_REPAID`) successfully blocked sequencer submission. Operator wallet gas was preserved with **$0.00 capital loss**.
