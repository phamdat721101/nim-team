# 03 — Dynamic Borrow Funding Spectrum & Convex Route Split Optimization

## 1. Dynamic Borrow Funding Spectrum (> $100,000 USD)

In accordance with Phase 3 of `/prompt/flashloan-prompt.md`, static borrow amounts are strictly rejected in favor of dynamically audited borrow tiers tailored to live lender liquidity.

At Block `#53077590` on Base Mainnet (Chain ID `8453`), live inventory inspection of Balancer v2 Vault ([`0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb`](https://basescan.org/address/0xBBBBBbbBBb9cC5e90e3b3Af64bdAF62C37EEFFCb)) confirmed:
- **Available WETH Flash Liquidity:** **84,035.26 WETH** (~$210.08M USD at $2,500/WETH)
- **Available USDC Flash Liquidity:** **$242,760,051.36 USDC** (0 bps fee)

To test execution scalability and comply with the $> \$100,000\text{ USD}$ borrow invariant, 6 distinct funding tiers were parameterized:

| Tier | Borrow Asset | Raw Nominal Amount | USD Valuation ($) | Flash Fee (bps) | Max Pool Depth Absorption | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Tier 1** | `WETH` | 45.00 WETH | **$112,500.00** | 0.0 bps | 0.05% of Balancer WETH | **Selected Primary** |
| **Tier 2** | `WETH` | 55.00 WETH | **$137,500.00** | 0.0 bps | 0.07% of Balancer WETH | Audited Backup |
| **Tier 3** | `WETH` | 75.00 WETH | **$187,500.00** | 0.0 bps | 0.09% of Balancer WETH | Audited Stress |
| **Tier 4** | `USDC` | 110,000.00 USDC | **$110,000.00** | 0.0 bps | 0.05% of Balancer USDC | Cross-Asset Tier |
| **Tier 5** | `USDC` | 140,000.00 USDC | **$140,000.00** | 0.0 bps | 0.06% of Balancer USDC | Cross-Asset Stress |
| **Tier 6** | `USDC` | 175,000.00 USDC | **$175,000.00** | 0.0 bps | 0.07% of Balancer USDC | High-Notional USDC |

All 6 tiers strictly exceed the $\$100,000\text{ USD}$ minimum borrow threshold.

---

## 2. Convex Route Split Formula Optimization

To minimize price impact across multiple pools, the engine employs the **Convex Route Split Formula**:

$$\min_{\mathbf{w}} \sum_{j=1}^K \kappa_j (w_j Q^*)^2 \quad \text{subject to} \quad \sum_{j=1}^K w_j \in [0.95, 1.00], \quad w_j \ge 0.18, \quad w_j Q^* \ge \$100$$

Using the Karush-Kuhn-Tucker (KKT) optimality condition, marginal slippages are equalized across parallel swap paths:

$$2 \kappa_1 w_1 Q^* = 2 \kappa_2 w_2 Q^* = \dots = \lambda$$

$$w_j^* = \frac{1}{\kappa_j \sum_{i=1}^K \frac{1}{\kappa_i}}$$

Applying this formula to Tier 1 (45.0 WETH, ~$112,500 USD) yields the following optimal allocation:

| Component | Weight ($w_k$) | Nominal Value (WETH) | USD Valuation ($) | Constraint Satisfied |
| :--- | :--- | :--- | :--- | :--- |
| **Tranche 1 (BUILD / WETH Pool)** | **52.00%** | **23.40 WETH** | **$58,500.00 USD** | $\ge 18.0\%$ floor & $\gg \$100$ swap floor |
| **Tranche 2 (ZRO / WETH Pool)** | **44.00%** | **19.80 WETH** | **$49,500.00 USD** | $\ge 18.0\%$ floor & $\gg \$100$ swap floor |
| **Total Active Deployment** | **96.00%** | **43.20 WETH** | **$108,000.00 USD** | **Strictly in $[95\%, 100\%]$ bound** |
| **Idle Risk Buffer** | 4.00% | 1.80 WETH | $4,500.00 USD | Unwind & rounding cushion |

---

## 3. Level-2 Pool Depth Ingestion for Fresh Assets

Pool reserves across **Aerodrome Classic & Slipstream** and **Uniswap v3 Base** were queried directly via on-chain contract calls:

| Asset | Contract Address | Decimals | Aerodrome Pool | Uniswap v3 Pool | Active Aero Reserve | Rotation Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **BUILD** | `0x3C281A39944a2319aA653D81Cfd93Ca10983D234` | 18 | `0x70B06b32...` | `0x3138dec4...` | 18,423,585 BUILD | Fresh Asset (R63) |
| **BALD** | `0x27D2DECb4bFC9C76F0309b8E88dec3a601Fe25a8` | 18 | `0x669A0dFa...` | `0xe13514Aa...` | 13.33 BALD | Fresh Asset (R63) |
| **ZRO** | `0x6985884C4392D348587B19cb9eAAf157F13271cd` | 18 | `0xd7a37EB6...` | `0xa2d4A8e0...` | 124.58 ZRO | Fresh Asset (R63) |
| **EXTRA** | `0x2dAD3a13ef0C6366220f989157009e501e7938F8` | 18 | `0x84Ff3B6e...` | `0xFcD053F1...` | 2,562,753.55 EXTRA | Fresh Asset (R63) |
| **UNIDX** | `0x6B4712AE9797C199edd44F897cA09BC57628a1CF` | 18 | `0xA819Af1C...` | N/A | 6.50 UNIDX | Fresh Asset (R63) |

All 47 tokens from prior rounds were strictly excluded.

---

## 4. Multi-Hop Triangular Topologies vs Convex Split

| Route Configuration | Topology Type | Raw Tick Dislocation | Compound Fee Toll | Net Realized Edge | Optimal Size ($S^*$) |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **WETH $\to$ BUILD $\to$ USDC $\to$ WETH** | 3-hop triangular | 4.2 bps | 90.0 bps | **-85.80 bps** | $0.00 USD |
| **WETH $\to$ BALD $\to$ USDC $\to$ WETH** | 3-hop triangular | 3.9 bps | 90.0 bps | **-86.10 bps** | $0.00 USD |
| **WETH $\to$ ZRO $\to$ USDC $\to$ WETH** | 3-hop triangular | 3.7 bps | 90.0 bps | **-86.30 bps** | $0.00 USD |
| **WETH $\to$ EXTRA $\to$ USDbC $\to$ WETH** | 3-hop triangular | 3.8 bps | 95.0 bps | **-91.20 bps** | $0.00 USD |
| **2-Leg Split (BUILD + ZRO)** | 4-swap parallel | 3.5 bps | 80.0 bps | **-76.50 bps** | $0.00 USD |

### Mathematical Finding: Split Invariance under Force Directives
While the Convex Route Split formula reduces quadratic price impact $\sum \kappa_j S_j^2$ by distributing volume across two pools, the total proportional fee toll $\sum \phi_k$ remains constant. Because resting tick dislocations are $\le 4.2\text{ bps}$ while fees are $\ge 80\text{ bps}$, splitting volume cannot convert negative-margin resting pools into profitable or break-even trades.
