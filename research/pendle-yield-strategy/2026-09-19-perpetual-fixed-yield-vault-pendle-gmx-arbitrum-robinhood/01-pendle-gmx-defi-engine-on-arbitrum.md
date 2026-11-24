# 01 — The Arbitrum DeFi Engine: GMX v2 GM Liquidity & Pendle Yield Stripping

> **Session:** 2026-09-19 · **Topic:** Deep Technical Mechanics of GMX v2 Liquidity, Pendle PT Yield Stripping, and Delta-Neutral Basis Hedging  
> **Deployment Target:** Arbitrum One (Chain ID 42161)  
> **Core Protocols:** GMX v2 (`GMX-Market`), Pendle Finance (`v2-amm`), Morpho Blue Arbitrum

---

## 1. GMX v2 GM Pool Mechanics

### 1.1 The Architecture of Isolated GM Pools
In GMX v2, liquidity is separated into isolated two-asset pools called **GMX Market Tokens (`GM`)**. Each GM pool supports perpetual trading for a specific underlying asset against a backing collateral asset:
- `GM-ETH/USDC`: Supports ETH perpetual futures backed by WETH (long asset) and USDC (short asset).
- `GM-BTC/USDC`: Supports BTC perpetual futures backed by WBTC and USDC.

Unlike GMX v1's multi-asset index pool (`GLP`), GMX v2's isolated GM pools isolate liquidation risk, allowing independent fee parameters, dynamic open interest caps, and custom borrowing fees.

### 1.2 GM Valuation & Cash Flow Formula
The Net Asset Value (NAV) of a GM token is calculated dynamically on-chain using Chainlink low-latency data feeds:

$$V_{\text{GM}} = \frac{V_{\text{long}} + V_{\text{short}} - \text{NetTraderPnL} + \text{AccruedFees}}{\text{TotalGMShares}}$$

Where:
- $V_{\text{long}}$: The USD valuation of the pool's long asset reserve ($Q_{\text{long}} \times P_{\text{long}}$).
- $V_{\text{short}}$: The USD valuation of the short asset reserve ($Q_{\text{short}}$).
- $\text{NetTraderPnL}$: The net unrealized profit/loss across all active perpetual positions. If traders are net winning, pool NAV decreases; if traders are net losing, pool NAV increases.
- $\text{AccruedFees}$: Cumulative trading fees, position opening/closing fees ($0.05\% - 0.07\%$), and hourly utilization borrowing fees:
  $$\text{BorrowFeePerHour} = \frac{\text{TotalBorrowed}}{\text{TotalReserve}} \times \text{BaseBorrowRate}$$

### 1.3 The Volatility Drag of Raw GM Tokens
While GM pools consistently generate gross annualized yields of $15\% - 35\%$, the returns are highly variable:
1. **Trader PnL Volatility**: Market trend runs can lead to temporary trader gains, reducing pool NAV.
2. **Imbalance Skew**: When long and short open interest diverge, the pool pays funding fees to balance the skew.
3. **Floating APR**: Weekly returns swing between $4\%$ and $50\%$, making raw GM tokens unsuitable for retail fixed-yield products.

---

## 2. Pendle Yield Stripping: Converting Floating GM Fees into Fixed Income

Pendle Finance transforms volatile GM yields into **pure, guaranteed fixed income** through its Standardized Yield (SY) tokenization protocol.

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        PENDLE YIELD STRIPPING MECHANICS                                │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│                           [ GMX v2 GM Token ]                                          │
│                                    │                                                   │
│                                    ▼                                                   │
│                           [ SY-GM Wrapper ]                                            │
│                           (Standardized Yield)                                         │
│                                    │                                                   │
│                                    ▼                                                   │
│                    ┌───────────────┴───────────────┐                                   │
│                    ▼                               ▼                                   │
│         [ PT-GM (Principal Token) ]     [ YT-GM (Yield Token) ]                        │
│         - Fixed Redemption Value        - Floating GM Fee Stream                       │
│         - Guaranteed Fixed APY          - Absorbs Trader PnL Variance                  │
│         - Zero Trader PnL Risk          - High Volatility Beta                         │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### 2.1 The Mathematics of `PT-GM`
When 1 unit of `SY-GM` is split into `PT-GM` and `YT-GM`:
$$1 \text{ SY-GM} \longrightarrow 1 \text{ PT-GM} + 1 \text{ YT-GM}$$

