# Proposed Robinhood prompt correction — 2026-11-13

**State: candidate only.** [Canonical prompt](../00-daily-research-prompt.md) stays unchanged until owner approval.

1. Require official-source recovery or mark the daily news/onboarding sweep incomplete when the docs endpoint fails TLS validation. Never downgrade certificate errors to trust.
2. For Morpho or v4 addresses, distinguish code deployment from verified ABI, asset balance, fee, hook settings, and executable route. Evidence: [RPC ledger](./02-evidence-ledger.md).
3. Require pair-specific **buy and sell** token-behavior probes at actual trade size, plus exact quote, gas, slippage, and simulation before an arbitrage thesis. Evidence: [same-day Delta investigation](../2026-11-13-delta-liquidity-lp-manager-niches/).
4. Quarantine unsupported prompt assertions about zero-fee flash capacity, stock volumes, reserve yield sharing, and fixed v4 hook gas caps until each has a current source and execution trace.

**Validation before adoption:** test the new prompt against the NET tax trap and one plain ERC-20 pair, inspect false positives, then seek owner approval for a canonical procedure/rule edit.
