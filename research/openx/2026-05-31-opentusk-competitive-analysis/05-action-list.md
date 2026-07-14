# 05 — Action List & 14-Day Execution Plan (OpenTusk-Aware)

> *Concrete, sequenced. Combines this session's findings with the companion Walrus session into a single execution path. Where the two overlap, the work is counted once.*

## Two-line strategy

> **Reframe OpenX as the *agent-payments marketplace overlay* on top of any Walrus-class storage** (OpenTusk, MemWal, or direct Walrus). Adopt OpenTusk's three highest-leverage ergonomics (MCP server, invite codes, local-only semantic search), ship the "Import from OpenTusk" composition flow, and land the **"OpenTusk stores. OpenX pays."** positioning — all in 14 working days.

## How this combines with the companion Walrus session

This file is a supplement to [`../2026-05-31-walrus-integration-and-memory-thesis/06-action-list.md`](../2026-05-31-walrus-integration-and-memory-thesis/06-action-list.md). Many tasks are shared. The combined plan still ships in **~14 working days** because:

| Task source | Tasks |
|---|---|
| **Walrus session only** | Storage substrate swap (Walrus + Seal), `WalrusBlobStore` adapter, `seal_approve_brain_query` policy, sovereignty-proof route, economics page, Walrus Sites brand URLs |
| **OpenTusk session only** | Invite-code multi-agent UX, local-only semantic search, "Import from OpenTusk" flow, native client integrations, positioning re-launch |
| **Shared** (count once) | MCP server (both sessions list it), Vercel AI middleware (companion only — keep), tier-picker UX (companion lists it; this session adds an "Import from OpenTusk" tab) |

If you've already read the companion session, the additive tasks below are what's new.

## Three-wave plan (combined)

### Wave 1 — Storage substrate + ergonomic wins (Days 1–7)

| # | Task | Source | Estimate |
|---|---|---|---|
| W1.1 | DM Mysten DevRel + Phala DevRel + Lauren Dutton (Fhenix) | both | 1h |
| W1.2 | POC: MemWal SDK in Phala TEE; fall back to Walrus+Seal direct if blocked | Walrus | 1d |
| W1.3 | `WalrusBlobStore` adapter + Quilt batching | Walrus | 1d |
| W1.4 | `SealKeyClient` real-prod swap | Walrus | 1d |
| W1.5 | `seal_approve_brain_query` Move policy | Walrus | 1d |
| W1.6 | `/v3/brains/:id/sovereignty-proof` route + UI badge | Walrus | 1d |
| W1.7 | **`@openx/mcp` package — 24+ MCP tools** | OpenTusk-derived | 2-3d |
| W1.8 | **Invite-code multi-agent UX (`oxinv_…`) + `/agents` dashboard** | OpenTusk-derived | 2d |
| W1.9 | **`@openx/local-indexer` package — local-only semantic search** | OpenTusk-derived | 3d |
| W1.10 | Smoke test end-to-end | both | 1d |

**Wave 1 total: ~14 days.** This is where the calendar overflow shows up — both Wave 1's are aggressive. **Cut: defer the OpenTusk-derived items to Wave 2 if forced; ship the storage substrate first.**

**Recommended sequencing within Wave 1**:
- Days 1–4: Walrus storage substrate (W1.1–W1.6).
- Days 5–6: MCP server (W1.7) — distribution win.
- Day 7: smoke test + first Trustless brain published (W1.10).

**Wave 1 success metric:** A brain published on the Trustless tier returns a verifiable answer to a paid query, with the per-brain storage cost logged. AND `npx @openx/mcp` works in Claude Desktop end-to-end for an external developer.

### Wave 2 — OpenTusk composition + invite codes + local search (Days 8–11)

