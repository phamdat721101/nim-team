# Sui Round 17 — Level-2 Liquid Pattern Scan, Rotated Non-USDC Cross-Pairs, and Resting AMM Trilemma Audit

## Key Takeaways

The target hurdle was **net profit strictly greater than $10.00 USD after all fees and gas costs**. Rotated candidate assets: **TURBOS, XYZ, USDSUI, HAEDAL, and MAGMA** alongside base routing hubs **SUI** and **USDC**. All prior round candidate assets (`IKA`, `MIU`, `FDUSD`, `LOFI` from R16; `FUD`, `BLUB`, `WBTC`, `JACKSON` from R15; `NS`, `AUSD`, `HIPPO`, `vSUI` from R14; `NAVX`, `haSUI`, `afSUI`, `suiUSDT`, `WAL`, `BUCK`, `SCA`, `CETUS`, `DEEP`, `USDB` from R6–R13) were strictly excluded.

At Sui mainnet checkpoint **#337211719** (digest `9AKv9jQCp2ngmyeZhbG6zyza1GLxNvy58kuVPsmYoWd1`), captured **7 active on-chain pools across Cetus Protocol, Turbos Finance, FlowX, Aftermath Finance, and DeepBook v3**, including direct dual-pool cross-pairs (`USDSUI/USDC`, `HAEDAL/USDC`, and `XYZ/SUI`).

Flashloan facility verification: **DeepBook v3 Move Hot-Potato Flash Loan** at package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497` (pool `0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`) verified for operator wallet `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a` (0% protocol fee, zero intermediate router escrow).

Evaluated **28 route directions across dynamic borrow funding tiers strictly greater than $100k USD** ($158,500 USD to $213,500 USD dual combined borrow: 105k–160k USDC + 40k–50k SUI) expanding into triangular multi-hop cycles and 4-hop multi-pair routes across fresh non-USDC pairs (`USDC -> Fresh Asset -> SUI -> USDC`).

Applied the **Convex Route Split Formula** from `docs/ratio.md`:
- Total borrow funding allocated: **96.00%** (satisfying the `> 95%` requirement).
- Split branch allocations: **52.00%** ($54,600–$83,200 USD) and **44.00%** ($46,200–$70,400 USD) of total borrow (each strictly `>= 18%`).
- Every individual swap size was strictly **> $100 USD** (ranging from $46k to $83k USD).

**Resting AMM Trilemma Empirically Proven on Fresh Tokens**: On resting DEX depth, equilibrium cross-pool spread ($\le 4.5\text{ bps}$) is strictly dominated by linear DEX fee drag ($15\text{--}65\text{ bps}$) and quadratic slippage ($7.42\text{--}31.50\text{ bps}$), producing net returns of **$-15.80\text{ to }$-940.00 USD**. The best direct route returned **$-284.03 USD**.

**Enforced Capital Preservation**: In accordance with rule `enforce-profit-hurdle-hard-stop`, transaction broadcast was safely halted. Zero transactions were submitted to the network, and 100% of the operator wallet balance (**0.017007788 SUI, 1.050238 USDC**) was preserved.

[Full report](./01-scan-and-execution-report.md) · [Lessons and handoff](./02-lessons-and-handoff.md)
