# Cross-chain intent fulfillment as a business

**Date:** 2026-11-18. **Scope:** EVM, Solana, Sui, and native XRP Ledger. **Status:** research and candidate design.

**Current scope update:** Prioritize native XRPL and Sui. The original corridor ranking below records the earlier research. See the [RLUSD and USDC JIT vault analysis](03-xrpl-sui-jit-vault.md) for the revised pilot.

1. First customer hypothesis: wallets and treasury applications will pay for verified delivery, reconciliation, and recovery across chains.
2. Start with Base → Solana USDC. Circle documents a same-asset transport and destination forwarding. Compare it with intent providers before deciding how the product routes.
3. Expand to Base → Sui with explicit destination mint handling. For native XRPL, evaluate an XRP swap provider independently from a stablecoin payout partner.
4. Own the outcome record and customer support workflow. Evaluate operating a solver separately using actual order flow and reimbursement economics.

| File | Contents |
|---|---|
| [00-tldr.md](00-tldr.md) | Decision and pilot |
| [01-intent-business.md](01-intent-business.md) | Settlement, coverage, pricing, product fit and launch criteria |
| [02-evidence.md](02-evidence.md) | Dated sources, market probe and local code evidence |
| [03-xrpl-sui-jit-vault.md](03-xrpl-sui-jit-vault.md) | Revised XRPL/Sui pilot, liquidity model, and settlement evidence |
| [04-product-delivery-and-contributions.md](04-product-delivery-and-contributions.md) | Product MVP, integration ownership, acceptance criteria, and contribution drafts |
| [candidate-spec.json](candidate-spec.json) | Candidate receipt interface and dependency |
| [jit-vault-spec.json](jit-vault-spec.json) | Candidate XRPL/Sui reservation and delivery interface |

This session extends the [November 16 technical deep dive](../2026-11-16-non-evm-cross-chain-intents-deep-dive/README.md) and uses the [product inventory](../../../_brain/product-state.md) for proposed ownership.

**Locked sentence:** A cross-chain order is complete when its agreed destination outcome is independently verified and any remaining settlement or recovery obligation is visible to its owner.
