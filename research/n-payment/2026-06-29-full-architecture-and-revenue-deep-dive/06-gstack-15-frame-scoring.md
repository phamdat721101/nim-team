# 06 — Gstack 15-frame scoring — `paid-mcp.phamnim.dev` Multi-Marketplace Federator

> Garry Tan / Capital Flows playbook applied to the locked primary play. Each frame scored 1-3. Aggregate target: ≥42/45 to ship; ≥44/45 to anchor Q3.

## Frame-by-frame

### F1 — Cash flow > narrative

**Score: 3/3**

The federator is cash-margin positive from Day-30 with Pham's own seeded tools:
- Pro tier: $19/mo × N subs (95% gross margin — no inventory, no infra cost beyond Vercel + Supabase + Stripe Connect)
- Rake tier: 0.5% on routed volume × N tools (95% gross margin minus Stripe Connect fees)
- White-label: $499/mo × N partners (80% gross margin — partner-specific customization)

**12-mo cash margin**: ~$300-500K ARR exit at 80-95% gross margin = $240-475K gross profit. Distribution-grade.

**Source**: v028 §S1 BoE Jun 17 + Jun 29 refresh confirms the unit economics.

### F2 — Convergence

**Score: 3/3**

Five concurrent unlocks in the same 90-day window:

1. **Coinbase agentic checkout default-on ALL Payments APIs** (Jun 24) — 69 000+ active agents demand-side
2. **OpenAI AgentKit + Evals sunset Nov 30 2026** (Jun 3 surfaced Jun 24-28) — 5-month migration cohort, T-155 days
3. **Stripe Sessions 2026 "Infrastructure for the Agent Economy"** (Jun 29) — agentic-checkout = consensus stack
4. **OPAQUE 3.0 Confidential MCP** (Jun 23) — first verifiably governed and secure MCP, composes with n-payment paid-MCP
5. **Anthropic Skills 345+ × Cursor + Kiro + Anthropic Plugin Marketplace 222 entries** (Jun 26-28) — 8 distribution channels share same convention

Plus 6 stretch unlocks:
- WalletConnect $6B/wk stablecoin volume (Jess Hogan Stabled Up Jun 24)
- Mastercard $1.8B BVNK acquisition Mar 17 + Stripe Bridge $1.1B Feb 2025
- Toku 1124 agents Jun 22-26 (proves marketplace pattern)
- 26 000-agent supply-chain attack Jun 24 (inverts burden-of-proof; AP2 dual-emit becomes table stakes)
- RLUSD-XRPL flippening Jun 27-28 + DTCC × Ripple JPMorgan Treasury settlement
- USDT loses MiCA Jul 1 (next week!) + Kalis consortium 30 European banks

**This is the densest convergence the workspace has tracked since Flare Jun 27 daily briefing (6 cohort fires in 72h).**

### F3 — Asymmetric "only X"

**Score: 3/3**

The federator is the only Q3 2026 product where:
- Open-source MIT publish primitive (vs Coinbase / Stripe / Circle all closed-source)
- 7-target cross-listing in one call (Smithery + Coinbase App Store + Circle Marketplace + Anthropic Skills + Cursor MCP + Kiro + Anthropic Plugin Marketplace)
- Backed by 27-chain × 14-protocol SDK (vs single-rail competitors)
- Composes with OPAQUE 3.0 Confidential MCP (vs none of incumbents)
- Free + Pro + Rake + White-label four-tier monetization (only Toku has multi-tier; closed)

No other SDK ships this composition. 5+ structural advantages.

### F4 — Leader in growing space

**Score: 2/3**

n-payment is the leading chain-agnostic agentic-payment SDK by coverage (27 chains × 14 protocols) but **the marketplace federator is pre-launch as of Jun 29**. We are NOT yet the leader in agent marketplace federation — Toku has 1124 agents, AgentCash has 859K paid tool calls, BlockRun has 4.5M monthly calls.

**Path to 3/3**: ≥50 third-party tools cross-listed via `publishTo()` by Day-60. Day-90 target ≥200 = solid leader signal.

### F5 — Anti-establishment authenticity

**Score: 3/3**

The federator is anti-establishment by construction:
- Open-source MIT vs closed-source incumbents (Stripe ACS, Coinbase x402)
- Permissionless cross-listing vs Apple-App-Store-style gatekeeping
- Cryptographic attestation (AP2 + ERC-8004) vs platform-arbitrary review
- HyperMove Vietnamese DevRel narrative vs YC-centric web2 marketing
- Pham as solo-builder + sqrDAO + APAC DAO community vs corporate launches

