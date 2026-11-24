# Session - Arbitrum tokenized-stock wallet screening

**Date:** 2026-09-08 (Tuesday)  
**Topic:** [OpenX research](../README.md)  
**Methodology:** Direct Arbitrum RPC evidence plus Morpho public GraphQL screening

## Source

- Arbitrum One JSON-RPC: ERC-20 `Transfer`, `totalSupply`, and `decimals` reads.
- Morpho public GraphQL: Arbitrum asset catalog, market catalog, and per-wallet current market positions.
- No wallet was connected, no transaction was submitted, and no private or off-chain account data was used.

## Files in this session

| # | File | What it covers | Read time |
|---|---|---|---|
| 1 | [00-tldr.md](./00-tldr.md) | Decision and screening outcome | 2 min |
| 2 | [01-arbitrum-tokenized-stock-wallet-statements.md](./01-arbitrum-tokenized-stock-wallet-statements.md) | Evidence ledger and five holder statements | 8 min |

**Recommended reading order:** Read the TL;DR, then inspect the evidence-ledger links before treating any wallet as a candidate.

## Headline takeaways

1. At the recorded snapshot, neither discovered tokenized-stock asset (`tAAPL` or `TSLAx`) had a Morpho Arbitrum collateral market.
2. The five largest reconstructed TSLAx holders had no current Morpho positions, so none can be presented as a verified profitable lending account.
3. The report intentionally publishes a no-qualifier result rather than treating token ownership, issuer inventory, or a token label as proof of investment profit or stock backing.

## Open follow-ups

- Add an independently verified Silo Arbitrum indexer before claiming protocol-wide coverage beyond Morpho.
- Verify issuer, redemption, legal backing, and price sources for each tokenized-stock contract before assigning a backed-stock label.
- Add a historical accounting source before applying the 30-day USD 5,000 realized-profit threshold.

## Cross-references

- [OpenX research topic](../README.md) - existing agent-management and evidence-bound research work.
- [XRPL lending and Morpho playbook](../../xrpl/2026-08-28-xrpl-lending-morpho-playbook/README.md) - prior lending research; not evidence for this Arbitrum screen.

## Locked sentence

At the 2026-09-08 Arbitrum snapshot, the evidence supports a negative screen: tokenized-stock holders were found, but no holder met the documented Morpho lending and profit-verification criteria.
