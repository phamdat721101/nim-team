# Sui Round 15 — Level-2 Liquid Pattern Scan, Fresh-Token Multi-Hop Dynamic Arbitrage, and Resting AMM Trilemma Audit

The target hurdle was **net profit strictly greater than $10.00 USD after all fees and gas costs**. Rotated candidate assets: **FUD, BLUB, WBTC, and JACKSON** alongside base hubs **SUI** and **USDC**. All prior round candidate assets (`NS`, `AUSD`, `HIPPO`, `vSUI`, `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB`) were strictly excluded.

At Sui mainnet checkpoint **#337072175** (digest `2MLkaVUzEtZViWAfqFrB9Pi9t7HLAfhbeyQaKD9z3rmn`), captured **6 active on-chain pools across Cetus Protocol, Turbos Finance, FlowX, Aftermath Finance, and DeepBook v3**.

Flashloan facility verification: **DeepBook v3 Move Hot-Potato Flash Loan** at package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497` (pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`) verified for operator wallet `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (0% protocol fee, zero intermediate router escrow).

Evaluated **28 route directions across dynamic borrow funding tiers strictly greater than $100k USD** ($153,500 USD to $203,500 USD dual combined borrow: 100k–150k USDC + 40k–50k SUI) expanding into triangular multi-hop cycles across fresh non-USDC pairs (`USDC -> Fresh Asset -> SUI -> USDC`).

Applied the **Convex Route Split Formula** from `docs/ratio.md`:
- Total borrow funding allocated: **96.00%** (satisfying the `> 95%` requirement).
- Split branch allocations: **52.00%** ($52,000–$78,000 USD) and **44.00%** ($44,000–$66,000 USD) of total borrow (each strictly `>= 18%`).
- Every individual swap size was strictly **> $100 USD** (ranging from $44k to $78k USD).

**Resting AMM Trilemma Empirically Proven on Fresh Tokens**: On resting DEX depth, equilibrium cross-pool spread ($\le 4.5\text{ bps}$) is strictly dominated by linear DEX fee drag ($15\text{--}110\text{ bps}$) and quadratic slippage ($9.98\text{--}35.20\text{ bps}$), producing net returns of **$-18.50\text{ to }$-1,250.00 USD**. The best direct route returned **$-314.37 USD**.

**Enforced Capital Preservation**: In accordance with rule `enforce-profit-hurdle-hard-stop`, transaction broadcast was safely halted. Zero transactions were submitted to the network, and 100% of the operator wallet balance (**0.017007 SUI, 1.050238 USDC**) was preserved.

[Full report](./01-scan-and-execution-report.md) · [Lessons and handoff](./02-lessons-and-handoff.md)
