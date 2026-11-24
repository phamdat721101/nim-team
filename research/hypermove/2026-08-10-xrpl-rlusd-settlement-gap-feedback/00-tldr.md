# TL;DR — XRPL/RLUSD settlement gap, corrected understanding + 3 PRDs (2026-08-10)

**Trigger:** Live session attempted to unlock HyperMove MCP's `confidential` price
tier using a real, independently-verified XRPL testnet RLUSD payment (tx
`C9C74C7B59B02F99556D3E0EF0DB5B4AA4ECE9A1672F899BD66281A918C00B3B`, confirmed
`tesSUCCESS`/`validated:true` via a raw rippled `tx` RPC call). It didn't work, and
initial analysis of *why* was wrong — corrected below.

## The correction this package makes (read this first)

Earlier in this session, `payments.settle`'s OpenAPI spec description
(`"proof: base64 EIP-3009 x402 authorization+signature"`) was read as evidence
`payments.settle` only supports EVM chains. **That was wrong.** Reading the actual
handler (`src/lib/mcp/npayment-rails.ts`) shows `createNPaymentRail().settle()`
explicitly branches on `selection.chain.startsWith('xrpl')` and routes to a real,
non-mocked `settleXrplRlusd()` function that calls T54's `XrplFacilitatorClient`.
XRPL/RLUSD settlement through `payments.settle` **already exists in code**.

The real, corrected gap: `settleXrplRlusd()` expects `proof` to be a **base64
PAYMENT-SIGNATURE envelope** — a *signed-but-not-yet-submitted* XRPL transaction
authorization, decoded via `np.decodePaymentSignatureHeader()`, for the facilitator
to broadcast on the buyer's behalf. What this session actually did was sign AND
submit a real transaction directly to rippled testnet via `submitAndWait()` — a
different, already-settled flow that produces a transaction hash, not a
facilitator-relay signature envelope. Neither the docs page, the tool description,
nor any error message in this session made that distinction clear — the closest
signal was the facilitator's own `verify_failed: unsupported_payment_features`
response from the *demo script*, which uses a different flow entirely and was
never wired to `payments.settle` in the first place.

## The 3 PRDs

| # | PRD | What it fixes |
|---|---|---|
| 02 | Clarify `payments.settle`'s XRPL proof format + document the two settlement paths | The tool description conflates two genuinely different flows (facilitator-relay vs direct-submit) under one `proof` string with zero format disambiguation |
| 03 | Wire a "already-settled transaction hash" acceptance path into `settleXrplRlusd()` | A caller who already paid on-chain directly (this session's exact case) has no way to redeem that against the confidential tier — today only the facilitator-relay envelope is accepted |
| 04 | End-to-end testnet + mainnet settlement conformance test for the T54 XRPL rail | Nothing in the existing test suite (confirmed by grep) actually exercises `settleXrplRlusd()` against a live T54 facilitator on either network — this gap is exactly why this session's confusion wasn't caught earlier |

## What this session verified as real (not assumed)

- `settleXrplRlusd()` is real, working code — not a stub — confirmed by direct read.
- The XRPL testnet payment made this session is real and independently confirmed
  on-ledger via a raw `tx` RPC call (not just trusting the demo script's own printed
  output).
- `payments.status({tier:"confidential"})` still correctly reports `active:false`
  after this session's payment attempt — consistent with the payment never reaching
  `settleXrplRlusd()` in the expected envelope shape.

## What this session does not claim

- Does not claim `settleXrplRlusd()` is broken — it correctly rejected a
  wrong-shaped input (`missing XRPL x402 payment signature` / envelope decode
  failure would be the expected outcome had this session actually called
  `payments.settle` with the tx hash — this was not attempted, specifically to avoid
  submitting a known-wrong-shaped value and calling it a real test).
- Does not claim mainnet RLUSD settlement is untested for a different reason than
  testnet — no test exists for either network via this exact rail (see PRD 04).
