# 04 — Gstack 15-frame scoring + candidate plays

## Method

Apply Garry Tan's universal Gstack playbook (15 frames, 3 points each, max 45/45) to **6 candidate plays** scoped for the 24-hour window. Frames are scored independently, then weighted by realistic prob-of-success in 24h.

Reference: 2026-06-03 cross-product session `research/cross-product/2026-06-03-capitalflows-purr-gstack-universal-playbook/` for frame definitions.

## The 15 frames (per Gstack)

| # | Frame | Question |
|---|---|---|
| F1 | Cash flow > narrative | Does it convert to cash in the window? |
| F2 | Convergence | ≥ 3 independent signals in the same 30-day window? |
| F3 | Only-X | Is there a thing only this play can do? |
| F4 | Leader-in-growing-space | Are we currently #1 in a category that itself is growing ≥ 2× YoY? |
| F5 | Anti-establishment authenticity | Does it earn cred via being earned, not bought? |
| F6 | Reflexive loop | Does success compound rather than decay? |
| F7 | Burden-of-proof inverted | Does the buyer feel pressure to act now? |
| F8 | Tail optionality | Does the loss case create option value? |
| F9 | Structural forcing | Is there a deadline / regulatory / supply-chain event forcing the trade? |
| F10 | Convenience moat | Is the seller path strictly easier than competitors'? |
| F11 | Composability | Does it stack with other shipped products? |
| F12 | Contrarian-defensible | If a competitor copies, do they need to re-platform? |
| F13 | Low-float | Is supply genuinely scarce in the window? |
| F14 | Rebalancing | If incumbents push back, do new buyers reflow in? |
| F15 | Anti-establishment open-source | Open-source / MIT — earns trust via no-rent-seeking? |

## 6 candidate plays

### P1 — Ship `openx-builder-skill` v0.1 (MIT, 8-host installer)

Anthropic Agent Skill that wraps Alfonso's AutoAgent loop + reads OpenX live traces + publishes via `POST /v3/concierge/onboard`.

| Frame | Score | Reasoning |
|---|:---:|---|
| F1 | 2 | Direct cash unlikely in 24h; Day-30 cash arrival via 5 % platform fee on per-call rev from 25+ live agents seeded through skill |
| F2 | 3 | Alfonso talk Jun 28 + OpenAI AgentKit sunset Jun 3 + Anthropic Skills GA + Jun 24 supply-chain attack + Coinbase Agentic Checkout default-on Jun 24 = 5 signals in 30-day window |
| F3 | 3 | First Anthropic Skill that bridges Alfonso's AutoAgent loop to a marketplace publish endpoint with TEE attestation |
| F4 | 2 | OpenX is leader in TEE-attested per-query marketplace, but cohort is still ≤ 3 agents organically; climbs to 3/3 at Day-30 if seed converts |
| F5 | 3 | Open-source MIT, no marketing budget, earned via Alfonso wave |
| F6 | 3 | Each seeded agent → reference impl → 1 of N future installers becomes a buyer → loop compounds |
| F7 | 3 | Substack #16 + Alfonso DM + OpenAI sunset = "this is the migration tool, ship now or migrate later" |
| F8 | 3 | Skill repo persists regardless of $3K hit/miss; becomes Q3 distribution channel for OpenX paid-MCP traffic |
| F9 | 3 | OpenAI AgentKit sunset Nov 30 = explicit deadline; Jun 24 supply-chain attack = trust-must-be-attested deadline |
| F10 | 3 | 1-line npx install vs. SkillStack.me's "wire-up-your-own-Stripe" path |
| F11 | 3 | Stacks with `brain-skill` (ingest) + `agent-payment` (settle) + `payment-skill` (consume) + OpenX (publish) — 4 Pham primitives compose into 1 funnel |
| F12 | 3 | Requires TEE + ERC-8004 + per-query rail + `POST /v3/concierge/onboard` endpoint — competitor must re-platform |
| F13 | 2 | Skill itself is infinite supply; the **5-month displacement window** is the actual scarcity (T-155) |
| F14 | 2 | If Anthropic ships own marketplace, OpenX still wins as the paid rail underneath; if Cloudflare ships, same — but both shifts may temporarily depress seller adoption |
| F15 | 3 | MIT-licensed, no telemetry, no rent-seeking — vendor-neutral by construction |
| **TOTAL** | **41/45** | **Locked play (anchor A1)** |

