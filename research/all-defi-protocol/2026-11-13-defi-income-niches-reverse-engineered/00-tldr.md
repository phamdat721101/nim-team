# TL;DR — DeFi income niches beyond farming, LPing, trading and prediction (reverse-engineered)

**Session:** [README](./README.md) · **Mode:** read-only. Bytecode dumps, selector decoding and log scans. No signer.

## What reverse engineering the winners showed
Nine contracts that won real money this week were decoded ([01](./01-reverse-engineered-winning-bots.md)):
- **The big liquidations on Base and Arbitrum go through FastLane Atlas auctions (OEV/SVR).** Both entry contracts expose `metacall`/`solverCall`/`bond`, and the top winners implement `atlasSolverCall`. Fees alone don't win; bonded solver bids do.
- **Robinhood winners are plain first-come liquidators.** The #1 bot has just 9 functions, and there's no auction.
- Hidden edges in winner code:
  - **Exotic-collateral unwrap** (wsNET staking on the $20.7k NVDA winner).
  - **Hold-instead-of-sell** (`holdEnabled`).
  - **Morpho pre-liquidations** (`onPreLiquidate`).
  - **Fluid / Balancer / Aave / Morpho flash sources** in one contract.
  - **About 12 DEX-fork callbacks** for long-tail routing.

## Full catalog ([02](./02-defi-income-catalog.md))
Seven families: atomic execution, solver/relayer businesses, keepers, security work, building/distribution, infrastructure, and incentive capture. Each method is tagged with whether it was measured or reverse-engineered or is only a known mechanism, and whether $1 can start it.

## Best $1 options, ranked
1. Robinhood first-come liquidations, especially exotic collateral (measured: +$20,742 at $0.29 gas).
2. Bug bounties and audit contests: zero capital, and reverse engineering is the work itself.
3. Paid read-only data and agent APIs over x402: core HyperMove/OpenX fit.
4. Permissionless keeper calls: gas-only, not yet measured.

Auctioned liquidations, solver businesses, curation and infrastructure need bonds, inventory or reputation. They become reachable later, funded by 1–3.

## Tool note
REA's `inspect_evm_interface` returned "supports Linux x64 only" on this Mac. The selectors were extracted with a local dispatcher parser plus the OpenChain lookup instead. Full REA EVM analysis (and bug-bounty decompilation) needs a Linux x64 host.
