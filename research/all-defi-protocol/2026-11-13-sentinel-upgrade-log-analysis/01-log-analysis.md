# 01 — What the upgraded sentinel's log shows

**Source:** `scripts/logs/sentinel.log` written by the upgraded `unified-tri-chain-sentinel.ts` (1,338 lines, saved 2026-11-13 14:55 +07; daemon PID 83758 started 14:56). Snapshot: [`evidence/sentinel-log-snapshot.log`](./evidence/sentinel-log-snapshot.log), from 07:55:23 UTC onward (≈18 min, cycles #1 → #190+).

## Headline metrics (07:55:23 → 08:12:38 UTC)
| Metric | Value |
|---|---|
| Cycles | #1 → #190 in 17.2 min, so **≈5.4 s per cycle** (the header prints every 10th cycle; header gaps 39–55 s) |
| Configured poll | 350 ms, so the loop runs **≈15× slower** than intended |
| Robinhood blocks per cycle | 113,197,920 → 113,207,582 = 9,662 blocks / 190 cycles ≈ **51 blocks per cycle** |
| Execution attempts / tx hashes / reverts / errors logged | **0 / 0 / 0 / 0** (errors are still swallowed: `catch {}`, `// Error shield`) |
| HF < 1 seen in any lane | **0** |
| Shadow-ledger events (`logs/shadow-ledger.jsonl`) | **0**: the file has not been created |
| Lines tagged `SYNTHETIC BENCHMARK` | 140 (intent suite, Robinhood v4 arb) |

## Per lane
| Lane | Lines | What it shows | Reality check |
|---|---|---|---|
| Base Morpho | 247 | Closest: wstETH/WETH HF **1.00081** ($35.8k debt, "+$380"); yoUSD/USDC HF 1.0033 ("+$6,358") | Real positions, but they need HF < 1 *and* the win is usually inside oracle-update auctions ([niches 01](../2026-11-13-defi-income-niches-reverse-engineered/01-reverse-engineered-winning-bots.md)) |
| **Robinhood Morpho (new)** | 231 | Only stablecoin-carry markets: spUSDG/USDe/syrupUSDG at LLTV 0.915, bonus 2.62%. Includes "USDe/USDG $26.5M debt, HF 1.007, **+$693,579**" | **Stock-collateral markets never appear.** Of the ≈$1.18M stock borrow in the 500 lowest-HF rows, 99.9% sits at HF 1.25–2 (market totals ≈$1.6M), so the HF ≤ 1.08 band filters them out. The $693k "bonus" is unrealizable: it isn't liquidatable, and $27M of USDe can't be sold in one tx |
| Arbitrum Morpho | 84 | sUSDS/USDT0 HF 1.0029; syrupUSDG HF 1.0047–1.0057 | Stable-carry; needs a depeg |
| Arbitrum Aave v3 | 63 | "Mega-Whale $18.2M weETH … HF 1.025, Bounty +$358,334" | Hardcoded watchlist label; the big Arbitrum cases go through SVR auctions |
| Arcadia (Base) | 57 | #15046 HF 1.0934 "🟡 ARMED", "+$9,380" | ARMED at a 9% margin isn't actionable |
| Oracle predictor | 20 | "ARMED: wstETH/WETH HF 1.00081, Bounty +$1" | The only near-threshold real target; worth ≈$1 by its own estimate |
| Sui A (NAVI/Scallop) | 140 | NAVI "+$2,274.90", "+$749.62", Scallop "+$6,400.00", status NEUTRAL | **Unlabeled synthetic:** the same numbers [corrected earlier](../2026-11-13-one-dollar-flash-strategy-census-four-chains/03-plan-and-corrections.md); one target shows "Live HF: Infinity" (no debt) |
| Volatile Base | 83 | AERO −66 bps, VIRTUAL −70 bps, DEGEN −337 bps | Consistent with measured negative spreads |
| Startup banner | 2 | "Preflight Risk: $0.00 REVERT GUARANTEE" | False under competition (lost races pay gas) |

## Robinhood stock-collateral borrowers right now (Morpho API, 1,124 RH positions)
[`evidence/rh-morpho-positions.json`](./evidence/rh-morpho-positions.json): 27 LLTV-0.625 stock-collateral positions with borrow among the 500 lowest-HF rows (positions with higher HF can sit beyond row 500; Morpho market totals this morning showed ≈$1.6M stock borrow).

| HF band | Borrow USD |
|---|---|
| < 1.00 | 0 |
| 1.00–1.08 | $29 (dust: CRCL $7, steakUSDG $21, SPY $2) |
| 1.08–1.25 | $1,255 |
| 1.25–2.0 | **$1,179,776** |

A stock-collateral liquidation needs roughly a 20%+ drop in that stock. The lane is **dormant until a large move** (e.g. an earnings gap). That fits the NVDA cluster: 25 of 166 Robinhood liquidations in 30 days.
