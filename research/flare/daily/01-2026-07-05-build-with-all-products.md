# Build with all products — Sun 2026-07-05 Flare Cross-Product Brainstorm

**Session context**: 3 killer new signals + 4 sustained-refined signals harvested Sun Jul 5 T-1 to STP.13 voting start. This doc maps each to concrete build implications across all 8 Pham workspace products, with hours estimate + Q3 pipeline impact + priority.

**Prior baseline** (Sat Jul 4 Flare briefing): STP.13 T-2 with 3-sub-component architecture confirmed; Ainvest "$3B Secret-Logic Trade-off" institutional framing; XRPL Jul 4 cross-product Tempo emergence + Kinexys-Mastercard-Ripple-Ondo validation. Today extends the multichain + corporate-L2 + Red Hat CVM cohort narrative.

**Cross-workspace context** (Sun Jul 5): XRPL v4.3 patch shipped 30 min ago with Rule #24 (corporate-owned L1/L2 chain proliferation tracker). Flare v3.7 interim patch (this session) mirrors with Rule #16. Workspace-wide cross-product narrative locks: **XRPL-first → multichain agentic-payment operator** with Flare FCC + PMW + FDC V2 as confidential-computation layer atop public rails.

---

## The 7 signals mapped to 8 products (matrix view)

| Signal | n-payment | OpenX | HyperMove | Kinetic | sui-memory | bd-team | arb-loop | Stellar/OpenX-S |
|---|---|---|---|---|---|---|---|---|
| **S1: STP.13 T-1 to voting start** (Mon Jul 6) | 🔴 v0.27 sprint Sep 1-7 dependency | 🟡 OAP chain-support metadata | 🔴 Sprint 1 hero refresh | ⚫ n/a | ⚫ n/a | 🔴 Substack #14 anchor | 🟡 Q4 candidate | ⚫ n/a |
| **S2: PMW dev docs LIVE + XRPL/BTC signing** | 🔴 v0.27 killer primitive integration | 🟡 OAP agent settlement PMW-native | 🔴 Sprint 1 PMW cross-chain demo | 🟢 Q4 verdict-signing candidate | ⚫ n/a | 🔴 Substack #14 5th-pillar | 🟢 Q4 EVM-XRPL bridge | 🟢 Stellar-PMW bridge Q4 |
| **S3: FDC V2 upgraded data connector** | 🔴 v0.27 attestation wrapper | 🟡 OAP attestation-ready | 🟡 Sprint 1 FDC V2 attestation | ⚫ n/a | ⚫ n/a | 🟡 Substack #14 pillar | 🟢 Q4 attestation-bridge | 🟢 FDC-Stellar bridge Q4 |
| **S4: Corporate-chain-land-grab (Robinhood/Tempo/Base/Arc)** | 🔴 defensive multichain-router + tempo/robinhood adapters | 🟡 OAP corporate-L2 chains[] | 🔴 Sprint 1 hero defensive multichain | 🟢 Q4 Robinhood Chain candidate | ⚫ n/a | 🔴 Substack #14 defense pillar | 🔴 Robinhood Chain deploy | 🟡 OUSD Stellar-Base bridge |
| **S5: Rule #12 count=3 CONFIRMED (Red Hat CVM cohort)** | 🟡 Confidential-mcp × FCC composition | 🟡 OAP Confidential-AI attestation | 🟡 Sprint 1 Confidential-AI pillar | ⚫ n/a | ⚫ n/a | 🔴 Substack #14 pillar + Red Hat DM | 🟡 Confidential-AI cross-link | 🟡 Stellar-Confidential-Tokens cross-link |
| **S6: Rule #4 flare-ai-kit vs Cloudflare 0:6 sustained** | 🟡 Cloudflare Agents SDK cross-listing | 🟡 OAP Cloudflare-parallel | 🟡 Sprint 1 competitive positioning | ⚫ n/a | ⚫ n/a | 🟡 GitHub issue on flare-ai-kit | 🟡 arb-loop as bridge SDK | ⚫ n/a |
| **S7: Ainvest "$3B Secret-Logic Trade-off"** (Day-3 sustained) | 🔴 v0.27 institutional-XRPL-DeFi anchor | 🟡 OAP institutional-marketplace | 🔴 Sprint 1 hero $3B RWA anchor | ⚫ n/a | ⚫ n/a | 🔴 Substack #14 hero anchor | 🟡 EVM-institutional-XRPL cross-link | 🟡 OpenX-S Stellar-RWA cross-link |