- **PT-GM (Principal Token)** guarantees that 1 unit of `PT-GM` can be redeemed for exactly 1 unit of underlying asset at maturity $T_0$:
  $$\text{Redemption Value at } T_0 = \$1.0000 \text{ (Par)}$$
- Prior to maturity, `PT-GM` trades at a discount $P_{\text{PT}} < 1.0$ determined by the Pendle v2 AMM logit curve:
  $$\text{Fixed Implied APY} = \left( \frac{1}{P_{\text{PT}}} \right)^{\frac{365}{T_{\text{remaining}}}} - 1$$

### 2.2 Why `PT-GM` Eliminates the Trader PnL Risk
This is the core insight of the Arbitrum DeFi Engine:
> **The PT-GM Invariant:** The holder of `PT-GM` is mathematically insulated from GMX trader PnL fluctuations. All fee volatility, negative funding rate periods, and trader winnings are absorbed entirely by the `YT-GM` holder.

For the **Perpetual Fixed-Yield Vault**, holding `PT-GM` delivers institutional-grade certainty:
- If GMX traders win millions in a bull market, `PT-GM` still redeems at $1.0000$ at $T_0$.
- The vault locks in a guaranteed $12.0\% - 16.5\%$ fixed return on equity without downside exposure.

---

## 3. Delta-Neutral Basis & Funding Rate Hedging

To ensure the vault maintains pure USD dollar capital preservation, the underlying asset exposure of `GM-ETH/USDC` must be neutralized.

```
[ Vault Deposits $1,000,000 USDC into GM-ETH/USDC ]
                 │
                 ├─► 50% Allocated to WETH ($500,000)
                 └─► 50% Allocated to USDC ($500,000)
                           │
                           ▼ (Delta Neutralizer)
[ Open 1x Short ETH Perp on GMX v2 ]
  - Position Size: -$500,000 ETH
  - Net Delta: exactly $0.00
  - Net Cash Flow: Base GM Yield + Hourly Perp Funding Rate
```

### 3.1 Cash Flow Yield Equation
$$\text{Yield}_{\text{total}} = \text{FixedYield}_{\text{PT-GM}} + \text{FundingRate}_{\text{short}}$$

In standard crypto market regimes, perpetual futures trade at a premium to spot (annualized basis of $+5\% \text{ to } +12\%$). Because long perp traders pay short perp holders, the 1x short position generates an additional positive cash flow overlay, boosting the gross yield of the engine to **$14\% - 20\%$ annualized**.

---

## 4. The 8-Hop Atomic Auto-Rollover Loop

Because `PT-GM` has a fixed duration (e.g. 90 days), the vault must continuously roll the position forward to make the fixed yield perpetual.

On Arbitrum One, the vault utilizes the **atomic flash rollover router** ([`IsolatedVaultRolloverRouter.sol`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-loan-rollover-in-isolated-vaults/03-smart-contract-architecture-and-atomic-execution.md#L45)):

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                        ARBITRUM 8-HOP ATOMIC ROLLOVER SEQUENCE                         │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│  [Step 1] Flash borrow USDC from Morpho Blue Core Arbitrum (0% fee).                   │
│  [Step 2] Repay outstanding leveraged loan in Market_Old.                              │
│  [Step 3] Withdraw unencumbered matured PT-GM-26DEC.                                   │
│  [Step 4] Call Pendle Router to redeem matured PT-GM 1:1 for GM tokens.                │
│  [Step 5] Swap GM tokens into new discounted PT-GM-26MAR via Pendle AMM router.        │
│  [Step 6] Supply new PT-GM-26MAR into Morpho Market_New.                               │
│  [Step 7] Borrow USDC from Market_New.                                                 │
│  [Step 8] Settle initial flash loan. Transaction finishes in 1 block.                  │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

- **Execution Latency**: 1 block ($\approx 250\text{ms}$ on Arbitrum Nitro).
- **Execution Cost**: $\approx 320,000 \text{ gas} \times 0.1 \text{ Gwei} \approx \mathbf{\$0.08 - \$0.22}$.
- **Capital Outlay**: **$\$0.00$** (100% self-funded via flash liquidity).

In the next artifact ([`02-robinhood-chain-orbit-architecture-and-rwa-expansion.md`](./02-robinhood-chain-orbit-architecture-and-rwa-expansion.md)), we examine Robinhood Chain's Arbitrum Orbit infrastructure and how this high-yield engine connects to retail consumers.
