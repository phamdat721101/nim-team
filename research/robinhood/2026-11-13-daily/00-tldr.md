# Robinhood Chain: daily decision

**As of:** 2026-11-13 12:33 UTC. **Scope:** direct public RPC and a same-day local onchain investigation. Official docs host failed TLS validation. **F2:** 2/5 for new onboarding claims; evidence is stronger for a safety bug. **Decision:** focus on route safety and source recovery, no new trade or launch.

1. `https://rpc.mainnet.chain.robinhood.com` returned chain ID `4663`, block `113,356,141`, base fee `20,000,000` wei, and Nitro `v3.12.4-rc.3` at 12:32:17 UTC. `eth_getCode` returned nonempty code at Morpho `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` and Uniswap v4 PoolManager `0x8366a39cc670b4001a1121b8f6a443a643e40951`. Code presence does not confirm an asset's flash capacity or a zero fee.
2. [Same-day Delta study](../2026-11-13-delta-liquidity-lp-manager-niches/) measured 12 transactions in 29 hours, 21 vaults, and a NET route that looked +232 bps before a 3.3% buy/5% sell pair tax. This is a local, time-bound sample; it exposes a route-specific probe gap, not a chain-wide market conclusion.
3. [Prior stock ground-truth study](../2026-11-12-tokenized-stock-flashloan-ground-truth/) found synthetic stock mappings in the current daemon and fee walls in exact quotes. Treat event-triggered hub-cluster backruns as a research hypothesis pending fresh simulation and profit after all fees.

**Follow-up at 12:50 UTC:** [Uniswap's official v4 deployments](https://developers.uniswap.org/docs/protocols/v4/deployments) list Robinhood Chain 4663 and PoolManager `0x8366a39cc670b4001a1121b8f6a443a643e40951`, matching the RPC code check. The same list includes Base and Arbitrum One. This verifies Uniswap's deployment record, not active pools, depth, hooks, or profitable trades.

**Next product step:** make the flashloan MCP or HyperMove research tool report pair-specific bidirectional taxes and exact post-fee amounts; require a fresh simulation and signer-free dry run before suggesting execution.

**Coverage limit:** `https://docs.robinhoodchain.com` and `https://chain.robinhood.com` failed certificate/hostname checks in the browser session. No new official Robinhood announcement, liquidity figure, tokenized-stock policy, or product onboarding is asserted today.
