# Drop-In Upgrade Specification: Flashloan Agent Prompt Version 5

This document specifies the exact drop-in changes to upgrade `/prompt/flashloan-prompt.md` to version 5, enabling 1-token multi-pool arbitrage.

---

## Section 1: Dynamic Run Packet with Verified Defaults

```yaml
# Flashloan Agent Prompt — Version 5 (Multi-Pool Arbitrage Sentinel)
mode: multi_pool_arbitrage           # multi_pool_arbitrage | trigger_watcher | research
network: base                        # base | arbitrum | ethereum | robinhood | sui
borrow_asset: default_verified       # auto-resolves to native USDC (0x8335...) on Base
principal_cap_raw: default_verified  # auto-resolves to tiered cap (e.g. 50,000 USDC)
hurdle_mode: minimal_solvency        # net_profit > lender_fee + network_cost
candidate_venues:                    # multi-venue candidate ingestion
  - aerodrome_slipstream
  - uniswap_v3
  - pancakeswap_v3
max_routes: 3                        # allow parallel multi-split allocations
min_weight_bps: 1000                 # minimum 10% per split leg
```

---

## Section 2: Automated Multi-Pool Execution Flow

```text
1. INGESTION:
   Query flashloan_discover_arbitrage_pools with min_liquidity_usd: 50000.
   Group by pair (e.g. WETH/USDC) across all discovered venues.
   Select the top 2-4 candidate pools spanning at least 2 distinct DEX protocols.

2. SNAPSHOT & PRE-SCREEN:
   Call flashloan_ingest_l2_tickmap_and_reserves for the selected multi-venue set.
   Verify cross-venue fee toll: F_cross = fee(VenueA) + fee(VenueB) + flashloan_fee.

3. DYNAMIC ROUTE SPLIT SIZING:
   Feed the multi-venue snapshot into flashloan_solve_dynamic_route_split.
   Size optimal borrow notional and split percentages (e.g. 65% Aerodrome / 35% Pancake).

4. ATOMIC SIMULATION:
   Feed the feasible plan into flashloan_simulate_atomic_revm using the deployed executor.
   Confirm balanceAfter >= principal + fee.
```