🔴 = high priority action / 🟡 = medium priority / 🟢 = Q4 candidate / ⚫ = not applicable

---

## Product-by-product deep dive

### 1. n-payment (SDK v0.29.1 → v0.27 sprint Sep 1-7 EXPANDED)

**Current state**: 27 chains × 14 protocols × 5 stablecoin rails. HyperMove × GOAT funded Jun 16. v0.27 sprint Sep 1-7 previously planned as "FCC TEE adapter only" (~12-16h engineering). Sun Jul 5 signal harvest EXPANDS scope significantly.

**KILLER upgrade path Sun Jul 5**: v0.27 sprint expands from FCC TEE-only to **3-sub-component adapter** (FCC + PMW + FDC V2) + defensive multichain positioning for corporate-chain-land-grab.

#### v0.27 sprint EXPANDED: 3-sub-component adapter (Sep 1-7)

**Component 1: FCC TEE adapter** (~10h)
- `src/flare/fcc-tee.ts` — Flare Confidential Compute TEE attestation wrapper
- Composes with existing `@n-payment/*` chain adapters
- Post-Songbird canary Jul 13-14 (if approved) = testable

**Component 2: PMW cross-chain signing primitive** (~12h) — **KILLER integration surface**
- `src/flare/pmw.ts` — Protocol Managed Wallets integration
- Enables n-payment SDK to programmatically sign XRPL + BTC transactions via Flare smart contract calls
- Direct dev.flare.network/fcc/overview API integration: *"Cross-Chain Transaction Signing: Protocol Managed Wallets enable programmable assembly and signing of transactions on external blockchains (XRPL, BTC) through smart contract calls on Flare."*
- **Removes need for separate XRPL + BTC wallets** on agentic-payment side — one Flare-native wallet signs across chains
- Distributed as `@n-payment/flare-pmw` adapter

**Component 3: FDC V2 attestation wrapper** (~8h)
- `src/flare/fdc-v2.ts` — Flare Data Connector V2 attestation
- Composes with xrpl-builder MCP for XRPL data attestation
- Enhanced state connector functionality vs FDC v1

**Combined effort**: ~30h (up from ~12-16h TEE-only). Ships v0.27.0-alpha Sep 7 pending STP.13 approval + Songbird canary success.

#### v0.28 fast-follower: Defensive corporate-chain adapters

