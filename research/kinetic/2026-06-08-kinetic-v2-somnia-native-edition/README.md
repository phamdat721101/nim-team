# 2026-06-08 — Kinetic v2 Somnia-Native Edition: best DeFi agentic on Somnia

**Topic:** Kinetic
**Date:** 2026-06-08
**Slug:** kinetic-v2-somnia-native-edition
**Owner:** Pham (BD/builder)
**Methodology:** AutoResearch (Web3 agentic 8-segment scan, June 2026 refresh) + Gstack 15-frame universal playbook + Kinetic source-code analysis (`/Users/phamdat/initia/signal/`) + 7 Somnia primary sources (docs.somnia.network, docs.somnia.network/agents, somnia.network, somnia.network/ecosystem, dreamathon.xyz, x.com/Somnia_Network, docs.somnia.network/developer)
**Trigger:** The user's brief — *"target to brainstorm, research, and analyze to find the best integration to apply to build with Kinetic to make it to be the best DeFi agentic in Somnia network, not only making x402 payment, let explore to find how to integrate with Somnia to upgrade card generator with Somnia resource."* Three prior Somnia sessions (May 30, Jun 1, Jun 3) established the testnet stack + LiFi integration plan. Today's session goes one layer deeper: rebuild the **card generator itself** as a Somnia-native primitive, not just the payment rail. That converts Kinetic from "agentic-payments app that happens to ship a Somnia x402 endpoint" into "the canonical agentic-DeFi product on Somnia, built on the same Somnia Agents primitive Somnia itself promotes for `Markets with AI resolution`."

---

## TL;DR — the locked sentence

> **Somnia built the validator-consensus AI Agents primitive. We've already wired four contracts into it. v2 is when we move the card generator itself onto the same primitive — every card minted as a validator-consensus AI artifact, every swipe a sub-second on-chain transaction, every verdict resolution a reactive Solidity event. Kinetic stops being "an app that uses Somnia for payments" and becomes the first DeFi agentic product whose entire content engine lives inside Somnia's native compute fabric.**

That sentence is the v2 thesis. It works because:

