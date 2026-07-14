# 06 — Action List & 14-Day Execution Checklist

> *Concrete, sequenced, person-assignable. Top 5 ideas from `05-` collapsed into one 14-working-day path. Each task: estimate, owner, dependencies, success metric.*

## Two-line strategy

> **Ship the OpenX Trustless tier on top of MemWal as the storage substrate.** OpenX adds payments (multi-rail), marketplace, KYA identity, and Phala-TEE-attested encryption-during-compute. The pitch to Mysten: *"We don't compete with MemWal. We monetize it."*

## 14-working-day execution plan

Three logical waves. Each wave is testable and shippable independently — if Wave 1 ships and Wave 2/3 stalls, OpenX is still better off than today.

---

### Wave 1 — Storage substrate swap + sovereignty proof (Days 1–7)

**Goal:** OpenX Trustless tier reads/writes encrypted brain chunks to/from Walrus, with sovereignty proof exposed at `/v3/brains/:id/sovereignty-proof`.

| # | Task | Files | Estimate | Dependencies |
|---|---|---|---|---|
| W1.1 | **Confirm Mysten DevRel posture before starting** — short DM to a Mysten DevRel contact: "Building a Walrus-backed paid memory marketplace; want to compose with MemWal. Open to a 30-min call?" | DM | 0.5d | none |
| W1.2 | **POC: MemWal SDK inside Phala TEE.** Run `@mystenlabs/memwal` (or its TS SDK) inside a Phala-TEE-hosted node container; confirm it boots, attests, and can `Remember/Recall` with acceptable latency. If MemWal can't run inside Phala TEE, fall back to using `@mysten/walrus` + `@mysten/seal` directly. | new POC repo or `scripts/poc-memwal-in-tee.ts` | 1d | W1.1 (DevRel response not blocking; nice to align early) |
| W1.3 | **Implement `WalrusBlobStore` adapter** behind the existing `BlobStore` interface (or create the interface if missing). Quilt batching internal: queue chunks, flush at 50 chunks or 30s. Env-flag-controlled: `STORAGE_BACKEND=postgres\|walrus`. | `packages/sdk/src/brain/walrusBlobStore.ts` (new) + `packages/sdk/src/brain/blobStore.ts` (interface) + adapt `packages/sdk/src/brain/client.ts` | 1d | W1.2 |
| W1.4 | **Real-prod `SealKeyClient` swap.** Replace in-memory mock with `@mysten/seal`. Update interface signatures only if necessary. | `packages/sdk/src/cognitive/keyWrap.ts` + `packages/sui-sdk/` | 1d | none |
| W1.5 | **Implement `seal_approve_brain_query` Move policy.** Gates Seal key release on (a) brain ownership, (b) valid `PaymentReceipt` Sui object, (c) valid `KyaAttestation` (mirrored from ERC-8004 via existing `agentLinkOracle`). | `packages/sui-contracts/sources/brain_seal_policy.move` (new or extend existing stub) | 1d | W1.4 |
| W1.6 | **`/v3/brains/:id/sovereignty-proof` route + UI badge.** API reads each chunk's Walrus blob ID, hits Walrus directly, returns existence + signature. UI on `/brain/[id]` and `/marketplace/[id]` shows "🛡️ 100% on Walrus" or "X chunks pending". | `packages/api/src/routes/v3.ts` + `packages/frontend/app/brain/[id]/...` | 1d | W1.3 |
| W1.7 | **Smoke test end-to-end.** Publish a brain on Trustless tier → encrypt + Walrus-store → buyer pays → Phala TEE inference → answer rendered with attestation hash + Walrus blob IDs. | `scripts/smoke-trustless-tier.ts` | 1d | W1.3, W1.4, W1.5, W1.6 |
| W1.8 | **Cost-instrumentation.** Log per-brain Walrus storage cost into Prometheus `/metrics`. Verify the math: 100MB brain = ~$0.028/yr predicted vs actual. | `packages/api/src/lib/observability.ts` + middleware | 0.5d | W1.7 |

**Wave 1 success metric:** A brain published on the Trustless tier returns a verifiable answer to a paid query, with the per-brain storage cost logged and verifiable on `https://walruscan.com` (or equivalent block explorer).

**Wave 1 effort: ~7 working days.**

---

### Wave 2 — Distribution packages + tier-picker UX (Days 8–11)

**Goal:** OpenX is a one-import-swap for any MemWal user via MCP, Vercel AI SDK middleware, and a prominent tier-picker UX at brain-publish time. SDK published to public npm.

