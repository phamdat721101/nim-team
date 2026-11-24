# Proposed All DeFi Protocol prompt upgrade

Base prompt v1.05. Proposed v1.06. Owner approval required before adopting procedure changes.

| Change | Anchor | Proposed behavior |
|---|---|---|
| Refine | Rules 1, 3, 5 | Key each support claim by chain, deployed version, contract or native object, asset and operation. Show directory row, official evidence, and direct verification separately. |
| Refine | Rules 6, 7, 9 | Record acknowledgement, early execution, canonical inclusion, safety and finality separately. Record total supply, active borrows, withdrawal availability and liquidity by exact market. |
| Add | Market-state recall | Capture the tracker snapshot with retrieval time, UTC listing date, source adapter, aliases, unknowns, row count and content hash. Keep the research scope and protocol stage visible. |
| Add surface | Discovery and status | [Directory API](https://api.llama.fi/protocols), [chain API](https://api.llama.fi/v2/chains), and linked operator sources in the [evidence ledger](./02-evidence-ledger.md). |
| Close | Unsupported assumptions | Retire launch dates inferred from listing time, additive curator/protocol TVL, implied deployment of a child product, and stale fee/borrow assertions. |

**Proposed run prompt.** Read the current four network prompts and their latest approved overlays. Recall prior evidence by named identifiers, then fetch fresh, allowlisted sources. Produce the full bounded discovery slice and a new/sustained/reversed/unverified ledger. Hydrate only prior IDs needed to resolve a changed claim. For candidate markets, store deployment, active-liquidity coverage and product prerequisites separately. Report disputed aliases and gaps. Finish with a portfolio matrix, a testable read-only first build and cited memory observations. Keep inferences provisional.
