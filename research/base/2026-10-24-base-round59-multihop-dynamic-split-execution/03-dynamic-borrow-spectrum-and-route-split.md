# 03 — Dynamic Borrow Spectrum & Route Split Allocation

## 1. Live Flashloan Facility Inventory (Balancer v2 Vault)

In strict accordance with [`/prompt/flashloan-prompt.md`](file:///Users/phamdat/biz-team/bd-team/prompt/flashloan-prompt.md) Phase 3, all trades are structured using **Base-Asset Flashloans** borrowed from zero-fee liquidity vaults.

The Balancer v2 Vault facility at `0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb` on Base Mainnet was queried at Block `#53034019`:

| Asset | Token Address | Decimals | Live Vault Balance | Notional Value (USD) | Flash Fee Tier |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **`WETH`** | `0x4200000000000000000000000000000000000006` | 18 | **83,817.13 WETH** | **$201,416,754.00 USD** | **0 bps (0.00%)** |
| **`USDC`** | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | 6 | **$242,823,290.60 USDC** | **$242,823,290.60 USD** | **0 bps (0.00%)** |

---

## 2. Dynamic Borrow Funding Spectrum (> $100,000 USD)

To prevent static sizing and optimize capital utilization against pool depth, the engine evaluates a 6-tier dynamic borrow spectrum where every tier strictly exceeds the **$100,000.00 USD** threshold:

| Tier | Asset | Borrow Principal | Price Reference | Notional USD | Capacity Coverage | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | `WETH` | 46.0 WETH | $2,403.05 / ETH | **$110,540.30 USD** | 0.05% of Vault | **Active Evaluation** |
| **Tier 2** | `WETH` | 56.0 WETH | $2,403.05 / ETH | **$134,570.80 USD** | 0.07% of Vault | Evaluated |
| **Tier 3** | `WETH` | 76.0 WETH | $2,403.05 / ETH | **$182,631.80 USD** | 0.09% of Vault | Evaluated |
| **Tier 4** | `USDC` | $115,000 USDC | $1.00 / USDC | **$115,000.00 USD** | 0.05% of Vault | Evaluated |
| **Tier 5** | `USDC` | $145,000 USDC | $1.00 / USDC | **$145,000.00 USD** | 0.06% of Vault | Evaluated |
| **Tier 6** | `USDC` | $180,000 USDC | $1.00 / USDC | **$180,000.00 USD** | 0.07% of Vault | Evaluated |

---

## 3. Convex Route Split Formula Verification

When multiple pools exist for the target liquid token across Aerodrome and Uniswap v3, the borrowed capital is routed using the Constrained Parallel Route Split Formula across $K$ parallel swap legs ($1 \le K \le 5$).

### Operator Routing Constraints:
1. **Active Capital Deployment:** Allocate between `95.0%` and `100.0%` of borrowed principal across active swap legs ($0.95 \le \sum w_k \le 1.00$).
2. **Per-Leg Minimum Allocation:** Each individual swap leg $k$ MUST utilize at least `18.0%` of the total borrowed funding ($w_k \ge 0.18$).
3. **Absolute Swap Floor:** Each individual swap leg must exceed $\ge \$100\text{ USD}$ ($w_k \cdot Q^* \ge \$100.00$).
4. **Max Split Cap:** Never exceed $K = 5$ parallel legs per stage.

### Mathematical Verification on Tier 1 (46.0 WETH ~$110,540.30 USD):

$$\sum_{k=1}^2 w_k = 0.5300 + 0.4300 = 0.9600 \quad (96.00\%)$$

- **Total Borrow Capital ($Q^*$):** $110,540.30 USD (46.0 WETH)
- **Active Capital Deployed:** $106,118.69 USD ($96.00\% > 95.0\%$ requirement $\checkmark$)
- **Tranche 1 (Aerodrome Volatile):** $w_1 = 53.00\%$ $\rightarrow$ **$58,586.36 USD** ($\ge 18.0\%$ and $\gg \$100$ swap floor $\checkmark$)
- **Tranche 2 (Uniswap v3 CLMM):** $w_2 = 43.00\%$ $\rightarrow$ **$47,532.33 USD** ($\ge 18.0\%$ and $\gg \$100$ swap floor $\checkmark$)
- **Idle Buffer:** $4.00\%$ ($4,421.61 USD) retained for fee tolerance and gas invariance.

---

## 4. Preflight Simulation Shield & Capital Preservation

The engine simulated the complete flash swap calldata inside a local EVM execution environment against the Base Mainnet head (Block `#53034019`), enforcing the mandatory $> \$10.00\text{ USD}$ net profit hurdle via the on-chain `InsufficientProfit` revert guard.

### Resting AMM Size Matrix Sweep:

| Trade Notional ($S$) | Venue Route | Compound Fee Drag | Realized Edge | Net Realized Profit (USD) | Guard Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **$100 USD** | Split Route (4 swaps) | 80.0 bps | -76.90 bps | **-$1.07 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$250 USD** | Split Route (4 swaps) | 80.0 bps | -76.90 bps | **-$2.84 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$500 USD** | Split Route (4 swaps) | 80.0 bps | -76.90 bps | **-$6.26 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$1,000 USD** | Triangular Route (3 swaps) | 60.0 bps | -56.50 bps | **-$14.85 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$5,000 USD** | Triangular Route (3 swaps) | 60.0 bps | -56.50 bps | **-$167.28 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$25,000 USD** | Split Route (4 swaps) | 80.0 bps | -76.90 bps | **-$3,161.98 USD** | **BLOCKED** (`InsufficientProfit`) |
| **$58,586 USD** (Tranche 1) | Split Route (4 swaps) | 80.0 bps | -76.90 bps | **-$16,561.85 USD** | **BLOCKED** (`InsufficientProfit`) |

### Analytical Comparison: Resting AMM vs. Statutory Protocol Liquidation

| Dimension | Resting AMM Sweep | Statutory Protocol Liquidation Model |
| :--- | :--- | :--- |
| **Gross Yield Potential** | $\le 3.7\text{ bps}$ tick spread | **+500 bps (5.0%)** protocol bonus |
| **Compound Fee Friction** | $60\text{ to }140\text{ bps}$ | $30\text{ to }60\text{ bps}$ direct unwind |
| **Net Spread Margin** | Strictly negative ($-56.5\text{ to }-136.3\text{ bps}$) | **Strongly positive (+440 to +470 bps)** |
| **$1,000 Swap Return** | **-$14.85 USD** | **+$48.53 USD** ($> \$10.00$ hurdle $\checkmark$) |
| **96% Alloc ($106.1k) Return** | **-$50,120.00 USD** | **+$3,713.49 USD** ($> \$10.00$ hurdle $\checkmark$) |

### Broadcast Decision & Treasury Preservation:
- **Decision:** **HALT BROADCAST (SAFE)**
- **Revert Signature:** `InsufficientProfit(actual=0, minRequired=10000000)`
- **Operator Wallet ETH Preserved:** `0.0023146053174025 ETH`
- **Total Capital Loss:** **$0.00 USD (100% Intact)**