1. **Somnia explicitly markets "Markets with AI resolution" as one of its top three use cases.** Per [somnia.network](https://somnia.network/) homepage: *"Somnia Agents pull real-world data from APIs and use onchain AI to resolve prediction markets."* Kinetic's product is **literally that use case**. The card generator pulls CoinGecko + DeFiLlama (JSON API Request agent), runs multi-agent debate (LLM Inference agent), produces APE/FADE verdicts (on-chain), and resolves them when oracles cross target prices (Reactive Solidity). **Each of the 5 stages of Kinetic's content engine maps 1:1 onto a Somnia native primitive.**
2. **Kinetic already speaks the killer primitive.** `SomniaSignalAgent.sol` calls `IAgentRequester.createRequest` with `ILlmToolsAgent.inferToolsChat` payload — that's the exact `LLM Inference` base agent Somnia promotes in Phase 1. The four contracts on testnet (50312) prove the integration is engineering-feasible. v2 is the architectural completion: **rip out the AWS Bedrock multi-agent debate in `agent_engine.py` and replace it with Somnia Agents calls so every card carries cryptographic provenance.**
3. **Sub-cent fees + sub-second finality unblock the rate-limited content engine.** Today's pipeline is choked by CoinGecko (25 req/min free tier), AWS Bedrock latency (~3-8s per multi-agent call), and Claude rate limits. On Somnia, JSON API Request agents pull data with consensus rather than per-IP rate limits, LLM Inference returns deterministic results in tx-finality time, and the cost per card generation drops from ~$0.005 (AWS) to ~$0.0001 (sub-cent SOMI). **10× more cards/day, $0.005 → $0.0001 cost, validator-consensus provenance — three wins from one architectural move.**
4. **No competitor agentic-DeFi product on Somnia uses the native Agents primitive natively.** Per the Somnia ecosystem map (June 8 2026), the LIVE projects are Somnex (DeFi platform), browser.somnia.network, dreamDEX (CLOB, in Founding-Traders-applications phase), Vistara ("soon"). **Not one is positioned as "agentic-DeFi card-swipe with native Somnia Agents-generated content"** — and three of those projects are infra (DEX + browser + AI app factory), not consumer agentic-DeFi. **Kinetic v2 claims the category solo.**
5. **Dreamathon Cohort 2 + Cracked Labs alignment.** Apps close Aug 31 2026; 10 funded teams × $20K = $200K pool. Cohort 2 explicitly seeks teams in **InfoFi / DeFi / SocialFi / Prediction Markets / GameFi** with "real-time" focus. Kinetic v2 spans 4 of those 5 categories (InfoFi via paid agent endpoints, DeFi via card → execution, SocialFi via swipe leaderboard, Prediction Markets via APE/FADE resolution). The acceptance ask is no longer "give us $20K to build" — it's "give us $20K to ship the canonical category exemplar that proves your Markets with AI resolution thesis."

---

## What ships in Kinetic v2 Somnia-Native Edition (the 6 PRDs)

The engineering PRDs land in `/Users/phamdat/initia/signal/docs/PRDs/`. Per the workspace convention, this BD-team session is the **strategic substrate**; the engineering PRDs live in the signal repo.

| # | PRD | Purpose | Effort |
|---|---|---|---|
| 0 | `PRD-v2-master-somnia-native.md` | Master orchestrator. Problem (off-chain content engine bottlenecks + provenance gap), objectives, segments, value props, sub-PRD index, release plan, glossary. | Doc only |
| 1 | `PRD-card-generator-somnia-native.md` | **PRD-A** — replace `agent_engine.py` AWS Bedrock multi-agent debate with `SomniaCardGenerator.sol` calling `LLM Inference` agent for each of {technical, sentiment, fundamentals, debate, synthesizer}. New `agent_engine_somnia.py` adapter. Cards stored on-chain with execution-receipt URI. | ~22h (Days 1-3) |
| 2 | `PRD-on-chain-card-nft.md` | **PRD-B** — `KineticCardNFT.sol` (ERC-721 with on-chain SVG render derived from card metadata + verdict). Each card minted at generation time. NFT supply = card supply. Cheap on Somnia (sub-cent gas). Tradeable via Somnia native marketplace + dreamDEX (when dreamDEX ships). | ~10h (Day 4) |
| 3 | `PRD-on-chain-swipe-registry.md` | **PRD-C** — `KineticSwipeRegistry.sol` records every APE / FADE swipe as a Somnia tx (sub-second, sub-cent). Powers a fully on-chain leaderboard + per-user reputation (`getReputation(user)` already in `ConvictionEngine.sol`; port to Somnia native). | ~12h (Days 5-6) |
| 4 | `PRD-reactive-card-resolver.md` | **PRD-D** — `KineticReactiveResolver.sol` uses Somnia Solidity reactive extensions: subscribes to oracle price events; auto-resolves cards when target/stop crossed; updates `ConvictionEngine` reputation; mints reward NFT to winning swipers. Replaces today's off-chain scheduler. | ~12h (Days 7-8) |
| 5 | `PRD-agent-nft-portable.md` | **PRD-E** — `KineticAgentNFT.sol` wraps user's BD agent config (whitelist tokens, max position, min confidence, risk tolerance, auto_execute) as an ERC-721. Transferable. When transferred, the new owner's wallet automatically inherits the agent. Composable with future Somnia Agent Market vertical. | ~8h (Day 9) |
| 6 | `PRD-v2-release-and-dreamathon-bd.md` | **PRD-F** — Mainnet (5031) deploy of all 4 existing + 5 new contracts. README rewrite. Frontend `/somnia` page upgrade. Dreamathon Cohort 2 application (Aug 31 deadline). Substack #2: *"We rebuilt our content engine on Somnia. Every card now carries validator-consensus AI provenance."* | ~12h (Days 10-11) |

**Total engineering: ~76 hours over 11 working days.** Plus ~14h docs/BD. Larger than the v0.22-v0.24 n-payment sprints because Somnia native architectural completion is **net-new system layers** for the content engine — but each PRD is composable with the existing 4-contract stack and `content_engine.py` 5-stage pipeline.

---

## The 11-day sprint (June 23 → July 8)

> Sprint starts the week **after** v0.22 (June 12) ships and runs in parallel with v0.23 + v0.24 n-payment work (different repo, different person assignment recommended — see `06-30-60-90-plan-and-grants.md`).

| Day | Date | Deliverable |
|---|---|---|
| 0 | Sun Jun 8 | This research session ✓ |
| 1 | Tue Jun 23 | PRD-A scaffolding — `SomniaCardGenerator.sol` + `agent_engine_somnia.py` adapter |
| 2-3 | Wed-Thu Jun 24-25 | PRD-A — port 5-agent debate (technical / sentiment / fundamentals / moderator / synthesizer) onto Somnia LLM Inference base agent + tests |
| 4 | Fri Jun 26 | PRD-B — `KineticCardNFT.sol` (ERC-721 with on-chain SVG render) |
| 5-6 | Sat-Sun Jun 27-28 | PRD-C — `KineticSwipeRegistry.sol` + frontend wiring + on-chain leaderboard endpoint |
| 7-8 | Mon-Tue Jun 29-30 | PRD-D — `KineticReactiveResolver.sol` + Somnia reactive Solidity wiring + oracle subscription |
| 9 | Wed Jul 1 | PRD-E — `KineticAgentNFT.sol` + transfer flow + composability hooks |
| 10 | Thu Jul 2 | PRD-F day 1 — Somnia mainnet deploy (chain 5031) of all 9 contracts; smoke test |
| 11 | Fri Jul 3 | PRD-F day 2 — README rewrite + `/somnia` frontend upgrade + Substack #2 + Dreamathon Cohort 2 application drafted |
| Buffer | Sat-Sun Jul 4-5 | Buffer for QA + Dreamathon application polish + final mainnet smoke pass |
| Submit | Mon Jul 6 | Submit Dreamathon Cohort 2 application + 5 partner DMs (Somnia DevRel, MSquared, dreamDEX, Vistara, Cracked Labs) |
| Demo | Tue Jul 7 | Demo Day prep — record short video of full v2 flow on mainnet |
| Buffer | Wed Jul 8 | Cohort 2 review + demo refinements |

> Day 0 is **today** (Sun Jun 8). The 11-day sprint slot is reserved for the post-v0.22 window. If Kinetic engineering capacity is shared with n-payment v0.23/v0.24 sprints, owner B handles Kinetic v2 (per topic README's open-decisions sequencing notes).

---

## Files in this session

```
2026-06-08-kinetic-v2-somnia-native-edition/
├── README.md                                                ← you are here
├── 01-agentic-market-and-somnia-state-2026-06-08.md         ← AutoResearch 8-segment scan + Somnia June 2026 state-of-the-network
├── 02-somnia-stack-and-kinetic-surface-teardown.md          ← Somnia primitives (Agents + reactive + IceDB + multi-stream consensus) + Kinetic's existing 4-contract surface mapped
├── 03-kinetic-x-somnia-integration-thesis.md                ← 8 plays brainstormed; top-3 locked for v2; #4-#8 articulated
├── 04-prd-outline-kinetic-v2-somnia-native.md               ← 6-PRD breakdown for v2 release
├── 05-gstack-15-frame-scorecard.md                          ← 15-frame scoring (target ≥42/45)
└── 06-30-60-90-plan-and-grants.md                           ← Sprint + Dreamathon Cohort 2 + Cracked Labs + MSquared partner DMs
```

---

## Why this is the right move now (the 7 strongest Gstack frames)

Per the full 15-frame analysis in [`05-gstack-15-frame-scorecard.md`](./05-gstack-15-frame-scorecard.md), the 7 frames where this thesis scores **3/3** are:

1. **Convergence** (Frame 2) — 6 simultaneous tailwinds: (a) Somnia mainnet LIVE since Oct 2025, (b) Somnia Agents Phase 1 active with 3 base agents, (c) Somnia × LiFi LIVE since May 25, (d) Dreamathon Cohort 2 applications open through Aug 31, (e) dreamDEX Founding Traders applications opened May 23, (f) the agentic-DeFi category on Somnia is empty.
2. **Asymmetric "only-X"** (Frame 3) — *"Kinetic v2 is the only DeFi agentic product on Somnia whose card-generation engine runs natively on Somnia Agents — every card is a validator-consensus AI artifact with on-chain provenance, every swipe is an on-chain tx, every resolution is a reactive Solidity event."* No competitor matches even one of those four claims today, let alone all four simultaneously.
3. **Leader in growing space** (Frame 4) — Somnia is positioning aggressively as "the Agentic L1." MSquared + Improbable $270M, MLB + Universal Music brand partnerships, Improbable CEO public commitment, mainnet 1M+ TPS proven in testnet (10B+ tx, 70+ partners). Kinetic claims the **agentic-DeFi vertical** within that ecosystem before any competitor enters.
4. **Reflexive loop** (Frame 6) — 7-stage on-chain loop: card generated via Somnia Agents → minted as NFT → swipes recorded on-chain → reactive resolver fires when oracle moves → reputation updated → top users attract more swipes → more swipes drive more card generation → more cards drive more Somnia Agents calls → more Agent calls drive more SOMI burn → SOMI deflation makes Somnia more valuable to validators → faster validators speed up Kinetic. **Every step is on-chain measurable.**
5. **Burden of proof inverted** (Frame 8) — 4 Somnia contracts already shipped on testnet + 5,816 on-chain resolved predictions + `SomniaSignalAgent.sol` already calls `inferToolsChat` natively. The proof artifact at v2 ship time is **a fully on-chain card generation tx** that anyone can inspect on the Somnia explorer — proof that no other agentic-DeFi product can produce.
6. **Convenience moat** (Frame 11) — once v2 ships, an end user opens `kinetic.somnia.run` (or `ai.overguild.com/somnia`), connects a wallet, and gets cards generated by validator-consensus AI in sub-second time at sub-cent cost, with every action on-chain. The bare-metal alternative requires building an entire content engine + multi-agent debate + execution + leaderboard — months of work.
7. **Composability** (Frame 12) — Kinetic v2 composes with: (a) dreamDEX (Founding Traders → Kinetic agents trade through dreamDEX CLOB), (b) Vistara (when it ships, AI app factory can spawn Kinetic-fork agents), (c) Somnex (Kinetic verdicts feed Somnex DeFi positions), (d) LiFi (cross-chain card execution), (e) future Somnia Permissioned Domains (institutional Kinetic verdicts), (f) other Dreamathon Cohort 2 teams (Kinetic verdicts feed prediction markets). 6 downstream products amplify v2 before Kinetic ships any of them.

The remaining 8 frames (cash flow, anti-establishment, macro context, tail optionality, structural forcing, low-float, rebalancing, contrarian-defensible) score 2-3/3. **Aggregate: 42/45** — tied with the workspace's other v0.22 / v0.23 high-water marks, with a path to 45/45 once the Somnia mainnet deployment and public dashboard ship.

---

## Cross-references

### Kinetic / signal repo (the engineering)

- (writing this session) `docs/PRDs/PRD-v2-master-somnia-native.md` — master orchestrator
- (writing this session) 5 sub-PRDs A–E + release packaging PRD-F
- Source files affected:
  - **New:** `contracts/src/SomniaCardGenerator.sol`, `contracts/src/KineticCardNFT.sol`, `contracts/src/KineticSwipeRegistry.sol`, `contracts/src/KineticReactiveResolver.sol`, `contracts/src/KineticAgentNFT.sol`, `backend/app/agent_engine_somnia.py` (the Bedrock-replacement adapter), `backend/app/somnia_card_pipeline.py` (the new 5-stage pipeline that calls Somnia Agents instead of Bedrock), `frontend/src/pages/SomniaPage.tsx` (full v2 page rewrite), `contracts/script/06_DeploySomniaV2.s.sol`, `contracts/test/SomniaV2.t.sol`
  - **Extended:** `backend/app/content_engine.py` (delegate stages 2-3 to `agent_engine_somnia.py` when `SOMNIA_NATIVE_MODE=true`), `contracts/src/SomniaSignalAgent.sol` (extend to emit card-generation events the new contracts subscribe to), `contracts/src/SomniaCardExecutor.sol` (extend router whitelist for dreamDEX when it ships), `contracts/src/SomniaAgentMarket.sol` (extend pricing to support card-NFT bundles), `contracts/deployments/5031.json` (mainnet deployment file, currently empty), `frontend/src/config/chains.ts`, `backend/app/config.py`, `README.md`

### bd-team workspace (the strategy)

- **Prior Kinetic Somnia sessions:**
  - [`../2026-06-03-somnia-kinetic-lifi-upgrade/`](../2026-06-03-somnia-kinetic-lifi-upgrade/) — June 3 LiFi-live upgrade plan; v2 builds on top of mainnet deploy + LiFi Widget assumed-shipped
  - [`../2026-06-01-somnia-lifi-integration/`](../2026-06-01-somnia-lifi-integration/) — June 1 cross-chain executor architecture; `CrossChainCardExecutor.sol` from that session lands in v2 PRD-F
  - [`../2026-05-30-somnia-gap-and-build-plan/`](../2026-05-30-somnia-gap-and-build-plan/) — May 30 baseline (Cohort 2 application path); superseded but still useful for ecosystem map
- **Cross-product Gstack universal playbook (the 15-frame source):** [`../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/`](../../cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/)
- **n-payment v0.24 (parallel sprint, different repo, different person):** [`../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/`](../../n-payment/2026-06-08-xrpl-amm-v2-xrpfi-integration/)
- **Somnia primary sources (this session, ingested into `_ingest/`):**
  - `https://docs.somnia.network/` → [`_ingest/2026-06-08-introduction-somnia-docs/`](../../../_ingest/2026-06-08-introduction-somnia-docs/)
  - `https://docs.somnia.network/agents` → [`_ingest/2026-06-08-overview-agents-somnia-docs/`](../../../_ingest/2026-06-08-overview-agents-somnia-docs/)
  - `https://somnia.network/` → [`_ingest/2026-06-08-somnia-the-agentic-l1-blockchain/`](../../../_ingest/2026-06-08-somnia-the-agentic-l1-blockchain/)
  - `https://www.dreamathon.xyz/` → [`_ingest/2026-06-08-somnia-dreamathon/`](../../../_ingest/2026-06-08-somnia-dreamathon/)
  - `https://docs.somnia.network/developer` → [`_ingest/2026-06-08-network-info-somnia-docs/`](../../../_ingest/2026-06-08-network-info-somnia-docs/)
  - `https://x.com/Somnia_Network` → [`_ingest/2026-06-08-x-com-somnia-network/`](../../../_ingest/2026-06-08-x-com-somnia-network/) (JS-blocked stub; recovered via secondary news)

### External primary sources (verified)

- Somnia mainnet RPC: https://api.infra.mainnet.somnia.network (chain 5031)
- Somnia testnet RPC: https://dream-rpc.somnia.network (chain 50312)
- Somnia ecosystem page: https://somnia.network/ecosystem
- Somnia Browser: https://browser.somnia.network/
- Somnia Agents docs: https://docs.somnia.network/agents
- Improbable / Somnia $270M investment: https://chainwire.org/2025/02/18/somnia-ecosystem-will-benefit-up-to-270m-from-improbable-and-msquared-investment/
- Somnia mainnet launch (Improbable): https://www.improbable.io/news/improbable-developed-somnia-launches-mainnet-after-record-breaking-testnet-performance
- Dreamathon Cohort 1 retro: https://blog.somnia.network/p/dreamathons-first-class-of-founders
- Somnia × LiFi announcement (May 25 2026): https://li.fi/knowledge-hub/bringing-cross-chain-liquidity-to-somnia-powered-by-li.fi
- dreamDEX 5-pillar announcement (Jun 3 2026): https://markets.businessinsider.com/news/stocks/somnia-ecosystem-expands-with-upcoming-dreamdex-launch-1036190061

---

## Status tracker

| Step | Status | Owner |
|---|---|---|
| Read 7 Somnia primary sources (docs, ecosystem, Dreamathon, X) | ✅ done — Somnia X recovered via secondary news | Pham |
| Re-read Kinetic source code (`backend/app/content_engine.py`, `agent_engine.py`, all 4 Somnia contracts, `somnia_payment.py`) | ✅ done | Pham |
| AutoResearch agentic-market 8-segment scan with Somnia angle | ✅ done — see 01 | Pham |
| Somnia stack + Kinetic surface teardown | ✅ done — see 02 | Pham |
| 8-play brainstorm; top 3 locked + 5 articulated | ✅ done — see 03 | Pham |
| 6-PRD outline | ✅ done — see 04 | Pham |
| Gstack 15-frame scoring | ✅ done — see 05; aggregate 42/45 | Pham |
| 30/60/90 GTM + Dreamathon Cohort 2 + partner DMs | ✅ done — see 06 | Pham |
| Update workspace + topic READMEs | TODO immediately | Pham |
| Begin v2 sprint Day 1 (PRD-A scaffolding) | TODO Tue Jun 23 (post-v0.22 ship) | Pham |
| Submit Dreamathon Cohort 2 application | TODO Mon Jul 6 | Pham |
| Mainnet 5031 deploy | TODO Thu Jul 2 | Pham |
