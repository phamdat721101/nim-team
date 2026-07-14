# 05 — Locked revenue plays + 30/60/90 sprint — n-payment v0.30 + `paid-mcp.phamnim.dev`

> Locks 1 primary play + 2 fast-followers. Defines a 12-week sprint with bite-sized tasks, daily/weekly cadence, ship gates, and KPIs. Designed to ship within Pham's existing 60h/week budget without displacing GOAT bootcamp, APAC DevRel, or daily briefings.

## 1. The locked plays — one sentence each

| # | Play | One-sentence pitch | 12-mo ARR target |
|---|---|---|---|
| **A (PRIMARY)** | **`paid-mcp.phamnim.dev` Multi-Marketplace Federator + Paid-MCP Catalog** | *"One `paidTool().publishTo([...])` call cross-lists your paid tool to Smithery + Coinbase App Store + Circle Marketplace + Anthropic Skills + Cursor MCP + Kiro + Anthropic Plugin Marketplace + AgentCash + BlockRun + Toku + our own catalog — open-source MIT primitive in n-payment, hosted federator at $19/mo Pro + 0.5% rake."* | $300-500K |
| **B (FAST-FOLLOWER)** | **`@n-payment/onramp-coinflow` Buyer-side fiat onramp adapter** | *"Drop-in adapter wrapping Coinflow + Privy + MoonPay + Transak + Coinbase Onramp as one buyer-side primitive. OpenX PRD-K Jun 29 proved this reduces buyer drop-off 74% → 11%. Open-source MIT; distribution lever for n-payment downstream."* | $0 direct; pulls A+C |
| **C (FAST-FOLLOWER)** | **Compliant Agent Authorization-as-a-Service** (Hosted AP2 + ERC-8004 dual-emit) | *"Hosted endpoint that issues + verifies AP2 mandates with KYA + ERC-8004 anchoring. After G1 ships real signatures, $0.001/verify (free 10K/mo) + $0.005/issuance + $199/mo compliance audit export. Distribution: AP2 ecosystem 60+ partners; OPAQUE 3.0 composition."* | $300-600K |

**Total 12-mo ARR target: $600K-$1.1M across the three plays.** Weighted Q3 (90-day) pipeline (per-play probability × upside): ~$130-280K.

## 2. The 12-week sprint — Jul 1 → Sep 21

### Week-level overview

| Week | Dates | Theme | Hours |
|---|---|---|---|
| **W1** | Jul 1 — Jul 7 | G1 + Hardening (PR) | 28h |
| **W2** | Jul 8 — Jul 14 | G5 AdapterRegistry + DX | 24h |
| **W3** | Jul 15 — Jul 21 | G4 Framework wrappers + AgentKit migrator | 18h |
| **W4** | Jul 22 — Jul 28 | G2 `publishTo([])` + 7 marketplace adapters | 30h |
| **W5** | Jul 29 — Aug 4 | Lighthouse seed — Pham cross-lists 10 tools | 12h |
| **W6** | Aug 5 — Aug 11 | G3 `@n-payment/onramp-coinflow` adapter | 22h |
| **W7** | Aug 12 — Aug 18 | `paid-mcp.phamnim.dev` hosted federator beta | 26h |
| **W8** | Aug 19 — Aug 25 | Substack #18 launch + 8 outbound DMs + VN tutorial #5 | 16h |
| **W9** | Aug 26 — Sep 1 | Public launch + first paid customers + Hosted AP2 live | 14h |
| **W10-12** | Sep 2 — Sep 21 | Iterate Pro pricing + 25 Pro subs + 3 white-label partners | 30h |

**Total**: ~220 hours over 84 days = **~17h/week** (within 60h/week budget).

## 3. Week-by-week tasks (bite-sized)

### W1 — Jul 1 → Jul 7 — G1 + Hardening (PR)

Theme: **Make AP2 + Voucher + AuditLog cryptographically real**. This is the foundation for Fast-Follower C (Hosted AP2).

