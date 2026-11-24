# Dynamic Pool Expansion Architecture: Breaking the Static WETH/USDC Trap

## 1. Why Flashloan Prompt v4 Got Stuck on WETH/USDC

Across recent rounds (R68–R72 on Base, R19–R22 on Arbitrum), the flashloan engine has scanned dozens of pools during discovery but repeatedly evaluated only two Uniswap v3 pools of WETH/USDC. This occurred due to five specific structural bottlenecks in prompt v4:

1. **The Static Anchor Parameter Trap**:
   In Prompt v4 lines 18–19, the dynamic packet declares:
   ```yaml
   asset_addresses: []
   borrow_asset: null
   ```
   Line 43 specifies: *"Missing network/assets require clarification while independent capability/recall work continues."*
   Because callers omit explicit token lists, agents continually reused the historical WETH/USDC anchor pair as an explicit fallback assumption.

2. **Reviewed Deployments Conflation**:
   The public MCP capability output (`capabilities.json`) lists `reviewed_deployments` with only 2 pool addresses on Base (`0xd0b5...` and `0x6c56...`). Operational scripts took this advisory list as a hard execution filter, tagging all other 58 discovered pools with:
   `"state_selection_reason": "Outside reviewed snapshot subset; no venue inference from labels"`.

3. **Two-Pool Single-Pair Mathematical Formulation**:
   Prompt v4 lines 88–98 provide the formula:
   $$P(B/A) = \frac{\text{sqrtPriceX96}^2}{2^{192}} \cdot 10^{\text{decimalsA} - \text{decimalsB}}$$
   $$\text{Spot gap bps} = (\text{sellPrice} / \text{buyPrice} - 1) \times 10000$$
   $$\text{Fee-only screen} = \frac{1 + f_{\text{flash}}}{(1 - f_{\text{buy}})(1 - f_{\text{sell}})}$$
   This equation is strictly valid only for an infinitesimal two-pool cycle of the identical token pair $(A, B)$. It cannot evaluate cross-asset triangular routes ($A \to B \to C \to A$) or compare pools across different quote assets without an explicit bridge leg.

4. **Web2 Aggregator Polling Latency vs. On-Chain Canonical State**:
   DexScreener's `price_usd` in discovery is an asynchronous off-chain ticker. Comparing prices across different DexScreener polling windows produces *phantom arbitrage*. To compute an executable price gap, pools MUST be ingested at the exact same block via `flashloan_ingest_l2_tickmap_and_reserves`.

5. **Tool Ingestion Constraint (4 Pools Max)**:
   The L2 snapshot tool has a hard schema limit (`maxItems: 4`). Without an automated ranking and clustering filter, agents defaulted to the two known pools rather than dynamically selecting the top 4 pools from the 60 discovered venues.

---

## 2. The 5-Stage Dynamic Pool Expansion Architecture

```mermaid
flowchart TD
    A["Stage 1: Dynamic Movers Generator<br>(flashloan_get_token_movers)"] --> B["Token Candidate Universe<br>(Top Movers + Core Anchors: 10-30 tokens)"]
    B --> C["Stage 2: Multi-Venue Discovery<br>(flashloan_discover_arbitrage_pools)"]
    C --> D["Pair Clustering & Anti-Poison Gate<br>(Group by asset pair; discard tax > 0%)"]
    D --> E["Stage 3: Pre-Snapshot Spread Ranker<br>Score = Indicative Spread - Fee Toll"]
    E --> F["Top 4 Candidate Pools Selected<br>(Cross-DEX: Uni v3 + Aerodrome + Pancake)"]
    F --> G["Stage 4: L2 Tickmap Snapshot<br>(flashloan_ingest_l2_tickmap_and_reserves)"]
    G --> H["Exact Integer Rational Price & Depth<br>(Block-pinned canonical sqrtPriceX96)"]
    H --> I["Stage 5: Back-Run Sizing S*(T) or Triangular Solve<br>(Direct Cycle or A -> B -> C -> A)"]
```

