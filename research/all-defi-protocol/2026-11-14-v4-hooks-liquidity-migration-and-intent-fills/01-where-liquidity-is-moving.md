# 01 — Where the float liquidity is moving (v2/v3 → v4 hooks and Aero)

**Measured:** 2026-11-14, 03:20–04:30 UTC. Read-only: DefiLlama, GeckoTerminal, Base RPC (`base-rpc.publicnode.com`), selector extraction. Session: [README](./README.md).

## 1. TVL by version (DefiLlama, now vs 90 days vs 1 year)
| Chain | Uniswap v2 | Uniswap v3 | Uniswap v4 | Aerodrome Slipstream (legacy) | Aerodrome v1 (legacy) |
|---|---|---|---|---|---|
| **Base** | $67M (90d $75M, 1y $211M) | $299M (244M, 234M) | **$89M (41M, 45M)** | **$71M (131M, 242M)** | **$42M (106M, 208M)** |
| **Arbitrum** | $6M (6M, 11M) | $106M (137M, 288M) | $35M (27M, 73M) | — | — |
| **Ethereum** | $648M (660M, 1,283M) | $751M (850M, 1,631M) | **$660M (546M, 456M)** | — | — |
| Unichain | $0 | $10M (7M, 2M) | $10M (15M, 132M) | — | — |

What it shows:
- **Ethereum:** v4 ($660M) has nearly caught up with v3 ($751M). v3 halved in a year while v4 grew 45%. This is the clearest v3 → v4 migration.
- **Base:** v4 more than doubled in 90 days. The bigger move is **legacy Aerodrome → Aero**: legacy Slipstream fell from $131M to $71M in 90 days, and legacy v1 from $106M to $42M. DefiLlama doesn't yet list Aero as its own protocol.
- **Arbitrum:** every version is shrinking. Liquidity is leaving the chain, not changing version.

## 2. Base: the Aerodrome → Aero migration is where the float moved
**Background (news, not verified on-chain):**
- Aerodrome and Velodrome merged into **Aero** on 2026-10-21, across Ethereum, Base, Robinhood Chain, Ink, OP Mainnet, Arc and Arbitrum ([The Block](https://www.theblock.co/news/defi/2026-10-21-aerodrome-velodrome-merge-aero-421514)).
- LPs must move their positions by hand. Some old pools have no matching destination, and the old automated rebalancer is winding down ([DeFi Prime](https://defiprime.com/aero-merger-migration-rewards)).
- Aero's Slipstream applies a **dynamic fee** that rises in fast markets, plus an **MEV tax** on swaps that bid high priority fees ([Aero Slipstream docs](https://app.aero.xyz/docs/features/slipstream/)).

**GeckoTerminal, top 40 pools per venue by 24h volume (Base):**
| Venue | TVL (top 40) | 24h volume | Volume ÷ TVL | Top pool |
|---|---|---|---|---|
| **Aero Slipstream** | $69.1M | **$709.0M** | **10.3×** | cbBTC/WETH: $3.8M TVL, $200.8M volume |
| Aerodrome Slipstream (legacy) | $20.7M | $19.4M | 0.9× | WETH/USDC 0.05%: $2.6M TVL, $5.7M volume |
| Aerodrome Slipstream 2 / 3 (legacy) | $3.8M / $23.9M | $2.3M / $74.2M | 0.6× / 3.1× | Claude/USDC $10.2M TVL, $40.1M volume |
| Aero Volatile | $47.8M | $8.8M | 0.2× | AERO/USDC $26.6M |
| Aerodrome v1 (legacy) | $30.0M | $3.0M | 0.1× | VVV/WETH $6.4M |
| Uniswap v3 | $177.1M | $278.8M | 1.6× | WETH/USDC 0.3%: $122M TVL, $127M volume |
| Uniswap v4 | $33.3M | $165.1M | 5.0× | BSW/USAD: $5.6M TVL, $125M volume |

So the flow has moved. Legacy Aerodrome pools still hold about $78M (top 40 each, all four legacy venues), but they earn very little volume. That is stale float: positions left behind by LPs who haven't migrated.

## 3. Base Uniswap v4: who carries the flow (blocks 57188051–57189851 = about 6 minutes at 0.2 s blocks; first mislabelled as 1 hour)
- 1,032 swaps, 182 `ModifyLiquidity` events and 17 new pools (`Initialize`), across 213 pools. I resolved 147 of them to a PoolKey via `PositionManager.poolKeys`.
- In this ~6-minute sample, hookless pools carried about 79% of swaps, hooked pools 217 swaps (21%), and 22 pools used the dynamic-fee flag (`0x800000`). **Corrected by a full hour in [04](./04-realtime-liquidity-and-lp-management.md): hooked pools carry 58% of Base v4 swaps.**
- The busiest pools are hookless: USDC/USDT (fee 0.0006%), ETH/USDC 0.05%, cbBTC/USDC 0.05% and USDC/VVV.

## 4. What the hooks are (REA → selector fallback)
REA `inspect_evm_interface` returned `capability_unavailable: … supports Linux x64 only` again. The fallback dumps each hook's runtime code, pulls the dispatcher selectors and resolves them via openchain ([memory note](../../all-defi-protocol/2026-11-13-defi-income-niches-reverse-engineered/)). Permission flags come from the low 14 bits of the hook address.

| Hook | Swaps/h | Pools | Flags (address bits) | Telling functions | Type |
|---|---|---|---|---|---|
| `0x4440854b…c0c4` | 11 | ETH/USDC (fee 0.009%), ETH/cbBTC (0.001%), ETH/VIRTUAL | beforeSwap, afterSwap, afterSwapReturnsDelta | `quoteSigner()`, `nonces()`, `updateQuoteSigner`, `egRecipient()`, `claimEgTokens` | **Signed-quote (off-chain intent) AMM.** The price comes from a quote signed off-chain, and the hook can return a delta after the swap. Project unidentified |
| `0xb429d62f…28cc` | 14 | 6 launch pools | before/afterSwap with return deltas, beforeAddLiq, beforeInit | `initializeMevModule`, `mevModuleEnabled`, `clankerFee`, `locker` | Clanker launch hook with an MEV (sniper-auction) module |
| `0xbdf93814…6544` | 5 | 8 launch pools (51 liquidity events) | afterSwap delta, add/remove liq, beforeInit | `getBeneficiaries`, `exitLiquidity`, `updateDynamicLPFee`, `getShares`, `collectFees` | Doppler-style multicurve launch hook (*provisional*) |
| `0x92878145…`, `0x9fc2bdbb…`, `0xa928d829…`, `0x72530e03…` | 46 / 14 / 29 / 12 | single memecoins | beforeSwap (± deltas) | `buyFeeBps`, `sellFeeBps`, `taxBps`, `setWhitelist` | Token-tax hooks |

Bytecode for each hook is in `evidence/hooks/`.

**How a signed-quote pool trades.** One sample is tx `0x2fff0b30` at index 5:
- A bot flash-borrowed 133.65 USDC from Morpho, bought WETH through the signed-quote pool via an aggregator, and sold it on `0x72ab388e`.
- It kept **$0.05**.
- The other sample (`0xa74e8c7b`) is a LI.FI route that splits through the same pool.

These pools are integrated by aggregators, and the margin left for arbitrage is cents.