| # | Task | Files | Estimate | Dependencies |
|---|---|---|---|---|
| W2.1 | **Adopt MemWal verb naming in the public SDK.** `brainClient.upload(...)` → `brain.remember(...)`. `brainClient.chat(...)` → `brain.ask(...)`. Expose `analyze()` from `cognitiveMemoryService` consolidator. Add `restore(namespace)` route. | `packages/sdk/src/brain/client.ts` + `packages/sdk/src/index.ts` | 1d | none |
| W2.2 | **Publish `openx-sdk` to public npm.** Set up CI/CD; add LICENSE + README sections; semantic versioning at 0.1.0; document the four verbs. | `packages/sdk/package.json` (rename `@fhe-ai-context/sdk` → `openx-sdk`?) + `.github/workflows/publish.yml` (new) | 0.5d | W2.1 |
| W2.3 | **Ship `@openx/mcp` package.** MCP server wrapping the four verbs + `restore`. Auth via OpenX KYA + payment flow. Document for Claude Desktop, Cursor, MCP-aware clients. | new `packages/mcp/` workspace | 1d | W2.2 |
| W2.4 | **Ship `@openx/vercel-ai` middleware.** Auto-`recall` before generation; auto-`remember` after. Configurable per-brain pricing. | new `packages/vercel-ai/` workspace | 1d | W2.2 |
| W2.5 | **Two-tier publish picker UX.** On `/launch` and `/brain/new`, two cards (Standard vs Trustless) with live cost preview, encryption-during-compute claim, supported buyer rails, and brand URL pattern. | `packages/frontend/app/launch/...` + `packages/frontend/app/brain/new/...` | 1.5d | W1 done |

**Wave 2 success metric:** `npm i openx-sdk @openx/mcp @openx/vercel-ai` works for an external developer; a publicly-published example app uses each.

**Wave 2 effort: ~5 working days.**

---

### Wave 3 — Economics dashboard + branded URLs + namespaces (Days 12–14)

**Goal:** OpenX has a public `economics` page, branded `<seller>.wal.app/brain/<id>` URLs for Trustless-tier brains, and namespace-tier offerings.

| # | Task | Files | Estimate | Dependencies |
|---|---|---|---|---|
| W3.1 | **Public `/economics` page** with live calculator: "Your brain is X MB → Walrus = $Y/yr". Cost-comparison table vs Postgres, S3, Filecoin, Arweave. Tweet button. | `packages/frontend/app/economics/page.tsx` + `packages/frontend/components/CostCalculator.tsx` | 1d | none |
| W3.2 | **Walrus Sites + SuiNS integration**, `<seller>.wal.app/brain/<id>` URLs. At publish on Trustless tier, sellers can claim a SuiNS name; OpenX deploys a `config.json` shell to Walrus Sites; the seller's wallet pays Walrus storage. **Confirm `openx.wal.app` is available before starting.** | new `packages/walrus-sites/` (or extend frontend build pipeline) | 1.5d | W1.3 done |
| W3.3 | **Namespace as a first-class field on brain.** Each brain has N namespaces; each namespace independently priced + KYA-gated + Walrus-stored. Migration: existing brains get a default namespace `default`. | `packages/shared/migrations/008_namespaces.sql` (new) + `packages/api/src/routes/v3.ts` + `packages/frontend/app/brain/[id]/...` | 1d | W1 done |

**Wave 3 success metric:** `economics` page lives at openx.so/economics; ≥1 Trustless-tier brain has a working `<seller>.wal.app/brain/<id>` URL; ≥1 brain ships with multi-namespace pricing.

**Wave 3 effort: ~3.5 working days.**

---

### Total effort summary

| Wave | Goal | Working days |
|---|---|---|
| Wave 1 | Storage substrate swap + sovereignty proof | 7 |
| Wave 2 | Distribution packages + tier picker UX | 5 |
| Wave 3 | Economics dashboard + branded URLs + namespaces | 3.5 |
| **Total** | **OpenX Trustless tier shipped** | **~15.5 days** |

Add a few days of buffer (deploy + bug-fix + ecosystem-partnership conversation) → **~18-day calendar window** to ship a full Trustless tier on real Sui + Walrus + Seal mainnet, with distribution packages and branded URLs.

---

## Parallel BD / partnership track

Run alongside engineering, owned by Pham (BD).

| # | Activity | Estimate | Outcome target |
|---|---|---|---|
| BD.1 | DM Mysten DevRel: short pitch. Reference `02-market-intelligence.md` ("compose, not compete") and `04-walrus-openx-gap-and-fit.md` (matrix). | 1h | Reply within 5 days; book a 30-min call |
| BD.2 | DM Phala Network DevRel: TEE-attested inference reading from Walrus blobs is press-worthy. Co-author technical post idea. | 1h | Reply; potentially co-publish during Wave 1 announcement |
| BD.3 | Ping Lauren Dutton (Fhenix DevRel): the Standard tier is the EVM mirror of the Trustless tier; both ecosystems benefit from the shared pitch. | 1h | Confirm Buildathon track stays open |
| BD.4 | Sui Overflow / Walrus Session 3 calendar check. | 0.5h | If a hackathon window aligns, target as Wave-3 launch event |
| BD.5 | Mem0 / Letta / Zep — open partnership conversations with the language *"You own centralized agent memory; we own paid web3-native memory; let's talk referral integration"*. | 2h | Initial conversations; not blocking |
| BD.6 | Twitter/X thread when Wave 1 ships: *"I cut OpenX storage cost 5× by moving to Walrus. Here's the math."* + screenshot of `/economics` page. | 1h | Public proof; viral potential |

