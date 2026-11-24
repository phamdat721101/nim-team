# Reproduce repayment without Docker

Status: prepared, not executed. This uses the existing upstream single-signing integration scenario, not the older installed SDK or a new transaction engine.

## Required host bindings

Use an isolated native rippled standalone instance with admin WebSocket access on loopback, SingleAssetVault and LendingProtocolV1_1 enabled, and an exact recorded binary SHA256. Record how the binary was obtained, its version, architecture, enabled amendment IDs and its configuration digest. The helper records server_info/feature responses; a supplied binary digest is operator evidence and does not independently attest the running process.

Use a separate xrpl.js checkout at commit `2829a0b7561f6b0a6ff191f1821da2ce406014c3`, with its locked workspace dependencies already installed and built according to that checkout's contributor instructions. No dependencies were installed here. Node compatibility must match that checkout. Do not upgrade n-payment's dependency for this test.

Apply [the capture patch](06-upstream-capture-instrumentation.patch) only to that disposable checkout, after `git apply --check`. Keep the patch path absolute when running from another checkout. Do not apply it to the product repositories.

Example test invocation from `packages/xrpl` in the prepared checkout, after replacing the evidence directory with a new absolute path and SHA256 with the independently computed binary digest:

```sh
HOST=127.0.0.1 PORT=6006 XRPL_ISOLATED_NODE_ACK=yes \
XRPL_NODE_BINARY_SHA256=<actual-binary-sha256> \
XRPL_CREDIT_FIXTURE_DIR=<new-absolute-evidence-directory> \
npm run test:integration -- --runTestsByPath test/integration/transactions/lendingProtocol.test.ts \
  --testNamePattern='Lending protocol integration test with single signing'
```

The angle-bracket values are placeholders, not shell-ready literals. Hash the actual binary first, preserve its provenance, and use a fresh capture directory. The instrumentation rejects non-loopback hosts, missing isolated-node acknowledgement, missing binary digest and inactive required amendments. `ledger_accept` must succeed before any test wallets are funded. Evidence writes use exclusive creation; do not reuse a directory after a failed run.

## What the test and instrumentation do

The upstream test derives subscription/redemption dates from ledger close time; creates a close-ended XRP vault; deposits XRP; creates a broker; moves into the investment phase; obtains broker and borrower signatures; originates a loan; makes a partial payment; then uses tfLoanFullPayment. Existing helper routines advance standalone ledgers and check submitted transactions. This scenario omits explicit first-loss-cover deposits and default/impairment branches; it is a repayment compatibility fixture, not a full credit-risk test suite.

The added capture helper exports:

- `run-metadata.json`: node server info, feature response, pinned SDK source commit and supplied binary digest, labeled unverified until the test and replay checks pass.
- `origination.json`, `partial-payment.json`, `repaid.json`: full Loan/Vault/LoanBroker ledger_entry responses pinned to each stage's validated ledger hash, plus borrower account_tx history bounded by that ledger index. It rejects paginated/incomplete history rather than claiming completeness.

The snapshots use different ledger hashes across stages by design. Each stage's objects share one ledger identity. Raw transaction responses preserve results/metadata; account_tx history is bounded by ledger index, not cryptographically committed to the supplied stage hash. Retain the Jest result and exit code separately. Wallet secrets are never serialized by the helper.

## Conditions before replacing synthetic examples

Require a passing native test, all three stage files, full matching object IDs, recorded node/SDK versions, enabled amendments and successful loan payment metadata. Verify principal and remaining payments decline after partial payment and that full repayment omits the documented zero fields. Preserve raw objects alongside any normalized view. A failed/partial/not-found read remains unknown; do not replace it with a zero-filled object.

Only then replace the earlier synthetic fixture contract with a separately labeled node-capture set. No such replacement was made in this session. Broader interest rounding, cover, impairment, default and permission failures remain separate future scenarios.
