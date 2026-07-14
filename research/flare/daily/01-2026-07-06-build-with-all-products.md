# 01 — Build with all products, Mon Jul 6, 2026 (Flare)

**How today's 3 KILLER new + 13 sustained Flare signals compose with Pham's 13 active products, coordinated cross-workspace with today's XRPL v4.4 signals (shipped 2h ago).**

**Locked one-line frame:** *Flare's Songbird STP.13 canary deployment (voting Jul 6-13 → canary Jul 13-14 if approved) turns FCC + PMW + FDC V2 into a live sealed-box confidential-computation composition layer that no corporate L2 (Robinhood Chain / Tempo / Base) ships. Combined with n-payment's cross-chain rail underneath + HyperMove's chain-agnostic MCP surface on top, Pham's stack becomes the only agentic-payment product family where every paid tool can settle across public rails (XRPL / Base / BTC), corporate rails (Tempo / Robinhood Chain), and — starting Sep 1-7 sprint post-Songbird canary — sealed-box confidential rails via Flare FCC.*

---

## The 5 KILLER cross-product compositions

### K1 — n-payment v0.27 `Flare FCC + PMW + FDC V2` 3-sub-component adapter

**Trigger:** STP.13 T0 voting Jul 6-13 → Songbird canary deployment Jul 13-14 if approved → mainnet post-Songbird operational data. Flare v3.7-interim K1 baseline was FCC TEE adapter only (~12-16h); today's PMW dev docs LIVE + FDC V2 as first-class Songbird component expands to 3-sub-component adapter.

**What it ships (Sep 1-7 sprint window, ~30h):**

1. **`src/flare/fcc-adapter.ts`** (~10h, ~350 LOC) — FCC TEE composition
   - Wraps Flare Confidential Compute TEE calls via smart contract → n-payment paid MCP responses run inside FCC TEE with cryptographic attestation
   - Composes with existing `src/flare/x402.ts` + `src/flare/gasless.ts` for sealed-box paid API calls
   - Returns `{ txHash, teeAttestation, confidentialResult, publicResponseSignature }`

2. **`src/flare/pmw-adapter.ts`** (~14h, ~500 LOC) — PMW cross-chain signing primitive
   - Killer feature: n-payment SDK calls Flare smart contract → PMW programmatically assembles + signs XRPL or BTC transaction → returns tx hash on target chain
   - No bridge, no wrapped token, no custodian holding keys — direct EC-DSA signing inside Flare smart contract via PMW
   - Exposes `signCrossChainTx({chain: 'xrpl' | 'btc', destination, amount, memo?, protocolManagedWallet?})` → `{crossChainTxHash, flareSigningEvent, attestationProof}`
   - **This is the killer primitive no other agentic-payment SDK ships**. Coinbase Base MCP + Payments MCP are Base-only; Anthropic MCP Managed Agents don't sign external chains natively; Stripe MPP is fiat-adjacent.

3. **`src/flare/fdc-v2-adapter.ts`** (~6h, ~250 LOC) — FDC V2 attestation wrapper
   - Wraps Flare Data Connector V2 upgraded attestation API for oracle-backed external data proofs
   - Composes with existing `src/flare/state.ts` for Merkle-proof-backed FDC V2 attestations
   - Returns `{ dataQueryId, fdcV2AttestationProof, freshness }` — enables trustless external-data pricing in paid MCP tools

**Rollout condition:** contingent on STP.13 approve outcome Jul 13. If reject/quorum-fail, `fcc-adapter.ts` + `pmw-adapter.ts` ship as testnet-only Coston2 adapters awaiting mainnet ETA. If approve, full Songbird canary integration ships Sep 1-7 with mainnet migration T-30 later.

**Sprint window:** Mon Sep 1 - Sun Sep 7, 2026 (post-Songbird canary + 6-week buffer for Songbird operational stability data).
**Effort:** ~30h engineering + ~5h tests + ~3h docs = 38h.
**Q3-Q4 weighted EV:** $15K × 50% = $7.5K cash floor + institutional pilot annualized $30K × 15% = $4.5K.
**Rollback:** `FEATURE_FLARE_FCC_PMW_FDC=false` env var; ships behind flag until STP.13 approve + Songbird canary Day-14 stability confirmed.

**Cross-product synergy:**
- HyperMove Sprint 1 (kicked off today) pillars 4+5 highlight Flare FCC + PMW composition once shipped
- xrpl-builder MCP gains 3 new tools: `flare_fcc_attest` + `flare_pmw_sign_xrpl_tx` + `flare_pmw_sign_btc_tx` (23 → 26 tools)
- payment-skill SKILL.md gets Flare-FCC-composition helper + Flare-PMW-cross-chain-signing helper (2 new commands)

### K2 — HyperMove Sprint 1 5-pillar hero refresh Day-1 (LANDS TODAY)

