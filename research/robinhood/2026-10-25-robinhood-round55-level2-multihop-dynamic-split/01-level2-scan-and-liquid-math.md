# 01 — Level-2 On-Chain Depth Scan & Liquid Math Price Prediction

## 1. Context & Objectives

To execute institutional-grade flash loans on **Robinhood Chain** (Arbitrum Orbit Rollup, Chain ID `4663`), autonomous agents cannot rely on passive top-of-book quotes. Instead, the agent must ingest real Level-2 pool reserves, calculate exact tick dislocation, and model dynamic price movement using microstructural liquid math.

This session audits the state of **Uniswap v4 PoolManager** (`0x8366a39cc670b4001a1121b8f6a443a643e40951`), **V4StateQuoter** (`0x0caefeaa418d65ef03a19646d128ced8f3e4977f`), and **Morpho Blue Flash Facility** (`0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`) at Block `#97696554`.

---

## 2. Fresh Token Candidate Rotation & Exclusion Proof

A core mandate of Round 55 is strict token rotation to fresh, active assets, eliminating bias from prior rounds:

### Rotated Active Tokens (Round 55)
| Symbol | Token Name | Contract Address | Decimals | PoolManager Reserve | Ecosystem Role | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **GME** | GameStop (Tokenized) | `0x8A49E556362d9f0F35d5cB9e90F4FcF1A388Ae8b` | 18 | Active V4 Pool | Tokenized Equity / RWA | Fresh Candidate (Primary) |
| **TSLA** | Tesla (Tokenized) | `0x322F0929c4625eD5bAd873c95208D54E1c003b2d` | 18 | 3,178.54 | Tokenized Equity / RWA | Fresh Candidate (Secondary) |
| **HARBOR** | Harbor Token | `0xA1000f1D11943A4B5e99E1fBd467f61F01404E2F` | 18 | Active V4 Pool | Brokerage Settlement Asset | Fresh Candidate (Tertiary) |
| **RUNNER** | Runner Token | `0x52cE7fC26a4Bb4B8aFef02C1b00486FDF4Bb804e` | 18 | 131,078,837.45 | High-Velocity Orbit Asset | Fresh Candidate (Reserve) |
| **CITI** | Citigroup (Tokenized) | `0xB6384bF2954D0B32a57acAD9CBb9E3f7A82E03Bc` | 18 | Active V4 Pool | Tokenized Banking / RWA | Fresh Candidate (Reserve) |

### Strict Exclusion Verification
The following 52 tokens evaluated across prior Robinhood rounds were **strictly excluded** from trade routing:
`YMB`, `HYDX`, `EMPIREX`, `UHI`, `GOO`, `VRAX`, `ELON`, `MOUSTACHE`, `FOMO`, `GH0ST`, `STACK`, `ROO`, `PONS`, `KITSU`, `TYGR`, `Adam`, `Macca`, `CANNACAT`, `IGNITION`, `FITGIRL`, `LOT`, `aHOUSE`, `LORD`, `CASHCAT`, `WRHND`, `GIGATENEV`, `BALANCE`, `TPW`, `NOTCHD`, `RCEPAT`, `PENGU`, `BONNIE`, `NVDA`, `AAPLH`, `MUSK4`, `XSPC`, `IMAGINE`, `HOPE`, `DREAMCOIN`, `CROCODILE`, `TIGRINO`, `SPCX`, `COINBOT`, `DRILL`, `DIVIX`, `PIXELA`, `KYRO`, `RELV`, `NDOF`, `ORBIO`, `CASHFISH`, `P`.

Full audit: [`token-universe-exclusion.json`](./evidence/token-universe-exclusion.json).

---

## 3. Level-2 Liquid Math & Microstructural Price Prediction

### 3.1 Single-Hop Price Movement
In a concentrated liquidity market (Uniswap v4), a swap of size $\Delta x_k$ shifts the current price $P_t^{(k)}$ to $P_{t+1}^{(k)}$ according to:

$$P_{t+1}^{(k)} = P_t^{(k)} \cdot \left(1 + \frac{\Delta x_k \cdot \sqrt{P_t^{(k)}}}{L_k}\right)^2$$

Linearizing for trades within the active tick range where $\Delta x_k \ll L_k / \sqrt{P_t^{(k)}}$:

$$P_{t+1}^{(k)} \approx P_t^{(k)} \left(1 + 2 \kappa_k S_k\right)$$

where $S_k$ is the trade size in USD, and $\kappa_k = \frac{\sqrt{P_t^{(k)}}}{2 L_k}$ represents the marginal price impact slope (in bps/USD).

### 3.2 Multi-Hop Triangular Price Compound Equation
For an $m$-hop triangular route (e.g. $m = 3$ for `USDG -> WETH -> GME -> USDG`), the cumulative terminal exchange rate is given by the product of individual hop transitions:

$$\prod_{k=1}^m P_{t+1}^{(k)} = \prod_{k=1}^m \left[ P_t^{(k)} (1 + 2 \kappa_k S_k) \right] \approx \left(\prod_{k=1}^m P_t^{(k)}\right) \cdot \left(1 + 2 \sum_{k=1}^m \kappa_k S_k\right)$$

The compound price impact parameter for the route is defined as:

