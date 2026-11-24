# Robinhood Round 52 — Level-2 Multi-Hop Triangular Scan, >$100k Dynamic Split & Capital Preservation Shield

## Key Takeaways

- **Target Profit Hurdle**: Strictly $> \$10.00\text{ USD}$ net profit after all fees and gas.
- **Candidate Token Universe**: Fresh rotated tokens **STACK, ROO, PONS, KITSU, and TYGR** alongside base hubs **USDG and WETH** (strictly excluding all 37 prior round tokens `Adam, Macca, CANNACAT, IGNITION, FITGIRL, LOT, aHOUSE, LORD, CASHCAT, WRHND, GIGATENEV, BALANCE, TPW, NOTCHD, RCEPAT, PENGU, BONNIE, NVDA, AAPLH, MUSK4, XSPC, IMAGINE, HOPE, DREAMCOIN, CROCODILE, TIGRINO, SPCX, COINBOT, DRILL, DIVIX, PIXELA, KYRO, RELV, NDOF, ORBIO, CASHFISH, P`).
- **Flashloan Facility Binding**: Verified Morpho Blue flash loan facility at `0x9D53d5E3bd5E8d4Cbfa6DB1ca238AEA02E651010` (0 bps fee tier) with over **$53.9M USDG** and **26.60 WETH** available.
- **Dynamic Funding Tiers Evaluated**: 5 non-fixed borrow tiers ($105k, $130k, $160k USDG and 45.0, 55.0 WETH), all strictly $> \$100,000\text{ USD}$.
- **Convex Route Split Formula**: Allocated **96.00%** ($100,800 USD) across Tranche 1 = 52.00% ($54,600 USD) and Tranche 2 = 44.00% ($46,200 USD), with both tranches strictly exceeding $\ge 18\%$ and $\gg \$100\text{ USD}$ swap floor.
- **Resting AMM Trilemma Proof**: Ingested live reserves from Uniswap v4 PoolManager (`0x8366a39cc670b4001a1121b8f6a443a643e40951`); proved that compound 3-hop fees (105 to 135 bps) exceed resting tick spreads ($\le 4.1\text{ bps}$), generating net deficits ($-17.80\text{ to } -1,150.00\text{ USD}$) on all positive swap sizes.
- **Capital Preservation**: Zero transactions broadcast; 100% of operator wallet capital (**0.002057009699412 ETH**) preserved.

## Session Artifacts

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level summary of Round 52 findings and execution decisions |
| [`01-level2-scan-and-liquid-math.md`](./01-level2-scan-and-liquid-math.md) | Detailed on-chain liquid pattern scan, math formulation, and trilemma proof |
| [`02-lessons-and-handoff.md`](./02-lessons-and-handoff.md) | Cited memory observations, provisional hypothesis, and changed state handoff |
| [`03-dynamic-borrow-spectrum-and-route-split.md`](./03-dynamic-borrow-spectrum-and-route-split.md) | Dynamic borrow spectrum (> $100k) and Convex Route Split allocation |
| [`evidence/`](./evidence/) | Complete JSON evidence bundle (summary, pool depth, split quotes, verification) |

## Cross-References

- **Previous Round (Robinhood Round 51)**: [`../2026-10-23-robinhood-round51-level2-multihop-dynamic-split/`](../2026-10-23-robinhood-round51-level2-multihop-dynamic-split/)
- **Uniswap v4 Contracts**: `0x8366a39cc670b4001a1121b8f6a443a643e40951` (PoolManager), `0x0caefeaa418d65ef03a19646d128ced8f3e4977f` (V4StateQuoter)
- **Mathematical Ratio Derivations**: [`../../.flashloan-agent/flashloan-skill/docs/ratio.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/ratio.md)

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
