# Specification: Upgrading /prompt/flashloan-prompt.md to Version 5

This document details the complete upgrade applied directly to `/prompt/flashloan-prompt.md`.

---

## Key Enhancements in Version 5

1. **Dynamic Token Ingestion**:
   - When `asset_addresses` is omitted or set to `dynamic`, the agent automatically invokes `flashloan_get_token_movers` to fetch active market tokens.
2. **Verified Environment Defaults**:
   - Eliminates `INPUT_BLOCKED` halts by pre-binding native USDC (`0x833589fcd6edb6e08f4c7c32d4f71b54bda02913` on Base, `0xaf88d065e77c8cc2239327c5edb3a432268e5831` on Arbitrum) as the standard borrow anchor.
   - Pre-binds tiered capital caps ($25k, $50k, $100k) matching deployed executor allowances.
3. **Multi-Venue Cross-DEX Clustering**:
   - Instructs `flashloan_discover_arbitrage_pools` to ingest candidate pools across multiple distinct DEX venues (Aerodrome, Uniswap, PancakeSwap, Camelot) to minimize fee tolls to 6–10 bps.
4. **Automated Dynamic Route Split & REVM Simulation**:
   - Mandates calling `flashloan_solve_dynamic_route_split` to compute multi-pool parallel allocations and `flashloan_simulate_atomic_revm` for atomic bytecode preflight before reporting.
5. **Minimal Solvency Translation for "Force Trade"**:
   - Directs the agent to translate "force trade" into minimal positive net profit ($>0 net profit covering fees and gas), strictly preserving atomic loan repayment invariants without stalling.
