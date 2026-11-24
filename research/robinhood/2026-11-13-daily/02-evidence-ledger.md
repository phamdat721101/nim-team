# Robinhood Chain evidence ledger

| ID | Source and observation | Status | Limit |
|---|---|---|---|
| R1 | `https://rpc.mainnet.chain.robinhood.com` read-only `eth_chainId`, `eth_blockNumber`, `eth_getBlockByNumber`, `web3_clientVersion`: 4663, head 113,356,141 at 12:32:17 UTC, base fee 20,000,000 wei, Nitro v3.12.4-rc.3 | Direct public RPC sample | Single endpoint/head; client string suggests Nitro stack but does not establish governance or sequencing terms |
| R2 | Same RPC `eth_getCode`: Morpho address `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` nonempty (15,582 bytecode chars); v4 PoolManager `0x8366a39cc670b4001a1121b8f6a443a643e40951` nonempty (24,009 bytecode chars) | Direct onchain code check | Does not prove contract identity, liquidity, fee, or safe execution; source-code verification needed |
| R3 | [Delta LP manager study](../2026-11-13-delta-liquidity-lp-manager-niches/): 12 tx/29 h, 21 vaults, route-specific 3.3% buy/5% sell tax erased apparent +232 bps | Same-day local investigation with onchain evidence | Venue/pair-specific; needs repeat at execution time |
| R4 | [Stock ground-truth study](../2026-11-12-tokenized-stock-flashloan-ground-truth/) | Previous-day local investigation | Prior data, not evidence of today's liquidity or profitability |
| R5 | `https://docs.robinhoodchain.com` and `https://chain.robinhood.com` | Browser TLS/hostname failure on 2026-11-13 | Official launch/news assertions cannot be independently refreshed from these endpoints |
| R6 | [Product mirror](../../../_brain/product-state.md) | Local snapshot | Present repo is not a Robinhood integration claim |
| R7 | [Uniswap official v4 deployments](https://developers.uniswap.org/docs/protocols/v4/deployments): Robinhood Chain 4663 PoolManager `0x8366a39cc670b4001a1121b8f6a443a643e40951`; also lists Base 8453 and Arbitrum One 42161 | Official protocol deployment list, checked 12:50 UTC | Confirms deployment record/address, not pool liquidity, hooks, executable quotes or profit |

**Inference, provisional:** A pair-specific bidirectional tax detector is more valuable immediately than another generic arb scan. It needs route fixtures and a current simulation to support any execution claim.
