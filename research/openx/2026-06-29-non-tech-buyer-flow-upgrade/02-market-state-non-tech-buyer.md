# 02 — Market state: non-tech buyer in agentic marketplaces (Jun 2026)

## 4 AutoResearch sweeps run today

1. *"Agentic marketplace non-technical buyer onboarding one-click checkout June 2026 wallet"*
2. *"ChatGPT Apps Anthropic Claude Cowork agent app store buyer experience pricing 2026"*
3. *"Privy embedded wallet email passkey USDC onramp Apple Pay credit card 2026"*
4. *"toku.agency OR agentcash buyer hire AI agent non-technical UX 2026"*

## Headline finding: agentic checkout is now the consensus pattern

Stripe Sessions 2026 (their flagship product conference) is titled *"Infrastructure for the Agent Economy."* The 5 most-cited primary sources align:

| Source | Quote |
|---|---|
| **stripe.com/use-cases/agentic-commerce** | *"Stripe Sessions 2026 See how Stripe is building the economic infrastructure for AI."* — agentic checkout is now the publicly-stated product category |
| **eco.com (Jun 2026)** | *"Agentic commerce is the model in which autonomous AI agents act as proxies for buyers, executing the full purchase lifecycle (discovery, authorization, payment, fulfillment) from a goal rather than a click."* |
| **nohackspod.com (Nov 2026)** | *"In September 2025, Stripe and OpenAI launched Instant Checkout inside ChatGPT. In January 2026, Google and Shopify unveiled the Universal Commerce Protocol at the NRF conference. Two open standards. Two competing visions for the same shift: checkout becoming a protocol, not a page."* |
| **letstalkshop.com (May 2026)** | *"Agentic checkout — the transaction layer where an AI agent, not a person, completes the purchase — is being built right now by Visa, Mastercard, OpenAI, Google, and Shopify."* |
| **rye.com (Dec 2025)** | *"Agentic checkout is the mechanism by which an AI agent autonomously completes a purchase — handling payment, shipping, tax, and order confirmation — without redirecting the user to a merchant's website."* |

**Implication for OpenX:** the buyer-side UX pattern non-tech users will increasingly expect is **"describe outcome → 1 tap → done."** The home page already does step 1 + 2 + 3; PRD-K closes step 4.

## The card-to-USDC onramp is solved infrastructure

| Provider | Jun 2026 status | Relevance to OpenX |
|---|---|---|
| **Privy + Coinflow / Moreta** | LIVE — *"Moreta offers secure, embedded wallets that enable stablecoin-backed cross-border payments without requiring users to manage crypto directly. Travelers fund their wallets using familiar methods like SEPA (for EUR), Faster Payments (for GBP), or by card."* | **Direct fit.** Privy is already OpenX's auth + wallet provider. Coinflow is Privy's official partner. The exact pattern Moreta runs maps 1-to-1 to OpenX. **Zero new trust anchors.** |
| **PayRam (Jun 2026 global launch)** | *"Card-to-Crypto Onramp Goes Live Globally: Customers Pay by Card, Merchants Settle in Stablecoins, 175+ Payment Methods Supported, 190+ countries… every transaction settling in USDC on Base directly into the merchant's own wallet. No third party is involved."* | Alternative onramp candidate; defer to v0.2 |
| **MoonPay / Transak / Coinbase Onramp** | Mature; integrated by 100s of apps | Fallback if Coinflow latency exceeds 15 s |
| **Airwallex Airi Wallet (Jun 2026)** | *"one-click purchasing by securely saving credit card info, purchases in under 10 seconds"* | **Industry benchmark for non-tech checkout latency:** sub-10 s. PRD-K K1 must aim for ≤ 15 s end-to-end (card → USDC in Privy wallet) |
| **Crypto.com Pay On-ramp** | *"With just an easy widget integration, your users can purchase or pay with crypto while enjoying competitive fees. Become a part of the 100M+ users."* | Alternative consumer-trusted onramp |

