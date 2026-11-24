# 03 — Hidden Token Pre-Pump Radar & Production Sentinel Strategy

## 1. Mathematical Framework for Detecting Pre-Pump Accumulation

By analyzing real-time on-chain liquidity depth across multiple sizing tranches, an algorithmic agent can detect structural anomalies in automated market maker pools before retail price pumps occur.

We define three key metrics:

### 1. Depth Slippage Ratio ($\Psi$)
The percentage price drift resulting from a $100\times$ increase in swap input size (from Micro $8.30 USD to Whale $830.00 USD):
$$\Psi = \left(\frac{P_{\text{Whale}} - P_{\text{Micro}}}{P_{\text{Micro}}}\right) \times 10^4 \quad (\text{basis points})$$

### 2. Round-Trip Spread Degradation ($\Delta S$)
The difference in round-trip conversion cost ($A \rightarrow B \rightarrow A$) between Micro and Whale tranches:
$$\Delta S = S_{\text{Whale}} - S_{\text{Micro}} \quad (\text{bps})$$

### 3. Cross-Venue Provider Dislocation ($\Omega$)
The price difference between the cheapest buying venue and the most expensive selling venue:
$$\Omega = \left(\frac{P_{\text{venue}_A}^{\text{bid}} - P_{\text{venue}_B}^{\text{ask}}}{P_{\text{venue}_B}^{\text{ask}}}\right) \times 10^4 \quad (\text{bps})$$

