# 03 — Matching Points (Pham's products × Initia ecosystem)

The 6 concrete plays where Pham's existing stack closes a real gap in the Initia ecosystem.

## Match 1 — n-payment v0.23 ships iUSD as 5th stablecoin rail

**Gap in Initia**: every existing agentic-payment SDK in the market (Coinbase MPP, AgentCash, BlockRun, Stripe MPP, Circle Gateway) supports USDC + occasionally RLUSD, but **none ships iUSD as a first-class settlement asset**. Initia's ecosystem-yielding stablecoin lacks an agentic-payment-SDK distribution surface.

**Pham's existing fit**: 5-file production Initia integration (`src/initia/{assets, client, corridor, index, types}.ts`) ready for v0.23 ship. PayRouter v3 already supports `cosmos-msgsend` ProtocolType.

**Effort**: ~57 hours / 9-day sprint (per 2026-06-07 PRD).

**Pipeline contribution**: $25K-$50K via **Initia Foundation grant** (target $100K; weighted at 40-50% probability). Adds iUSD to n-payment's 5 stablecoin rails (USDC, RLUSD, iUSD, MGUSD, frxUSD).

**The pitch to Initia Foundation**:

> *"Vietnamese builder shipping multichain agentic-payment SDK at 27 chains × 14 protocols × 5 stablecoin rails. v0.23 adds iUSD as 5th rail with full Cosmos-SDK + LayerZero AUSD bridge support. Source code already in `src/initia/` (5 files); npm v0.23 ships in 9 days. Grant ask: $25K-$50K to fund the v0.23 release + Vietnamese-language Initia tutorial series + Echelon paid-MCP integration as 3 deliverables under one umbrella."*

Gstack: F1 cash-flow 3/3, F3 only-X 3/3, F11 composability 3/3.

## Match 2 — Echelon Market paid-MCP integration

**Gap in Initia**: Echelon Market (the "Aave of Initia") has a public API but no MCP-server wrapping. AI agents can't autonomously interact with Echelon lending markets.

**Pham's existing fit**: `xrpl-builder` MCP pattern + `n-payment/src/agent/mcp-server.ts` already implements paid MCP with x402 -32402 JSON-RPC. Echelon API → MCP wrapper is a ~12-hour port.

**Effort**: ~12 hours.

**Pipeline contribution**: $5K-$15K via Echelon Market partnership (free demo + retainer for Echelon DevRel content collaboration).

**The pitch to Echelon Market team**:

> *"Built a paid-MCP wrapper for Echelon Market lending endpoints. Open-source MIT, deploys to npm as `echelon-mcp`. Now any AI agent (Claude Desktop, Cursor, OpenAI Agent SDK) can autonomously deposit / borrow iUSD on Echelon via x402 paid call. First-mover positioning for Echelon as 'the agentic lending market on Initia.' Want to discuss co-marketing + $5K-$15K retainer?"*

## Match 3 — arb-mem translator agent ported to Initia rollup

**Gap in Initia**: Initia's interwoven-rollup architecture has no flagship AI agent example. Translator agents on Initia don't yet exist.

**Pham's existing fit**: arb-mem translator agent already runs on Arbitrum Sepolia (`examples/translator/manifest.yaml`). Port to Initia rollup (Move VM or EVM) via InterwovenKit React SDK = ~20-hour fork.

**Effort**: ~20 hours.

**Pipeline contribution**: $10K-$30K via Initia DevRel grant + InterwovenKit team co-marketing.

**The deliverable**: a public Initia rollup running the translator agent. EN→VI legal NDA translation paid in iUSD on Initia. First arbitrary AI-agent demo on the Initia chain stack.

## Match 4 — AUSD multichain bridge via LayerZero OFT v2

**Gap in Initia / Agora**: AUSD (the underlying asset for iUSD) bridges via LayerZero but lacks a multichain SDK adapter. Agents on Ethereum / Arbitrum / Base / Optimism need a one-liner to send AUSD into an Initia rollup.

**Pham's existing fit**: `src/wormhole/ntt-client.ts` (RLUSD multichain, 6 chains) is the proven pattern. Same architecture extends to AUSD on LayerZero OFT v2 = ~24 hours.

**Effort**: ~24 hours (composes existing v0.22 RLUSD work).

**Pipeline contribution**: $10K-$25K via Agora partnership reciprocal listing (rides on the iUSD play with Initia Foundation).

