# 2026-11-11: Builder-coded prediction agent: how to implement

Rank 2 of the [income-beyond-trading plan](../2026-11-11-income-beyond-trading/02-ranked-plan-for-our-assets.md), worked out to an implementable design. It is grounded in today's official Limitless docs, Polymarket V2 notes, and the actual code in OpenX, HyperMove and the flashloan prediction runtime.

## Headline takeaways

1. **Limitless already sells this seat.** Partner tokens, user-signed sub-accounts, delegated orders, embeds, and a 10–40% referral share paid daily in USDC.
2. **Mode A (user's wallet signs) keeps us non-custodial** and needs only `trading` + `account_creation`.
3. **About 70% of the code exists.** Four gaps remain: a `partner-eoa` mode, OpenX tool calling, real x402 verification, and the policy engine.
4. **The referral share alone needs a lot of volume** ($13–33M a year for $50k). Treat Limitless as proof and Polymarket builder fees + x402 as scale.
5. **A fair-value guard is the product edge and the ethics guard:** don't sell users a losing game.

## Four-state coverage

| State | Where |
|---|---|
| Context | OpenX `skillExecutor.ts` / `paymentGate.ts`, HyperMove MCP + paid route, flashloan prediction runtime ([02](02-architecture.md)) |
| Signals | Limitless partner, referral, embed and responsible-agent docs; Polymarket V2 builder field ([01](01-venue-mechanics.md)) |
| Impact | Revenue math and guardrails ([03](03-revenue-math-and-guardrails.md)) |
| Build-with-products | OpenX listing, HyperMove `pm.*` tools, n-payment x402 + PolicyEngine, recorder data ([02](02-architecture.md), [04](04-implementation-phases.md)) |

## Files

| File | Content |
|---|---|
| [`00-tldr.md`](00-tldr.md) | Summary |
| [`01-venue-mechanics.md`](01-venue-mechanics.md) | Limitless partner/referral/embed/agent rules; Polymarket V2 builder field |
| [`02-architecture.md`](02-architecture.md) | Components, custody modes, MCP tool surface, policy engine, exact code reuse map, trade data flow |
| [`03-revenue-math-and-guardrails.md`](03-revenue-math-and-guardrails.md) | $ per volume, $50k volume needs, guardrails |
| [`04-implementation-phases.md`](04-implementation-phases.md) | Phases 0–5 with gates, ⚑ approvals and metrics |

## Locked sentence

*"The agent that earns from prediction markets is not the one that bets best but the one that routes other people's bets honestly, showing fair value before every order and getting paid a share of the fee whether the user wins or loses."*
