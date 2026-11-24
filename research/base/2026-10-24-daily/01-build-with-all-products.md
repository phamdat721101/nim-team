# 01 — Build With All Products (2026-10-24)

> Cross-examines today's findings (§2 of `00-tldr.md`) against the 13-product portfolio in [`_brain/product-state.md`](../../../_brain/product-state.md) (last regenerated 2026-10-24 19:06 +07, during this week's XRPL session — still fresh, no new commits landed across any of the 13 products since then).

---

## Build move 1 (URGENT) — n-payment: add a pre-sign spend cap directly inside `X402Adapter.pay()`, not only in the outer `client.ts` wrapper

This is the top-priority item across both this week's research topics (first found on the XRPL side as an enforcement-*order* gap in `client.ts`; now found on Base as a complete *absence* of any cap at the adapter level).

- **Where:** `n-payment/src/adapters/x402.ts`, between the existing balance check and the `account.signTypedData(...)` call.
- **What:** before signing, compare `amount` against a policy-supplied max (the same `PolicyEngine`/`config.policy.maxPerTransaction` value `client.ts` already has access to) and throw a policy-violation error instead of signing if the seller's `maxAmountRequired` exceeds it. This closes the exact gap V12 publicly disclosed in the official SDKs (Oct 22) and that n-payment's own adapter independently reproduces, in a more complete form (no cap at all, vs. the official SDK's eventual $1 default).
- **Why now:** `X402Adapter` is n-payment's actual Base-mainnet/Base-Sepolia signing path (confirmed via its hardcoded `USDC_EIP712` table). This is not a hypothetical chain — it's the one most likely to see real x402 merchant traffic given Coinbase's dominant role in the x402 ecosystem and Base's status as x402's home chain.
- **Scope:** contained to `x402.ts`; does not require touching `client.ts`'s existing (separately-flagged) ordering issue, though both should ideally ship together.
- **Not today's task:** build-move proposal; implementation is a separate, schedulable PR for Pham.

## Build move 2 — openx-rollover: confirm whether Morpho monitoring already differentiates the cbBTC/USDC market's new supply-side concentration (Spark's $400M+)

Oct 21's session flagged (and left unresolved) whether `openx-rollover`'s Morpho adapter specifically tracks the cbBTC/USDC market. This session adds a concrete, dated reason to finish that check: if Spark now supplies ~25% of that market's USDC, a sudden Spark withdrawal would be a material liquidity-risk signal for anyone borrowing against cbBTC collateral there — exactly the kind of concentration risk `openx-rollover`'s stated purpose (real-time DeFi borrow position discovery) should surface. **Still not verified this session** (same open item as Oct 21, now with a more specific concentration-risk reason attached) — flagged, not actioned.

## Build move 3 — openx-rollover / cross-product: evaluate whether Aero's Robinhood-Chain deployment creates a shared-liquidity surface with the `robinhood/` research topic

Aero now operates across 7 chains including "Robinhood Chain" per this session's news cluster. This workspace has an active `research/robinhood/` topic (flashloan-scanning sessions reference "Robinhood Chain, Chain ID 4663"). If Aero is genuinely live on the same Robinhood Chain our own flashloan-scanning work already targets, that's a potential cross-topic liquidity venue worth a dedicated check — **not verified this session** (this session did not independently confirm Aero's Robinhood Chain deployment beyond the secondary news cluster, nor cross-reference it against the specific chain ID used in `.nim/` flashloan sessions). Flagged as a next-session cross-reference, not a confirmed finding.

## Build move 4 — n-payment / OverGuild: no direct integration scoped for Coinbase's consumer agentic-trading feature or Mastercard AP4M this session

Both remain genuinely new external surfaces (consistent with Oct 21's framing for AP4M). Coinbase's "open for AI agents" is a closed, Coinbase-hosted consumer product (MCP server at `agents.coinbase.com/mcp`) rather than an open protocol n-payment would integrate with directly — flagged for awareness (useful context for any pitch material about "is Coinbase itself now a direct competitor in agent-trading UX"), not a build item.

## Build move 5 — OverGuild: fold the Aero merger and Coinbase agentic-trading safeguards into existing content cadence

OverGuild's existing pattern (x402/EIP-3009/CDP Smart Wallet tutorials) is a natural fit for a short explainer on (a) what changed for AERO/VELO holders in the Aero merger, and (b) a plain-language version of "why a spending limit alone doesn't protect you" using Coinbase's own stated agentic-trading risks as the worked example — ties directly to this session's §2.1 finding and keeps the cross-cutting security-education theme consistent with the XRPL topic's parallel OverGuild idea logged this week.

---

## What did NOT change today (explicitly logged to avoid phantom re-discovery)

- CDP AgentKit's native MCP server integration (Rule #01) — unchanged, sustained from Oct 10/21.
- OP Stack blob-fee mechanics (Rule #02) — unchanged.
- No new commits landed in n-payment, openx-rollover, payment-skill, or any other product since the Oct 24 XRPL session's regeneration of `_brain/product-state.md` earlier the same day.
- The 138M-vs-160M-vs-"100M+ across Base and Solana" (CDP's own docs, a third framing found this session but not elevated to a new headline) x402 transaction-count reconciliation flagged open since Oct 18/21 remains unresolved.
