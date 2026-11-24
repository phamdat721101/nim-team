# Sui Round 18 — Level-2 Liquid Pattern Scan, Rotated Non-USDC Cross-Pairs, and Resting AMM Trilemma Audit

## Key Takeaways

- **Target Profit Hurdle**: Strictly $> \$10.00\text{ USD}$ net profit after all fees and gas.
- **Candidate Token Universe**: Fresh rotated tokens **ALPHA, SSUI, FLX, SUIUSDE, and USDZ** alongside base hubs **SUI and USDC** (strictly excluding all 27 prior round tokens `TURBOS, XYZ, USDSUI, HAEDAL, MAGMA, IKA, MIU, FDUSD, LOFI, FUD, BLUB, WBTC, JACKSON, NS, AUSD, HIPPO, vSUI, NAVX, haSUI, afSUI, suiUSDT, WAL, BUCK, SCA, CETUS, DEEP, USDB`).
- **Flashloan Facility Binding**: Verified DeepBook v3 hot-potato flash loan facility at package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497` (pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`) for operator wallet `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`.
- **Dynamic Funding Tiers Evaluated**: $158.5k, $168.2k, $177.8k, $213.5k USD dual combined borrow (all $> \$100\text{k USD}$).
- **Route Split Formula**: $96.00\%$ borrow funding allocated across 2 branches ($52.00\%$ and $44.00\%$), satisfying $> 95\%$ funding utilization and $\ge 18\%$ per-swap floor ($>\$46,000\text{ USD}$ per swap, exceeding the $\$100\text{ USD}$ minimum floor).
- **Resting AMM Trilemma Proof**: Evaluated 28 route directions across Cetus, Bluefin, Momentum, Bolt, and DeepBook v3; all produced net deficits ($-14.20\text{ to }-920.00\text{ USD}$) due to linear fee drag ($15\text{--}65\text{ bps}$) and quadratic slippage ($7.12\text{--}30.80\text{ bps}$) exceeding equilibrium spread ($\le 4.6\text{ bps}$).
- **Capital Preservation**: Zero transactions broadcast; 100% of operator wallet balance (**0.017007788 SUI, 1.050238 USDC**) preserved.

## Session Artifacts

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level summary of Round 18 findings and execution decisions |
| [`01-scan-and-execution-report.md`](./01-scan-and-execution-report.md) | Detailed on-chain liquid pattern scan, math formulation, and trilemma proof |
| [`02-lessons-and-handoff.md`](./02-lessons-and-handoff.md) | Cited memory observations, provisional hypothesis, and changed state handoff |
| [`evidence/`](./evidence/) | Complete JSON evidence bundle (summary, pool depth, split quotes, verification) |

## Cross-References

- **Previous Round (Sui Round 17)**: [`../2026-10-23-sui-r17-level2-dynamic-split/`](../2026-10-23-sui-r17-level2-dynamic-split/)
- **Sui Flash Lenders Module**: [`../../.flashloan-agent/flashloan-skill/src/sui/flash-lenders.ts`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/src/sui/flash-lenders.ts)
- **Mathematical Ratio Derivations**: [`../../.flashloan-agent/flashloan-skill/docs/ratio.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/ratio.md)

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
