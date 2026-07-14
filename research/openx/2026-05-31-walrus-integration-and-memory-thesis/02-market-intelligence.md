# 02 — Market Intelligence: Web3 Agentic + Memory-for-Agents (May 2026)

> *Run via the AutoResearch skill (`/Users/phamdat/.kiro/skills/autoresearch/SKILL.md`). Findings included only if they score ≥ 9/15 on Recency × Reliability × Actionability.*

## Executive summary

- **Memory is now the most-talked-about agentic-AI primitive of 2026.** Mem0's *State of AI Agent Memory 2026* declares memory "a first-class architectural component, with its own benchmark suite (LoCoMo, LongMemEval, BEAM), its own research literature, a measurable performance gap between approaches, and a growing ecosystem built specifically around it." Vectorize.io's 2026 frameworks roundup ranks **Letta (formerly MemGPT), Mem0, Zep, LlamaIndex Memory, and LangGraph Memory** as the top centralized solutions — *all five lack payments, marketplace, or web3 identity*.
- **The web3 side of the market just acquired its first dominant-player thesis.** Walrus's 1-year anniversary post (Mar 27, 2026) — *"The agentic web is what's next"* — is Mysten Labs' formal positioning of Walrus as core infrastructure for AI agents. **MemWal** (`docs.memwal.ai`, GitHub `MystenLabs/MemWal`) shipped beta with `Remember / Recall / Analyze / Ask` verbs, MCP plugin, NemoClaw + OpenClaw plugin (Apr 30, 2026), Vercel AI SDK middleware, and `Restore` for Walrus-blob index rebuild.
- **Walrus's pricing model just became OpenX-decisive.** May 13, 2026 — Walrus moved to predictable USD pricing at **$0.023/GB/month, paid in WAL**. Combined with **Quilt** (the small-file batching feature, 100× cost reduction at 100KB scale, 400× at very-small scale), this makes Walrus **5× cheaper than managed Postgres ($0.115/GB/mo) and 10–100× cheaper than Filecoin ($200–$2 000/TB/yr)**. The cost line *is* the unit-economics argument for the Trustless tier.
- **The agent-payment-rails standards war stabilises around x402 + ERC-8004.** Coinbase's x402 protocol (75.41M transactions / $24.24M USDC volume / 94K buyers / 22K sellers in the last 30 days per `x402.org`) is the dominant rail; ERC-8004 (Trustless Agents EIP, mainnet Jan 29, 2026) is winning identity. MPP (Stripe + Tempo) and Sui-native USDC are stable adjacent rails. L402 fading; AP2 emerging on the institutional side.
- **The competitive landscape on the web3 agent-memory side has exactly one credible player (MemWal) and one credible *complement-to-MemWal* role (OpenX).** Trying to compete head-on with MemWal on Sui is structurally losing — Mysten owns distribution. *Composing on top* — using MemWal as the storage substrate, layering payments + marketplace + KYA + encryption-during-compute on top — is the only defensible posture, and is also the *only* posture that produces a product MemWal cannot ship without an architectural rewrite.

## Market metrics (last 30 days, where available)

| Metric | Value | Source |
|---|---|---|
| x402 transactions (30d) | 75.41M | `x402.org` |
| x402 volume (30d) | $24.24M USDC | `x402.org` |
| x402 unique buyers | 94.06K | `x402.org` |
| x402 unique sellers | 22K | `x402.org` |
| Walrus storage cost (USD-pegged, paid in WAL) | $0.023/GB/mo | Walrus Foundation, May 13, 2026 |
| Walrus vs Filecoin (1 TB/yr) | $20 vs $200–$2 000 | Binance Square + Beluga |
| Quilt cost reduction (100 KB files) | 100× | Walrus Foundation, *Walrus is one* post |
| Quilt cost reduction (very small files) | 400× | Walrus Foundation, *Walrus is one* post |
| WAL saved by Walrus partners since Quilt launch | 3M+ WAL | Walrus Foundation, *Walrus is one* post |
| MemWal account budget | 1 GB / dev | MemWal docs (`docs.memwal.ai`) |
| Centralized agent-memory market leaders | 5 (Mem0, Letta, Zep, LlamaIndex, LangGraph) | Vectorize.io 2026 roundup |
| Memory-benchmark suites in 2026 | 3 (LoCoMo, LongMemEval, BEAM) | Mem0 *State of 2026* |
| Virtuals ACP (ERC-8183) agent count | 5 000+ | Virtuals whitepaper |
| ERC-8004 mainnet activation | Jan 29, 2026 | EIP-8004 / Trustless Agents |

## Standards war — May 2026 snapshot

