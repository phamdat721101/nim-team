# PRD — accept an already-submitted transaction hash as valid settlement proof

**Severity:** High — without this, a caller who paid correctly and verifiably
on-chain (the exact case this session hit) has no way to redeem that payment against
any price tier. The money moved; the gate stays locked.

**Effort estimate:** ~4-6h — one new branch in `settleXrplRlusd()`, one new
verification helper (read the tx via rippled `tx` RPC, check `validated`+
`tesSUCCESS`+destination+amount+asset match), reuse of logic the demo script already
implements inline.

**Risk:** Low-medium. The new path must independently re-verify the transaction
against the merchant's actual terms (destination, asset, amount) with the same
rigor `settleXrplRlusd()`'s existing envelope path already applies to the
buyer-echoed `accepted` fields — the security posture must not regress.

## Problem

This session made a real payment by directly signing and submitting an XRPL
transaction (mirroring this repo's own demo script and README-documented pattern),
producing a verified, on-ledger transaction hash:
`C9C74C7B59B02F99556D3E0EF0DB5B4AA4ECE9A1672F899BD66281A918C00B3B` — independently
confirmed via a raw `tx` RPC call (`validated:true`, `TransactionResult:tesSUCCESS`,
RLUSD delivered amount `0.05`).

`settleXrplRlusd()` has no code path that accepts this. Its only input shape is a
pre-broadcast signature envelope for the facilitator to relay. A caller in this
exact situation — real money moved, real proof available — is stuck with no
generic-tool path forward.

## Proposed fix

Add a second, explicit `proof` variant to `settleXrplRlusd()`: a JSON object
(or a distinguishable prefix) carrying `{ txHash: string }` instead of the
opaque base64 envelope. On this path:

```ts
async function settleXrplAlreadySubmitted(
  id: RailId,
  selection: PaymentSelection,
  amount: string,
  txHash: string,
): Promise<ServiceResult<PaymentReceipt>> {
  const np = await import('n-payment');
  const network = selection.chain === 'xrpl-mainnet' ? 'mainnet' : 'testnet';
  const connection = new np.XrplConnection(/* resolve per network */);
  const rpc = await connection.getClient();

  // Real, independent verification — never trust the caller's claim alone.
  const txResult = await rpc.request({ command: 'tx', transaction: txHash });
  const meta = txResult.result.meta as { TransactionResult?: string; delivered_amount?: unknown };
  if (txResult.result.validated !== true || meta?.TransactionResult !== 'tesSUCCESS') {
    return fail('npayment', 'transaction not validated/successful on-ledger', { code: 'settle_failed' });
  }
  const treasury = process.env.XRPL_TREASURY_ADDRESS;
  if (txResult.result.Destination !== treasury) {
    return fail('npayment', 'payment destination does not match merchant treasury', { code: 'settle_failed' });
  }
  // ... verify delivered_amount is RLUSD, >= amount, and (new) that this txHash
  // has not already been redeemed for a prior settlement (replay protection —
  // see acceptance criteria).
  return ok({ txHash, chain: selection.chain, rail: id, asset: selection.asset, amount, payer: txResult.result.Account });
}
```

Route to this branch when `proof` parses as `{ txHash: "..." }` (or a bare 64-hex
string, per PRD 02's disambiguation) instead of a valid
`decodePaymentSignatureHeader()` envelope.

## Acceptance criteria

- [ ] `settleXrplRlusd()` accepts a `{txHash}`-shaped proof and independently
  verifies it on-ledger (validated + tesSUCCESS + correct destination + correct
  asset + amount ≥ price) before returning a receipt — never trusts the caller's
  claim about what the transaction contains.
- [ ] **Replay protection**: the same `txHash` cannot be redeemed twice to unlock
  two separate paid sessions. (Store consumed tx hashes, scoped per tier/agent, with
  a TTL matching the paid-session window.)
- [ ] Verified against this session's own real testnet transaction as the first
  test case: settling `{txHash: "C9C74C7B59...900B3B"}` for the `confidential` tier
  should succeed and `payments.status({tier:"confidential"})` should flip to
  `active:true`.
- [ ] A second attempt to settle the same `txHash` again is rejected
  (`code: "already_redeemed"` or equivalent).
- [ ] Works identically on `xrpl-mainnet` and `xrpl-testnet` (see PRD 04 for the
  conformance test covering both).
