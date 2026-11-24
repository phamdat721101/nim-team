# 09 — Patterns 6 and 7 verified live: swap backrunning and peg/mint-redeem arbitrage

**Window:** 2026-11-19 ≈14:13Z → 15:24Z, during the US session. Follows [08](08-tokenized-stock-flashloan-arb-us-session-live-quotes.md).
**Evidence:** [`evidence/backrun-peg-probe/`](evidence/backrun-peg-probe/) (read-only; `eth_call`, `getLogs` and public price-quote APIs only):
- `addr-check.mts`: confirms on-chain code at every address used.
- `backrun-base.mts` and `backrun-base.json`: pattern 6.
- `peg-psm3.mts` and `peg-psm3.json`: pattern 7.

## 1. Context

In the flash-loan pattern catalogue from this conversation:
- **Pattern 6** means "backrun a large swap": a big trade moves one pool, and you arbitrage it back against the others in the next block.
- **Pattern 7** means "peg / mint-redeem arbitrage": trade USDC against USDS/sUSDS through Spark PSM3 (a zero-fee converter at the protocol rate) on one side and DEXes on the other.

Both are atomic and fundable by a flash loan, so the only question is whether a positive round trip exists at real size, right now.

## 2. Signals

### Pattern 6: Base WETH/USDC (Uni v3 5 bp and 30 bp, Aerodrome CL100, Aerodrome vAMM)

| Measure | Result |
|---|---|
| Last 1,800 blocks (≈1 h) | 533 swaps, ≈ $4.27M volume, 45 swaps ≥ $25k |
| Top 10 large swaps (up to $259k), best round trip at the swap's block | **−$0.81 to −$1.26 per $1k** |
| The same swaps at block +1 | −$0.82 to −$1.20 per $1k (no better) |
| Live, 18 checks over 90 s, 12 pool pairs × $1k/$5k/$25k | **0 positive**; best −$0.73 per $1k |

Even a $259k swap leaves nothing at the end of its own block, because same-block backrunners on Base (priority-fee ordering) have already realigned the pools. A bot that reacts in the next block always finds a pool spread of 7–13 bps, less than the fees.

### Pattern 7: Spark PSM3 against the best DEX route (ParaSwap, PSM excluded)

| Chain / asset | $100 | $1,000 | $10,000 |
|---|---|---|---|
| Base USDS: PSM→DEX / DEX→PSM | −$0.0015 / −$0.0006 | −$0.024 / −$0.015 | −$3.48 / −$2.11 |
| Base sUSDS: PSM→DEX / DEX→PSM | −$0.55 / −$0.50 | −$13.9 / −$42–44 | no DEX route |
| Arbitrum USDS | DEX-only: $1,000 USDC buys **175 USDS** | — | — |

- **0 of 24 samples were positive, even before gas.**
- When the PSM is allowed, the aggregator's own best route for USDC↔USDS/sUSDS *is* the PSM. The PSM sets the price.
- Off-PSM DEX depth is too thin to trade against: on Base, $1k of sUSDS loses 1.4–4.4%.
- PSM balances: Base ≈ $1.0M USDC / $1.3M USDS / $1.6M sUSDS; Arbitrum ≈ $10M USDC / $69M sUSDS.

## 3. Impact

- **Pattern 6 cannot work now as a next-block strategy.** The value is captured inside the swap's own block. Competing would mean bidding priority fees in the same block, which is the PGA problem from [06](06-live-run-radar-stampede-and-liquidation-ladder.md), with sub-$1 margins per event.
- **Pattern 7 has nothing to arbitrage.** The PSM keeps USDS within ≈0–2 bps, and the only DEX liquidity is too thin to trade against. It would pay only during a real depeg on a deep DEX pool, which is not happening today.

## 4. Build-with-products

- Do not build lanes for patterns 6 or 7.
- If pattern 7 is ever revisited, wire it as a **depeg alarm only**: alert when the off-PSM DEX price at $10k drifts more than 10 bps from the PSM rate. Use `peg-psm3.mts` as the check.
- Keep the engine's effort on triggers that aren't saturated: liquidations, including the interest-driven yoUSD position (≈0.8 days, still unverified), Morpho pre-liquidations, and wider venue coverage.

## Locked sentence

*"Live on-chain checks at the US open found no flash-loan backrun or peg arbitrage. On Base, even after a $259k swap, every WETH/USDC round trip lost $0.73–1.26 per $1,000, at the swap's block and the next. Spark's zero-fee PSM is itself the best USDS/sUSDS market, so 0 of 24 PSM-versus-DEX round trips were positive even before gas."*
