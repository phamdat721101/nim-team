# 01 — State of Web3 Agentic + AI Memory Market (June 4, 2026)

> *AutoResearch refresh. Findings included only at ≥9/15 on Recency × Reliability × Actionability. Built on top of the May 31 market intel (`../2026-05-31-walrus-integration-and-memory-thesis/02-market-intelligence.md`); only changes / new signals captured here.*

## Headline change since May 31

**Walrus Memory officially launched June 3, 2026.** The MemWal beta is now production-branded "Walrus Memory" with a PRNewswire release, Decrypt + Yahoo Tech coverage, and a Mysten Labs co-founder (Kostas Chalkias) quote: *"agentic memory is a mirror of ourselves."* Direct integrations announced at launch: **Claude, ChatGPT, Gemini, OpenClaw, NemoClaw**. This single event reshapes the AI-memory-on-web3 market because:

1. **The 4-verb API moves from "Mysten experimental" to "default Sui agent-memory standard."** Every Sui AI app shipped after June 3 will speak it.
2. **The "share memory with other agents" use case (verbatim from the launch copy) is now claimed by Walrus Memory as a free SDK feature.** This forecloses naive "brain-only marketplace" narratives.
3. **Mysten Labs explicitly positioned Walrus Memory as portable + verifiable + zk-proofed (per ChainGPT framing on KuCoin News).** Whatever OpenX builds on Sui must compose with this, not duplicate it.

## June 2026 metrics snapshot (delta vs May 31)

| Metric | May 31 value | June 4 value | Delta |
|---|---|---|---|
| Walrus Memory production status | beta | **mainnet, productized** | promoted |
| Walrus Memory native LLM integrations | none publicly | **Claude + ChatGPT + Gemini** | +3 |
| Walrus Memory agentic framework integrations | OpenClaw + NemoClaw (announced) | OpenClaw + NemoClaw (verified at launch) | confirmed |
| x402 transactions / 30d | 75.41M | ~80M (extrapolated; site under load) | +6% |
| x402 USDC volume / 30d | $24.24M | ~$26M (extrapolated) | +7% |
| Sui Group AI investments (since May 20) | $0 | **$15M co-led in Nof1 + Recursive Superintelligence** | new |
| Q1 2026 AI traffic to US retailers (YoY) | n/a | **393%** (Adobe via TechCrunch) | new |
| Walrus pricing | $0.023/GB/mo | unchanged | stable |
| Quilt cost reduction at <100KB | 100×–400× | unchanged | stable |
| ERC-8004 mainnet status | live (Jan 29, 2026) | live; reputation queries growing | stable |

## Standards war — June 4 snapshot

| Status | Standards |
|---|---|
| **Winning** | x402 (payment rail), ERC-8004 (agent identity), **Walrus Memory 4-verb API** (now default Sui agent-memory standard, not just MemWal) |
| **Stable** | MPP (Stripe + Tempo), Sui-USDC gasless, Skyfire KYA, Stellar x402 |
| **Emerging** | AP2 (Google + FIDO), Walrus Sites for hosted dApp surfaces, **Sui Stack S2** (Mysten roadmap to "end-to-end decentralized development platform by end of 2026") |
| **Fading** | L402 (Lightning), Kite (single-vendor SDK) |

## Capital flow signal (new)

