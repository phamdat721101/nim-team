# Backed deployer cross-chain position audit

## Takeaways

- `0x5F7A4c11bde4f218f0025Ef444c369d838ffa2aD` is an externally owned account publicly tagged by the Arbitrum explorer as **Backed: Deployer**. Its observed behavior is issuer/operator activity, not a replicable investor strategy.
- Six EVM networks returned a non-zero native balance and indexed holdings: Ethereum, Arbitrum, Optimism, Base, Gnosis, and Polygon.
- The address holds very large quantities of xStock/Backed tokens, regularly receives mint transfers, settles stock-token inventory against stablecoins, and operates Backed oracle/multiplier functions. None of that establishes personal profit, lending yield, or a borrow position.

## Files

| File | Purpose |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Decision-grade result and guardrails. |
| [01-chain-coverage-and-current-positions.md](01-chain-coverage-and-current-positions.md) | Network coverage and current holding evidence. |
| [02-funding-flow-and-role-analysis.md](02-funding-flow-and-role-analysis.md) | Observable funding flows, administrative activity, and limitations. |

## Cross-references

- Prior Arbitrum-only screening: [../2026-09-08-arbitrum-tokenized-stock-wallet-screening/README.md](../2026-09-08-arbitrum-tokenized-stock-wallet-screening/README.md).

## Locked sentence

**Treat this address as Backed operational inventory and infrastructure, not as a top-profit wallet to mirror.**
