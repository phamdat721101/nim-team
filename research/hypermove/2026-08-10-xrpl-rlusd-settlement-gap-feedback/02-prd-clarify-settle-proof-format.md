# PRD — disambiguate `payments.settle`'s XRPL proof format (facilitator-relay vs already-submitted)

**Severity:** High — this is the exact confusion that consumed most of this session's
XRPL settlement attempt, and it will hit every future caller who has already paid
on-chain directly (a very natural thing to do, since it's what the repo's own demo
script and README both showcase as the "real" verified path).

**Effort estimate:** ~2-3h — documentation + one clearer error message, no new logic.

**Risk:** None. Additive to error messages and docs only.

## Problem

`settleXrplRlusd()` (`src/lib/mcp/npayment-rails.ts`) expects `proof` to be a base64
PAYMENT-SIGNATURE envelope containing a **signed-but-not-yet-broadcast** XRPL
transaction, which the T54 facilitator itself submits on the caller's behalf:

```ts
const env = np.decodePaymentSignatureHeader(proof); // throws on malformed → caught
const acc = env.accepted;
...
const r = await client.settle({ paymentPayload: env, paymentRequirements: acc });
```

This is a fundamentally different flow from what this repo's own README (the
"handshake, step by step" section) and its own `scripts/demo-t54-rlusd-dream-cycle.ts`
both demonstrate as the trustworthy, ledger-verified path: sign locally AND submit
directly via `rpc.submitAndWait()`, confirm `tesSUCCESS`/`validated:true` yourself,
independently re-read the payee's balance delta — i.e., a **caller-submits-directly**
flow that produces a transaction hash as its proof-of-payment, not a
facilitator-relay envelope.

Nothing in `payments.settle`'s tool description, the docs, or `settleXrplRlusd()`'s
own error messages tells a caller which of these two flows is expected. A caller who
followed the repo's own README/demo pattern (direct submission, real verified
tx hash) has no path to redeem that against `payments.settle` — the function has no
branch that accepts a transaction hash at all.

## Proposed fix

1. Update `payments.settle`'s tool description (currently generic: *"Submit the x402
   proof + network selection"*) to explicitly document, for XRPL specifically, that
   `proof` must be the **unbroadcast, facilitator-relay signature envelope**
   (`np.decodePaymentSignatureHeader`'s expected shape) — not a transaction hash of an
   already-submitted payment.
2. Improve `settleXrplRlusd()`'s malformed-envelope error path: if `proof` parses as a
   64-character hex string (the shape of an XRPL tx hash) rather than a valid envelope,
   return a specific, actionable error distinguishing this case from generic
   malformed input:
   ```json
   {"code":"wrong_proof_shape","hint":"this looks like an XRPL transaction hash, not a facilitator-relay signature envelope. See PRD 03 for redeeming an already-submitted payment, or use np.buildPaymentSignatureHeader() to produce the expected envelope before submission."}
   ```
3. Add a short "which flow do I use?" section to the XRPL/RLUSD docs page,
   contrasting the two flows side-by-side (facilitator-relay via `payments.settle`
   vs. direct-submit + independent verification as this repo's own demo/README show).

## Acceptance criteria

- [ ] `payments.settle`'s tool description explicitly states the XRPL `proof` format
  and that it differs from the EVM EIP-3009 format already documented.
- [ ] Calling `settleXrplRlusd()` with a bare 64-hex-char string (a tx hash) returns
  the specific `wrong_proof_shape` hint above, not just a generic decode failure.
- [ ] The docs page contrasts both flows with a concrete example of each.
