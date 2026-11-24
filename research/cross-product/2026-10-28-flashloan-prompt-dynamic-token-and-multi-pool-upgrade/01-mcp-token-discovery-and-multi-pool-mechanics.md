# Dynamic MCP Token Discovery & Multi-Pool Arbitrage Mechanics

How does the upgraded Prompt v5 dynamically discover tokens and execute multi-pool flashloan arbitrage?

---

## 1. The 5-Step Dynamic MCP Token & Multi-Pool Pipeline

```mermaid
flowchart TD
    A["Step 1: Discover Active Tokens<br/>Call flashloan_get_token_movers({ networks: [network] })"] --> B["Step 2: Form Candidate Pairs<br/>Combine Mover Tokens with Anchor Assets (USDC, WETH)"]
    B --> C["Step 3: Multi-Venue Pool Discovery<br/>Call flashloan_discover_arbitrage_pools({ network, tokens })"]
    C --> D["Step 4: Cross-Venue Spread Ranking<br/>Cluster pools by pair & rank by price divergence across DEXes"]
    D --> E["Step 5: Solve Route Split & Simulate<br/>flashloan_solve_dynamic_route_split -> flashloan_simulate_atomic_revm"]
```

---

## 2. Dynamic Token Discovery via MCP (`flashloan_get_token_movers`)

Instead of hardcoding `WETH/USDC`, the sentinel initiates discovery by querying active token movers:

```javascript
flashloan_get_token_movers({
  networks: ["base"],
  direction: "both",
  min_change_24h_pct: 10,
  limit_per_chain: 10,
  min_liquidity_usd: 15000
})
```

- Returns active tokens with $>10\%$ 24h price volatility, high 24h trading volume, and verifiable on-chain liquidity.
- Active volatility creates substantial price dislocations across different DEX order books, providing the exact price spread needed for profitable arbitrage.

---

## 3. Cross-Venue Multi-Pool Advantage vs Single-DEX Paralysis

| Feature | Single-DEX Same-Pair (Prompt v4) | Multi-Venue Cross-DEX (Prompt v5) |
|---|---|---|
| **Venues** | Uniswap v3 5 bp + Uniswap v3 30 bp | Aerodrome Slipstream 1 bp + Uniswap v3 5 bp |
| **Total Fee Toll** | **40.1253 bps** ($5 + 30 + 5$ lender) | **6.0000 bps** ($1 + 5 + 0$ Balancer flashloan) |
| **Resting Spot Gap** | ~6.67 bps | ~15.00 to 30.00 bps |
| **Net Arbitrage Margin** | **-33.46 bps (Insolvent)** | **+9.00 to +24.00 bps (Profitable)** |
| **Execution Feasibility** | Reverts on-chain | Simulates and executes cleanly |
