# XRPL builder tools: what is ready to share

The public Flashloan MCP can help XRPL builders discover AMM/book liquidity and inspect unsigned route estimates. The local skill adds separate, operation-specific execution and Finance workflows. Neither currently implements a universal escrow/lending transaction API.

Fresh checks on November 10, 2026:

- Published skill revision: `90b5005`; MCP implementation remote HEAD: `f2defc6`, with newer local Finance work outside that remote commit.
- Public catalog: 15 tools; XRPL discovery and estimation succeeded at ledger108235570; hypothetical sample routes were negative, `execution:false`, `atomicity_proven:false`.
- Native LendingProtocol and SingleAssetVault: disabled on sampled mainnet/Testnet; enabled on Devnet. See the dated guide for exact ledger identities.
- Current local Finance XRPL writes: plain Payment only. Native escrow and LoanPay need app-owned transaction integrations.
- OverGuild blog is source-backed Markdown in `src/assets/blog/*.md`; prepared article + cover can use the existing loader without a runtime change.
- No Substack connector was found. A self-contained draft and HTML transfer artifact are prepared; current editor/import behavior needs account verification.

Read [the full builder guide](01-builder-guide.md), [publication plan](09-publication-plan.md), or open [the standalone page](06-shareable-guide.html).
