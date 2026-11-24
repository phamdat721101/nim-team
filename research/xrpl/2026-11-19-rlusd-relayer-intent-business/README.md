# RLUSD developer tools for cross-chain intents

**November 19, 2026.** A developer toolkit for XRPL RLUSD integrations to Base and Ethereum. This session covers provider capability, same-chain conversion, and independent receipt verification. The earlier invoice design remains in the session as research history.

## Takeaways

- **The developer tool is part of the existing Flashloan MCP.** It flags provider or token-identity gaps, returns block-pinned quotes, and checks existing XRP Ledger payments and EVM transfer logs against expected fields. [Verification and quickstart](./06-developer-tool-verification.md)
- **Live checks worked across three chains.** The MCP worker read quotes from Base and Ethereum and verified existing XRPL, Base and Ethereum transactions in separate replays. Negative controls rejected an altered XRPL amount, altered EVM log indexes, and a noncanonical same-symbol Base contract. [Verified runs](./06-developer-tool-verification.md#what-passed-in-live-replay)
- **Provider execution still requires separate evidence.** Squid's exact quote access is gated by an integrator ID. Relay listed native XRP and a different contract for the Base `RLUSD` symbol. A full route verification requires an enabled integration and one order that binds both transactions. [Route evidence](./01-route-evidence.md)

## Files

| File | Coverage |
| --- | --- |
| [00-tldr.md](./00-tldr.md) | Current product decision and verification status |
| [01-route-evidence.md](./01-route-evidence.md) | Provider catalog evidence and independent destination spot quotes |
| [02-business-and-product.md](./02-business-and-product.md) | Historical invoice concept and earlier pilot hypotheses |
| [03-settlement-design.md](./03-settlement-design.md) | Earlier settlement design and source-code reuse boundaries |
| [04-economics-and-funding.md](./04-economics-and-funding.md) | Relayer economics and working-capital context |
| [05-candidate-spec.json](./05-candidate-spec.json) | Historical invoice candidate and its AST-verified reference dependencies |
| [06-developer-tool-verification.md](./06-developer-tool-verification.md) | Existing Flashloan MCP integration, actions and replay evidence |

## Cross-references

- [RLUSD supply, utility and liquidity census](../2026-11-19-rlusd-state-utility-and-liquidity/README.md) for issuer identity and liquidity baseline.
- [XRPL–Sui intent product study](../../cross-product/2026-11-18-cross-chain-intent-business/README.md) for the earlier two-receipt and funding model.

**Locked sentence.** Give developers an executable way to check official token identities, inspect quotes and verify independent receipts before they enable a cross-chain RLUSD fill.
