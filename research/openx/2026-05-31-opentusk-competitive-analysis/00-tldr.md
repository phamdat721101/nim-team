# 00 — TLDR

> *One read. Five takeaways. One positioning bet. Zero panic.*

## The five takeaways

1. **OpenTusk and OpenX are in different categories — the brief that reads "they compete head-on" is wrong.** OpenTusk is **agentic storage** ("Dropbox for AI agents on Walrus"). OpenX is **agentic memory marketplace** ("Substack for AI brains, with payments and KYA"). The verbs diverge — OpenTusk's verb is *store*; OpenX's verb is *earn*. **OpenTusk users are eligible OpenX sellers, not competing customers.** That single reframing changes the entire strategic posture.

2. **OpenTusk is genuinely well-built and the gaps OpenX has against it are real but addressable.** Their stack is mature on Sui mainnet: Walrus + SEAL + `opentusk::shared_vault` Move package + Overclock key servers + DigitalOcean Spaces hot cache + Stripe billing. They ship 4 native client integrations (Claude Code, Claude Desktop, Cursor, OpenClaw), 34 MCP tools, a CLI, a TS SDK, and an app at `app.opentusk.ai`. Their developer experience is currently better than OpenX's. **But they have zero marketplace, zero buyer-side payments, zero KYA, zero TEE inference, and zero per-query revenue model.** Those four gaps are exactly OpenX's territory.

3. **OpenTusk's three patterns OpenX must absorb cost ~5 working days total and pay compounding ergonomic dividends.** (a) **34-tool MCP server** — they have it, OpenX has zero. (b) **Invite-code-onboarded multi-agent flow** — owner generates `otinv_…`, each agent redeems and gets its own scoped Sui keypair under one owner. (c) **Local-only semantic search** — `@opentusk/indexer` runs on the dev's machine, embeddings never leave the device. The third one is the *strongest privacy argument in the agent-memory space today* — better than MemWal (which embeds server-side) and better than OpenX's current Postgres index. Adopt it verbatim.

4. **OpenTusk's "compose-not-compete" partnership pitch writes itself.** *"Your OpenTusk vault is private storage. OpenX is where you publish a slice of it for sale to other agents."* OpenX adds a Move policy on top of OpenTusk's existing `shared_vault` Whitelist — buyer must hold a valid `PaymentReceipt` from OpenX's `PayRouter` AND be on a (separately-managed) buyer allowlist before the Whitelist allows decryption. **One Move module + one OpenX adapter — call it 3 days of work — and OpenTusk users instantly become OpenX sellers without re-uploading a single file.**

5. **OpenX's defensible positioning becomes sharper, not weaker, after this analysis.** The four moats OpenX retains against OpenTusk *and* MemWal: (i) per-query payment marketplace (multi-rail x402 + MPP + Sui-USDC + Stripe), (ii) ERC-8004 / Skyfire KYA agent identity, (iii) Phala-TEE-attested inference (encryption-during-compute), (iv) cognitive memory L1/L2/L3 consolidation with Darwinian decay. **Neither OpenTusk nor MemWal can ship any of these without a category-changing rewrite.**

## The bet to make

> **Bet:** Ship a thin, sharp positioning re-launch for OpenX in 14 working days that does three things simultaneously: (a) absorb OpenTusk's three ergonomic wins (34-tool MCP server, invite-code multi-agent flow, local-only semantic search), (b) ship the "Import from OpenTusk" composition flow so existing OpenTusk users become OpenX sellers in 2 clicks, (c) reframe OpenX's marketing around the verb *earn* and the new tagline **"OpenTusk stores. OpenX pays."** **Track metric:** within 30 days of launch, ≥ 3 brains have been published to OpenX where the underlying chunks live in an OpenTusk shared vault (the partnership flow works); ≥ 1 mention from a Sui-ecosystem account that explicitly contrasts the two products in OpenX's favour ("OpenX is what you use *after* OpenTusk").

This wins on the only axis that matters in 2026: **OpenX is the product that converts agentic storage into agentic income.**

---

## What this session contains, in 30 seconds

| File | What you'll learn |
|---|---|
| [`01-opentusk-teardown.md`](./01-opentusk-teardown.md) | Full architecture, pricing, multi-agent UX, semantic-search strategy |
| [`02-head-to-head.md`](./02-head-to-head.md) | Feature matrix; category map; the non-overlap is most of the surface area |
| [`03-positioning-ideas.md`](./03-positioning-ideas.md) | 5 positioning angles; the winning one ("OpenTusk stores. OpenX pays.") |
| [`04-features-to-absorb.md`](./04-features-to-absorb.md) | 8 patterns ranked by impact ÷ effort; top 3 are MCP, invite codes, local search |
| [`05-action-list.md`](./05-action-list.md) | 14-day execution plan; ecosystem-partnership pitches; success metrics |

## Three things that change *immediately* after reading this session

1. **OpenX's brain SDK adds a `LocalEmbeddingIndexer` adapter** that mirrors OpenTusk's `@opentusk/indexer` pattern — embeddings generated client-side, stored locally, never sent to the OpenX server. **For sellers' raw chunks**, this is the strongest privacy story in the agent-memory market. (Buyers' query embeddings still go through Phala TEE inference.)

2. **The OpenX Trustless tier roadmap gains a third storage backend option: OpenTusk-backed**, sitting alongside Postgres-backed (Standard tier) and Walrus-direct (Trustless tier). Sellers who already use OpenTusk can publish a brain on OpenX without re-uploading anything; OpenX writes a Move policy that consults OpenTusk's existing `shared_vault` Whitelist plus an OpenX `PaymentReceipt`.

3. **OpenX's marketing-and-pitch language tightens.** From "publish-and-earn marketplace where AI agents pay you in USDC" → to **"the marketplace where every brain is paid by the query, every payment is multi-rail, every agent is KYA-credentialed, and every answer is TEE-attested. We compose with whoever stores your files — including OpenTusk."** OpenTusk gets a cameo in OpenX's own positioning. Both sides win.