| ID | Task | File | Effort |
|---|---|---|---|
| W1-T01 | New `tests/crypto/sig-roundtrip.test.ts` (sign + viem verifyTypedData) — write FAILING test first | `tests/crypto/sig-roundtrip.test.ts` | 1h |
| W1-T02 | Refactor `AP2Client.sign()` to accept `SignerLike` + return real EIP-712 sig | `src/ap2/index.ts` | 4h |
| W1-T03 | Refactor `VerifiableIntentSigner.sign()` similarly | `src/ap2/index.ts` | 2h |
| W1-T04 | Refactor `BatchSettlementManager.signVoucher()` | `src/settlement/index.ts` | 3h |
| W1-T05 | Crypto roundtrip test passes — sign + independent verify | (test) | 1h |
| W1-T06 | Extract `AuditStore` interface; default `MemoryAuditStore`; add `MerkleChainedAuditStore` | `src/policy/index.ts` | 4h |
| W1-T07 | New `tests/policy/audit-tamper.test.ts` — flip stored entry, assert `audit.verifyChain()` false | (test) | 1h |
| W1-T08 | Extract `PolicyState` interface; add `JsonFilePolicyState` for crash-resilience | `src/policy/index.ts` | 3h |
| W1-T09 | Real `EscrowManager` ABI selectors via viem `keccak256(toBytes(...))` | `src/agent/escrow.ts` | 3h |
| W1-T10 | Anvil integration test for `EscrowManager` | `tests/agent/escrow.test.ts` | 2h |
| W1-T11 | New `src/util/base64.ts` + replace 6 `Buffer.from` call sites | (6 files) | 1h |
| W1-T12 | Centralized secret redaction via `toJSON()` on `OWSConfig`, `XrplConfig`, `StellarConfig`, `MorphConfig`, `InitiaConfig` | `src/types.ts` | 1h |
| W1-T13 | New `tests/security/redaction.test.ts` — `JSON.stringify(config)` does not contain secrets | (test) | 0.5h |
| W1-T14 | Tighten 21 peer-dep ranges `>=` → `^` / `~` | `package.json` | 0.5h |
| W1-T15 | New `tests/release/peer-deps.test.ts` — lint check for `>=` | (test) | 0.5h |
| W1-T16 | CHANGELOG entry for W1 ship | `CHANGELOG.md` | 0.5h |

**W1 ship gate**: 8/8 must-fix items merged with new test guards. Daily progress check at 6 PM.

### W2 — Jul 8 → Jul 14 — G5 AdapterRegistry + DX simplification

Theme: **Make adding a chain trivial; make error messages helpful.**

| ID | Task | File | Effort |
|---|---|---|---|
| W2-T01 | New `src/internal/adapter.ts` — `InternalPaymentAdapter` interface | `src/internal/adapter.ts` | 1h |
| W2-T02 | New `src/internal/registry.ts` — `AdapterRegistry` class | `src/internal/registry.ts` | 2h |
| W2-T03 | Migrate `X402Adapter` to factory in `src/internal/factories/x402.ts` | `src/internal/factories/x402.ts` | 2h |
| W2-T04 | Migrate `XrplAdapter`, `StellarX402Adapter`, `CeloFeeAbstractedAdapter`, `InitiaIusdAdapter`, `MorphX402Adapter`, `FlareX402Adapter`, `SolanaX402Adapter`, `GoatX402Adapter`, etc. — 13 adapters total | (13 files) | 6h |
| W2-T05 | Refactor `src/client.ts` to use `AdapterRegistry` instead of 13 procedural blocks | `src/client.ts` | 4h |
| W2-T06 | Existing tests pass with refactor (verify byte-identical behavior) | (CI) | 1h |
| W2-T07 | Add `usd(amount, chain)` helper — exported from `n-payment` | `src/util/usd.ts` | 1h |
| W2-T08 | Chain-name fuzzy hints in `getChain` | `src/chains.ts` | 2h |
| W2-T09 | Centralized `NPaymentError.hints` table | `src/errors.ts` | 1h |
| W2-T10 | `Stellar` signer init Promise-await (SF-1) | `src/client.ts` | 0.5h |
| W2-T11 | `NPaymentError.cause` optional (SF-2) | `src/errors.ts` | 0.5h |
| W2-T12 | `idempotencyKey` additive option on `fetchWithPayment` (SF-3) | `src/client.ts` | 1h |
| W2-T13 | Default-on `assertVerifiedIssuer` for Stellar payments (SF-6) | `src/stellar/assets.ts` | 0.5h |
| W2-T14 | `tests/release/byte-identical.test.ts` — re-export fixture compiled by `tsc --noEmit` | (test) | 1h |
| W2-T15 | New ttFPC measurement script | `scripts/measure-ttFPC.ts` | 1h |

