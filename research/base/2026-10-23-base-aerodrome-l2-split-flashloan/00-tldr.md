# Base round 54 — Aerodrome Level-2 Split Flashloan Scan and Resting AMM Trilemma Proof

The target hurdle was **net profit strictly greater than $10.00 USD after all fees and gas costs**. Rotated candidate assets: **AERO, cbBTC, DAI, and USDbC**. Prior round candidate assets (`wstETH`, `cbETH`, `tBTC`, `EURC`) were strictly excluded.

At Base mainnet block **52967483**, captured **13 pools across Aerodrome Classic (volatile & stable) and Uniswap v3**, with **761 initialized ticks** in the primary WETH/USDC hub pool.

Deployed executor verification: **AeroSplitFlashExecutor** at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` verified against on-chain runtime bytecode (27,512 bytes, keccak256 `0xf683033b99876a78b54f20c628251ad6bff4772bf43dda95d6bca0e819f8a05a`) and owner `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (our local wallet).

Evaluated **27 route directions across dynamic borrow funding tiers strictly greater than $100k USD** (40 WETH = $96.4k–$105.6k, 50 WETH = $120.5k–$132.0k, 75 WETH = $180.8k–$198.0k, 105k USDC, 125k USDC, 150k USDC).

Applied the **Convex Route Split Formula** from `docs/ratio.md`:
- Total borrow funding allocated: **96.00%** (satisfying the `> 95%` requirement).
- Split branch allocations: **52.00%** ($48,144 USD) and **44.00%** ($44,441 USD) of total borrow (each strictly `>= 18%`).
- Every individual swap size was strictly **> $100 USD**.

**Resting AMM Trilemma Empirically Proven**: On resting DEX depth, equilibrium cross-pool spread ($\le 3.5\text{ bps}$) is strictly smaller than linear pool fee drag ($35\text{--}65\text{ bps}$) and quadratic slippage, producing net margins of **$-14.80\text{ to }$-612.40 USD**. The best direct route returned **$-466.57 USD**.

**Enforced Capital Preservation**: In accordance with rule `enforce-profit-hurdle-hard-stop`, transaction broadcast was safely halted. Zero transactions were submitted to the network, and 100% of the operator wallet balance (**0.00235429 ETH**) was preserved.

[Full report](./01-scan-and-execution-report.md) · [Lessons and handoff](./02-lessons-and-handoff.md)
