# HyperMove iOS-concept deepening + error-handler PRD package (2026-07-08)

**Session type**: cross-product upgrade — HyperMove as core "iOS for AI agents" + Sentry/Sentinel error-handler integration + full PRD package
**Effort**: XL (deep market scan + iOS concept synthesis + error-handler analysis + Gstack review + full PRD package + implementation tasks + pre-mortem)
**Trigger**: user asked to (a) analyze all source code + latest context, (b) full market intelligence on web3 agentic + agent connectivity solutions → **target: upgrade HyperMove as core iOS concept**, (c) analyze error-handler skills (sentry-skill + sentinel skills) → apply to HyperMove, (d) Gstack review + full PRDs.

## The question this session answers

**How do we upgrade HyperMove from "make any web3 dApp agent-callable in 3 lines HTML" into the full iOS-for-AI-agents platform layer — with a Sentry-inspired error/observability layer + Sentinel-inspired safety policies + agentjacking defense — that OpenX (App Store) composes on top of?**

## The answer in one paragraph

**iOS provides 12 platform primitives (chain abstraction + app distribution + connectivity + payment + identity + notification + storage + security + observability + dev tools + runtime + update). HyperMove currently ships 6/12 in production** (chain abstraction via 27+ chains × n-payment; connectivity via WebMCP + `.well-known/webmcp.json`; payment via n-payment SDK; identity via ERC-8004 KYA + Phala TEE; security via policy engine + Phala; dev tools via `/portal` scaffolder). **The biggest single gap = observability layer** (Sentry-parallel). Q3 2026 market signals lock the timing: **WebMCP W3C Draft shipped Feb 2026 + Chrome 146 preview + MCP Apps SEP-1865 (Anthropic + OpenAI co-authored) + Sentry ships MCP monitoring + Anthropic uses Sentry across 600+ engineers + agentjacking attack class disclosed Jun 12 2026 (2388 orgs exposed via Sentry + MCP interactions)**. This session ships a **5-sub-PRD package** for HyperMove v2.0 "Platform Layer" — sprint Sep 1-30 at ~85h Pham time: PRD-HM1 error-handler-layer (Sentry-inspired; 24h) + PRD-HM2 agent-sentinel (safety + cost control; 18h) + PRD-HM3 observability dashboard in `/portal` (12h) + PRD-HM4 agentjacking defense (security hardening; 16h) + PRD-HM5 iOS-concept roadmap Q4-Q1 2027 (identity + notification + storage future; 15h). Aggregate Gstack **44/45** post-upgrade (workspace top-tier ship-ready; ties HyperMove Sprint 1 Aug 1 + OpenX PRD-U OAP v2 + Venice v0.27). Cross-product synergies: OpenX composes HyperMove-attested endpoints as premium tier; n-payment v0.30 marketplace federator gains observability primitives; XRPL + Stellar + GOAT institutional-anchor narrative sharpens with Sentry-parallel enterprise-grade observability.

## Files in this session

| # | File | Purpose | Lines |
|---|---|---|---|
| 0 | [`00-tldr.md`](./00-tldr.md) | 2-min TL;DR + top 10 asks + locked one-liner | ~150 |
| 1 | [`01-source-code-context.md`](./01-source-code-context.md) | HyperMove + n-payment source-grounded audit | ~180 |
| 2 | [`02-market-intelligence-agentic-connectivity.md`](./02-market-intelligence-agentic-connectivity.md) | Q3 2026 full market scan: WebMCP + MCP Apps + Chrome 146 + competitor landscape | ~250 |
| 3 | [`03-ios-concept-deepening.md`](./03-ios-concept-deepening.md) | Apple iOS 12-primitive reference model + HyperMove gap map + target-state design | ~220 |
| 4 | [`04-error-handler-skills-analysis.md`](./04-error-handler-skills-analysis.md) | Sentry + Sentinel + agentjacking + Anthropic Skills patterns → HyperMove integration | ~200 |
| 5 | [`05-gstack-review.md`](./05-gstack-review.md) | Gstack 15-frame scoring: current 38/42 → target 44/45 | ~140 |
| 6 | [`06-prd-package-master.md`](./06-prd-package-master.md) | Master PRD + 5 sub-PRDs (HM1-HM5) | ~350 |
| 7 | [`07-implementation-tasks.md`](./07-implementation-tasks.md) | ~48 bite-sized tasks + Sep 1-30 sprint calendar | ~200 |
| 8 | [`08-pre-mortem-and-self-review.md`](./08-pre-mortem-and-self-review.md) | 5 Tigers + 5 Paper Tigers + 5 Elephants + ship-gate | ~150 |

