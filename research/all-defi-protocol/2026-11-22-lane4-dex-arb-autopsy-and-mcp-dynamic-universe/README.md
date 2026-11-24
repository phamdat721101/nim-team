# Lane 4 DEX-Arb Autopsy & Flashloan-MCP Dynamic Universe — 2026-11-22

**Window:** Nov 21 00:00Z → Nov 22 02:54Z, from `scripts/logs/unified-alpha-engine.log` (engine PID 3623 is live).

**Prior sessions:** [Nov 21 cascade autopsy](../2026-11-21-live-cascade-engine-autopsy-and-zero-capital-fill-paths/README.md) · [Nov 19 forensics](../2026-11-19-engine-run-log-forensics-and-profit-path/README.md)

## Headline takeaways

1. **Lane 4 traded live and lost money.** It made 18 Arbitrum broadcasts at 15 USDC each. Net result: **−$0.22**. The +$0.032 earned did not cover the $0.248 of gas.
2. **The "+3 to +8 bps" lane-4 signal is a tick-gap phantom between thin side pools.** Exact quotes lose money at every size.
3. **The flashloan MCP can supply the pool universe** through `discover_arbitrage_pools` v3. The [later live probe](05-live-flashloan-mcp-token-list.md) found zero cycles and 14 liquidity-screened watchlist tokens across Arbitrum, Base, and Ethereum.
4. **A wider universe has no edge at rest** (0 of 10 positive). The upgrade is a cheap detect-only experiment on post-swap windows in long-tail tokens, gated at G2.

## Files

| File | Content |
|---|---|
| [00-tldr.md](00-tldr.md) | 2-minute summary |
| [01-engine-log-and-onchain-autopsy.md](01-engine-log-and-onchain-autopsy.md) | Uptime, per-lane funnel, lane-4 receipts P&L, exact round trips, code gaps |
| [02-mcp-dynamic-universe-design.md](02-mcp-dynamic-universe-design.md) | MCP probe results, wider-universe round trips, 3-layer design, gates G0–G3, MCP defects |
| [03-zero-capital-profit-estimate-live.md](03-zero-capital-profit-estimate-live.md) | Live 1 h Arbitrum ground truth:<br>• whole market: 243 closed-loop arbs, $16.30 gross / ≈$12 net<br>• MCP universe: $0.39 gross<br>• estimate by build type |
| [04-flashloan-mcp-upgrade-spec.md](04-flashloan-mcp-upgrade-spec.md) | MCP upgrade spec:<br>• fixes F1–F5<br>• new tools T1 universe graph, T2 ground truth, T3 gas-aware cycle quote, T4 backrun replay<br>• Ed25519 proofs<br>• build order with a go/no-go gate |
| [05-live-flashloan-mcp-token-list.md](05-live-flashloan-mcp-token-list.md) | Live universe results, watchlist addresses, and proposed consumer contract |
| [06-uniswapx-15usd-misattribution-and-no-fill-today.md](06-uniswapx-15usd-misattribution-and-no-fill-today.md) | The "$15 UniswapX fill" was lane 4 DEX arb (25 tx, net −$0.30). Lane 6 has 0 fills ever. No fill today = quiet market + 5.7 h host sleep |
| [07-uniswapx-non-quoter-zero-capital-fillers-onchain.md](07-uniswapx-non-quoter-zero-capital-fillers-onchain.md) | 6 h on-chain UniswapX fill census. Base 5/104 reachable (override/open/post-excl), Arb 0/32. Winners use zero-capital callbacks on long-tail tokens with multi-hop CL+v4 routes. Pure non-quoter made ≈ $0.39 net |
| [08-uniswapx-november-non-quoter-census.md](08-uniswapx-november-non-quoter-census.md) | Nov 1–22 census, 13,696 fills. Base non-quoter net +$474, of which ≈$464 came Nov 1–6 (2 s-block post-exclusivity gas auctions). ≈$0.5/day after Base moved to 0.2 s blocks. Arbitrum −$0.74 |
| [evidence/](evidence/) | Receipt P&L script and output, round-trip scripts, MCP discovery snapshot, tx hashes |

## 4-state coverage

| State | Content |
|---|---|
| **Context** | Engine code (`unified-alpha-engine.ts:2111`, `lib/dex-arbitrage-scanner.ts`) and prior sessions |
| **Signals** | 18 landed or reverted receipts; QuoterV2 round trips; MCP outputs |
| **Impact** | Lane 4 is net-negative as built, and uptime still dominates |
| **Build-with-products** | MCP universe builder (`lib/dex-universe.ts`), Swap-log trigger, exact sizer; MCP canonicality fix |

## Open items

- The Arb Aave `0x3653732b` revert: trace one simulation.
- Owner approval for G0 (lane-4 detect-only).
- Fix MCP canonicality and Base discovery.
- Root `README.md` Recent-sessions row: pending owner approval.

## Locked sentence

*"The flashloan engine's DEX-arbitrage lane was not missing opportunities. It was manufacturing them from tick gaps between thin pools, and it paid $0.25 of gas to earn three cents. A wider token universe from the flashloan MCP is worth testing only as a gas-aware, exact-quote, detect-only experiment."*
