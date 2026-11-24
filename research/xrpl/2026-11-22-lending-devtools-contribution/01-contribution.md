# Reference app contribution

## Project LoanManage default state in the ingester

The reference app records LoanManage as a loan_managed event. The upstream state projection did not handle the transaction, so the loan row could retain pre-default state. The code also allowed previous fields to populate a loan row when a modified node had no FinalFields. The new projection uses the transaction’s after-state metadata and resolves the ledger default flag before interpreting an omitted zero installment count. [LoanManage](https://xrpl.org/docs/references/protocol/transactions/types/loanmanage) · [Loan flags](https://xrpl.org/docs/references/protocol/ledger-data/ledger-entry-types/loan) · [Upstream state.ts](https://github.com/XRPLF/XRPL-LendingReference/blob/0272ed8839c2d1eb371ef105bba3ff99348f727d/packages/ingester/src/state.ts)

**Patch** [loan-manage-projection.patch](evidence/loan-manage-projection.patch). It changes the ingester projection and its new regression tests. The change uses a loan’s affected-node metadata and performs no new ledger reads for the LoanManage path. Vault/broker projections and live Devnet submission are outside this patch’s scope.

| Check | Observed result |
| --- | --- |
| Focused regressions on the upstream code | Two failed and one passed |
| Same focused regressions with the patch | Three passed |
| Prisma client generation and workspace TypeScript check | Passed |
| Full Vitest suite | 22 files and 120 tests passed |
| Patch integrity | Clean two-file diff and successful reverse-apply check |

The tests cover a default with omitted zero fields, incomplete modified metadata with previous fields only, and a normal repayment with omitted zero fields. The patch is for the application’s read model. For historical data, decide with maintainers whether to rebuild the affected projection rows from source transactions.

## Apply and verify

Use a checkout of XRPLF/XRPL-LendingReference at commit 0272ed8839c2d1eb371ef105bba3ff99348f727d and set PATCH to the absolute path of the supplied patch.

```sh
git apply --check "$PATCH"
git apply "$PATCH"
pnpm install --frozen-lockfile
pnpm -r prisma:generate
pnpm typecheck
pnpm exec vitest run packages/ingester/src/state.test.ts
pnpm test
```

The repository specifies Node 22 or newer and pnpm 10. The local verification ran on Node 23.6.0 with pnpm 9.15.3 for installation and Prisma generation, followed by the installed TypeScript and Vitest executables.

## Draft upstream PR

**Title** Project LoanManage default transitions in the ingester

**Body**

The ingester already creates a loan_managed event, but its loan-state reducer skips LoanManage. This patch projects the Loan affected node at the transaction’s ledger and records the defaulted state even when zero-valued repayment fields are omitted. A modified node requires FinalFields before it can update the row.

Two regression assertions reproduce the missing state transition and earlier-field substitution on the upstream head. The third verifies the existing fully repaid state. All 120 local unit tests and the workspace type check passed.

**Review question.** Is replay of previously stored loan_managed events the intended backfill path for existing ingester databases?
