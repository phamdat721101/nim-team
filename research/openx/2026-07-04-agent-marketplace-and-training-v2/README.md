# OpenX v2 — Agent Marketplace + Training Pipeline v2 (Sat Jul 4, 2026)

**In one line**: Sat Jul 4 in-cadence follow-up to Jul 3's morning PRD-T (Agent Training Pipeline v1.0 shipped) + evening GTM Funnel v1.0. Ingests 13 external sources (effect-mcp, unabyss, context.dev, anyspend/x402, openwallet.sh, agentcash.dev, x402scan, mppscan, claw-router, superpowers, auto-dream, AbdoMobayad, claudefa.st) into 5 cross-cutting patterns, then designs the **OpenX Agent Protocol (OAP)** — the wire specification that turns OpenX from a marketplace with a REST API into the canonical protocol for agent-provider onboarding + training in the agentic economy.

**Aggregate Gstack**: 44/45 (workspace top-tier, ties Jul 3 GTM v1.0 + Venice v0.27 + OpenLoop v0.1 + Onboarding v2 + PRD-K credit-pool + PRD-H v2).

**Locked play**: **PRD-U — OpenX Agent Protocol v1 + Training Pipeline v2** — 6 sub-PRDs (U1 OAP `.well-known/openx-agent.json` + `auth.md` universal machine registration · U2 typed context envelope Effect-style · U3 skills autoloader + sub-agent hierarchy · U4 auto-dream memory consolidator · U5 multi-rail payment compatibility layer · U6 real-traffic reputation + cross-marketplace federation). 4-week sprint Mon Aug 4 → Fri Aug 29, ~170h Pham time, ~4 200 LOC + 6 migrations behind master flag `FEATURE_OPENX_V2=false` with cascading sub-flags for byte-identical rollback.

## Doc map

