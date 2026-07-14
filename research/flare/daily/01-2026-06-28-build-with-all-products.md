# 2026-06-28 — How today's Flare signals support building with all current products

**Companion to:** [`./2026-06-28-flare-briefing.md`](./2026-06-28-flare-briefing.md) + [`./PROMPT-UPGRADE-2026-06-28.md`](./PROMPT-UPGRADE-2026-06-28.md)

Today's 4 NEW Critical signals (OPAQUE 3.0 Confidential MCP + Firelight cap-raise 65M FXRP activated + FLR -2.42% 24h continued decline + Rule #11 fires 2nd consecutive week with 8 cohort fires) compound on 16 sustained unlocks. This document maps every signal to concrete product action.

---

## 1. n-payment SDK — load-bearing product

**Source state Jun 28:** v0.29.1 published. Flare surface = 8 files / ~84K LOC at `src/flare/` (bridge + direct-minting + gasless + x402 + state + client + abis + index). Paid-MCP server primitive at `src/agent/mcp-server.ts` shipped Q2 2026. **v0.27 sprint locked Sep 1-7** (FCC adapter + LayerZero DVN + FXRP-as-x402-asset).

### Build move 1.1 — v0.27 FCC adapter accelerated positioning

**Trigger:** Rule #11 sustained Day-2 (8 cohort fires Jun 22-28) + OPAQUE 3.0 Confidential MCP (Jun 23) + Google Cloud G4 Blackwell *"landmark moment for accessible Confidential AI"* + Firelight cap = 65M FXRP activated.

**Reasoning:** The 8-pillar confidential-compute industry-week convergence is sustained. Flare FCC mainnet Sep 1 is positioned as the on-chain consummation. **n-payment v0.27 ships into a confirmed convergence window**, not an isolated event. Pre-sale narrative for FAssets Incentive Program application = strongest pitch possible.

**Architecture additions (~210 LOC):**
- `src/flare/confidential-compute.ts` (~150 LOC) — FCC attestation wrapper for x402 paid calls; verifies attestation hash + posts to on-chain Flare audit registry
- `src/flare/layerzero-dvn.ts` (~60 LOC) — LayerZero DVN extension for cross-chain FCC attestation propagation

