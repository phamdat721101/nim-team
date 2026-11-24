# Drop-In Diff Specification: Upgrading /prompt/flashloan-prompt.md to Dynamic Pools

This specification details the exact textual changes required to upgrade `/prompt/flashloan-prompt.md` from static WETH/USDC execution to dynamic multi-venue pool expansion.

---

### Diff 1: Dynamic Run Packet (Lines 15–39)

```diff
@@ -17,4 +17,6 @@
 network: null                        # required verified network; no guessed default
-asset_addresses: []                  # required chain-specific addresses/types
-borrow_asset: null                   # required before sizing
+asset_selection_mode: dynamic        # dynamic | explicit
+asset_addresses: []                  # optional explicit seeds; if empty, generated via flashloan_get_token_movers
+borrow_asset: auto                   # auto | explicit address; resolved dynamically from optimal candidate route
+max_snapshot_pools: 4                # bounded by MCP schema limit (1 to 4)
+min_liquidity_usd: 15000             # minimum pool liquidity threshold for candidate consideration
```

---

### Diff 2: Discovery & Dynamic Candidate Universe (Lines 58–71)

```diff
@@ -58,13 +58,26 @@
 ## 2. Inventory before route selection
 
-Call the verified discovery schema, mapping asset_addresses to its current tokens field:
+1. When asset_selection_mode is 'dynamic' or asset_addresses is empty:
+   Call flashloan_get_token_movers to acquire high-momentum tokens:
+   ```javascript
+   flashloan_get_token_movers({ networks: [network], direction: "both", min_change_24h_pct: 10, min_liquidity_usd, limit_per_chain: 10 })
+   ```
+   Combine returned mover tokens with chain-native liquid anchors (e.g. WETH, USDC, cbBTC, USDbC) to form candidate_tokens (max 30).
+
+2. Call the verified discovery schema using candidate_tokens:
 ```javascript
-flashloan_discover_arbitrage_pools({ network, tokens: asset_addresses, min_liquidity_usd })
+flashloan_discover_arbitrage_pools({ network, tokens: candidate_tokens, min_liquidity_usd })
 ```
 
-Select connected candidates by verified support, independent venues, executable depth and amount-aware edge. Do not require new tokens, large borrowing, fixed weights or additional hops. Provider price_usd can refer to different assets; an unverifiable comparison is null with a reason.
+3. Cluster discovered pools by trading pair across all supported DEX venues (Uniswap v3, Aerodrome, PancakeSwap, Alien Base, SushiSwap).
+4. Rank clusters by net indicative spread:
+   Score = (max(price_usd) - min(price_usd)) / min(price_usd) * 10000 - FeeToll
+5. Select the top-ranked cluster and select up to 4 candidate pools (lowest ask, highest bid, deepest anchor, high-momentum pair).
+6. Pass the selected top 4 pool descriptors into flashloan_ingest_l2_tickmap_and_reserves.
```

---

### Diff 3: State Ingestion & Lender Auto-Binding (Lines 74–85)

```diff
@@ -74,10 +74,16 @@
 ## 3. Canonical state and exact amount-aware economics
 
-Use the current schema of:
+1. Resolve borrow_asset and lender dynamically:
+   - If optimal cluster quote is USDC: lender.asset = USDC, lender.provider = AAVE_V3 (or BALANCER_V2 if 0 fee).
+   - If optimal cluster quote is WETH: lender.asset = WETH, lender.provider = AAVE_V3.
+   - If alternative zero-fee provider exists on the target asset, prioritize zero-fee provider.
+
+2. Ingest canonical state for the selected top 4 pools:
 ```javascript
 flashloan_ingest_l2_tickmap_and_reserves({
   network,
-  lender: { address: lenderAddress, asset: borrow_asset, provider: lenderProvider },
-  pools: reviewedPoolDescriptors
+  lender: { address: resolvedLenderAddress, asset: resolvedBorrowAsset, provider: resolvedProvider },
+  pools: selectedTop4PoolDescriptors
 })
 ```
```

---

### Diff 4: Triangular Multi-Hop Routing (Lines 114–117)

```diff
@@ -114,4 +114,10 @@
 Compare both directions of two-pool cycles, supported hub/triangle paths, and independent split branches at identical state and input.
+If all two-pool direct cycles within the cluster fail the resting fee screen (Spot gap < Fee toll), automatically evaluate triangular routes (A -> B -> C -> A) using verified composite curve math:
+```text
+composeCurves([legAB, legBC, legCA])
+stationaryInput(curve, flashFeeNumerator, flashFeeDenominator)
+```
+Admit a triangular route only when compound price ratio exceeds the 3-swap fee toll:
+Pi(R_i) * (1 - f_i) > (1 + f_flash).
```