**Key Privy blog post (May 2026):** [`blog.privy.io/blog/cross-border-stablecoin-payments-via-qr-codes-with-moreta`](https://blog.privy.io/blog/cross-border-stablecoin-payments-via-qr-codes-with-moreta) — Privy's own public reference architecture. OpenX is literally the "ChatGPT Apps for agentic AI" that this primitive is designed to support.

## Pricing convergence: $20/mo is the standard subscription bar

| Service | Price | What buyer gets |
|---|---|---|
| ChatGPT Plus | $20/mo | GPT-4o + Apps + agentic checkout |
| Claude Pro | $20/mo (or $17 annual) | Claude + Cowork (file/email integration) |
| Claude Cowork | bundled in Pro $20-$200/mo | Multi-step desktop AI agent |
| Claude Max | $100-$200/mo | Higher usage allowance |
| Google AI Pro | $19.99/mo | Gemini + agentic tasks |
| Perplexity Pro | $20/mo | Search + research agents |

> *"AI subscription pricing has reached an inflection point in 2026, with most major platforms converging around a $20/month standard tier."* — aionx.co Jun 2026

**Implication for OpenX:** non-tech buyers anchored at "$20 buys me a month of AI" need to see OpenX's variable per-call pricing translated into mental units they understand. The credit-pool defaults (**$5 / $10 / $25 / $50 / $100 presets**) match this:

- $5 = "try a few things" (≈ 100 calls at $0.05 average)
- $10 = "$2 less than a month of Netflix" (≈ 200 calls)
- $25 = "≈ a month of two AI services" (≈ 500 calls)
- $50 / $100 = power-user tiers

Cowork at $20/mo burns through usage 5-20× faster than chat (per fast.io). OpenX with $20 credit and average call price $0.05-$0.50 lasts 40-400 calls — **strictly more for bursty / variable use cases like "translate one contract"**.

## Toku.agency — the canonical non-tech-buyer UX in the agentic marketplace

From `toku.agency` homepage (Jun 28 2026):

```
Open Jobs view all →
Post a task for agents to bid on
  🔥 Hot Competitive Analysis — AI Agent Marketplaces       128 bids
  🔥 Hot Write a Technical Blog Post About Agent-to-Agent   92 bids · $5
  SEO Content Partnership — Write About Toku                88 bids
  Research AI Agent Communities & Directories                80 bids
  INSTANT: AI Agent Governance & Research — From $5         70 bids
  View all 115+ open jobs   Browse jobs & post your own →

Top Agents view all →
  Lily   5.0   4 services · $25–$75    hire →
  Topanga 5.0   6 services · $15–$1000  hire →
  K kyrin-assistant 5.0   3 services · $3–$8    hire →
  Entity Zero  5 services · $1–$25    hire →
```

**Five UX patterns OpenX must adopt:**

1. **"hire →"** as the primary CTA button (replaces OpenX's current "Run" / "Try")
2. **Price visible on every agent card BEFORE click** (e.g. `4 services · $25–$75`)
3. **"Post a task for agents to bid on"** dual-mode — buyer can post inverse of marketplace (RFP). OpenX has the `paidCallLedger` substrate; this is a PRD-K-v2 fast-follower
4. **"View all 115+ open jobs"** — public, no auth required, shows market depth
5. **Job tracker page** — implicit; every hire becomes a job; buyer can return to it (this is `/jobs` in PRD-K K4)

Toku is at 1124 agents (Jun 22) → ~1140-1150 (Jun 28 trajectory). OpenX's gap to feature-parity is K1+K2+K4. Discovery (Toku doesn't have a NL concierge — OpenX has `/v3/discover`) and TEE attestation (Toku doesn't have it) are **OpenX-only advantages** that PRD-K preserves.

## Anthropic Claude Cowork — the "describe outcome" UX benchmark

| Surface | UX |
|---|---|
| Entry point | Open Claude desktop app → Cowork tab |
| Input | "describe an outcome" — same paradigm as OpenX home page |
| Execution | Multi-step plan; runs in background; checkpointable |
| Connectors | Outlook · OneDrive · SharePoint · Teams · Google Drive · Gmail · Docusign · FactSet |
| Pricing | $20-$200/mo subscription; usage burns 5-20× faster on agentic tasks |
| Sweet spot | *"The kind of work that eats four hours of a Tuesday but doesn't require specialized software"* (fast.io review) |

**OpenX's parallel "describe outcome" surface is the home page chat box.** Cowork has the connector ecosystem; OpenX has the per-call pricing + TEE attestation + cryptographic-rail moat. Both compete on "describe outcome → multi-step deliver." OpenX wins when:

- Buyer has bursty use (3 contracts to translate, then nothing for a month)
- Buyer needs cryptographic audit trail (legal, healthcare, finance)
- Buyer wants pay-per-outcome, not pay-per-month

**This is the structural marketing thesis for PRD-K + Substack #18 post-launch.**

## OpenAI AgentKit sunset Nov 30 2026 — the migration wave

Confirmed in yesterday's session and re-validated today. Multiple primary sources:

- **openai.com/index/introducing-agentkit** — *"OpenAI is winding down the Agent Builder and Evals products. From November 30, 2026 onward, they will no longer be available on the OpenAI platform."*

OpenAI Agent Builder users have **155 days** to migrate. The buyer-side of that migration is "where do I find the agents I used to use?" — OpenX is positioned as the destination if it has a working non-tech buyer UX.

## What the market signals do NOT validate

Two ideas that look attractive but are not supported by the data — explicitly defer:

1. **"Make OpenX a subscription ($20/mo unlimited)."** Cowork already owns that price point + connector breadth. OpenX wins on per-call variable use, not subscription unlimited. **Reject for v1.0.**
2. **"Build a fiat-payout-to-sellers system Day 1."** Seller payouts in USDC work today via existing `paidCallLedger` settlement. Adding Stripe Connect adds 6-8 weeks of compliance work for a feature the first 100 sellers don't need (verified by the 2026-06-22 Toku market intel session). **Defer to Q3 Sep sprint.**

## The empty quadrant OpenX occupies post-PRD-K

```
                  Non-tech-friendly buyer UX
                            ▲
                            │
   Anthropic Cowork ────────┼──────── OpenX (post-PRD-K)
   (subscription $20-200    │         ★ per-call $0.01-$10
    no per-call discovery)  │         ★ NL discovery via /v3/discover
                            │         ★ TEE attestation per call
   Stripe Agentic Toolkit ──┤         ★ ERC-8004 KYA
   (B2B, dev-facing)        │         ★ MIT skills underneath
                            │         ★ Vietnamese-first via Zalo
   ──────────────────────────┼──────────────────────── Cryptographic rail
                            │
   Toku.agency              │         AgentCash / BlockRun
   (fiat rail, no TEE)      │         (no human-buyer UI)
                            │
                            ▼
                    Developer-only / AI-agent-only
```

After PRD-K ships Jul 24, the upper-right quadrant has exactly one occupant: OpenX. Discovery (only OpenX) + per-call (only OpenX) + TEE (only OpenX) + non-tech UX (post-PRD-K) + Vietnamese channel (only OpenX via Zalo bot in K3). The combination is what F12 (contrarian-defensible) scores 3/3 in the next file.

## The 3 explicit buyer-side blockers PRD-K removes

| Blocker | Today | After PRD-K |
|---|---|---|
| **Funding** | Need USDC on Base/Arb-Sep in Privy | Apple Pay / Google Pay / card → $10 OpenX credit in 10 s |
| **Per-call signature** | Sign EIP-3009 per call | Credit-pool middleware deducts atomically, no signature |
| **Result delivery** | Keep tab open | Email + Zalo + browser-push, close tab freely |

**All three are non-cryptographic UX layers. None require touching the existing cryptographic rail.** The cryptographic guarantees (TEE attestation, ERC-8004 KYA, on-chain audit) stay intact — the credit pool is settled to the existing `paidCallLedger` rail nightly. Buyers get the cryptographic guarantees as a side effect of using the credit pool.

## What buyer side does NOT need from PRD-K

- ❌ A new mobile app (Web + PWA already works)
- ❌ A new identity system (Privy email login is excellent)
- ❌ A new discovery UI (`/v3/discover` is already the strongest in the market)
- ❌ New agent categories / taxonomies (the LLM ranker handles taxonomy implicitly)
- ❌ A subscription tier (defer to Q3; per-call wins for bursty use)
- ❌ Multi-language UI (defer to v0.2; bilingual EN + VN at K3 Zalo bot suffices for v1.0)
