# 03 — New LP patterns (tick shifting, signed quotes, intents) and where an instant fill could pay

**Measured:** 2026-11-14 04:00–04:30 UTC. Base v4 logs (1,800 blocks ≈ 6 min at 0.2 s blocks), UniswapX orders API (`api.uniswap.org/v2/orders`), and fill txs on Base and Arbitrum.

## 1. Patterns seen on-chain (Base v4, ≈ 6 minutes)
| Pattern | Evidence | Who | What it means for a taker |
|---|---|---|---|
| **Launch staircase** (nested ranges, one tx) | `0x0469a4bd…50c0` placed 11 ranges `[-21400…-12400, -11400]` with rising liquidity toward the price (tx `0xf9a125db`). 67 events in 3 pools | Launch locker | The liquidity-density shape is set at launch. Single venue, so there's no cross-venue gap |
| **Multicurve bands** (Doppler-style) | Hook `0xbdf93814` itself added 11 contiguous bands (tx `0x4d82a882`), and in another pool did bands plus a 5e26 dev buy in the same tx (`0x954c8111`), with a 0 fee afterwards | Doppler-style hook | The price path is pre-set by the curve. Gains go to whoever trades the launch, not to arbitrage |
| **In-tx tick shift** | `0xc8d07744…9040` runs swap → collect fees (dL = 0 pokes on [390000, 445000]) → add a 200-tick range right at the new price → small swap, all in one tx (`0xcb907a9c`, `0x961a37c5`). 1% fee pools | Fee-recycling locker | A limit order placed right behind the price after each trade. It refreshes inside the same tx, so there's no stale window |
| **Rebalance in one tx** | 20 txs did both add and remove | Various | Rebalances are atomic |
| **JIT** | 0 blocks with add + swap + remove in one pool | — | Not seen in this window |
| **Signed-quote AMM** | Hook `0x4440854b` (`quoteSigner`, `nonces`) on ETH/USDC, ETH/cbBTC | Unidentified market maker | The LP's price is set off-chain and signed. A stale on-chain price can't be picked off, and the arbitrage margin observed was $0.05 |
| **Dynamic fee** | 22 v4 pools with the `0x800000` flag. Aero/Aerodrome fees went 0.05% → 0.405% in the crash ([02](./02-price-gaps-when-liquidity-moves.md)) | Aero, Clanker, others | The gap a taker would capture is charged back as fee |
| **Bunni (shapeshifting liquidity density)** | Reported closed by mid-2026 ([Datawallet](https://www.datawallet.com/de/krypto/uniswap-v4-explained)). Single source, unverified | — | The largest LP-management hook is gone |

The common thread: every new LP design closes the window a taker used to profit from. Fees rise with volatility, the price comes from a signer, or rebalances happen atomically.

## 2. Off-chain intents: who gets the fill (UniswapX DutchV3)
Since June 2026, Base and Arbitrum UniswapX uses **RFQ + exclusive Dutch** auctions:
- The exclusivity window is measured in blocks (about 2–4 s).
- A non-exclusive filler can take an order early only by paying `exclusivityOverrideBps` more.
- After the window, the order becomes an open Dutch auction ([Uniswap docs](https://developers.uniswap.org/docs/liquidity/uniswapx/filling/dutch-v3-chains/filling-on-dutch-v3-chains)).

**Last 50 filled orders per chain:**
| | Base | Arbitrum |
|---|---|---|
| Time span | 01:45 → 04:10 UTC (≈ 21 fills/h) | Nov 13 19:10 → Nov 14 04:07 (≈ 5.6/h) |
| Fill tx sent to the **exclusive filler contract** | **50 / 50** | **50 / 50** |
| Fill block vs decay start | Median **20 blocks before** decay start (every fill landed inside the exclusive window) | Median 16 before |
| Top exclusive filler | `0x225a38bc` (31 of 50) | `0x225a38bc` (30 of 50) |
| Order size (stable side) | Median $1,977, max $33,705, total $155k | Median $3,211, max $68,896, total $433k |
| Open orders when polled | 0 | 0 |

**So none of the recent orders on either chain reached the open auction.** Public fillers polling the API got no fills. The only way in is to be an RFQ quoter that wins the quote, and one firm wins about 60% on both chains.

## 3. Where an "instant profit" could still come from (ranked by measured evidence)
| # | Route | Evidence | Verdict |
|---|---|---|---|
| 1 | **Become a UniswapX RFQ quoter**, quoting from v4/Aero/v3 depth plus a hedge | 100% of fills go to exclusive quoters. Base ≈ $155k per 2.4 h ≈ $1.5M/day notional | The real intent business. It needs registration with Uniswap, inventory or flash capital, and quotes within seconds. Margin unmeasured (*provisional*: low bps). It's market-making, not riskless arbitrage |
| 2 | **Arbitrage between static-fee venues** (Uni v3 vs v4, same fee tier) in fast markets | Best +1.8 bps at 6 s sampling in the crash | Needs in-block reaction and a priority-fee bid. Thin |
| 3 | **Legacy Aerodrome stale float** | No standing gap; dynamic fees up to 0.35% | Not an arbitrage target. A *service* target: help stranded LPs migrate (fits the [DECA LP Yield Router](../2026-11-13-deca-flashloan-engine-to-revenue-business/02-products-revenue-and-deca-test-plan.md)) |
| 4 | **Signed-quote hook pools** | One observed arbitrage made $0.05 | Margin is set by the signer. No |
| 5 | **Launch hooks** (Clanker MEV module, Doppler-style curves) | Clanker sells early ordering through its MEV module; curves pre-set the price path | Sniping or launch trading. It carries directional risk and isn't instant profit |
| 6 | **Arbitrage against Aero during volatility** | Raw 36 bps in the crash, but Aero's fee was 40.5 bps | No, the fee captures it by design |

## 4. What the engine should do (read-only first; no engine code changed)
1. **Read `fee()` per pool per block** in every scanner (Aero, Aerodrome, v4 dynamic-fee pools). Never use the label fee.
2. **Add a v4 hook classifier:** permission bits from the address, plus a selector fingerprint (`quoteSigner` → signed quote, `taxBps`/`sellFeeBps` → tax token, `mevModule` → Clanker). Skip tax and signed-quote pools in arbitrage routing.
3. **Collect evidence for an RFQ quoter:** for 1 week, poll filled DutchV3 orders on Base/Arbitrum (4 req/s limit). Compare each order's settled output with what v4/Aero/v3 would have quoted at the fill block, to measure the quoter margin before deciding to apply.
4. **Leave legacy-Aerodrome arbitrage alone.** Treat the migration as an LP-service opportunity (DECA product), not a trading one.