**Trigger:** HyperMove Sprint 1 kicks off today Mon Jul 6 (per Jun 24 PRD package). Signal #1 (STP.13 T0 voting) + Signal #3 (Robinhood Chain full DeFi stack) refine the positioning we ship today. Composes with today's XRPL Mon Jul 6 K2 3-chain badge row (Robinhood Chain + Tempo + XRPL).

**What it ships (today, 1h — extends XRPL K2):**

Update `hypermove-app/src/app/page.tsx` hero section:

- **Bullet 4 (was 3rd bullet):** *"Pay any x402 endpoint across 27 public chains + corporate L2s (Robinhood Chain + Tempo + Base) + XRPL via one `fetchWithPayment(url)` call"*
- **NEW Bullet 5:** *"Sealed-box confidential agentic payment via Flare Confidential Compute (Songbird canary Jul 13-14 if STP.13 approved) + Protocol Managed Wallets cross-chain signing for XRPL + BTC"*

Add badge row extended: 🔵 Base 🟡 Robinhood Chain 🟢 XRPL 🟣 Tempo 🟠 Solana 🔴 Flare 🟤 XRP Ledger + ...

Update `.well-known/webmcp.json` v0.5 with `experimental.chains[]` including `flare-mainnet` + `flare-coston2` + `songbird-canary`.

**Sprint window:** TODAY Mon Jul 6 evening (1h refresh; slots into Sprint 1 Day-1 kickoff task list).
**Effort:** ~1h.
**Q3-Q4 weighted EV:** narrative multiplier ~5-10% close-rate uplift on all downstream conversations = ~$3K weighted floor. **Combined with XRPL K2 refresh (also today) = ~$6K total narrative multiplier.**
**Rollback:** git revert — one commit.

**Cross-product synergy:** refreshed hero copy becomes anchor for Substack #14 (K4) publish Fri Jul 10 mid-voting-week + Substack #17 XRPL cross-post Wed Jul 8 + Vietnamese tutorial Week-6 mirror.

### K3 — OpenX × Anthropic Confidential MCP × Flare FCC 3-paradigm privacy stack

**Trigger:** Signal #2 (Anthropic on Tempo validator list bifurcated with Confidential MCP × CC cohort membership) + Rule #12 count = 3 CONFIRMED sustained. This composition captures the confidential-computation lane where Anthropic's Confidential MCP × CC alignment remains philosophically aligned with Flare FCC — the payment-routing risk is limited to Tempo-preferred payment default, not the confidential-compute alignment itself.

**What it ships (Q4 2026):**

OpenX (LIVE Arbitrum-Sepolia mainnet with Fhenix CoFHE + Phala TEE + x402 today) gets a **3-paradigm privacy stack** by adding Flare FCC composition via n-payment v0.27 K1 adapter (Sep 1-7 sprint):

- **Paradigm 1: FHE** (Fhenix CoFHE) — homomorphic-encryption per-user encrypted knowledge base (existing, LIVE)
- **Paradigm 2: TEE** (Phala Cloud) — Trusted Execution Environments for AI inference (existing, LIVE)
- **Paradigm 3 (NEW): Sealed-box Confidential Compute** (Flare FCC on Songbird canary → mainnet) — hardware-isolated confidential computation with public verifiable attestation for AI-agent tool calls

Adding Anthropic Managed Agents MCP tunnels + Self-Hosted Sandboxes (May 19 2026) integration:
- OpenX MCP client can route Anthropic MCP calls via Flare FCC's sealed-box environment
- Cross-paradigm agent workflow: buyer prompt encrypted via Fhenix CoFHE → OpenX Bedrock inference via Phala TEE → paid tool calls via Flare FCC sealed-box → cryptographic attestation chain

**Only agent marketplace on the planet with 3-paradigm privacy composition + Anthropic Confidential MCP alignment.**

**Sprint window:** Q4 2026 (post-Flare FCC + PMW adapter Sep 1-7 ship + OpenX PRD-U OpenX v2 Aug 4-29 ship + Anthropic MCP integration testing 2-3 weeks).
**Effort:** ~12-16h (Flare integration on OpenX side after n-payment adapter ships).
**Q3-Q4 weighted EV:** $8K × 30% = $2.4K + institutional-privacy-pilot annualized multiplier.
**Rollback:** feature flag on OpenX seller side; Fhenix + Phala paradigms continue independently.

**Cross-product synergy:** anchors 4-paradigm cross-product narrative for Substack Q4 series (adding XRPL XLS-96 EC-ElGamal Confidential MPT as 4th paradigm via K3 XRPL K3 Ripple Prime × XLS-96 × OpenX-S composition).

### K4 — Substack #14 5-pillar publish Fri Jul 10 mid-voting-week