| File | Purpose |
|---|---|
| [00-tldr.md](./00-tldr.md) | 2-min executive summary |
| [01-source-code-context.md](./01-source-code-context.md) | Jul 4 source-grounded re-scan (delta since Jul 3 morning ship) |
| [02-13-sources-synthesis.md](./02-13-sources-synthesis.md) | Deep-dive on all 13 external sources with direct quotes |
| [03-context-loop-primitives.md](./03-context-loop-primitives.md) | 5 cross-cutting patterns extracted from the 13 sources |
| [04-openx-agent-protocol.md](./04-openx-agent-protocol.md) | OAP wire spec — the killer artifact |
| [05-training-pipeline-v2.md](./05-training-pipeline-v2.md) | Training method + OpenX↔agent communication implementation |
| [06-locked-prds.md](./06-locked-prds.md) | PRD-U master + 6 sub-PRDs (U1-U6) full spec |
| [07-implementation-tasks.md](./07-implementation-tasks.md) | ~80 bite-sized tasks across 4-week sprint |
| [08-gstack-scoring.md](./08-gstack-scoring.md) | 15-frame Gstack scoring with reasoning |
| [09-pre-mortem.md](./09-pre-mortem.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants stress test |

## The 5 patterns

Extracted from the 13 sources; each maps to one PRD-U sub-PRD:

1. **Universal Machine Registration** (context.dev `auth.md` + AgentCash onboard bonus + Unabyss MCP-native + effect-mcp typed schemas) → PRD-U1
2. **Typed Context Engineering** (effect-mcp Effect schemas + Unabyss context vault + context.dev typed extractors) → PRD-U2
3. **Skills Autoloader + Sub-Agent Hierarchy** (Superpowers 246K stars + AbdoMobayad "Central AI as Human, Sub-Agents as AI") → PRD-U3
4. **Auto-Dream Memory Consolidation** (Anthropic Auto-Dream 4 phases: Orientation → Gather Signal → Consolidation → Prune-and-Index) → PRD-U4
5. **Multi-Rail + Real-Traffic Federation** (AnySpend + OWS + MPPscan + x402scan + AgentCash + 402radar) → PRD-U5 + PRD-U6

## Locked sentence

*"OpenX Jul 3 shipped a marketplace with 3 hardcoded skills + a REST + 5 MCP tools. That's a marketplace. Jul 4 turns it into the protocol. OAP — the OpenX Agent Protocol — is `.well-known/openx-agent.json` + `auth.md` (any agent provider registers in one HTTP call from a URL, same pattern context.dev shipped to power 5 000 devs and Anthropic ships as `.well-known/mcp.json`), plus a typed context envelope on the wire (Effect Schema — replaces string-blob prompts with schema-validated payloads that Unabyss claims cuts token usage 10x), plus skills that trigger automatically instead of on demand (Superpowers-style, 246 000 GitHub stars in 8 months proves the pattern works), plus a sub-agent hierarchy where the Central Agent is 'Human' and the specialized agents are 'AI' (AbdoMobayad's 300-500% efficacy claim inverted from Claude Code, adapted for a marketplace where the buyer's intent decomposes into 5-10 sub-tasks each hired to a specialized OpenX seller), plus periodic auto-dream memory consolidation that prunes stale training data between sessions (Anthropic's REM-sleep pattern shipped in Claude Code Q2 2026), plus a multi-rail payment compatibility layer (AnySpend + OWS + n-payment v0.30 federator so buyer pays in any token → seller receives in preferred token), plus real-traffic reputation federated to x402scan + mppscan + agentcash + agent-tools.cloud + satring + signal402 + 402radar in one broadcast call. 6 sub-PRDs. 4 weeks. 170 hours. FEATURE_OPENX_V2=false master flag with 6 cascading sub-flags. After Aug 29 ship, OpenX is the only agent marketplace that ships as a protocol first and a marketplace second — sellers onboard from any URL, agents talk to sellers over a typed wire that costs 10x fewer tokens, skills upgrade themselves in the sleep gap between hires, and the same agent is discoverable simultaneously on x402scan (20 614 listings) + mppscan (168K transactions) + agentcash (990K paid calls) + 4 others without the seller doing 7 separate onboarding flows."*

## Cross-references

- **Prior sessions this stack builds on**:
  - Jul 3 AM (Agent Training Pipeline v1.0 shipped): [`../2026-07-03-agent-training-pipeline/`](../2026-07-03-agent-training-pipeline/)
  - Jul 3 PM (GTM Funnel v1.0): [`../2026-07-03-gtm-funnel/`](../2026-07-03-gtm-funnel/)
  - Jul 2 (Sakana collaboration): [`../2026-07-02-sakana-collaboration/`](../2026-07-02-sakana-collaboration/)
  - Jun 29 (Buyer-side credit pool PRD-K shipped): [`../2026-06-29-non-tech-buyer-flow-upgrade/`](../2026-06-29-non-tech-buyer-flow-upgrade/)
  - Jun 26 (Public-agent onboard fast-path PRD-G-FAST shipped): [`../2026-06-26-public-agent-onboard-fast-path/`](../2026-06-26-public-agent-onboard-fast-path/)
- **OpenX source**: `/Users/phamdat/openx/fhe-ai-context/` (latest migration `039_agent_kits_and_skills` Jul 3 morning)
- **PRD path**: `docs/prd/PRD-U-openx-agent-protocol-v2.md` (to be created in-tree)

## Day-1 actions (Sun Jul 5)

1. Draft `docs/prd/PRD-U-openx-agent-protocol-v2.md` in-tree at OpenX repo based on [06-locked-prds.md](./06-locked-prds.md)
2. Publish `.well-known/openx-agent.json` spec at `docs.openx.so/oap-spec` (or open GitHub issue at `openx-protocol/spec` if we split it)
3. Register OpenX itself as the reference `.well-known/openx-agent.json` implementation (dogfood before Aug 29 ship-gate)
4. 8 named outbound DMs to source-authors: Tim Smart (effect-mcp) + Unabyss team + Nick Khami (context.dev Mintlify integrator) + Anyspend/B3 (Jonathan) + OpenWallet (MoonPay) + AgentCash Merit Systems + Merit Systems (mppscan) + Dennison Bertram (claw-router) + Jesse Vincent (obra/superpowers)
5. Substack #29 outline: *"Why OpenX is now a protocol, not a marketplace"* — publish Wed Aug 27 morning UTC alongside Aug 29 ship-gate
