# 08 — UniswapX non-quoter fills, Nov 1–22 (Base + Arbitrum, on-chain)

**Method.** Every reactor `Fill` log from Nov 1 00:00Z to Nov 22 ≈14:00Z.

- Each fill is classified by decoding cosignerData (`decayStartBlock`, `exclusiveFiller`, `exclusivityOverrideBps`) from its tx calldata.
- A filler counts as a *quoter* if it was the `exclusiveFiller` on any fill in the month.
- Reachable fills (override, open, post-exclusivity) are re-priced from receipts:
  - net token flow to filler contract + sending EOA;
  - long-tail tokens valued at the order's own implied rate;
  - Base WETH9 `Deposit`/`Withdrawal` counted;
  - the `ERC20ETH` wrapper excluded from holdings to avoid double counting.
- Gas includes the L1 fee.

Scripts and outputs: `evidence/nov-uniswapx/` (`backfill.py`, `reprice.py`, `*-reachable-priced.json`).

**Caveats.**
- ETH is priced at a flat $1,700.
- Reverted attempts by losing bots are invisible, because no `Fill` event is emitted, so losers' costs are understated.
- Profit kept as native ETH, or in tokens with no priced leg, is excluded (`unpriced`), so winners' profit is somewhat understated.
- `0xcb0c3e88`'s compressed calldata (~2.6k fills) could not be decoded and is assumed to be its own exclusive fills.

## 1. Totals

| Chain | Fills | Reachable | Non-quoter fills | Non-quoter net | All reachable net |
|---|---|---|---|---|---|
| Base | 10,549 | 525 (5%) | 270 | **+$474** | +$340 |
| Arbitrum | 3,147 | 54 (1.7%) | 6 | **−$0.74** | −$1.79 |

On Arbitrum, the only profitable reachable filler was quoter `0xdeadc0de` (+$6.09 over 22 days). There is no non-quoter business on Arbitrum.

## 2. Base: the money was in early November only

Base block production per day: Nov 1–4 had 43,200 blocks (2 s); Nov 5 had 140k; from Nov 6, 432k (**0.2 s blocks**).

| Period | Non-quoter net | Notes |
|---|---|---|
| Nov 1–6 | **≈ +$464** | Post-exclusivity gas auctions. Winners paid $100–200 gas on $30–60k fills and still cleared $76–110 each |
| Nov 7–22 (16 days) | **≈ +$8** total (≈ $0.5/day) | Median non-quoter fill ≈ +$0.06 |

**`0xabc1e7a3`**, a pure non-quoter (EOA `0x6b6a4d94`), is the whole story:

| | Fills | Net | Gas | Median per fill |
|---|---|---|---|---|
| Nov 1–5 | 55 | +$262 | $534 | +$1.07 |
| Nov 6–22 | 137 | +$131 (+$111 of it on Nov 6) | $86 | +$0.06 |

Over the month it made 192 fills (54 override, 45 open, 93 post-exclusivity) on $354k notional; 183 of 192 were zero-capital.

**Other fillers:**

| Filler | Type | Fills | Net |
|---|---|---|---|
| `0xb7534029` | non-quoter | 14 | **+$199**, all on Nov 2–5; inactive after |
| `0x0000…ba9cd9`, `0x832fe8ac` | non-quoter | — | +$1.9 and +$0.7 |
| `0xbc789542` | non-quoter | — | −$104 |
| `0x0d336d72` | non-quoter | — | −$2.7 |
| `0x29f8697c` | non-quoter | — | −$9.3 |
| `0x9b824dd3` | quoter | 193 | **−$111**. Zero surplus on every fill; behaves like flow/rebate farming, not arbitrage |

## 3. By order class (Base non-quoters, whole month)

| Class | n | Net | Win % | Median net | Median gas | Timing |
|---|---|---|---|---|---|---|
| Override (+25 bps) | 73 | +$173 | 42% | −$0.04 | $0.15 | 21 blocks before decayStart, idx 3 |
| Open | 66 | +$46 | 62% | +$0.08 | $0.18 | idx 2 |
| Post-exclusivity | 131 | +$256 | 68% | +$0.34 | $1.24 | **decayStart +1 block**, idx 2 |

## 4. Conclusions

1. Non-quoter UniswapX filling is real but tiny, and it is Base-only.
2. The one window that paid (≈ $460 in 6 days) was **post-exclusivity gas auctions on 2 s blocks**. It closed when Base moved to 0.2 s blocks on Nov 5–6.
3. Since then the whole non-quoter market on Base is ≈ **$0.5/day**, almost all captured by one incumbent (`0xabc1e7a3`) with multi-hop CL+v4 routing.
4. Arbitrum is closed to non-quoters.
5. For our engine, the expected value of building the non-quoter path is cents to low dollars per day, and that is only if we beat `0xabc1e7a3`. The only lever with real flow remains the RFQ quoter role ([file 06 §7](06-uniswapx-15usd-misattribution-and-no-fill-today.md)).
