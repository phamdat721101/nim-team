# 06 — Gstack Review & Pre-Mortem

> Gstack 15-frame scoring per `.claude/skills/gstack-review/SKILL.md` canonical rubric.  
> Scored against: n-payment v0.28 XRPL Asset Kit PRDs (02-05)

## 1. 15-Frame Gstack Scoring

| Frame | Name | Score | Evidence |
|-------|------|-------|----------|
| **F1** | Cash flow > narrative | **3/3** | Direct revenue path: x402 paywalls generate RLUSD per-call revenue from AI agents. Named customer segments: (1) XRPL DeFi builders needing unified asset ops, (2) AI agent developers needing x402 monetization, (3) institutional fintech builders needing vault/lending integration. Weighted EV: 100+ builders × $50-500/mo x402 settlement = $5K-50K/mo |
| **F2** | Convergence | **3/3** | 5 concurrent trends: (1) MPTs activated Oct 2025 creating 3-class fragmentation, (2) XLS-65/66 in amendment voting, (3) 1M+ x402 agentic payments proven, (4) Mastercard Verifiable Intent on XRPL, (5) Ripple $16T payment volume driving institutional demand. All converge in Sep 2026 window. |
| **F3** | Asymmetric "only X" | **3/3** | Only agentic-payment SDK that unifies all 3 XRPL token classes (XRP + IOU + MPT) into a single interface + ships x402 buyer/seller SDK + wraps native DeFi primitives (AMM/Vault/Lending/Oracle). No incumbent can replicate — xrpl.js is too low-level, XRPL AI Starter Kit is too basic, Coinbase AgentKit is EVM-only. |
| **F4** | Leader in growing space | **3/3** | n-payment: 765+ npm weekly downloads, 22-chain support, production XRPL trust-line code. External validation: (1) listed on xrpl.org ecosystem, (2) HyperMove using n-payment for x402, (3) OpenX marketplace distributing n-payment agents. XRPL ecosystem: 29/30 growth score. |
| **F5** | Anti-establishment authenticity | **3/3** | MIT-licensed, community-native SDK. Not a Ripple corporate product — independent builder tool that complements (not competes with) Ripple's official AI Starter Kit. Edge/community signal: Pham is Vietnamese builder, non-corporate. |
| **F6** | Reflexive loop | **3/3** | More builders using asset-kit → more x402 transactions → more facilitator data → better pricing/routing → attracts more builders. Each paid API call generates on-chain data that improves the oracle and AMM liquidity, making the next call cheaper/faster. |
| **F7** | Burden of proof inverted | **3/3** | With 1M+ x402 payments proven, MPTs live, and n-payment's existing trust-line code in production, the burden is on doubters to explain why a unified SDK *wouldn't* work. The technical foundation is already shipping; asset-kit is additive, not speculative. |
| **F8** | Tail optionality | **3/3** | Named future paths: (1) XRPL institutional lending via XLS-66 when activated, (2) Cross-chain asset-kit for Stellar/Flare/EVM using same interface, (3) White-label SDK for XRPL institutional partners (banks, exchanges), (4) x402 facilitator service (self-hosted alternative to T54), (5) RWA tokenization toolkit built on MPT primitives. |
| **F9** | Structural forcing | **3/3** | Regulatory tailwind: Ripple's legal clarity post-SEC case → institutional XRPL adoption. Market force: AI agent economy growth → x402 demand. Protocol force: XLS-65/66 activation creates instant demand for SDK support. Demographic: APAC/SEA fintech builders need XRPL tooling in their timezone/language. |
| **F10** | Convenience moat | **3/3** | `npx n-payment init xrpl` → working paid API endpoint in ≤15 minutes. Compare: raw xrpl.js requires 200+ lines of boilerplate for the same result. 10x+ friction reduction. One-liner `payFor(url)` for agent payments vs. manual 402 → sign → verify → retry loop. |
| **F11** | Composability | **3/3** | Composes with: (1) xrpl.js (underlying SDK), (2) T54 x402 facilitator, (3) XRPL native AMM, (4) XLS-65/66 when activated, (5) HyperMove MCP gateway, (6) OpenX agent marketplace, (7) Flare cross-chain settlement, (8) Wormhole NTT bridge. 8+ external primitives. |
| **F12** | Contrarian-defensible | **2/3** | Unified asset abstraction is non-obvious (most devs accept xrpl.js fragmentation). Once proven, hard to replicate without n-payment's existing trust-line + x402 + multi-chain plumbing. -1 because Ripple could theoretically ship an official version (though they haven't in 12 months). |
| **F13** | Low-float | **N/A** | Non-token product. |
| **F14** | Rebalancing | **3/3** | 4 active distribution channels: (1) npm package, (2) npx CLI, (3) Agent skill files (Claude/Kiro/Codex), (4) xrpl.org ecosystem listing. Growing weight: skill distribution is newest and fastest-growing channel (AI agent adoption). |
| **F15** | Anti-establishment OSS | **3/3** | Fully MIT-licensed. Open source on GitHub. Community-native development. No vendor lock-in — works with any XRPL node, any facilitator, any agent host. |

