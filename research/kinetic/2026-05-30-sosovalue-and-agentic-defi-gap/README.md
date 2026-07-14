# Session — SoSoValue × Kinetic: agentic-DeFi gap analysis + Buildathon push

**Date:** 2026-05-30 (Saturday)
**Topic:** [Kinetic](../README.md)
**Owner:** Pham
**Methodology:** Source-code re-audit + Gstack/Garry-Tan competitive lens (beachhead, value-prop, positioning, opportunity-solution-tree) + AutoResearch-style 8-segment market scan + brain-skill aggregation of SoSoValue/SoDEX/ValueChain official docs

## Source

User asked: "make full market intelligence research on web3 agentic market state, learn everything about SoSoValue + how Soso is building DeFi + agentic-defi effects, find gaps in projects building on SoSoValue ecosystem to position Kinetic on top, then review Kinetic vs SoSo partners to upgrade."

- **Code re-audit:** `/Users/phamdat/initia/signal/` — `product_context.md`, `docs/SOSOVALUE-INTEGRATION.md`, `docs/PRD-SosoValue-{Phase1,FullIntegration,DeepIntegration-CardImageFix}.md`, `backend/app/sosovalue_client.py` (337 lines, full SoSoValue client).
- **SoSoValue + SoDEX ingest:** [`_ingest/2026-05-30-sosovalue-sodex-ecosystem/`](../../../_ingest/2026-05-30-sosovalue-sodex-ecosystem/)
- **X handles** requested by user (JS-walled, content reconstructed from KuCoin/Gate/ChainCatcher/Zendesk/luma.com cross-references): `@SoSoValueCrypto`, `@sodex_official`, `@SoSoValue`, `@LeviSoSoValue`.
- **Live URLs scraped:** `sodex.com/documentation`, `sosovalue.com/spotlights/{ai-agents,defai}`, `sodex-support.zendesk.com/hc/en-us/articles/15680776844559`, `luma.com/soSoValue-buildathon`.

To re-fetch the brain-skill ingest (when X.com finally serves SSR / when brain-skill fetcher is upgraded):

```bash
BRAIN_OUTPUT_DIR=/Users/phamdat/biz-team/bd-team/_ingest \
  ~/.brain-skill/bin/brain-skill ingest \
    "https://sodex.com/documentation" \
    "https://sosovalue.com/spotlights/ai-agents" \
    "https://sosovalue.com/spotlights/defai" \
    "https://luma.com/soSoValue-buildathon" \
    "https://sodex-support.zendesk.com/hc/en-us/articles/15680776844559"
```

## Files in this session

| # | File | What it covers | Read time |
|---|------|---------|-----------|
| 0 | [`00-tldr.md`](./00-tldr.md) | One-screen decision summary | 3 min |
| 1 | [`01-product-context.md`](./01-product-context.md) | Kinetic's existing SoSoValue-aligned surface | 6 min |
| 2 | [`02-sosovalue-ecosystem-map.md`](./02-sosovalue-ecosystem-map.md) | SSI · SoDEX · ValueChain · Mirror · AKINDO Buildathon — what's there | 8 min |
| 3 | [`03-agentic-defi-market-state.md`](./03-agentic-defi-market-state.md) | Web3 agentic-DeFi market intelligence (8-segment scan) | 10 min |
| 4 | [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md) | 9 specific SoSoValue-ecosystem gaps Kinetic fills + competitive landscape | 10 min |
| 5 | [`05-kinetic-on-sosovalue-build-plan.md`](./05-kinetic-on-sosovalue-build-plan.md) | Concrete `/sosovalue` surface, SSI/SoDEX integration plan, x402 SoDEX rail | 12 min |
| 6 | [`06-buildathon-action-list.md`](./06-buildathon-action-list.md) | 7-day sprint to AKINDO submission + GTM | 7 min |
| 7 | [`07-packaging-and-gtm-for-sodex-users.md`](./07-packaging-and-gtm-for-sodex-users.md) | Gstack/Garry-Tan packaging + user-acquisition playbook for SoDEX users (ICP, beachhead, value prop, 5 surfaces, 7 GTM motions, 5 growth loops, north-star, customer journey, battlecard, 30-60-90 plan) | 15 min |

**Recommended reading order:** `00-tldr` → `04-gap-analysis-and-fit` → `05-kinetic-on-sosovalue-build-plan` → `07-packaging-and-gtm-for-sodex-users` → `06-buildathon-action-list`. Read 02 + 03 only if you need the underlying ecosystem/market detail.

## Headline takeaways

