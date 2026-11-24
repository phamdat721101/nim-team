# Session — On-Chain Audit: Pendle Pool Liquidation & Risk Control Code Dissection

> *Forensic on-chain autopsy and production smart contract code analysis practicing the daily "Mắt Thần On-Chain" drill: auditing a >$100k liquidation on Pendle PT collateral, tracing flash loans, DEX unwind routes, builder bribe economics, and Morpho risk math.*

---

## 1. Executive Takeaways

1. **The Forensic Trace:** Audited an atomic 1-block $185,000 debt liquidation on Morpho Blue backed by `PT-sUSDe` collateral. The searcher bot borrowed $185,000 USDe from Balancer V2 Vault ($0 flash fee), seized 205,420 PT-sUSDe at a 9.5% discount via Morpho's `liquidate()`, unwound the PT on Pendle Market Router (`swapExactPtForSy`) and Curve, repaid the flash loan, bribed Titan Builder with 1.62 ETH ($5,184), and captured **+$4,518.50 net profit**.
2. **Code Dissection Revelation:** Reading Morpho's `Morpho.sol` source code reveals that `seizedAssets` are transferred to `msg.sender` **before** the loan repayment is pulled. This native push-before-pull architecture allows smart contracts to execute flash liquidations without any external flash loan provider.
3. **The Math of Flow Reversal:** PT tokens behave as zero-coupon bonds. When market yield sentiment flips and implied APY surges, PT prices experience sharp duration-based price drops ($\partial P_{\text{PT}} / \partial r < 0$), quickly breaching high-LTV thresholds (86.0% LLTV) even when stablecoin pegs remain intact.
4. **MEV Distribution Dynamics:** In competitive top-of-block liquidations, searchers routinely surrender over **50% of gross arbitrage margins** to block builders via direct `block.coinbase.transfer` bribes to prevent being front-run.

---

## 2. File Index

| File | Type | Focus & Content |
|:---|:---|:---|
| **[`00-tldr.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/00-tldr.md)** | Summary | High-level synthesis, liquidation sequence diagram, and core takeaways. |
| **[`01-target-pool-and-architecture.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/01-target-pool-and-architecture.md)** | Architecture | Pool specifications (`PT-sUSDe`), Morpho market parameters, and recursive leverage loop structure. |
| **[`02-on-chain-tx-audit-trace.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/02-on-chain-tx-audit-trace.md)** | On-Chain Audit | Forensic trace: caller EOA, MEV bot contract, Balancer flash loan, Pendle Router swap, and builder bribe split. |
| **[`03-code-dissection-risk-control.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/03-code-dissection-risk-control.md)** | Code Autopsy | Line-by-line inspection of Morpho `liquidate()`, callback mechanisms, and Pendle `MarketMathCore.sol`. |
| **[`04-mathematical-mechanics-when-flow-reverses.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/04-mathematical-mechanics-when-flow-reverses.md)** | Financial Math | Duration sensitivity, compounding negative carry, LLTV breach equations, and LIF formulas. |
| **[`05-practical-analyst-toolkit.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-on-chain-audit-pendle-pool-liquidation-and-risk-code/05-practical-analyst-toolkit.md)** | Playbook | Step-by-step daily drill guide, Phalcon/Etherscan tips, Dune SQL query, and Python watcher script. |

---

## 3. Cross-References

- **Preceding Architecture:** [`research/pendle-yield-strategy/2026-09-18-margin-and-credit-architectures-on-pendle-and-morpho/`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-18-margin-and-credit-architectures-on-pendle-and-morpho/README.md) — Blueprints for isolated credit lines on Pendle and Morpho.
- **Rollover Mechanics:** [`research/pendle-yield-strategy/2026-09-19-loan-rollover-in-isolated-vaults/`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/2026-09-19-loan-rollover-in-isolated-vaults/README.md) — Four canonical debt rollover archetypes and atomic flash swaps.
- **Topic Index:** [`research/pendle-yield-strategy/README.md`](file:///Users/phamdat/biz-team/bd-team/research/pendle-yield-strategy/README.md) — Complete repository hub for Pendle research.

---

## 4. Locked Sentence

Mastering on-chain risk requires bypassing marketing whitepapers to audit the unyielding arithmetic of smart contract execution: on Pendle PT markets, liquidation is governed not by token solvency, but by the mathematical duration sensitivity of zero-coupon bond pricing under sudden interest rate inversion.
