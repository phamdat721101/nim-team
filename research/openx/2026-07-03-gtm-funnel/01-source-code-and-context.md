# 01 · Source-code + context (referenced from Jul 3 morning + afternoon sessions)

**This file reuses the source-code re-scan from today's earlier sessions.** Rather than duplicate, this document establishes the baseline product state that the GTM is selling.

## Product state Jul 3 2026 — what GTM is marketing

Full source-code re-scan captured in [`../2026-07-03-agent-training-pipeline/01-source-code-context.md`](../2026-07-03-agent-training-pipeline/01-source-code-context.md).

**Quick summary**:
- **Path**: `/Users/phamdat/openx/fhe-ai-context/` (moved from `/Users/phamdat/privacy/*` post Jun 10-14 relaunch)
- **11 packages**: api (24 services · 17 route files · 5 middleware) + frontend (Next.js 14 · 12 routes) + openx-mcp (stdio bin) + sdk + agent + worker + shared (38 migrations) + contracts + zama-contracts + ui + runtime-utils
- **Live API**: `https://13-229-63-192.sslip.io`
- **Contracts (Arbitrum Sepolia)**: BrainKeyVaultV2 · KnowledgeBaseRegistryV2 · AgentRegistry
- **Latest migration**: 038_linked_wallets.sql (Jul 1)

## Shipped PRDs (Aug 20 launch date = these all live)

| PRD | Ship date | Function | GTM relevance |
|---|---|---|---|
| PRD-A · Contracts (WrappedStablecoin + AgentBilling + SettlementLedger) | Jun 1 (stubs; not deployed) | FHE payment substrate | Buyer-side privacy story |
| PRD-B · Pay stack (private-adapter, /v4 routes) | Jun 1 | Freemium gate for /v4 | Not GTM-critical Q3 |
| PRD-C · One-tap UI (useEncryptedBalance hook) | Jun 1 | 3-state badge in ChatWindow | Buyer trust signal |
| PRD-D · Wireup KPI rollout (/v4/admin/stats) | Jun 1 | 14 KPI dashboards | GTM measurement backbone |
| PRD-E · Agent workspace (bento + /run + /integrate) | Jun 15 | Buyer + seller `/agent/[id]/*` pages | **Core buyer flow surface** |
| PRD-F · Homepage simplification | Jun 23 | Landing page hero | **Awareness stage surface** |
| PRD-G · Credit system (K1-K4: Privy+Coinflow + credit pool + delivery + Hire verb) | Jun 29 | **Buyer simplification foundation** (74% → 11% drop-off) | **THE core buyer conversion primitive** |
| PRD-G-FAST · Public-agent NL onboard | Jun 26 | 30-second seller onboard | **THE core developer conversion primitive** |
| PRD-H · Onboard multichain (chain-agnostic x-openx-token) | Jul 1 | SIWE + XRPL + Xaman auth | Backend compatibility |
| PRD-H v2 · Buyer-agent communication (6 modes) | Jun 26 | Threads + async tasks + multichannel delivery | **THE retention primitive** |

## Designed-not-shipped PRDs (Jul 21 - Aug 15 sprint)

The **Agent Training Pipeline v1.0** master + 6 sub-PRDs (T1-T6) designed in this morning's session:
- PRD-T1 Web3 Agent-Kit Registry (Sep-Q4 external kit contributions expand this)
- PRD-T2 Agent-Skill Ingest & LLM Auto-Generation
- PRD-T3 Agent Introspection API (MCP)
- PRD-T4 Training Loop (DGM-inspired, reuses Sakana PRD-S2)
- PRD-T5 Web3-Task Eval Harness (6 canonical tasks)
- PRD-T6 Training Loop Seller UI

**Sequencing**: Sakana PRD-S1-S4 ships W1-W4 (Jul 7-Aug 1) → Training Pipeline W1-W4 (Jul 21-Aug 15) → GTM v1.0 launches Wed Aug 20 (5-day soak between).

## The 3 hardcoded skills becoming dynamic (context for GTM narrative)

