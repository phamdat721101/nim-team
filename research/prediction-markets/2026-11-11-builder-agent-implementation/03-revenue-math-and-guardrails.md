# 03: Revenue math and guardrails

## Revenue per $1 of user volume

The Limitless taker fee is 5%·p·(1−p) per share, so the fee as a share of notional is 5%·(1−p).

| Avg price p | Taker fee (% of notional) | Our cut at 10% (Starter) | At 25% (Silver, or a pinned tier) |
|---|---|---|---|
| 0.50 | 2.5% | 0.25% | 0.625% |
| 0.70 | 1.5% | 0.15% | 0.375% |
| 0.90 | 0.5% | 0.05% | 0.125% |

**$50k/yr from referral share alone** needs about **$13M–$33M of referred taker volume a year** at p ≈ 0.7: $33M at 10%, $13M at 25%. That is roughly PolyGun scale ($1.45M a month ≈ $17M a year).

**Other revenue lines:**
- **x402 calls:** 20k paid `fair_value`/`quote` calls a day at $0.01 ≈ $73k/yr. That is agent-to-agent demand, unproven.
- **Polymarket builder fee:** if the reported 1% cap holds, $5M/yr routed gives $50k. That is about 4× more per $ than a Limitless 10% share.
- **Grants:** Polymarket, Kalshi and Gate programs fund exactly this kind of tool ([income catalog](../2026-11-11-income-beyond-trading/01-method-catalog.md)).

**What this means:** design for the **Polymarket builder fee + x402** as the main revenue, and use Limitless as the first, reachable venue to prove the product and gather metrics.

## Guardrails (product, ethics, compliance)

1. **Don't sell a losing game.** Our [trade-funnel evidence](../2026-11-11-trade-funnel-and-luck-factor/README.md) shows retail takers lose on 5m crypto. Default the allowlist to longer horizons, show fair value and edge on every quote, and block buys above `max_price`. This is also our differentiator: an execution agent that tells you when *not* to trade.
2. **No insider copy-trading** features (Builder Program audit precedent).
3. **Responsible-agent rules** enforced in code: no self-match across accounts, no spoofing, off-chain cancels only.
4. **Jurisdiction gate.** Check Limitless ToS and Polymarket geo rules. **Vietnam: get a legal opinion before marketing to Vietnamese users.**
5. **Key hygiene.** HMAC `tokenId`/`secret` only in the HyperMove backend secret store, never in the browser or a repo. Mode A means we hold no user keys.
6. **Disclosures.** Show the fee, our referral share and the risk on every order summary.
7. **Audit log.** Every prepare/submit/cancel with request id, matching Limitless's own logging.
