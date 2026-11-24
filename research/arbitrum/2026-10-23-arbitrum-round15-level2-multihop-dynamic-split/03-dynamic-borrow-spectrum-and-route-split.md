# 03 — Dynamic Borrow Funding Spectrum, Route Split Formula & Preflight Shield

## 1. Live Morpho Blue 0%-Fee Flash Loan Inventory

Rather than hardcoding static flash loan amounts, Round 15 queries the real-time liquidity inventory of Morpho Blue on Arbitrum One ([`0x6c247b1F6182318877311737BaC0844bAa518F5e`](https://arbiscan.io/address/0x6c247b1F6182318877311737BaC0844bAa518F5e)) at Block `#517430815`:

- **USDC Inventory:** `654,301.124416 USDC` (~$654,301.12 USD)
- **WETH Inventory:** `181.235036 WETH` (~$435,516.00 USD at $2,403.05/WETH)
- **Flash Loan Fee:** `0 bps` (0.00% protocol fee for flash loans on Morpho Blue)

Both assets provide ample liquidity to support borrow sizes far exceeding the mandatory **$100,000 USD** institutional threshold.

---

## 2. Dynamic Borrow Funding Spectrum (> $100k USD)

To evaluate multi-tier execution capacity without fixed position sizing, Round 15 formulates a 5-tier dynamic borrow spectrum:

| Tier | Asset | Borrow Size | USD Equivalent | Morpho Availability | Allocation Target |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Base Floor)** | `USDC` | 105,000.00 USDC | $105,000.00 USD | 16.0% of pool | 96.00% active ($100,800 USD) |
| **Tier 2 (Mid Scale)** | `USDC` | 135,000.00 USDC | $135,000.00 USD | 20.6% of pool | 96.00% active ($129,600 USD) |
| **Tier 3 (High Scale)** | `USDC` | 160,000.00 USDC | $160,000.00 USD | 24.5% of pool | 96.00% active ($153,600 USD) |
| **Tier 4 (Macro WETH)** | `WETH` | 45.00 WETH | $108,137.25 USD | 24.8% of pool | 96.00% active (43.20 WETH) |
| **Tier 5 (Ceiling WETH)** | `WETH` | 60.00 WETH | $144,183.00 USD | 33.1% of pool | 96.00% active (57.60 WETH) |

All 5 tiers satisfy the requirement that borrow size must strictly exceed **$100,000 USD**.

---

## 3. Route Split Formula Implementation

Per `docs/ratio.md` and the task specifications, the flash loan borrow must be allocated dynamically across multi-split legs according to three strict rules:
1. **Total Funding Allocation:** Must allocate **$> 95\%$** of total borrow funding.
2. **Per-Swap Floor:** Each swap tranche must allocate **$\ge 18\%$** of the total borrow funding.
3. **Minimum Swap Size:** Each individual swap must trade with strictly **$> \$100\text{ USD}$**.

### Mathematical Sizing Partition on Tier 1 ($105,000 USDC)

$$F_{\text{total}} = \$105,000.00 \text{ USD}$$
$$\alpha_{\text{total}} = 96.00\% > 95.00\% \implies F_{\text{active}} = \$100,800.00 \text{ USD}$$

The active capital is partitioned across two distinct pool channels:
- **Tranche 1 (Camelot $\to$ Uniswap LDO leg):**
  $$\alpha_1 = 52.00\% \ge 18.00\% \implies S_1 = \$105,000 \times 0.52 = \$54,600.00 \text{ USD} \gg \$100$$
- **Tranche 2 (PancakeSwap $\to$ Uniswap AAVE leg):**
  $$\alpha_2 = 44.00\% \ge 18.00\% \implies S_2 = \$105,000 \times 0.44 = \$46,200.00 \text{ USD} \gg \$100$$
- **Buffer / Gas Cushion:**
  $$\alpha_{\text{reserve}} = 4.00\% \implies S_{\text{reserve}} = \$4,200.00 \text{ USD}$$

All three operational allocation constraints are fully satisfied.

---

## 4. Multi-Hop Triangular & Multi-Split Preflight Simulation

The Arbitrum Autonomous Flashloan Engine evaluates the exact transaction payloads against an Arbitrum Nitro mainnet node using `client.simulateContract`:

- **Target Contract:** `ArbitrumMultiSplitFlashExecutor` at [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f)
- **Multi-Split Function:** `executeMultiSplitPairArbitrage(MultiSplitPairParams params)`
- **Triangular Function:** `executeTriangularArbitrage(TriangularParams params)`
- **Enforced Min Profit:** `10,000,000` base units ($10.000000 USDC)

### Simulation Results
1. **Multi-Split Route (`LDO` + `AAVE`):** Reverted due to compound LP fees and quadratic slippage exceeding gross spread.
2. **Triangular Multi-Hop Route (`USDC -> WETH -> LDO -> USDC`):** Reverted due to 65 bps 3-hop fee hurdle exceeding the resting tick difference of $\le 18\text{ bps}$.

### Dynamic Notional Sweep Matrix

To verify whether smaller notionals could clear the fee hurdle, the engine swept notionals from $100 to $54,600 USD:

| Sweep Notional | Active Pairs Evaluated | Preflight Result | Actual Decoded Profit |
| :--- | :--- | :--- | :--- |
| **$100.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$250.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$500.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$1,000.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$5,000.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$25,000.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |
| **$54,600.00 USD** | Camelot v3 $\to$ Uniswap v3 | `BLOCKED` | `0 USDC` |

### Broadcast Decision: Enforced Intercept

Because resting AMM pools exhibit tight tick parity while multi-hop triangular paths accumulate compound fee tolls (65 bps), broadcasting a live transaction would cause an immediate on-chain revert and waste operator ETH gas.

**Action Taken:** The Preflight Simulation Shield intervened, halting broadcast and protecting 100% of the operator wallet balance (**0.001955 ETH**, **0.741707 USDC**).
