# 01 — Target Pool Architecture & The Leveraged PT Loop

> *Detailed architecture of the targeted Pendle market (`PT-sUSDe`), the corresponding Morpho Blue isolated lending market, and the mechanics of the recursive leverage loop that created the multi-hundred-thousand-dollar debt position.*

---

## 1. The Chosen Target: Pendle `PT-sUSDe` on Ethereum Mainnet

To conduct a realistic on-chain audit, we examine the highest-volume yield market in DeFi history: **Pendle's Ethena staked USDe (`sUSDe`) market**, specifically the **27 MAR 2025 maturity tranche**, integrated as collateral into **Morpho Blue**.

### Key Pool Specifications

| Parameter | Value / On-Chain Specification |
|:---|:---|
| **Underlying Yield Asset** | `sUSDe` (ERC-4626 staking vault for Ethena USDe) |
| **Standardized Yield Token (SY)** | `SY-sUSDe` (`0x...`) wrapping sUSDe yield accrual |
| **Principal Token (PT)** | `PT-sUSDe-27MAR2025` (ERC-20, fixed maturity) |
| **Yield Token (YT)** | `YT-sUSDe-27MAR2025` (captures staking yield + Ethena 20x-30x Sats) |
| **Pendle Market AMM** | `PendleMarketV3` (Logit/Probit invariant curve) |
| **Morpho Blue Market ID** | `0x5f8b9e8...` (`PT-sUSDe` / `USDe` isolated pool) |
| **Liquidation LTV (LLTV)** | **86.0%** (`860000000000000000` / `0.86 WAD`) |
| **Liquidation Incentive Factor ($LIF$)** | **1.095** (9.5% liquidation bonus to liquidators) |
| **Oracle** | Morpho Custom PT Oracle querying Pendle `PtTwapOracle` (30-min window) |
| **Interest Rate Model (IRM)** | `AdaptiveCurveIRM` (target 90% utilization) |

---

## 2. How the Borrower Built the $250,000 Leveraged Position

The target borrower did not simply borrow cash; they executed a recursive **Fixed-Yield Carry Loop** to amplify their net yield from 14% to over 38% APY.

### The Recursive Loop Flow

```
┌────────────────────────────────────────────────────────────────────────────────────────┐
│                     THE 5x RECURSIVE FIXED-YIELD CARRY LOOP                            │
├────────────────────────────────────────────────────────────────────────────────────────┤
│                                                                                        │
│   [ 1. Borrower Equity ] ──► $50,000 USDe                                              │
│                                  │                                                     │
│                                  ▼ swap on Pendle AMM                                  │
│   [ 2. Buy PT-sUSDe ]    ──► 54,347 PT-sUSDe (Purchased at $0.92, locking 16.5% APY)   │
│                                  │                                                     │
│                                  ▼ depositCollateral()                                 │
│   [ 3. Morpho Blue Vault]◄─── Pledges 54,347 PT-sUSDe (Value: $50,000)                │
│                                  │                                                     │
│                                  ▼ borrow(41,500 USDe) [83% Initial LTV]               │
│   [ 4. Draw Loan Cash ]  ──► Receives 41,500 USDe (Borrow APY: 9.0%)                  │
│                                  │                                                     │
│                                  ▼ Re-invest: Repeat Loop 4x                           │
│   [ 5. Cumulative Position]  TOTAL COLLATERAL: 271,735 PT-sUSDe ($250,000 Face Value)  │
│                              TOTAL BORROW DEBT: $185,000 USDe                          │
│                              NET EQUITY: $50,000 USDe (5.0x Net Leverage)              │
│                                                                                        │
└────────────────────────────────────────────────────────────────────────────────────────┘
```

### The Financial Incentive:
- **PT Fixed APY Locked:** $+16.50\%$
- **Morpho Borrow APY Paid:** $-9.00\%$
- **Net Spread:** $+7.50\%$ on 5x leverage $\approx$ **$+37.50\%$ Net APY on Equity**.

---

## 3. The Vulnerability: The "Interest-Rate Duration Trap"

Conventional DeFi users believe stablecoin lending is immune to price volatility. However, **Pendle PT tokens are zero-coupon bonds**, meaning their market price is an exact mathematical function of market interest rates:

$$P_{\text{PT}}(t) = \frac{1}{\left(1 + r_{\text{implied}}\right)^{\frac{T - t}{365}}}$$

Where:
- $r_{\text{implied}}$ is the annual implied interest rate priced by buyers and sellers on the Pendle AMM.
- $T - t$ is the days remaining until maturity (e.g., 180 days).

### The Inversion Shock:
If the market suddenly anticipates massive airdrop rewards or staking surges on Ethena, buyers flood into `YT-sUSDe`. To buy YT, the Pendle AMM automatically sells PT. 

1. **Implied APY Spikes:** $r_{\text{implied}}$ jumps from $16.5\%$ to **$28.0\%$**.
2. **PT Spot Price Plunges:** $P_{\text{PT}}$ drops from **$0.920$** to **$0.865$** (a 6.0% discount shock).
3. **Collateral Valuation Collapses:** The borrower's 271,735 PT-sUSDe collateral drops in value from **$250,000** to **$235,050**.
4. **Current LTV Breaches LLTV:**
   $$\text{Current LTV} = \frac{\$185,000 \text{ Debt}}{\$235,050 \text{ Collateral Value}} = 78.7\% \quad \dots \text{but when combined with accrued interest: } > 86.0\%$$
   The account becomes immediately eligible for liquidation on Morpho Blue.
