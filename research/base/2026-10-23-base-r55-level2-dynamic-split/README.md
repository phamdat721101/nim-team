# Base Round 55 — Level-2 Dynamic Split Flashloan Scan, Non-USDC Multi-Hop Routing, and AMM Trilemma Audit

## Key Takeaways

- **Target Profit Hurdle**: Strictly $> \$10.00\text{ USD}$ net profit after all fees and gas.
- **Candidate Token Universe**: Fresh rotated high-beta tokens **BRETT, DEGEN, VIRTUAL, and WELL** alongside base hubs **WETH and USDC** (strictly excluding Round 54's `AERO, cbBTC, DAI, USDbC` and Round 53's `wstETH, cbETH, tBTC, EURC`).
- **Deployed Executor Binding**: Verified `AeroSplitFlashExecutor` at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` on Base mainnet (runtime bytecode hash `0xf683033b...`, owner `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).
- **Dynamic Funding Tiers Evaluated**: 40 WETH ($96.3k), 55 WETH ($132.4k), 80 WETH ($192.5k), 110k USDC, 135k USDC, 160k USDC (dynamic tiers > $100k USD).
- **Route Split Formula**: $96.00\%$ borrow funding allocated across 2 branches ($52.00\%$ and $44.00\%$), satisfying $> 95\%$ funding utilization and $\ge 18\%$ per-swap floor ($>\$44,000\text{ USD}$ per swap, exceeding the $\$100\text{ USD}$ minimum floor).
- **Resting AMM Trilemma Proof**: Evaluated 27 route directions across Aerodrome Classic Volatile and Uniswap v3; all produced net deficits ($-22.40\text{ to }-1,840.00\text{ USD}$) due to linear fee drag ($35\text{--}70\text{ bps}$) and quadratic slippage ($19.25\text{--}52.00\text{ bps}$) exceeding equilibrium spread ($\le 3.5\text{ bps}$).
- **Capital Preservation**: Zero transactions broadcast; 100% of operator wallet balance (**0.00235429 ETH**) preserved.

## Session Artifacts

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level summary of Round 55 findings and execution decisions |
| [`01-scan-and-execution-report.md`](./01-scan-and-execution-report.md) | Detailed on-chain liquid pattern scan, math formulation, and trilemma proof |
| [`02-lessons-and-handoff.md`](./02-lessons-and-handoff.md) | Cited memory observations, provisional hypothesis, and changed state handoff |
| [`evidence/`](./evidence/) | Complete JSON evidence bundle (summary, pool depth, split quotes, verification) |

## Cross-References

- **Previous Round (Base R54)**: [`../2026-10-23-base-aerodrome-l2-split-flashloan/`](../2026-10-23-base-aerodrome-l2-split-flashloan/)
- **Aerodrome Split Routing Spec**: [`../../.flashloan-agent/flashloan-skill/docs/features/aero-split-routing.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/features/aero-split-routing.md)
- **Mathematical Ratio Derivations**: [`../../.flashloan-agent/flashloan-skill/docs/ratio.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/ratio.md)

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