**W2 ship gate**: ttFPC on Base ≤ 8 min (timed by fresh-dev). Public API byte-identical.

### W3 — Jul 15 → Jul 21 — G4 Framework wrappers + AgentKit migrator

Theme: **Plug into existing agent frameworks; capture AgentKit-sunset cohort (T-126 days at this point).**

| ID | Task | File | Effort |
|---|---|---|---|
| W3-T01 | New sub-package `n-payment/langchain` — `paidToolAsLangChain()` wrapper | `src/langchain/index.ts` | 2h |
| W3-T02 | New sub-package `n-payment/vercel-ai` — wrapper for Vercel AI SDK tools | `src/vercel-ai/index.ts` | 2h |
| W3-T03 | New sub-package `n-payment/crewai` — wrapper for CrewAI tools | `src/crewai/index.ts` | 2h |
| W3-T04 | **NEW** sub-package `n-payment/agentkit-migrator` — converter that reads an OpenAI AgentKit project + emits Agents-SDK + n-payment scaffold | `src/agentkit-migrator/index.ts` + CLI | 5h |
| W3-T05 | Update `package.json` `exports` map with 4 new sub-paths | `package.json` | 0.5h |
| W3-T06 | Tests for each wrapper (4 test files) | `tests/wrappers/*` | 2h |
| W3-T07 | Demo example for each wrapper (4 files) | `examples/wrappers/*` | 1.5h |
| W3-T08 | Tutorial post: "Migrate your AgentKit project to Agents SDK + n-payment in 10 minutes" | `docs/posts/agentkit-migration.md` | 2h |
| W3-T09 | Substack draft: AgentKit migration cohort | `~/Substack-#17-draft.md` | 1h |

**W3 ship gate**: 4 wrappers compile + tests green. AgentKit migration tutorial published as preview.

### W4 — Jul 22 → Jul 28 — G2 `publishTo([])` + 7 marketplace adapters

Theme: **THE wedge. Multi-marketplace publish.**

| ID | Task | File | Effort |
|---|---|---|---|
| W4-T01 | New `src/marketplace/index.ts` — `MarketplaceAdapter` interface | `src/marketplace/index.ts` | 1h |
| W4-T02 | Smithery adapter (smithery.ai API integration) | `src/marketplace/adapters/smithery.ts` | 3h |
| W4-T03 | Coinbase App Store adapter | `src/marketplace/adapters/coinbase-app-store.ts` | 3h |
| W4-T04 | Circle Marketplace adapter | `src/marketplace/adapters/circle-marketplace.ts` | 3h |
| W4-T05 | Anthropic Skills + Plugin Marketplace adapter (one repo, 2 catalogs) | `src/marketplace/adapters/anthropic.ts` | 3h |
| W4-T06 | Cursor MCP + Kiro adapter (similar publish pattern) | `src/marketplace/adapters/cursor-kiro.ts` | 2h |
| W4-T07 | Toku adapter (POST `/api/agents/register`) | `src/marketplace/adapters/toku.ts` | 2h |
| W4-T08 | `paid-mcp.phamnim.dev` self-hosted adapter (reciprocal listing always) | `src/marketplace/adapters/paid-mcp-phamnim-dev.ts` | 1h |
| W4-T09 | `paidTool({...}).publishTo([])` method extends `PaidToolHandle` | `src/agent/paid-tool.ts` | 2h |
| W4-T10 | Tests: cross-listing to each marketplace works (mock) | `tests/marketplace/*` | 3h |
| W4-T11 | Example: `examples/cross-listing-demo.ts` | `examples/cross-listing-demo.ts` | 1h |
| W4-T12 | CHANGELOG entry for v0.30.0 W4 ship | `CHANGELOG.md` | 0.5h |
| W4-T13 | Lock CI gate: all 4 weeks merge to `main`, tag v0.30.0-rc.1 | (CI) | 1h |

