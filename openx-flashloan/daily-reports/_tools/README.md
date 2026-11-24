# _tools — report verifier

[`verify_round.py`](./verify_round.py) is a read-only, key-free tool (Python stdlib only). It decodes what a flashloan transaction actually did and prints one JSON line per input. Run `python3 -I verify_round.py` with no arguments for usage. Modes:

- `arb <0xhash…>`: Arbitrum receipt → borrow, swap legs and pools, hop count, same-pool round trips, sweep, prefund (non-executor inflows to the executor in the 2,000 blocks before), trade P&L = sweep − prefund, gas in ETH and USD (ETH price read live from the Uniswap WETH/USDC 5 bp pool).
- `sui <digest…>`: Sui GraphQL → status, checkpoint, sender net USDC, gas in SUI, flash-borrow and swap event counts. It does not detect prefunds; use the sender's net balance change as the P&L.
- `pools <addr…>`: V3-style pool state (Uniswap / PancakeSwap / Camelot-Algebra) plus a gap row for every pair quoted on ≥ 2 pools.
- `lenders`: Morpho Blue 0% flash inventory on Arbitrum.

[`entry_scan.py`](./entry_scan.py) decides **when to enter**. It reuses the verifier's RPC helpers. Pools are discovered live on the Uniswap / PancakeSwap / Camelot factories, and each same-pair pool combination is scored by edge = π\* − gas rather than by raw tick gap:

- `now`: entry candidates at the current block, ranked by edge.
- `backtest --hours H`: replays Swap / Mint / Burn / Camelot dynamic-Fee events (no archive node needed). It reports every window where edge > gas, with its trigger swap, its lifetime, and whether a competitor closed it with an atomic arb.
- Options: `--gas USD` (default 0.02, the measured cost of a 2-leg flash tx) and `--pairs WETH/USDC,ARB/USDC,…`. Run without `-I` because it imports `verify_round`.

Limits: the public Arbitrum RPC keeps no archive state, so balances at old blocks can't be read; prefund detection uses event logs instead. Gap rows ignore price impact, so confirm with an exact quoter before acting.
