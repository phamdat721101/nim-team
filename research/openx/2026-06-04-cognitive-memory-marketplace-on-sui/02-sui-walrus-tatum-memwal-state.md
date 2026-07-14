# 02 — Sui + Walrus Memory + Tatum + Seal/Nautilus Deep Dive (June 4, 2026)

> *What each of these primitives ships today, what each cannot ship, and how OpenX composes on top.*

## §1. The Sui Stack S2 — full picture (June 2026)

Adeniyi Abiodun (Mysten co-founder) introduced **Sui Stack (S2)** in late 2025 as a roadmap to transition Sui from "Layer 1 blockchain" to "end-to-end decentralized development platform by end of 2026." S2 is now a 4-layer narrative explicitly named in Mysten marketing:

```
LAYER 4 — APPLICATIONS (where OpenX lives)
          Cognitive memory marketplaces, agent-DeFi, gaming-AI, social-AI
          ─────────────────────────────────────────────────────────────
LAYER 3 — Sui blockchain (Move + PTBs + objects)
          • Programmable Transaction Blocks (PTBs) — atomic multi-call
          • Object model — first-class digital ownership
          • Sub-second finality (Mysticeti consensus, ~390ms)
          • Sponsored gas via Enoki (gasless UX)
          • Gasless USDC transfers (May 20, 2026)
          • zkLogin — Web2 OAuth → Sui address (no seed phrase)
          ─────────────────────────────────────────────────────────────
LAYER 2 — Seal + Nautilus (verifiable computation + access)
          • Seal: threshold IBE + Move-policy access control
          • Nautilus: TEE-based verifiable offchain compute (NEWER)
          ─────────────────────────────────────────────────────────────
LAYER 1 — Walrus + Walrus Memory (verifiable data + portable memory)
          • Walrus: erasure-coded blob storage, $0.023/GB/mo USD
          • Quilt: small-file batching, 100×–400× cost reduction
          • Walrus Memory (June 3, 2026 launch): 4-verb agent-memory SDK
          • Walrus Sites: static-site hosting on Walrus + SuiNS
```

**OpenX composes layers 1, 2, and 3 in one product.** Most projects compose 1 (Walrus only). Some compose 1+2 (Walrus + Seal — OpenTusk). Almost none compose 1+2+3 (Walrus + Seal + Sui Move objects + PTBs — OpenX Trustless tier).

## §2. Walrus Memory — what it ships at launch (June 3, 2026)

**Source:** PRNewswire / Decrypt / Yahoo Tech / Brief Glance / KuCoin News, all dated June 3-4, 2026.

### What Walrus Memory provides

| Surface | Status |
|---|---|
| **4 verbs:** `Remember / Recall / Analyze / Ask` | live |
| `Restore` infrastructure verb (rebuild from Walrus) | live |
| TypeScript SDK | live |
| Python SDK | live |
| Direct integration: **Claude** | live at launch |
| Direct integration: **ChatGPT** | live at launch |
| Direct integration: **Gemini** | live at launch |
| OpenClaw plugin | live |
| NemoClaw plugin | live |
| Vercel AI SDK middleware | live |
| MCP server | live |
| Dashboard (`memwal.ai` mainnet, transitioning) | live |
| Encrypted by default (Seal) | live |
| Programmable access permissions | live |
| Multi-agent shared memory | live |
| zk-proofed verifiability (per ChainGPT framing) | live |

**Strategic framing from Mysten:** *"agentic memory is a mirror of ourselves"* — Kostas Chalkias, co-founder + Chief Cryptographer. The launch positions Walrus Memory as **the personal-memory layer for AI agents**, with explicit "share memory with other agents" language.

### What Walrus Memory does NOT ship

| Capability | Why it's absent (architectural reason) |
|---|---|
| **Marketplace / catalog** | The hosted-relayer model is per-developer's-account; no public-discovery surface. Adding it would require a separate product. |
| **Per-query payment** | The SDK is free-tier-by-design. Pricing model is subscription via Mysten / cloud bill. |
| **KYA / agent reputation** | Delegate keys are scope+expiry only — no reputation read at access time. |
| **Encryption-during-compute** | Relayer holds the delegate key for embedding work; relayer can technically decrypt. By design — required to do similarity search. |
| **Cognitive consolidation L1→L5** | `Analyze` is single-pass extraction; no episodic→semantic→procedural→workflow→reflective promotion. |
| **Workflow primitives** | No DAG-of-steps storage; "memory space" is a flat namespace. |
| **Sovereignty-proof endpoint enforced for institutional audit** | `Restore` is developer-self-service; not an audit primitive. |
| **Multi-rail payment** | No payment surface at all. |

