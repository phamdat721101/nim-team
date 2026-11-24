# HyperMove MCP — XRPL/RLUSD settlement gap feedback + 3 PRDs (2026-08-10)

**Trigger:** A live attempt to settle HyperMove MCP's `confidential` price tier
using a real, independently-verified XRPL testnet RLUSD payment. The payment itself
succeeded and was confirmed two ways (script output + a separate raw rippled `tx`
RPC call this session made independently) — but it could not be redeemed against
`payments.settle`, and this session's first explanation for why was itself wrong
and had to be corrected by reading the actual source.

## Doc map

| # | File | Covers |
|---|---|---|
| 00 | [`00-tldr.md`](./00-tldr.md) | 2-minute summary, including the correction |
| 01 | [`01-live-session-findings.md`](./01-live-session-findings.md) | Full evidence trail — what was done, what was verified, where the initial analysis went wrong and how it was corrected |
| 02 | [`02-prd-clarify-settle-proof-format.md`](./02-prd-clarify-settle-proof-format.md) | PRD — disambiguate the two genuinely different XRPL proof shapes (facilitator-relay envelope vs. already-submitted tx) in docs + error messages |
| 03 | [`03-prd-accept-already-submitted-txhash.md`](./03-prd-accept-already-submitted-txhash.md) | PRD — the actual capability gap: let a caller redeem a real, independently-verifiable on-chain payment they already submitted directly, with replay protection |
| 04 | [`04-prd-testnet-mainnet-conformance-test.md`](./04-prd-testnet-mainnet-conformance-test.md) | PRD — close the test-coverage gap that let this confusion reach a live session in the first place; covers both XRPL testnet and mainnet |

## Locked sentence

*XRPL/RLUSD settlement through `payments.settle` already exists and is real,
working code — the initial read of a generic OpenAPI description string said
otherwise, and that was wrong; the actual, narrower gap is that `settleXrplRlusd()`
only accepts a pre-broadcast facilitator-relay envelope, not a hash of a payment
the caller already submitted and verified directly, which is exactly the flow this
repo's own README and demo script showcase as the trustworthy pattern. Closing that
gap (PRD 03) and disambiguating the two flows in docs/errors (PRD 02) — backed by
an actual conformance test on both networks (PRD 04) — is what turns "we have XRPL
settlement code" into "a caller who pays correctly, in the way we ourselves
recommend, can actually unlock the tier they paid for."*
