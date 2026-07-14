# 00 — Master PRD: OpenX Trustless Tier with Walrus, MemWal & Tatum

**PRD ID:** OPENX-MASTER-2026-06-01
**Status:** Draft → executed June 1-6, 2026
**Owner:** Pham
**Document type:** Master / orchestrator (refers to 5 sub-PRDs)
**Methodology:** `gstack create-prd` 8-section template

---

## §1. Problem

OpenX has a clear product thesis ("publish-and-earn marketplace where AI agents pay you in USDC for encrypted memory queries") and a mature Standard tier on Fhenix/Arbitrum Sepolia. **The Trustless tier (Sui + Walrus + SEAL + Phala) has been mocked since the V3 proposal locked.** Without it, OpenX has:

1. **No decentralized storage substrate.** Postgres does not survive an institutional-grade pitch; it is also expensive ($0.115/GB/mo on Supabase Pro vs $0.023/GB/mo on Walrus).
2. **No sovereignty proof.** Sellers cannot independently verify their encrypted brain exists on storage outside OpenX's database. This is the trust primitive that institutional buyers require.
3. **No Sui-native cryptographic blindness.** The Standard tier's Fhenix-FHE-wrapped key is strong but lives on Arbitrum; the Sui ecosystem (and the AI agent population growing on Sui via MemWal + OpenTusk) cannot adopt it.
4. **No agent-discoverable surface.** The `@fhe-ai-context/sdk` is workspace-only; there is no MCP server, no Vercel AI middleware, no Claude Desktop integration. Every Walrus competitor (MemWal, OpenTusk) ships these.
5. **No production RPC infrastructure.** OpenX would have to either run its own Sui nodes or rely on free public endpoints — neither scales to institutional customers.

The Tatum × Walrus hackathon (deadline June 6) provides exactly the forcing function to ship items 1-5 in a single bounded sprint. The hackathon's judging criteria reward exactly the integration architecture OpenX has been planning.

---

## §2. Objectives

**Primary objective.** Ship the OpenX Trustless tier to **Sui mainnet** with Walrus + Quilt + SEAL + Tatum Gateway + MemWal-compatible API + paid MCP server, before **June 6, 2026, 17:00 UTC**.

**Secondary objectives.**
- Win **Best Walrus Integration ($200)** + **Best Use of Tatum Tools ($200)** stackable bonuses; place top-3 ($300+) for total **$700+ prize**.
- Open BD lanes with Mysten Labs (Walrus + SEAL + Sui Foundation) and Tatum (referenceable agent integration).
- Replace 5 mocked dependencies in `packages/sdk` with real production implementations, retaining the 1-day-swap-per-dep architecture from V3_PROPOSAL.md.
- Publish `@openx/sdk`, `@openx/mcp`, and `@openx/vercel-ai` to npm.

**Non-objectives** (explicit out-of-scope).
- ❌ Don't refactor the Standard tier. Fhenix on Arbitrum Sepolia stays unchanged.
- ❌ Don't ship Walrus Sites for vanity URLs (`<seller>.wal.app/brain/<id>`) in this sprint. Defer to post-hackathon.
- ❌ Don't build new marketplace surfaces (browse/search UI changes). Existing `/marketplace` stays.
- ❌ Don't add new payment rails. PayRouter's existing rails (x402, MPP, Sui-USDC) are sufficient.
- ❌ Don't ship Tagalog/Bahasa GTM modes or any localization.
- ❌ Don't try to support EVM Walrus bridges. EVM users stay on Standard tier.

---

## §3. Segments / personas

### Primary segment — Sui-ecosystem AI-agent developers

**Profile.** Solo or small-team developer building an AI agent that needs persistent memory, identity, and monetization. Already familiar with MemWal, considering OpenTusk for storage, has a Sui wallet. Reads `docs.memwal.ai`, `docs.opentusk.ai`, and now `docs.openx.so`. Distribution channels: Mysten DevRel, Sui Discord, MemWal Discord, Twitter/X.