**Deliverable**: `src/wormhole/ausd-oft.ts` shipped to npm; one-liner `fetchWithPayment(url, { asset: 'ausd', from: 'arbitrum-mainnet' })` works for cross-chain AUSD payments.

## Match 5 — Vietnamese-language Initia rollup lighthouse

**Gap in Initia**: APAC has no Vietnamese-language Initia DevRel content. The 6 named Vietnam ambassador surfaces (sqrDAO, APAC DAO, Superteam VN, Rise In, Team1VN, base_vietnam) collectively don't run Initia tracks.

**Pham's existing fit**: bd-team workspace runs the 12-week Vietnamese tutorial pipeline (per 2026-06-11 XRPL session). Adding 4 Initia tutorials × 1.5h each = 6 hours total content.

**Effort**: ~10 hours/week recurring (alongside existing Vietnamese pipeline).

**Pipeline contribution**: $20K-$50K via Initia Foundation APAC ambassador slot + Vietnamese tutorial pipeline reciprocal mentions.

**Deliverable**: 4-post Vietnamese-language Initia explainer series:
1. "Initia là gì? Hướng dẫn cho Vietnamese builders về Interwoven Rollups + iUSD"
2. "Cách tích hợp iUSD vào ứng dụng Vietnamese — n-payment SDK example"
3. "Echelon Market paid-MCP — agentic lending trên Initia"
4. "Build first Initia rollup — InterwovenKit + arb-mem translator port"

## Match 6 — The umbrella play: Initia Foundation $100K grant

**The combined opportunity**: all 5 above match-points become deliverables under **one $100K Initia Foundation grant proposal** titled *"Vietnamese-language agentic-payment infrastructure for Initia ecosystem."*

**Grant deliverables (under one $100K umbrella)**:
1. n-payment v0.23 npm release with iUSD as 5th stablecoin rail (Match 1)
2. Echelon Market paid-MCP server published to npm (Match 2)
3. arb-mem translator agent live on an Initia rollup (Match 3)
4. AUSD LayerZero OFT v2 multichain bridge (Match 4)
5. 4-post Vietnamese-language Initia tutorial series (Match 5)

**Total work**: ~72 hours over 4-week sprint. Single-dev sustainable.

**Probability**: 30-40% weighted (Initia Foundation has not yet published Q3 2026 grant cycle; assumes Spring/Summer 2026 announcement aligned with Ripple's distributed-funding shift pattern that other ecosystems are copying).

**Weighted EV**: $30K-$40K.

## Aggregate Q3 2026 Initia sub-pipeline

| Match | Source | Floor | Weighted EV |
|---|---|---|---|
| 1 (iUSD adapter) | Initia Foundation | $25K | $20K |
| 2 (Echelon paid-MCP) | Echelon Market | $5K | $4K |
| 3 (translator on Initia) | Initia DevRel | $10K | $5K |
| 4 (AUSD LayerZero) | Agora reciprocal | $10K | $5K |
| 5 (Vietnamese pipeline) | Initia APAC ambassador | $20K | $10K |
| 6 (Umbrella $100K grant) | Initia Foundation | $100K | $30K-$40K |
| **Total floor (independent)** | – | **$70K-$170K** | – |
| **Weighted EV (independent)** | – | – | **$74K-$84K** |
| **Adjusted for overlap** (matches 1-5 may be subsumed by match 6) | – | – | **$50K-$80K weighted EV** |

This is the Initia line in the Q3 2026 unified pipeline. Composes with the XRPL APAC + arb-mem GTM + APAC ambassador plays from prior bd-team sessions.

## The single-sentence pitch (works for any of the 6 matches)

> *"Hi [team] — Pham Nim, Vietnamese builder shipping multichain agentic-payment SDK at 27 chains × 14 protocols × 5 stablecoin rails (npm `@phamnim/n-payment`, 36 published versions). Production Initia integration already in `src/initia/` (5 files); v0.23 ships iUSD as 5th rail in 9 days. The 6 matching points I see — iUSD adapter + Echelon paid-MCP + arb-mem translator port + AUSD LayerZero bridge + Vietnamese tutorial pipeline + Initia Foundation umbrella grant — compose into ~$50K-$80K weighted Q3 2026 pipeline for Initia ecosystem. Want to discuss?"*

---

**Cross-link**: the daily research prompt in [`04-daily-research-prompt.md`](./04-daily-research-prompt.md) is designed to keep these 6 matching points refreshed daily — every morning, bd-team checks for new ecosystem signals that strengthen / weaken any match, and surfaces the highest-leverage move for that day.