**Trigger:** Substack #14 was pre-drafted per Sun Jul 5 v3.7-interim locked plan. Today's Mon Jul 6 STP.13 T0 + Anthropic-Tempo bifurcation + Robinhood Chain DeFi stack = complete the 5-pillar outline.

**5-pillar Substack #14 outline titled "Flare Confidential Compute: The Sealed-Box Layer for Confidential Agentic Payments"**:

1. **Pillar 1: STP.13 voting Jul 6-13 opens the Flare 2.0 vision on Songbird canary.** 3-component architecture (FCC TEE + PMW cross-chain signing + FDC V2 upgraded attestation). Direct quote: *"Cross-Chain Transaction Signing: Protocol Managed Wallets enable programmable assembly and signing of transactions on external blockchains (XRPL, BTC) through smart contract calls on Flare."* (dev.flare.network/fcc/overview)
2. **Pillar 2: FCC unlocks the $3B XRPL RWA tokenization layer.** Ainvest Jul 4 canonical: *"If Flare gets approval, it would be attaching execution to existing asset flows rather than trying to build demand from scratch."* XRPL institutional-RWA + Flare confidential-computation = sealed-box RWA execution layer.
3. **Pillar 3: The Confidential MCP composition cohort count = 3 CONFIRMED.** Anthropic MCP × Confidential Compute + Red Hat CVM × CC (4-article series) + Cloudflare Zero Trust × MCP. Apple PCC × MCP pending candidate #4. Flare FCC positions in same convergence stack.
4. **Pillar 4: PMW as the killer cross-chain signing primitive for agentic payments.** First blockchain letting smart contracts programmatically sign XRPL + BTC transactions with no bridge, no wrapped token, no custodian keys. n-payment v0.27 sprint Sep 1-7 ships the 3-sub-component adapter that lets agents pay across XRPL, BTC, and Flare-EVM through one Flare-native surface.
5. **Pillar 5: Flare as sealed-box CC composition layer atop public rails.** Corporate chains (Robinhood Chain + Tempo + Base) compete at retail-brokerage + agentic-payment lanes but do NOT ship CC-equivalent architecture. Flare's differentiation preserved via FCC + PMW + FDC V2. Two markets, two moats: public rails have confidential-compute via Flare; corporate rails have retail-scale but no CC composition.

**Length:** 2500 words English + Vietnamese Week-6 tutorial mirror.
**Publish window:** Fri Jul 10, 05:00 UTC.
**Cross-post:** Twitter thread 10 tweets tagging @FlareNetworks + @maxluck95 + @fassko + @ConnorSullie + @anthropicai + @redhat + @cloudflare_labs; Vietnamese Substack at phamnim.substack.com/p/flare-confidential-compute-lop-hop-kin.
**Effort:** ~4h drafting + ~2h Vietnamese translation + ~1h Twitter thread.
**Q3-Q4 weighted EV:** $5K × 50% sponsored ad = $2.5K + institutional-pipeline warm-up multiplier.
**Rollback:** N/A — content asset.

**Cross-product synergy:** anchors Flare Foundation warm-relationship channel (K5) + institutional-pipeline outreach (Kinexys × Mastercard × Ondo × Ripple cross-reference from Sun Jul 5 execution package Lane 3).

### K5 — Cross-workspace narrative coherence: Flare Rule #16 ↔ XRPL Rule #24/#25 ↔ Stellar Rule #9

