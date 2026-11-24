# 01 — Can a new Across relayer profit on Robinhood? Replay of real flow

## Data (Across public API, read-only)
- **Inbound** (any chain → Robinhood): 998 deposits, 2026-11-12 18:26 → 11-13 03:33 UTC (9.1 h), 997 priced and filled.
- **Outbound** (Robinhood → any chain): 500 deposits, 11-12 23:34 → 11-13 03:35 UTC (4.0 h). 2 rows with corrupt `fillGasFeeUsd` (≈$3–4 billion) were excluded.
- Per deposit: USD prices, output amount, winning relayer, fill gas in USD, deposit and fill timestamps, exclusive relayer.
- LP fee per route from `suggested-fees`: 0 bps except Base WETH→RH (1.76 bps). Capital fee 0.6–3.3 bps.
- Refund cadence (Ethereum HubPool `ProposeRootBundle`, last ~12 h): **22 bundles, one every 31–33 min, 30-min challenge**, 31 chains per bundle. A relayer's capital comes back roughly 60–120 min after a fill.
- Rate limit: Cloudflare 1015 stopped the outbound pull at 500 rows.

Relayer net per fill = (input USD − output USD) − LP fee − actual fill gas.

## The market as it is
| | Inbound | Outbound |
|---|---|---|
| Fills/hour | 109 | 124 |
| Volume/hour | ≈$42.8k | ≈$126k |
| Size median / p90 / max | $24 / $718 / $74.7k | $40 / $1,315 / $20.5k |
| Fill gas median / p90 | $0.0054 / $0.0100 | $0.0112 / $0.0573 |
| **All relayers' net** | **$107.56 in 9.1 h ≈ $283/day** | **$220.38 in 4.0 h ≈ $1,317/day** |
| Fills with no exclusive relayer | 89% (net ≈ $158/day) | 33% (net ≈ $335/day) |
| Fill latency (fill − deposit block time) | p10 0 s, **median 1 s**, p90 3 s | median 1 s, p90 13 s |
| Losing fills (net < 0) | 22 | 63 |

Where the money is:

| Size bucket | Inbound fills / net | Outbound fills / net |
|---|---|---|
| < $100 | 660 / **$5.22** | 312 / $2.98 |
| $100–1k | 270 / $14.57 | 125 / $18.86 |
| $1k–10k | 62 / $19.71 | 41 / $65.33 |
| > $10k | 5 / **$68.07** | 19 / **$133.21** |

- Large fills go to two relayers. Inbound: `0xfd03…` won all 5 fills over $10k (4 of them open). Outbound: `0x3943…` and `0xfd03…` won most, many exclusive.
- Several fills land **at or before** the deposit's own block timestamp (latency 0 s or negative). Winners fill from the origin chain's pre-confirmation feed and take the reorg risk.

**What this shows:** the small-order niche is worthless (660 fills netted $5). All profit is in fills over $1k, which need inventory and 1-second speed.

## Simulation
Script [`evidence/sim.py`](./evidence/sim.py). It replays the real deposits in time order. A new relayer:
- Can win only **non-exclusive** orders, with win probability `p`.
- Must have free inventory ≥ the order size.
- Gets that inventory back `L` minutes after a win.
- Pays the fill gas on every lost attempt (the fill reverts).
- Attempts only orders whose net ≥ $0.01, unless stated otherwise.
- Results average 20–30 random seeds and are extrapolated to 24 h (window 9.1 h inbound, 4.0 h outbound).

### Net per day (L = 60 min, net filter $0.01)
| Inventory | p = 0.1 | p = 0.3 | p = 0.6 |
|---|---|---|---|
| Inbound $1k | −$3.48 | +$1.01 | +$4.13 |
| Inbound $5k | −$1.36 | +$8.26 | +$15.68 |
| Inbound $25k | +$1.31 | +$21.12 | +$41.68 |
| Inbound $100k | +$8.48 | +$48.90 | +$98.80 |
| Outbound $1k | −$5.05 | +$0.89 | +$4.87 |
| Outbound $5k | −$11.47 | +$5.50 | +$22.31 |
| Outbound $25k | −$6.46 | +$47.82 | +$102.74 |
| Outbound $100k | −$9.18 | +$95.33 | +$193.67 |

### Sensitivities
- **Rebalancing cost** (p = 0.3, L = 90): adding 2 bps cuts inbound $25k from $16.09 to $6.37/day. At **5 bps both inbound cases turn negative (−$0.35)**, and outbound $25k drops from $43.68 to $17.15.
- **No fee filter** (attempting every open order): inbound $1k goes to −$2.18/day, because lost races on tiny orders cost more than wins earn.
- **Repayment 120 min instead of 60** roughly halves small-inventory returns (inbound $1k: $1.01 → $0.54/day).
- **Ceiling:** winning every open order would earn ≈$158/day inbound plus ≈$335/day outbound. The whole Robinhood Across market, including exclusive fills, is ≈$1,600/day across all relayers.

## Verdict
- **Profit is possible but small and conditional.** With $25k inventory, win rate ≥ 30%, repayment ≤ 90 min and rebalancing ≤ 2 bps, a newcomer nets about $20–50/day per direction (≈30–70%/yr on inventory). At a 10% win rate, it loses money.
- **The deciding factor is win rate,** which the data doesn't give for a newcomer. Incumbents fill in about 1 s, sometimes before the deposit is final. Measure it in shadow mode first: watch deposits, compute whether your fill would have landed first, and record who won.
- **Exclusivity matters.** Outbound, 67% of fills, and most large ones, carry an exclusive relayer. Getting exclusive quotes means becoming a quoter in Across's auction, a separate integration not modeled here.
- **This is not a $1 strategy.** It needs inventory on Robinhood plus 1–3 destination chains, a fill bot, and refund/rebalance management.

## Implementation path, if pursued
1. Shadow mode (read-only): poll or subscribe to Robinhood and origin SpokePool `FundsDeposited` events; for each open order, compute your would-be fill time against the actual fill time. Output: measured `p` by route and size.
2. Run the simulator with the measured `p`, real rebalancing quotes and repayment times.
3. Only if the result is positive at $5–25k: start with one route (Ethereum WETH→Robinhood, 430 fills / $59.87 net in 9.1 h) and a hard inventory cap. This needs your explicit approval and a funded relayer wallet.

## Limits
- Short windows (9.1 h and 4.0 h, Asia daytime / US overnight). Weekday US-session flow may differ.
- Inventory is treated as fungible across destination chains; real per-chain splits lower capacity.
- Win probability is a parameter, not a measurement. The pre-confirmation reorg risk incumbents take isn't priced.