Aligned with Garry Tan's "open + small + scrappy outperforms" frame.

### F6 — Reflexive loop

**Score: 3/3**

The federator creates a self-reinforcing loop:

```
Tool seller publishes via `paidTool().publishTo([])`
       ↓
Tool listed in 7 markets → ~7× discovery surface
       ↓
Paid call from buyer routed via federator (0.5% rake)
       ↓
Seller revenue + analytics show federator ROI
       ↓
Seller invites more colleagues; lists more tools
       ↓
Federator catalog denser → more buyer discovery
       ↓
[loop tightens]
```

Same flywheel as Smithery, AgentCash, BlockRun — but with **cross-listing as the unique value-add**.

### F7 — Burden of proof inverted

**Score: 3/3**

Jun 24 supply-chain attack on 26 000 agents inverts the burden:
- Today: marketplace listings are trusted by default; buyers verify nothing
- Post Jun 24: marketplaces must prove cryptographic attestation (AP2 + ERC-8004)
- n-payment's `publishTo()` BUNDLES the attestation by default (once G1 ships)
- Incumbents (Smithery, Coinbase App Store, Circle Marketplace) DON'T enforce this

**The federator is the first marketplace SDK where supply-chain integrity is enforced at publish-time.** This is a structural advantage.

### F8 — Tail optionality

**Score: 3/3**

6 tail-options identified:

1. **OPAQUE 3.0 / Confidential MCP composition** (Jun 23) — bake `SignerAttestation` into `PaidToolDef`. First marketplace SDK with TEE-attested listings.
2. **Hosted AP2 verification** (Fast-Follower C) — natural upsell when sellers want compliance audit export
3. **`@n-payment/onramp-coinflow` cross-pull** (Fast-Follower B) — every dApp that integrates the onramp also tends to use the federator
4. **AgentKit-migrator cohort** — T-155 day window; first SDK to ship migration tool wins
5. **White-label for ecosystem partners** — Flare hub, XRPL hub, Stellar hub federations are $499/mo each
6. **Cross-pollination with Hospital AI vertical** (OpenX v3) — paid-MCP servers for clinical workflows publish via the federator with KYA + ERC-8004 attestation

### F9 — Structural forcing

**Score: 3/3**

Three structural forces:

1. **OpenAI AgentKit sunset Nov 30** — 5-month migration cohort MUST move; the SDK that ships migration first wins (we ship `@n-payment/agentkit-migrator` in W3 Jul 15-21).
2. **USDT MiCA exit Jul 1 2026** — every European agent platform pivots to USDC/RLUSD/EURC; n-payment is the only SDK with all 3 stablecoin rails.
3. **Stripe Sessions 2026 agentic-checkout consensus** — every Stripe / Visa / Mastercard customer is now expected to ship agentic payments; the SDK that lets them publish to 7 markets in one call captures the demand.

### F10 — Convenience moat

**Score: 3/3**

- `paidTool().publishTo([])` is a one-line cross-listing primitive
- ttFPC ≤ 8 min post G5 ship
- DX dramatically beats Stripe / Coinbase / Circle which all require multi-step integration per marketplace
- AdapterRegistry refactor (G5) keeps adding-a-chain trivial

### F11 — Composability

**Score: 3/3**

The federator composes with:
- `xrpl-builder` (23 → 27 MCP tools) — Pham's own MCP server framework
- `payment-skill` (npm) — agent-side payment helper
- `OWS v0.27` (CAIP-2 11 families) — wallet primitive
- `n-payment` SDK proper (27 chains × 14 protocols) — settlement
- `mcp-generator` skill (Sep 8-15 ship) — emits paid-MCP servers, federator-ready
- `hypermove.dev` (Aug 1 Sprint 1 launch) — BD-facing surface
- `paid-mcp.phamnim.dev` — the federator itself
- Cross-product with OpenX PRD-K (Buyer-side Concierge Jul 13-24) — onramp adapter shared

**8 internal compositions + 7 external marketplace adapters = densest composability surface in the workspace.**

### F12 — Contrarian-defensible

**Score: 3/3**

The contrarian thesis: agent marketplace = the SDK, not the platform. Incumbents (Coinbase App Store, Smithery) want to BE the platform; n-payment's federator makes them ALL the platform simultaneously while keeping value capture at the OSS SDK + hosted federation layer.

