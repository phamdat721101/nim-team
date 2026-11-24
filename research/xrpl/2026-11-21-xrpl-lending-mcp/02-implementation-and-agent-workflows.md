# Lending implementation and agent workflows

## Upgrade path inside Flashloan MCP

The connected public catalog exposes market and settlement tools. The local authenticated Finance checkout in `src/lib/mcp/flashloan/finance/` exposes positions, lending rates and per-network capabilities. It also registers both `LoanPay` tools under `FINANCE_XRPL_LOAN_PAY_V1`. Hosted authenticated availability remains unverified. [Hosted and local retest](./04-hosted-agent-retest.md).

The local Finance integration and contract suites now pass 69 tests. They cover pinned pagination, partial coverage on repeated markers or mismatched vault reads, repayment previews and validated receipt matching. The fixture suite exercises the gateway and worker against modeled RPC responses.

| Existing or proposed tool | Change | Access |
| --- | --- | --- |
| `finance_get_capabilities_v1` | Extend the existing XRPL rows with independent native-credit reads, previews, and receipt support per environment. Distinguish `disabled`, `unknown`, and `enabled`. | Existing authenticated Finance registry |
| `finance_get_positions_v1` and `finance_get_lending_rates_v1` | Read pinned borrower and venue evidence. Extend the versioned schema when consumers need additional statement fields. | Existing authenticated Finance registry |
| `finance_preview_xrpl_loan_pay_v1` | Dry-run one unsigned `LoanPay` against a fresh position, borrower, repayment mode and maximum amount. Return simulated fee, loan deltas, engine result and simulation context. | Implemented locally behind the authenticated `LoanPay` flag |
| `finance_verify_xrpl_loan_pay_v1` | Fetch a validated `tx` by hash. Verify transaction type, borrower, loan, asset, ledger and intended payment mode. Return the amount cap, network fee and evidenced loan deltas. | Implemented locally behind the authenticated `LoanPay` flag |

Keep the existing `verify_xrpl_payment` for ordinary RLUSD payments. A payment to an external lender can be linked to a loan when the provider supplies a trusted invoice-to-loan mapping. Native `LoanPay` uses its own verifier. `Amount` is a maximum, and even `tesSUCCESS` may leave part of it unused. [LoanPay reference](https://xrpl.org/docs/references/protocol/transactions/types/loanpay).

## Worker and accounting details

1. Reuse `FinanceService`, `getFinanceTools`, `financeRequest`, `xrpl-read.ts`, `JsonClient`, and the existing Finance schemas. Resolve the network from host configuration. Verify the observed network identity and the exact amendment IDs before lending-specific reads. Pin every credit object and phase calculation to the same validated hash and ledger close time. Carry the simulation ledger separately. A devnet reset invalidates prior evidence references.
2. Decode the vault asset as XRP drops, issuer-qualified IOU decimal, or MPT raw units. Preserve share MPT issuance ID and raw supply, scale, `LEVersion`, phase and withdrawal policy. Report total assets, liquid cash, outstanding debt, unrealized loss and broker cover independently. Normalize omitted zeros only for known optional ledger fields in complete, recognized objects. Other omissions are unknown. Use integer or exact rational arithmetic and preserve rounding evidence. A withdrawal preview additionally needs account shares, liquidity, phase, issuer restrictions and protocol semantics. [Vault entry](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/vault) · [LoanBroker entry](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loanbroker).
3. Use one `LoanPay` mode per preview. Inspect the due date, overdue periods, payment remaining, overpayment permissions, issuer controls and borrower balance. Treat the requested maximum as an authorization bound. Re-read state before wallet signing and use a fresh network fee and transaction expiry. Compare metadata with the later validated receipt. Prevent duplicate wallet requests and duplicate receipts using the authorization ID and transaction hash respectively.
4. Keep the market envelope as optional evidence with its own timestamp and expiry. AMM exit depth, third-party rates and collateral market prices may inform external underwriting or treasury decisions. The native loan has no oracle liquidation or flashloan path. Broker cover is a finite loss buffer. Provider-managed credit, EVM lending and third-party XRP yield each need a separately evidenced adapter with distinct settlement, custody and risks. [XRPL Lending Protocol](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## Agent workflows

| Agent | Actions | Authorization boundary |
| --- | --- | --- |
| Borrower repayment copilot | Monitor due dates, flag late installments, request the matching unsigned preview, and reconcile the receipt. | Borrower approves and signs in a wallet. A separately configured signer can act only with verified protocol permission and explicit per-transaction policy. |
| Vault treasury monitor | Reconcile shares and cash, compare debt concentration and first-loss cover, surface redemption windows, and show issuer-qualified RLUSD cash movement. | Read-only by default. Deposit and withdrawal decisions go to the portfolio owner. |
| Broker operations assistant | Summarize proposed terms and available capacity, flag missed installments after grace, and draft an underwriting packet for review. | Borrower and broker authorize origination. Broker reviews impairment, default, and cover actions. Private credit material stays outside the public MCP. |
| Commerce or agent-payment integrator | Match validated RLUSD receipts to invoice terms, display liquidity context, and hand external credit requests to an explicit provider. | A receipt can satisfy the bound payment request. Separate authorization controls borrowing and repayment. |

## Release fixtures

- Reproduce the linked devnet Vault, LoanBroker and Loan and the two live unsigned repayment outcomes. Include cross-network proof, stale proof, mixed ledger, issuer mismatch, truncated directory, unsupported `LEVersion`, and missing shares.
- Add XRP, issued-token, and MPT asset fixtures; open and closed-ended vaults; zero/default versus incomplete values; current, late, full, partial, overpayment and duplicate receipt cases. Verify simulated and validated metadata have separate statuses. Exercise changed fee, amount cap, state drift, and borrower permission.
- Deploy mainnet credit reads only after affirmative amendment and object evidence. A fee policy, accredited wallet or custody integration, stable idempotency and explicit user approval are dependencies for transaction submission. Product demand and third-party provider support remain provisional.