```
+-----------------------------------------------------------------------------------+
|               Three-Tier Token Liquidity & Pre-Pump Classification                |
|                                                                                   |
|  [Class I: Ultra-Deep Accumulation]    [Class II: Two-Sided Active]               |
|   Metric: Psi < 60 bps                  Metric: 60 <= Psi <= 500 bps              |
|   Significance: Institutional capital    Significance: Balanced retail & market   |
|   has laid dense concentrated ticks;    maker activity; low directional bias.     |
|   whale-ready for massive volume.       Tokens: SCA, BLUB, HIPPO                  |
|   Tokens: DEEP, WAL, CETUS, NS                                                    |
|                                                                                   |
|  [Class III: Hollowed Liquidity / Pump-Vulnerable]                                |
|   Metric: Psi > 1,000 bps                                                         |
|   Significance: Ask depth has been completely drained from upper ticks.           |
|   A minor capital inflow triggers an immediate parabolic price spike.             |
|   Token: FUD (Psi = 1,931.5 bps / 19.32% price jump on $830 USD)                  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Deep Dive: The Hidden Movers

### Candidate A: `FUD` (The Immediate Pump Candidate)
- **Empirical State:**
  - Micro Buy (10 SUI): 1 SUI = $22,887$ FUD (Price: $4.3692 \times 10^{-5}$ SUI)
  - Whale Buy (1,000 SUI): 1 SUI = $19,182$ FUD (Price: $5.2131 \times 10^{-5}$ SUI)
  - **$\Psi = 1,931.5$ bps (19.32% Price Increase)**
  - **Round-Trip Penalty:** **-3,327 bps (-33.27%)**
- **Structural Cause:** LPs on Turbos have withdrawn upper-tick concentrated liquidity. The order book above current spot is essentially a void.
- **Pre-Pump Playbook:**
  1. A single market order of just $1,500–$3,000 USD will propel FUD up $> 35-50\%$.
  2. Whales or insiders accumulating in this regime will push prices through empty ticks with minimal capital expenditure.
  3. **Sentinel Strategy:** Listen to Sui DAG transactions mentioning the FUD package ID (`0x76cb81...`). When a buy order $> 200$ SUI is detected, broadcast a follow-on PTB within the same checkpoint to capture the upward momentum before arbitrageurs restore parity.

### Candidate B: `WAL` (Walrus Protocol — Institutional Pre-Launch Wall)
- **Empirical State:**
  - Micro Buy: Price = $3.2961 \times 10^{-2}$ SUI
  - Whale Buy: Price = $3.2983 \times 10^{-2}$ SUI
  - **$\Psi = 6.8$ bps (0.068% Price Increase)**
  - **Round-Trip Spread:** **-7.0 bps to -18.0 bps**
- **Structural Cause:** Cetus CLMM has been seeded with massive concentrated capital ranges by institutional market makers.
- **Significance:** In DeFi, ultra-tight slippage on a secondary protocol token is a prime indicator that institutional backers have positioned liquidity in anticipation of a major catalyst (e.g. Walrus mainnet token generation event, exchange listings, or ecosystem incentives). The token has a deep floor and zero downside slippage risk.

### Candidate C: `DEEP` & `CETUS` (The Infrastructure Core)
- **`DEEP`:** $\Psi = 2.5$ bps; 100x slippage is virtually zero. Flow shifts smoothly between Cetus and DeepBook v3.
- **`CETUS`:** $\Psi = 12.4$ bps; routes dynamically between Cetus DLMM, DeepBook v3, and DipCoin. Whale size triggers a 48 bps cross-venue spread between DeepBook and DipCoin.

---

## 3. Production Implementation into Standing Sentinels

We translate these discoveries into concrete upgrades for our active background daemon (`scripts/fast-sui-sentinel.ts`):

```
+-----------------------------------------------------------------------------------+
|               Upgraded Sui Fast Sentinel Production Architecture                  |
|                                                                                   |
|  [Stream 1: Real-Time NAVI Insolvent Borrower Radar] (1.5s loop)                 |
|   Monitors 44 stream borrowers; triggers 0% DeepBook flashloan liquidation       |
|                                                                                   |
|  [Stream 2: Cross-Venue Spatial Dislocation Engine] (Sub-500ms trigger)          |
|   Targets wide cross-venue gaps:                                                  |
|   - NAVX: Buy DeepBook v3 -> Sell Cetus (152 bps gap)                            |
|   - CETUS: Buy DeepBook v3 -> Sell DipCoin (48 bps gap)                           |
|   - SCA: Buy Cetus -> Sell Bluefin (32 bps gap)                                  |
|                                                                                   |
|  [Stream 3: Hollow-Liquidity Pre-Pump Pulse Detector]                             |
|   Watches FUD & low-cap Turbos/Cetus pools for sudden depth shifts or tx spikes   |
|                                                                                   |
|  [Universal Guard Shield]                                                         |
|   sui_dryRunTransactionBlock off-chain preflight -> $0.00 gas loss on reverts     |
+-----------------------------------------------------------------------------------+
```

### TypeScript Sentinel Integration Logic

```typescript
// Spatial Dislocation & Pre-Pump Evaluator for fast-sui-sentinel.ts
export async function evaluateSuiSpatialAndPumpSignals(
  cetus: AggregatorClient,
  tokens: Array<{ symbol: string; type: string; decimals: number }>
) {
  for (const token of tokens) {
    // 1. Evaluate Whale Sizing Dislocation (1,000 SUI)
    const quoteBuy = await cetus.findRouters({
      from: SUI_TYPE,
      target: token.type,
      amount: 1_000_000_000_000,
      byAmountIn: true
    });

    if (quoteBuy && quoteBuy.paths.length > 0) {
      const buyProvider = quoteBuy.paths[0]?.provider;
      const tokenOut = Number(quoteBuy.amountOut);

      const quoteSell = await cetus.findRouters({
        from: token.type,
        target: SUI_TYPE,
        amount: tokenOut,
        byAmountIn: true
      });

      if (quoteSell && quoteSell.paths.length > 0) {
        const sellProvider = quoteSell.paths[0]?.provider;
        const suiReturn = BigInt(quoteSell.amountOut);
        const spreadBps = Number((suiReturn - 1_000_000_000_000n) * 10000n / 1_000_000_000_000n);

        // Detect Spatial Cross-Venue Arbitrage Opportunity
        if (buyProvider !== sellProvider && spreadBps > 0) {
          console.log(`🚨 [SPATIAL ARBITRAGE ACTIVE] Pair: ${token.symbol} | Buy: ${buyProvider} -> Sell: ${sellProvider} | Spread: +${spreadBps} bps`);
          // Dispatch PTB simulation shield and execution
        }
      }
    }
  }
}
```

---

## 4. Invariant Rules & Risk Protections

1. **Zero Capital at Risk:** All spatial arbitrage and liquidation strikes are backed 100% by **0.00% fee DeepBook v3 flash loans** (`borrow_flashloan_base` / `borrow_flashloan_quote`).
2. **Preflight Simulation Shield:** Transactions are **never** broadcast to Sui validators without passing `sui_dryRunTransactionBlock` off-chain. Reverted simulations cost $0.00 gas, preserving operator treasury balances.
3. **Slippage Limits:** On hollowed-liquidity tokens (`FUD`), slippage parameters must be strictly bounded at $\le 1.0\%$ to avoid absorbing toxic tail slippage from multi-tick exhaustion.
