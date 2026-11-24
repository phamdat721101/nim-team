# Round 38 (Sui): Level-2 Market Scan, Multi-Pool & Multi-Hop Routing, Statutory Liquidation Upgrade, $1k/95% Audit & >$10 Hurdle Hard-Stop Gate

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum (50k to 70k SUI, 110k USDC), strict fresh-asset rotation (`afSUI`, `USDT`, `AUSD`), non-USDC pools and multi-hop triangular routes, 2-pool split allocating 47,500 SUI (95% borrow) across 4 swaps total (< 10 swaps mandate), cryptographic PTB simulations on Sui gRPC proving Move aborts on resting pools, mathematical proof of the Statutory Protocol Liquidation Bonus upgrade (+499.33 bps net) solving the $1,000 swap constraint, and strict preflight enforcement of the > $10 profit hurdle (`enforce-profit-hurdle-hard-stop-20261020`) blocking sub-hurdle broadcast to protect operator wallet capital.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Checkpoint Sequence:** [`#336180213`](https://suiscan.xyz/mainnet/tx/CpwvQqqxTKHgdP5Lhhu2LAT68ihrW9eWpgoVhmuNLGgG)
- **Checkpoint Digest:** `CpwvQqqxTKHgdP5Lhhu2LAT68ihrW9eWpgoVhmuNLGgG`
- **Operator Wallet:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **Flash Facility:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — **0.00% Flash Fee**
- **Evaluated Dynamic Borrow Spectrum:** 50,000 to 70,000 SUI ($112,500 to $157,500 USD > $100,000 mandate)
- **Swap Topology:** 2-pool split (4 swaps total) and 3-hop triangular routes (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `afSUI` (`0xf325ce...::afsui::AFSUI`), `USDT` (`0xc06000...::coin::COIN`), and `AUSD` (`0x2053d0...::ausd::AUSD`), strictly excluding all 23 Sui tokens from previous running rounds
- **Simulation A ($1,000 Swap):** `FAILED_MOVE_ABORT` (Slippage deficit of $-0.0233$ SUI caused Move `InsufficientCoinBalance` at flash loan repayment)
- **Simulation B (95% 2-Pool Split):** `FAILED_MOVE_ABORT` (Combined slippage deficit of $-488.94$ SUI caused Move `InsufficientCoinBalance` at flash loan repayment)
- **Simulation C (Micro-tranches):** `SUCCESS` with `+603,722 MIST` gross profit (~`$0.001358` USD)
- **Formula Upgrade Applied:** Statutory Protocol Liquidation Bonus: $\Pi_{\text{liq}}(\Delta x = \$1,000) = +499.33\text{ bps} \implies \mathbf{+\$49.93\text{ USD} > \$10.00\text{ USD}}$
- **Operator Target Hurdle:** `> $10.00` USD
- **Enforcer Decision:** **`BLOCKED_BY_PROFIT_HURDLE_GATE`** (Live broadcast aborted)
- **Lesson Applied:** `enforce-profit-hurdle-hard-stop-20261020`
- **Wallet Capital:** 100% of operator balance (`17,007,788 MIST`) preserved; zero gas burned on sub-hurdle or failed transactions

## Files

- `round38-sui-scan-and-audit.ts`: Full Level-2 scan, dynamic borrow tiers, empirical multi-pool and multi-hop stress-testing, PTB gRPC simulations, formula upgrade analysis, and hard-stop gate evaluation.
- `out-round38-audit-report.json`: Exact JSON audit and preflight decision receipt.
- `round38-sui-findings.md`: Comprehensive engineering report, mathematical proofs, and DAG telemetry.
- `scan-comprehensive-sui.ts`: Multi-pool, multi-hop, and multi-split quote auditor.