**Critical design insight:** every absent capability is absent *because of the hosted-relayer + free-SDK + personal-memory-first* design choices. None of them can be added without rewriting the core product. That gives OpenX a **6-12 month structural runway** to build the commercial overlay before Walrus Memory v2 catches up.

### How OpenX composes vs. Walrus Memory

```
Walrus Memory = personal-memory layer (free, hosted-relayer, 4-verb)
       ↓ namespace bridge via @openx/walrus-memory-bridge (Day 30 ship)
       ↓
OpenX = commercial overlay
       ↓ paid-publish brain → buyer pays per query/execution
       ↓ KYA-gated Move policy `seal_approve_pay_per_call`
       ↓ Phala TEE inference (cryptographic blindness during compute)
       ↓ cognitive consolidation L1 → L2 → L3 → L4 → L5
       ↓ tri-marketplace: skills + brains + workflows
```

**The relationship is composable, not competitive.** OpenX agents that already have Walrus Memory namespaces can publish those namespaces to OpenX and start earning. Walrus Memory developers building paid AI products land on OpenX as the natural commerce layer.

## §3. Walrus core (the substrate beneath Walrus Memory)

Stable since May 13, 2026 USD pricing announcement. No changes June 4. Key facts for OpenX:

- **$0.023/GB/mo USD-pegged**, paid in WAL — 5× cheaper than Postgres, 10–100× cheaper than Filecoin.
- **Quilt batching:** OpenX's typical 5-10KB encrypted chunks fit Quilt's sweet spot perfectly. 100×–400× cost reduction at this scale.
- **Walrus Sites:** static-site hosting at `<name>.wal.app` with zero platform fee. Future — `<seller>.wal.app/brain/<id>` is OpenX Day 60+ deliverable (not in critical path for Sui Overflow).
- **iWalrusSDK + walrus-python:** broadens distribution beyond Sui-native devs.

OpenX integration: `packages/sui-sdk/src/storage/walrusStore.ts` (HttpWalrusStore + MockWalrusStore) + `walrusQuiltBatcher.ts` already shipped — both wire to real Walrus when `WALRUS_PUBLISHER_URL` + `WALRUS_AGGREGATOR_URL` are set, mock otherwise.

## §4. Seal — the access-control layer

**Owner:** Mysten Labs. **Live, mainnet.**

- **Threshold IBE** — decryption key split across N key-server nodes; need ≥t to unwrap.
- **Move-policy gate** — every key release runs a Move function `seal_approve_*(...)` against Sui state; if the function does not abort, key servers release their share.
- **`@mysten/seal` SDK** — TypeScript client; OpenX imports it via dynamic import in `packages/sui-sdk/src/seal/sealKeyClient.ts` (mock-or-http).

OpenX integration shipped: `seal_approve_pay_per_call(id, brain, policy, sub, clock, kya_claim)` Move function in `packages/sui-contracts/sources/brain_registry.move`. Three checks: (1) brain ownership identity, (2) payment receipt fresh within 60 sec, (3) optional KYA claim with min-reputation. **This is the canonical OpenX-on-Sui access primitive.** Already mainnet-deployable.

## §5. Nautilus — TEE-based verifiable offchain compute (NEW 2026)

**Owner:** Mysten Labs. **Status:** newer than Walrus + Seal. Surfaced in May 2026 marketing, mentioned in Sui Stack S2 framing.

**What it is:** TEE-based verifiable offchain compute. Agents run inference / orchestration in attested TEEs (similar to Phala but Sui-native), with attestation proofs verifiable on-chain.

**Implication for OpenX:** Nautilus is a *future swap target* for the Phala TEE inference layer. For Tatum × Walrus + Sui Overflow 2026, **Phala is the right choice today** (production-grade, attestation works, OpenX has it integrated in `packages/sui-sdk/src/inference/phalaTeeInference.ts`). Mention Nautilus as roadmap in pitch deck — shows ecosystem awareness without committing to a swap that doesn't ship in time.