### P2 — Bilingual Substack #16 + Vietnamese paywall variant

Substack post in EN + VN, ~3 000 words EN / ~2 000 words VN. Title: *"Alfonso just demonstrated the missing half of every agent marketplace. We built the other half."* Frames it as: AutoAgent + OpenX = the two halves of a complete loop; the VN variant becomes the canonical Vietnamese-language resource on agent-building (fills the Vietnamese-DevRel-chair gap from prior sessions). Paywall the VN variant at 5 USDC (one-time read) to demo the OpenX paid-MCP rail.

| Frame | Score |
|---|:---:|
| F1 | 2 (VN paywall ~$200 + sponsored repost ~$400 = ~$600 weighted) |
| F2 | 3 (same convergence as P1) |
| F3 | 3 (bilingual + paywall demo) |
| F4 | 3 (no Vietnamese DevRel for agent-building exists today) |
| F5 | 3 |
| F6 | 3 (Substack archive compounds future SEO) |
| F7 | 3 (Alfonso wave is now-or-never) |
| F8 | 3 (post persists; VN audience builds across drops) |
| F9 | 3 (same as P1) |
| F10 | 2 (Substack is one click; paywall adds friction worth ~20 % drop-off) |
| F11 | 3 (cross-links P1 skill + bd-team docs + 3 seeded agents) |
| F12 | 2 (any blogger can repost; VN moat is genuine but small) |
| F13 | 1 (post itself is unique; SEO compounds slowly) |
| F14 | 3 |
| F15 | 3 |
| **TOTAL** | **40/45** | **Locked play (anchor A2)** |

### P3 — 6 named outbound DMs (Alfonso + NearForm + Mastra + SkillStack + Anthropic Skills + 3 founder friends)

Each DM has a specific ask + a specific zero-ask offer. Templates in `06-24h-action-plan-and-pricing.md`.

| Frame | Score |
|---|:---:|
| F1 | 2 (3 friend conversations × 33 % close × $600 avg = ~$600 weighted) |
| F2 | 3 |
| F3 | 2 (DMs are commodity; specific Pham-fit + Alfonso-wave-tie is the only edge) |
| F4 | 2 |
| F5 | 3 |
| F6 | 3 (one reply from Alfonso = downstream NearForm consulting referral) |
| F7 | 3 (now-or-never wave) |
| F8 | 3 (every DM accumulates relationship even on no-reply) |
| F9 | 3 |
| F10 | 3 (Pham already knows 3 of 6) |
| F11 | 3 |
| F12 | 2 |
| F13 | 2 |
| F14 | 3 |
| F15 | 2 |
| **TOTAL** | **39/45** | **Locked play (anchor A3)** |

### P4 — One-shot enterprise pilot setup channel

Two cold emails to EU legal-tech founders (Pham met both at HCMC OverGuild). Pitch: *"Jun 24 supply-chain attack proves any clinical / legal AI agent must be TEE-attested. OpenX is the only marketplace where attestation is per-call. Want a 1-day setup to publish your in-house legal-translation agent behind a paywall for your own client portal?"* Setup fee $1.5-3K.

| Frame | Score |
|---|:---:|
| F1 | 1 (cold + 24h close window; 15-20 % probability ≈ $400-$600 weighted) |
| F2 | 3 |
| F3 | 3 (only TEE-attested clinical-grade marketplace) |
| F4 | 2 |
| F5 | 3 |
| F6 | 2 (one pilot ≠ compounding cohort yet) |
| F7 | 3 (Jun 24 attack = burden-of-proof inverted) |
| F8 | 3 (failed close still seeds enterprise pipeline for Q3) |
| F9 | 3 (EU AI Act compliance + Jun 24 attack) |
| F10 | 2 |
| F11 | 3 |
| F12 | 3 |
| F13 | 1 |
| F14 | 2 |
| F15 | 2 |
| **TOTAL** | **36/45** | **Locked play (anchor A4)** |

