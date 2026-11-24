# Evidence — Nami (2026-11-13)

| File | Contents |
|---|---|
| `reference_contracts.txt` etc. (`*.txt` from docs.nami.fi) | Docs page text via gstack headless browser: contracts, Genesis, price discovery, V4 CLAMM DEX, Nami Credit, tokenized stocks |
| `llama.json` | DefiLlama `protocol/nami` (TVL by chain) |
| `base-nami-pools.json`, `base-nami-trades.json` | GeckoTerminal Nami pools on Base, last 300 trades per pool (senders, sizes) |
| `base-pool-state.txt` | `globalState`, tokens and plugin per Base pool |
| `rh-0.json` | Robinhood AlgebraFactory logs (latest 1M blocks): the single WETH/NAMI pool event |
| `gap-*.json`, `roundtrip-*.json`, `stockarb-*.json` | Spot gaps and round-trip quotes (Nami vs Uniswap v3 / Aerodrome Slipstream) |
| `prices.py`, `roundtrip.py`, `stockarb.py` | Read-only quote scripts (cast + public Base RPC) |
