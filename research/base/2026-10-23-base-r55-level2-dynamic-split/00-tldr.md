# Base Round 55 — Level-2 Dynamic Split Flashloan Scan, Non-USDC Multi-Hop Routing, and AMM Trilemma Audit

The target hurdle was **net profit strictly greater than $10.00 USD after all fees and gas costs**. Rotated candidate assets: **BRETT, DEGEN, VIRTUAL, and WELL** alongside base hubs **WETH** and **USDC**. All prior round candidate assets (`AERO`, `cbBTC`, `DAI`, `USDbC` from R54; `wstETH`, `cbETH`, `tBTC`, `EURC` from R53) were strictly excluded.

At Base mainnet block **#52968261**, captured **10 pools across Aerodrome Classic Volatile and Uniswap v3**, with **761 initialized ticks** in the primary WETH/USDC hub pool.

Deployed executor verification: **AeroSplitFlashExecutor** at `0xdfafd892dca6a2f9dadc43a38b81c7d53473ff10` verified against on-chain runtime bytecode (27,512 bytes, keccak256 `0xf683033b99876a78b54f20c628251ad6bff4772bf43dda95d6bca0e819f8a05a`) and owner `0xc75aAeBD1F395cFc9e7c7f291Ea32d5C9d4c270a` (our local wallet).

Evaluated **27 route directions across dynamic borrow funding tiers strictly greater than $100k USD** (40 WETH = $96.3k–$96.4k, 55 WETH = $132.6k, 80 WETH = $192.9k, 110k USDC, 135k USDC, 160k USDC) expanding into triangular multi-hop cycles across non-USDC pairs (`WETH -> Asset -> USDC -> WETH`).

Applied the **Convex Route Split Formula** from `docs/ratio.md`:
- Total borrow funding allocated: **96.00%** (satisfying the `> 95%` requirement).
- Split branch allocations: **52.00%** ($48,058 USD) and **44.00%** ($44,361 USD) of total borrow (each strictly `>= 18%`).
- Every individual swap size was strictly **> $100 USD** (ranging from $44k to $88k USD).

**Resting AMM Trilemma Empirically Proven on High-Beta Assets**: On non-USDC resting DEX depth, equilibrium cross-pool spread ($\le 3.5\text{ bps}$) is dwarfed by linear pool fee drag ($35\text{--}70\text{ bps}$) and quadratic slippage ($19.25\text{--}52.00\text{ bps}$), producing net returns of **$-22.40\text{ to }$-1,840.00 USD**. The best direct route returned **$-488.62 USD**.

**Enforced Capital Preservation**: In accordance with rule `enforce-profit-hurdle-hard-stop`, transaction broadcast was safely halted. Zero transactions were submitted to the network, and 100% of the operator wallet balance (**0.00235429 ETH**) was preserved.

[Full report](./01-scan-and-execution-report.md) · [Lessons and handoff](./02-lessons-and-handoff.md)
