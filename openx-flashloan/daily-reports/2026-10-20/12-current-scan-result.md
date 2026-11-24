# Read-only signal scan — 2026-10-20, 14:09 UTC

## Result

**No executable trade was established in this bounded scan.** It discovered monitoring observations and current pool activity. It did not validate profitable execution, sign, send or start a continuing monitor.

The [scan summary](./evidence/signal-memory/scan-summary.json) pins the three-pool snapshot to Arbitrum block **516619549**, hash `0xe516c1a3de12afa527f327c620f6d8dcf973da053cbc1127924d9d8f3f4224e5`. The event window is **516618350–516619549**, with **211 Swap events**. Collection finished at **2026-10-20T14:09:22.259Z** (**21:09 Vietnam time**). These are historical observations as soon as the chain advances; a future attempt needs a new collection.

## Protocol watch signals

The installed scanner independently finished at block **516619560**, eleven blocks after the pool snapshot. It emitted **five Aave observations for three unique borrowers**, with no diagnostics. Some borrowers appear at multiple range-end observations. Its `validated` label does not mean liquidation-eligible or profitable. The scanner performs some account reads at latest state, so this is not a fully pinned liquidation simulation.

| Borrower | Latest reported health factor | Interpretation at observation |
|---|---:|---|
| `0x2012395e71a4af2e621d522b175f6c29232398db` | 1.072622 | Above liquidation threshold |
| `0x541980dd1db4123185d6b632e9d6a09f77c1e4fa` | 1.062153 | Above liquidation threshold |
| `0x50dd9ba784f9e3658f7bade66c2a9e19ad3dde36` | 1.050043 | Above liquidation threshold |

Source: [unaltered installed-scanner envelope](./evidence/signal-memory/installed-scanner.json). All five reported values exceed 1. A watch signal is a reason to recheck current protocol eligibility and debt/collateral exits if conditions change, not proof that a liquidation can execute now. This discovery window does not cover all Aave/Morpho accounts. Zero returned Morpho candidates does not establish no eligible Morpho account market-wide.

## Fresh pool ranges

| Venue / pool | Fee | Tick | Neighbor initialized ticks | Approximate USDT0/WETH boundaries |
|---|---:|---:|---|---|
| Pancake `0x389938cf…` | 100 pips = 1 bp | −198325 | −198325 → −198324 | 2439.412901 → 2439.656842 |
| Uni `0x641c00a8…` | 500 pips = 5 bps | −198322 | −198330 → −198320 | 2438.193560 → 2440.632851 |
| Uni `0x42161084…` | 100 pips = 1 bp | −198319 | −198488 → −198296 | 2399.974736 → 2446.497111 |

The [pool snapshots](./evidence/signal-memory/pool-snapshots.json) retain exact sqrt ratios, raw liquidity, token order, factory, code hash, three bitmap words per pool and full addresses. Displayed prices use floating-point formatting; executable arithmetic uses integers. These boundaries are liquidity intervals, not recommended entry bands. Code presence and factory identity do not replace executor adapter/code-hash admission.

## Route-size screening

Six input sizes were compared for every directed pair of distinct pools: **0.00005, 0.0001, 0.001, 0.01, 0.1 and 0.5 WETH**, producing **36 cases**.

- **13** cases completed both swaps within the known current active ranges. All thirteen returned less WETH than input before transaction gas.
- **23** cases would consume a captured active range before using the full input. They remain `COVERAGE_BLOCKED`; they are not counted as losing quotes or assigned an extrapolated output.
- **0** completed cases showed positive gross surplus. No full-executor simulation, total execution-cost estimate, financing/repayment check or runtime admission was performed, so none is declared executable.

The least-negative completed quote was Uni `0x42161084…` → Uni `0x641c00a8…` at **50,000,000,000,000 wei WETH input**, returning **49,979,220,821,908 wei**. The difference is **−20,779,178,092 wei** before gas. Source: [bounded route quotes](./evidence/signal-memory/bounded-route-quotes.json). The exact arithmetic comes from the installed `q96ExactInputStep` function and rejects crossing an initialized tick without further liquidity state. This is a local screening adapter, not a production route-engine admission result.

## Next useful work, provisional

The unquoted 23 cases need complete crossing ticks and liquidityNet plus ordered exact route simulation before classification. New pool swaps, liquidity changes or a protocol account becoming eligible can trigger a fresh scan. For a candidate with actual positive gross output, compare multiple deployed sizes and complete external costs, then existing executor admission and owner-authorized execution controls. No numerical trigger size, expected $10 profit, or profitable repeatable strategy is inferred from this scan.

[Graph-memory lesson guide](./11-signal-lessons-and-retrieval.md) describes the retrieval path. Historical failure lessons help reject misleading interpretations; their presence does not guarantee a future hit.

## Locked sentence

Five watch observations, three unique borrowers and 211 Swap events are monitoring evidence; the completed quotes were gross-negative and the remaining route cases are explicitly unknown.
