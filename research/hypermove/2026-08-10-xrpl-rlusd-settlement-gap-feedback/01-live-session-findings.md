# Live session findings — corrected evidence trail (2026-08-10)

## What actually happened, in order

1. Ran `scripts/demo-t54-rlusd-dream-cycle.ts` in live mode with a real, funded
   testnet wallet (seed supplied by the user, handled only via a git-ignored
   `.env.rlusd-demo` file the script itself reads — never placed in this session's
   own context — and deleted immediately after the run).
2. The script performed a **direct signed submission**: built a Payment tx,
   autofilled Sequence/Fee/LastLedgerSequence, signed locally, called
   `rpc.submitAndWait()` against the real public rippled testnet server.
3. Result: real, on-ledger `tesSUCCESS`, `validated: true`. Independently
   re-confirmed by this session via a **separate raw `tx` RPC call** (not trusting
   the script's own printed output):
   ```json
   {"validated": true, "meta": {"TransactionResult": "tesSUCCESS"},
    "Destination": "rpoGVrMJHbpWa6XNrtDigDeXxG6j5cbHtC",
    "Amount": {"currency": "524C555344...", "value": "0.05"}}
   ```
   Payee RLUSD balance independently confirmed to move 0.28 → 0.33 (delivered_amount
   matches exactly).
4. The demo script's own subsequent call to the T54 facilitator's `settle()`
   endpoint (a *different*, redundant handshake the demo performs purely for
   protocol-completeness logging, per its own code comments) returned
   `verify_failed: unsupported_payment_features` — a known quirk this repo's own
   README already documents and treats as non-fatal, since the ledger confirmation
   is the real proof.
5. Attempted to use this real, verified tx hash to unlock HyperMove MCP's
   `confidential` price tier via `payments.settle`.

## The mistake this session made, and the correction

At step 5, this session read `payments.settle`'s OpenAPI tool description
(`"proof: base64 EIP-3009 x402 authorization+signature"`) and concluded XRPL
wasn't a supported settlement path for this tool at all — advising against calling
it. **This was incorrect**, and was caught only by going one level deeper and
reading the actual handler:

```ts
// src/lib/mcp/npayment-rails.ts, createNPaymentRail().settle()
if (selection.chain.startsWith('xrpl')) {
  return settleXrplRlusd(id, selection, amount, proof);
}
```

XRPL/RLUSD settlement through `payments.settle` is real, implemented code — not
missing. The OpenAPI spec's single generic `proof` description just doesn't
disambiguate between the EVM shape and the XRPL shape, which is itself the gap
PRD 02 addresses.

The **actual** reason this session's real tx hash would not have worked (not
attempted, to avoid submitting a deliberately wrong-shaped test) is narrower and
more specific: `settleXrplRlusd()` only accepts a **pre-broadcast facilitator-relay
signature envelope** (`np.decodePaymentSignatureHeader()`), which the facilitator
itself submits — not a hash of a transaction the caller already submitted directly.
This session's payment used the direct-submit flow (the one this repo's own README
and demo script showcase as the trustworthy, independently-verifiable pattern) —
a different flow than what `settleXrplRlusd()` currently accepts.

## What was verified as real (source-grounded, this session)

- `settleXrplRlusd()` exists, is not a stub, and implements real payTo/asset/amount
  binding logic against buyer-echoed terms before calling the T54 facilitator.
- No test in the repo (checked via `grep`) exercises this function end-to-end
  against either network.
- `payments.status({tier:"confidential"})` correctly still reports `active:false`
  after this session's real payment — consistent with the payment never having been
  submitted in the shape `settleXrplRlusd()` expects.

## What remains unverified

- Whether `n-payment` currently exposes a helper to *build* the facilitator-relay
  envelope `settleXrplRlusd()` expects (as opposed to only the direct-submit helpers
  this session used) — needed to confirm the facilitator-relay path is actually
  exercisable by a real caller today, or whether it's also underspecified on the
  producing side. Flagged as an open question for whoever picks up PRD 04's test
  work, not asserted either way here.