Given corporate-chain-land-grab market pattern (Rule #16), n-payment v0.28 fast-followers ship:
- `@n-payment/tempo-adapter` (~12h given Tempo public SDK availability) — defensive vs OpenAI as Tempo validator
- `@n-payment/robinhood-chain-adapter` (~3-5d given Arbitrum stack) — offensive distribution opportunity

**Combined n-payment Q3 addition**:
- **Marginal effort v0.27**: ~14-18h added to existing 220h Q3 sprint = ~234-238h total
- **Marginal effort v0.28**: ~30h across Aug-Sep
- **Pipeline impact**: +$30K weighted floor via PMW cross-chain signing primitive as agentic-payment killer feature

### 2. OpenX (agent marketplace, PRD-U OAP protocol Aug 4-29)

**Current state**: PRD-U 170h sprint Aug 4-29 locked. Sun Jul 5 signal harvest adds Flare + Confidential-AI cohort implications.

**KILLER upgrade path**: OpenX Agent Protocol (OAP) `.well-known/openx-agent.json` gains **Confidential-Computing metadata field** for Red Hat CVM cohort + Flare FCC cohort discovery.

#### PRD-U1 refinement: OAP Confidential-Computing declaration

Add to `.well-known/openx-agent.json`:
```json
{
  "confidential_computing": {
    "tee_provider": "phala-tee|flare-fcc|red-hat-cvm|apple-pcc|null",
    "attestation_url": "https://...",
    "cross_chain_signing": {
      "enabled": true,
      "provider": "flare-pmw|null",
      "supported_chains": ["xrpl-mainnet", "btc-mainnet"]
    }
  }
}
```

Makes OpenX the **only agent marketplace that natively supports Confidential-Computing composition + cross-chain-signing declaration**. Buyer's OAP client picks agent by (a) task match, (b) chain-support match, (c) CC-provider preference, (d) cross-chain-signing capability, (e) price, (f) reputation.

**Effort**: ~4h. Ships as part of existing PRD-U1 sprint (Aug 4-15).

#### AgentKit displacement urgency (from XRPL v4.3 Sun Jul 5): Flare/n-payment migration pitch

Given OpenAI as Tempo validator + AgentKit sunset Nov 30 T-148 day migration cohort, PRD-U ship must include Flare/n-payment migration story:

**Migration pitch**: "Migrate from AgentKit to OpenX + Flare FCC + PMW cross-chain signing (XRPL + BTC + Base + Robinhood Chain + Tempo) instead of Tempo-only lock-in. Same OpenAI-tier confidential computing, better multichain routing, chain-agnostic agentic payments."

**Effort**: ~8h (skill + docs + Anthropic Skills Catalog submission).

#### OpenX Q3 addition

- **Marginal effort**: ~12h added to existing 170h PRD-U sprint = ~182h. Within Q3 budget.
- **Pipeline impact**: +$15K floor via OAP Confidential-Computing metadata + AgentKit migration defense.

### 3. HyperMove (hypermove.dev — Sprint 1 kickoff Aug 1)

**Current state**: S1 + S2 shipped Jul 1. S3 Mode B hosted-proxy + registry + dashboard deferred Aug 2026. Sprint 1 hero cinematic live.

**KILLER upgrade path Sun Jul 5**: Sprint 1 hero refresh with 5-pillar multichain confidential-agentic-payment framing.

#### Sprint 1 (Aug 1) hero refresh — 5 pillars

Current hero (Sat Jul 4): *"HyperMove makes any web3 dApp agent-callable + monetizable in 5 minutes, with n-payment SDK as the multichain rail underneath — composing 27 chains, 14 protocols, 7 stablecoin rails..."*

**Sun Jul 5 refreshed hero (5 pillars)**:
1. **Multichain**: 27 chains + Tempo + Robinhood Chain (Arbitrum-stack) + OUSD 5-chain
2. **Sealed-box confidential computation**: Flare FCC TEE + Phala TEE + Red Hat CVM composition
3. **Cross-chain signing**: Flare PMW enables XRPL + BTC signing via smart contract calls
4. **Institutional data attestation**: Flare FDC V2 + XRPL XLS-96 Confidential MPT
5. **Corporate-chain-defense positioning**: Not a corporate-chain competitor but the confidential-computation composition layer atop all public rails

**Effort**: ~8h — hero copy update + 5-pillar cinematic refresh + docs page multichain-confidential-computing section + `/portal/generate` supporting Flare FCC preview (post-STP.13 approval).

#### hypermove.dev/demo/flare-fcc-cross-chain

Add new demo page showcasing PMW cross-chain signing primitive. Agent hits paywall on HyperMove, gets 402, uses Flare PMW to programmatically sign XRPL transaction via Flare smart contract call, settles payment cross-chain in single flow.

**Effort**: ~4h (demo animation + PMW integration stub + 2 sample chain paths XRPL + BTC).

#### HyperMove Q3 addition

- **Marginal effort**: ~12h added to existing S3 Sprint 1 sprint. Fits within 40h S3 total budget.
- **Pipeline impact**: +$15K floor via Flare FCC hero refresh + PMW cross-chain demo differentiation.

### 4. Kinetic (prediction cards — verdict settlement)

**Current state**: KineticProphecyBridge.sol Jun 9. Somnia testnet 50312.

**Q4 candidate opportunities**:
- **Robinhood Chain** verdict settlement (Arbitrum-stack, 50K DAU + 120 countries)
- **Flare PMW + FDC V2** verdict-signing primitive (cross-chain XRPL/BTC prediction settlement via Flare smart contract calls)

**Effort**: ~16h Q4 2026 (contract redeploy + Robinhood Chain integration + Flare PMW cross-chain signing exploratory).

**Pipeline impact**: +$5K weighted Q4 (adjacency).

### 5. sui-memory (Sui-native memory marketplace)

**Current state**: LIVE at api.openx.so/v3/memory/marketplace + 7 paid MCP tools. Not directly impacted by Flare signals.

**Indirect implication**: Monica Long's multichain thesis + Flare's XRPL-anchored institutional positioning validate Sui + XRPL + EVM + Solana as parallel chains. sui-memory listings can accept payment via n-payment multichain-router + Flare PMW cross-chain signing = XRPL/BTC buyers can pay sui-memory sellers via Flare-based cross-chain signing. Marginal effort: 0h Q3, ~4h Q4 exploratory (post-Songbird canary confirms PMW production-ready).

### 6. bd-team (this workspace)

**Current state**: 30+ skills + brain-skill installer + 4 monorepos + workspace README.

**KILLER upgrade path Sun Jul 5**: **Substack #14 publish Fri Jul 10 mid-voting-week with 5-pillar narrative + Red Hat CVM outreach**.

#### Substack #14 5-pillar narrative

- **Pillar 1**: STP.13 3-sub-component architecture (FCC TEE + PMW + FDC V2) — anchor
- **Pillar 2**: Ainvest "$3B Secret-Logic Trade-off" institutional pivot for XRPL
- **Pillar 3**: Red Hat CVM Confidential AI cohort (Rule #12 count = 3 confirmed) — enterprise validation
- **Pillar 4**: Corporate-chain-land-grab defense (Robinhood Chain + Tempo + Base + Circle Arc + Tether-backed) — Flare as sealed-box CC layer for all chains
- **Pillar 5**: PMW cross-chain signing primitive LIVE at dev.flare.network/fcc/overview — n-payment v0.27 preview

**Locked lead quote (from flare.network Jun 29 sustained)**: *"Flare 2.0 set out three things Flare wanted to expand without giving up decentralization: cross-chain execution, high-integrity data, and substantial compute. It names two ways to deliver them, both built on TEEs and Flare's data protocols. Protocol Managed Wallets would handle cross-chain execution."*

**Locked hero framing**: *"Flare FCC + PMW + FDC V2 = the sealed-box confidential computation + cross-chain signing + upgraded data attestation architecture that lets the $3B XRPL RWA base unlock institutional DeFi without exposing trade flows. Flare is not a corporate-owned chain competitor to Robinhood/Tempo/Base — it's the sealed-box computation layer they will all need."*

**Effort**: ~8h Substack #14 draft + 2h Vietnamese translation.

**Pipeline impact**: +$5K multiplier via close-rate uplift on institutional pipeline (Flare Foundation partnerships + Tenity Cohort VIII + Wave 9/10 grants + XRPL Apex 2026 NYC).

#### Institutional outreach expansion

- **Red Hat AI product team DM** — pitch Flare FCC × Red Hat CVM composition thesis (Rule #12 count = 3 confirmed anchor)
- **Flare Foundation grants team DM** — v0.27 3-sub-component adapter as 3rd-party developer reference (@maxluck95 + @fassko + @ConnorSullie)
- **Cloudflare Agents SDK team DM** — flare-ai-kit vs Cloudflare Agents SDK 0:6 competitive positioning + potential co-marketing (turn competition into partnership)

**Effort**: ~4h in Week-1 outreach post-Substack #14.

**Pipeline impact**: +$8K weighted floor via institutional-relationship warm-up multiplier.

### 7. arb-loop (Arbitrum-native agentic loop)

**Current state**: v0.0 simple PRD locked Jun 16 (Fhenix + x402 + chat-driven). v0.1 heavy 30-day sprint Aug 1-30 tentative.

**KILLER upgrade path**: **Robinhood Chain as v0.1 dual-deploy target** (from XRPL v4.3 Sun Jul 5) + **Flare FCC + PMW as Q4 EVM-XRPL bridge candidate**.

#### arb-loop v0.1 Robinhood Chain deployment (from XRPL Sun Jul 5)

Robinhood Chain = Arbitrum stack = trivial deploy target. Effort ~10h as documented in XRPL v4.3 build-with-all-products.

#### arb-loop Q4 Flare FCC + PMW EVM-XRPL bridge candidate

Post-Songbird canary success + PMW production-ready, arb-loop can add Flare PMW cross-chain signing as EVM-XRPL bridge primitive:
- Buyer on Arbitrum triggers arb-loop task
- Task requires XRPL settlement
- arb-loop uses Flare PMW to programmatically sign XRPL transaction via Flare smart contract call
- Payment settles cross-chain in single arb-loop iteration

**Effort**: ~12h Q4 2026 exploratory.

**Pipeline impact**: +$5K Q3 (Robinhood Chain deploy from XRPL session) + $5K Q4 (Flare PMW exploratory).

### 8. Stellar / OpenX-S (Confidential Tokens 5-move + PRD-M Stellar-native marketplace)

**Current state**: Stellar Confidential Tokens sprint locked (44h, $50K weighted EV). OpenX-S PRD-M 12-week sprint Jul 1-Sep 21.

**Q4 candidate**: **Stellar-Flare PMW bridge exploratory** — cross-chain signing between Stellar Anchor + Flare PMW for institutional Stellar-XRPL corridor.

**Effort**: ~10h Q4 2026 exploratory (once PMW production-ready + Stellar Anchor mainnet confirmed).

**Pipeline impact**: +$5K Q4 weighted (structural moat expansion).

---

## Combined Q3-Q4 pipeline impact

| Product | Marginal effort Q3 | Marginal effort Q4 | Q3-Q4 pipeline addition |
|---|---|---|---|
| n-payment (v0.27 3-sub-component adapter + v0.28 corporate-chain fast-followers) | ~14-18h + ~30h fast-followers | – | +$30K floor |
| OpenX (OAP Confidential-Computing metadata + AgentKit migration) | ~12h | – | +$15K floor |
| HyperMove (5-pillar hero refresh + Flare FCC cross-chain demo) | ~12h | – | +$15K floor |
| Kinetic (Robinhood Chain + Flare PMW Q4 candidate) | – | ~16h | +$5K weighted Q4 |
| sui-memory | – | ~4h | +$0 (indirect benefit) |
| bd-team (Substack #14 5-pillar + Red Hat + Flare + Cloudflare outreach) | ~14h | – | +$13K floor (multiplier) |
| arb-loop (Robinhood Chain from XRPL Sun Jul 5 + Flare PMW Q4) | (covered by XRPL) | ~12h | +$5K Q4 |
| Stellar/OpenX-S (Stellar-Flare PMW bridge Q4) | – | ~10h | +$5K Q4 |
| **Total Q3 (Flare-specific new)** | **~52-56h** | – | **+$73K floor** |
| **Total Q4 (Flare-specific new)** | – | **~42h** | **+$20K weighted** |

**Combined Q3-Q4 unified workspace pipeline post-Flare Jul 5 session**:
- Post-Jul 5 XRPL: $1.17M floor / $2.65M with pilots
- **Post-Jul 5 Flare (this session): $1.24M floor / $2.72M with pilots** (+$73K Q3 + $20K Q4 attributable to Flare-specific signals)

**Net marginal effort (de-duplicated for overlap with XRPL Sun Jul 5)**: ~40-45h over 12 weeks = 3-4h/week additional within existing 60h/week cap.

---

## 5 killer cross-product compositions

### K1: Flare FCC + PMW as sealed-box CC layer atop public rails (n-payment + HyperMove + bd-team)

**The composition**: n-payment v0.27 3-sub-component adapter + HyperMove Sprint 1 5-pillar hero refresh + Substack #14 5-pillar narrative anchored on flare.network/news Jun 29 quote = coordinated market positioning: **Flare is not a corporate-owned chain competitor — it's the sealed-box confidential-computation composition layer for all public rails (XRPL + BTC + EVM + emerging).**

**Q3 pipeline**: +$40K weighted (positioning-multiplier vs corporate-chain-land-grab defense).

### K2: PMW cross-chain signing primitive as agentic-payment killer feature (n-payment + HyperMove)

**The composition**: n-payment v0.27 `@n-payment/flare-pmw` adapter + HyperMove Sprint 1 hypermove.dev/demo/flare-fcc-cross-chain = **first agentic-payment SDK where one Flare-native wallet signs XRPL + BTC transactions via smart contract calls**. No separate XRPL + BTC wallets required on agentic-payment side. Post-Songbird canary Jul 13-14 (if approved) = production-testable.

**Q3-Q4 pipeline**: +$25K weighted (differentiation-multiplier + agentic-payment killer feature).

### K3: Red Hat CVM Confidential AI cohort composition (bd-team + OpenX + n-payment)

**The composition**: bd-team Substack #14 Pillar 3 Red Hat CVM cohort validation + OpenX OAP Confidential-Computing metadata (Flare FCC + Red Hat CVM + Apple PCC + Anthropic MCP × CC + Cloudflare Zero Trust × MCP + Phala TEE) + n-payment `@n-payment/flare-fcc` positioned in Confidential MCP × CC cohort = **OpenX becomes the only agent marketplace with 5-provider Confidential-Computing composition stack**.

**Q3-Q4 pipeline**: +$15K weighted (Red Hat partnership warm-up + Confidential AI cohort validation).

### K4: Substack #14 5-pillar narrative anchoring Q3 institutional pipeline (bd-team)

**The composition**: 5-pillar Substack #14 published Fri Jul 10 mid-voting-week = coordinated institutional-narrative anchoring:
- Flare Foundation grants team (@maxluck95 + @fassko + @ConnorSullie) reference
- XRPL institutional pipeline (Ripple Insights + Doppler + SOIL + t54.ai + Tenity Cohort VIII)
- Red Hat AI product team warm-up
- Wave 9/10 XRPL Grants community-led initiative
- Ripple Ventures institutional-XRPL-DeFi partnership potential

**Q3-Q4 pipeline**: +$18K weighted (institutional-relationship multiplier).

### K5: Cross-workspace narrative coherence (Flare Rule #16 ↔ XRPL Rule #24)

**The composition**: Flare v3.7-interim Rule #16 + XRPL v4.3 Rule #24 track same corporate-chain-land-grab market pattern from complementary angles. Workspace-wide narrative locks: **XRPL-first agentic SDK → multichain agentic-payment operator + sealed-box CC composition layer atop all public rails**. Both prompts fire weekly Monday for Rule #16 (Flare) + Rule #24 (XRPL) daily short-form monitors.

**Q3 pipeline**: +$10K weighted (workspace-wide cross-product coherence multiplier — reduces narrative-inconsistency risk when pitching multichain-native positioning).

---

## Strategic reframe locked

**Prior positioning (v3.6 Sat Jul 4)**: "Flare FCC as institutional-XRPL-DeFi confidential-computation layer targeting XRPL's $3-4B RWA base."

**Sun Jul 5 refined positioning**: "**Flare FCC + PMW + FDC V2 = sealed-box confidential-computation composition layer atop all public rails**. Not a corporate-owned chain competitor to Robinhood Chain / Tempo / Base / Circle Arc / Tether-backed chains. When institutional-tokenization needs sealed-box computation + cross-chain signing (XRPL + BTC + emerging) + upgraded data attestation, Flare is the only chain that ships all three architectural primitives natively. Corporate chains lack this — they need Flare as the CC layer above their rails."

**Locked sentence**: *"Sun Jul 5 refines Flare positioning from XRPL-anchored to sealed-box confidential-computation composition layer atop all public rails — validated by (a) STP.13 T-1 to voting start Mon Jul 6 with 3-sub-component architecture (FCC TEE + PMW + FDC V2) confirmed, (b) Ainvest 'Flare's July 6 Vote Could Unlock XRPL's $3B Secret-Logic Trade-off' Day-3 sustained institutional-framing anchor, (c) PMW dev docs LIVE at dev.flare.network/fcc/overview BEFORE vote outcome (killer integration primitive for n-payment SDK cross-chain signing of XRPL + BTC via Flare smart contract calls), (d) Rule #12 count = 3 CONFIRMED via Red Hat CVM 4-article series (May 13 + May 21 + Feb 26 + Oct 23) establishing Confidential MCP × Confidential AI composition cohort at Critical level, (e) corporate-chain-land-grab market pattern (Robinhood Chain LIVE Jul 1 + Tempo scaling + Base + Circle Arc + Tether-backed) as competitive-pressure but not competitive-differentiation-threat because corporate chains lack CC + PMW + FDC V2 architecture. n-payment v0.27 sprint Sep 1-7 expands to 3-sub-component adapter (~30h engineering); HyperMove Sprint 1 Aug 1 5-pillar hero refresh; Substack #14 publish Fri Jul 10 mid-voting-week; Red Hat + Flare Foundation + Cloudflare institutional outreach Week-1 post-Substack. Combined Q3-Q4 workspace pipeline: $1.17M floor / $2.65M (XRPL Jul 5) → $1.24M floor / $2.72M with pilots post-Flare Jul 5 (+$73K Q3 + $20K Q4 attributable to Flare-specific signals)."*
