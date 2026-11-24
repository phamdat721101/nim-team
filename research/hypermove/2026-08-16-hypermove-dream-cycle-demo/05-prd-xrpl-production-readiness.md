# PRD: HyperMove XRPL RLUSD settlement readiness

## Decision

HyperMove owns the quote and proof-verification boundary; payment-skill owns local XRPL wallet custody, XRP funding, RLUSD trust lines, and signing; nim-skill owns non-secret session continuity and verified Dream Cycle output. No component may store a seed in agent memory.

## Evidence

On 2026-08-16 a generated XRPL Testnet wallet was funded, given an RLUSD trust line, and credited with RLUSD. The live `payments.quote` call then returned: XRPL payment quoting is not configured because `XRPL_TREASURY_ADDRESS` and `XRPL_RLUSD_ISSUER` are absent. This prevents a quote-bound settlement, correctly.

## Requirements

1. HyperMove deployment configuration must require `XRPL_TREASURY_ADDRESS`, `XRPL_RLUSD_ISSUER`, and an explicit `XRPL_NETWORK` before advertising Dream-tier XRPL payment capability.
2. `/api/mcp/health` must expose a non-secret `xrplPaymentsConfigured` boolean and network, so clients fail before attempting a quote.
3. `payments.quote` must bind `{agent_id, session_id, quote_id, merchant, issuer, amount, expiry}`. `payments.settle` must independently verify the transaction ledger, destination, issued currency, issuer, amount, sender, and quote expiry; it must reject replay.
4. payment-skill must keep generated XRPL seeds in OS Keychain, expose only wallet name/address, and provide XRP funding, trust-line, and RLUSD-payment primitives. It must support issuer currency codes as well as three-character codes.
5. nim-skill memory must retain only `agent_id`, `session_id`, quote id, public wallet address, and final lesson. It must reject seed-like values and redact payment proofs except tx hash.
6. The demo gate passes only after a live quote, one validated RLUSD payment to the quote merchant, successful `payments.settle`, Dream Cycle completion, and lesson retrieval. A configuration failure must be shown as a failure, not narrated as payment success.

## Repository delivery

| Repo | Work | State |
|---|---|---|
| `hypermove-app` | Quote/settle logic and clear configuration error already exist. Add deploy-time variables and health capability field, then deploy. | blocked on deployment configuration/treasury owner |
| `payment-skill` | Keychain-backed local XRPL profile plus wallet selection implemented. Add issuer-code coverage and a funded-wallet integration test. | follow-up required |
| `nim-skill` | Session-memory and secret rejection primitives exist. Add cross-tool workflow fixture for public payment/session continuity. | follow-up required |

## Acceptance tests

- Missing configuration: health says `xrplPaymentsConfigured:false`; quote is refused without any signing request.
- Configured Testnet: quote returns all exact payment terms; an on-ledger 0.05 RLUSD transaction settles once; replay fails.
- Dream Cycle: the corresponding session completes and returns a non-secret synthesized lesson.

## Locked sentence

*An RLUSD transfer is not a HyperMove payment until a configured, session-bound quote is independently settled on ledger.*
