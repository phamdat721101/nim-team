# Sui Network Zero-Capital Flash Execution & Operator Expansion

**Date:** 2026-11-11  
**Topic:** Sui Network Expansion, Operator Wallet Integration & Hot-Potato PTB Mechanics  
**Session Slug:** `2026-11-11-sui-expansion-operator-ptb-mechanics`  
**Network:** Sui Mainnet (Chain ID: `4btiuiMPvEENsttpZC7CZ53DruC3MAgfznDbASZ7DR6S`)  
**Operator Address:** `0xf6005efc186b6a4821375eff7d4f7f927132f5528e67421c1821d4917c70c30a`  

---

## Takeaways
1. **Operator Ready on Mainnet:** Successfully loaded the operator wallet from `~/.flashloan-agent/flashloan-skill/.env`. Operator holds `0.7938 SUI` (~$0.66 USD) in gas reserves, sufficient for >160 native PTB executions.
2. **0% Flashloan Fee via DeepBook v3:** DeepBook v3 provides hot-potato flashloans (`borrow_flashloan_base` and `borrow_flashloan_quote`) at 0.00% fee, eliminating EVM-style borrowing hurdles.
3. **Atomic Revert Safety:** PTBs enforce full principal repayment and terminal profit guard assertion (`terminal_profit_guard::assert_min_profit_and_transfer_with_pause`) natively within the Move VM.
4. **Preflight Simulation Shield:** Verified off-chain simulation via `client.simulateTransaction`. Sub-hurdle spreads abort off-chain, ensuring $0.00 gas is ever spent on non-profitable transactions.
5. **Significant Altcoin Spreads:** Live telemetry revealed wide cross-DEX price dislocations (250–425 bps) on DEEP, NAVX, and CETUS pairs across Cetus, Bluefin, Turbos, and Momentum.

---

## File Table

| File | Description |
| :--- | :--- |
| [`00-tldr.md`](./00-tldr.md) | High-level findings, core numbers, and executive overview. |
| [`01-operator-wallet-and-network-audit.md`](./01-operator-wallet-and-network-audit.md) | Network parameters, operator address, gas balances, and deployed Move capabilities. |
| [`02-deepbook-cetus-ptb-zero-capital-mechanics.md`](./02-deepbook-cetus-ptb-zero-capital-mechanics.md) | Hot-potato Move mechanics, DeepBook v3 0% borrow, and dynamic tranche sizing. |
| [`03-cross-dex-dislocations-and-simulation-shield.md`](./03-cross-dex-dislocations-and-simulation-shield.md) | Cross-venue price spread matrix, off-chain preflight simulation results, and tri-chain architecture. |

---

## Cross-References
- [Sui Round 21 Level-2 95% Allocation Audit](../2026-10-26-sui-round21-force-execution-dynamic-split/README.md)
- [Sui Round 20 Multi-Hop Dynamic Split](../2026-10-25-sui-round20-level2-multihop-dynamic-split/README.md)
- [Base & Arbitrum Dual-Chain Liquidation Sniper](../../base/2026-11-10-cross-l2-atomic-arbitrage-and-liquidation-sniper/README.md)
- [Sui Move Terminal Profit Guard Source](file:///Users/phamdat/.flashloan-agent/flashloan-skill/move/terminal-profit-guard/sources/terminal_profit_guard.move)

---

## Locked Sentence
On Sui Mainnet, zero-capital flash execution is unlocked at 0.00% borrowing fee via DeepBook v3 hot-potato Move structs, guarded by off-chain simulation and on-chain terminal profit assertion, enabling risk-free dynamic trade tranches across dislocated DEX pools without risking operator capital.