| # | Task | Source | Estimate |
|---|---|---|---|
| W2.1 | **"Import from OpenTusk" flow** (Move policy + adapter + OAuth) | OpenTusk | 4d |
| W2.2 | Invite-code multi-agent UX (if deferred from Wave 1) | OpenTusk-derived | 2d |
| W2.3 | Local-only semantic search package (if deferred from Wave 1) | OpenTusk-derived | 3d |
| W2.4 | Native Claude Code / Claude Desktop / Cursor / OpenClaw integration docs | OpenTusk-derived | 2d (after MCP server) |
| W2.5 | `openx-sdk` published to npm with MemWal verb naming | Walrus | 1d |

**Wave 2 total: ~6–10 days depending on what carried over.**

**Wave 2 success metric:** External developer can take an OpenTusk shared vault and publish an OpenX brain in ≤ 5 minutes. Buyer can pay + query that brain via Phala TEE. Multi-agent owner has 3 agents under one account via invite codes.

### Wave 3 — Positioning re-launch + economics + branded URLs (Days 12–14)

| # | Task | Source | Estimate |
|---|---|---|---|
| W3.1 | Public `/economics` page with cost calculator | both | 1d |
| W3.2 | Walrus Sites + SuiNS for `<seller>.wal.app/brain/<id>` | Walrus | 1.5d |
| W3.3 | **Land the "OpenTusk stores. OpenX pays." positioning across hero, marketing, Mysten DevRel pitch** | OpenTusk-derived | 1d |
| W3.4 | Twitter/X campaign + OpenTusk Discord cross-post | OpenTusk-derived | 0.5d |
| W3.5 | Vercel AI SDK middleware package | Walrus | 1d (if not in Wave 2) |

**Wave 3 success metric:** `/economics` is live; ≥ 1 external `<seller>.wal.app/brain/<id>` URL exists; the positioning has been published in at least 3 channels (homepage, OpenTusk-targeted tweet, Mysten DevRel pitch).

---

## Parallel BD / partnership track

The OpenTusk-aware additions to the BD plan from the companion session.

| # | Activity | Estimate | Outcome target |
|---|---|---|---|
| BD.A1 | DM **OpenTusk team** (whoever runs `@opentusk` on X / `github.com/opentusk-ai`): "Building a paid marketplace overlay; want to support OpenTusk vaults as a first-class storage source. Open to a 30-min call?" | 1h | Reply within 5 days; book a 30-min call. Even if no formal partnership, a quiet "okay we won't break your integration" is worth gold. |
| BD.A2 | Cross-post the "OpenTusk stores. OpenX pays." launch tweet to OpenTusk's Discord (in the appropriate channel — *first asking if it's welcome*) | 30 min | At least 5 OpenTusk users click through to OpenX |
| BD.A3 | Email outreach to 10 known OpenTusk power users (publicly listed sellers / GitHub issuers / blog mentions) with the Import flow demo | 4h | 3+ replies; 1+ tries the Import flow |
| BD.A4 | Sui Foundation + Mysten DevRel pitch using the [`02-head-to-head.md`](./02-head-to-head.md) matrix as the visual aid | 2h | Position OpenX in the Sui agentic-stack official narrative as "the marketplace layer" |
| BD.A5 | Joint blog post with OpenTusk if they're game (long-shot but worth asking): *"How OpenTusk and OpenX compose"* | 1d | Even without OpenTusk's participation, OpenX can publish a single-author version showing the architecture |

The first call (BD.A1) determines a lot: if OpenTusk's team is welcoming, OpenX accelerates; if they're cold, OpenX still ships but uses OpenTusk's *public API* without the brand cooperation, which is fine.

## Risk register (updated)

The risk register from the companion session still applies. New risks specific to OpenTusk:

| Risk | Probability | Impact | Mitigation |
|---|---|---|---|
| OpenTusk team views OpenX as a parasite + actively rate-limits or breaks the integration | Low | Medium | Public OpenTusk API is open and rate-limited the same as for everyone; if rate-limited, fall back to seller's own API key (each agent has one) and instruct the seller to set up auth themselves. |
| OpenTusk pivots to add a marketplace within their product, becoming a direct competitor | Low | Medium | Their architecture (private allowlists + SaaS billing) is hard to retrofit; OpenX's payments + KYA + TEE is a 6-month head start; *positioning* says "we compose," which makes a future pivot embarrassing for them |
| The "Import from OpenTusk" flow technically works but is rarely used (sellers prefer to upload directly to OpenX) | Medium | Low | Even if low-volume, the existence of the flow is a *story* — it lets OpenX claim storage-agnosticism, which is a positioning win regardless of usage. |
| Sui-ecosystem developers default to OpenTusk for storage and never look at OpenX | Medium | Medium | Land the positioning hard; ship the Import flow; show concrete revenue from a demo brain on the seller's first publish |
| Mysten DevRel double-promotes OpenTusk over OpenX | Medium | Medium | Different categories; both can ship side-by-side. Pitch OpenX as "the marketplace layer that makes OpenTusk + MemWal users into earners." |

## Success metrics — 30 days post-Wave-1

| Metric | Target | Measurement |
|---|---|---|
| Brains published on Trustless tier | ≥ 5 | DB query |
| Brains published using OpenTusk-as-source | ≥ 3 | DB filter on `storage_backend = 'opentusk'` |
| External sellers (not OpenX team) | ≥ 1 | distinct owner addresses excluding team wallets |
| Per-brain storage cost vs Postgres baseline | ≥ 5× cheaper | Prometheus metric |
| Buyers paying via `sui-usdc` rail | ≥ 1 | payment-rail label |
| MCP server installs (cumulative) | ≥ 100 | npm registry for `@openx/mcp` |
| Local-indexer installs (cumulative) | ≥ 50 | npm registry for `@openx/local-indexer` |
| Multi-agent owners with ≥ 2 agents under one account | ≥ 3 | dashboard query |
| Mysten DevRel response | ≥ 1 reply | DM thread |
| OpenTusk team response (BD.A1) | ≥ 1 reply | DM thread |
| OpenX in Walrus / Sui / OpenTusk newsletter or blog | ≥ 1 mention | manual tracking |
| Twitter mentions of "OpenTusk stores. OpenX pays." (or similar) | ≥ 5 | manual tracking |
| Sovereignty-proof page renders successful | ≥ 95% of brains | Prometheus |
| Trustless brand URLs (`<seller>.wal.app/brain/<id>`) | ≥ 3 | dashboard count |

## What success looks like in 30 days

1. **OpenX Trustless tier is live on real Sui + Walrus + Seal mainnet.** A brain published on Trustless tier returns a paid, attested answer to a buyer using the `sui-usdc` rail.
2. **The "Import from OpenTusk" flow has been used by ≥ 3 sellers**, with ≥ 1 of them an external (non-team) user.
3. **`@openx/mcp` and `@openx/local-indexer` are on public npm**, with measurable adoption (>100 + >50 installs).
4. **Multi-agent invite-code flow has been used** by at least 3 owners, each registering ≥ 2 agents.
5. **The "OpenTusk stores. OpenX pays." positioning has been published** in at least 3 channels and produced ≥ 5 organic mentions.
6. **OpenX has acknowledged contact with OpenTusk's team** (whether or not formal partnership) and has not been blocked / rate-limited.
7. **Mysten DevRel has cited OpenX** in a Sui-ecosystem newsletter or social channel as the marketplace layer.
8. **The economics dashboard at `/economics` is live**, showing OpenX's storage-cost asymmetry vs Postgres / Filecoin / Arweave / S3.

That's a full product-step forward, a clear ecosystem position, and unblocked partnerships — for ~14 days of focused work.

---

## Final 30-second take-away

> **OpenTusk is real, well-built, and shipping on Sui — but in a different category than OpenX. The right strategic move is to absorb their 3 highest-leverage ergonomics (MCP server, invite codes, local search), ship "Import from OpenTusk" as a composition flow, and land "OpenTusk stores. OpenX pays." as the positioning anchor in Sui-ecosystem channels. ~14 working days. The result: OpenX is the marketplace layer that turns *any* Walrus-class agentic storage into agentic income, and Mysten + OpenTusk + MemWal all become OpenX's transitive partners rather than competitors.**

> **The bet remains good. The market just got more interesting, not more crowded.**
