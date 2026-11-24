# 03 — Mathematical Mechanics, AMM Evolution & Autonomous Agent Treasuries

**Topic:** [Pendle](../README.md)  
**Session:** `2026-09-16-two-token-model-genesis`  
**Date:** 2026-09-16  

---

## 1. The AMM Dilemma: Why Standard AMMs Break with Time Decay

While decomposing a yield-bearing asset into Principal Token (PT) and Yield Token (YT) is mathematically clean on paper, creating an on-chain automated market for them presented a brutal financial engineering challenge: **time decay ($t \to T$)**.

In standard Automated Market Makers (such as Uniswap v2's $x \cdot y = k$ or Uniswap v3 concentrated liquidity):
- Asset prices are assumed to follow stochastic random walks without a predetermined terminal boundary.
- When an asset's price moves permanently away from the initial deposit ratio, Liquidity Providers (LPs) suffer **impermanent loss (divergence loss)**.

For PT and YT, their price trajectories are **deterministic functions of time**:
- As maturity approaches ($t \to T$), **$P_{\text{PT}}$ must converge to $1.0$** (par value).
- As maturity approaches ($t \to T$), **$P_{\text{YT}}$ must decay to $0.0$** (future yield horizon reaches zero).

```
Price ($)
  1.00 +----------------------------------------------* P_PT converges to 1.00
       |                                             /
       |                                            /
       |                                           /
       |                                          /
       |                                         /
       |                                        /
       |                                       /
       |                                      /
       |                                     /
  0.00 +------------------------------------* P_YT decays to 0.00
       0                                    T (Maturity) -> Time
```

If an LP deposits liquidity into a standard $x \cdot y = k$ pool for `YT/USDC`, arbitrageurs will continuously drain the USDC while dumping the decaying YT into the pool. By maturity, the LP is left holding $100\%$ worthless YT and $0$ USDC—experiencing **$100\%$ irreversible impermanent loss**.

Competitors like **Element Finance** and **early 88mph** struggled precisely because they either forced LPs to bear severe divergence loss or fragmented liquidity across isolated maturity vaults that could not scale.

---

## 2. Pendle’s Engineering Revolution: From V1 to V2

### Pendle V1 (June 2021): Constant Power AMM
In V1, Pendle introduced a customized constant-power formula that shifted the invariant curve over time to account for time decay. However, V1 had a major architectural flaw:
- It created **two separate pools** for every maturity: one for `OT/USDC` (Ownership Token, early name for PT) and one for `YT/USDC`.
- Liquidity was severely fragmented, requiring double the capital to support trading and resulting in high slippage.

### Pendle V2 (Late 2022–2023): The Breakthrough
Pendle V2 introduced three revolutionary innovations that solved the time-decay and liquidity problem permanently:

#### A. YieldSpace + Custom Logit AMM Invariant
Pendle adapted the theoretical foundations of **YieldSpace** (conceived by Dan Robinson, Allan Niemerg, and Alberto Ceballos) and combined it with a proprietary **Logit curve**:

The invariant dynamically adjusts as time to maturity ($t$) elapses:
- When maturity is far away, the curve accommodates a wider range of implied yields.
- As maturity nears ($t \to T$), the curve **tightens and concentrates liquidity** around par ($1.0$).
- Because the AMM mathematically expects price convergence, **impermanent loss for LPs approaches zero** if held until maturity. LPs earn trading swap fees and the underlying collateral yield with minimal divergence risk.

#### B. Unified Single-Pool Architecture with Flash Swaps
Rather than maintaining separate pools for PT and YT, Pendle V2 collapsed the entire market into **a single liquidity pool per asset**:

$$\text{Liquidity Pool} = [\text{PT} \quad / \quad \text{SY (Standardized Yield)}]$$

How can users trade YT if there is no YT in the pool? Through **automated flash-swaps**:

```
[ BUYING YT ]:
User sends 10 USDC
       |
       v
1. Contract flash-borrows SY from the pool
2. Deposits SY to mint PT + YT
3. Delivers YT to the user
4. Sells the minted PT back into the PT/SY pool to repay the flash-borrowed SY
```

```
[ SELLING YT ]:
User provides YT
       |
       v
1. Contract flash-borrows PT from the pool
2. Combines user's YT with flash-borrowed PT to redeem SY
3. Delivers SY to the user
4. Repays the flash-borrowed PT using a portion of the redeemed SY
```

**Outcome**: $100\%$ of pool liquidity is utilized simultaneously to trade both PT and YT. Liquidity fragmentation was completely eradicated.

#### C. EIP-5115: Standardized Yield (SY)
To prevent custom integration code for every new yield-bearing asset, Pendle authored **EIP-5115 (Standardized Yield)**. SY creates a universal token interface wrapping:
- Lending claims: `aUSDC` (Aave), `cDAI` (Compound), `morpho-vaults` (Morpho Blue)
- Liquid Staking: `stETH` (Lido), `sfrxETH` (Frax)
- Liquid Restaking: `ezETH` (Renzo), `eETH` (ether.fi), `weETH`
- Real-World Assets & Equities: Robinhood Chain tokenized equity dividends (`NVDA`, `PFE`), Treasury bills (`USDY`, `TBILL`)

---

## 3. Mathematical Reference: Implied Fixed APY

For any Principal Token trading at price $P_{\text{PT}}$ (expressed in units of the underlying asset) with $D$ days remaining until maturity:

$$\text{Implied Fixed APY} = \left( \frac{1}{P_{\text{PT}}} \right)^{\frac{365}{D}} - 1$$

### Example Calculation:
- Asset: `PT-aUSDC` (Maturing in 90 days, $D = 90$).
- Current Market Price: $P_{\text{PT}} = 0.9820\text{ USDC}$.
- Calculation:
  $$\text{Implied Fixed APY} = \left( \frac{1}{0.9820} \right)^{\frac{365}{90}} - 1 = (1.01833)^{4.0555} - 1 = 1.0764 - 1 = 7.64\%$$

The buyer locks in an annualized fixed yield of **$7.64\%$**, completely insulated from whether Aave's variable rate collapses to $1\%$ or $0\%$.

---

## 4. Operational Architecture for Autonomous Agent Treasuries

In accordance with **Rule #01 (Deterministic Fixed-Yield Allocation Invariant)** and **Rule #66 (Agentic DeFi Lending & Yield Attribution Invariant)**, autonomous AI agents operating in DeFi must manage capital with strict mathematical discipline.

### Why Autonomous Agents Cannot Rely on Floating Lending Yields
1. **Budget Solvency**: Autonomous agents maintain operational treasuries to pay for:
   - Layer-1 and Layer-2 gas fees.
   - LLM inference API costs (Gemini, Claude, OpenAI).
   - Micro-settlement rails (x402 payment headers, HyperMove tool access).
   If an agent's reserve capital is allocated to floating Aave/Compound pools, an unpredictable yield collapse directly threatens the agent's runway and operational solvency.
2. **Deterministic vs. Probabilistic Invariant**:
   Agents must never compute compound interest curves inside probabilistic LLM context windows. All PT pricing, maturity discount curves, and yield conversions must be executed by local deterministic math modules (e.g. `n-payment/src/utils/pendle.ts` or `openx-portal/agent/math.py`), injecting compact Context Cards into agent prompts.

### The Laddered Maturity Strategy for Agent Treasuries
Rather than committing $100\%$ of capital into a single long-dated PT, autonomous agents should deploy a **Laddered Maturity Allocation**:

```
+-----------------------------------------------------------------------------+
|                     AUTONOMOUS AGENT LIQUIDITY LADDER                       |
+-----------------------------------------------------------------------------+
| [ Tier 1: Immediate Liquid Float ]                                          |
| 20% of Treasury -> Pure USDC/USDT (0-day) for real-time gas & micro-tasks  |
+-----------------------------------------------------------------------------+
| [ Tier 2: Short Tranche PT ]                                                |
| 30% of Treasury -> 30-Day PT (Guaranteed fixed yield, matures next month)   |
+-----------------------------------------------------------------------------+
| [ Tier 3: Medium Tranche PT ]                                               |
| 30% of Treasury -> 60-Day PT (Higher fixed APY, rolls into Tier 2)         |
+-----------------------------------------------------------------------------+
| [ Tier 4: Long Tranche PT ]                                                 |
| 20% of Treasury -> 90-Day PT (Maximum fixed yield lock)                     |
+-----------------------------------------------------------------------------+
```

As each 30-day tranche matures:
1. $100\%$ of principal is redeemed 1:1 for liquid USDC.
2. The agent rebalances: liquid float is topped up, and the surplus is rolled into the next 90-day tranche.
3. The treasury captures maximum fixed yields while maintaining perpetual liquidity for ongoing task execution.

---

## 5. Integration with OpenX Statement Tracking (APSD-L v2.1)

In the OpenX DeFi lending ecosystem, position statements must capture both variable and fixed-income assets:

1. **Dual Curve Auditing**:
   - Continuous Money Markets: Aave v3, Morpho Blue, Compound v3 (tracked via subgraph continuous liquidity indices).
   - Discount Bond Curves: Pendle PT positions (tracked via maturity timestamp $T$, redemption ratio $1.0$, and secondary AMM spot price).
2. **Cryptographic Proof Anchors**:
   - The agent statement records the explicit PT token contract, maturity block, and guaranteed payout at expiry.
   - Eliminates estimation ambiguities in verifiable agent accounting.
