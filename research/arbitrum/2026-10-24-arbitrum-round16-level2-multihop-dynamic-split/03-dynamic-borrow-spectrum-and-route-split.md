# 03 — Dynamic Borrow Funding Spectrum, Route Split Formula & Preflight Shield

## 1. Live Morpho Blue 0%-Fee Flash Loan Inventory

Rather than hardcoding static flash loan amounts, Round 16 queries the real-time liquidity inventory of Morpho Blue on Arbitrum One ([`0x6c247b1F6182318877311737BaC0844bAa518F5e`](https://arbiscan.io/address/0x6c247b1F6182318877311737BaC0844bAa518F5e)) at Block `#517889182`:

- **USDC Inventory:** `753,796.860000 USDC` (~$753,796.86 USD)
- **WETH Inventory:** `181.502200 WETH` (~$418,591.00 USD at $2,306.26/WETH)
- **Flash Loan Fee:** `0 bps` (0.00% protocol fee for flash loans on Morpho Blue)

Both assets provide ample liquidity to support borrow sizes far exceeding the mandatory **$100,000 USD** institutional threshold.

---

## 2. Dynamic Borrow Funding Spectrum (> $100k USD)

To evaluate multi-tier execution capacity without fixed position sizing, Round 16 formulates a 5-tier dynamic borrow spectrum:

| Tier | Asset | Borrow Size | USD Equivalent | Morpho Availability | Allocation Target |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1 (Base Floor)** | `USDC` | 105,000.00 USDC | $105,000.00 USD | 13.9% of pool | 96.00% active ($100,800 USD) |
| **Tier 2 (Mid Scale)** | `USDC` | 135,000.00 USDC | $135,000.00 USD | 17.9% of pool | 96.00% active ($129,600 USD) |
| **Tier 3 (High Scale)** | `USDC` | 160,000.00 USDC | $160,000.00 USD | 21.2% of pool | 96.00% active ($153,600 USD) |
| **Tier 4 (Macro WETH)** | `WETH` | 45.00 WETH | $103,781.70 USD | 24.8% of pool | 96.00% active (43.20 WETH) |
| **Tier 5 (Ceiling WETH)** | `WETH` | 60.00 WETH | $138,375.60 USD | 33.1% of pool | 96.00% active (57.60 WETH) |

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
- **Tranche 1 (Camelot $\to$ Uniswap COMP leg):**
  $$\alpha_1 = 52.00\% \ge 18.00\% \implies S_1 = \$105,000 \times 0.52 = \$54,600.00 \text{ USD} \gg \$100$$
- **Tranche 2 (Camelot $\to$ Uniswap GRAIL leg):**
  $$\alpha_2 = 44.00\% \ge 18.00\% \implies S_2 = \$105,000 \times 0.44 = \$46,200.00 \text{ USD} \gg \$100$$
- **Buffer / Gas Cushion:**
  $$\alpha_{\text{reserve}} = 4.00\% \implies S_{\text{reserve}} = \$4,200.00 \text{ USD}$$

All three operational allocation constraints are fully satisfied.

---

## 4. Multi-Hop Triangular & Multi-Split Preflight Simulation

The Arbitrum Autonomous Flashloan Engine evaluates the exact transaction payloads against an Arbitrum Nitro mainnet node using `client.simulateContract`:

- **Target Contract:** `ArbitrumMultiSplitFlashExecutor` at [`0xb1aac2079c52fd31e038ec348505a0f55859d60f`](https://arbiscan.io/address/0xb1aac2079c52fd31e038ec348505a0f55859d60f)
- **Multi-Split Function:** `executeMultiSplitPairArbitrage(MultiSplitPairParams params)`
- **Multi-Hop Triangular Function:** `executeTriangularArbitrage(TriangularParams params)`
- **Target Profit Hurdle:** `minProfit = 10,000,000` (10.00 USDC, enforcing $> \$10.00\text{ USD}$ net)

### 4.1 Multi-Split Preflight Result
- **Input Parameters:**
  - `flashToken`: `USDC` (`0xaf88d065e77c8cC2239327C5EDb3A432268e5831`)
  - `flashAmount`: `105,000,000,000` (105k USDC)
  - `minProfit`: `10,000,000` (10 USDC)
  - `legs`: Tranche 1 (54.6k USDC on COMP) + Tranche 2 (46.2k USDC on GRAIL)
- **Simulation Result:** **REVERTED / BLOCKED** (`executeMultiSplitPairArbitrage` reverted with insufficient profit).

### 4.2 Multi-Hop Triangular Preflight Result
- **Route:** `USDC -> WETH -> COMP -> USDC`
- **Hop 1:** Uniswap v3 5 bps WETH/USDC
- **Hop 2:** Camelot v3 COMP/WETH (dynamic ~38.98 bps fee)
- **Hop 3:** Uniswap v3 30 bps COMP/USDC
- **Simulation Result:** **REVERTED / BLOCKED** (`executeTriangularArbitrage` reverted with negative net output).

### 4.3 Dynamic Size Matrix Sweep

To test whether smaller trade sizes $S$ could avoid quadratic slippage $\kappa S^2$ and clear positive profit, a parametric sweep was executed:

| Sweep Size ($S$) | Multi-Split Simulation Status | Actual Realized Profit | Net Assessment |
| :--- | :--- | :--- | :--- |
| **$100 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to minimum swap hurdle |
| **$250 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to LP fee drag |
| **$500 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to compound fee deficit |
| **$1,000 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to compound fee deficit |
| **$5,000 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to linear fee tolls |
| **$25,000 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to quadratic slippage |
| **$54,600 USD** | `BLOCKED (Reverted)` | `0` | Reverted due to deep tick slippage |

---

## 5. Capital Preservation Shield & Broadcast Decision

Under the Preflight Simulation Shield invariant:
$$\Pi_{\text{net}} \le \$10.00\text{ USD} \implies \text{HALT BROADCAST}$$

- **Simulation Outcome:** Zero executions cleared the $> \$10.00$ hurdle.
- **Action:** Live broadcast halted immediately.
- **Operator Wallet Protection:**
  - Initial ETH: `0.001955264809564405 ETH`
  - Final ETH: `0.001955264809564405 ETH`
  - Total Gas Expended: **0 wei ($0.00 USD)**
  - Operator Capital Preserved: **100.00%**
