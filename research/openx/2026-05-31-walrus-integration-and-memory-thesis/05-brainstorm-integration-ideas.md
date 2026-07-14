# 05 — Brainstorm: Walrus × OpenX Integration Ideas

> *Methodology: Gstack `brainstorm-ideas-existing` skill. Three perspectives (PM, Designer, Engineer) × five ideas each = 15 raw ideas. Top 5 ranked at the end against strategic alignment, impact, feasibility, and differentiation.*

## Context

- **Product:** OpenX — publish-and-earn marketplace where AI agents pay USDC to query knowledge users own.
- **Objective:** Integrate Walrus (decentralized blob storage) and the MemWal pattern (canonical agent-memory primitives) without losing OpenX's moat (encryption-during-compute, payments, marketplace, KYA identity).
- **Target segment:** Crypto-native AI-agent developers (primary); crypto-native traders/researchers (secondary); AI agents themselves (tertiary, post-ERC-8004 mainnet).
- **Desired outcomes:** measurable storage-cost reduction; ≥1 brain published natively on Walrus by an external seller within 30 days; Mysten-DevRel ecosystem-page placement; first revenue-bearing brain queries paid via `sui-usdc` rail.

---

## Perspective 1 — Product Manager

The PM cares about strategic value, customer impact, and ecosystem leverage.

### PM-1. **"Forever-online brains" — Walrus-stored encrypted memory as default for the Trustless tier**

> *When a seller publishes a brain on the Trustless tier, every chunk is encrypted client-side, batched via Quilt, and written to Walrus. The brain becomes durable independent of OpenX's database — provably so, with on-chain Walrus blob IDs the seller can verify.*

- Who: every Trustless-tier seller from day one.
- Why selected: This is the single highest-leverage OpenX/Walrus integration. It turns a marketing claim ("we can't see your data") into a verifiable fact with measurable economics.
- Key assumption to validate: that AES-encrypted-then-Walrus-stored chunks can be retrieved + decrypted in <300 ms for the inference path. (MemWal's relayer suggests yes, but OpenX's path adds Phala-TEE inference latency on top.)

### PM-2. **"Compose-with-MemWal" — Phala TEE relayer running MemWal SDK as backend**