### P5 — `hypermove.dev/openx-builder-demo` paid MCP tip jar

Port 1 of the 3 seeded agents to a public `.well-known/webmcp.json` endpoint with $0.05 / call x402 paywall. Tweet thread to the Alfonso wave + tag @AskVenice + @walrus_xyz + @anthropicAI.

| Frame | Score |
|---|:---:|
| F1 | 1 (~$80 weighted in 24h) |
| F2 | 3 |
| F3 | 3 (only paid-MCP demo that maps Alfonso → OpenX → x402) |
| F4 | 2 |
| F5 | 3 |
| F6 | 3 (every paid call traces to OpenX → builds the supply seed) |
| F7 | 3 |
| F8 | 3 (demo stays live; seeds Sprint 1 lighthouse for hypermove.dev Aug 1) |
| F9 | 3 |
| F10 | 3 |
| F11 | 3 |
| F12 | 3 |
| F13 | 2 |
| F14 | 3 |
| F15 | 3 |
| **TOTAL** | **41/45** | **Locked play (anchor A5)** |

### P6 — Direct sale of `openx-builder-skill` as a $50 one-time download

Reject. Score: 28/45 (kills F15 + F5 + caps F6 at 1). Anthropic Skills ecosystem norm is free distribution; charging for the skill *kills the funnel* that converts installs to OpenX paid-MCP buyers. Confirmed by digitalapplied.com: *"Claude Skills is currently free distribution."*

## Aggregate Gstack

The 5 locked anchors compose into one play. Aggregate effective Gstack = max of components weighted by independence:

- **A1 + A2 + A3 + A4 + A5 aggregate = 41/45** (anchor A1 + A5 both maxed at 41; A2 at 40 reinforces; A3 + A4 add tail optionality and structural forcing dimensions already maxed)
- **Pessimistic ceiling 37/45** if Alfonso never replies AND VN sponsored fails AND no enterprise close — still hits Day-30 KPIs from the skill alone
- **Day-90 ceiling 45/45** once F4 climbs to 3/3 (≥ 25 agents organically registered through the skill) + F13 climbs to 3/3 (Vietnamese-DevRel-for-agents stays empty quadrant)

**Workspace ranking:** ties OpenLoop heavy v0.1, OpenX onboarding v2, Venice v0.27, PRD-H v2 at 41-44/45 ship-ready tier.

## What the locked play is NOT

Deliberately rejected scope-creep options:

- ❌ **Not** a wallet integration — `kind='public'` agents bind wallets lazily on first redemption
- ❌ **Not** a hosted SaaS — the skill is local-first, MIT, no telemetry
- ❌ **Not** a new MCP server on OpenX — uses the 6 existing tools + adds 3 local tools
- ❌ **Not** a Vietnamese-only post — bilingual EN+VN to keep EN organic the primary channel
- ❌ **Not** a price-on-skill — free distribution is the funnel, paid-MCP at the bottom is the funnel
- ❌ **Not** a new marketplace category — `kind='public'` is the surface, not a new tab
- ❌ **Not** dependent on shipping new OpenX core code — zero new LOC in `/Users/phamdat/openx/fhe-ai-context/` for the 24h window

## Frame-by-frame upgrade path to 45/45 by Day-180

| Frame today | Plan to reach 3/3 |
|---|---|
| F1 = 2 | Day-30 ≥ $1K MRR from 5 % platform fee on per-call agent revenue |
| F4 = 2 | Day-30 ≥ 25 published agents (3 seeded by Pham + 5 friend DMs + 17 organic) |
| F13 = 2 | Day-90 still no other Vietnamese-language agent-builder DevRel surface |
| F14 = 2 | Day-90 Anthropic Skills + Cloudflare Agents shifts still flow through OpenX paid rail underneath |