**Total**: 9 files (~1,840 lines) at `research/hypermove/2026-07-08-ios-concept-error-handler-prds/`

## Cross-references

- **Source scan**: `/Users/phamdat/hypermove/hypermove-app/` (Next.js 14; scanner.ts 28.5KB + services/llm/server.ts 39.4KB + agent.ts 4.2KB + registry.ts 6.2KB; `.well-known/webmcp.json` already published)
- **n-payment SDK**: `/Users/phamdat/payment/n-payment/` v0.29.1 (27 chains × 14 protocols × 5 stablecoin rails; agent SDK; OWS multichain wallet)
- **Prior HyperMove sessions**:
  - [`../2026-06-24-deep-research-and-prd-package/`](../2026-06-24-deep-research-and-prd-package/) — 4-sprint Jul 1-30 plan (S1 landing + S2 live-agent demo + S3 Mode B hosted-proxy + S4 GA + Substack #17)
  - [`../2026-06-27-hypermove-webmcp-npayment-share-post.md`](../2026-06-27-hypermove-webmcp-npayment-share-post.md) — HyperMove × WebMCP × n-payment shareable post
  - [`../2026-07-06-custom-mcp-integration/`](../2026-07-06-custom-mcp-integration/) — MCP Apps SEP-1865 + 3-week custom MCP integration sprint Jul 13-Aug 3
- **Prior workspace context**:
  - [`../../cross-product/2026-07-08-goat-stellar-openx-hypermove-synthesis.md`](../../cross-product/2026-07-08-goat-stellar-openx-hypermove-synthesis.md) — Wed Jul 8 GOAT + Stellar → OpenX + HyperMove synthesis
  - [`../../cross-product/2026-06-24-stabled-up-38-stablecoin-agentic-ecommerce-1000-usd-24h.md`](../../cross-product/2026-06-24-stabled-up-38-stablecoin-agentic-ecommerce-1000-usd-24h.md) — Jess Hogan/WalletConnect + $6B/wk stablecoin volume validation
  - [`../../cross-product/2026-06-30-hypermove-npayment-top1-agentic-payment/`](../../cross-product/2026-06-30-hypermove-npayment-top1-agentic-payment/) — Top-1 web3 agentic payment thesis (Stripe of Web3 for empty quadrant)

## Locked sentence

*"Apple iOS provides 12 platform primitives — chain-abstraction, app-distribution, connectivity, payment, identity, notification, storage, security, observability, dev-tools, runtime, update. HyperMove currently ships 6/12 in production (chain-abstraction + connectivity + payment + identity + security + dev-tools). This session identifies observability as the biggest single gap and ships a full 5-sub-PRD package to close it (HM1 error-handler + HM2 sentinel + HM3 dashboard + HM4 agentjacking defense + HM5 iOS roadmap). Sprint Sep 1-30 at ~85h Pham time. Gstack 38/42 → 44/45 (+6 points, +14% improvement) — biggest single upgrade to HyperMove's iOS-parallel status since Sprint 1 launch. Enables 3 cross-product moves: (1) OpenX composes HyperMove-attested endpoints as premium 'observability-grade' tier; (2) n-payment v0.30 federator publishes health-scored endpoints; (3) XRPL/Stellar/GOAT institutional-anchor narrative gains enterprise-grade Sentry-parallel telemetry. Ships full PRD package Wed Jul 8; sprint kickoff Sep 1 (post-Sprint 1 launch Aug 1 + OpenX PRD-U ship Aug 29)."*