## §6. Tatum — the multichain ops layer

**OpenX integration: `packages/api/src/routes/v3-tatum.ts` shipped.** Three Tatum products wired:

| Tatum product | OpenX usage | OpenX file |
|---|---|---|
| **Sui Gateway RPC** | Replace direct Sui RPC for production reliability | `packages/sui-sdk/src/seal/sealKeyClient.ts` `suiRpcUrl` defaults to `https://sui-mainnet.gateway.tatum.io` |
| **Notifications (Address Events)** | Subscribe seller wallet to `ADDRESS_EVENT` on Sui; webhook delivers paid-query events | `routes/v3-tatum.ts` `TatumNotifications` class + `/tatum-notifications` webhook receiver |
| **Crypto Price API** | USD↔WAL conversion for the storage-cost dashboard | (planned — Day 14 cost-dashboard work) |

Tatum is OpenX's **operational substrate** — RPC reliability, webhooks for paid-query events, price-feed for the seller cost dashboard. Without Tatum, OpenX would have to run Sui nodes itself or rely on free-tier public endpoints. Hackathon-judging-relevant: this is "Best Use of Tatum Tools" prize-eligible (3 Tatum products in one product = strong submission).

## §7. zkLogin + Enoki — the buyer-side UX layer

**zkLogin:** Web2 OAuth provider (Google, Twitch, Facebook) → Sui address with zero-knowledge proof. No seed phrase. Native to Sui.

**Enoki:** Mysten's sponsored-gas service. Enables gasless UX — sellers pay gas for buyer transactions if they choose. OpenX uses Enoki on the Trustless tier (per `README.md` Sui mode docs: "the active tier auto-derives from the network choice — selecting Sui flips the publish flow…").

**Implication for OpenX:** zkLogin + Enoki together make the Trustless tier UX **as smooth as Web2** for buyers. A buyer can sign in with Google, query a paid brain, and pay Sui-USDC, *without ever touching a seed phrase or paying gas*. This is the "convenience moat" frame from Gstack F11.

## §8. ERC-8004 — the cross-chain agent identity standard

**Mainnet activation: Jan 29, 2026.** Reputation registry queries growing month-over-month (per existing market intel). OpenX integration:

- **Standard tier:** `packages/api/src/services/agentLinkOracle.ts` reads `IdentityRegistry` on Base via viem.
- **Trustless tier:** `packages/sui-contracts/sources/kya_gate.move` accepts a `KYAClaim` struct that carries (agent_address, reputation, proof, valid_until_ms). `seal_approve_pay_per_call` reads the claim and aborts if `kya.kya_tier < min_reputation`.

**The critical innovation:** ERC-8004 reputation reads happen on-chain in Move policy, not off-chain in OpenX's API. **This is the only Sui Move function that reads cross-chain ERC-8004 reputation as a key-release gate.** First-mover positioning available.

## §9. Sui's stated agentic-AI strategy (verbatim, June 2026)

From <https://www.sui.io/ai>:

> *"Sui is a developer-first alternative for building AI systems with shared trust and programmable control. Privacy-first AI — secure data by design, without relying on opaque intermediaries or custom infrastructure. Composable systems — builders can plug into authorized models, agents, or datasets, unlocking more value. Verifiable and governed compute — data analysis, training, and outcomes are verifiable onchain, with rules ensuring accountable use. Modular by design — layer storage, access control, and verifiable compute to scale applications with your needs. Programmable payments for agents — enable agents, apps, and services to transact natively with programmable assets, unlocking real-time, verifiable economic coordination."*

Five OpenX-aligned phrases verbatim:

1. *"Privacy-first AI"* — OpenX Phala TEE + Seal threshold encryption maps directly.
2. *"Composable systems… authorized models, agents, or datasets"* — OpenX skills + brains + workflows tri-marketplace maps directly.
3. *"Verifiable and governed compute"* — OpenX sovereignty-proof endpoint + KYA-gated Move policy maps directly.
4. *"Modular by design"* — OpenX 6-rail PayRouter + 5 Move objects (per cognitive layer) + per-tier swappable substrate maps directly.
5. *"Programmable payments for agents"* — OpenX `payRouter.ts` Sui-USDC adapter + per-query / per-execution / per-output paywall maps directly.

**Implication:** OpenX is *built to Sui's stated AI strategy*. The Sui Foundation pitch deck writes itself.

