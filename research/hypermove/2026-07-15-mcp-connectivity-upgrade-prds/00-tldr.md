# 00 — TL;DR (2-minute read)

## The ask → the answer

**Ask:** analyze HyperMove source → nim-skill-enforced deep research on how MCP connectivity generates output for web3 builders (overview + XRPL + Flare + GOAT) → verify → full PRDs to massively upgrade HyperMove MCP → track how nim-skill + caching-context help.

**Answer:** HyperMove MCP is a cross-chain **read** gateway today. v3.0 (**PRD-MCP3**) turns it into the web3-builder **output** gateway via three tiers — **Read → Synthesize → Pay** — across the three chains HyperMove is structurally bound to. **43/45 Gstack, pre-mortem 3.4/15, ~104h, ~70% code reuse, ship-ready behind sub-flags.**

## The 3-tier model (the spine)

- **Tier R (Reads)** — live, typed, chain-native reads. Shallow for XRPL (7 generic), absent for Flare + GOAT.
- **Tier S (Synthesis)** — `*.builder.brief`: compose reads + corpus + news into a decision-ready answer. **The missing layer and the literal ask.**
- **Tier A (Action)** — x402/MPP settlement over MCP. **HyperMove's shipped moat** — the only web3 MCP that closes Read→Synthesize→Pay in one session.

## What's built vs the gap (read from `src/lib/mcp/`, 21 files)

Built: real MCP server (Streamable HTTP), 15 tools, EVM + Stellar + shallow XRPL reads, EVM x402 + XRPL-RLUSD-via-T54 settlement, 18-entry XRPL search corpus.
Gaps: **Flare = zero adapter** (a free 1000-feed oracle unexposed) · **GOAT = zero adapter + zero rail** (the funder's chain absent) · **XRPL shallow** (no MPT/vault/lending/amendment/settlement-choice) · **no synthesis tier** · **no asset choice (Rule #33)** · **resources/prompts unused**.

## 21 new builder-valuable outputs (7 per chain)

- **XRPL:** `mpt.issuance` · `vault.info` · `lending.status`+amendment-gate · `amendments` (resource) · `settlement.quote` (RLUSD vs XRP, Rule #33) · `x402.status` · `builder.brief`.
- **Flare (biggest greenfield):** `ftso.feed` (**FREE 1000-feed oracle, 2wk history — as a resource**) · `ftso.anchor` · `fassets.fxrp` · `fassets.agents` · `fdc.attestation` · `fcc.status` · `builder.brief` + **`fxrp.bridge × xrpl` cross-chain composition = the killer demo**.
- **GOAT (the funder):** `chain.*` · `yield.rate` · `settlement.status` · `identity` · `lending.position` · **`payments.settle` GOAT rail = dogfood** · `builder.brief`.

## The two verified strategic anchors

- **Flare FTSO** = ~1000 free decentralized price feeds (2-week history) over MCP — no other HyperMove chain offers this (dev.flare.network/ftso, verified).
- **GOAT dogfood** = HyperMove is verifiably the 2nd GOAT AI Builder Grant project (goat.network/news/meet-hypermove); v3.0 makes it settle its own MCP on the funder's Bitcoin-secured chain. Unfakeable (Gstack F5 = 3/3).

## nim-skill + caching-context (the tracked instrument)

- **This session** was run under the nim-skill discipline: **guard** refused to write chain facts from memory (4 verification web searches, all source-labeled); **verify** would block any brief figure that doesn't trace to a source; **the RC-2026-07-28 / FTSO-specs / XRPL-Starter-Kit / GOAT-grant facts were all confirmed against live sources** before entering the PRDs.
- **In the product**, nim-cache prefix-caches the static brief corpus (**45-80% input-cost cut**, break-even-aware) and nim-enforcer verify-gates every synthesized on-chain claim (the T2-hallucination mitigation, the reason Gstack F7 = 3/3).
- Full effectiveness + token-savings trace: `_nim-memory/nim-skill-effectiveness.md` (gitignored, updated this session).

## Sub-PRDs (all behind sub-flags, byte-identical rollback)

M1 XRPL deepen (16h) · M2 Flare adapter (24h) · M3 GOAT adapter (18h) · M4 builder.brief + nim-cache + nim-enforcer (20h) · M5 GOAT rail + asset choice (14h) · M6 resources + prompts (12h). **Value-first partial order: M2 → M5 → M4 → M3 → M1 → M6.**

## Locked sentence

*"HyperMove MCP today answers 'what is the raw ledger state?' v3.0 answers what a web3 builder actually asks — 'given the live state, what should I build, on which chain, settled in which asset, and can I pay for it now?' — with a deep XRPL adapter, a from-scratch Flare adapter fronting the free 1000-feed FTSO oracle, a from-scratch GOAT adapter + settlement rail (its own funder's chain), and one nim-enforcer-gated, nim-cache-optimized builder.brief per chain. Ripple's XRPL AI Starter Kit is docs + x402 on one chain; HyperMove v3.0 is live-state + synthesis + settlement across three, and it dogfoods the chain that funds it."*