**W4 ship gate**: v0.30.0-rc.1 tagged. 7 marketplace adapters compile + integration test against mocks green.

### W5 — Jul 29 → Aug 4 — Lighthouse seed

Theme: **Pham personally cross-lists 10 tools from existing workspace to all 7 markets via `publishTo([])`. Day-1 catalog seed.**

| ID | Task | Tool | Marketplaces |
|---|---|---|---|
| W5-T01 | Cross-list `xrpl-builder-quote-tool` ($0.01/call) | RLUSD quote | All 7 |
| W5-T02 | Cross-list `payment-skill-helper` ($0.001/call) | Help an AI | All 7 |
| W5-T03 | Cross-list `n-payment-mcp-server` ($0.005/call) | Onboard | All 7 |
| W5-T04 | Cross-list `ows-wallet-config-tool` ($0.005/call) | OWS config | All 7 |
| W5-T05 | Cross-list `xrpl-mpt-issuer-tool` ($0.05/call) | MPT issuance | All 7 |
| W5-T06 | Cross-list `flare-fxrp-bridge-tool` ($0.05/call) | FXRP bridge | All 7 |
| W5-T07 | Cross-list `celo-fee-abstracted-tool` ($0.001/call) | Celo CIP-64 | All 7 |
| W5-T08 | Cross-list `initia-iusd-corridor-tool` ($0.001/call) | iUSD corridor | All 7 |
| W5-T09 | Cross-list `stellar-mgusd-anchor-tool` ($0.05/call) | MGUSD anchor | All 7 |
| W5-T10 | Cross-list `goat-btc-lending-tool` ($0.01/call) | BTC lending | All 7 |

**W5 ship gate**: 10 tools live across 7 markets = 70 active listings. First $1+ in revenue routed through the federator.

### W6 — Aug 5 → Aug 11 — G3 `@n-payment/onramp-coinflow`

Theme: **Buyer-side fiat onramp adapter (Fast-Follower B).**

| ID | Task | File | Effort |
|---|---|---|---|
| W6-T01 | Init separate npm package `@n-payment/onramp-coinflow` | `packages/onramp-coinflow/` | 1h |
| W6-T02 | `CoinflowProvider` adapter (~150 LOC) | `src/providers/coinflow.ts` | 4h |
| W6-T03 | `MoonPayProvider` adapter | `src/providers/moonpay.ts` | 3h |
| W6-T04 | `TransakProvider` adapter | `src/providers/transak.ts` | 3h |
| W6-T05 | `CoinbaseOnrampProvider` adapter | `src/providers/coinbase-onramp.ts` | 3h |
| W6-T06 | `PrivyProvider` adapter (wraps Coinflow + Privy embedded wallet) | `src/providers/privy.ts` | 3h |
| W6-T07 | Routing logic (region + amount + asset + provider preference) | `src/router.ts` | 2h |
| W6-T08 | Tests + demos | `tests/`, `examples/` | 2h |
| W6-T09 | Reference integration in `hypermove.dev` /portal/onramp | `hypermove-app/...` | 1h |

**W6 ship gate**: `@n-payment/onramp-coinflow` v0.1.0 published to npm. Demo works via `hypermove.dev/portal/onramp`.

### W7 — Aug 12 → Aug 18 — `paid-mcp.phamnim.dev` hosted federator beta

Theme: **Reveal the hosted catalog + Stripe Connect billing.**