---

## Success metrics — 30 days post-Wave-1

| Metric | Target | Measurement |
|---|---|---|
| Brains published on Trustless tier (storage = Walrus) | ≥ 5 | `SELECT count(*) FROM brains WHERE storage_tier = 'trustless'` |
| External sellers (not OpenX team) on Trustless tier | ≥ 1 | distinct owner addresses excluding team wallets |
| Per-brain storage cost vs Postgres baseline | ≥ 5× cheaper | Prometheus metric `walrus_storage_cost_usd_per_brain_per_year` |
| Buyers paying via `sui-usdc` rail | ≥ 1 | `mpp_sessions` + payment-rail label |
| Mysten DevRel response | ≥ 1 reply | DM thread |
| OpenX in Walrus newsletter or blog post | ≥ 1 mention | manual tracking |
| `openx-sdk` npm downloads (cumulative) | ≥ 100 | npm registry |
| Sovereignty-proof page renders successful for ≥ 95% of brains | ≥ 95% | Prometheus `/v3/brains/:id/sovereignty-proof` success rate |
| Twitter mentions of OpenX × Walrus × MemWal | ≥ 5 | manual tracking |
| Trustless-tier brand URLs (`<seller>.wal.app/brain/<id>`) live | ≥ 3 | dashboard count |

---

## Risk register (high/medium only)

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| Mysten changes MemWal SDK shape mid-build | Medium | Low–Medium | Adapter pattern (`WalrusBlobStore` wraps it); pin SDK version; weekly upstream check |
| MemWal cannot run usefully inside Phala TEE | Low–Medium | Medium | Fall back to `@mysten/walrus` + `@mysten/seal` direct integration (still ships Wave 1; loses MemWal-as-substrate marketing point) |
| `openx.wal.app` SuiNS name unavailable | Low | Low | Pick a similar name (e.g., `openx-mem.wal.app`); not blocking |
| Mysten DevRel doesn't engage | Low | Low–Medium | Ship anyway; the technical integration stands on its own; revisit partnership at Wave 3 |
| Walrus mainnet outage during launch | Low | High | Health-check; fall back to "tier degraded" UI banner; offline buffer of ~24h Postgres-cached chunks for active brains |
| WAL token volatility breaks unit economics | Low (post-USD-pegging) | Low | Walrus's USD-pegged pricing handles this; recompute monthly |
| Engineering velocity slips below 1 task/day | Medium | Medium | Pre-commit to 14-day window; daily standups (with self if solo); cut Wave 3 first if forced to descope |

---

## What success looks like in 30 days

1. **OpenX Trustless tier is live on real Sui + Walrus + Seal mainnet.** A brain published on Trustless tier returns a paid, attested answer to a buyer using the `sui-usdc` rail.
2. **The `openx-sdk` is on public npm**, and an external dev has built something with it (even a toy example app counts).
3. **Mysten DevRel has acknowledged OpenX** — either via a blog mention, a tweet RT, or a partnership-conversation reply.
4. **The economics dashboard has been tweeted at least once with positive reception.** "$0.028/year per brain forever, on Walrus" is a sharable artifact.
5. **At least one brand URL `<seller>.wal.app/brain/<id>` is live** for an external seller.
6. **OpenX's storage costs are documented as 5× cheaper than the Postgres baseline** in Prometheus / metrics dashboard, with the comparison made visible on `/economics`.

That's a full product-step forward, a defensible market position, and an unlocked ecosystem partnership — for ~18 days of focused work.

---

## What this session is *not*

- Not a contract spec — see `packages/sui-contracts/sources/*.move` and `packages/contracts/contracts/v2/*.sol`.
- Not a UX brief — partial copy-and-tier-picker in `05-`; full UX brief should follow once Wave 1 lands and the design surface is stable.
- Not a financial-model — see existing `docs/USP_BRIEF.md` for kill-criteria; this session adds storage-cost-side numbers but doesn't re-baseline the 30-day kill criteria.
- Not a hackathon submission — Track A (Fhenix Buildathon) remains the primary submission per [`fhenix/04-upgrade-plan.md`](../../fhenix/2026-05-29-buildathon-and-openx-upgrade/04-upgrade-plan.md). This session opens Track B (Sui + Walrus) as parallel infrastructure work that can also be submitted to Sui Overflow / Walrus Session 3 if the calendars align.

---

## Final 30-second take-away

> **OpenX's defensible space narrowed but sharpened.** MemWal owns personal agent memory on Walrus — that war is over. **OpenX owns *paid* web3-native agent memory** — payments + marketplace + KYA + encryption-during-compute. ~18 working days of focused work ships the Trustless tier on top of MemWal as the storage substrate. The pitch to Mysten: *"We don't compete with MemWal. We monetize it."* The pitch to sellers: *"Your brain costs $0.028/year to keep online forever, verifiably."* The pitch to buyers: *"You can pay any of nine rails. The platform is cryptographically blind."* All three pitches are simultaneously true; that's why the bet is good.