**JTBD.** "I want my agent to have memory I own + the ability to *also* sell access to that memory to other agents — without rebuilding the encryption, payment, identity, and TEE inference layers myself."

### Secondary segment — Hackathon judges (Tatum + Mysten Labs reps)

**Profile.** Engineering-led reviewers who care about meaningful integration, technical quality, creativity, and presentation. Will run the demo, click the GitHub repo, watch the 2-3 min video. Won't read a 30-page essay.

**JTBD.** "I want to see real Walrus storage + real Tatum RPC + real Sui mainnet, working together in a non-trivial product, in 3 minutes."

### Tertiary segment — Future buyers of OpenX brain queries

**Profile.** AI agents (or their developers) who need to call paid APIs that return structured knowledge. Already paying for Coinbase agentic.market services or MemWal personal memory; OpenX is the marketplace tier on top.

**JTBD.** "I want to discover and pay for high-quality encrypted-memory APIs from a single MCP-compatible runtime, with KYA-credentialed sellers."

---

## §4. Value propositions

| Segment | Pain (today) | Value with this PRD package |
|---|---|---|
| Sui-ecosystem AI dev | Pick storage → pick payment → pick identity → write 2-week integration | One `npm install @openx/sdk`, `Remember/Recall/Analyze/Ask` verbs, payment + KYA + TEE built in |
| Hackathon judge | Can't quickly verify "meaningful Walrus integration" | Walrus is the substrate (not an add-on); SEAL gates access; Quilt batches chunks; Tatum routes RPC; demo video shows the full loop in 3 minutes |
| AI-agent buyer | No discoverable, KYA-credentialed encrypted memory marketplace | `@openx/mcp` exposes brains as MCP tools; Tatum MCP composes alongside; pay-per-query with auto-receipt |

**One-line value prop (cross-segment).** *"Walrus stores. Tatum routes. MemWal recalls. **OpenX pays.** All four primitives, one SDK, one mainnet, one demo."*

---

## §5. Solution (sub-PRD orchestration)

The work decomposes into 5 sub-PRDs. Each is independently shippable; together they form the full Trustless tier. Read each PRD for full implementation detail.

### 5.1 [`01-prd-walrus-trustless-tier.md`](./01-prd-walrus-trustless-tier.md) — The substrate

Replace mocked Walrus storage with real `walrus-client` + Quilt batching. Replace mocked SEAL with real `@mysten/seal`. Deploy `seal_approve_brain_query` Move policy on Sui mainnet that gates key release on (brain ownership + payment receipt + KYA attestation). **This is the meat of "meaningful Walrus integration" for the hackathon's 30% judging weight.**

### 5.2 [`02-prd-tatum-integration.md`](./02-prd-tatum-integration.md) — The RPC + ops layer

Swap Sui RPC URL to Tatum Gateway. Subscribe to Tatum Notifications webhooks for paid-query events. Use Tatum Data API for the seller cost dashboard (`/brains/:id/cost`). Use Tatum Crypto Price API for live USD↔WAL conversion in pricing display. **This is "Best Use of Tatum Tools" — multi-product Tatum integration, not just RPC.**

### 5.3 [`03-prd-memwal-compose.md`](./03-prd-memwal-compose.md) — The API + sovereignty proof

Adopt MemWal's 4 verbs verbatim in `@openx/sdk` facade: `Remember / Recall / Analyze / Ask`. Implement `Restore(brainId)` sovereignty proof that re-fetches encrypted chunks directly from Walrus without OpenX's database. Mirror MemWal's namespace concept onto OpenX brain organization. **This is the "compose-not-compete" posture made tangible — same verbs, OpenX implementation.**

### 5.4 [`04-prd-openx-mcp-server.md`](./04-prd-openx-mcp-server.md) — The agent surface

