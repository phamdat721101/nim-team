# 00 — TLDR

> *One read. Five takeaways. One bet to make.*

## The five takeaways

1. **The agent-memory market just acquired its dominant infrastructure thesis, and it isn't centralized.** Walrus's 1-year anniversary post (Mar 27, 2026, *"The agentic web is what's next"*) declares verifiable, persistent memory as the foundational primitive for the agentic web. Mysten Labs followed with **MemWal** — an official, beta-shipped, npm-distributed agent-memory SDK with `Remember / Recall / Analyze / Ask` verbs, MCP plugin, NemoClaw + OpenClaw plugin, and end-to-end Seal encryption on Walrus. This is no longer a research bet; it is shipping software with NVIDIA-adjacent enterprise distribution.

2. **The web3-native agent-memory stack now has a complete reference architecture, and it maps 1:1 onto OpenX's V3 Trustless tier.** Storage = Walrus blobs (5× erasure-coded, $0.023/GB/mo USD-pegged, paid in WAL). Encryption = Seal threshold IBE. Coordination = Sui Move objects + delegate keys. Programmability = `seal_approve(...)` policies + Quilt-batched small files. **Every primitive OpenX's `V3_PROPOSAL.md` planned for the Sui side is now externally validated and shippable.**

3. **OpenX's defensive moat narrows but sharpens.** MemWal owns the *personal-agent-memory* category. OpenX cannot win that war on Sui; Mysten has built it. **But MemWal cannot ship encryption-during-compute, per-query payments, brain-as-product marketplace, or ERC-8004 KYA identity** — those are architectural rewrites for Mysten, not a feature flip. *That* is OpenX's defensible space, and it widens because MemWal validates that the underlying substrate works.

4. **Walrus saves OpenX real money — quantifiable and material to the unit economics.** Predictable USD pricing at $0.023/GB/mo (paid in WAL) is **5× cheaper than managed Postgres** ($0.115/GB/mo on Supabase Pro) and **10–100× cheaper than Filecoin** ($200–$2 000/TB/yr). Quilt's small-file batching gives an additional **100×** cost reduction for 100KB-class files, and **400×** for very small ones. At 10 000 brains × 100 MB = 1 TB, OpenX storage shifts from ~$1 200/yr (Postgres) to roughly **$20/yr (Walrus + Quilt)** — a ~60× reduction that scales linearly. The cost line is *the* tightest argument for the Trustless tier.

5. **The right strategic posture is "compose, not compete," and there is a 12–18 day window to ship the Trustless tier on top of MemWal as the storage substrate.** OpenX adds the four things MemWal cannot: payments (multi-rail x402 + MPP + Sui-USDC via the existing `PayRouter`), marketplace (publish-and-earn brand pages), KYA identity (ERC-8004 + Skyfire), encryption-during-compute (Phala TEE inference). The pitch to Mysten DevRel: *"We don't compete with MemWal. We monetize it."* That single sentence unlocks ecosystem-page placement, Walrus newsletter coverage, and a defensible lane that no centralized competitor (Mem0, Letta, Zep) can touch.

## The bet to make

> **Bet:** Within the next ~14 working days, ship the *OpenX Trustless tier* on top of MemWal: brain chunks → Walrus blobs (Quilt-batched), keys → Seal threshold IBE gated by `seal_approve_brain_query` Move policy, payments → existing `PayRouter` (`sui-usdc` rail), inference → Phala TEE attesting both the answer and the Walrus blob ID it read from. Co-launch with a Mysten DevRel co-marketing post. **Track metric:** measurable storage cost reduction per brain (target: 5× cheaper than current Postgres baseline), and ≥ 1 brain published natively on Walrus by an external seller within 30 days of launch.

This is the *cheapest, most-defensible* product motion available to OpenX in 2026 — because Walrus pays the storage bill, MemWal already validated the architecture, and OpenX captures the marketplace + privacy layers nobody else can build on top.

---

## What this session contains, in 30 seconds

| File | What you'll learn |
|---|---|
| [`01-openx-product-context.md`](./01-openx-product-context.md) | Where OpenX is today: dual-tier locked, EVM live, Sui mocked, USP "earn" |
| [`02-market-intelligence.md`](./02-market-intelligence.md) | The full AutoResearch report — memory market is now first-class with own benchmarks; all 5 leaders are centralized |
| [`03-walrus-deep-dive.md`](./03-walrus-deep-dive.md) | Walrus business updates, MemWal architecture, **the token-savings math** for OpenX |
| [`04-walrus-openx-gap-and-fit.md`](./04-walrus-openx-gap-and-fit.md) | What each side has + needs; the compose-not-compete map |
| [`05-brainstorm-integration-ideas.md`](./05-brainstorm-integration-ideas.md) | 15 PM/Designer/Engineer ideas; top 5 ranked |
| [`06-action-list.md`](./06-action-list.md) | Ranked execution checklist; the 14-day path to a shippable Trustless tier |

## Three things that change *immediately* after reading this session

1. **OpenX's facade SDK adopts MemWal's verb naming.** `brainClient.upload()` becomes `brain.remember()`. `brainClient.chat()` becomes `brain.ask()`. `cognitiveMemoryService` exposes `analyze()` as a public verb. This is a 1-day change with permanent compounding payoff — the LLMs that use the SDK already know what these verbs mean.
2. **The Sui-side mock contracts get their dependencies sequenced for swap.** `SealKeyClient`, Sui `Coin<USDC>`, MPP `tempo.charge`, Sui RPC, ERC-8004 mirror — each has a 1-day swap delta documented in `V3_PROPOSAL.md`. This session converts that documentation into a Wave-1-Track-B shipping checklist.
3. **A second, parallel hackathon track opens up** alongside the Fhenix Buildathon: Sui Overflow / Walrus Session 3 / any Mysten-supported builder challenge. Same codebase, two grant pools, two narratives, both true. Track A (Fhenix) stays primary; Track B (Walrus) costs ~12 working days of incremental work and unlocks an additional ecosystem.