> *Instead of building OpenX's own Sui+Walrus storage path from scratch, OpenX's Trustless-tier API runs the MemWal SDK inside a Phala TEE. The Phala TEE holds the delegate key (so MemWal's "relayer can decrypt" gap is closed by hardware attestation). OpenX gets MemWal's mature Walrus-storage path + Mysten-blessed dashboards for free; MemWal gets a flagship paid-marketplace customer.*

- Who: every Trustless-tier seller; Mysten as ecosystem partner.
- Why selected: Highest strategic leverage. Trades 12 days of "build our own" for 4–5 days of "integrate MemWal". Plus turns Mysten into a partner rather than a competitor. Plus closes MemWal's relayer-trust gap by hosting it inside Phala TEE — now *MemWal itself* gains encryption-during-compute when used through OpenX. That's a co-marketing point Mysten DevRel will want.
- Key assumption to validate: that MemWal SDK (or MemWal Relayer) can run inside a Phala TEE with acceptable performance and attestation overhead. (Phala has documented support for npm packages running in TEE; should be checkable in 1 day of POC.)

### PM-3. **"Brain economics dashboard" — public-facing storage-cost calculator**

> *A public page (`openx.so/economics` or similar) that shows: "Your brain is 100MB. On Walrus, that costs $0.028/year to keep online. Forever. Verifiably. With end-to-end encryption baked in. The platform doesn't pay your storage bill — Walrus does."*
>
> *Live calculator. Tweet-button. Investor-deck-ready.*

- Who: prospective sellers; investors; pitch deck consumers; Twitter/X agentic-AI devs.
- Why selected: Cheap to build; high marketing leverage. Turns the unit-economics argument into a sharable artifact. Counter to centralized memory products that can't make this claim.
- Key assumption to validate: that the cost number stays stable enough to publish (Walrus's USD-pegging from May 13, 2026 says yes).

### PM-4. **"Brain-as-product royalty marketplace" — TemplateListing pattern from WalForm**

> *A brain template can be cloned by another seller, who then customizes it (adds their own knowledge, sets their own price, takes their own KYA stance). The original author receives a 10% royalty on every paid query through any cloned brain — enforced by the same Move policy that gates Seal key release.*

- Who: first-mover authors who package opinionated brain templates (e.g., "DeFi-research brain template", "trading-research brain template").
- Why selected: Borrows directly from WalForm's TemplateListing pattern (validated by Mysten). Turns OpenX into a *tool maker* for memory entrepreneurs — not just a marketplace. High strategic moat.
- Key assumption to validate: that royalty enforcement on encrypted-content clones is technically clean (it is — the `seal_approve_brain_query` Move function can read both `brain_id` and `parent_template_id` and split payment accordingly).

### PM-5. **"OpenX-as-MemWal-backend partnership"**

> *Position OpenX as the canonical *paid* drop-in for any agent built with MemWal. A NemoClaw / OpenClaw / Claude Desktop / Cursor agent using MemWal's free SDK can swap in OpenX's `openx-sdk` for the same verbs (`remember / recall / analyze / ask`) — but now those memories are monetized, KYA-credentialed, and hosted with TEE-attested inference. Pure substitution; users keep their existing prompts.*

- Who: existing MemWal users who want to monetize a memory; new agent devs choosing between MemWal (free) and OpenX (paid + private).
- Why selected: Maximum-distribution play; OpenX rides MemWal's adoption curve.
- Key assumption to validate: that OpenX SDK can expose a *full* MemWal-compatible interface (4 verbs + namespaces + delegate keys + restore). Engineering-feasibility-wise, all four are straightforward wrappers around existing OpenX components.

---

## Perspective 2 — Product Designer

The Designer cares about user experience, usability, ergonomics, and delight.

### D-1. **"Two-tier picker" at brain publish time** (with cost preview + privacy badge)

> *On `/brain/new` or `/launch`, a two-card chooser: "Standard tier (EVM)" left, "Trustless tier (Sui + Walrus)" right. Each card shows a live cost preview ("$0.028/year on Walrus" vs "Postgres-backed; subject to platform retention"), the encryption-during-compute claim, the supported buyer rails, and the brand URL pattern (`openx.so/brain/<id>` vs `<seller>.wal.app/brain/<id>`).*

- Who: every new brain publisher.
- Why selected: Turns the "dual-chain tier picker" decision in `V3_PROPOSAL.md` into a delightful, comparison-driven UX moment. Designs the choice rather than hiding it.
- Key assumption to validate: that *the act of choosing* is itself a USP-amplifier. Anchoring on "you choose where your brain lives" should outperform "we picked for you".

### D-2. **"Sovereignty proof" badge** (one-click verify for any brain)

> *Every brain detail page has a 🛡️ "Verify on Walrus" button. Click → opens a panel showing every chunk's Walrus blob ID, its existence-proof on Sui, and a "Re-fetch from Walrus" button that bypasses OpenX's relayer entirely. UI also surfaces "Last 5 queries paid: $X.XX in USDC, distributed via Sui-USDC rail (sponsored gas)".*

- Who: every brain visitor; especially the buyer/auditor side.
- Why selected: This is the verifiability primitive Walrus markets, made tangible. Buyers can audit; sellers can flex; auditors can verify.
- Key assumption to validate: that buyers actually want to click "verify". (Fhenix research file 07 cites Mysten's three workshop extensions — the "permissions dashboard" one was the most-built — so yes.)

### D-3. **"Memory namespaces" UI** (folders inside a brain)

> *Each brain on the Trustless tier has N namespaces ("trading-strategy", "macro-takes", "private-notes"). Each namespace has its own price, its own KYA gate, its own access control. The UI is folder-tabs within `/brain/[id]/manage`. Public/Private/Token-gated/Paid mode chips per namespace, like WalForm.*

- Who: power-users; multi-domain brain owners; researchers selling multiple expertise areas.
- Why selected: Adopts MemWal's "memory space" pattern + WalForm's four access modes — both validated by Mysten's product team. Lets a single seller publish a tiered offering.
- Key assumption to validate: that sellers want this granularity (early-mover sellers always do — see how Substack writers segment paid vs free posts).

### D-4. **"MemWal compatibility shelf"** (instant-import flow)

> *A `/brain/import` page: "Already using MemWal? Import your memory space here. We'll add OpenX's payment paywall + KYA gate + brand URL on top — nothing else changes."*
>
> *Asks for the user's MemWal namespace + delegate key, mirrors the memories into an OpenX brain (still on Walrus, still encrypted, still the user's content), and lights up the marketplace card.*

- Who: existing MemWal users who realise they want to monetize.
- Why selected: Lowest-friction acquisition funnel for the most-relevant target audience. "Add monetization in two clicks" is exactly the value proposition.
- Key assumption to validate: that the MemWal API allows transparent re-pointing of namespace ownership to a new agent. (MemWal is open-source and beta — engineering-feasibility-wise, it's likely; needs verification.)

### D-5. **"Branded `<seller>.wal.app/brain/<id>` URL"** (per-brain vanity domain via Walrus Sites + SuiNS)

> *At publish time on the Trustless tier, sellers can claim a SuiNS name; OpenX deploys a tiny `config.json` shell to Walrus Sites at `<name>.wal.app`. The site bundle is shared (one shell per OpenX, cheap re-deploys). Sellers' wallets pay Walrus storage directly — OpenX collects zero rent on hosting.*

- Who: every Trustless-tier seller.
- Why selected: This is the brand-as-status, forever-online distribution asymmetry no centralized memory product can match. Fhenix-session file 06 already identified this; this brainstorm formally moves it onto the roadmap.
- Key assumption to validate: that `openx.wal.app` and similar SuiNS names are still available (quick check on `suins.io`).

---

## Perspective 3 — Software Engineer

The Engineer cares about technical possibility, data leverage, scalable architecture, and the boring 80% that makes the magic 20% reliable.

### E-1. **`WalrusBlobStore` adapter** in `packages/sdk/src/brain/`

> *A drop-in storage adapter conforming to OpenX's existing `BlobStore` interface (today: a Postgres-backed implementation). Configurable via env: `STORAGE_BACKEND=postgres|walrus`. The adapter handles Quilt batching internally — chunks are queued for ~30 seconds or until 50-chunk batch, then written as one Quilt blob; the resulting `(blob_id, file_id)` tuples are stored on-chain in the brain's Sui object.*

- Why selected: Smallest-radius technical change; isolates Walrus integration to a single file. Lets the Standard tier coexist seamlessly with the Trustless tier without touching the API surface.
- Key assumption to validate: that `@mysten/walrus` SDK exposes a clean Quilt API. It does (see file 03).

### E-2. **`SealKeyClient` real-prod swap** in `packages/sdk/src/cognitive/keyWrap.ts`

> *Replace the in-memory mock `SealKeyClient` with the real `@mysten/seal` SDK. Move the `seal_approve_brain_query` policy into `packages/sui-contracts/sources/brain_seal_policy.move`, gating decryption on (1) brain ownership, (2) valid `PaymentReceipt` from the `PayRouter`, (3) valid `KyaAttestation` from `KYAClient`. Test path: smoke test in `scripts/smoke-trustless-tier.ts`.*

- Why selected: Unblocks the Trustless tier's encryption layer end-to-end. After this lands, the chain of custody for keys is fully verifiable on Sui.
- Key assumption to validate: that the Move function can verify a payment receipt without reaching off-chain (yes — Sui object refs are on-chain; the receipt is a Sui object). And that ERC-8004 reputation can be mirrored onto Sui efficiently (existing `agentLinkOracle` does this).

### E-3. **MCP server (`@openx/mcp`)** wrapping the 4 verbs

> *A new package: an MCP server that exposes `remember(brain_id, text)`, `recall(brain_id, query)`, `analyze(brain_id, text)`, `ask(brain_id, query)` as MCP tools, plus `restore(brain_id, namespace)` for the sovereignty primitive. Authenticates via OpenX's existing KYA + payment flow — so any MCP-aware client (Claude Desktop, Cursor, Antigravity) can pay and query an OpenX brain through one tool.*

- Why selected: Mass-distribution into the MCP ecosystem; shipping cost is days (Claude/Cursor/MCP examples are public). Mysten has already validated this pattern (MemWal ships an MCP server).
- Key assumption to validate: nothing surprising; the OpenX server already exposes HTTP routes for each of these — MCP is a thin adapter.

### E-4. **Vercel AI SDK middleware (`@openx/vercel-ai`)**

> *A drop-in middleware for any Vercel AI SDK app. Wraps `streamText`/`generateText` calls, automatically calls `brain.recall(query)` before generation, injects results as system context, and `brain.remember(answer)` after generation. Configurable per-brain pricing; auto-routes payments via `PayRouter`.*

- Why selected: Vercel AI SDK is the dominant agent-building framework on the EVM/Web2 side; this is the OpenX foothold there. MemWal already ships this middleware (validation that the integration shape works).
- Key assumption to validate: that Vercel AI SDK's middleware extension surface stays stable. (Vercel ships frequent breaking changes; warrant a thin adapter and pin a Vercel AI SDK version.)

### E-5. **`/v3/brains/:id/sovereignty-proof` route + UI badge**

> *New API route returns: list of `(chunk_id, walrus_blob_id, sui_object_id, last_verified_at, status)` rows. The route reads each blob from Walrus directly (bypassing OpenX's Postgres index) and confirms presence. Frontend renders a 🛡️ badge that says "100% on Walrus" when all chunks check out, "X chunks pending re-fetch" when not.*

- Why selected: This is OpenX's "Restore + Permissions Dashboard" — the two MemWal workshop extensions Mysten built live. It's the trust-but-verify primitive, made native.
- Key assumption to validate: that direct Walrus reads are fast enough to be done synchronously on a brain detail-page load. (Fall back to async + cached status if not.)

---

## Top 5 prioritized ideas (across all perspectives)

Ranked by Strategic alignment × Impact × Feasibility × Differentiation. Each idea has a one-sentence reasoning + key assumptions to validate.

### #1 — **PM-2 + E-1 + E-2 (composed): Compose-with-MemWal as Trustless-tier storage backend**

**Description:** Integrate MemWal's Walrus-storage SDK behind a `WalrusBlobStore` adapter (E-1) inside OpenX. Run the MemWal-backed relayer logic inside a Phala TEE so the "relayer reads memories" trust gap is closed by hardware attestation. Swap `SealKeyClient` to real `@mysten/seal` (E-2). Use existing `PayRouter` for payments. **Result:** OpenX Trustless tier is live on real Sui + Walrus + Seal + Phala in ~12 working days, with Mysten as ecosystem partner.

- Strategic alignment: 5/5 — directly executes the "compose-not-compete" thesis.
- Impact: 5/5 — unlocks 5×–100× storage cost reduction, mainnet-grade verifiability, brand URL via Walrus Sites, and the "we don't compete with MemWal — we monetize it" partnership pitch.
- Feasibility: 4/5 — 8.5 days of swap + 3.5 days of integration testing. Main risk: MemWal SDK shape churn (mitigated by adapter pattern).
- Differentiation: 5/5 — *only* product to combine MemWal's storage with payments + marketplace + KYA + encryption-during-compute.

**Key assumption to validate:** MemWal SDK can run usefully inside a Phala TEE (24-hour POC).

### #2 — **PM-1 + D-1 + D-3 (composed): Trustless tier launches with namespaces + tier picker UX**

**Description:** Wire the "two-tier picker" UX (D-1) at brain-publish time, with namespaces as first-class on the Trustless tier (D-3) — each namespace independently priced, KYA-gated, and Walrus-stored.

- Strategic alignment: 5/5 — turns dual-tier from architecture into product.
- Impact: 4/5 — every new seller experiences the choice; namespaces unlock multi-tier offerings (free + paid + VIP within one brain).
- Feasibility: 4/5 — purely product work; no new contract dependencies. ~4 days of UI + ~2 days of API.
- Differentiation: 4/5 — no other memory product makes the storage-substrate choice a delightful UX moment.

**Key assumption to validate:** that sellers like the granularity of namespaces (very-high-confidence based on WalForm + MemWal precedent).

### #3 — **PM-3 + D-2 (composed): Public economics dashboard + per-brain sovereignty proof**

**Description:** A public `openx.so/economics` page with the live "Your brain is X MB → Walrus = $Y/yr" calculator and the cost-comparison vs Postgres / S3 / Filecoin / Arweave (PM-3). Per-brain "🛡️ Verify on Walrus" badge (D-2 = E-5) that reads all blobs directly from Walrus and shows existence proofs on Sui.

- Strategic alignment: 4/5 — directly amplifies USP ("the platform doesn't pay your storage bill — Walrus does").
- Impact: 4/5 — high marketing leverage at low engineering cost; investor-deck-ready; press-worthy.
- Feasibility: 5/5 — pure frontend + a thin proof-aggregation route. ~3 days.
- Differentiation: 4/5 — no centralized memory product can show this; MemWal could but doesn't have a marketplace overlay to show it on.

**Key assumption to validate:** that storage cost stays stable enough to publish (Walrus's USD-pegging makes this likely; recompute monthly).

### #4 — **E-3 + E-4 (composed): MCP + Vercel AI SDK distribution packages**

**Description:** Ship `@openx/mcp` (MCP server wrapping `remember/recall/analyze/ask` + `restore`) and `@openx/vercel-ai` (drop-in middleware). Same handful of verbs as MemWal so anyone replacing MemWal with OpenX changes one import.

- Strategic alignment: 4/5 — distribution is the real moat in 2026, and this is how OpenX gets it.
- Impact: 5/5 — every Claude Desktop / Cursor / Vercel agent dev becomes a potential OpenX seller or buyer.
- Feasibility: 4/5 — ~3 days for MCP (validated pattern), ~2 days for Vercel middleware.
- Differentiation: 3/5 — MemWal already has these, but OpenX's versions add payments + KYA — not a free SDK substitute.

**Key assumption to validate:** that the OpenX server endpoints are stable enough to wrap (yes — `/v2` and `/v3` routes are mature).

### #5 — **D-5: Branded `<seller>.wal.app/brain/<id>` URLs via Walrus Sites + SuiNS**

**Description:** When a Trustless-tier brain publishes, the seller can claim a SuiNS name and OpenX deploys a tiny `config.json` shell to Walrus Sites — the seller's wallet pays Walrus storage directly. Result: forever-online, branded, zero-platform-fee brand URLs per brain.

- Strategic alignment: 4/5 — distribution + status-good asymmetry; brand-as-permanent-asset.
- Impact: 4/5 — every Trustless-tier seller gets a brand. Forever. Walrus pays the bill.
- Feasibility: 3/5 — Walrus Sites SDK + SuiNS integration has a learning curve; ~3–4 days of work.
- Differentiation: 5/5 — no centralized memory product can offer this; Mysten can but only WalForm/MemWal-shaped products use it today.

**Key assumption to validate:** that `openx.wal.app` and a sensible namespace is available; that the cost of the shared shell + per-brain `config.json` doesn't balloon.

---

## Honourable mentions (worth tracking but not top 5)

- **PM-4 — Brain template marketplace with royalties.** High strategic moat; but better to ship after the Trustless tier is live; appears in `06-action-list.md` as Wave 2/3.
- **PM-5 — OpenX-as-MemWal-backend partnership.** Depends on partnership conversation; track separately as a BD activity.
- **D-4 — MemWal compatibility import flow.** Unlocks cross-product migration but only matters if MemWal builds critical mass first; revisit in 90 days.

## Take-aways

- **The top 5 collapse into a single 14-working-day execution path** that ships the Trustless tier on real Sui + Walrus + Seal + Phala, with public-facing economics + sovereignty proofs, MCP + Vercel distribution packages, and branded vanity URLs per brain.
- **All five top ideas reinforce each other** — the storage substrate (#1) makes the cost dashboard credible (#3); the cost dashboard powers the tier picker (#2); the namespaces + tier picker create the discoverable surface for the MCP/Vercel distribution (#4); and Walrus Sites (#5) gives every brain its own brand under the same architecture.
- **The "compose-not-compete" thesis is now operationalized.** Every top-5 idea respects MemWal as a substrate and adds a capability MemWal architecturally can't ship.
- **Now read [`06-action-list.md`](./06-action-list.md)** for the concrete 14-day shipping checklist.