**Action items:**
- 📅 Mon Jul 6: Submit FAssets Incentive Program application (T-25 buffer to Jul 31; per Substack #14 narrative). Cite v0.22 prod stack + v0.27 roadmap.
- 📅 Sep 1: v0.27 alpha branch ship.
- 📅 Wed Jul 1: Substack #14 draft hooks v0.27 to Sep 1 FCC mainnet launch.

### Build move 1.2 — n-payment paid-MCP server × Confidential MCP composition (Rule #12 anchor)

**Trigger:** OPAQUE 3.0 announces *"first-ever verifiably governed and secure MCP"* Jun 23. Anthropic + Apple PCC + Cloudflare adjacent.

**Reasoning:** Pham's `src/agent/mcp-server.ts` is **already shipping a paid-MCP server primitive** (x402-aware). OPAQUE 3.0 Confidential MCP is exactly the composition layer above this. **Pham is one DM away from being OPAQUE 3.0's canonical x402-payment-rail partner.**

**Architecture (~120 LOC):**
- `src/agent/confidential-mcp.ts` — wrapper that exposes `n-payment` paid-MCP server primitive in OPAQUE 3.0 Confidential MCP format
- Reference example deploys n-payment's paid-MCP server inside a Phala TEE enclave with x402 settlement on Base USDC + FXRP on Flare + RLUSD on XRPL

**Action items:**
- 📅 Mon Jun 29: DM @opaqueco team (per Jun 28 briefing template) proposing n-payment paid-MCP composition into OPAQUE 3.0 Confidential MCP framework.
- 📅 Wed Jul 1: If OPAQUE responds positively, ship `confidential-mcp.ts` adapter as Day-3 deliverable.

### Build move 1.3 — treasury.ts Firelight integration (corrected baseline)

**Trigger:** Firelight cap raised to 65M FXRP ACTIVATED. Institutional headroom 5.1M FXRP = ~$8M USDC.

**Reasoning:** v0.27 treasury.ts module (originally targeting Doppler on XRPL) can also support Firelight on Flare. Agents earn yield while idle USDC sits in Flare-native FXRP-collateralized vaults.

**Architecture (~150 LOC):**
- `src/flare/treasury-firelight.ts` — wraps Firelight ERC-4626 vault for n-payment treasury.ts module
- Behind `FEATURE_FLARE_FIRELIGHT_YIELD=false` flag

**Action items:**
- 📅 Mon Jun 29: DM @Firelightfi proposing v0.27 treasury.ts integration (Day+3 carryover from Jun 25-26-27 DM queue).
- 📅 Aug 23-30 sprint window: ship alongside v0.27 FCC adapter.

---

## 2. xrpl-builder MCP — 23 → 27 tools post v0.26 MPT

**Current state:** 23 MCP tools shipped; v0.26 MPT module ships Sep 7 → potentially Aug 15 if XLS-66d activates by Day-30 per yesterday's XRPL session.

### Build move 2.1 — Add 2 NEW Flare-side MCP tools

**Trigger:** Rule #11 industry-week convergence + FXRP institutional headroom 5.1M FXRP + Mystic Morpho 13.5% APY sustained.

**New tools (~90 LOC each):**
- `flare_fxrp_mint_to_tag` — direct FXRP minting via XRPL Memo/destination tag (XLS-30d equivalent on FAssets v1.3)
- `flare_firelight_stake` — stake FXRP into Firelight liquid staking vault; receive ERC-4626 LST

**Action items:**
- 📅 Aug 16-30 sprint window: ship 2 Flare tools alongside 4 GOAT tools (per Jun 28 GOAT cross-product synthesis) + 4 XRPL XLS-66d tools (per Jun 28 XRPL cross-product) = **xrpl-builder MCP 23 → 33 tools by Day-90**.

---

## 3. payment-skill — npx-installable agentic payment skill

**Trigger:** OPAQUE 3.0 Confidential MCP + Cloudflare Agents SDK v0.17.0 + 8-pillar convergence.

### Build move 3.1 — SKILL.md refresh with Confidential MCP positioning

**Current SKILL.md:** Generic agentic payment skill description.

**Proposed v2 SKILL.md description:**

*"Web3 agentic payment skill using n-payment SDK. Pay for APIs via x402/GOAT/Flare protocols, register ERC-8004 identity, build on-chain reputation. Composes with OPAQUE 3.0 Confidential MCP (cloud-side) + Flare FCC (on-chain audit substrate) + Phala TEE (enclave attestation) into the only 3-layer confidential agentic payment stack. Use when agent needs verifiable trust + cryptographic identity + on-chain settlement."*

**Action items:**
- 📅 Mon Jun 29: Update payment-skill SKILL.md description to lead with 3-layer Confidential composition framing.

---

## 4. Substack #14 — Flare deep-dive (publish window Wed Jul 1 alongside DTCC T0)

### Build move 4.1 — Substack #14 8-pillar convergence narrative

**Title (drafted):** *"Flare FCC: The 9th Pillar — How the Eternal Confidential Compute Industry-Week Converges on Flare's Q3 2026 Mainnet"*

**Structure (~3000 words):**

1. **Pillar 1**: Cloudflare PACT (standards-layer agent identity) — Jun 22
2. **Pillar 2**: DigiCert × Google Cloud (third-party trust validation) — Jun 23
3. **Pillar 3**: Linux Foundation CC Summit 2026 (canonical industry event) — Jun 23-24
4. **Pillar 4**: OPAQUE 3.0 Confidential MCP (first-ever verifiably governed MCP) — Jun 23 ★
5. **Pillar 5**: Alpha Compute Corp Nasdaq:ALP ($79.2M / $23M ARR confidential compute publicly-traded) — Jun 23
6. **Pillar 6**: NVIDIA × HPE AI Factory (production enterprise agentic AI) — Jun 26
7. **Pillar 7**: Google Cloud G4 Blackwell Confidential VMs (*"landmark moment for accessible Confidential AI at global scale"*) — Jun 26
8. **Pillar 8**: Cloudflare Agents SDK v0.17.0 + Durable Objects `us` jurisdiction (compliance-first agent infrastructure) — Jun 26
9. **Pillar 9 (LANDING)**: **Flare FCC mainnet Sep 1 — the on-chain consummation** + n-payment v0.27 FCC adapter + Firelight cap = 65M FXRP institutional capacity + Hugo Philion Google Cloud partnership Feb 2026 *"setting new standards"* quote validated

**Closing:** *"The 8-pillar industry week converges on Flare's 9th pillar Sep 1. The on-chain audit substrate is the missing layer. Flare ships it Q3 2026. n-payment SDK + payment-skill + xrpl-builder MCP compose into the agentic-payment rail underneath."*

**Action items:**
- 📅 Mon Jun 29: Substack #14 v3 outline finalized with 9-pillar structure.
- 📅 Wed Jul 1: Substack #14 publishes 6pm ICT alongside DTCC T0 + Substack #17 (HyperMove × GOAT) cross-link.

---

## 5. bd-team — Vietnamese DevRel + Flare grants

### Build move 5.1 — Vietnamese tutorial #4 (Flare-side)

**Trigger:** Substack #14 publish Wed Jul 1 + FAssets Incentive Program submission Mon Jul 6 + Cohort Vietnamese-language builder funnel from APAC web3 community (per 2026-06-13 cross-product session).

**Topic:** *"Xây dựng AI agent thanh toán trên Flare với FCC + Firelight + n-payment SDK"* (Building an AI payment agent on Flare with FCC + Firelight + n-payment SDK).

**Action items:**
- 📅 Sep 8-14 publish window: align with v0.27 FCC adapter ship Sep 1-7.

### Build move 5.2 — FAssets Incentive Program application

**Submission target:** Mon Jul 6 (T-25 buffer to Jul 31).

**Pitch:** v0.22 RLUSD × Wormhole NTT (6 chains incl. Flare) + v0.27 FCC adapter roadmap + 8-pillar industry-week convergence + Vietnamese DevRel cohort + HyperMove × GOAT funded reference.

**Action items:**
- 📅 Wed Jul 2: Application draft v2 reviewed.
- 📅 Mon Jul 6: Submit application (target $50K-$200K weighted).

---

## 6. OPAQUE 3.0 Confidential MCP partnership (Rule #12 anchor)

**Trigger:** Jun 23 OPAQUE 3.0 announcement + n-payment paid-MCP server primitive shipped + Pham's payment-skill + xrpl-builder MCP at composition layer.

### Build move 6.1 — DM @opaqueco team (Day-1)

**Outreach approach:** Direct DM proposing n-payment paid-MCP composition into OPAQUE 3.0 Confidential MCP framework as canonical x402-payment rail.

**Template (per Jun 28 briefing):**
```
Hi OPAQUE team — congratulations on OPAQUE 3.0 + Confidential MCP at CC Summit Jun 23.

We ship n-payment SDK (only third-party agentic-payment SDK with production Flare 
integration; 8 files / ~84K LOC at src/flare/; HyperMove × GOAT funded Jun 16). Our 
paid-MCP server primitive lets agents call x402 paid tools settling in USDC on Base + 
RLUSD on XRPL + FXRP on Flare.

Proposal: OPAQUE 3.0 Confidential MCP at cloud layer + Flare FCC on-chain audit layer + 
n-payment paid-MCP at agentic-payment layer = 3-layer Confidential AI stack. 30-min 
sync if interesting?

— Pham (n-payment author; npmjs.com/package/n-payment)
```

**Action items:**
- 📅 Mon Jun 29: Send DM via X + opaque.co contact form.
- 📅 Mon Jul 6: If response received, schedule 30-min call.

---

## 7. Cross-product compounds

### Build move 7.1 — OpenLoop + arb-loop × Flare FCC composition

**Trigger:** OpenLoop main sprint Jul 1-30 + arb-loop Aug 1-30 + Flare FCC mainnet Sep 1. **Same Phala TEE provider underlies all three.**

**Reasoning:** OpenLoop (Sui) + arb-loop (Arbitrum) both use Phala TEE for inference attestation. Flare FCC adds a 3rd venue for confidential compute substrate. **Phala TEE attestations could be cross-replicated onto Flare FCC's on-chain audit registry** — making the 3-product portfolio the only one with multi-substrate confidential AI composition.

**Architecture additions (~140 LOC, Q4 2026 candidate):**
- `services/openloop/flareFccBridge.ts` — replicate Phala TEE attestation hashes onto Flare FCC on-chain audit registry
- `services/arbloop/flareFccBridge.ts` — same for arb-loop

**Action items:**
- 📅 Q4 2026 candidate: post-OpenLoop + arb-loop ship, add Flare FCC cross-bridge.

### Build move 7.2 — Kinetic × Flare FTSO

**Trigger:** Kinetic named in flare-ai-kit Ecosystem Engine architecture (Jun 23 sustained). FTSO can serve as price oracle for Kinetic prediction-card resolution.

**Architecture:** No change today; sustained tracking.

**Action items:**
- 📅 Sustained from Jun 23 briefing: monitor flare-ai-kit Ecosystem Engine architecture for Kinetic-specific updates.

### Build move 7.3 — gladium.gg × Flare FCC (Q4 2026 candidate)

**Trigger:** Per Jun 28 gladium.gg final proposal v2 (cross-product session earlier today): gladium.gg's match execution requires Phala TEE attestation. **Flare FCC could serve as the on-chain audit registry for gladium tournament results** — making gladium.gg the first agentic-tournament platform with Flare FCC audit substrate.

**Architecture:** gladium.gg `MatchExecution.sol` writes attestation hashes to both Arbitrum (EAS) AND Flare FCC audit registry.

**Action items:**
- 📅 Sep-Oct candidate: post-gladium.gg ship (Aug 30 or Sep 30 deferred), add Flare FCC as 2nd audit substrate.

---

## Summary table — 10 build moves

| # | Product | Move | Trigger | Action by |
|---|---|---|---|---|
| 1.1 | n-payment v0.27 FCC adapter | Sprint Sep 1-7; FCC + LayerZero DVN + FXRP-x402 | 8-pillar convergence + FCC mainnet T-65 | Sep 7 |
| 1.2 | n-payment paid-MCP × Confidential MCP | DM @opaqueco for OPAQUE 3.0 composition | OPAQUE 3.0 Jun 23 + Rule #12 anchor | Mon Jun 29 |
| 1.3 | n-payment treasury.ts Firelight | Firelight cap activated 65M FXRP integration | Cap-raise correction + DM @Firelightfi | Aug 30 |
| 2.1 | xrpl-builder MCP 23 → 25 | 2 new Flare tools (FXRP mint-to-tag + Firelight stake) | FAssets v1.3 + Firelight cap activated | Aug 30 |
| 3.1 | payment-skill SKILL.md refresh | 3-layer Confidential composition framing | OPAQUE 3.0 + Rule #12 | Mon Jun 29 |
| 4.1 | Substack #14 publish | 9-pillar convergence narrative | Wed Jul 1 publish window | Wed Jul 1 |
| 5.1 | Vietnamese tutorial #4 (Flare) | "Xây dựng AI agent thanh toán trên Flare" | Substack #14 + v0.27 ship | Sep 14 |
| 5.2 | FAssets Incentive Program application | Submit with v0.22 prod + v0.27 roadmap | T-25 buffer to Jul 31 | Mon Jul 6 |
| 6.1 | OPAQUE 3.0 partnership DM | Send DM via X + opaque.co | OPAQUE 3.0 Jun 23 announcement | Mon Jun 29 |
| 7.1 | OpenLoop/arb-loop × FCC cross-bridge | Multi-substrate confidential AI composition | Q4 2026 post main sprints | Q4 2026 |
| 7.2 | Kinetic × Flare FTSO | Sustained tracking | flare-ai-kit Ecosystem Engine sustained | Sustained |
| 7.3 | gladium.gg × Flare FCC audit substrate | 2nd audit venue for tournament results | Post-gladium.gg ship | Sep-Oct |

**Net Pham hours: ~22h additive across 12 build moves over 90 days** (most reuse existing sprint windows; new work concentrated in Substack #14 + DMs + FAssets application + SKILL.md refresh).

**Q3 pipeline impact:**

| Source | EV | Probability |
|---|---|---|
| FAssets Incentive Program $50K-200K | $100K | 35% |
| Flare Foundation FCC reference grant $25-100K | $50K | 30% |
| OPAQUE 3.0 partnership commercial pilot | $10-25K | 20% |
| Firelight commercial integration | $5-15K | 30% |
| Hex Trust institutional pilot | $25-100K | 15% |
| Substack #14 sponsored | $2.5K | 50% |

**Weighted EV: ~$58K cash floor / ~$120K with pilots** (sustained from Jun 27 with +$10K from OPAQUE 3.0 partnership uplift).

**Combined Q3 unified pipeline (XRPL + GOAT + Flare + cross-product sessions today): ~$378K floor / ~$925K with pilots.**

---

## End
