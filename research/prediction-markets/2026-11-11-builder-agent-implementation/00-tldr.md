# 00: TL;DR

- **What:** "Prediction Concierge". An OpenX-listed agent whose tools run on HyperMove's MCP server: search, book, paid fair value and quote, user-signed orders, cancel, redeem.
- **How we get paid:**
  - Limitless referral share of referred users' taker fees: 10% → 40% by tier, daily USDC, permanent attribution, negotiable pinned tier.
  - x402 per paid tool call.
  - Later, the Polymarket V2 builder fee (signed `builder` field).
- **First venue: Limitless.** It has a documented partner program with HMAC-scoped tokens, EOA or server-wallet sub-accounts, delegated orders and embeds. Polymarket is DNS-blocked from this host.
- **Non-custodial v1.** The user's wallet signs every EIP-712 order and we hold no keys. Scopes needed: `trading` + `account_creation`.
- **About 70% is already built:**
  - EIP-712 order code and lifecycle in `~/.flashloan-agent/flashloan-skill/src/prediction/`
  - odds tables, proxy and recorder in `.nim/`
  - HyperMove MCP + x402 route
  - n-payment
- **Gaps to build:**
  1. a `partner-eoa` mode (typed data out, signature in, HMAC submit)
  2. tool calling in the OpenX executor
  3. real x402 verification (the OpenX gate is mock)
  4. the policy engine
- **Economics:** $50k/yr from the Limitless share alone needs about $13–33M a year of referred taker volume. The Polymarket builder fee + x402 are the bigger levers. Limitless proves the product.
- **Differentiator:** an agent that shows fair value and blocks negative-edge buys. 5m crypto is off by default, because our own data shows retail takers lose there.
- **Next:** ⚑ the Limitless partner application, then Phase 1 read-only tools.
