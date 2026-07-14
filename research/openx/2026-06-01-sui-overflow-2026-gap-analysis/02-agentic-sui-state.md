# 02 — Agentic Sui State (June 2026)

**Generated:** 2026-06-01
**Sources:** Walrus blog, Mysten Labs sites (Seal, Walrus, Nautilus), MemWal docs, OpenTusk teardown (May 31), prior bd-team research, Trends News Line "Sui Achieves Unprecedented AI Agent Capabilities" (May 26 2026), MEXC News "Sui Network Unveils Four-Layer Stack" (May 2026).
**Methodology:** `gstack` `/competitive-teardown` + `/market-segments` lenses. Map the existing competitive landscape so we know what's *uncontested* by June 21.

---

## §1. The 4-layer Sui Stack

Mysten Labs publicly shipped a coherent agentic narrative in May 2026: **the Sui Stack = Walrus + Seal + Nautilus + Sui blockchain.** Four primitives, each filling one slot in the agent-economy stack.

```
┌──────────────────────────────────────────────────────────────────┐
│  LAYER 4 — APPLICATIONS (where contestants build)                 │
│  Agents, memory products, marketplaces, DeFi-AI, gaming-AI        │
├──────────────────────────────────────────────────────────────────┤
│  LAYER 3 — Sui blockchain (Move + PTBs + objects)                 │
│  Programmable Transaction Blocks · Object model · Sub-second      │
│  finality · Sponsored gas via Enoki · Gasless USDC (May 2026)     │
├──────────────────────────────────────────────────────────────────┤
│  LAYER 2 — Seal + Nautilus (verifiable computation + access)      │
│  Seal: threshold IBE + Move-policy access control                 │
│  Nautilus: TEE-based verifiable offchain compute (NEW 2026)       │
├──────────────────────────────────────────────────────────────────┤
│  LAYER 1 — Walrus (verifiable data storage)                       │
│  Erasure-coded blobs · $0.023/GB/mo USD-pegged · Quilt batching   │
│  · MemWal personal-memory SDK · Walrus Sites hosting              │
└──────────────────────────────────────────────────────────────────┘
```

