# 05 — Six integration plays brainstormed → top 3 + ride-along locked

> Standard Gstack play structure: brainstorm 6+, score each, lock the top few. Pessimistic-case sanity-check before going to PRDs.

## The 6 plays

### Play A — Venice as 3rd inference backend ★ LOCKED ANCHOR

**One sentence:** Add `inference_backend ∈ {'phala', 'bedrock', 'venice-tee', 'venice-e2ee', 'venice-anonymized'}` to the existing brain/agent record and let the seller (default) and buyer (override) pick which Venice model to run inside the seller's privacy envelope.

**Why it ranks first:**
- Maximum buyer-side leverage (250+ models × every brain).
- Reuses every existing OpenX system (paymentGate, paidCallLedger, Fhenix permit, MemWal writeback, attestation surface).
- Same Phala TEE provider underneath → no new trust anchor.
- ~22h engineering. Smaller than the existing onboarding-v2 PRDs.

**Gstack:** 44/45 (highest of the 6 plays). Aces F3 (only-X), F11 (composability), F12 (contrarian-defensible).

**Risks:**
- Venice E2EE limitations (no tools, no streaming-to-non-streaming) require routing logic. Mitigated by routing tool-using workflows to Venice TEE (Tier 3) instead of E2EE (Tier 4).
- Latency overhead from cross-API hop (~150-300ms). Mitigated by SSE streaming.
- Attestation cache invalidation if Venice rotates enclave keys. Mitigated by 5-min TTL.

**PRD:** `07-prd-V1-venice-inference-backend.md`

---

### Play B — Unified x402 wallet payment ★ LOCKED ANCHOR

**One sentence:** A single buyer SIWE signature on Base pays Venice's compute escrow + OpenX's `paidCallLedger` for the seller royalty in one atomic x402 transaction batch.

**Why it ranks second:**
- Removes the "2 wallets / 2 signatures" friction that would otherwise block the integration.
- DIEM-first behavior on the Venice side means buyers with VVV staking effectively get 50%+ discount on the compute leg.
- Same wallet auth across both → zero net new auth flow on the buyer side.
- ~18h engineering.

**Gstack:** 43/45. Aces F1 (cash flow per call), F11 (composability with existing payment rails).

**Risks:**
- x402 split semantics aren't standardized — we invent a small extension. Could be future-incompatible if x402 adds native multi-payee.
- DIEM consumption priority creates cross-platform settlement unpredictability for the seller. Mitigated by computing seller royalty on USD-equivalent amount, never on DIEM.
- Failure-recovery on partial settlement (Venice succeeds, OpenX fails or vice versa). Mitigated by reservation-then-commit pattern in `services/x402Splitter.ts`.

**PRD:** `08-prd-V2-x402-unified-payment.md`

---

### Play C — Cross-marketplace MCP discovery ★ LOCKED ANCHOR

**One sentence:** OpenX MCP server adds `openx_venice_inference` (paid) and `openx_browse_venice_models` (free); Venice MCP server reciprocally exposes the OpenX brain registry; agents on Claude Code, Cursor, OpenClaw, Hermes, NanoClaw can buy a brain → run Venice inference → settle x402 atomically in one prompt.

**Why it ranks third:**
- Distribution. Every agent in the Venice MCP namespace becomes a potential OpenX buyer.
- Lightweight: ~14h, mostly tool-shape edits.
- Strategic positioning: turns OpenX into the "knowledge layer" for the Venice agent ecosystem without OpenX needing to be in every agent.

**Gstack:** 43/45. Aces F2 (convergence — MCP is industry-wide), F4 (leader in growing space).

**Risks:**
- Venice may not reciprocate — listing OpenX brains in Venice's MCP namespace requires Venice DevRel agreement. Mitigated by shipping the OpenX side unilaterally first; Venice listing is a soft-ask in BD pipeline.
- MCP tool naming collisions if other marketplaces ship similarly named tools. Mitigated by `openx_venice_*` namespace prefix.

**PRD:** `09-prd-V3-mcp-cross-marketplace.md`

---

### Play D — Venice Crypto RPC fallback + multimodal skill kind ★ LOCKED RIDE-ALONG

**One sentence:** Wire Venice's no-API-key crypto RPC across 11 chains as a fallback for OpenX's `chain-relayer.ts` (PRD-19 gasless onboarding), and add `kind: 'media-skill'` (image/video/audio) to skill listings to monetize Venice's image/video/audio endpoints through OpenX's marketplace.

