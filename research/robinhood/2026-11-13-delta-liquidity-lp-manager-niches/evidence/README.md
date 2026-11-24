# Evidence — Delta Liquidity / LP managers (2026-11-13)

| Path | Contents |
|---|---|
| `bundle-extract.json` | Addresses (`NEXT_PUBLIC_*`) and API paths statically extracted from the deltaliquidity.app page and 40 JS chunks |
| `bytecode/*.hex`, `bytecode/selectors.json` | Runtime code and decoded selectors: range-order manager, ladder v9, position builder, vault/farm factories, zap, oracle, claimer factory |
| `rangeorders.json` | 213 limit orders scanned, 1 executable; dummy-caller `settle` simulation |
| `sim135.json` | `eth_simulateV1` of `settle(135,[0])` with transfer tracing (proceeds to owner `0xd80b…`) |
| `activity.json`, `ladders.json` | ~29 h of Delta contract events; decoded ladder transactions |
| `vaults.json` | 21 vaults: pair, liquidity, fee, public `harvest` simulation (0 transfers to caller) |
| `delta-token-inventory-keyed.json`, `delta-cycle.jsonl` | NET/PONS pool inventory and `cycle-watch` exact-quote output (false-positive +232 bps) |
| `scripts/` | `rangeorders`, `activity`, `ladders`, `vaults`, `keyinv`, `netaddr`, `simbuy` (buy-leg tax), `simbuy2` (v3/plain transfer), `simbuy3` (sell-into-pair tax) |
