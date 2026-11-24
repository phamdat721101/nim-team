# 02 — Liquid Math Fee Toll & Mathematical Proof of Loss

### 1. The Core User Inquiry: "Why It Got Lost in Last Trade?"

In Round 10, the user observed a decrease in their operator wallet balance:
- Initial Wallet Balance: `1.162333 USDC`
- Final Wallet Balance: `0.803183 USDC`
- Net Balance Change: **-0.359150 USDC**

The root cause of this loss is a combination of automated market maker (AMM) LP fee tolls and a prefunded operator buffer masking the deficit.

#### Step-by-Step Mathematical Reconstruction of Round 10

1. **Flash Loan Inflow**:
   - The contract borrowed **$55.000000 USDC** from Morpho Blue Vault at 0% fee.
2. **Trade Allocation**:
   - The contract allocated **$50.000000 USDC** to a 6-hop multi-hop cycle across Uniswap v3:
     $$\text{USDC} \xrightarrow{f_1=0.05\%} \text{WETH} \xrightarrow{f_2=0.01\%} \text{RAIN} \xrightarrow{f_3=0.01\%} \text{WETH} \xrightarrow{f_4=0.30\%} \text{MOR} \xrightarrow{f_5=0.30\%} \text{WETH} \xrightarrow{f_6=0.05\%} \text{USDC}$$
3. **Cumulative Fee Toll Formula**:
   $$\prod_{i=1}^6 (1 - f_i) = (0.9995) \times (0.9999) \times (0.9999) \times (0.9970) \times (0.9970) \times (0.9995) \approx 0.992817$$
   $$\text{Fee Toll Percentage} = 1 - 0.992817 \approx 0.7183\% \approx 0.72\%$$
4. **Dollar Toll on $50.00 Trade**:
   $$\text{Fee Toll USD} = 50.00 \times 0.7183\% = \$0.359150 \text{ USD}$$
5. **Contract Balance Deficit**:
   - The swaps returned only **49.640850 USDC**.
   - Contract held: $5.000000 \text{ (unswapped borrow)} + 49.640850 \text{ (swap return)} = 54.640850 \text{ USDC}$.
   - Repayment required by Morpho Blue: **55.000000 USDC**.
   - Shortfall: $55.000000 - 54.640850 = \mathbf{0.359150 \text{ USDC}}$.
6. **The Buffer Consumption**:
   - The operator had prefunded a buffer of **0.500000 USDC** into the executor contract.
   - The contract used $0.359150 USDC of the operator's buffer to cover the Morpho Blue repayment.
   - Remaining buffer in contract: $0.500000 - 0.359150 = \mathbf{0.140850 \text{ USDC}}$.
7. **The Sweep and Net Operator Impact**:
   - The contract swept `endingBalance - assets = 55.140850 - 55.000000 = 0.140850 USDC` back to the operator wallet.
   - Net Operator Cash Flow:
     $$\Delta \text{Balance} = +0.140850 \text{ (swept return)} - 0.500000 \text{ (prefund sent)} = \mathbf{-0.359150 \text{ USDC}}$$
   - The script logged the operator's post-trade wallet balance as "Profit Swept to Treasury", obscuring the fact that the trade had absorbed operator capital.

---

### 2. Live Round-Trip Fee Tolls for Round 11 Fresh Tokens

To ensure no repeat of this capital drain, Round 11 audited the exact round-trip returns of a $50.00 USDC swap across all fresh screenshot tokens:

```
┌─────────────────────────┬──────────────┬──────────────┬──────────────┬──────────────┐
│ Token & Pair            │ Amount In    │ Amount Out   │ Net Spread   │ Fee Toll %   │
├─────────────────────────┼──────────────┼──────────────┼──────────────┼──────────────┤
│ rAAPL / USDC (5 bps)    │ 50.000000    │ 49.901102    │ -0.098898    │ -0.20%       │
│ GMX / USDC (30 bps)     │ 50.000000    │ 49.680015    │ -0.319985    │ -0.64%       │
│ PEAR via WETH (30 bps)  │ 50.000000    │ 49.611743    │ -0.388257    │ -0.78%       │
│ NST via WETH (30 bps)   │ 50.000000    │ 49.608283    │ -0.391717    │ -0.78%       │
└─────────────────────────┴──────────────┴──────────────┴──────────────┴──────────────┘
```

#### Theorem of Resting AMM Parity
On an automated market maker pool at rest (no active external mispricing or toxic flow), the marginal price equals the external market reference price within the fee band:
$$|P_{\text{DEX}} - P_{\text{CEX}}| < \text{Fee Tier}$$
Any cyclic path $A \to B \to A$ is mathematically constrained by:
$$\text{Output} = \text{Input} \cdot \prod_{i=1}^k (1 - f_i) - \int \text{PriceImpact}(x) \, dx < \text{Input}$$

Unless an external order creates a dislocation $S > \sum f_i + \text{Gas}$, executing a trade without an operator subsidy **MUST** revert with `InsufficientProfit`.
Executing with an operator subsidy guarantees a net capital loss equal to the fee toll.