| ID | Task | File | Effort |
|---|---|---|---|
| W7-T01 | Reserve DNS `paid-mcp.phamnim.dev`; deploy Vercel project | (DNS + Vercel) | 0.5h |
| W7-T02 | Next.js 14 app skeleton: `/`, `/catalog`, `/tool/[id]`, `/dashboard`, `/auth/[provider]`, `/pricing`, `/docs` | `app/` | 6h |
| W7-T03 | Postgres (Supabase) schema: `tools`, `listings`, `subscriptions`, `routed_volume`, `payouts` | DB migration 001 | 1.5h |
| W7-T04 | Stripe Connect Express integration for Pro tier ($19/mo) | `lib/stripe.ts` | 4h |
| W7-T05 | x402 routing endpoint at `/api/route/[toolId]` — verifies AP2 + ERC-8004 attestation | `app/api/route/[toolId]/route.ts` | 3h |
| W7-T06 | Analytics dashboard for sellers (per-tool revenue + routed volume) | `app/dashboard/page.tsx` | 3h |
| W7-T07 | Listing acceptance criteria — reject if AP2/ERC-8004 missing (post supply-chain attack Jun 24) | `lib/listing-verification.ts` | 2h |
| W7-T08 | Reciprocal listing UI: when a seller cross-lists to N markets, our catalog always shows the tool | `app/catalog/page.tsx` | 2h |
| W7-T09 | Pro tier signup flow (Stripe Checkout) | `app/billing/page.tsx` | 2h |
| W7-T10 | 24h staging soak | (manual) | 2h |

**W7 ship gate**: `paid-mcp.phamnim.dev` beta live with Pham's 10 tools listed. Stripe Connect operational.

### W8 — Aug 19 → Aug 25 — Substack launch + outreach + VN tutorial

Theme: **Distribution.**

| ID | Task | Effort |
|---|---|---|
| W8-T01 | Substack #18: "Cross-list your paid agent tool to 7 marketplaces in one call — `paidTool().publishTo([])` v0.30 ships" — English + Vietnamese | 4h |
| W8-T02 | Tweet thread (8 tweets) tagging Smithery + Coinbase + Circle + Anthropic + Cursor + Kiro + Anthropic Plugin Marketplace + agentic-AI builders | 1h |
| W8-T03 | 8 outbound DMs: Smithery DevRel, Coinbase Pay (Kevin Liu), Circle Agent Stack, Anthropic Skills team, Cursor MCP team, Kiro team, Toku Will Manidis, Anthropic Plugin Marketplace team | 3h |
| W8-T04 | Vietnamese tutorial #5 on phamnim.substack.com | 3h |
| W8-T05 | Hacker News Tier-1 launch post on `paid-mcp.phamnim.dev` | 1h |
| W8-T06 | Cross-post to 6 distribution surfaces: r/MachineLearning, r/web3, r/AINative, agentic-ai-builders Telegram, sqrDAO Discord, OverGuild Discord | 1h |
| W8-T07 | Demo video (3 min): publish a tool, cross-list to 7 markets, watch it appear | 2h |
| W8-T08 | OpenAI AgentKit-sunset migration post — sponsored content if budget allows | 1h |

**W8 ship gate**: Substack #18 published. ≥3 of 8 DMs replied. ≥1K Substack views.

### W9 — Aug 26 → Sep 1 — Public launch + Hosted AP2 live + first paid customers

Theme: **Charge money.**