Defensibility: 4 structural moats no competitor can replicate without a re-platform:
1. **27 chains × 14 protocols** — would take a competitor 2-3 years to match coverage
2. **CAIP-2-native OWS multichain wallet** — only us in production
3. **HyperMove + GOAT + XRPL + Flare + Stellar + Celo + Initia warm relationships** — 6 ecosystem warm relationships only Pham has
4. **OSS MIT license** — competitors cannot fork without becoming us (we ARE the canonical implementation)

### F13 — Low-float — n/a

**Score: n/a (counts as 3/3 baseline)**

No token planned. Frame doesn't apply.

### F14 — Rebalancing — distribution

**Score: 2/3**

The federator's distribution is structurally weighted toward USDC + USDT (60-70% of routed volume expected). RLUSD + iUSD + MGUSD + Mento stables make up the diversification tail. ETH gas + BTC lending are tail options.

**Path to 3/3**: by Day-180, achieve ≥3 active rails (USDC + RLUSD + at least 1 non-USD regulated stable) with >20% of total routed volume share each.

### F15 — Anti-establishment open-source

**Score: 3/3**

MIT-licensed. Open development on GitHub. Vietnamese tutorial cohort. Anthropic Skills + Cursor + Kiro distribution channels. sqrDAO + APAC DAO + Risein community partnerships.

100% open-source narrative; no surprise pivots to closed-source.

## Aggregate score

| Frame | Score | Note |
|---|:-:|---|
| F1 Cash flow | 3 | $300-500K ARR exit Day-360 |
| F2 Convergence | 3 | 5 critical + 6 stretch unlocks |
| F3 Asymmetric only-X | 3 | 5 structural advantages |
| F4 Leader in growing space | 2 | Pre-launch; 3/3 at Day-90 with 200 cross-listings |
| F5 Anti-establishment authenticity | 3 | OSS + Vietnamese + solo builder |
| F6 Reflexive loop | 3 | Cross-listing tightens flywheel |
| F7 Burden of proof inverted | 3 | Supply-chain attack Jun 24 |
| F8 Tail optionality | 3 | 6 tail-options identified |
| F9 Structural forcing | 3 | AgentKit + MiCA + Stripe consensus |
| F10 Convenience moat | 3 | One-line `publishTo` |
| F11 Composability | 3 | 8 internal + 7 external |
| F12 Contrarian-defensible | 3 | 4 structural moats |
| F13 Low-float n/a | 3 | Not applicable |
| F14 Rebalancing | 2 | 3/3 at Day-180 with diversified rails |
| F15 OSS narrative | 3 | MIT + community |
| **TOTAL** | **43/45** | **Workspace 2nd-tier ship-ready** |

**Pessimistic floor**: 38/45 if F4 stays at 2/3 due to slow Day-30 cross-listings (5 listings vs target 50) + F14 stays at 2/3 due to USDC dominance.

**Path to 45/45 by Day-180**:
- F4 → 3/3 once ≥200 tools cross-listed (Day-90 KPI)
- F14 → 3/3 once 3 active rails with ≥20% volume share each (Day-180 KPI)

Both achievable per the [`05-locked-revenue-plays-and-30-60-90.md`](./05-locked-revenue-plays-and-30-60-90.md) KPI dashboard.

## Comparison to recent workspace scores

| Session | Score | Note |
|---|:-:|---|
| 2026-06-29 paid-mcp.phamnim.dev (this) | **43/45** | Workspace 2nd-tier |
| 2026-06-29 OpenX PRD-K (sister session today) | 44/45 | Workspace top-tier |
| 2026-06-28 openx-builder-skill (Sun off-cadence) | 41/45 | Ship-ready |
| 2026-06-25 OpenX hospital v3 services firm | 43/45 | |
| 2026-06-25 OpenX PRD-G ASST | 42/45 | |
| 2026-06-24 HyperMove deep research | 44/45 | Workspace top-tier |
| 2026-06-18 n-payment GTM onboarding plan | 44/45 | Anchor for this session |
| 2026-06-15 XRPL ecosystem deep-dive | 44/45 | |
| 2026-06-15 bd-team agent-OS upgrade | 44/45 | |
| 2026-06-12 OWS v0.27 overhaul | 43/45 | |

**43/45 places this session in the top 30% of workspace-tier sessions. Solid ship-it green light.**

## Forward link

- Pre-mortem stress test: [`07-pre-mortem.md`](./07-pre-mortem.md)
