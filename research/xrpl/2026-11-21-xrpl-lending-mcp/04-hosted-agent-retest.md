# Flashloan MCP for XRP and native lending

**2026-11-21, 15:15–15:21 UTC.** The connected public `flashloan.public.v3` MCP supports XRP/RLUSD liquidity comparisons, unsigned XRPL payment previews, and validated issuer-qualified RLUSD payment checks. The hosted market simulator rejected native `LoanPay`. A separate mainnet RPC read confirmed `SingleAssetVault`, `LendingProtocol`, and `LendingProtocolV1_1` were disabled. [XRPL known amendments](https://xrpl.org/resources/known-amendments).

## Hosted tests

| Probe | Observed behavior | MCP request ID |
| --- | --- | --- |
| Capabilities | Listed `xrpl` under `networks` and advertised the XRPL tools. Omitted XRPL from `chain_capabilities`. Reported `execution=false`. | `27ef7c37-3962-4dc1-b6f0-db809fff35dd` |
| Market discovery | Hypothetical balances of 1,000 XRP and 2,000 RLUSD returned two AMM edges and two funded-book edges at validated ledger **108,477,732**. | `cc1e4310-cf6e-4931-a0f9-d16d2ad1aad2` |
| Holder report | Estimated **926.478279 RLUSD** through the AMM and **927.474135 RLUSD** through the funded book for the same 1,000 XRP. Fee and eligibility fields still leave network fees, issuer transfer costs and wallet eligibility unknown. | `241bafce-a745-4638-95c9-9df61eff849c` |
| Route estimate | Both 100 XRP cycles lost **0.183814 XRP** or **0.570281 XRP** before network and issuer costs. Both 200 RLUSD cycles also showed losses. Reported `atomicity_proven=false`. | `a3a50f4c-ad22-4dc5-9a24-81bc5f8855b8` |
| Changed proof | Changing the payload ledger index caused `INVALID_PROOF`. | `615e9d75-0d29-4267-aed9-85a85c770b5e` |
| Account discovery | Returned a trust-line balance, with XRP spendable balance unknown because reserve settings were unavailable at the snapshot. | `50248b8d-027b-401d-a2c7-947a5d8ea941` |
| Unsigned XRP `Payment` | A recipient requiring a destination tag gave `tecDST_TAG_NEEDED`. The one-drop control using another public recipient gave `NATIVE_DRY_RUN`, `tesSUCCESS` and `applied=false` at ledger **108,477,813**, with `snapshot_pinned=false`. An earlier probe without an explicit fee returned `highFee`; the follow-up used the RPC-reported open-ledger fee of 10 drops. | `512c40c1-a056-480b-8e9d-45955c2958ee`, `4c4f59b2-6778-4450-9005-e49e476f10d8`, `d36c3210-ad17-437e-98db-2974fdfca944` |
| Unsigned `LoanPay` | Returned `INVALID_TRANSACTION`. The hosted simulator accepts `Payment` or `OfferCreate` from the snapshot account. | `0b1f1027-00c3-4439-a787-c98a06b8cc17` |
| RLUSD receipt | Verified **89.460958635 RLUSD** actually delivered in a validated same-account `Payment`. Changing the expectation by 0.000000001 RLUSD gave `RECEIPT_MISMATCH`. | `35d9df15-871e-411f-9d47-bfc63bcc577a`, `cfb02235-a409-4b97-93c1-841ed76d567c` |
| RLUSD provider catalog | Returned `route_ready=false`. Relay had no matching XRPL RLUSD listing, and Squid required an integrator ID. | `a7cf67d5-20a4-43ee-907a-4232d7c6b882` |

An independent `amm_info` read at hash `0B00847B72BF6CBF622E854193D7D28A4003856E44C2606D6BBD036377F4D89A` matched both reserves and the AMM fee of 315 units per 100,000. An independent `tx` read matched the receipt's validated status, issuer, currency, actual delivered amount and `tesSUCCESS`. The separate mainnet `server_info` sample reported network ID 0 and validated head **108,477,789**. `BatchV1_1` was enabled in the `feature` response. [Historical payment](https://livenet.xrpl.org/transactions/667309149698DB929C5DF37DF27537DE88FEE20E18318A842982405FE93AEAC9).

The quote proof had a 15:25:52 UTC expiry. Discovery takes decimal XRP units and the holder report takes integer drops. The holder report's yield is a scenario input. The estimates exclude real loan APY, realized LP fee income and account-specific execution costs.

## Lending readiness

XLS-65 defines pooled single-asset vaults. XLS-66 uses them for fixed-term, uncollateralized credit with off-chain underwriting and optional first-loss capital. Earlier direct devnet RPC evidence showed an enabled protocol, a linked Vault, LoanBroker and Loan, and distinct unsigned late and regular `LoanPay` outcomes. The native credit path depends on the lending amendments. [XRPL Lending Protocol](https://xrpl.org/docs/concepts/tokens/lending-protocol) · [Pinned devnet evidence](./01-live-evidence.md).

The local HyperMove authenticated Finance implementation now registers `finance_preview_xrpl_loan_pay_v1` and `finance_verify_xrpl_loan_pay_v1` behind `FINANCE_XRPL_LOAN_PAY_V1`. The contract and gateway/worker fixture suites passed **69 tests** and the Finance schema check passed. Coverage included amendment and environment gating, stale or changed positions, wrong borrowers, rejection of a simulation response marked `applied=true`, and exact receipt binding. The receipt reports the transaction amount cap, network fee and evidenced loan deltas. The amount cap can exceed the amount actually paid. [LoanPay reference](https://xrpl.org/docs/references/protocol/transactions/types/loanpay).

The acceptance specification compiled with four AST-verified dependencies: `getFinanceTools`, `borrowerLoans`, `runXrplLoanPay` and `xrplHolderReport`. This run exercised the public endpoint and local authenticated fixtures. A hosted authenticated Finance deployment, a wallet-authorized devnet repayment and a real native `LoanPay` receipt remain unverified.

## End-user agents

| Workflow | Product boundary |
| --- | --- |
| XRP holder or treasury assistant | Show expiring AMM and funded-book exit estimates and scenario assumptions. Refresh market and account evidence before a wallet action and show unknown XRP spendable balance explicitly. |
| RLUSD invoice reconciliation | Match a validated payment to an expected issuer, payer, recipient, amount and tag. The lender or merchant supplies the invoice mapping. The same-account fixture verifies ledger semantics. An invoice settlement still needs its own matching receipt. |
| Borrower repayment copilot | On an authenticated enabled network, read a fresh pinned position, show the due date and preview one explicit repayment mode and amount cap. The borrower authorizes signing in a wallet. Advance the repayment status only from a matching validated `LoanPay` receipt. |
| Vault depositor or broker assistant | Show liquidity, committed principal, redemption timing and first-loss cover when those fields are independently available. Origination depends on underwriting and borrower and broker agreement. |

The immediate release candidate is the read-only holder and receipt workflow. The next credit milestone is one authenticated devnet session that discovers the two loan tools, previews a repayment, and verifies a validated receipt from a separately authorized test wallet. No test in this retest signed or broadcast a transaction.