| Status | Standards |
|---|---|
| **Winning** | x402 (payment rail), ERC-8004 (agent identity), Walrus + Seal (decentralized storage + encryption for AI memory) |
| **Stable / coexisting** | MPP (Stripe + Tempo, mainnet 2026), Sui-USDC (gasless transfers May 20, 2026), Skyfire KYA |
| **Emerging** | AP2 (Google + FIDO institutional payment auth), MemWal canonical 4-verb API (`Remember / Recall / Analyze / Ask`), Walrus Sites for hosted dApp surfaces |
| **Fading** | L402 (Lightning), Kite (single-vendor payment SDK) |

## Project updates (recency-weighted, last 30 days)

| Project | Update | Signal |
|---|---|---|
| **Walrus** (Mysten) | 1-year anniversary post (Mar 27, 2026); USD pricing $0.023/GB/mo (May 13, 2026); Quilt small-file batching delivered 100×–400× cost reduction; iWalrusSDK (iOS/macOS, May 8, 2026); walrus-python SDK (Apr 24, 2026). | bullish |
| **MemWal** (Mysten) | Beta launch with 4-verb SDK (`Remember / Recall / Analyze / Ask`); MCP plugin; NemoClaw + OpenClaw plugin (Apr 30, 2026 — enterprise reach via NVIDIA-backed orchestration); example apps (Playground, Chatbot, Noter, Researcher); MintLify-hosted docs at `docs.memwal.ai`. | bullish |
| **x402** (Coinbase + Linux Foundation) | 75.41M txns / $24.24M USDC in last 30 days; agentic.market catalog growing; Bazaar service discovery. | bullish |
| **ERC-8004** | Mainnet activation Jan 29, 2026; reputation registry queries growing; Crossmint + Skyfire integrations live. | bullish |
| **Mem0** | Published *State of AI Agent Memory 2026* — formalised the field; benchmarks (LoCoMo, LongMemEval, BEAM); graph-memory blog post Apr 2026 (knowledge-graph-augmented memory). | neutral (centralized; not OpenX competitor on web3 axis) |
| **Letta** (formerly MemGPT) | Continues to lead OS-tiered agent memory; Vectorize.io ranks it as the most innovative architectural design in 2026 ("agent self-edits its own tiered memory through system calls"). | neutral (centralized; conceptual influence on OpenX consolidator) |
| **Zep** | Steady centralized agent-memory stack with knowledge graph + temporal reasoning; commercial. | neutral |
| **Virtuals Protocol** (ACP / ERC-8183) | 5 000+ agents launched on Arbitrum; trading-agent volume continues to grow. | neutral |
| **Olas (mech.market)** | Steady task-volume growth; OLAS token economy stable. | neutral |
| **Coinbase agentic.market** | New bundles + featured services; Bazaar discovery improvements. | bullish |
| **NemoClaw + OpenClaw** | Enterprise agent orchestration (NVIDIA-backed for NemoClaw); now have durable memory via MemWal — turns enterprise customers into Walrus customers by transitive partnership. | bullish (for the Walrus-OpenX thesis) |
| **Bittensor SN8 (Taoshi)** | Trading-agent subnet stable; rewards pool grows; Vanta Trading expansion. | neutral |
| **Halliday AWP** | $26M raise (a16z crypto lead) shipping into adoption; agent workflow protocol momentum. | bullish |
| **Theoriq (ChainML)** | $14M+ raise; agent commerce API maturing. | bullish |
| **Catena Labs** (Sean Neville) | Regulated agent-FI progress; "96:1 non-human-to-employee identity ratio" thesis is being cited everywhere. | bullish |

## Funding rounds (last ~60 days, agent-economy-relevant)

| Company | Amount | Lead | Date | Relevance |
|---|---|---|---|---|
| Halliday | $26M | a16z crypto | early 2026 | high — agent workflow protocol; complements OpenX brain layer |
| Theoriq (ChainML) | $14M+ | Hack VC | early 2026 | high — agent commerce / payments |
| Bittensor SN8 (Taoshi) | $30M+ rewards pool | n/a | ongoing | medium — sets price of attention for trading-agent stack |
| Mysten Labs | n/a (corporate) | n/a | ongoing | very high — Walrus + Sui + MemWal under one parent; ecosystem partnerships compound |

## Competitive landscape — agent memory specifically

