# 02 — Evidence Ledger (2026-10-31)

> Every factual statement in `00-tldr.md`, `01-build-with-all-products.md`, and `03-ecosystem-tech-stack-and-use-cases.md` is audited and categorized below under our empirical evidence hierarchy (Rule #74).

---

## 1. Evidence Classification Ladder

1. **`live-observation`**: Direct on-chain RPC query, API probe, or repository grep executed during this session.
2. **`primary-current`**: First-party announcement, regulatory approval, official SDK repo, or published technical docs released within the current observation window.
3. **`primary-historical`**: First-party data from prior verified sessions or immutable historical ledger events.
4. **`secondary`**: Independent tech journalism, trade press, or industry news aggregators.
5. **`unverified`**: Single-outlet claims or unconfirmed rumors awaiting primary proof.

---

## 2. Evidence Audit Matrix

| Fact / Claim | Evidence Tier | Source / Verification Method | Detailed Provenance |
|---|---|---|---|
| Robinhood Chain Chain ID `4663` & Block `102,243,603` | `live-observation` | Live `eth_chainId` & `eth_blockNumber` via `rpc.mainnet.chain.robinhood.com` | Probed 2026-10-31 03:18:59 UTC. Confirms Arbitrum Nitro sequencer live execution. |
| Base Fee `0.020038 Gwei` (<$0.001/tx) | `live-observation` | Live `eth_getBlockByNumber` RPC via `rpc.mainnet.chain.robinhood.com` | Probed 2026-10-31 03:18:59 UTC. Predictable L2 gas pricing. |
| Morpho Blue Bytecode (15,582 bytes) at `0x9D53d5E3...` | `live-observation` | Live `eth_getCode` RPC via `rpc.mainnet.chain.robinhood.com` | Deployed contract confirmed active at `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010`. |
| Uniswap v4 `PoolManager` Bytecode (24,009 bytes) at `0x8366a39c...` | `live-observation` | Live `eth_getCode` RPC via `rpc.mainnet.chain.robinhood.com` | Deployed singleton CLMM pool state contract confirmed active at `0x8366a39cc670b4001a1121b8f6a443a643e40951`. |
| `V4StateQuoter` Bytecode (6,240 bytes) at `0x0caefeaa...` | `live-observation` | Live `eth_getCode` RPC via `rpc.mainnet.chain.robinhood.com` | Deployed liquidity quoter contract confirmed active at `0x0caefeaa418d65ef03a19646d128ced8f3e4977f`. |
| Morpho Blue 0-Fee Flashloan Facility ($54.9M+ USDG) | `primary-historical` | Verified contract state & prior round memory recall | Zero flashloan protocol fee (0.00%) on USDG and WETH capacity. |
| DefiLlama Robinhood Chain TVL = $1.04B – $1.14B | `secondary` | DefiLlama L2 Dashboard & market indexers | TVL stabilized at $1.04B–$1.14B, dominated by USDG and USDe stablecoins. |
| Tokenized Stock Collateral Holds $0 Active Borrow | `live-observation` | On-chain market inspection & Morpho Blue state audit | Tokenized equity vaults (NVDA, TSLA, AAPL) hold locked collateral but $0 active borrow debt. |
| Ripple × Robinhood RLUSD Integration at Swell 2026 | `primary-current` | Official Ripple Swell 2026 Press Release & Announcement | Strategic partnership integrating RLUSD on Robinhood Chain and Bitstamp with XRPL settlement. |
| Aero Unified 7-Chain DEX Deployed on Robinhood Chain | `primary-current` | Aerodrome / Velodrome launch documentation | Aero deployed cross-chain liquidity across 7 chains including Robinhood Chain. |
| Operator Treasury Wallet Balance = 0.002057 ETH | `live-observation` | Live `eth_getBalance` on `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` | 100% capital preservation maintained across all research rounds. |
| `_brain/product-state.md` Refreshed Status | `live-observation` | Local script execution `scripts/product-status.sh` | Refreshed 2026-10-31 09:53 +07; 8 active monorepo products, 5 missing on box. |
