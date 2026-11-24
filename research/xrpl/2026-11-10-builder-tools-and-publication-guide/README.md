# XRPL builder guide and publication package

**Publication update:** [OverGuild article is live](https://www.overguild.com/blog/xrpl-builder-tools-escrow-lending), verified from the production page and deployment. Substack remains pending account authentication (Arc Keychain permission or a signed-in Chrome session). Earlier preparation notes below describe the package before publication.

**Date:** 2026-11-10  
**Topic:** [XRPL](../README.md)  
**Method:** Fresh public MCP and network reads, latest-remote checks, bounded memory recall, exact source inspection and publication-format verification.

## Takeaways

1. Public MCP research is useful for XRPL product context; escrow and loan transaction lifecycles remain app-owned.
2. Mainnet/Testnet native lending was disabled in this snapshot; Devnet enabled it.
3. The package contains a complete reference guide, downloadable examples, a standalone HTML page, a ready-to-stage OverGuild article/cover and a Substack draft.
4. Publication is not performed. Upload steps and remaining account/editor checks are explicit.

## Files

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Findings |
| [01-builder-guide.md](01-builder-guide.md) | Full builder tutorial and operation boundaries |
| [04-mcp-readonly-example.mjs](04-mcp-readonly-example.mjs) | No-wallet MCP client example |
| [05-escrow-draft-example.mjs](05-escrow-draft-example.mjs) | Unsigned XRP draft helper |
| [06-shareable-guide.html](06-shareable-guide.html) | Standalone shareable page |
| [07-overguild-post.md](07-overguild-post.md) | Existing blog-loader-compatible article |
| [08-substack-post.md](08-substack-post.md) | Newsletter draft |
| [09-publication-plan.md](09-publication-plan.md) | Upload workflow and concrete review package |
| [10-cover.svg](10-cover.svg) | Share/blog cover |
| [11-source-ledger.md](11-source-ledger.md) | Dates, citations, test scope and limitations |

## Cross-references

- [Builder tools audit](../../cross-product/2026-11-10-hackathon-builder-tools-audit/README.md)
- [Finance rate access](../../flare/2026-11-10-xrp-rates-via-finance-mcp/README.md)
- [XRPL lending contribution](../2026-11-07-lending-contribution-pattern/README.md)

**Locked sentence:** Give XRPL builders a reproducible research layer while keeping native transaction support, network capability and wallet authority explicit.
