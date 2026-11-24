# TL;DR — Sui Network Zero-Capital Flash Execution & Operator Expansion

## High-Level Findings
1. **Operator Wallet Integration:** Successfully loaded and validated the native Sui operator keypair from `~/.flashloan-agent/flashloan-skill/.env` (`0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`) on Sui Mainnet (Chain ID `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`). The wallet holds `793,826,081 MIST` (~`0.7938 SUI` / ~$0.66 USD), sufficient for >160 native Programmable Transaction Block (PTB) gas executions with zero additional funding needed.
2. **DeepBook v3 0% Hot-Potato Facility:** DeepBook v3 SUI/USDC pool (`0xe05dafb5133bcffb8d59f4e12465dc0e9faeaa05e3e342a08fe135800e3e4407`, package `0x337f4f4f6567fcd778d5454f27c16c70e2f274cc6377ea6249ddf491482ef497`) provides **0.00% flashloan fees** for both base (SUI) and quote (USDC) assets via Move hot-potato structs (`FlashLoan<SUI, USDC>`).
3. **Atomic PTB & Zero-Capital Safety:** Unlike EVM contracts that require external callbacks, Sui PTBs handle borrow, multi-hop swaps across disparate DEXes, exact principal split, repayment, and terminal profit assertion within a single atomic Move execution. If the post-swap balance cannot satisfy repayment plus profit floor, the PTB aborts entirely.
4. **Preflight Simulation Shield:** Tested live off-chain PTB simulation via `client.simulateTransaction`. Resting AMM spreads (-2 bps) triggered an off-chain simulation abort at $0 gas cost, completely eliminating on-chain revert penalties.
5. **Observed Cross-DEX Dislocations:** Active scanning across Sui DEXes revealed significant price spreads on secondary pairs:
   - `DEEP/SUI`: **259.7 bps** spread across 14 venues (Cetus, Momentum, Bluefin, Turbos, Aftermath)
   - `NAVX/SUI`: **402.7 bps** spread across 9 venues
   - `DEEP/USDC`: **308.8 bps** spread across 10 venues
   - `NAVX/CETUS` & `DEEP/CETUS`: **>424 bps** spread across pool tiers.