**Before Training Pipeline** (Jul 21 baseline): `packages/agent/src/skills/skillDefinitions.ts` has 3 static skills shipped to every seller:
1. DeFi Strategy Analyzer
2. Smart Contract Auditor
3. Portfolio Optimizer

**After Training Pipeline** (Aug 15 baseline): sellers upload custom SKILL.md OR LLM auto-generates skills via Fugu Ultra (Sakana PRD-S1) with Matt Pocock 4-pillar quality gate. 7 web3 kits Day-1: n-payment + payment-skill + agent-payment + brain-skill + openx-builder-skill + xrpl-builder + OWS.

**GTM narrative**: *"OpenX went from 3 skills for everyone to unlimited custom skills per agent, learned from your buyers, in 4 weeks."*

## The 7 seed kits registered Day-1

All 7 kits are Pham-owned (from bd-team research sessions):
1. **n-payment SDK** (v0.29.1, 27 chains, ~765 weekly npm DLs)
2. **payment-skill family** (post-Jul 3-11 split: 8 sub-skills)
3. **agent-payment / ClawUp** (SKILL.md-quality, 19 tools)
4. **brain-skill** (v0.1 MIT, 8-host installer, Jun 27 shipped)
5. **openx-builder-skill** (v0.1 MIT, Alfonso AutoAgent, Jun 28 shipped)
6. **xrpl-builder** (23 → 27 MCP tools post v0.26 sprint)
7. **OWS (Open Wallet Standard)** (v1.3.2, 11 chain families)

**Zero external dependencies for Day-1 registry.**

**Day-30+ external contribution targets** (kits we want registered but don't ship):
- thirdweb Nebula
- MoonPay onramp adapter
- LangChain crypto tools
- Vercel AI SDK crypto extension
- Anthropic Skills Catalog partners (Atlassian + Canva + Cloudflare + Figma + Notion + Ramp + Sentry — 149K stars)

## Context from parallel workspace sessions (Q3 concurrent)

- **Sakana PRD-S1-S4 integration** (Jul 2 session) — provides Fugu Ultra + DGM primitives for PRD-T4
- **bd-team agent-skills upgrade** (Jul 2 session) — `brain-skill audit` CLI for Pocock quality gate; 16 skills shipping W1-W4
- **XRPL daily sweep (Fri Jul 3 AM)** — Ripple + Open USD + Evernorth quantitative validation stack all reinforce XRPL/RLUSD as a Day-1 supported chain
- **APAC web3 community research** (Jun 13 session) — sqrDAO + APAC DAO + Superteam VN + Risein = 4 priority ambassador rooms for Vietnamese DevRel

## What GTM does NOT change

- Zero new backend services
- Zero new smart contracts
- Zero new migrations
- Zero new frontend pages beyond `/case-study/openx-migrate-agentkit` (permalink for Substack #24)

**GTM is 100% distribution + content + community.** All product primitives already exist or ship by Aug 15.

## Reference

- Agent Training Pipeline v1.0 master PRD: [`../2026-07-03-agent-training-pipeline/05-locked-prds.md`](../2026-07-03-agent-training-pipeline/05-locked-prds.md)
- bd-team research synthesis: [`../2026-07-03-agent-training-pipeline/02-bd-team-research-synthesis.md`](../2026-07-03-agent-training-pipeline/02-bd-team-research-synthesis.md)
- Web3 agent-kits landscape: [`../2026-07-03-agent-training-pipeline/03-web3-agent-kits-landscape.md`](../2026-07-03-agent-training-pipeline/03-web3-agent-kits-landscape.md)
- OpenX × Sakana collaboration proposal: [`../2026-07-02-sakana-collaboration/`](../2026-07-02-sakana-collaboration/)
- OpenX 100-buyer plan (Jun 22): [`../2026-06-22-toku-market-intel-and-100-users-plan/`](../2026-06-22-toku-market-intel-and-100-users-plan/)
- OpenX × Toku onboarding flow v2 (Jun 9): [`../2026-06-09-agentcash-blockrun-onboarding-flow-v2/`](../2026-06-09-agentcash-blockrun-onboarding-flow-v2/)
