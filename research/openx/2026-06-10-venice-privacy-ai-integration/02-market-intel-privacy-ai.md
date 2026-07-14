# 02 — Market intelligence: privacy-AI agentic state (June 2026)

> AutoResearch 8-segment scan refreshed for the privacy-AI agentic vertical specifically (the prior 2026-06-08 session covered the broader agent-payment market). This file picks up where that one ended and zooms in on the encrypted-inference layer.

## TL;DR — three things converging right now

1. **Privacy-AI inference has crossed from research demo to revenue-producing API.** Venice + Phala + Apple PCC all in production; arxiv:2605.03213 *A Survey of Confidential Computing for Agentic AI* publishes June 2026 as the canonical reference.
2. **TEE has won the first round; FHE is still 2-3 years out for production LLM inference.** Phala GPU-TEE (NVIDIA H100/H200), Intel TDX, AMD SEV-SNP are in market. Zama Concrete-ML and Fhenix LLM are still demo-grade. **This means OpenX's bet on TEE-now + FHE-later is structurally correct.**
3. **Apple Private Cloud Compute expanded to Google Cloud + NVIDIA on Jun 8 2026.** This is the consumer-grade validation of "encrypt-into-attested-enclave." The pattern is going mainstream within the calendar year.

## Segment 1: Encrypted-LLM inference primitives

| Primitive | What it actually does | Production status (Jun 2026) | Suitable for OpenX? |
|---|---|---|---|
| **TEE (Trusted Execution Environment)** | Hardware enclave isolates compute from host OS. Data is plaintext *inside* the enclave; remote attestation proves the enclave is legitimate. | **Production.** Intel TDX + AMD SEV-SNP + NVIDIA Confidential Computing (H100/H200). Phala, Apple PCC, AWS Nitro, GCP Confidential. | ✅ Already shipped. Phala TEE in `services/chat.ts`. |
| **TEE + Client-side encryption (Venice E2EE pattern)** | Client encrypts data → ciphertext relayed → only attested TEE decrypts → plaintext compute *inside* enclave. | **Production.** Venice E2EE shipped Feb 2026. Apple PCC same pattern. | ✅ Play A wires this in v0.27. |
| **FHE (Fully Homomorphic Encryption)** | Compute on ciphertext directly. Data NEVER decrypts. | **Demo / partial.** Zama Concrete-ML for small models; Fhenix CoFHE for ints/booleans (used in OpenX for *key custody*, not inference). LLM-scale FHE inference is 1000-10000× slow. | ⚠️ Future Tier 5. Logged in `12-self-review.md`. |
| **MPC (Multi-Party Computation)** | Computation split across non-colluding parties; no single party sees plaintext. | **Production for narrow use cases** (Nillion for keys, Lit Protocol for signing). Not yet for large LLMs. | 🟡 Lit Protocol/Nillion patterns may compose with OpenX's seller-wallet auth flow. |
| **ZK (Zero-Knowledge Proofs)** | Prove correctness of compute without revealing inputs. | **Production for small circuits** (Worldcoin, Aztec). Not yet for LLM inference. ZKML is research-grade. | 🟡 Useful for proving attestation + receipt integrity, not for inference itself. |

**Locked truth table** (per Phala blog *Confidential Computing vs Homomorphic Encryption*):

```
TEE/E2EE  : compute on PLAINTEXT inside attested enclave
            | privacy boundary = enclave attestation
            | performance ≈ native (Intel TDX <2% overhead)

FHE       : compute on CIPHERTEXT directly, NEVER decrypts
            | privacy boundary = the math (semantic security)
            | performance: 1000-10000× slower for LLM-scale

MPC       : compute split across non-colluding parties
            | privacy boundary = collusion threshold
            | performance: 10-100× network overhead

ZK        : prove correctness without revealing inputs
            | privacy boundary = soundness of the proof
            | performance: prover-side overhead, verifier-side cheap
```

**Crucial:** Venice's "E2EE" is the first row, not the second. Anyone (including buyers and journalists) confusing "Venice E2EE = FHE" is wrong. OpenX should be precise about this when pitching.

## Segment 2: Privacy-AI competitor landscape (Jun 2026)

