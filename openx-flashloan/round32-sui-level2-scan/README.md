# Round 32 (Sui): Level-2 Market Scan, Liquid Math Formulation, $1k/95% Audit & >$10 Hurdle Hard-Stop Gate

> Autonomous Level-2 CLMM tick-map scan, dynamic non-fixed borrow sizing spectrum, strict fresh-asset rotation (`NS`, `SUDENG`), < 10 swap topology (4 swaps across Cetus and DeepBook v3), cryptographic PTB simulation on Sui gRPC proving Move abort on $1,000 / 95% allocation swaps, and strict preflight enforcement of the > $10 profit hurdle (`enforce-profit-hurdle-hard-stop-20261020`) blocking sub-hurdle broadcast to protect operator wallet capital.

## Key Facts

- **Date:** 2026-10-20
- **Network:** Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)
- **Checkpoint Sequence:** `#336097408`
- **Checkpoint Digest:** `9Q5B9vts2MHANX8iPGB4Mr3ercvCdjsyqwaaRHceJkj8`
- **Operator Wallet:** [`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`](https://suiscan.xyz/mainnet/account/0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a)
- **Flash Facility:** DeepBook v3 (`0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) — **0.00% Flash Fee**
- **Evaluated Borrow Spectrum:** 50,000 to 70,000 SUI ($112,500 to $157,500 USD > $100,000 mandate)
- **Swap Topology:** 2 corridors x 2 swaps = **4 swaps total** (strictly satisfies `< 10 swaps` mandate)
- **Fresh Asset Universe:** `NS` (`0x514549...`) + `SUDENG` (`0x899312...`) strictly excluding Round 31 (`BUCK`, `NAVX`), Round 30 (`DEEP`, `CERT`), Round 27 (`US`, `flSUI`), Round 29 (`LINK`, `AAVE`), and Round 26 (`FLX`, `TETH`)
- **Simulation A ($1,000 / 95% borrow):** `FAILED_MOVE_ABORT` (Quadratic slippage deficit caused Move `InsufficientCoinBalance` at flash loan repayment)
- **Simulation B (Micro-tranches):** `SUCCESS` with `+296,275 MIST` gross profit (~`$0.000667` USD)
- **Operator Target Hurdle:** `> $10.00` USD
- **Enforcer Decision:** **`BLOCKED_BY_PROFIT_HURDLE_GATE`** (Broadcast aborted)
- **Lesson Applied:** `enforce-profit-hurdle-hard-stop-20261020`
- **Wallet Capital:** 100% of operator balance (`17,007,788 MIST`) preserved; zero gas burned on sub-hurdle transactions

## Files

- `round32-sui-scan-and-audit.ts`: Full Level-2 scan, liquid math parameter derivation, dynamic borrow tiers, empirical stress-testing of 95% allocation and $1,000 swap constraints, PTB gRPC simulations, and hard-stop gate evaluation.
- `out-round32-audit-report.json`: Exact JSON audit and preflight decision receipt.
- `round32-sui-findings.md`: Comprehensive engineering report and mathematical proofs.
