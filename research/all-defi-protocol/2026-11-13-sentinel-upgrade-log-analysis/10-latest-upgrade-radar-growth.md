# 10 — Latest upgrade (Nov 14, 11:33 UTC): did the radar grow, and does it reach more positions?

**Measured:** 2026-11-14 11:36–11:55 UTC. Read-only: scripts, `logs/borrower-registry.json`, engine logs, and Morpho liquidation data saved for [07](./07-base-cascade-missed-svr-oracle.md) and [08](./08-still-no-points-and-radar-expansion.md). No code or process changed.

## 1. What changed
| Component | Change | Effect |
|---|---|---|
| `fast-multicall-evm-sentinel.ts` (edited 11:33 UTC, 479 → 499 lines; daemon restarted 11:33) | **Vector 1, micro-tranche slicing:** cap each attempt at $200 for a listed set of illiquid alts and tokenized stocks, and at $10k otherwise (`:314-327`) | Better *execution* sizing against thin AMM depth. Doesn't change which positions are found |
| | **Vector 2, venue routing:** `sellVenue` = Aerodrome for a symbol list (AERO, TOSHI, VIRTUAL, …), else Uniswap v3 (`:329-332`) | Routes to **legacy Aerodrome**, which lost most of its flow to Aero ([v4 session 01/04](../2026-11-14-v4-hooks-liquidity-migration-and-intent-fills/04-realtime-liquidity-and-lp-management.md)) |
| | Banner and header claim "Aave v3 (Arb)" (`:8`, `:94`) | **No Aave or Arbitrum code in the scan loop.** Only Base and Robinhood rows are read (`:102-103`) |
| | Unchanged: HF = `lastUpdatedHf × live/baseline` (`:265-268`), 60 s cooldown (`:278`), `minProfit: 0n` (`:349`), no priority-fee bid, no SVR lane | Detection and competitiveness are the same as in 07 and 08 |
| `fast-sui-sentinel.ts` (11:03 UTC) | Compares the Pyth Hermes price with NAVI's stored price. NAVI + Scallop, 45 candidate borrowers | A step toward the price trigger from [05](./05-sui-missed-cascade-and-four-chain-upgrade.md) (U2). Still no Suilend |
| `probe-sui-liquidity-and-hidden-tokens.ts` (06:58 UTC) | Cetus-aggregator liquidity probe over 11 Sui tokens in SUI tranches | An arbitrage and depth probe, not the liquidation radar |

## 2. Radar growth (registry)
| Chain | Nov 13 08:00 | Nov 13 14:16 | Nov 14 01:57 | Nov 14 03:54 | **Nov 14 11:33** | Active (debt > $10) | Debt |
|---|---|---|---|---|---|---|---|
| Base | (100 total, all chains) | 274 | 325 | 607 | **752** | 376, all at registry HF < 1.05 | $244M |
| Robinhood | | 1,085 | 1,088 | 1,090 | **1,092** | 386 (75 at HF < 1.05, $393M) | $465M |
| Arbitrum | | — | — | — | **114** rows | 83 ($123M) | **not scanned** |

**Coverage of real liquidations** (borrower present in the registry *before* it was liquidated, by `firstSeenAt`):
| Base cascade | In registry beforehand | Added afterwards | Never in registry |
|---|---|---|---|
| 02:20–02:40 UTC (293 events, $417k gross) | 102 borrowers, **$249k (60%)** | 8 ($0.5k) | 183 ($168k) |
| 02:40–11:08 UTC (217 events, $249k gross) | 127 borrowers, **$248k (99.7%)** | 3 ($0.2k) | 87 ($0.8k, dust) |

## 3. Verdict
- **Coverage has grown.** The radar now *contains* almost every dollar that got liquidated on Base, so finding positions is no longer the bottleneck.
- **Hits haven't.** Since the restart: 1 alert, 1 `POSITION_HEALTHY`, 0 broadcasts. Over the day: 0 broadcasts against ≈ $666k of Base Morpho liquidations.
- **The blocker is unchanged.** About 95%+ of that value is in Chainlink SVR markets ([07](./07-base-cascade-missed-svr-oracle.md), [08](./08-still-no-points-and-radar-expansion.md)), and the upgrade adds no SVR lane.
- **Slicing and venue routing only matter once a liquidation is winnable.** Routing alts to legacy Aerodrome should be re-pointed to Aero pools.
- **Next growth steps (owner approval needed, Codex edits these files):**
  1. An SVR/Atlas lane, starting with read-only auction logging.
  2. Scan the 114 Arbitrum rows, or remove the "Aave v3 (Arb)" claim.
  3. A drift lane for fixed-oracle Robinhood loops ([08 §3](./08-still-no-points-and-radar-expansion.md)).
  4. Exact on-chain HF instead of the scaled estimate.
  5. Re-point Vector 2 from legacy Aerodrome to Aero.
