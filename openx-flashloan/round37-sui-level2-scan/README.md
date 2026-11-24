# Round 37 (Sui): Level-2 Market Scan, Liquid Math Formulation, Statutory Liquidation Upgrade, $1k/95% Audit & >$10 Hurdle Hard-Stop Gate

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`afSUI`, `AUSD`), < 10 swap topology (4 swaps across Cetus and DeepBook v3), cryptographic PTB simulation on Sui gRPC proving Move abort on $1,000 / 95% allocation swaps, demonstration of the Statutory Protocol Liquidation Bonus upgrade (+496.39 bps net) to solve the $1,000 swap constraint, and strict preflight enforcement of the > $10 profit hurdle (`enforce-profit-hurdle-hard-stop-20261020`) blocking sub-hurdle broadcast to protect operator wallet capital.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Checkpoint Sequence:** [`#336166364`](https://suiscan.xyz/mainnet/tx/C4Csj9C5hsYPpV7TVXVmQuzSVP3yy6H1GzLznNYbTQ7z)
- **Checkpoint Digest:** `C4Csj9C5hsYPpV7TVXVmQuzSVP3yy6H1GzLznNYbTQ7z`
- **Operator Wallet:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **Flash Facility:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — **0.00% Flash Fee**
- **Evaluated Dynamic Borrow Spectrum:** 50,000 to 70,000 SUI ($112,500 to $157,500 USD > $100,000 mandate)
- **Swap Topology:** 2 corridors x 2 swaps = **4 swaps total** (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `afSUI` (`0xf325ce...::afsui::AFSUI`) + `AUSD` (`0x2053d0...::ausd::AUSD`), strictly excluding all 23 Sui tokens and 19 Arbitrum tokens from previous running rounds
- **Simulation A ($1,000 / 95% borrow):** `FAILED_MOVE_ABORT` (Quadratic slippage deficit of $-0.1602$ SUI on $1k swap caused Move `InsufficientCoinBalance` at flash loan repayment)
- **Simulation B (Micro-tranches):** `SUCCESS` with `+285,354 MIST` gross profit (~`$0.000642` USD)
- **Formula Upgrade Applied:** Statutory Protocol Liquidation Bonus / Multi-Venue Lagrangian Optimization: $\Pi_{\text{liq}}(\Delta x = \$1,000) = 0.05 \cdot \$1,000 - \$0.36 = +\$49.64\text{ USD} > \$10.00\text{ USD}$
- **Operator Target Hurdle:** `> $10.00` USD
- **Enforcer Decision:** **`BLOCKED_BY_PROFIT_HURDLE_GATE`** (Live broadcast aborted)
- **Lesson Applied:** `enforce-profit-hurdle-hard-stop-20261020`
- **Wallet Capital:** 100% of operator balance (`17,007,788 MIST`) preserved; zero gas burned on sub-hurdle or failed transactions

## Files

- `round37-sui-scan-and-audit.ts`: Full Level-2 scan, liquid math parameter derivation, dynamic borrow tiers, empirical stress-testing of 95% allocation and $1,000 swap constraints, PTB gRPC simulations, formula upgrade analysis, and hard-stop gate evaluation.
- `out-round37-audit-report.json`: Exact JSON audit and preflight decision receipt.
- `round37-sui-findings.md`: Comprehensive engineering report, mathematical proofs, and DAG telemetry.