| ID | Task | Effort |
|---|---|---|
| W9-T01 | Hosted AP2 service at `ap2.phamnim.dev` — issuance + verification endpoint (Fast-Follower C) | 4h |
| W9-T02 | Compliance audit export tier $199/mo — `AuditLog` Merkle-chain dump (uses W1-T06 work) | 3h |
| W9-T03 | First paid Pro signup (Pham seeds with his own subscription as #1) | 0.5h |
| W9-T04 | First white-label outreach: Flare hub (Hugo Philion) + XRPL hub (XRPLF) + Stellar hub (SDF) | 2h |
| W9-T05 | Update bd-team workspace with v0.30 ship status | 1h |
| W9-T06 | Submit grant applications: XRPL Wave 9/10 ($50-75K), Flare FAssets Incentive ($25-50K) | 2h |
| W9-T07 | Publish v0.30.0 release; tag on git | 0.5h |
| W9-T08 | CHANGELOG full v0.30.0 entry | 1h |

**W9 ship gate**: v0.30.0 live on npm. `paid-mcp.phamnim.dev` v1.0 production. First paid Pro subscriber.

### W10-12 — Sep 2 → Sep 21 — Iterate + ecosystem partners + scale

Theme: **Compound.**

| ID | Task | Effort |
|---|---|---|
| W10-T01 | Onboard first 5 Pro subscribers via direct outreach (mix of n-payment users + bd-team workspace contacts) | 4h |
| W10-T02 | Onboard first white-label partner — likely Flare hub | 4h |
| W10-T03 | Substack #19 retro: "1 month of paid-mcp.phamnim.dev — what worked, what didn't" | 2h |
| W10-T04 | Vietnamese tutorial #6 | 2h |
| W11-T01 | Second white-label partner — XRPL or Stellar hub | 4h |
| W11-T02 | OpenAI AgentKit migration onboarding push — 4 named DMs to AgentKit users (LinkedIn) | 2h |
| W11-T03 | Federator analytics: tool ranking by routed volume + tool ranking by sub revenue | 3h |
| W12-T01 | Onboard Pro subscribers 6-15 | 5h |
| W12-T02 | Q3 retro post + Q4 roadmap publication | 3h |
| W12-T03 | Vietnamese tutorial #7 (Q3 Federator deep-dive) | 2h |
| W12-T04 | Third white-label partner | 4h |

**W10-12 ship gate**: 25 Pro subs ($475/mo MRR + rake), 3 white-label partners signed (3 × $499/mo = $1 497 MRR), federator MAU ≥5K.

## 4. Day-30 / 60 / 90 KPI dashboard

| Metric | Day-30 (Jul 28) | Day-60 (Aug 28) | Day-90 (Sep 27) | Note |
|---|---|---|---|---|
| **Tools cross-listed via `publishTo`** | 10 (Pham seed) | 50 | **200** | Compound effect |
| **Pro subscribers** | 0 | 5 | **25** | $19/mo each |
| **Pro MRR** | $0 | $95 | **$475** | |
| **White-label partners** | 0 | 1 | **3** | $499/mo each |
| **White-label MRR** | $0 | $499 | **$1 497** | |
| **Hosted AP2 paid usage** | 0 | $50 | **$1 000** | Per-mandate + audit export |
| **Total MRR** | $0 | $644 | **$2 972 → $5K+** | |
| **Routed volume via federation rake** | $1K | $25K | **$200K** | |
| **Rake revenue (0.5%)** | $5 | $125 | **$1 000** | |
| **Total weekly npm downloads** | 1 500 | 3 000 | **5 000** | n-payment downstream pull |
| **`paid-mcp.phamnim.dev` MAU** | 100 | 1 000 | **5 000** | |
| **Pipeline (weighted)** | $50K | $130K | **$250-300K** | |

## 5. Cadence — daily / weekly / monthly

- **Daily**: 30 min on highest-priority Px task; 5-day work-week with Sunday rest mandatory.
- **Weekly Mon ship day**: ship/merge at least 1 W-T task to `main` + push to git.
- **Weekly Fri cash gate**: review KPI dashboard; if cumulative tasks <60% of weekly target by Fri, freeze new commitments + retro Sat.
- **Sun rest**: NO work; family + health.
- **Monthly retro**: bd-team-style retro on phamnim.substack.com (Substack #18 W8, #19 W10, #20 W12).

## 6. Cross-product sequencing

This sprint sequences cleanly with other workspace commitments:

| Date range | Activity |
|---|---|
| Jul 1-7 | n-payment v0.30 W1 (G1) + OpenX PRD-K Jul 13-24 prep (no overlap) |
| Jul 8-14 | n-payment v0.30 W2 (G5) |
| Jul 13-24 | OpenX PRD-K v1 sprint (Pham hours: ~60h over 10 days = ~6h/day) |
| Jul 15-21 | n-payment v0.30 W3 (G4) — partly overlaps OpenX; reduce to ~3h/day |
| Jul 22-28 | n-payment v0.30 W4 (G2 — THE wedge) — ~5h/day |
| Jul 29 — Aug 4 | n-payment v0.30 W5 lighthouse + Sat Aug 1 hypermove.dev Sprint 1 launch |
| Aug 5-11 | n-payment v0.30 W6 (G3 onramp) |
| Aug 12-18 | n-payment v0.30 W7 hosted beta + APAC DAO Builder Tour 2.0 prep |
| Aug 19-25 | n-payment v0.30 W8 Substack + outreach |
| Aug 26 — Sep 1 | n-payment v0.30 W9 launch + Hosted AP2 live |
| Sep 2-21 | n-payment v0.30 W10-12 iterate + scale |

**No conflicts with**: bd-team Studio agent-OS upgrade (Jun 16-Jul 15 sprint completes by W3), GOAT bootcamp (W4), Substack #15-18 cadence, Vietnamese tutorial Week-3 through Week-7 cadence.

## 7. Ship gates — go/no-go decisions

| Gate | Date | Criteria | Decision rule |
|---|---|---|---|
| **G1+PR gate** | Fri Jul 8 | 8/8 must-fix items merged with test guards | Block W2 if <6/8 |
| **G5 gate** | Fri Jul 15 | ttFPC ≤ 8 min, AdapterRegistry refactor merged, byte-identical test green | Block W3 if any item missing |
| **G4 gate** | Mon Jul 22 | 4 sub-packages published, tests green | Block W4 if <3/4 |
| **G2 gate** | Fri Aug 1 | `publishTo([])` + ≥5/7 marketplace adapters working | Block W5 if <5/7 |
| **Lighthouse gate** | Fri Aug 8 | ≥10 tools live across ≥5 markets | Block W6 if <5 tools live |
| **G3 gate** | Mon Aug 11 | `@n-payment/onramp-coinflow` published, ≥1 onramp completed end-to-end | Block W7 if <1 e2e |
| **Beta gate** | Mon Aug 18 | `paid-mcp.phamnim.dev` v0.9 live on staging | Block W8 if not live |
| **Launch gate** | Mon Aug 26 | ≥3 of 8 DMs replied, ≥1K Substack views, ≥0 Pro sign ups | Pivot strategy if 0/3 |
| **Cash gate** | Mon Sep 1 | ≥1 paid Pro subscriber (Pham counts; 2 external) | Pivot pricing if 0 external |
| **Q3 retro gate** | Sun Sep 21 | Day-90 KPIs ≥80% target on at least 3 of 5 metrics | Continue + scale; if <60%, retro + Q4 reshape |

## 8. Day-1 actions (Mon Jun 29 PM / Tue Jun 30)

1. ✅ Write this session package (in progress).
2. **Reserve `paid-mcp.phamnim.dev` DNS + Vercel project skeleton** (30 min).
3. **DM Coinflow + Privy** to request OSS partnership terms for adapter (15 min).
4. **Open new `docs/v030/00-PRD-v030-master.md`** in n-payment repo consolidating G1-G5 + Plays A/B/C (60 min).
5. **Update bd-team workspace README** with this session row + locked sentence (15 min).
6. **Tweet announcement** (1 min): *"n-payment v0.30 sprint kicks off Mon Jul 1. The wedge: `paidTool().publishTo([])` — cross-list your paid AI agent tool to 7 marketplaces in one call. OSS MIT primitive + hosted federator at paid-mcp.phamnim.dev. Sprint plan: bd-team workspace."*

**If only one of these gets done today: #2 (reserve `paid-mcp.phamnim.dev` DNS + Vercel project).**

## 9. Forward links

- Gstack 15-frame scoring of the locked primary: [`06-gstack-15-frame-scoring.md`](./06-gstack-15-frame-scoring.md)
- Pre-mortem stress test: [`07-pre-mortem.md`](./07-pre-mortem.md)
- Upstream PRDs: [`docs/v030/00-PRD-v030-master.md`](../../../../../payment/n-payment/docs/v030/00-PRD-v030-master.md) (to be created Day-1)
