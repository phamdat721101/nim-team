# Results: r20 maker test (option 1) and 15m read-only scan (option 3)

Both were run on 2026-11-10 after owner approval ("All of the above"). Sources: [r20 handoff](../../../.nim/limitless-eth5m-live-r20-20261110/handoff.md), [15m scan handoff](../../../.nim/limitless-15m-readonly-scan-20261110/handoff.md), and the maker-test ledger `.nim/limitless-maker-test-ledger.jsonl`.

## Option 1: r20 maker test (live, 0.30)

| | |
|---|---|
| Fill | 13:05 window: joined the DOWN best bid at 0.594 for 0.505 sh. It filled on chain in **16 s**, and the window settled **UP** |
| PnL | **−0.29997 USDC**. Wallet 3.401093 → 3.101123 on chain |
| Other reads | No in-band bid. `PASS_MODEL_EDGE_SUSPECT` blocked +0.102 at 13:10, which settled against the model |
| Ledger | 1 fill, 0 wins. The stop rule needs ≥ 10 fills |

Fast fills at or above the best bid: r8 lost, r20 lost, r7 partial won. Fills select against the bidder, so the 68% band win rate from [01](01-three-option-replay-and-upgrades.md) does not carry over to filled bids.

## Option 3: 15m read-only scan (no stake)

| Subset (24 reads, 8 windows) | n | Win | Break-even | Edge pts |
|---|---|---|---|---|
| All, taker at ask | 23 | 60.9% | 82.5% | −0.216 |
| All, maker at bid (every bid fills) | 23 | 60.9% | 76.9% | −0.161 |
| ETH, maker at bid | 12 | 75.0% | 77.6% | −0.026 |
| BTC, taker at ask | 12 | 50.0% | 82.4% | −0.324 |

- The median spread is 0.051 against about 0.13 on 5m, confirmed over 24 reads. It is still negative everywhere, because the book prices at or above the model.
- Positive edges won 3 of 4, the reverse of 5m's 1 of 7. That rests on n = 4 over 3 windows, so it is not evidence yet.
- ETH settled DOWN in all 4 windows, which flatters a model that read DOWN.

## Updated ranking

1. **Pause live stake.** Neither option shows positive expectancy. The one live test fill lost, consistent with adverse selection.
2. **Longer read-only 15m capture** (≥ 2 h, different sessions) to retest the small-positive-edge reversal.
3. Continuing the option 1 maker test needs about 9 more paid rounds, and the current fill evidence points against it.
