# TL;DR - cross-chain audit of `0x5F7A...a2aD`

**Snapshot:** 2026-09-08T13:30:44Z. Data is a live public-explorer snapshot, not a historical NAV or an attestation.

## Result

The address is a Backed deployer/operator EOA. The Arbitrum explorer labels it `Backed: Deployer`; its on-chain calls repeatedly update Backed oracle answers and xStock multiplier values. Its balances are therefore operational token inventory. A large token balance is not evidence of personal ownership, realized PnL, collateral, or a lending flywheel.

Six networks returned both an address record and a non-zero native balance: Ethereum, Arbitrum, Optimism, Base, Gnosis, and Polygon. Celo, Scroll, and zkSync returned zero native balance; Linea and Avalanche had no usable Blockscout address endpoint in this pass. This is broad indexed-EVM coverage, not a claim that every blockchain or every protocol is exhaustively indexed.

## Decision

Do not create a Position Follow Dossier or mirror payload from this account. Use it only as a protocol-operations reference. A candidate for replication must instead be a non-operator address with independently reconstructed deposits, debts, cash flows, liquidation data, and realized performance.

## What was actually observed

- Current xStock/Backed holdings across all six active networks; the largest security inventory is on Ethereum and includes thousands of indexed ERC-20 positions.
- Direct ERC-20 flows: zero-address mints into the address on Arbitrum/Optimism; xStock-to-stablecoin settlement on Ethereum; older USDC and Backed-token flows on Polygon.
- Repeated `updateAnswer` and `updateMultiplierValue` calls on Backed contracts across Arbitrum, Optimism, Gnosis, Polygon, and Ethereum.

## What was not established

- No universal cross-chain indexer was available, so complete coverage of non-EVM chains, bridges, centralized venues, and every DeFi protocol cannot be asserted.
- This audit does not prove asset backing, issuer reserves, profit, cost basis, a CreditCoin proof, a hedge, loan debt, or a Morpho/Aave/Silo position.

See [01-chain-coverage-and-current-positions.md](01-chain-coverage-and-current-positions.md) and [02-funding-flow-and-role-analysis.md](02-funding-flow-and-role-analysis.md).
