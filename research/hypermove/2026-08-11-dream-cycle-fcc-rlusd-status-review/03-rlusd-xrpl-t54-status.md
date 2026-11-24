# RLUSD / XRPL testnet / T54 facilitator — detailed status

Source: `src/lib/mcp/npayment-rails.ts`, `payment-router.ts`, `registry.ts` (read in full this
session, 2026-08-11), cross-referenced against the two 2026-08-10 settlement sessions.

## The gate order, confirmed by direct read

There are **three independent gates** a real caller must clear, in this order, to settle a
payment on XRPL/RLUSD through `payments.settle`. This exact ordering was the key correction
the 2026-08-10-PM session made to its own initial (wrong) finding, and this session's read
confirms the ordering is still accurate and that two of the three gates have code-level fixes
that landed after that session ended.

### Gate 1 — network-name validation

`registry.ts`'s `CHAINS` array. **Confirmed this session**: `xrpl-testnet` was added on
2026-08-10, with a doc comment stating explicitly that `payment-router.ts`'s
`CONFIDENTIAL_TIER_CHAINS` already listed it as valid for the confidential price tier, but
it was never actually registered in `CHAINS`, so `validateSelection()`/
`validateConfidentialSelection()` rejected it outright as "unsupported network" — meaning
testnet settlement was **unreachable through `payments.settle` at all**, regardless of proof
format, until this fix. The doc comment states this was *"confirmed via a real live testnet
settlement attempt during this fix's own verification"* — i.e., someone actually ran it live
and hit the bug before fixing it, not just inferred it from reading code.

### Gate 2 — `isRealPaymentsConfigured()`

`npayment-rails.ts`:
```typescript
export function isRealPaymentsConfigured(): boolean {
  return !!(process.env.MCP_FACILITATOR_PRIVATE_KEY && process.env.PAY_TO_ADDRESS);
}
```
Confirmed this session: this single check gates **every** real settlement path — EVM x402,
Stellar, XRPL RLUSD, all of it. There is no XRPL-specific bypass. If these two env vars are
unset, `payment-router.ts`'s `createRail()` falls through to a mock rail regardless of which
network the caller picked. This is genuinely a deployment/ops decision, not a code gap — the
code is correctly written to require real credentials before it will move real money. Whether
these vars are actually set on the currently-hosted `hypermove.dev`/`hypermove.xyz` deployment
was **not verified this session** — no MCP bearer credentials were available to make a live
call, and there is still no version/build-hash endpoint anywhere in the exposed MCP surface to
even confirm which git commit that deployment is running (see PRD 01 in `04-prds-hypermove-upgrades.md`).

### Gate 3 — `settleXrplRlusd()`'s proof-shape handling

Once gates 1 and 2 pass, `settleXrplRlusd()` in `npayment-rails.ts` runs. **Confirmed this
session, in full**: this function now correctly branches on the shape of the `proof` string
*before* attempting to decode it as anything specific:

```
1. Is `proof` a bare 64-hex-char string, or JSON {"txHash": "..."}? 
   -> route to settleXrplAlreadySubmitted() [NEW as of 2026-08-10, PRD 03]
2. Otherwise, attempt to decode it as a pre-broadcast facilitator-relay
   PAYMENT-SIGNATURE envelope via np.decodePaymentSignatureHeader()
   [the ORIGINAL, still-supported path]
```

This closes the exact gap the 2026-08-10-PM session found and proposed as PRD 03: the original
code only accepted a signed-but-not-yet-broadcast envelope that the T54 facilitator itself
would relay to the ledger. It could not accept a hash of a transaction the caller had *already*
submitted directly — which is the pattern this same repo's own demo script
(`scripts/demo-t54-rlusd-dream-cycle.ts`) and README show as the trustworthy, independently
verifiable flow. That gap is now closed.

## `settleXrplAlreadySubmitted()` — the new function, read in full

This is a genuinely careful piece of code, and worth documenting exactly what it does, because
it's the load-bearing new logic:

1. **Replay check first** — queries `mcp_xrpl_settled_txs` for the given `txHash` before doing
   any network call at all. Cheaper, and avoids re-verifying an already-redeemed hash.
2. **Real independent on-ledger verification** — connects directly to rippled via
   `XrplConnection`, calls the `tx` RPC command for the exact `txHash`, and checks:
   - `validated === true` AND `meta.TransactionResult === 'tesSUCCESS'`
   - `Destination` matches the merchant's configured treasury address
   - The **delivered amount** (preferring `meta.delivered_amount` over the raw `Amount` field,
     to correctly handle partial payments / `DeliverMax` quirks) is RLUSD and meets the
     required price, within a $0.01 tolerance.
3. **A genuinely new, verified technical fact, found via this fix's own live-testnet run**:
   rippled's `tx` RPC response shape differs by API version. For `api_version: 2` (the client
   default here), `Account`/`Destination`/`Amount` are nested under `result.tx_json`, while
   `validated`/`meta` stay top-level. For `api_version: 1`, those same fields sit directly on
   `result`. The code reads **both locations defensively** — this is exactly the "verify one
   layer deeper than a design doc's assumption" pattern this same project's own
   `lessons-learned.md` documents repeatedly for other bugs (the `xrplAmendments`
   `ledger`-vs-`feature` RPC mismatch, the MCP resource-matcher collision) — a genuinely
   reusable engineering lesson, not a one-off.
4. **Claim only after verification succeeds** — `INSERT ... ON CONFLICT DO NOTHING` into
   `mcp_xrpl_settled_txs`, mirroring the same race-safety pattern used elsewhere in this
   codebase (`ownership.ts`'s `claimOrCheckOwnership()`) for "two concurrent claims, only one
   wins."

This is real, careful, security-conscious code — it does not trust the caller's claim about
what a transaction contains at any point; every fact used to decide settlement is re-derived
from rippled's own response.

## What "RLUSD settlement via XRPL testnet + T54 is complete" actually means today

- **The original T54-facilitator-relay path**: code-complete and was already working prior to
  2026-08-10 (this is the path the corpus's earlier live tests exercised successfully).
- **The new self-submitted-transaction path**: code-complete, careful, and genuinely closes a
  real usability gap — as of this session's read, this is **done**.
- **`xrpl-testnet` as a valid network for `payments.settle`**: fixed as of 2026-08-10, confirmed
  in source this session.
- **Whether any of this actually moves real money on the currently-deployed instance**:
  **unverified this session** — contingent entirely on `MCP_FACILITATOR_PRIVATE_KEY` and
  `PAY_TO_ADDRESS` being set in that deployment's environment, which is an ops question this
  session had no access to answer.
- **Whether this settlement is ever TEE-signed via PMW** (as opposed to a script/facilitator-held
  key): no — see `02-fcc-flare-status.md`. This has never been claimed as PMW-backed by any
  session in this corpus, and this session found nothing to change that.