The pitch (from Sui's marketing): *"Sui is the only platform where assets, data, and permissions can be owned, programmed, and verified."* — they are explicitly claiming the agent-economy verticality. **This is now Sui's #1 marketing thesis.**

For Overflow contestants, this matters because **judges will favor projects that compose multiple Sui Stack layers**. A Walrus-only or Seal-only project leaves prize-leverage on the table.

---

## §2. Walrus — the headline partner of Overflow 2026

**Tagline (verbatim):** *"Walrus: Verifiable Data for Developers. Walrus allows AI models to authenticate and verify workloads, preventing poisoned datasets or corrupted results."*

**Positioning shift from May 2026:** Walrus moved from "decentralized storage that supports AI" to "**verifiable data** purpose-built for AI agents." The verb is now "verify," not "store."

**Live products on Walrus:**

| Product | Owner | What it is | Maturity |
|---|---|---|---|
| **Walrus core (blob storage)** | Mysten | Erasure-coded blob layer; $0.023/GB/mo USD-pegged | Mainnet, stable |
| **Quilt** | Mysten | Small-file batching; 100×-400× cheaper at <100KB | Mainnet, stable |
| **Walrus Sites** | Mysten | Static-site hosting on Walrus + SuiNS `.wal.app` domains | Mainnet, growing |
| **MemWal** | Mysten Labs | Personal-agent-memory SDK (verbs: Remember/Recall/Analyze/Ask) | **Beta — April 2026 launch** |
| **OpenTusk** | Independent | Agentic file-storage SaaS on Walrus + Seal | Live, mainnet, $9-$499/mo subscriptions |
| **WalForm** | Mysten hackathon team | Forms-on-Walrus | Live, niche |
| **walrus-python** | Community | Python SDK | Released April 24 2026 |
| **iWalrusSDK** | Community | Swift SDK for iOS/macOS | Released May 8 2026 |

The aggregation: Walrus is the most active sub-ecosystem on Sui in 2026.

---

## §3. MemWal — the canonical agent-memory API

**Owner:** Mysten Labs (official). **Launch date:** April 2026 (beta, mainnet + staging). **Tagline:** *"Long-Term Memory for AI Agents — verifiable, portable memory layer on Walrus."*

**What MemWal ships:**

| Surface | Description |
|---|---|
| **4 verbs** | `Remember` · `Recall` · `Analyze` · `Ask` (now the canonical API of 2026) |
| **`Restore`** | Sovereignty proof — rebuild memory index from Walrus alone |
| **TypeScript SDK** | npm-distributable |
| **Python SDK** | Separate package |
| **Relayer** | Managed service (encryption + storage + retrieval). **HOLDS DELEGATE KEY** — can technically decrypt |
| **Sui Move smart contracts** | Memo accounts, namespaces, delegate-key authorization |
| **Indexer** | Onchain-state sync for fast lookups |
| **Dashboard** | `memwal.ai` (mainnet) + `staging.memwal.ai` (testnet) |
| **MCP server** | Bridge between MemWal and any MCP-aware AI client |
| **NemoClaw / OpenClaw plugin** | Enterprise orchestration drop-ins (Apr 30 2026) |
| **Vercel AI SDK middleware** | Drop-in auto-save + auto-recall for Next.js apps |

**Five named use cases (from MemWal homepage):**
1. AI chat apps with persistent memory.
2. Note-taking + knowledge tools.
3. Multi-agent workflows (shared data layer).
4. Personal AI assistants that learn over time.
5. Cross-app memory portable between apps.

**Crucial gap (already analyzed in the May 31 OpenX session):** **none of MemWal's use cases is "monetize your memory by letting other agents pay to query it."** That gap is OpenX's territory. The MemWal relayer holds the delegate key — strong personal memory, but cannot promise cryptographic blindness in a marketplace setting.

---

## §4. OpenTusk — the polished independent on Walrus

**Owner:** Independent open-source team. **Tagline:** *"Agentic file storage — encrypted, end-to-end, on Walrus."*

**Stack:** Walrus + Seal IBE + Sui Move package `opentusk::shared_vault` + DigitalOcean hot cache + Stripe billing. Fully validated.

**Differentiating features OpenTusk ships:**
1. **Local-only semantic search** — embeddings computed on dev's machine (`@opentusk/indexer`), never leave the device. **Strictly stronger privacy than MemWal's relayer.**
2. **Invite-code multi-agent UX** — owner generates `otinv_…` codes; each agent redeems and gets scoped credentials with auto-expiry.
3. **34 native MCP tools** (vault create/list, file CRUD, search, invite redeem).
4. **4 native client integrations** — Claude Code / Claude Desktop / Cursor / OpenClaw.
5. **Disaster recovery** — export-and-decrypt-offline guide.
6. **Transparent pricing** — 5-component cost breakdown, 20% platform fee, $0-$499/mo plans.

**What OpenTusk doesn't ship (also from May 31 analysis):**
- ❌ Marketplace (no public catalog, no per-query payment)
- ❌ Buyer-side payments (PPU is seller-pays-storage; no buyer-pays-seller)
- ❌ KYA / agent reputation
- ❌ TEE inference (downloads = plaintext on caller's machine)
- ❌ Cognitive memory primitives
- ❌ EVM coverage

**Read:** OpenTusk is excellent at **agentic storage**. They are not in the **commercial layer** business. OpenX's space is uncontested.

---

## §5. WalForm — niche but worth noting

**Owner:** Mysten hackathon team. **What it is:** forms-on-Walrus (paid form responses gated by Sui).

**Why it matters:** WalForm is the proof that Mysten will run a hackathon-team project as an internal showcase. Their architecture (forms → submissions → Walrus blobs → Seal-gated access → Sui payments) is a **smaller cousin** of OpenX's brain-marketplace pattern. Judges have seen this pattern work.

**Implication:** when judges read OpenX's submission, they'll recognize the architectural shape ("Walrus blobs + Seal access + Sui payments + verifiable") immediately. **WalForm primed the market.**

---

## §6. Seal — the access-control layer

**Owner:** Mysten Labs. **Tagline:** *"Encryption and onchain access control. Built into Sui's stack so developers don't have to rebuild data security from scratch."*

- **Threshold IBE** (identity-based encryption) — decryption key split across a network of Seal key servers.
- **`seal_approve_*` Move policies** — onchain access policy gates key release.
- **Native to Walrus** — encrypt → Walrus blob → Seal-gated decryption is one SDK call.

**Implication for OpenX:** Seal IS the access-control layer for the OpenX Trustless tier. The Move policy `seal_approve_brain_query(brain_id, payment_receipt, kya_attestation)` (PRD 01 in the Tatum × Walrus package) is the **canonical example of what Seal is designed for**. Judges will recognize this pattern.

---

## §7. Nautilus — TEE-based verifiable offchain compute (the newest piece)

**Owner:** Mysten. **Status:** Newer addition to the Sui Stack, surfaced in May 2026 marketing (per MEXC News).

**What it is:** TEE-based verifiable offchain compute — agents can run inference / orchestration in attested TEEs, with proofs that the result wasn't tampered with.

**Implication for OpenX:** Nautilus *might* be a future swap target for OpenX's Phala TEE inference layer. For Overflow 2026, Phala is fine (it's production-grade, attestation works). Mention Nautilus as roadmap in pitch — shows ecosystem awareness.

**Implication for the broader hackathon:** Nautilus is new and under-utilized. A project that uses Nautilus + Walrus + Seal together is well-positioned for the Walrus track's "compose Sui Stack layers" implicit weighting.

---

## §8. The competing-projects map (who likely submits to Overflow)

Based on the existing Sui agentic field, here's the realistic competitive map for Overflow 2026's Walrus + Agentic Web tracks:

### §8.1 To the Walrus track — likely submissions

| Likely submitter | Type | What they probably ship | Threat to OpenX |
|---|---|---|---|
| **OpenTusk forks/clones** | Independent storage SaaS plays | "Walrus storage UX" | **Low** — different category |
| **MemWal-extension projects** | Personal-memory variants | Niche memory products | Low — personal memory, not marketplace |
| **Walrus Sites apps** | Hosting / consumer apps | Vanity domains, consumer flows | Low — different vertical |
| **Verifiable AI dataset projects** | RWA / data-provenance | "verify your training data" plays | **Medium** — could overlap on "verifiability" |
| **Walrus + Seal access-control demos** | Privacy-flavored | Encrypted file sharing | **Medium-low** — feature parity, no marketplace |
| **Cohort-1 MemWal hackathon teams** | Power users | More polished MemWal apps | Low — they don't have OpenX's commercial stack |
| **Surprise enterprise plays** | Big-team submissions (Alibaba, etc.) | Enterprise data integration | **Variable** — depends on who shows up |

**Estimated competitive density on Walrus track:** **60-100 submissions**, of which maybe 10-15 are serious contenders. OpenX's Trustless tier (with paid marketplace + KYA + TEE + multi-rail) is **uniquely combined** in this field.

### §8.2 To the Agentic Web track — what to expect

| Likely submitter | Type | OpenX comparison |
|---|---|---|
| **Trading agents on DeepBook** | Agent + DEX integration | Different vertical |
| **Multi-agent PTB orchestrators** | Sui-native multi-agent flows | More sophisticated tech demo |
| **Agent-to-agent commerce on Sui USDC** | Payment-flavored agents | Closest competitor; OpenX's positioning is sharper |
| **Personal-assistant agents** | Consumer flow | Different ICP |
| **AI-driven NFT generators** | Creator tools | Different vertical |
| **Game agents** | Sui gaming + AI | Different vertical |
| **Gambling/betting agents** | Trading agent flavor | Different vertical |
| **Existing MemWal-built apps** | Personal memory consumer | No commercial layer |

**Estimated density:** **80-150 submissions**. Higher density, broader vertical spread, harder to differentiate.

**Conclusion:** Walrus track is the better bet for OpenX (lower density + tighter fit). Confirmed in §9 of file 01.

---

## §9. Sub-ecosystem signals (June 2026 momentum)

A handful of recent signals show where Sui agentic momentum is going:

| Signal | Date | Implication |
|---|---|---|
| Walrus launches MemWal SDK officially | Apr 2026 | Memory is now a first-class Sui primitive |
| Walrus blog: "Walrus is one. The agentic web is what's next." | Mar 27 2026 | Agentic narrative is Walrus's strategic pivot |
| Walrus pricing pegged in USD ($0.023/GB/mo) | May 13 2026 | Enterprise unit economics unlocked |
| Sui Stack 4-layer announcement (Walrus + Seal + Nautilus + Sui) | May 2026 | Full-stack agentic narrative locked |
| Walrus = headline partner of Overflow 2026 | June 2026 | Mysten doubling down on Walrus-led storyline |
| Sui Basecamp 2026 confirmed as final-pitch venue | TBD location | Top winners get on-stage time |
| MemWal → OpenClaw / NemoClaw plugin | Apr 30 2026 | Enterprise orchestration distribution |

**Read:** every signal points the same direction — **Walrus + agentic AI is the Sui story for 2026 H2.** A submission that lands in this lane and is technically credible has structurally favorable conditions.

---

## §10. What's missing in the agentic-Sui ecosystem (the gap-shaped opportunity)

Cross-referenced from the May 31 OpenX session and the Overflow track sponsor list, the things that **don't yet ship** as production products on Sui:

1. **Paid agent-memory marketplace.** No project = OpenX's exact lane.
2. **Encryption-during-compute.** TEE inference where the seller's plaintext is never seen, even by the platform. (Phala does it on EVM; nobody productized it on Sui yet.)
3. **Multi-rail buyer payments for agent services.** x402 + MPP + Sui-USDC under one router (n-payment SDK pattern). Closest is agentic.market on Coinbase, which is Base/Polygon/Arbitrum, not Sui.
4. **KYA-credentialed agent identity at the Move-policy layer.** ERC-8004 attestations *flowing into* Sui Move policies for access decisions.
5. **Cross-agent paid query** (one Solidity contract pays another contract for an AI verdict callback). This is Kinetic's `SomniaAgentMarket` pattern, but **no Sui Move analog ships today**.
6. **Cognitive-memory primitives** (L1/L2/L3 + Darwinian decay + cite-to-extend semantics). MemWal's `Analyze` is shallow distillation; OpenX's `cognitiveMemoryService` is more capable.
7. **Per-brand Walrus Sites brain landing pages** (`<seller>.wal.app/brain/<id>`). Walrus Sites exists; nobody has wired it to a per-knowledge-product distribution flow.
8. **Public catalog + bundle composition** — agentic.market's bundle primitive is the leading agent-marketplace pattern; nobody on Sui has shipped a compose-multiple-paid-services bundle UI.

**Six of these eight gaps are uniquely OpenX's territory** based on the Tatum × Walrus PRD package + V3 architecture. Two (#3 and #5) bring Kinetic's signal codebase into scope.

---

## §11. Three positioning frames OpenX can use for Overflow

Each works for a different audience:

### Frame A — for Walrus team / Mysten DevRel judges

> *"OpenX is the marketplace layer the Sui Stack was designed for but hasn't shipped yet. Walrus stores. Seal gates. Phala attests. OpenX is the commercial overlay where strangers' agents pay yours per query. We use Walrus + Quilt as substrate, Seal as access, Phala as inference, and ERC-8004 KYA as the buyer-credential gate. Native to your stack."*

### Frame B — for technical reviewers (OpenZeppelin, OtterSec)

> *"OpenX's `seal_approve_brain_query` Move function is on Sui mainnet. Three checks gate every key release: brain ownership cap, payment receipt freshness, KYA tier. The platform never holds a key. Sovereignty proof endpoint rebuilds the chunk index from Walrus alone, with our DB disabled."*

### Frame C — for agent-economy / outside-Sui judges (general AI)

> *"MemWal stores personal memory. OpenTusk stores files. **OpenX is the only place strangers' agents pay yours for memory access** — and the platform is cryptographically blind to both sides."*

For Overflow Walrus track: lead with **Frame A** in pitch, **Frame B** in README, **Frame C** in the demo video voiceover. Three audiences, three frames, one product.

---

## §12. Take-aways

- **Sui Stack is fully formed in 2026** — Walrus + Seal + Nautilus + Sui blockchain. Compose multiple layers for max judging weight.
- **Walrus is the headline partner of Overflow 2026** — pick the Walrus track for OpenX.
- **MemWal + OpenTusk + WalForm are the three real incumbents** on the Walrus side. None of them ship the marketplace + payment + KYA + TEE combination. **OpenX's category is uncontested.**
- **6 of 8 ecosystem gaps are OpenX-shaped.** That's the win condition.
- **Read [`03-gap-analysis-and-build-plan.md`](./03-gap-analysis-and-build-plan.md)** next for the gap-by-gap scoring + 20-day sprint plan.

## §13. Cross-references

- Session README: [`README.md`](./README.md)
- Overflow teardown: [`01-overflow-2026-teardown.md`](./01-overflow-2026-teardown.md)
- Build plan (next): [`03-gap-analysis-and-build-plan.md`](./03-gap-analysis-and-build-plan.md)
- Walrus deep dive (May 31): [`../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md`](../2026-05-31-walrus-integration-and-memory-thesis/03-walrus-deep-dive.md)
- OpenTusk teardown (May 31): [`../2026-05-31-opentusk-competitive-analysis/01-opentusk-teardown.md`](../2026-05-31-opentusk-competitive-analysis/01-opentusk-teardown.md)
- Tatum × Walrus PRD package: [`../2026-06-01-tatum-walrus-memwal-prds/`](../2026-06-01-tatum-walrus-memwal-prds/)