### Stage 1: Dynamic Movers Generator
Instead of requiring manual token addresses, the agent queries `flashloan_get_token_movers` at the start of each round:
```javascript
flashloan_get_token_movers({
  networks: [network],
  direction: "both",
  min_change_24h_pct: 10,
  min_liquidity_usd: 15000,
  limit_per_chain: 10
})
```
This surfaces tokens with active price momentum (e.g. `ONECOIN` +97.76%, `AERO`, `DEGEN`, `VIRTUAL`).
These candidate tokens are combined with chain-native liquid anchors (`WETH`, `USDC`, `cbBTC`, `USDbC`) to build a dynamic candidate list of 10–30 tokens.

### Stage 2: Multi-Venue Discovery & Anti-Poison Gate
The dynamic token list is supplied to `flashloan_discover_arbitrage_pools`:
- Pools are discovered across all supported venues: **Uniswap v3, Uniswap v2, Aerodrome (Volatile/CLMM), PancakeSwap v3, Alien Base, SushiSwap**.
- **Anti-Poison Gate**:
  - Exclude tokens with unverified bytecode.
  - Exclude tokens with buy/sell transfer tax > 0%.
  - Exclude pools with liquidity < $15,000 USD.

### Stage 3: Pre-Snapshot Cluster Ranking Filter
Discovered pools are grouped into trading-pair clusters $C_k = \{P_1, P_2, \dots, P_m\}$ sharing the same two assets $(A, B)$.
For each cluster with $m \ge 2$ pools, the indicative net spread is computed:
$$\text{Spread}_{\text{indicative}} = \frac{\max(P_i) - \min(P_i)}{\min(P_i)} \times 10000$$
$$\text{FeeToll} = f_{\text{buy}} + f_{\text{sell}} + f_{\text{flash}}$$
$$\Delta_{\text{net}} = \text{Spread}_{\text{indicative}} - \text{FeeToll}$$

**Cluster Ranking Results from Base Discovery Data**:
1. **WETH / native-USDC (27 pools across 12 DEXes)**:
   - Lowest price: Aerodrome volatile ($2,336.54)
   - Highest price: Uniswap v3 100 bp ($2,357.09)
   - Indicative spread: **+91.58 bps**
   - Estimated fee toll: **40.13 bps**
   - Net indicative edge: **+51.46 bps** (Positive edge available across venues!)
2. **USDC / USDbC (20 pools across 14 DEXes)**:
   - Indicative spread: **15.00 bps**, fee toll: 40.13 bps $\implies \Delta_{\text{net}} = -25.12\text{ bps}$.

**Top-4 Pool Selection Rule**:
The top-ranked cluster selects its best pools:
- Pool 1: Lowest-priced buy pool (e.g., Aerodrome volatile $2,336.54).
- Pool 2: Highest-priced sell pool (e.g., Uniswap v3 100 bp $2,357.09 or Uniswap v3 30 bp $2,340.71).
- Pool 3: Deepest anchor liquidity pool (Uniswap v3 30 bp $157.6M).
- Pool 4: Dynamic mover pool (e.g., AERO/USDC or high-momentum pair).
These 4 pools are packed into `flashloan_ingest_l2_tickmap_and_reserves`.

### Stage 4: Dynamic Lender & Collateral Asset Matching
Instead of hardcoding Aave v3 WETH:
- If the selected route's common quote currency is **USDC**, set `lender.asset = USDC` (`0x833589...`, capacity $180M+).
- If the route borrows **WETH**, set `lender.asset = WETH` (`0x420000...`, capacity 19,000+ WETH).
- If Balancer v2 or Uniswap v3 Flash offers zero flashloan fee on the asset, bind that provider dynamically.

### Stage 5: Multi-Hop Triangular Graph Routing
When all direct 2-pool pairs for an asset sit at resting equilibrium (spread < fee toll), the engine activates triangular routing:
$$A \xrightarrow{P_{AB}} B \xrightarrow{P_{BC}} C \xrightarrow{P_{CA}} A$$
Using the verified composite curve solver (`composeCurves` from `price-gap.ts`), the agent computes the compound price product:
$$\Pi = \frac{R_{AB} \cdot R_{BC} \cdot R_{CA}}{(1 + f_{\text{flash}})} \cdot (1 - f_{AB})(1 - f_{BC})(1 - f_{CA})$$
If $\Pi > 1$, triangular arbitrage is cleared and sized via `stationaryInput`.