---

## Addendum (2026-08-10, later same day) — a real settlement attempt found 2 earlier, unrelated gates

Follow-up session actually called `payments.settle` with the real testnet tx hash
from the findings above, to test the `{txHash}` proof shape PRD 03 proposes. Two
real, previously-undiscovered results — neither is the proof-shape issue PRD 03
anticipated, because the request never got that far:

1. `chain: "xrpl-testnet"` → rejected at the network-validation layer, before
   reaching any XRPL-specific logic: `{"error":"unsupported network \"xrpl-testnet\"","hint":"valid networks: arbitrum-mainnet, base-mainnet, base-sepolia, goat-mainnet, optimism-mainnet, stellar-mainnet, xrpl-mainnet"}`.
   **This gateway's `payments.settle` router does not recognize XRPL testnet as a
   distinct settleable network at all** — only `xrpl-mainnet` is in the accepted
   list. This is a gap on top of everything else in this package: even a caller who
   gets PRD 02 and PRD 03 exactly right cannot settle on testnet through this tool,
   full stop.

2. `chain: "xrpl-mainnet"` (the only accepted XRPL value) → passed network
   validation, but failed at an earlier, unrelated gate:
   `{"error":"payment_rail_not_live","hint":"configure n-payment (MCP_FACILITATOR_PRIVATE_KEY + PAY_TO_ADDRESS) to enable real settlement"}`.
   This confirms `isRealPaymentsConfigured()` (`src/lib/mcp/npayment-rails.ts`) is
   gating the entire real settlement rail — EVM and XRPL alike — behind two env
   vars that are not set on this hosted deployment. The `{txHash}` proof was never
   evaluated; `settleXrplRlusd()` was never reached.

### Corrected priority ordering for PRD 03/04

The actual gate order for a real caller today is:
`network-name validation → payment_rail_not_live (env-var check) → (only if both pass) settleXrplRlusd()'s envelope/proof decode`.

PRD 03's `{txHash}` acceptance path is still the right fix for the *third* gate, but
two earlier, independent gates block every real caller before that code is ever
reached on this specific hosted deployment:

- **New: add `xrpl-testnet` as a distinct, valid network value** in whatever
  network-allowlist `payments.settle`'s router checks before dispatching to a rail.
  Right now the only way to even attempt XRPL settlement through this tool is to
  pass `xrpl-mainnet` — which is actively misleading for anyone testing with a
  testnet wallet and a testnet transaction (as this session did), since nothing
  about the request or response mentions network mismatch; it just fails two gates
  later on missing config, which reads like an unrelated deployment issue rather
  than "you also passed the wrong network name."
- **Operational, not code**: `payment_rail_not_live` on this specific hosted
  deployment is an env-var configuration gap (`MCP_FACILITATOR_PRIVATE_KEY` +
  `PAY_TO_ADDRESS` unset), not a bug in the settlement code itself. Flagging this
  separately from the code-level PRDs above since the fix is "set the env vars on
  the deployment," not a PR.

### What this addendum does not claim

- Does not claim PRD 03's `{txHash}` proposal is wrong — it's simply unverifiable
  against this hosted deployment until the two earlier gates are cleared. A local
  dev environment with `MCP_FACILITATOR_PRIVATE_KEY`/`PAY_TO_ADDRESS` set and
  `xrpl-testnet` added to the network allowlist would be needed to actually exercise
  `settleXrplRlusd()`'s proof-decode logic end-to-end.
- Does not claim FCC-on-Songbird and `payment_rail_not_live` are related — they are
  two independent blockers (infra-availability vs. configuration) that happen to
  both be closed on this deployment at the same time. Re-confirmed
  `flareConfidentialStatus` still returns the same "not yet live on songbird"
  refusal in this same session, unchanged from the original package.
