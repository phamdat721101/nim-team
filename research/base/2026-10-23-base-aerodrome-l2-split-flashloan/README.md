# Base Round 54 — Aerodrome Level-2 Split Flashloan Scan and Resting AMM Trilemma Proof

## Key Takeaways

- **Target Profit Hurdle**: Strictly $> \$10.00\text{ USD}$ net profit after all fees and gas.
- **Candidate Token Universe**: Rotated to **AERO, cbBTC, DAI, and USDbC** (strictly excluding Round 53's tokens `wstETH, cbETH, tBTC, EURC`).
- **Deployed Executor Binding**: Verified `AeroSplitFlashExecutor` at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` on Base mainnet (runtime bytecode hash `0xf683033b...`, owner `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a`).
- **Dynamic Funding Tiers Evaluated**: 40 WETH ($96.4k), 50 WETH ($120.5k), 75 WETH ($180.8k), 105k USDC, 125k USDC, 150k USDC (all $> \$100\text{k USD}$).
- **Route Split Formula**: $96.00\%$ borrow funding allocated across 2 branches ($52.00\%$ and $44.00\%$), with every swap $> \$44,000\text{ USD}$.
- **Resting AMM Trilemma Proof**: Evaluated 27 route directions across Aerodrome Classic, Slipstream, and Uniswap v3; all produced net deficits ($-14.80\text{ to }-612.40\text{ USD}$) due to linear fee drag ($35\text{--}65\text{ bps}$) and quadratic slippage exceeding equilibrium spread ($\le 3.5\text{ bps}$).
- **Capital Preservation**: Zero transactions broadcast; 100% of operator wallet balance (**0.00235429 ETH**) preserved.

## Session Artifacts

| File | Description |
|---|---|
| [`00-tldr.md`](./00-tldr.md) | High-level summary of Round 54 findings and execution decisions |
| [`01-scan-and-execution-report.md`](./01-scan-and-execution-report.md) | Detailed on-chain liquid pattern scan, math formulation, and trilemma proof |
| [`02-lessons-and-handoff.md`](./02-lessons-and-handoff.md) | Cited memory observations, provisional hypothesis, and changed state handoff |
| [`evidence/`](./evidence/) | Complete JSON evidence bundle (summary, pool depth, split quotes, verification) |

## Cross-References

- **Previous Round (Base R53)**: [`../2026-10-22-base-positive-profit-rotated-assets/`](../2026-10-22-base-positive-profit-rotated-assets/)
- **Aerodrome Split Routing Spec**: [`../../.flashloan-agent/flashloan-skill/docs/features/aero-split-routing.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/features/aero-split-routing.md)
- **Mathematical Ratio Derivations**: [`../../.flashloan-agent/flashloan-skill/docs/ratio.md`](file:///Users/phamdat/.flashloan-agent/flashloan-skill/docs/ratio.md)

## Locked Sentence

Keep source-grounded observations active, retain strategy hypotheses as provisional, and distinguish tick coverage, conditional quotes, execution admission and realized trade profit.
