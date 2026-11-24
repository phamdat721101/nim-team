# XRPL Lending Protocol — Deep-Dive (2026-10-18)

> Follow-up to today's daily-research session, triggered by a direct user link:
> [`xrpl.org/docs/concepts/tokens/lending-protocol`](https://xrpl.org/docs/concepts/tokens/lending-protocol).

## Contents

- [`01-lending-protocol-deep-dive.md`](./01-lending-protocol-deep-dive.md) — full mechanics analysis (vault/lending two-layer architecture, first-loss capital math, cash-basis accounting change, closed-ended vault phases, deposit/redeem exchange-rate anti-dilution design, compliance machinery) + what the 6-tutorial series is actually teaching (the dual-signature loan-creation pattern and the impair/default state machine are the two places real complexity lives).

## Headline

Read the full concept page + paired Single Asset Vault concept page + all 6 lending tutorials. Live-reconfirmed via `feature` RPC that `LendingProtocol`, `LendingProtocolV1_1`, and `SingleAssetVault` are all still `enabled: false` with `majority: None` — unchanged from this morning's daily session. This deep-dive corrects a stale, July-session-carried-forward claim that `vault_id`/`lending_pool` weren't real field names — the actual ledger entries are `Vault`, `LoanBroker`, and `Loan`, now documented with their real fields.

## Locked sentence

*"The Lending Protocol is deliberately narrow: uncollateralized, peer-to-peer (broker + borrower cosign), first-loss-capital-protected credit origination built on top of a separate, reusable Single Asset Vault primitive — with no automated collateral/liquidation, because underwriting is explicitly off-chain. The 6-tutorial series isn't teaching generic DeFi lending; it's teaching the two genuinely non-obvious operational patterns the reference docs alone don't make clear — the dual-signature loan-creation choreography, and the impair-then-default state machine — wrapped in a strict 'always read live state before building the next transaction' discipline that the protocol's own 'excess amounts are ignored, not refunded' behavior makes mandatory."*
