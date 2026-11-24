# 09 — A relayer fill engine: get paid for completing other people's transactions

**Measured:** 2026-11-14, 11:40–12:30 UTC. Read-only: Across API quotes, Across SpokePool `FilledRelay` events (last 1 h) on Base, Arbitrum and Robinhood, plus UniswapX fills from the [v4 hooks session](../2026-11-14-v4-hooks-liquidity-migration-and-intent-fills/03-new-lp-patterns-and-intent-fills.md).

## 1. What a relayer does
A user signs an *intent*, for example "send 1,000 USDC from Base, deliver ≥ 999.9 USDC on Robinhood".
1. A relayer **fills it on the destination chain with its own money**, in seconds.
2. It is **repaid later** from the user's deposit plus the fee, by the protocol's settlement (Across: HubPool, with a repayment delay).
3. It earns the spread between input and output, minus destination gas and the cost of the capital it fronted.

The flash-loan engine can't do this alone: relaying needs inventory on each chain, not a flash loan, because repayment comes later in another transaction.

## 2. Which relayer markets are open (measured)
| Market | Who can fill | Measured |
|---|---|---|
| **UniswapX** (Base, Arbitrum; DutchV3 + RFQ) | In practice only the RFQ quoter that wins exclusivity | 100 of 100 recent fills went to the exclusive filler's contract, inside the window; zero open orders ([v4 03 §2](../2026-11-14-v4-hooks-liquidity-migration-and-intent-fills/03-new-lp-patterns-and-intent-fills.md)) |
| **Across** (Base, Arbitrum, Robinhood) | **Anyone.** An exclusive relayer is set on some deposits for about 3 s (up to 900 s on a large transfer); after that the deposit is open | See below |
| Chainlink SVR (liquidation updates) | Bonded searchers via Atlas | See [08](./08-still-no-points-and-radar-expansion.md) §3 |

**Across, last hour** (same-asset fills only for the spread; gross before gas and capital cost):
| Destination chain | Fills | Volume | Median fill | Gross spread | Open fills (no or expired exclusivity) | Relayers |
|---|---|---|---|---|---|---|
| Base | 216 | $47k | $19 | **$13.51** (0.029%) | 166 (77%) | 12 |
| Arbitrum | 121 | $285k | $30 | **$62.91** (0.022%) | 76 (63%) | 10 |
| Robinhood | 102 | $53k | $43 | **$23.94** (0.045%) | 93 (91%) | 9 |

- **Top relayers:** `0xfd03abca`, `0x394311a6`, `0x07ae8551`, `0x20c58c01` and `0xbdd50e6f` appear on all three chains.
- **On Arbitrum,** two fills by `0xef1ec136` ($62k) earned $37 of the $63.
- **Quotes now (Across API):**
  - Base ↔ Arbitrum, $1,000: total fee 0.010% ($0.10), of which relayer capital fee 0.01%, fill ≈ 2 s.
  - Base ↔ Robinhood: 0.06%.
  - A $100k Base → Arbitrum transfer: fill ≈ 900 s, which means relayers lack inventory at that size.

## 3. Economics for a new relayer
- **Revenue ceiling** (Saturday, all three chains): about **$100/h gross** for the whole market, so ≈ $2.4k/day shared by ~10 relayers.
- **A new relayer** that won 10–20% of open fills would gross roughly $250–500/day before gas, rebalancing cost and capital cost.
- **Capital:** float on each destination chain, sized to typical fills: median $19–43, max $121k. About $20–50k per chain covers most fills. It's tied up until repayment.
- **Where the spread is larger:** Robinhood routes (0.045–0.06%, fewer relayers, 91% open) and large fills that wait for liquidity (900 s quotes).
- **Risks:**
  - Inventory price risk on non-stable routes.
  - Repayment delay.
  - Reorg or failed-fill risk.
  - Competition from relayers who also bid for exclusivity.

## 4. Engine design (not built; owner approval needed)
1. **Read-only first (1 week):**
   - Index `FundsDeposited` on all SpokePools and `FilledRelay` on destinations.
   - Record for each deposit: route, size, exclusivity, time to fill, filler, spread.
   - Output: a per-route table of open fills our inventory could have taken, and their net after gas.
2. **Fill logic (when approved):**
   - **Preconditions:** route allowed; inventory available; past `exclusivityDeadline` or we're exclusive; net spread ≥ gas + capital charge.
   - **Action:** call `fillRelay` on the destination SpokePool, sized ≤ inventory, then request repayment on the chain where inventory is shortest.
3. **Inventory manager:** keep a target float per chain (USDC, USDG, WETH) and rebalance with our own Across deposits when below target.
4. **Optional:** apply for Across exclusivity bids once the logs show which routes we'd win.
5. **Where it fits:** the same daemon framework as the sentinel, but a **separate signer and capital pool**. It never uses flash loans.

**Verdict:**
- A relayer engine is the one fill market measured here that is **open to a new entrant**. It has no auction to win and no RFQ whitelist.
- But it's small and capital-bound: about $100/h gross for the whole market on a Saturday.
- Start read-only, measure a weekday, and size inventory to the routes with open fills (Robinhood first).
