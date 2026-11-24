# 01 — Force-Trade Simulation, Solvency Invariants & On-Chain Revert Analysis

## 1. Mathematical Formulation of the Flashloan Solvency Law

In standard decentralized finance operations, an uncollateralized atomic flashloan relies on the **Conservation of Capital Invariant** enforced by the lending protocol (Morpho Blue, Aave, Balancer, or DeepBook).

Let $Q^*$ denote the flashloan borrow principal, and $\phi_{\text{flash}}$ denote the protocol flash loan fee rate (on Morpho Blue, $\phi_{\text{flash}} = 0\text{ bps}$). The borrower contract receives $Q^*$ and enters an execution callback:

$$\text{Callback Entry:} \quad B_{\text{entry}} = Q^*$$

Within the callback, the contract executes an arbitrary route sequence $\mathcal{R}$ consisting of $m$ swap legs or $K$ parallel split routes. Let $\phi_k$ denote the proportional swap fee of leg $k$, and $\Delta P_k(S_k)$ denote the price impact (slippage) incurred on trade size $S_k$:

$$\Delta P_k(S_k) = \kappa_k \cdot S_k^2$$

where $\kappa_k = \frac{1}{2 L_k \sqrt{P_k}}$ represents the curvature of the Uniswap v4 concentrated liquidity tick distribution.

The total terminal token amount $Q_{\text{terminal}}$ returning to the contract after completing route $\mathcal{R}$ on resting AMM liquidity is:

$$Q_{\text{terminal}} = Q^* \cdot \prod_{k=1}^m (1 - \phi_k) - \sum_{k=1}^m \kappa_k S_k^2$$

For small $\phi_k$, this linearizes to:

$$Q_{\text{terminal}} \approx Q^* \cdot \left(1 - \sum_{k=1}^m \phi_k\right) - \sum_{k=1}^m \kappa_k S_k^2$$

At the conclusion of the callback, Morpho Blue invokes its solvency verification check:

$$\text{Repayment Requirement:} \quad B_{\text{terminal}} \ge Q^* \cdot (1 + \phi_{\text{flash}})$$

If the caller contract or operator wallet provides an external collateral subsidy $C_{\text{subsidy}}$, then $B_{\text{terminal}} = Q_{\text{terminal}} + C_{\text{subsidy}}$. Therefore:

$$Q^* \cdot \left(1 - \sum_{k=1}^m \phi_k\right) - \sum_{k=1}^m \kappa_k S_k^2 + C_{\text{subsidy}} \ge Q^*$$

Rearranging for the required subsidy yields the **Solvency Law**:

$$C_{\text{subsidy}} \ge Q^* \cdot \sum_{k=1}^m \phi_k + \sum_{k=1}^m \kappa_k S_k^2$$

### The "Force Trade" Fallacy

When an operator commands:
`force trade no matter how much profit`

The software-level profit hurdle $H$ is set to zero ($H = 0$), or the agent overrides `require(Net_Profit > 10)`. However:
1. In resting liquidity pools with no exogenous price dislocation ($\Delta_{\text{spread}} < \sum \phi_k$), the net edge is strictly negative.
2. If $C_{\text{subsidy}} = 0$ (the operator wallet does not deposit collateral to absorb the loss), then:
   $$B_{\text{terminal}} = Q_{\text{terminal}} < Q^*$$
3. Morpho Blue's on-chain balance assertion strictly evaluates:
   $$\text{require}(\text{balanceAfter} \ge \text{assets}, \text{"INSUFFICIENT\_FUNDS\_TO\_REPAY"})$$
4. **Conclusion:** Even with software profit constraints completely removed, an uncollateralized flashloan CANNOT execute on resting pools without an external cash injection.

---

## 2. Empirical Zero-Hurdle Volume Sweep Matrix

To evaluate the exact shortfall mechanics, the engine simulated zero-hurdle execution (`minProfit = 0`) across 8 volume tiers on Robinhood Chain at Block `#97705669`:

| Size Notional ($Q^*$) | Active Volume | Fee Toll ($\phi = 95\text{ bps}$) | Slippage Overhang ($\kappa S^2$) | Output Received ($Q_{\text{term}}$) | Shortfall ($\Delta Q$) | Atomic Repay Status | Simulated EVM Revert |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **$100.00 USD** | $96.00 | -$0.91 | -$0.00 | $99.09 | -$0.91 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$250.00 USD** | $240.00 | -$2.28 | -$0.02 | $247.70 | -$2.30 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$500.00 USD** | $480.00 | -$4.56 | -$0.10 | $495.34 | -$4.66 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$1,000.00 USD** | $960.00 | -$9.12 | -$0.42 | $990.46 | -$9.54 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$5,000.00 USD** | $4,800.00 | -$45.60 | -$11.01 | $4,943.39 | -$56.61 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$25,000.00 USD** | $24,000.00 | -$228.00 | -$277.28 | $24,494.72 | -$505.28 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$54,600.00 USD** | $52,416.00 | -$497.95 | -$1,323.87 | $52,778.18 | -$1,821.82 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |
| **$105,000.00 USD** | $100,800.00 | -$957.60 | -$4,515.84 | $99,526.56 | -$5,473.44 | **FAIL** | `INSUFFICIENT_FUNDS_TO_REPAY` |

### Key Observations:
1. **Sub-linear to Super-linear Shortfall Growth:** At small notionals ($100 to $1,000 USD), the shortfall is dominated almost entirely by the constant linear fee toll (91 to 95 bps).
2. **Quadratic Slippage Dominance at Scale:** Above $25,000 USD, quadratic slippage becomes the majority component of the deficit. On the $105,000 USD borrow tier, slippage reaches -$4,515.84 USDG, causing a total repayment shortfall of -$5,473.44 USDG.
3. **100% Failure Rate Across Spectrum:** In every single tier, output returning is strictly less than principal borrowed.

---

## 3. On-Chain Trace Analysis & Revert Anatomy

When the executor contract ([`0xba1bb00447cd75b941b14aecd09e37f9ab461e38`](https://robinhoodchain.blockscout.com/address/0xba1bb00447cd75b941b14aecd09e37f9ab461e38)) is called via `flashLoan`:

```
[1] Operator 0xc75a... calls MorphoBlue.flashLoan(USDG, 105000 * 10^6, data)
  [2] MorphoBlue transfers 105,000 USDG to Executor 0xba1b...
  [3] MorphoBlue calls Executor.onMorphoFlashLoan(105000 * 10^6, data)
    [4] Executor executes Route Leg 1: USDG -> WETH (PoolManager 0x8366...)
        - Fee paid: 30 bps
        - Slippage incurred: kappa_1 * S_1^2
    [5] Executor executes Route Leg 2: WETH -> HIMS (PoolManager 0x8366...)
        - Fee paid: 30 bps
        - Slippage incurred: kappa_2 * S_2^2
    [6] Executor executes Route Leg 3: HIMS -> USDG (PoolManager 0x8366...)
        - Fee paid: 35 bps
        - Slippage incurred: kappa_3 * S_3^2
    [7] Swaps complete. Balance of USDG in Executor = 99,526.56 USDG
    [8] Executor evaluates: balanceAfter (99,526.56) >= assets (105,000)
    [9] REVERT: "INSUFFICIENT_FUNDS_TO_REPAY"
[10] Whole transaction rolls back; all state changes undone; gas fee consumed by sequencer.
```

### Operator Wallet State:
- **Operator Address:** `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`
- **ETH Balance:** `0.002057009699412 ETH`
- **USDG Balance:** `0.000000 USDG`

Because the operator wallet has 0 USDG, the operator cannot pre-fund or donate the $5,473.44 shortfall. If an unhedged agent had blindly broadcast this transaction to the Robinhood sequencer, the sequencer would have charged L2 gas for executing the contract up to the revert point, consuming operator ETH without completing the trade.

---

## 4. The Preflight Simulation Shield

The `flashloan-skill` and `nim-skill` runtime incorporates an immutable **Preflight Simulation Shield**:
1. Before any raw transaction payload is signed or broadcasted to the Sequencer RPC, a stateful local `eth_call` simulation is executed against the tip of the chain (`#97705669`).
2. Even when the user specifies `force trade no matter how much profit` (setting `minProfit = 0`), the Preflight Shield validates whether the transaction can settle atomically.
3. When the simulation returns `INSUFFICIENT_FUNDS_TO_REPAY`, the Preflight Shield recognizes that on-chain broadcast is structurally impossible and guarantees a pure gas loss.
4. Broadcast is intercepted and halted off-chain, preserving 100% of the operator's capital (`0.002057 ETH`).

Evidence artifact: [`forced-trade-simulation.json`](file:///Users/phamdat/biz-team/bd-team/research/robinhood/2026-10-25-robinhood-round56-force-execution-dynamic-split/evidence/forced-trade-simulation.json).
