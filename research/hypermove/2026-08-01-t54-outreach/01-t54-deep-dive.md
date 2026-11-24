# T54 deep-dive — what changed since 2026-07-18

HyperMove's XRPL corpus (`xrpl-sources.ts`, `xrpl-toolkit.ts`) last captured T54 facts
on 2026-07-18. This session refreshed via direct fetch of t54.ai's live pages plus an
independent web-search cross-check. Significant product evolution in ~2 weeks.

## Company

- Founded early 2025, San Francisco. Self-describes as "trust layer for the agentic
  economy."
- **$5M seed** — co-led by Anagram, PL Capital, Franklin Templeton; strategic backing
  from **Ripple**, Virtuals Ventures, Blockchain Coinvestors. (Forbes, 2026-06-22;
  The Block via CryptoSlate.)
- **T54 Labs Inc. is an official launch partner of Mastercard's Agent Pay for
  Machines (AP4M)** — announced June 2026 alongside 30+ partners (Adyen, Coinbase,
  Stripe, OKX, Cloudflare, Ripple, etc). (mastercard.com, Finbold.)

## Product stack (as of 2026-08-01, live-fetched from t54.ai + docs.t54.ai)

| Product | Status | Function |
|---|---|---|
| **Trustline** | Live, flagship platform | Pre-execution underwriting / risk engine for agent-mediated finance. Portal at `portal.t54.ai`. Institutions register, complete KYB, get API keys, submit txns for async risk assessment. |
| **X402 Secure** | Live | Embedded risk layer on the XRPL x402 Facilitator. Adds identity verification, intent checks (Mastercard Verifiable Intent + Google AP2 mandate context), and allow/deny/review decisions before settlement. Open-source SDK (`github.com/t54-labs/x402-secure`). XRPL-first; Base + Solana via hosted API/proxy. |
| **XRPL x402 Facilitator** | Live, no API keys/custody | `https://xrpl-facilitator-mainnet.t54.ai` — presigned-payment verify + settle for XRP and IOU tokens (RLUSD, USDC). This is the exact endpoint HyperMove's `settleXrplRlusd()` already calls. |
| **Claw.Credit** | Live | Agent-native credit line, underwritten by T54's risk engine. Now on **XRPL, Solana, Base**. |
| **XRPL AI Hub** (`xrpl-ai.org`) | Live community/index | Public dashboard: **1,691,172 total agentic transactions**, **135 merchants**, **1,257 live x402 services** listed in the directory (pay-per-call in RLUSD or XRP). |

## Trustline metrics (from t54.ai homepage, live)

- **20M+ transactions screened**
- **41,000+ agents KYA'd** (Know-Your-Agent)
- **<5s decision latency**

## Independent third-party confirmation (AutoResearch web-search cross-check)

- XRPL crossed **1M+ machine-initiated agentic transactions on July 8, 2026** — first
  publicly documented 7-digit agent-to-protocol payment volume on a major blockchain.
  (TechTimes, Coinspeaker — corroborated by 2+ independent outlets.)
- Ripple's own XRPL AI Starter Kit launched June 10, 2026, same day Mastercard
  launched AP4M naming Ripple + T54 as partners. (Finbold, The Defiant.)
- "Ripple sees XRPL agentic transactions hitting 10-million mark soon." (The Block.)

## Why this matters for the outreach

T54's own site copy: *"XRPL and RLUSD tooling provide practical rails, developer
workflows, and machine-payment infrastructure that agents can use."* — this is
literally describing the gap HyperMove's MCP gateway fills: the **workspace layer**
where an agent actually calls the rail as part of a daily task loop, not a one-off
integration demo.

HyperMove is not pitching a hypothetical integration — `settleXrplRlusd()` in
`n-payment`'s `npayment-rails.ts` already:
1. Decodes the buyer's base64 XRPL PAYMENT-SIGNATURE envelope
2. Binds the buyer-echoed terms to the merchant's actual price/asset/payTo (prevents
   underpayment)
3. Calls `np.XrplFacilitatorClient(url).settle(...)` against T54's facilitator
4. Returns a real transaction hash + payer address

This is the "burden of proof inverted" angle (Gstack F7) — the message can point at
shipped code, not a deck.