```
                        Centralized (mature)              Web3-native (emerging)
                        ───────────────────────           ───────────────────────
Memory operations       Mem0, Letta, Zep,                 MemWal (Mysten, beta)
                        LlamaIndex Memory, LangGraph

Encryption-at-rest      Letta partial (TLS at rest)        MemWal ✅ Seal threshold IBE on Walrus
                        Mem0/Zep partial (cloud KMS)       OpenX  ✅ AES-GCM + Fhenix CoFHE-wrapped key
                                                          
Encryption-during-compute  ❌ none                          ❌ MemWal (relayer reads for embedding)
                                                          ✅ OpenX (Phala TEE, FHE-wrapped)

Payments                ❌ all centralized                  ❌ MemWal (free SDK)
                                                          ✅ OpenX (multi-rail x402 + MPP + Sui-USDC)

Marketplace             ❌ private memory only              ❌ MemWal (private memory only)
                                                          ✅ OpenX (publish-and-earn brand pages)

KYA agent identity      ❌ none                              ❌ MemWal (delegate keys, no reputation)
                                                          ✅ OpenX (ERC-8004 + Skyfire KYA)

Decentralized storage   ❌ all centralized                  ✅ MemWal (Walrus blobs)
                                                          partial OpenX (Postgres today; Walrus on Trustless tier)

Distribution            ✅ npm + plugins for all 5          ✅ MemWal (npm + 4 plugins + dashboards)
                                                          ❌ OpenX (workspace SDK only; no plugins)
```

**Reading the matrix:**

- *In the centralized lane,* Mem0 / Letta / Zep / LlamaIndex / LangGraph dominate distribution but offer zero of the OpenX moat features.
- *In the web3 lane,* MemWal owns distribution + storage + encryption-at-rest. **OpenX is the only product in the web3 lane that has payments + marketplace + KYA + encryption-during-compute.**
- The two products are **complementary, not competing** — and that fact is the foundation of the brainstorm in `05-`.

## n-payment moat (against any new multi-protocol memory + payment SDK)

OpenX (via the n-payment SDK ecosystem) has a quiet structural advantage that's worth naming explicitly:

- **One `fetchWithPayment(url)` call, eight protocols + 17 chains.** Today, x402 (multiple chains), MPP (Stripe + Tempo), GOAT, Stellar (x402 + MPP), XRPL, Morph, SpaceRouter, Circle Nanopayments, Solana x402.
- **Protocol bridge that makes the standards war irrelevant for developers.** A buyer holding any of those rails can pay any OpenX brain.
- **Policy engine + batch settlement + streaming payments + payment channels** — features no centralized memory provider has any reason to build.

For the Walrus brainstorm, the takeaway is: **add `walrus-wal` and `sui-usdc` rails to `PayRouter`, expose them on the same multi-`WWW-Authenticate` 402 response, and OpenX is the only product where a brain published on Walrus can be paid in any of nine rails.** That alone is press-worthy.

## Top 10 research questions answered

| # | Question | Answer |
|---|---|---|
| 1 | Total agent-payment volume across all rails? | x402 alone is $24.24M / 30d. Add MPP + Sui USDC + GOAT + Stellar — directional total is roughly $40–$60M / 30d; growing month-over-month. |
| 2 | Which standards are winning? | x402 + ERC-8004 + Walrus/Seal. |
| 3 | Is there consolidation around an "x402 + ERC-8004" stack? | Yes; Coinbase + Linux Foundation + Skyfire + Crossmint align around it. |
| 4 | New bundle composition patterns? | agentic.market featured-bundle catalogue; OpenX `/bundles/[id]` + signed BundlePrompt; Halliday AWP workflows. |
| 5 | Institutional entry signals? | Visa/Mastercard Agent Pay; Stripe + Tempo MPP; Catena Labs regulated FI; AP2 (Google/FIDO). |
| 6 | Asia angle? | Bithumb listing for SUI / WAL / Sui-ecosystem tokens; Korean and Japanese exchanges actively listing memory-stack tokens. |
| 7 | Latest funding rounds? | Halliday $26M, Theoriq $14M+, Mysten ecosystem expansion. |
| 8 | Technical breakthroughs? | Walrus Quilt (100×–400× cost reduction at small file scale); Sui USDC gasless transfers (May 20, 2026); Walrus USD-pegged pricing (May 13, 2026); MemWal beta launch with full plugin ecosystem. |
| 9 | Regulatory? | EU MICA stable; US GENIUS Act stalled but not threatening; Asia neutral. |
| 10 | Threats to OpenX? | None *new* in the multi-protocol-payments lane. **The only existential threat would be MemWal adding payments + marketplace + ERC-8004 KYA** — and that's a quarters-long architectural rewrite for Mysten, not a feature flip. |

## Predictions — next 90 days (May 31 → Aug 31, 2026)

