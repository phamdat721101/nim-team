# Evidence — v4 hooks, liquidity migration, intent fills (2026-11-14)

| File | Contents |
|---|---|
| `base_1h.json` | Base v4 PoolManager `0x498581ff…2b2b` logs (Swap, ModifyLiquidity, Initialize), blocks 57188051–57189851 |
| `base_pools.json` | 213 pools from that hour: PoolKey via PositionManager `0x7c5f5a4b…9bdc` `poolKeys`, token symbols, hook permission flags, swap counts |
| `gt_base_dex.json` | GeckoTerminal top-40 pools by 24h volume for legacy Aerodrome (v1, Slipstream 1/2/3), Aero (Slipstream, Volatile), Uniswap v3/v4 on Base |
| `gaps_base.json` | One-block price snapshot across those venues for 6 pairs |
| `replay_crash.json` | WETH/USDC and cbBTC/USDC prices every 30 blocks from 57164560 to 57165760 (the 02:28 crash) |
| `ux_8453_filled.json`, `ux_42161_filled.json` | Last 50 filled UniswapX DutchV3 orders on Base and Arbitrum (`api.uniswap.org/v2/orders`) |
| `hooks/*.hex` | Runtime bytecode for the 6 most active Base v4 hooks |
| `scripts/` | `rpc.py` (JSON-RPC helper), `scan.py` (log scan), `resolve.py` (PoolKey + hook flags), `gtdex.py`, `gaps.py`, `replay.py`, `netgap.py` (per-block `fee()` net gaps) |
| `realtime/` | File 04: 1-hour reports per chain (`*_final.txt/json`), per-event liquidity data (`arb_/rh_final_events.json`, `base_final_events.json.gz`), v4 hook share (`*_hooks.json`), bytecode of top new hooks (`hooks/`), and scripts (`scan_rt.py`, `analyze_rt.py` with address-whitelisted pricing, `hooks_rt.py`, `v4init.py`, `venues.json`). The raw 1 h log dumps (Base 55 MB, Robinhood 24 MB) weren't kept |

The DefiLlama TVL figures in [01](../01-where-liquidity-is-moving.md) come from `api.llama.fi/protocol/<slug>` (uniswap-v2/v3/v4, aerodrome-slipstream, aerodrome-v1), read 2026-11-14 ~03:20 UTC. The raw files were too large to keep (~55 MB).
