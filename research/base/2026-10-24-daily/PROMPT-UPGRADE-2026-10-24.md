# Prompt Upgrade — 2026-10-24 (v1.02 → v1.03)

## New rule

### Rule #05 (x402 Adapter Pre-Sign Spend-Cap Invariant)

Any x402 (or equivalent HTTP-402-style) payment adapter that signs an authorization on behalf of an agent/wallet must enforce a policy-defined maximum amount **at the point of signing, inside the adapter itself** — not only in an outer wrapper that may execute after the signature has already been constructed and transmitted. A balance check ("can the wallet afford this amount") is not a substitute for a spend-cap check ("should this specific amount be authorized") — the former is a fence, the latter is judgment, and only the latter actually prevents a malicious or compromised seller from draining a wallet via an inflated `maxAmountRequired` in its `payment-required` challenge.

**Trigger case (this session):** direct code read of `n-payment/src/adapters/x402.ts` (`X402Adapter.pay()`, the actual Base-mainnet/Base-Sepolia EIP-3009 signing path) found it reads `maxAmountRequired` directly from the untrusted seller-supplied challenge, checks only wallet balance before signing, and performs its own `fetch()` retry with the signed authorization attached — all before the outer `client.ts` `PolicyEngine.maxPerTransaction` check (confirmed, in this week's XRPL session, to run *after* `adapter.pay()` returns) ever executes. This independently reproduces, in a more complete form (zero cap vs. the official SDK's eventual $1 default), the exact flaw class security firm V12 publicly disclosed in the official `@x402/*` reference SDKs on Oct 22, 2026 (The Hacker News).

**Procedure:**
1. For any n-payment adapter that signs a payment authorization (`x402.ts`, `morph-x402.ts`, `rlusd-exact.ts`, `stellar-x402.ts`, `solana-x402.ts`, etc.), check whether the signed amount is validated against a policy cap *before* `signTypedData`/equivalent is called, not only after.
2. If no such check exists, log it as a build-move proposal (Rule #05 violation) with the specific file and line, and cross-reference against this topic's existing Rule #03 (`paymentNonce`/idempotency) — a spend cap and a replay-protection nonce are both necessary, neither is sufficient alone.
3. Treat any future external disclosure (V12-style) of the same flaw class in an industry-reference SDK as corroborating evidence that this is a real, exploitable pattern — not a theoretical design nitpick — consistent with the cross-topic pattern this topic and the XRPL topic are both now tracking independently.

**Escalation:** High — unlike Rule #04 (a citation-hygiene issue), this is a code-level security gap in a product that is live and that this chain (Base) is specifically positioned to see real adversarial x402 merchant traffic against, given Base's status as x402's home chain.

## Metric/trend additions

- **DefiLlama Base chain TVL, now a 6-point daily series**: $6.170B (Oct 19) → $6.153B (Oct 20) → $6.264B (Oct 21) → $6.307B (Oct 22, peak) → $6.130B (Oct 23) → $6.050B (Oct 24). Two-day pullback of ~$260M/4.1% since the Oct 22 peak — track as a running series alongside the ecosystem-token risk-off move (ETH −1.4%, cbBTC −1.2%, AERO −6.9%, VIRTUAL −5.2%, all same-session live reads).

## New canonical surfaces

- #22 — `aero.finance` / Dromos Labs' own launch materials (Aerodrome + Velodrome merger, live Oct 21-22) — not yet directly fetched this session, only via a 10-outlet secondary news cluster; next session should attempt a direct primary fetch.
- #23 — `agents.coinbase.com/mcp` — Coinbase's own consumer-facing agentic-trading MCP endpoint (announced Oct 22) — not independently tested this session.
- #24 — `n-payment/src/adapters/x402.ts` itself — now a standing, named internal surface this prompt should re-check every session until Build move 1 (in `01-build-with-all-products.md`) ships.

## Correction / hygiene note

- **Evidence-tier upgrade for Mastercard AP4M**: Oct 21's session cited AP4M's Oct 20 launch via a secondary-outlet cluster (theblock.co, bitcoin.com, coin360.com). This session independently located Mastercard's own press release (`mastercard.com/us/en/news-and-trends/press/2026/october/`), upgrading the citation from `secondary` to `primary-current` per Rule #74-style evidence-tier discipline (borrowed from the XRPL topic's methodology).
- **Three distinct x402-on-Base transaction-count framings now in play**: Chainalysis's 138M+ (third-party-audited, Base-only), Coinbase's own blog "160M+ in the last year" (self-reported, chain scope unclear), and CDP's own docs "more than 100 million x402 payments across Base and Solana" (self-reported, explicitly multi-chain, found this session at `docs.cdp.coinbase.com/x402/welcome`). None of these three numbers should be treated as confirming or contradicting each other without first checking whether they cover the same chain scope and time window — flagged for a dedicated reconciliation session, not resolved here.

## Daily queries added

- Has n-payment's `X402Adapter` (or any other signing adapter) shipped a pre-sign spend-cap check yet? Re-check every session until Build move 1 ships.
- Is Aero (the Aerodrome/Velodrome merger) confirmed live on "Robinhood Chain" via a primary source, and does that chain ID match the one this workspace's own `research/robinhood/` flashloan-scanning sessions already target?
- Does Base's DefiLlama TVL pullback (Oct 22 peak → Oct 24) continue, stabilize, or reverse?
- Has the three-way x402-transaction-count discrepancy (Chainalysis / Coinbase blog / CDP docs) been reconciled by any source stating matching chain scope and time windows?

## Preflight (extends v1.02 §Mandatory Preflight Query)

*"...and, new this session, does every x402 payment adapter enforce its spend-cap check before constructing and transmitting a signature, not only in an outer wrapper that may run too late (Rule #05)?"*