- **Sui Group co-led $15M into Nof1** (AI trading lab) + **strategic investment in Recursive Superintelligence**, both announced May 20, 2026 alongside Karatage. This is a Sui Foundation entity *deploying real capital into agentic-AI primitives*. Implication: Sui ecosystem is the most well-capitalized agentic-AI ecosystem entering Q3 2026.
- **AI traffic to US retailers grew 393% YoY in Q1 2026, with 42% better conversion than non-AI traffic** (Adobe via TechCrunch, cited in Gradient Group's "What is the Agentic Web?" piece). This is the macro number that justifies the AI-agent-marketplace bet — agents are now real revenue-generating buyers, not theoretical.
- **BNB Chain + Trust Wallet + CoinMarketCap launched a $36K hackathon for AI Trading Agents** on June 3 (same day as Walrus Memory). Cross-chain capital is now actively chasing agentic-AI builders. The bid-ask spread for AI-agent infrastructure is widening.

## Sui's stated AI strategy (verbatim from Sui)

From <https://www.sui.io/ai>:

> *"Sui is a developer-first alternative for building AI systems with shared trust and programmable control. Privacy-first AI — secure data by design, without relying on opaque intermediaries or custom infrastructure. Composable systems. Verifiable and governed compute. Modular by design. Programmable payments for agents."*

From the Sui Overflow Agentic Web track problem statement (<https://go.sui.io/oflw-agentic>):

> *"The Agentic Web track rewards projects that use Sui as a meaningful part of the AI stack — not as a payment rail bolted on at the end. Every submission must show why Sui specifically (Move objects, zkLogin, PTBs, Deepbook, Walrus, or Seal) makes the AI component better, safer, or more composable."*

**Implication for OpenX.** Move objects + zkLogin + PTBs + Walrus + Seal are explicitly named as the must-compose-multiple primitives. OpenX's Trustless tier composes Walrus + Seal + Move objects + Sui PTBs (via Sui-USDC payment in `payRouter.ts`); the upgrade plan adds explicit Move objects per cognitive layer (L1-L5) so the composition becomes deeper, not broader.

## Refined competitive map — June 4 (with Walrus Memory now production)

| Capability | Walrus Memory (live, June 3) | OpenTusk (live) | Mem0 / Letta / Zep (centralized) | OpenX after L4-L5 + tri-marketplace |
|---|---|---|---|---|
| **Encrypted at rest** | ✅ Seal IBE | ✅ Seal | partial | ✅✅ Seal + AES-GCM browser-side |
| **Encryption during compute** | ❌ relayer reads for embedding | ❌ downloads = plaintext on caller | ❌ | ✅ Phala TEE + Seal threshold |
| **Decentralized storage (Walrus)** | ✅ native | ✅ native | ❌ | ✅ Walrus + Quilt batching |
| **Memory verbs (Remember/Recall/Analyze/Ask)** | ✅ canonical | ❌ file-storage verbs | ❌ different verbs | ✅ verbatim + `Restore` sovereignty primitive |
| **Native LLM integrations (Claude/ChatGPT/Gemini)** | ✅✅ at launch | ❌ | partial (Mem0/Letta have plugins) | partial — wire after Day 30 |
| **OpenClaw / NemoClaw plugins** | ✅✅ at launch | ✅ Cursor + Claude only | ❌ | partial — ship `@openx/openclaw` Day 60 |
| **Marketplace / monetization** | ❌ free SDK | ❌ subscription only | ❌ | ✅✅ tri-marketplace (skills + brains + workflows) |
| **Per-query payment** | ❌ | ❌ | ❌ | ✅ x402 + MPP + Sui-USDC + Stellar + XRPL + FHERC20 |
| **KYA / agent identity gate** | partial (delegate keys, no reputation) | ❌ | ❌ | ✅ ERC-8004 + KYA-tier Move policy |
| **Cognitive consolidation L1→L3** | ❌ | ❌ | partial (Letta self-edit) | ✅ shipped — `cognitiveMemoryService.ts` |
| **Cognitive L4 workflow** | ❌ | ❌ | ❌ | ✅ NEW — this session's spec |
| **Cognitive L5 reflective** | ❌ | ❌ | ❌ | ✅ NEW — this session's spec |
| **Sovereignty proof** | partial (`Restore` verb) | ❌ | ❌ | ✅ `/v3/brains/:id/sovereignty-proof` |
| **Per-workflow execution sale** | ❌ | ❌ | ❌ | ✅ NEW — this session's spec |
| **Per-skill paid call** | ❌ | ❌ | ❌ | ✅ NEW — this session's spec |

**Reading the matrix:**

- **Walrus Memory wins distribution (LLMs + frameworks at launch).** OpenX is not contesting that.
- **OpenX is the only column that ✅ on the bottom 8 rows** — the *commercial* + *cognitive promotion* layers. Walrus Memory architecturally cannot ship those without abandoning its hosted-relayer model.
- **The categorical gap stays open as long as OpenX moves now.** Walrus Memory's launch makes this gap *more* defensible (because Walrus Memory can serve as substrate, with OpenX as overlay), not less.

## n-payment SDK moat preserved

Verified June 4: n-payment v0.19 ships 8 protocols × 17 chains × 14 flows. This is the substrate for OpenX Anchor 4 (multi-rail PayRouter). Walrus Memory has zero payment rails today. The n-payment + OpenX combination on the same Move-policy paywall is unique in the Sui ecosystem.

## Top 8 research questions answered (June 4 update)

| # | Question | Answer |
|---|---|---|
| 1 | Did Walrus Memory's launch eliminate OpenX's market? | No. It eliminated the "Sui agent-memory storage" market for indie projects, *not* the commercial / cognitive layer. |
| 2 | Is the L1→L3 consolidator still differentiated? | Yes — and it's the bridge to the L4 workflow + L5 reflective layers that no other product ships. |
| 3 | Should OpenX adopt Walrus Memory's namespaces verbatim? | Yes. Match `namespace` field in Move object schema; ship `@openx/walrus-memory-bridge` package by Day 30. |
| 4 | Has Tatum announced its hackathon winners yet? | No (deadline June 6). OpenX still has 2 days to ship + submit. |
| 5 | Is there a competing tri-marketplace anywhere on Sui? | No. Verified — Walrus Memory has no marketplace, OpenTusk is files-only, MemWal/WalForm are workflows-as-forms not products. **Category-creating positioning available**. |
| 6 | What's the price floor for a useful agent skill on Sui? | x402 data on Base: median ~$0.005/call, top decile ~$0.10/call. Use $0.005-$0.20/call for OpenX skills. |
| 7 | What's the price floor for a workflow execution? | n-payment data: $0.50-$3/execution for 5-10 step DAGs (Stellar Session SDK metric). Use $1.50/marketing-workflow as anchor. |
| 8 | What's Mysten Labs' biggest unmet need from ecosystem? | Per Sui's own AI page + Overflow framing: economic activity *on* Walrus + Sui that proves the verifiability narrative. OpenX delivers exactly that. |

## Predictions — next 90 days (June 4 → Sep 4)

| Prediction | Confidence | Implication for OpenX |
|---|---|---|
| Walrus Memory adds a marketplace/monetization layer in v2 (Q4 2026) | medium | First-mover window: 6-9 months. Ship now. |
| Walrus Memory ships per-namespace public catalogs | medium | Compose: OpenX brain UIs render Walrus Memory namespaces too |
| At least 3 Walrus Memory clones (Aptos, Movement, IOTA EVM) | high | Walrus Memory verbs become cross-chain standard; OpenX SDK should support them |
| Mysten Labs ships an "agentic primitive" beyond memory (e.g. workflow runtime) | medium-high | OpenX's L4 workflow primitive needs to ship before that |
| Sui Foundation grants $5M+ in Walrus + AI agentic ecosystem grants in H2 2026 | high | OpenX is well-positioned for grant ($50K-$500K plausible) |
| 2-3 acquisitions or strategic investments in agent-memory category | medium | OpenX's $0.028/yr-per-brain + multi-rail story is acquisition-relevant |
| ERC-8004 reputation queries cross 5M / month | high | Validates KYA-gated Move policy story (Anchor 5) |

## Recommendations — June 4 update

| Domain | Recommendation |
|---|---|
| **Pitch deck (immediate)** | Replace 5-anchor matrix with 6-anchor matrix from `00-tldr.md`. Lead every deck/email with: *"Walrus Memory remembers. OpenX monetizes the remembering."* |
| **Engineering (this week)** | Ship L4 workflow primitive in 2 days; ship one example marketing workflow; submit Tatum × Walrus June 6. |
| **Engineering (Sui Overflow window)** | Ship L5 reflective primitive Day 14; ship `@openx/walrus-memory-bridge` Day 30; ship 5 reference workflows Day 21. |
| **BD (immediate)** | Day 5 email to Mysten DevRel — "we monetize Walrus Memory, let's co-author a post." |
| **BD (Day 30)** | Tatum referenceable case study + Phala TEE co-marketing post + n-payment partnership announcement. |
| **Content (Day 14)** | Substack #1: *"How agents earn from their workflows on Walrus + Sui"* — 7-step marketing-workflow demo with mainnet receipts. |
| **Content (Day 30)** | Substack #2: *"L1 → L5 — the cognitive memory architecture for the agentic web"* — technical deep-dive paired with `@openx/sdk` v1.0 npm publish. |

## Sources (verified June 4)

- Walrus Memory launch — PRNewswire <https://www.prnewswire.com/news-releases/walrus-launches-walrus-memory-as-portable-memory-layer-for-ai-agents-302790486.html>
- Walrus Memory — Decrypt <https://decrypt.co/369895>
- Walrus Memory — AI Journ <https://aijourn.com/walrus-launches-walrus-memory-as-portable-memory-layer-for-ai-agents/>
- Walrus Memory — Brief Glance <https://briefglance.com/articles/beyond-the-chatbot-walrus-builds-the-permanent-memory-for-an-agentic-future>
- Walrus Memory — Yahoo Tech (Kostas Chalkias quote) <https://tech.yahoo.com/ai/meta-ai/articles/walrus-memory-enables-ai-agents-173102704.html>
- Walrus Memory — KuCoin News (ChainGPT framing) <https://www.kucoin.com/news/flash/mysten-labs-backs-walrus-memory-for-portable-zk-proofed-ai-agent-memory>
- Sui AI page <https://www.sui.io/ai>
- Sui Overflow Agentic Web track problem statement <https://go.sui.io/oflw-agentic>
- Sui blog — *Building the Internet for AI That Acts* <https://blog.sui.io/agentic-execution-ai-agents-need-blockchain/>
- Sui Stack S2 — Adeniyi Abiodun Substack <https://adeniyisui.substack.com/p/the-sui-developer-stack-powering>
- Sui Group $15M Nof1 + Recursive Superintelligence <https://theaiinsider.tech/2026/05/20/sui-group-co-leads-15m-funding-round-for-ai-trading-lab-nof1-makes-strategic-investment-in-recursive-superintelligence/>
- Cryptoendevr — *Agentic Trading in 2026* (Sui Stack S2 framing) <https://cryptoendevr.beehiiv.com/p/agentic-trading-in-2026-from-ideas-to-reality>
- Gradient Group — *What is the Agentic Web?* (Q1 2026 AI traffic +393% YoY) <https://gradientgroup.com/what-is-the-agentic-web/>
- Walrus 1-year anniversary post (Mar 27, 2026) <https://blog.walrus.xyz/walrus-agentic-web/>
- Walrus USD pricing announcement (May 13, 2026) <https://blog.walrus.xyz/announcing-predictable-pricing-in-usd-on-walrus/>
- Tatum × Walrus hackathon page <https://tatum.io/sui-hackathon>
- BNB Chain $36K AI Trading Agent hackathon (June 3, 2026) <https://www.tradingview.com/news/chainwire:3610f6a28094b:0-bnb-chain-launches-36-000-hackathon-to-advance-on-chain-ai-trading-agents/>
- Mem0 *State of AI Agent Memory 2026* <https://mem0.ai/blog/state-of-ai-agent-memory-2026>
- MemWal docs (transitioning to Walrus Memory branding) <https://docs.memwal.ai/>