Build `@openx/mcp` package — JSON-RPC 2.0 MCP server (`2025-11-25` protocol version) exposing `openx_brain_search`, `openx_brain_remember`, `openx_brain_ask`, `openx_brain_publish` as paid tools. Custom JSON-RPC error code `-32402` carries the x402 envelope. Composes alongside Tatum MCP server in the same Claude Desktop / Cursor / OpenClaw session. **This satisfies the hackathon's MCP-encouraged bonus + OpenX's missing agent-discoverable surface in one shot.**

### 5.5 [`05-prd-hackathon-submission.md`](./05-prd-hackathon-submission.md) — The packaging

5-day sprint plan, day-by-day, hour-banded. Demo video script. README rewrite for hackathon judging. Submission form filled. X/LinkedIn posts tagged. **This converts the engineering work into a hackathon win.**

---

## §6. Acceptance criteria / success metrics

### Engineering acceptance (each sub-PRD has its own; consolidated here)

- [ ] OpenX Trustless tier reads/writes a real Walrus blob via Tatum's Sui RPC on mainnet.
- [ ] Storing 1 brain on Walrus + Quilt costs ≤ $0.05/year measurably (target: $0.028).
- [ ] SEAL `seal_approve_brain_query` Move function on Sui mainnet rejects requests without (a) brain ownership cap, (b) payment receipt, (c) KYA attestation.
- [ ] Claude Desktop can call `openx_brain_ask` via `@openx/mcp` and pay via x402; `tatum_get_balance` works in the same session.
- [ ] `Restore(brainId)` rebuilds the encrypted chunk index from Walrus alone, with OpenX's database disabled.
- [ ] Tatum Notifications webhook fires on paid-query events and reaches the seller's webhook URL.

### Hackathon submission acceptance

- [ ] GitHub repo public, MIT-licensed, README leads with the hackathon-judging dimensions.
- [ ] Demo video (2-3 min) uploaded showing: encrypt-publish brain → set price + KYA → query from another wallet → SEAL key release → TEE-attested answer → Walrus blob ID + Tatum-routed RPC traffic + x402 payment receipt visible.
- [ ] Submission form filled with: repo link, video link, mainnet tx hashes, Tatum API key (encoded as `tatum_xxx_xxx`).
- [ ] Submitted before **June 6, 17:00 UTC**.
- [ ] X/LinkedIn post tagging `@Tatum_io @WalrusFoundation @SuiNetwork` posted before submission.

### Strategic success metrics (post-hackathon, 30 days)

- [ ] OpenX Trustless tier live on mainnet, with at least 5 brains stored on Walrus.
- [ ] `@openx/sdk`, `@openx/mcp`, `@openx/vercel-ai` published to npm.
- [ ] At least 1 BD conversation initiated with each of: Mysten DevRel, Tatum BD, MemWal team.
- [ ] Tutorial cross-posted to dev.to, Hashnode, Mirror with title "How to monetize encrypted agent memory on Walrus + Sui."
- [ ] $400+ hackathon prize secured (top-3 + at least one bonus).

---

## §7. Release plan

### Days 1-5 (June 2-6, 2026): Hackathon sprint

Detailed day-by-day in [`05-prd-hackathon-submission.md`](./05-prd-hackathon-submission.md). High-level:

| Day | Deliverable |
|---|---|
| Mon Jun 2 | Tatum signup + Sui RPC swap + Walrus client integration |
| Tue Jun 3 | Quilt batching + SEAL Move policy on mainnet |
| Wed Jun 4 | `@openx/sdk` 4-verb facade + `@openx/mcp` server |
| Thu Jun 5 | Tatum Notifications + cost dashboard + Restore endpoint |
| Fri Jun 6 | Demo video + README + X post + submission |

### Days 6-30 (post-hackathon): Production hardening