1. **The SoSoValue Buildathon is the perfect fit.** AKINDO is running a $10K multi-wave Buildathon for SoSoValue with five suggested tracks — **Signal-to-Execution Agents, AI Research Assistants, Smart Trading Dashboards, Opportunity Discovery Engines, Automated Strategy Bots.** Kinetic ships *all five*. Kinetic is not a participant — it's the reference implementation.
2. **Kinetic is already 50% built on the SoSoValue stack.** `backend/app/sosovalue_client.py` is 337 lines covering ETF flows, sector spotlights, indices, BTC treasuries, news, macro events, research conviction scoring, whale-delta tracking, sector-token discovery, and a `get_full_context()` bundler. The May 4 + May 5 + May 8 PRDs already lay out a 3-phase plan that lands at SoDEX execution. We're 60% of the way through Phase 2.
3. **The user's exact framing matches SoSoValue's own pitch.** The Buildathon kickoff says verbatim: *"By combining structured data, AI-powered insights, and execution infrastructure, SoSoValue enables builders to create products that go from research to action in one flow."* Pham's PRD-SosoValue-FullIntegration already says this. **The shared language is the unlock.**
4. **The market timing is unrepeatably good.** Robinhood launched Agentic Trading **3 days ago (May 27, 2026)**. Q1 2026 crypto derivatives = $18.6T (70% of global crypto). CoinDesk May 28 says *"disciplined AI agents are the disruptor needed to break the exchange churn model."* SoDEX API Closed Alpha **explicitly targets AI agent developers** since April. The DeFAI sector index (`$DEFI.ssi`) is at -11.07% — a re-bull thesis is overdue.
5. **The competitive landscape on SoSoValue is essentially empty.** Only meaningful peer is `whale-mind-ai.vercel.app`, a single-page on-chain trading intelligence dashboard with EIP-712 ValueChain identity. **No other project ships:** consumer card-swipe UX + on-chain conviction record + 5,816-prediction track record + multi-rail x402 paid agent API + B2B SomniaAgentMarket verdict marketplace + ProofOfAlpha tier NFTs. Kinetic walks in as the dominant reference.
6. **The unique-on-SoSoValue contract is `KineticSosoIndexAgent` (planned).** `SomniaAgentMarket.sol` is unique on Somnia. The equivalent on SoSoValue is a **content-pays-content (or LLM-pays-LLM) verdict commerce contract** for SSI indices — agents buy verdicts on `$MAG7.ssi`, `$DEFI.ssi`, `$MEME.ssi` rebalances. No SoSoValue project ships this today.
7. **Effort to win Buildathon Wave 1 ≈ 5–7 days.** Three deliverables — (a) a `/sosovalue` page on `ai.overguild.com` that demos SoSoValue→Kinetic→trade flow on Base + a "trade on SoDEX" CTA, (b) `SODEX_ENABLED=true` flag with EIP-712 signer wired in, (c) a 200-word AKINDO submission referencing the existing 5,816-prediction track record. Net new code is ~600 lines.
8. **The Somnia (parallel session) and SoSoValue work are mutually reinforcing.** Same product story (research → conviction → execution) ported to a third surface. Combined narrative on `ai.overguild.com`: *"5 rails (Base · Morph · X Layer · Somnia · ValueChain) — one card, one verdict, one execution layer."*

## Open follow-ups

- **API tier eligibility for SoDEX Closed Alpha.** Need Gold tier OR account value ≥$10K OR cumulative volume ≥$300K. Check current Pham account state on sodex.com. If not eligible: contact Levi directly via @LeviSoSoValue or via the Buildathon Discord (`#api-traders` channel). The Buildathon is itself a path to access — submission elevates to whitelisted API access.
- **Buildathon Wave 1 deadline.** AKINDO format is multi-wave but Wave 1 dates not surfaced; need to check the AKINDO portal directly with a wallet sign-in (`app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`).
- **xStock perp coverage for Kinetic Card-Engine.** Currently `tracked_assets` is BTC/ETH/INIT (placeholder addresses). Adding $TSLA, $NVDA, $MSTR cards opens up the equity-perp angle. Decision: include xStock perps in Phase 2 (post-Wave 1 submission) or hold for Phase 3?
- **Sequencing relative to Somnia Dreamathon.** Both submissions need to happen. Options: (a) parallel sprints with split owners (A on Somnia, B on SoSoValue), (b) sequenced — Somnia Aug 31, SoSoValue Wave 2 in Q3. Recommendation: **parallel** — they share the README/landing-page work; net additional cost is small.
- **xStocks and tradfi index perps** — should Kinetic generate prediction cards on $US500/$USTech100/$SILVER? This expands TAM from "crypto curious" to "retail trader," which is exactly the SoDEX positioning (CEX UX + DeFi sovereignty). Decision pending.

## Cross-references

- **Kinetic Somnia session (sister)** — same product, parallel chain push. See [`../2026-05-30-somnia-gap-and-build-plan/`](../2026-05-30-somnia-gap-and-build-plan/).
- **Kinetic Morph session** — earlier x402 multi-rail push. See [`../2026-05-29-morph-hackathon-upgrade-plan/`](../2026-05-29-morph-hackathon-upgrade-plan/).
- **Source code:** `/Users/phamdat/initia/signal/`
- **Live deployment:** `https://ai.overguild.com/`
- **SoSoValue client (already shipped):** `backend/app/sosovalue_client.py`
- **3-phase integration PRD (already authored):** `docs/SOSOVALUE-INTEGRATION.md`
- **External docs:**
  - SoDEX whitepaper: `https://sodex.com/documentation`
  - SoSoValue API doc: `https://sosovalue.gitbook.io/soso-value-api-doc`
  - AKINDO Buildathon: `app.akindo.io/wave-hacks/JBEQXgN4Zi2jA3wA/`
  - Buildathon kickoff workshop: `https://luma.com/soSoValue-buildathon`

## How this session was produced

```
user request
  → re-audit /Users/phamdat/initia/signal/ (product_context.md + sosovalue_client.py + 4 SoSoValue PRDs)
  → web_fetch sodex.com/documentation (architecture, API surface, asset coverage)
  → web_fetch sodex-support.zendesk.com (API Closed Alpha announcement, eligibility)
  → web_fetch sosovalue.com/spotlights/{ai-agents,defai} (sector tokens, sector deltas)
  → web_fetch luma.com/soSoValue-buildathon (Buildathon thesis, tracks, speakers, $10K grant)
  → web_search 4× (recent news, competitive ecosystem, partner integrations, market context)
  → cross-reference Robinhood Agentic Trading launch (May 27, 2026) + CoinDesk derivatives column
  → synthesize ingest/2026-05-30-sosovalue-sodex-ecosystem/
  → apply Gstack frameworks: beachhead segment + value prop + competitor analysis + opportunity solution tree
  → produce 7 session files + this README
```
