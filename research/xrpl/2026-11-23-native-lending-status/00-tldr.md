# XRPL native lending reaches institutional demos on Devnet

**November 23, 2026, 13:47 UTC.** The latest signal is a private-vault lending demo that runs from funding to repayment, alongside a named payments company planning to use native lending for settlement liquidity. The Mainnet activation gate has yet to open.

## Network and validator evidence

| Amendment | XRPSCAN votes in sample | Mainnet | Devnet |
| --- | --- | --- | --- |
| `SingleAssetVault` (XLS-65) | 25 of 34 | Disabled, no majority | Enabled |
| `LendingProtocol` (XLS-66) | 24 of 34 | Disabled, no majority | Enabled |
| `LendingProtocolV1_1` | 24 of 34 | Disabled, no majority | Enabled |

The direct `ledger_entry` reads pinned the canonical `Amendments` object to validated Mainnet ledger **108,519,859** and Devnet ledger **7,185,415**. Mainnet's active and pending lists contained none of the three IDs. The vote feed returned `threshold=27` with 34 validations. The sampled rippled version uses a strict greater-than comparison, so **28 votes** would clear the bar with 34 trusted validations. The November 19 baseline recorded the same yes-vote counts with 35 validations, which would require 29. The smaller denominator accounts for the narrower gap in this comparison. An on-ledger majority and two weeks of sustained support are still required. [Captured evidence](01-ledger-evidence.json) · [Ledger object](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/amendments) · [Amendment process](https://xrpl.org/docs/concepts/networks-and-servers/amendments) · [rippled 3.4.1 implementation](https://github.com/XRPLF/rippled/blob/3.4.1/src/xrpld/app/misc/detail/AmendmentTable.cpp#L331-L362) · [November 19 baseline](../2026-11-19-daily/00-tldr.md)

## What the rollout shows

- **November 18, XRPL Foundation and VS1.** The open-source reference app exercises an end-to-end market on Devnet and gives teams a common integration fixture. [VS1 announcement](https://www.vs1.finance/blog/the-xrpl-lending-reference-app-is-live) · [Source code](https://github.com/XRPLF/XRPL-LendingReference)
- **November 19, Clearpool and Cicada.** Clearpool showed an eligible lender funding a private vault and a borrower accepting and repaying a loan underwritten off-chain. Clearpool lists native XRPL credit as coming soon and names Cicada and Ripple as partners. Its multichain lending totals have a broader scope than the planned XRPL market. Public materials reviewed did not establish a funded Mainnet vault, fund size, or production loan volume for that market. [Clearpool demo](https://x.com/ClearpoolFin/status/2123417428302655680) · [Ripple demo recap](https://x.com/Ripple/status/2123466750725599530) · [Clearpool rollout](https://clearpool.finance/)
- **Arf and Ripple.** Arf plans to use native vaults and lending for RLUSD settlement financing once amendments activate. Arf says its settlement credit is typically repaid in one to five days. That makes repeat disbursements and repayments a more informative demand signal than a launch-day deposit balance alone. [Arf partnership announcement](https://arf.one/arf-and-ripple-partner-to-bring-settlement-liquidity-to-the-xrp-ledger/)

## Implications for builders

**Provisional assessment.** Permissioned RLUSD working capital for payments firms is the strongest early use case in the sources reviewed. Native lending records fixed-term, uncollateralized loans funded by Single Asset Vaults. Brokers underwrite and service borrowers off-chain and can post first-loss cover. V1.1 adds closed-ended subscription, investment and redemption phases, requires new brokers to use closed-ended vaults, and recognizes interest as income when payments arrive. Those mechanics make borrower eligibility, actual cash movement and loss reporting central to the integration. [Lending design](https://xrpl.org/docs/concepts/tokens/lending-protocol) · [Vault lifecycle](https://xrpl.org/docs/concepts/tokens/single-asset-vaults) · [V1.1 amendment](https://xrpl.org/resources/known-amendments#lendingprotocolv1_1)

**November 23 technical change.** Open XLS-66 PR #687 proposes clarifying that `LoanPay.Amount` caps the charge, with metadata providing the amount actually paid. It also clarifies how prepayment penalties and rounding affect the portion applied to principal. The PR proposes specification wording. A repayment receipt can track the requested maximum, validated cash movement and principal delta as distinct values. The existing Devnet replay offers a starting fixture for that check. [Standards PR #687](https://github.com/XRPLF/XRPL-Standards/pull/687) · [Existing repayment replay](../2026-11-21-xrpl-lending-mcp/01-live-evidence.md)

**Next observable milestones.** After the scheduled November 25 Testnet and Devnet reset, re-check the amendment flags and recreate the reference fixtures before replaying repayments. On Mainnet, watch for an on-ledger majority, an activation ledger, then a funded issuer-qualified RLUSD vault with validated loan disbursements and repayments. [Reset notice](https://xrpl.org/blog/2026/testnet-devnet-reset)