**Trigger:** Corporate-chain-land-grab market pattern is a workspace-wide 4-chain signal (Flare v3.7-interim Rule #16 + XRPL v4.4 Rule #24 chain-launch tracker + XRPL v4.4 Rule #25 corporate-chain DeFi stack tracker + Stellar v4 Rule #9). Flare workspace mission: **track the Anthropic-Tempo bifurcation risk that could displace Confidential MCP × Flare FCC alignment even if Anthropic's philosophical confidential-compute alignment continues.**

**What it ships:**

1. **v3.8-interim workspace-consistency micro-patch** (shipping same-day, this session) — explicitly cross-links Flare Rule #12 sub-refinement + Rule #16 refinement to XRPL v4.4 Rule #23 THIRD refinement + Rule #25.
2. **Substack #14 pillar 5** — corporate-chain-land-grab defense narrative (Flare FCC as sealed-box CC composition layer).
3. **DM to Flare Foundation (@maxluck95 + @fassko + @ConnorSullie)** — signal cross-workspace analysis + offer as institutional-third-party developer reference for institutional narrative coverage post-STP.13 approval. Include: (a) STP.13 vote congratulations, (b) 3-sub-component adapter pitch for v0.27, (c) proactive Substack #14 cross-link. Timing: send Wed Jul 8 morning if STP.13 vote progressing well.
4. **HyperMove Custom MCP integration sprint** (Jul 13 - Aug 3, per Jul 6 Sat session) — chain-agnostic defensive move that catches widget-payment intents through Claude / ChatGPT / Cursor MCP marketplaces before platforms consolidate default routing to Tempo or any single chain.

**Sprint window:**
- v3.8-interim micro-patch: TODAY
- Substack #14: Fri Jul 10
- DM to Flare Foundation: Wed Jul 8
- HyperMove MCP integration: Jul 13 - Aug 3 (external to this cross-product session; anchored in Jul 6 Sat session)

**Effort:** ~1h v3.8-interim patch drafting + ~30 min DM drafting + narrative multiplier (no direct engineering).
**Q3-Q4 weighted EV:** $5K weighted narrative multiplier + $30-45K institutional-relationship warm-up multiplier (Flare Foundation partnership pipeline).
**Rollback:** N/A — narrative + relationship asset.

**Cross-product synergy:** preserves Flare's XRPL-anchored institutional-CC positioning while HyperMove absorbs agentic-payment displacement risk. Combined workspace defensive posture: (1) HyperMove ships chain-agnostic MCP, (2) Flare ships CC composition layer, (3) n-payment routes across all rails simultaneously.

---

## Sprint calendars summary

| Composition | Sprint start | Sprint end | Effort | Weighted EV |
|---|---|---|---|---|
| **K1** n-payment v0.27 FCC+PMW+FDC V2 adapter | Sep 1 | Sep 7 | 38h | $7.5-12K + institutional multiplier |
| **K2** HyperMove Sprint 1 5-pillar hero refresh | Jul 6 (today) | Jul 6 | 1h | $3K narrative multiplier |
| **K3** OpenX × Anthropic × Flare 3-paradigm | Q4 2026 | Q4 2026 | 12-16h | $2.4K + institutional-privacy pilot multiplier |
| **K4** Substack #14 5-pillar publish | Jul 6-10 | Jul 10 (publish) | 7h | $2.5K + Flare Foundation warm-up |
| **K5** Cross-workspace narrative coherence | Jul 6-13 | Aug 27 (Substack #19) | ~2h | $5-8K narrative + relationship multiplier |
| **Total** | | | **~60h across 12 weeks** | **~$20-25K cash + $30-45K in-kind after de-dup** |

**Net Flare-specific pipeline delta** after de-duplication with today's XRPL K1-K5 (which share HyperMove K2 + Substack #17 narrative + workspace cross-link overhead): **+$8-12K net cash addition to workspace unified pipeline.**

---

## Combined workspace unified Q3-Q4 pipeline update

| Baseline / delta | Amount |
|---|---|
| Sun Jul 5 3-chain sweep close | $1.20M floor / $2.73M with-pilots |
| + Sun Jul 6 HyperMove MCP integration sprint | +$28K floor / +$85K with-pilots |
| + Mon Jul 6 XRPL K1-K5 stack | +$17K cash + $30-45K in-kind |
| + Mon Jul 6 Flare K1-K5 stack (net after de-dup) | +$8-12K cash + $10-15K in-kind |
| **Post-today combined** | **~$1.25M floor / ~$2.85M with-pilots Q3-Q4 2026** |

Delta today (Flare-specific net addition after XRPL de-dup): +$8-12K cash / +$15K with-pilots.

---

## Actions today (Mon Jul 6 STP.13 T0, ~4h in remaining afternoon+evening window)

1. Ship v3.8-interim micro-patch → [`PROMPT-UPGRADE-2026-07-06.md`](./PROMPT-UPGRADE-2026-07-06.md) (30 min — WIP)
2. K2 HyperMove Sprint 1 hero refresh Day-1 with 5th pillar (Flare FCC + PMW) — 1h — extends XRPL K2 from same session
3. K4 Substack #14 5-pillar outline draft — 2h — Fri Jul 10 publish window
4. Update `research/flare/README.md` + `research/flare/daily/INDEX.md` recent-sessions rows — 20 min
5. Draft DM to Flare Foundation (@maxluck95 + @fassko + @ConnorSullie) — send Wed Jul 8 morning if STP.13 progresses — 30 min
6. Cross-post today's Flare briefing summary to Twitter tagging @FlareNetworks — 20 min

**Total Pham time today:** ~4h.

---

## Next briefing window

**Wed Jul 8** in-cadence primary + STP.13 voting Day+2 status check + first v3.8-interim in-cadence Wed run + Stellar Protocol 27 Zipper mainnet vote T0 (cross-product) + T-2 to Substack #14 publish.

**Fri Jul 10** = **Substack #14 publish window** — biggest single BD moment of the STP.13 voting week.

**Sun Jul 13** = **STP.13 T0 vote END** + Songbird canary deployment window Jul 13-14 if approved + **full v3.7 patch ships** with concrete STP.13 outcome data.