**Why it ranks as ride-along:**
- Two small wins for ~9h. Neither is large enough to anchor.
- Crypto RPC fallback is operational hygiene (improves PRD-19 reliability).
- Multimodal kind is positioning (lets OpenX claim "publish-and-earn for video + image + audio brains").

**Gstack:** 39/42. Solid; wins F11 (composability), F8 (tail optionality).

**Risks:**
- Venice crypto RPC has rate limits we don't yet know. Mitigated by treating it as fallback, not primary.
- Multimodal listings require frontend composer changes. Mitigated by inheriting from existing SkillComposer; new `MediaSkillComposer.tsx` is ~120 LOC.

**Included in:** master PRD as PRD-V4 (combines both).

---

### Play E — DIEM/VVV staking integration  ✗ DEFERRED

**One sentence:** OpenX could optionally route a fraction of seller royalty into VVV staking (Base) and mint DIEM for the seller; alternatively, OpenX could accept DIEM directly as a payment rail.

**Why deferred:**
- Tokenomics complexity exceeds buyer benefit for v0.27. Sellers don't currently demand VVV exposure; buyers don't demand DIEM acceptance from OpenX (they already get DIEM-first from Venice).
- Adds smart-contract risk surface (a new contract that custodies VVV + mints DIEM).
- Better as a Day-60 wire-up after v0.27 generates real query volume that justifies the tokenomic optimization.

**Logged in:** `12-self-review.md` as the highest-priority post-v0.27 unfunded mandate.

---

### Play F — FHE-native LLM inference (Tier 5)  ✗ FUTURE OPTIONALITY

**One sentence:** Add `inference_backend = 'fhenix-llm'` (or 'zama-concrete-ml' or 'mind-network') for true compute-on-ciphertext when the math becomes fast enough.

**Why future:**
- FHE LLM inference is still 1000–10000× slower than plaintext. Not viable for production buyer flows.
- 18–24 months out optimistically.
- Worth tracking; OpenX should be the first marketplace to ship Tier 5 when ready.

**Logged in:** `12-self-review.md` as long-tail optionality.

---

## Top 3 + ride-along — selected and ranked

| Rank | Play | PRD | Effort | Gstack | Why selected |
|---|---|---|---|---|---|
| 1 | A — Venice as 3rd inference backend | `07-prd-V1-…` | 22h | 44/45 | Maximum buyer leverage; reuses everything; zero net new trust anchor |
| 2 | B — Unified x402 wallet payment | `08-prd-V2-…` | 18h | 43/45 | Eliminates 2-signature friction; seller royalty stays in USDC |
| 3 | C — Cross-marketplace MCP discovery | `09-prd-V3-…` | 14h | 43/45 | Distribution multiplier; cheapest of the three anchors |
| Ride | D — Crypto RPC + multimodal kind | (in master) | 9h | 39/42 | Two operational wins; reliability + marketplace expansion |

**Total effort:** 63h engineering + ~12h docs/BD = 75h.
**Total elapsed time:** 9 days at avg 8.3h/day.
**Default state:** All 4 behind a single feature flag `FEATURE_VENICE_BACKEND=false` for byte-identical rollback.

## Sanity check — pessimistic-case

If Venice E2EE rate limits cap us to 20 RPS on `tee-*` models, if the x402Splitter has a bug that requires 2 retry attempts on average, and if Venice doesn't reciprocate the MCP cross-listing in the first 30 days:

- Play A: still ships at Day 30. Buyers can use TEE Tier 3 (no rate limit issue), only the E2EE Tier 4 path is bandwidth-bound. Gstack drops from 44 → 41.
- Play B: ships with 1 retry overhead. Gstack drops from 43 → 41.
- Play C: ships unilaterally. OpenX side works; Venice cross-listing pushes to Day 60. Gstack drops from 43 → 40.
- Play D: ships unaffected. Gstack drops from 39 → 38.

**Pessimistic aggregate:** 40/45 — still workspace top-3.

## Decision log — which play we'd cut if we had to ship 2-of-3

If forced to cut 1 anchor and the ride-along:

- **Cut Play C first.** Distribution can wait; the marketplace volume increment from MCP cross-listing is uncertain in the first 30 days.
- **Keep Play A (anchor).** Without it, there is no Venice integration.
- **Keep Play B (anchor).** Without it, the buyer pays in 2 signatures, friction kills conversion.
- **Cut Play D second.** Crypto RPC fallback is operational; multimodal listings can wait for v0.28.

But: 9-day sprint at 8.3h/day is feasible for all 4. **Recommend ship all four**.