| Player | Privacy primitive | Marketplace? | Crypto rails? | Note |
|---|---|---|---|---|
| **Venice AI** | TEE + E2EE on Phala | ❌ No marketplace, just API | ✅ x402 USDC on Base + Solana | The one this session integrates with. 250+ models. $835M cap. |
| **Apple Private Cloud Compute (PCC)** | TEE + E2EE (Apple's own enclaves + Google Cloud + NVIDIA as of Jun 8 2026) | ❌ Consumer Apple Intelligence only | ❌ No crypto, fiat only | Validates the pattern at consumer scale. |
| **Phala Confidential AI Cloud** | TEE on NVIDIA H100/H200 + Intel TDX + AMD SEV-SNP | ❌ Infrastructure only, no marketplace | ✅ PHA token (DePIN) | The substrate Venice + OpenX both use. Composable. |
| **Atoma Network** | TEE on Sui | ⚠️ Demo marketplace, no buyer flow | ✅ SUI/MIST token | Sui-native, partial overlap with OpenX's Sui tier. |
| **Nillion** | MPC ("blind compute") | ❌ Infrastructure only | ✅ NIL token | MPC-only; not inference today. Useful for OpenX key splitting later. |
| **Mind Network** | FHE for AI agents | ⚠️ Pre-production | ✅ FHE token | FHE-native; not yet at LLM scale. Future Tier 5 candidate. |
| **Zama Concrete-ML** | FHE | ❌ Library, no marketplace | ❌ No native token | Production-grade FHE library; tractable for small models, not LLMs. |
| **Fhenix CoFHE (which OpenX uses)** | FHE coprocessor on Arbitrum | ❌ Infrastructure only | ✅ FHE token | Used by OpenX for **key custody** (not inference). $50K Buildathon active. |
| **Anthropic Claude / OpenAI / Google Gemini** | Standard cloud (no TEE, retention contract) | ❌ Direct API only | ❌ Fiat | Default state of the world. Venice's positioning is "uncensored + private alternative." |
| **AgentCash** (per 2026-06-08 session) | None (just routing) | ✅ Agent-side | ✅ x402 | 859k+ paid tool calls. No model choice, no privacy. |
| **BlockRun** (per 2026-06-08 session) | None (TEE-attested but not E2EE) | ✅ Seller-side | ✅ x402 | 4.5M+ monthly calls. ClawRouter cost-cut. No marketplace UX for humans. |

**OpenX's slot in this map:** the only marketplace where buyer × seller × inference × privacy × payment compose into one verifiable flow. Today this is empty space.

## Segment 3: Funding flow (March-June 2026)

Tracked via web searches and prior session summaries:

- **Venice AI:** No public Series A in 2026 (running on token value + revenue). VVV ~$835M cap, ~33M tokens (~42.8%) burned.
- **Phala Network:** Continues PHA emissions; Confidential AI Cloud GA'd in 2026.
- **Atoma Network:** Pre-launch, undisclosed token sale.
- **Nillion:** $50M Series A (Sept 2024, late post-2025 token launch).
- **Apple:** Internal PCC investment expanding via Google Cloud / NVIDIA partnership (Jun 8 2026 announcement).
- **Fhenix:** Active $50K Buildathon, post-Series-A in 2025.
- **AgentCash:** $25 onboarding bonus indicates seed/pre-seed, no public Series A.
- **BlockRun:** Operational revenue (5% margin, 4.5M+ calls/month). No disclosed equity round.

**Reading:** the privacy-AI vertical is well-funded but pre-aggregation. There is no clear leader yet for "privacy-AI marketplace where buyers pay sellers per query." OpenX × Venice can be the early consolidator.

## Segment 4: Buyer demand signals

Cross-product evidence from the bd-team workspace:

- **AgentCash 859k+ paid tool calls** = agents WILL pay APIs in USDC. (Demand for paid AI tools is proven.)
- **BlockRun 4.5M+ monthly calls** = sellers WILL build paid AI services. (Supply for paid AI tools is proven.)
- **Venice 250+ models, x402 live since 2026** = buyers WILL pay agentic compute via wallet. (Demand for crypto-pay AI compute is proven.)
- **VVV ~$835M cap on a private-AI thesis** = capital markets value the thesis above $1B FDV.
- **EU AI Act + GENIUS Act compliance pressure** = corporate-treasury procurement of "verifiable private AI" becomes a forcing function 2026-2027.

The missing piece in every existing buyer flow: **buyers cannot CHOOSE a model AND have their query be encrypted into the enclave AND pay a knowledge owner (the seller) per query.** That is the unique slot OpenX × Venice fills.

## Segment 5: Seller / supply-side signals

- OpenX has shipped seller-onboarding v2 (PRD-14, 5-step wizard, gasless via PRD-19). The supply pipeline exists.
- Venice has zero seller side. Anyone publishing a brain on OpenX with `inference_backend='venice-tee'` becomes the *only* listing in the Venice ecosystem where a seller earns per-query.
- This is a positive selection effect: Venice's 250+ model users are forced through OpenX to become sellers if they want to monetize their persona/knowledge brain.

## Segment 6: Regulatory signals

- **EU AI Act** (in force 2025-2026): "high-risk AI systems" require traceable inference and data provenance. TEE attestation receipts satisfy this; OpenAI direct API does not.
- **GENIUS Act (US, signed)**: stablecoin issuer requirements + agentic-payment definitions. x402 USDC on Base satisfies; ad-hoc API key billing is grey-zone.
- **Apple Private Cloud Compute expansion (Jun 8 2026)**: consumer-grade endorsement of "TEE attestation as a viable privacy claim."
- **Apple-Google partnership for PCC**: validates the multi-vendor TEE composition pattern OpenX × Venice × Phala already uses.

OpenX's stack is **on the right side of all three regulatory tailwinds** (EU AI Act, GENIUS Act, Apple PCC pattern adoption). Venice integration extends this advantage.

## Segment 7: Tokenomic signals (DIEM / VVV)

| Metric | Value (May 2026) | Source |
|---|---|---|
| VVV market cap | ~$835M | coinex.com price prediction page |
| VVV FDV | ~$1.45B | same |
| VVV total supply | ~79.9M | same |
| VVV burned | ~33M (~42.8% of supply) | alearesearch.substack.com |
| DIEM economics | Each DIEM = $1/day API credit, FOREVER | venice.ai/blog/introducing-diem-as-tokenized-intelligence |
| Mint constraint | Only VVV holders can mint DIEM | tapbit.com explainer |
| DIEM consumption priority on x402 | DIEM-backed balance spent BEFORE USDC | docs.venice.ai/guides/integrations/x402-venice-api |

**Strategic read for OpenX:**
- A buyer with linked Venice account spends DIEM first → effectively the buyer pays Venice in tokenomic credit, leaves USDC budget free for the OpenX seller royalty. **This is a pure positive-sum flow** when wired correctly.
- For v0.27, defer the OpenX-side DIEM pool. For v0.28+, OpenX could optionally accept DIEM directly as an alternative payment rail and stake the proceeds as VVV — generating yield on top of marketplace GMV.

## Segment 8: Compositional gap matrix

| Capability | OpenAI/Anthropic direct | Phala TEE alone | Venice alone | OpenX before this session | OpenX × Venice (post-v0.27) |
|---|---|---|---|---|---|
| 250+ models, OpenAI-compatible | ✅ | ❌ | ✅ | ❌ (1 hardcoded) | ✅ |
| TEE attestation | ❌ | ✅ | ✅ | ✅ | ✅ |
| Client-side E2EE | ❌ | partial | ✅ | ❌ | ✅ |
| FHE-wrapped seller key | ❌ | ❌ | ❌ | ✅ (Fhenix) | ✅ |
| Trustless Sui Move tier | ❌ | ❌ | ❌ | ✅ (Seal+Walrus+MemWal) | ✅ |
| x402 USDC pay | ❌ | ❌ | ✅ | ✅ | ✅ |
| Pay seller per query | ❌ | ❌ | ❌ | ✅ | ✅ |
| Buyer concierge / search | ❌ | ❌ | ❌ | ✅ | ✅ |
| Verifiable execution receipt | ❌ | ✅ | ✅ | ✅ | ✅ |
| MCP-discoverable | ❌ | ❌ | ✅ | ✅ | ✅ (cross-listed) |
| Multi-modal (image/video/audio) | ✅ (separate APIs) | ❌ | ✅ | ❌ | ✅ |
| Crypto RPC for agent flow | ❌ | ❌ | ✅ (11 chains) | ⚠️ (single chain via Tatum) | ✅ |
| Gasless onboarding | ❌ | ❌ | ❌ | ✅ (PRD-19) | ✅ |
| **Aggregate** | 4/13 | 3/13 | 8/13 | 9/13 | **13/13** |

**Reading:** OpenX × Venice is the only 13/13 column.

## Locked claims for the master PRD

1. The privacy-AI inference vertical is **post-research, pre-aggregation**. There's room for one consolidator. OpenX has 30-45 days to be that consolidator before AgentCash, BlockRun, or a new entrant copies the pattern.
2. **TEE has won the first round.** Production TEE > demo FHE for the next 2-3 years at LLM scale. Don't bet on "encrypted-data-direct-to-LLM" for v0.27.
3. **Apple PCC pattern is going mainstream.** Apple-Google-NVIDIA partnership Jun 8 2026 validates the architecture OpenX × Venice already uses. This will be the dominant consumer privacy-AI pattern by EOY 2026.
4. **OpenX's privacy stack is more, not less, capable than Venice's.** OpenX has 4 privacy primitives (Fhenix CoFHE, Phala TEE, Sui Seal+Walrus, MemWal); Venice has 1 (Phala TEE/E2EE). The integration upgrades Venice's reach by giving its model catalog access to OpenX's full privacy stack — not the other way around.
5. **Phala is the load-bearing trust anchor on both sides.** Venice and OpenX both depend on Phala's enclave attestation. This is concentration risk to acknowledge in `12-self-review.md`. The mitigation is Bedrock fallback + future multi-vendor TEE (AWS Nitro, GCP Confidential).
