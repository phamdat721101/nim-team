# Evidence — 2026-11-12 tokenized-stock flashloan ground truth

All data was read from Robinhood Chain mainnet (4663) between blocks 112,634,659 and 112,675,866. Nothing was signed or sent.

| File | Contents |
|---|---|
| `stock-tokens.json` | All 212 factory-created stock tokens: address, name, symbol, creation block, supply, PoolManager balance, `uiMultiplier` (head 112.67M) |
| `multipliers-105-at-block-112634xxx.json` | First pass (110-token subset from block 20M onward): `uiMultiplier` + `paused` |
| `hims-inventory-keyed.json` | 11 HIMS venues; v4 entries carry the resolved `pool_key` |
| `stock-inventory-keyed.json` | 95 stock-universe pools ≥ $20k (11 deep tokens); all 41 v4 keys resolved |
| `hims-cycle.jsonl` | cycle-watch run 1 (HIMS, block 112,645,762) |
| `stock-cycle.jsonl` / `stock-cycle2.jsonl` | cycle-watch run 2 (universe, blocks 112,670,151 / 112,674,420; the second sized at a −5 bps floor) |
| `hims-1h-swaps.json` | 1 h of HIMS v4/v3 swaps with the gap series. Its `overBand` flag used a mis-scaled 1.2 bps band; the correct band is 120 bps (see [03](../03-measured-opportunity.md)) |
| `spy-1h.json` | 1 h of SPY/USDG v4 cluster swaps: 41 positive windows |
| `scripts/` | Probe, factory, key-resolution, implementation-selector, swap-sample scripts, and the `run-cw.mjs` cycle-watch runner. Run them with tsx/node from a directory whose `node_modules` provides viem. |