$$\kappa_{\text{compound}} = \sum_{k=1}^m \kappa_k$$

---

## 4. Mathematical Proof: The Resting AMM Trilemma

### 4.1 Theoretical Net Profit Function
The net profit function $\Pi(S)$ for a triangular flash loan swap of notional $S$ subject to per-hop LP fees $\phi_k$, price dislocation $\Delta_{\text{spread}}$, and gas cost $C_{\text{gas}}$ is:

$$\Pi(S) = S \cdot \left[ \prod_{k=1}^m (1 - \phi_k) \cdot (1 + \Delta_{\text{spread}}) - 1 \right] - \kappa_{\text{compound}} S^2 - C_{\text{gas}}$$

Approximating to first order:

$$\Pi(S) \approx S \cdot \left( \Delta_{\text{spread}} - \sum_{k=1}^m \phi_k \right) - \kappa_{\text{compound}} S^2 - C_{\text{gas}}$$

Defining the compound fee toll $\phi_{\text{compound}} = \sum_{k=1}^m \phi_k$, positive net returns require:

$$\Delta_{\text{spread}} > \phi_{\text{compound}} + \kappa_{\text{compound}} S + \frac{C_{\text{gas}}}{S}$$

### 4.2 Empirical Evaluation on Robinhood Chain

Across all scanned pools on Uniswap v4 at Block `#97696554`:
- Observed resting tick spread: $\Delta_{\text{spread}} \le 3.9\text{ bps}$ ($0.039\%$).
- Compound 3-hop pool fees: $\phi_{\text{compound}} = 30 + 30 + 35 = 95\text{ bps}$ ($0.95\%$).
- Net edge before slippage:
  $$\Delta_{\text{spread}} - \phi_{\text{compound}} = 3.9\text{ bps} - 95.0\text{ bps} = \mathbf{-91.1\text{ bps}}$$

Because the linear fee drag exceeds resting price dislocation by over $91\text{ bps}$, the first derivative $\Pi'(S) < 0$ for all $S > 0$. The optimal borrow size on resting depth is strictly $S^* = 0.00\text{ USD}$.

---

## 5. Candidate Route Evaluations & Sizing Matrix Sweep

| Topology | Path | Raw Dislocation | Fee Hurdle | Net Edge | Slippage ($\kappa$) | Net Margin ($S^*$) |
|---|---|---|---|---|---|---|
| **Triangular 1** | `USDG -> WETH -> GME -> USDG` | $+3.9\text{ bps}$ | $95.0\text{ bps}$ | $-91.10\text{ bps}$ | $16.5\text{ bps/k}$ | **-$16.50 USD** |
| **Triangular 2** | `USDG -> WETH -> TSLA -> USDG` | $+3.8\text{ bps}$ | $95.0\text{ bps}$ | $-91.20\text{ bps}$ | $17.2\text{ bps/k}$ | **-$16.50 USD** |
| **Triangular 3** | `USDG -> WETH -> HARBOR -> USDG` | $+3.7\text{ bps}$ | $95.0\text{ bps}$ | $-91.30\text{ bps}$ | $18.0\text{ bps/k}$ | **-$16.50 USD** |
| **Triangular 4** | `WETH -> RUNNER -> CITI -> WETH` | $+3.6\text{ bps}$ | $125.0\text{ bps}$ | $-121.40\text{ bps}$ | $22.4\text{ bps/k}$ | **-$24.80 USD** |
| **2-Leg Split** | `GME/WETH + TSLA/WETH (4 swaps)` | $+3.4\text{ bps}$ | $80.0\text{ bps}$ | $-76.60\text{ bps}$ | $14.1\text{ bps/k}$ | **-$12.40 USD** |

### Dynamic Size Sweep Matrix ($S^*$ vs. Fee Deficit)

| Sizing ($S$) | Status | On-Chain Revert Signature | Actual Profit | Realized Fee Deficit |
|---|---|---|---|---|
| **$100 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$0.95 USD** |
| **$250 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$2.55 USD** |
| **$500 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$5.66 USD** |
| **$1,000 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$13.54 USD** |
| **$5,000 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$156.61 USD** |
| **$25,000 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$3,005.28 USD** |
| **$54,600 USD** | **BLOCKED** | `InsufficientProfit(actual=0, min=10000000)` | $0.00 | **-$13,746.46 USD** |

---

## 6. Preflight Simulation Shield & Capital Preservation

- **Profit Hurdle Condition**: $\text{Net\_Profit\_USD} > \$10.00$
- **Simulation Verdict**: $0\text{ of }5$ route topologies cleared the hurdle.
- **Safety Intercept Action**: In accordance with `enforce-profit-hurdle-hard-stop`, transaction dispatch was terminated off-chain.
- **Operator Wallet Status**:
  - `ETH Balance`: `0.002057009699412 ETH` before $\to$ `0.002057009699412 ETH` after ($100\%$ preserved).
  - `USDG Balance`: `0.000000 USDG` before $\to$ `0.000000 USDG` after ($100\%$ preserved).
  - Gas wasted: $0\text{ wei}$ ($0.000000\text{ ETH}$).

Evidence artifacts: [`scan-results.json`](./evidence/scan-results.json) · [`delivery-verification.json`](./evidence/delivery-verification.json).