| Prediction | Confidence | Implication for OpenX |
|---|---|---|
| Walrus rolls out at least one more agent-memory ergonomic feature (likely better embeddings or vector-search SDK helpers) | high | Compose with it, don't fork it |
| Mysten Labs ships a 2nd MemWal-adjacent product (e.g., agent-marketplace primitive on Walrus) | medium | If they do, OpenX should be the *first integrator*, not the competitor — get the partnership in first |
| At least one centralized memory provider (likely Mem0 or Letta) announces a "decentralized storage option" | medium-high | Walrus will be the substrate; OpenX should already be there before they arrive |
| ERC-8004 reputation queries cross 1M / month | high | Validates OpenX's KYA-gated brain story |
| Sui-USDC gasless agent payments reach > $1M / month | medium | Strengthens the Trustless-tier UX argument |
| At least one $5M+ Series A in the *agent-memory* category (likely Mem0 or Letta extension) | high | Creates a price-of-attention OpenX must counter with its web3-native angle |
| At least one Sui Overflow / Walrus-hackathon-winning project copies the MemWal stack with a marketplace twist | medium | First-mover advantage matters; ship the OpenX Trustless tier inside this window |

## Recommendations to OpenX team

| Domain | Recommendation |
|---|---|
| **Pitch deck** | Add the Walrus 1-year anniversary thesis ("agentic web is what's next") and the Walrus-vs-Postgres-vs-Filecoin cost matrix to the appendix. Both are external validation. |
| **Product roadmap** | Reorder Trustless-tier work: storage substrate (Walrus) ships before payment-rail expansion. Storage cost is the highest-leverage USP. |
| **Content marketing** | Publish "How much does your encrypted brain cost to keep online?" cost-calculator post; OpenX brain at $0.028/yr is good copy. |
| **Partnerships** | First call: Mysten DevRel for ecosystem placement. Second call: NemoClaw / OpenClaw to position OpenX as "MemWal + payments". Third call: Lauren Dutton (Fhenix DevRel) to position the Standard tier as the *EVM* mirror of the Trustless tier. |
| **SDK** | Adopt MemWal's verb naming (`remember / recall / analyze / ask`) in the public SDK; publish to npm; ship MCP + Claude Desktop + Cursor plugins. |

## Sources

- Walrus Foundation blog — *Walrus is one. The agentic web is what's next.* (Mar 27, 2026), accessed May 31, 2026: `https://blog.walrus.xyz/walrus-agentic-web/`
- Walrus Foundation blog — *Announcing Predictable Pricing in USD on Walrus* (May 13, 2026): `https://blog.walrus.xyz/announcing-predictable-pricing-in-usd-on-walrus/`
- Walrus Foundation blog — *MemWal Long-Term Memory for AI Agents* (Apr 2026): `https://blog.walrus.xyz/memwal-long-term-memory-for-ai-agents/`
- Walrus Foundation blog — *MemWal Now Supports NemoClaw and OpenClaw* (Apr 30, 2026): `https://blog.walrus.xyz/long-term-memory-nemoclaw-openclaw/`
- Walrus Foundation blog — *How Walrus Compares to Filecoin, Arweave, and IPFS*: `https://blog.walrus.xyz/decentralized-storage-comparison/`
- MemWal docs: `https://docs.memwal.ai/`
- MemWal repo: `https://github.com/MystenLabs/MemWal`
- Mem0 — *State of AI Agent Memory 2026*: `https://mem0.ai/blog/state-of-ai-agent-memory-2026`
- Mem0 — *AI Memory Benchmarks in 2026 (LoCoMo, LongMemEval, BEAM)*: `https://mem0.ai/blog/ai-memory-benchmarks-in-2026`
- Vectorize.io — *Best AI Agent Memory Systems in 2026*: `https://vectorize.io/articles/best-ai-agent-memory-systems`
- Vectorize.io — *Best Letta Alternatives for AI Agent Memory in 2026*: `https://vectorize.io/articles/letta-alternatives`
- Powerdrill — *10 Best AI Agent Memory Solutions in 2026*: `https://powerdrill.ai/blog/best-ai-agent-memory-solutions`
- Atlan — *Best AI Agent Memory Frameworks in 2026*: `https://atlan.com/know/best-ai-agent-memory-frameworks-2026/`
- Messari — Walrus project page: `https://messari.io/project/walrus-1`
- Cryptonews — *Walrus launches MemWal SDK to give AI agents verifiable, portable memory*: `https://cryptonews.net/news/blockchain/32906546/`
- Beluga — *The Storage Revolution You Didn't See Coming* (Walrus vs Filecoin/Arweave): `https://heybeluga.com/articles/walrus-protocol-filecoin-arweave-storage/`
- x402.org (live metrics, accessed May 31, 2026)
- Existing internal research: `bd-team/research/fhenix/2026-05-29-buildathon-and-openx-upgrade/06-walform-teardown-sui-walrus.md` and `…/07-memwal-deep-dive-via-brain-skill.md`