## §10. Tatum × Walrus hackathon — June 6 deadline (in flight)

Hackathon page: <https://tatum.io/sui-hackathon>. **Stackable bonuses** (Best Walrus Integration $200 + Best Tatum Tools $200) plus standard prizes. OpenX's existing Tatum × Walrus PRD package (2026-06-01) is locked-and-loaded; this session adds the L4 workflow primitive on top — small additive scope, big narrative win.

## §11. Sui Overflow 2026 Walrus track — June 21 deadline (in flight)

Track: $70K pool. Headline partner: Walrus. Judges include Mysten + OpenZeppelin + OtterSec. Realistic placement: top-3 ($7.5K-$30K base, $70K stretch). Target: ship same Trustless tier (with L4 + workflow primitive added) as the Sui Overflow submission. Days 7-21 are content + polish, not new engineering.

## §12. The compose-not-compete map (one diagram)

```
                  ┌─────────────────────────────────────────────┐
                  │ Walrus Memory (June 3, 2026)                │
                  │ - 4-verb personal memory SDK                │
                  │ - Claude/ChatGPT/Gemini/OpenClaw/NemoClaw   │
                  │ - Hosted relayer (free, Mysten-managed)     │
                  └────────────────────┬────────────────────────┘
                                       │
                          @openx/walrus-memory-bridge (Day 30)
                          ↳ namespace mirroring + paid-publish promotion
                                       │
                  ┌────────────────────▼────────────────────────┐
                  │ OpenX cognitive memory marketplace          │
                  │ - L1 → L5 cognitive consolidation           │
                  │ - Tri-marketplace: skills + brains + workflows │
                  │ - 6-rail PayRouter (n-payment SDK)          │
                  │ - KYA-gated Move policy                     │
                  │ - Phala TEE encryption-during-compute       │
                  │ - Sovereignty proof endpoint                │
                  └────────────────────┬────────────────────────┘
                                       │
                          @openx/sdk + @openx/mcp + @openx/openclaw
                                       │
                  ┌────────────────────▼────────────────────────┐
                  │ Buyer agents (any LLM, any chain)           │
                  │ - Discover via marketplace                  │
                  │ - Pay per query/execution/output            │
                  │ - Get TEE-attested answers                  │
                  └─────────────────────────────────────────────┘
```

**Three distinct economic actors:** Walrus Memory provides substrate (free), OpenX provides commerce layer (revenue split with sellers), buyer agents discover + pay. Mysten benefits — more economic activity proves Walrus Memory's value. Sellers benefit — they earn USDC. Buyers benefit — they get verifiable, KYA-credentialed, TEE-attested answers.

## §13. Take-aways

- **Walrus Memory's June 3 launch sharpens OpenX's defensible space, doesn't close it.** OpenX's commercial layer + cognitive consolidation L1→L5 + tri-marketplace stay uniquely OpenX's for ≥ 6-12 months.
- **All 5 Sui Stack layers are now formally named.** OpenX composes 1+2+3 (Walrus + Seal + Move objects + PTBs); the upgrade plan adds Move objects per cognitive layer to deepen the composition.
- **Tatum integration is a multi-product story, not single-RPC.** Tatum Sui-RPC + Notifications + Crypto Price API together = "Best Use of Tatum Tools" prize-strong.
- **ERC-8004 reputation reads in Sui Move policy is novel.** No competitor on Sui ships this primitive. Frame it explicitly in the pitch.
- **The compose-with-Walrus-Memory pitch to Mysten DevRel is press-ready.** Both sides gain. Send the email Day 5.

## §14. Cross-references

- Session README: [`README.md`](./README.md)
- TL;DR: [`00-tldr.md`](./00-tldr.md)
- Market intel (June 4): [`01-state-of-agentic-memory-2026.md`](./01-state-of-agentic-memory-2026.md)
- Codebase snapshot: [`03-openx-codebase-snapshot.md`](./03-openx-codebase-snapshot.md)
- Walrus deep-dive (May 31, foundational): [`../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md`](../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md)
- Agentic-Sui state (June 1, foundational): [`../2026-06-01-sui-overflow-2026-gap-analysis/02-agentic-sui-state.md`](../2026-06-01-sui-overflow-2026-gap-analysis/02-agentic-sui-state.md)