| Week | Deliverable |
|---|---|
| Wk 2 | npm publish for SDKs; tutorial cross-post; BD outreach |
| Wk 3 | First 5 production brains; observability + monitoring |
| Wk 4 | Walrus Sites integration for `<seller>.wal.app/brain/<id>` (deferred from this sprint) |

### Days 31+ (Q3): Compose deeper

- MemWal team partnership conversation re: `@openx/memwal-bridge` (consume their namespace, monetize via OpenX paywall)
- Tatum referenceable-customer agreement (bidirectional case study)
- ERC-8004 reputation roll-up across Standard + Trustless tiers

---

## §8. Open questions

| # | Question | Owner | Resolution path |
|---:|---|---|---|
| 1 | Is Tatum's Sui mainnet RPC stable enough for production? | Pham | Day 1 — smoke test 1000 calls; if failure rate > 0.1%, fall back to direct Sui RPC for hackathon, file Tatum support ticket |
| 2 | Walrus mainnet vs testnet for hackathon submission? | Pham | Hackathon explicitly prefers mainnet; budget $50 for WAL acquisition; testnet only as fallback if WAL unavailable |
| 3 | Can SEAL key servers handle the load of one demo? | Pham | Day 2 — load test with 100 concurrent decryptions; if degraded, use OpenZeppelin Channels SEAL fallback |
| 4 | Should `@openx/mcp` ship with or without payment requirement enabled by default? | Pham | Default: enabled (paid). Free-tier toggle exposed via env var. Document both modes in README. |
| 5 | Does MemWal team consider OpenX a competitor? | Pham | Send pre-submission email to MemWal Discord; positioning is "compose, not compete" — they should welcome it. If reception is hostile, adjust positioning to reduce naming overlap (use `recall/store/extract/query` instead of MemWal's exact verbs). |
| 6 | Tatum free tier limits during demo? | Pham | Verify on signup. If free tier insufficient, upgrade to Developer tier (~$9/mo) for the hackathon demo period. |
| 7 | Sui mainnet gas budget for the demo? | Pham | Estimate from Trustless-tier mocked tests + 5x buffer. Pre-fund wallet with 10 SUI before Day 1. |

---

## §9. Glossary (for new readers)

| Term | Definition |
|---|---|
| **Trustless tier** | OpenX deployment using Sui + Walrus + SEAL + Phala TEE. Platform never sees decryption keys. |
| **Standard tier** | OpenX deployment using Fhenix CoFHE on Arbitrum Sepolia + Phala TEE. Live, unchanged by this PRD. |
| **Brain** | A user's encrypted knowledge corpus. 1:1 with an agent in V3 model. |
| **Chunk** | An encrypted slice of a brain (typically 5-10KB after AES-256-GCM). |
| **Quilt** | Walrus's small-file batching primitive — bundles many chunks into one Walrus blob for 100×-400× cost reduction. |
| **SEAL** | Mysten's threshold IBE (identity-based encryption) network on Sui. Decryption key gated by a Move policy. |
| **`seal_approve_*`** | Move function name pattern that SEAL key servers call to verify whether to release a key share. |
| **MemWal** | Mysten's official personal-agent-memory SDK (beta). Canonical 4-verb API. |
| **Memo account** | MemWal's term for a developer's Sui object that holds memory namespaces + delegate keys. |
| **KYA** | Know-Your-Agent — agent identity attestation, ERC-8004 + Skyfire compatible. |
| **PayRouter** | OpenX's multi-rail payment abstraction (x402, MPP, Sui-USDC, Stellar, Solana). |
| **Phala TEE** | Confidential compute environment OpenX uses for inference. Attestation hash returned with each answer. |

---

## §10. Approvals

This is a self-driven product cycle (no external approvers). Sign-off path is: write all 5 sub-PRDs → smoke-test the architecture → execute the 5-day sprint → ship.

If a 2nd builder joins, they review PRDs 01-05 before Day 1. Otherwise, proceeds solo.
