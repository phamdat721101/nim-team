# Evidence — $1 flash-strategy census (2026-11-13)

| Folder | Producer | Start with | Contents |
|---|---|---|---|
| `sui/` | Sui agent | `SUMMARY.json` | Liquidation summaries (NAVI, Suilend, Scallop, AlphaLend), gas-price bids, bot failure rates, flash-loan fees, SUI/USDC DEX snapshots, LST NAV, Suilend obligation scan, scripts (`gql.py` and others). `liquidations-raw.json` (3 MB) was left out |
| `evm/` | Base+Arbitrum agent | `summary.json` | Aave/Compound/Fluid/other-lender scans, Morpho Arbitrum, UniswapX, oracle timing, the `0x3cba7e…` verification, scripts. Block dumps `br_*`/`blk_*` and raw `ux/` were left out |
| `nav/` | NAV agent | `summary.json` | PSM3, LST, ERC-4626 and misc checks, address verification, scripts |
| `robinhood/` | main session | `rh-liq.json` | Morpho RH markets and 30-day liquidations (`rh-morpho.json`, `rh-liq.json`), NVDA receipt flows (`flows.mts`), oracle feeds (`oracle.mts`), Base mega-tx check (`megatx.mts`), SVR log check (`svr.mts`) |

Everything is read-only output. Rerun the scripts from a directory whose `node_modules` provides viem (`.mts` via tsx) or with python3.
