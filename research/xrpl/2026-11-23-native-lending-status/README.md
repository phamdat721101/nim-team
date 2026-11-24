# XRPL native lending update

**Date** November 23, 2026  
**Topic** [XRPL](../README.md)

## Takeaways

- Native lending is still gated on Mainnet. A validated ledger read found none of the three lending amendments enabled or in an active majority window. All three were enabled on the sampled Devnet ledger.
- Clearpool's end-to-end Devnet demo and Arf's planned native integration point to RLUSD working capital for payments companies as an early use case.
- Standards PR #687 identifies a practical integration detail. The proposed wording treats `LoanPay.Amount` as a maximum charge and directs readers to metadata for the actual payment.

| File | Contents |
| --- | --- |
| [00-tldr.md](00-tldr.md) | Activation evidence, institutional signals, and implications for builders |
| [01-ledger-evidence.json](01-ledger-evidence.json) | Pinned Mainnet and Devnet reads and the timestamped XRPScan vote sample |
| [02-ecosystem-build-patterns.md](02-ecosystem-build-patterns.md) | How Squid, t54, Xaman, and Flare use XRPL and where execution happens |

## Cross-references

- [November 23 XRPL daily briefing](../2026-11-23-daily/00-tldr.md)
- [November 22 lending tooling and upstream contribution](../2026-11-22-lending-devtools-contribution/00-tldr.md)
- [November 21 pinned Devnet loan and repayment simulation](../2026-11-21-xrpl-lending-mcp/01-live-evidence.md)

**Locked sentence.** XRPL can demonstrate permissioned RLUSD credit on Devnet today, while Mainnet availability depends on validator activation and commercial adoption depends on funded loans and verified repayments.