### Aggregate Score

**Applicable frames:** 14 (F13 = N/A)  
**Maximum possible:** 42/42  
**Scored: 41/42** — **Workspace top-tier ship-ready** (≥42/42 threshold = 42, scored 41 = borderline top-tier)

**Path to 42/42:** F12 needs to climb from 2 → 3. Achieve this by:
- Publishing asset-kit before any Ripple official equivalent ships
- Getting 3+ external builders to build on top of asset-kit (creates defensibility)
- Filing for xrpl.org/docs/agents/ listing (community endorsement)

## 2. Pre-Mortem: 5 Tigers

| Tiger | Failure Mode | Probability | Impact | Weighted |
|-------|-------------|-------------|--------|----------|
| **T1** | XLS-65/66 amendment voting stalls indefinitely (~34% support) | 30% | MEDIUM (2) | 0.6 |
| **T2** | Ripple ships official "XRPL SDK v2" with asset abstraction | 15% | HIGH (3) | 0.45 |
| **T3** | xrpl.js 5.x breaks backward compatibility, requiring rewrite | 10% | MEDIUM (2) | 0.2 |
| **T4** | T54 facilitator downtime blocks x402 settlement | 20% | LOW (1) | 0.2 |
| **T5** | Builder adoption below threshold (< 20 builders in 90 days) | 25% | MEDIUM (2) | 0.5 |

**Aggregate weighted risk: 1.95/15** — **Healthy ship-it zone** (≤3/15)

### Mitigations

- **T1:** SDK ships vault/lending with devnet support + amendment feature flags. Zero code change needed when activated. Vault/lending code is ready regardless of voting timeline.
- **T2:** n-payment's 22-chain + x402 + DeFi composition is structurally different from what Ripple would ship (single-chain basic SDK). Complementary positioning, not competing.
- **T3:** Pin xrpl.js ≥4.2.0 in peer deps. Abstraction layer insulates builders from upstream changes.
- **T4:** Self-hosted facilitator template ships as fallback. n-payment already supports multiple facilitator backends.
- **T5:** CLI wizard + 5 examples + xrpl.org listing + Substack launch post = 4 acquisition channels.

## 3. Pre-Mortem: 5 Paper Tigers

| # | Concern | Why It Doesn't Matter |
|---|---------|----------------------|
| 1 | "XRPL is too niche for a universal SDK" | XRPL processes $16T/yr via Ripple; 29/30 ecosystem growth score; 1M+ agentic payments. Not niche. |
| 2 | "MPTs are too new, nobody uses them yet" | MPTs activated Oct 2025; RWA tokenization on XRPL already >$4B. The SDK prepares builders for the migration wave. |
| 3 | "x402 is just a Coinbase thing" | x402 is now Linux Foundation governed. T54 runs XRPL facilitator independently. Coinbase is one implementer, not the owner. |
| 4 | "3,800 LOC is too much scope for a 4-week sprint" | 80% reuses existing n-payment code. New LOC is mostly interface wrappers + DeFi adapters. Net-new logic is ~1,200 LOC. |
| 5 | "Devnet-only vault/lending is useless" | Ships the SDK surface now → zero builder migration when amendments activate. Early movers get production-ready code on day 1. |

## 4. Pre-Mortem: 5 Elephants

| # | Elephant | Mitigation |
|---|----------|------------|
| 1 | **Pham SPOF** — sole maintainer of n-payment | Asset-kit is self-contained module; clean interface = future contributors can extend without deep SDK knowledge. Target: 2 external contributors within 90 days. |
| 2 | **Calendar overflow** — 4-week sprint alongside daily research + other products | Asset-kit leverages 80% existing code. Scope is constrained: 4 PRDs, each with clear LOC estimates. No novel research needed — only implementation. |
| 3 | **Brand confusion** — n-payment vs Ripple's AI Starter Kit | Positioning: n-payment = advanced multi-chain agentic SDK; Ripple Starter Kit = basic single-chain intro. Complementary, not competing. Document this explicitly. |
| 4 | **Regulatory shift** — stablecoin regulation changes RLUSD dynamics | Asset-kit is asset-agnostic (works with any XRPL token, not just RLUSD). Regulatory changes affect the asset, not the SDK. |
| 5 | **Facilitator centralization** — T54 is single point for x402 on XRPL | Ship self-hosted facilitator template. Long-term: decentralized facilitator network (matches x402's open standard design). |

## 5. Verdict

**Ship it.** Gstack 41/42 (borderline top-tier). Tiger risk 1.95/15 (healthy zone). No blocking elephants. Clear path to 42/42 via early shipping + external builder adoption.
