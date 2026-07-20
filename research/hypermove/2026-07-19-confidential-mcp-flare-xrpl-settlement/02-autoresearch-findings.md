# 02 — AutoResearch Findings (Verified 2026 Facts)

Per the `autoresearch` skill's methodology: only findings backed by a live, dated source are included below. Each finding is scored implicitly by recency + reliability + actionability, and only ones directly load-bearing for this PRD package are kept.

## Finding 1 — XRPL x402/RLUSD agentic payments are live at real scale

**Sources:** xrpl.org, t54.ai (`xrpl-x402.t54.ai`, `docs.t54.ai/docs/xrpl/overview`), ripple.com/insights, u.today, ccn.com, mexc.com, coinpaper.com, coinpedia.org, moneycheck.com (10-source cluster, 2026 dates).

- The **XRPL x402 Facilitator** (t54.ai) verifies and settles presigned payment transactions so an API can charge per request "without API keys, custodial wallets, or custom payment glue."
- Ripple's **XRP Ledger AI Starter Kit** launch explicitly supports "X402-powered payments using XRP and Ripple USD (RLUSD), enabling AI agents to transact for APIs, compute, and other digital services," with fast settlement and predictable costs.
- **Nearly 1 million AI-agent transactions** have settled through the XRPL x402 facilitator (mexc.com, ccn.com) — described as "no longer experimental... happening at scale."
- **Ripple joined the x402 Foundation as a Premier Member** on the same day XRPL crossed the 1M-transaction milestone, placing both XRP and RLUSD ($1.26B market cap) inside the standard that ~40 major institutions (finance, cloud infra, payments, blockchain) are building on.
- Ripple allocated **$5 million** toward supporting t54.ai's XRPL agentic-commerce deployment and ongoing development.

**Relevance to this PRD:** XRPL is not a hypothetical settlement rail to bolt on — it's the actively-scaling agentic payment rail in the ecosystem HyperMove already partially integrates (`settleXrplRlusd()` exists). Settling the new confidential tool tier on XRPL rides an existing, growing standard rather than inventing a new one.

## Finding 2 — Flare Confidential Compute (FCC) is real, dated, and explicitly XRPL-scoped

**Sources:** flare.network (official announcement + whitepaper), dev.flare.network/fcc/overview, coinmarketcap.com, msn.com (quoting Hugo Philion, Flare co-founder/CEO), blockster.com, bitcoin.com, ainvest.com, eli5defi.substack.com, cbinsights.com (9-source cluster, all dated within days of each other in 2026).

- FCC "started as research in 2024... is now ready for its first deployment. Pending governance approval, Flare Confidential Compute (FCC) will go live on **Songbird**, Flare's canary network."
- **Governance vote scheduled July 6–13, 2026** (notice period began June 29), to approve deploying FCC on Songbird.
- CoinMarketCap's own framing: *"This upgrade is designed to add a smart contract execution layer to the XRP Ledger (XRPL), allowing Ripple-issued assets to be used in DeFi without manual bridging."*
- Hugo Philion (Flare CEO): the goal is to let institutions "trade and lend using XRP-backed assets without exposing their activity to the public." Confidential Compute targets **Q3 2026** for fuller rollout beyond the Songbird canary.
- FCC merges TEEs with Flare's existing data protocols (FTSO/FDC) and "expands consensus outside its own blockchain" — the whitepaper explicitly frames it as XRPL-adjacent infrastructure.
- **Per this workspace's own `providers/flare.ts` code comments** (verified by direct read): "PMW (Protocol Managed Wallets) is XRPL-only at launch." This matches the external reporting exactly — Flare's own team is building the confidential-compute layer *for XRPL assets specifically*, not as a generic multi-chain feature.
- As of this research session, `dev.flare.network/fcc/overview` states: *"Although the Flare confidential compute is in the final stages of development, it is not yet publicly available."*

**Relevance to this PRD:** the Notion doc's "confidential Flare execution" concept isn't speculative — it's the exact thing Flare itself is shipping this quarter, and Flare's own framing makes XRPL the *point* of the feature, not an afterthought. This validates (and sharpens) the direction: don't build a generic Flare-confidential-swap tool, build one that's explicitly aware of PMW's XRPL-only scope from day one, with an honest "not live yet" gate until the governance vote resolves and FCC actually ships on Songbird.

## Finding 3 — "Confidential MCP" is now an industry term-of-art, coined this year

**Sources:** opaque.co (official announcement), arxiv.org (2605.24248), mitre.org, phala.com, eco.com (Confidential Computing Consortium market sizing).

- **OPAQUE 3.0**, announced June 23, 2026 at the Confidential Computing Summit (an event OPAQUE co-hosts with the Linux Foundation): *"brings verifiable trust to AI agents through open governance standards, cryptographic identity, and confidential execution"* — marketed explicitly as *"the first-ever verifiably governed and secure MCP."*
- **arXiv 2605.24248 — "Attested Tool-Server Admission: A Security Extension to the Model Context Protocol."** Abstract: *"The Model Context Protocol (MCP) standardizes how a large-language-model (LLM) agent and an external tool server exchange messages, but not trust: a host reads a server's self-declared tool list and dispatches calls, with no notion of which servers it may use, at what sensitivity, or which of a server's tools are in bounds."* This is a formal academic proposal for exactly the gap the Notion doc's "Blind Host" concept is trying to informally solve — attestation-gated, sensitivity-scoped tool dispatch on top of vanilla MCP.
- Phala's public documentation ("How TEE Verification Works") lays out the concrete attestation architecture — quote generation, verification chains — for Intel TDX, AMD SEV-SNP, and NVIDIA H100 TEE, i.e. the real mechanics a production (non-Docker-simulated) attestation tool would call.
- Confidential Computing Consortium (Linux Foundation) market sizing: the confidential-compute market is projected at roughly **$54 billion by 2026**, with AI inference cited as one of the fastest-growing segments.

**Relevance to this PRD:** the Notion doc's "first Confidential MCP architecture" framing is now a genuinely contested claim in the market — OPAQUE beat the hackathon to that exact phrase five weeks earlier. That doesn't kill the idea; it validates it as a real category with a real academic backing (the arXiv paper), and it means HyperMove's version needs a real differentiator to be credible: **it's the only one settled on XRPL**, and **it's the only one that's an addition to an already-shipping multi-chain agentic MCP gateway** rather than a standalone new product.

## Synthesis — the load-bearing conclusion

All three findings point the same direction: XRPL-settled confidential MCP tool calling on Flare isn't a hackathon-only idea — it's directionally identical to what Flare's own FCC/PMW rollout is building, riding a payment rail (XRPL x402) that's already scaling in production, using a security pattern (attested tool dispatch) that has a formal academic spec published this year. HyperMove's advantage is not novelty of concept — it's being the first *agentic-payment gateway already in production* to wire all three together, honestly staged behind feature flags until each real dependency (FCC on Songbird, an actual attestation provider) is verifiably live.
