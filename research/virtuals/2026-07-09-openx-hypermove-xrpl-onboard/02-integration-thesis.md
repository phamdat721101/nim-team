# 02 — Integration thesis: 3 ranked deal theses + the composition

The user asked for **all three angles, ranked**. Ranking logic changed once we learned the XRPL *settlement* rail is already live (T54/RippleX). The scarcest, least-redundant value is now at the **builder-onboarding + discovery** layer — so that thesis ranks #1. Payment-rail integration drops to #3 because t54 already covers XRPL settlement (n-payment's marginal value there is the *other 26 chains*, not XRPL itself).

---

## Rank #1 — Bridge XRPL builders into Virtuals ACP (builder onboarding + discovery)

**This is the user's stated primary goal ("onboard XRPL builders") and now the highest-leverage play.**

- **The gap**: Virtuals + T54 + RippleX built the *rail*. But there is no human-facing storefront where a buyer types "hire an XRPL agent to audit this contract," no 5-minute path to make an XRPL dApp an ACP Provider, and no APAC/Vietnamese builder funnel. ACP's cold-start problem is **supply of live, useful Provider agents** — especially outside the Base-native crypto-Twitter cohort.
- **What we supply**:
  - **OpenX** = the App Store surface. Its LLM concierge parses buyer intent → creates a Virtuals ACP **Client** → hires an XRPL Provider → returns attested output. Buyer never touches a chain.
  - **HyperMove** = the connectivity layer. Any XRPL dApp adds `.well-known/webmcp.json` + one `<script>` tag → becomes an ACP-callable **Provider** in ~5 min, discoverable at `hypermove.dev/registry/acp`.
  - **n-payment** = the SDK XRPL builders install. Already speaks t54 x402 + RLUSD (the *same* rail), so a builder's agent is ACP-settlement-ready with one `fetchWithPayment(url)`.
  - **Pham's DevRel** = the funnel. The 4 priority rooms (sqrDAO, APAC DAO HCMC, Superteam VN, Risein — 400K+ combined reach) become the XRPL→ACP builder pipeline.
- **What Virtuals gets**: net-new Provider supply from a $95B-volume / 75-license ledger + an APAC developer cohort they don't currently reach — **zero engineering on their side**.
- **What Pham gets**: XRPL builders discover the OpenX/HyperMove/n-payment stack as their default on-ramp; reference-partner credit; co-marketing at Ripple Swell/Apex.

## Rank #2 — Onboard Virtuals agents onto OpenX/HyperMove (demand/supply distribution-in)

- **The gap**: Virtuals has 18K+ agents but its discovery surface is crypto-native (token pages, Console). It lacks a **human-facing, intent-driven App Store** and a neutral cross-ecosystem registry.
- **What we supply**: OpenX lists Virtuals ACP Providers as hireable agents behind a natural-language concierge; HyperMove `/registry/acp` indexes them for other agents to call. Bidirectional — an OpenX buyer can hire a Virtuals-native agent (AIXBT, Luna cluster, Mamo) exactly as easily as an XRPL one.
- **What Virtuals gets**: a mainstream storefront + non-crypto buyer demand routed to its agents.
- **Why #2 not #1**: valuable but Virtuals already has *some* discovery (Console, agent token pages); the XRPL-builder gap (#1) is emptier and matches the user's explicit ask.

## Rank #3 — n-payment as multi-chain settlement extension beyond XRPL (rail extension)

- **The gap**: ACP says "specify chain per job," but the live chains are Base + Arbitrum + Solana + XRPL. n-payment routes **27 chains × 14 protocols × 5 stablecoin rails** with cross-chain corridors (Wormhole NTT, Celo CIP-64, Stellar SEP-31/38 MoneyGram).
- **What we supply**: n-payment as the reference settlement SDK for ACP jobs that need to reach chains/stablecoins t54 doesn't cover — e.g. an ACP Client on Base paying a Provider that settles to MGUSD on Stellar for MoneyGram cash-out.
- **Why #3**: on XRPL itself this *overlaps* t54 (lowest marginal novelty); its real value is the long tail of non-XRPL corridors. Strategic for ACP's multi-chain vision but not the near-term wedge. Frame as "phase 2," not the opening ask.

---

## The composition (one line each)

- **OpenX** = human-facing App Store; concierge spins up an ACP **Client** per hire.
- **HyperMove** = `.well-known/webmcp.json` + `<script>` → any XRPL dApp becomes an ACP **Provider**, indexed at `/registry/acp`.
- **n-payment** = the builder-side SDK; already t54 x402 + RLUSD compatible = wire-compatible with the Virtuals×T54×RippleX rail.
- **Virtuals ACP** = coordination + escrow + Evaluator attestation on Base/Arbitrum/XRPL.
- **XRPL builders** = the Provider supply Pham onboards via APAC DevRel.

## End-to-end flow (Thesis #1, concrete)

1. OpenX buyer: *"hire an XRPL agent to analyze this smart contract."*
2. OpenX concierge → creates a Virtuals ACP **Client** (job type: service-only).
3. HyperMove `/registry/acp` surfaces an XRPL Provider agent onboarded via `.well-known/webmcp.json`.
4. ACP Core escrows payment; Provider (XRPL agent) executes; submits result.
5. Settlement in **XRP or RLUSD via t54 x402** (native — no bridge needed, both sides already on the rail).
6. Virtuals **Evaluator** attests completion → escrow releases → receipt returns to OpenX buyer.
7. Buyer sees: *"paid $0.50, got an XRPL-agent result, never saw a chain."*

## Why only-X (F3)

No competitor composes **human App-Store concierge (OpenX) + 5-min WebMCP Provider onboarding (HyperMove) + t54-native multi-chain SDK (n-payment) + APAC builder funnel** on top of the live Virtuals×T54×RippleX XRPL rail. Coinbase AgentKit is Base-only + no human storefront. Toku/T54 own the rail but not the discovery/onboarding UX. ElizaOS is framework-only. This is a 1-of-1 layer.

## Cross-references

- [`../../n-payment/`](../../n-payment/) — Virtuals = BD target #5; t54/RLUSD already shipped (v0.28–0.30)
- [`../../openx/2026-07-04-agent-marketplace-and-training-v2/`](../../openx/2026-07-04-agent-marketplace-and-training-v2/) — PRD-U6 federation-broadcast extends to ACP directory
- [`../../hypermove/2026-07-08-ios-concept-error-handler-prds/`](../../hypermove/2026-07-08-ios-concept-error-handler-prds/) — v2.0 platform layer = Provider observability tier
- [`../../xrpl/2026-07-09-daily/`](../../xrpl/2026-07-09-daily/) — XRPL agentic-payment traction (the Provider cohort)
- [`../../cross-product/2026-07-08-polystation-partnership-proposal/`](../../cross-product/2026-07-08-polystation-partnership-proposal/) — same "MIT-open + reference-credit + zero-capital-ask" pattern
