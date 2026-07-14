# 03 — Venice deep dive

> Full primary-source teardown of Venice AI as it exists June 10 2026. Locks down everything we need to wire it into OpenX without re-fetching docs during the build.

## 1. The 4-tier privacy stack (the actual claim)

Source: docs.venice.ai/overview/privacy

```
Tier 1: Anonymized
        │
        │  Identity stripped from request before forwarding to provider.
        │  Prompt content is still visible to the third-party provider
        │  (Claude / GPT / Gemini).
        │  Tier identifier in /models: model_spec.privacy = 'anonymized'.
        │
Tier 2: Private
        │
        │  Zero-data-retention contract. Self-hosted open-source models on
        │  Venice infrastructure. Prompts NEVER stored after inference.
        │  Tier identifier in /models: model_spec.privacy = 'private'.
        │
Tier 3: TEE (Trusted Execution Environment)
        │
        │  Model runs inside a hardware-secured enclave (Intel TDX +
        │  NVIDIA Confidential Computing). Venice's own infrastructure
        │  cannot inspect the computation. Remote attestation available.
        │  Model prefix: tee-*  (e.g. tee-qwen3-5-122b-a10b)
        │  Capability flag: model_spec.capabilities.supportsTeeAttestation
        │
Tier 4: E2EE (End-to-End Encrypted to a verified TEE)
        │
        │  Client encrypts the prompt BEFORE sending. Venice relays
        │  ciphertext. Only the verified TEE decrypts it. Inference still
        │  happens on plaintext, but only inside the enclave.
        │  Model prefix: e2ee-*  (e.g. e2ee-qwen3-5-122b-a10b, e2ee-glm-5)
        │  Capability flag: model_spec.capabilities.supportsE2EE
        │
        │  CRITICAL: this is NOT FHE. Compute is plaintext-inside-enclave.
        │  The privacy boundary is enclave attestation + ECDH-HPKE on the
        │  wire, not homomorphic ciphertext.
```

## 2. The E2EE wire protocol (the load-bearing detail)

Source: docs.venice.ai/guides/features/tee-e2ee-models

### Cryptographic primitives

| Component | Algorithm | Notes |
|---|---|---|
| Key exchange | secp256k1 ECDH | Same curve as Ethereum signing — convenient for wallet-tied flows |
| Key derivation | HKDF-SHA256 | `info='ecdsa_encryption'` (ASCII bytes) |
| Symmetric cipher | AES-256-GCM | 12-byte nonce, GCM tag in ciphertext |
| Attestation | Intel TDX quote (base64) + NVIDIA payload | Server-side `verified=true` is necessary but NOT sufficient — best practice is to parse the TDX quote client-side |
| Public-key format | Uncompressed secp256k1, 65 bytes (130 hex chars), prefix `04` | Validation: `pubkey.length === 130 && pubkey.startsWith('04')` |

### Wire format per encrypted field

```
┌─────────────────────────┬───────────────┬─────────────────────────┐
│ ephemeral_pub (65 bytes)│ nonce (12)    │ ciphertext + GCM tag    │
└─────────────────────────┴───────────────┴─────────────────────────┘
                                                                     
Hex-encoded. Minimum length = (65 + 12 + 16) × 2 = 186 hex chars.    
Validation: regex /^[0-9a-fA-F]+$/.test(s) && s.length >= 186.       
```

### Required HTTP headers for E2EE chat

| Header | Value |
|---|---|
| `X-Venice-TEE-Client-Pub-Key` | Client's ephemeral public key, uncompressed hex (130 chars, prefix `04`) |
| `X-Venice-TEE-Model-Pub-Key` | Model's public key from attestation response (`signing_key` field) |
| `X-Venice-TEE-Signing-Algo` | Always `ecdsa` |
| `Authorization` | Either `Bearer <api-key>` OR `X-Sign-In-With-X` for x402 wallet auth |

### Attestation flow (must precede every encrypted request, or be cached briefly)

```
GET /api/v1/tee/attestation?model={model_id}&nonce={32-byte-hex}
Authorization: Bearer {API_KEY}

→ {
    "verified": true,
    "nonce": "<echoed nonce>",
    "model": "<model_id>",
    "tee_provider": "phala",          // ← THE LOCK: confirms Phala
    "intel_quote": "<base64 TDX>",    // verify client-side in production
    "nvidia_payload": "...",
    "signing_key": "04...",           // 130 hex chars
    "signing_address": "0x..."        // Ethereum address derived from signing_key
}
```

### Streaming requirement (E2EE only)

E2EE responses are hex-encoded encrypted chunks delivered via SSE (`text/event-stream`). Non-streaming is **not supported** for E2EE. Each chunk is decrypted client-side using the same ECDH→HKDF→AES-GCM stack.

### E2EE limitations (must respect)

| Feature | Status |
|---|---|
| Streaming | **Required** |
| Web search | Disabled (would leak content outside enclave) |
| File uploads | Not supported |
| Function calling / tool use | Not supported |
| Venice system prompt | Disabled (must encrypt client-side if needed) |

→ This means OpenX **workflow agents (PRD-15)** that use tools (web search, file inputs, function calls) cannot use Venice E2EE. They use Venice TEE (Tier 3, plaintext-into-enclave) instead.

### Required npm packages (client-side)

```bash
npm install elliptic @noble/ciphers @noble/hashes
```

(Python equivalent: `cryptography ecdsa requests`)

### Plain TEE flow (non-E2EE)

For Tier 3 TEE models, the request flow is **identical to a regular OpenAI-compatible chat call** — no client-side encryption, no headers, no ECDH. The TEE is invisible to the developer. Optionally:
1. Fetch attestation before the call to verify `tee_provider = phala` and `signing_address` is bound to the expected enclave.
2. After the response, fetch `/api/v1/tee/signature?model=X&request_id=Y` to verify the response was signed by the attested enclave.

## 3. The 250+ model catalog (per docs.venice.ai/models/overview + venice.ai/)

Headline models featured by Venice:

| Model ID | Provider | Context | Pricing ($/1M in/out) | Privacy mode |
|---|---|---|---|---|
| `kimi-k2-6` | Moonshot AI | 256K | $0.85 / $4.66 | Private |
| `claude-opus-4-7` | Anthropic | 1M | $6.00 / $30.00 | Anonymized |
| `openai-gpt-55` | OpenAI | 1M | $6.25 / $37.50 | Anonymized |
| `tee-qwen3-5-122b-a10b` | Qwen via Venice TEE | (TBD) | (TBD) | TEE |
| `e2ee-qwen3-5-122b-a10b` | Qwen via Venice E2EE | (TBD) | (TBD) | E2EE |
| `e2ee-glm-5` | GLM via Venice E2EE | (TBD) | (TBD) | E2EE |
| Plus 244+ others across Mistral, Meta, Google, Qwen, Grok, ElevenLabs, Runway, Bytedance, MiniMax, Inception, Klung, Vidu, Black Forest Labs, NVIDIA | | | | |

### Modalities

| Modality | Endpoints | Capabilities |
|---|---|---|
| **Chat** | `/api/v1/chat/completions`, `/api/v1/responses` | Streaming, tools, vision, reasoning, structured output, prompt caching |
| **Image** | `/api/v1/image/{generate,upscale,edit,multi-edit,background-remove}`, `/api/v1/images/generations` | Text-to-image, image-to-image, upscaling, inpainting, background removal |
| **Audio** | `/api/v1/audio/{speech,transcriptions,complete,queue,retrieve}` | TTS (50+ voices), STT |
| **Video** | `/api/v1/video/{generate,queue,retrieve,complete,transcriptions}` | Text-to-video, image-to-video, reference-to-video |
| **Embeddings** | `/api/v1/embeddings` | Generic embedding endpoint |

### Built-in tools (chat models only)

| Tool | Activation | Notes |
|---|---|---|
| Web search | `venice_parameters.enable_web_search: 'auto'` | Real-time citations |
| Web scraping | `venice_parameters.enable_web_scraping: true` | Fetch + read URLs in user message |
| File inputs | Inline base64 in chat content (PDF/Office up to 25MB) | See File Inputs guide |
| Crypto RPC | `/api/v1/crypto/rpc/{chain}` | JSON-RPC 2.0 across 11 chains |

## 4. The pricing & payment model

### Tiers (recurring)

| Tier | Monthly | Includes |
|---|---|---|
| Pro | $18 | All models, 1000 images/day, $10 in credits, API access |
| Pro+ | $68 | $75 in credits/mo, 10% bonus, video, higher API limits |
| Max | $200 | $225 in credits/mo, 12.5% bonus, highest API limits, priority |

### x402 (the wedge) — pay-per-request, no account, no API key

Source: docs.venice.ai/guides/integrations/x402-venice-api

**Key fact:** No API key needed. Wallet authentication only. EVM (Base chainId 8453) + Solana supported.

#### Auth header (`X-Sign-In-With-X`)

```typescript
const siwe = new SiweMessage({
  domain: 'api.venice.ai',
  address: wallet.address,
  statement: 'Sign in to Venice AI',
  uri: 'https://api.venice.ai/api/v1/chat/completions',
  version: '1',
  chainId: 8453,
  nonce: generateNonce(),
  issuedAt: now.toISOString(),
  expirationTime: new Date(now.getTime() + 5 * 60 * 1000).toISOString(),
})
const message = siwe.prepareMessage()
const signature = await wallet.signMessage(message)

const xSignInWithX = Buffer.from(
  JSON.stringify({
    address: wallet.address,
    message,
    signature,
    timestamp: now.getTime(),
    chainId: 8453,
  }),
  'utf8',
).toString('base64')
```

EIP-4361 SIWE for EVM, Solana SIWX with Ed25519 (`type: 'ed25519'`) for Solana.

#### Top-up flow (`/api/v1/x402/top-up`)

1. Initial POST → returns `402 Payment Required` with `PAYMENT-REQUIRED` header containing `accepts: PaymentRequirement[]`.
2. Each `PaymentRequirement` entry: `{network, asset, payTo, amount, scheme: 'exact', maxTimeoutSeconds: 300, ...}`.
3. Client builds `X-402-Payment` header via `x402/client createPaymentHeader(signer, 2, requirement)`.
4. Retry POST `/x402/top-up` with the new header.
5. Spendable balance increases.

#### Locked Base mainnet addresses

| Field | Value |
|---|---|
| Venice escrow `payTo` | `0x2670B922ef37C7Df47158725C0CC407b5382293F` |
| USDC `asset` | `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` (canonical Circle USDC v2) |
| USDC EIP-712 domain | `name = 'USD Coin'`, `version = '2'` |
| Network | `base` (chainId 8453) |
| Scheme | `exact` |

#### Balance check & DIEM-first behavior

```bash
GET /api/v1/x402/balance/{walletAddress}
X-Sign-In-With-X: <base64-SIWE>

→ {
  "canConsume": true,
  "balanceUsd": "12.34",
  "minimumTopUpUsd": "1.00",
  "suggestedTopUpUsd": "10.00",
  "diemBalanceUsd": "5.00"   // DIEM is consumed BEFORE USDC if linked
}
```

**Strategic implication for OpenX:** the buyer's DIEM-backed daily allowance is consumed first by Venice. Pure USDC top-up is only required when DIEM runs out. **For OpenX's seller royalty, USDC always lands in `paidCallLedger`** (DIEM is Venice-internal, not transferable as a generic stablecoin). PRD-V2 keeps the OpenX seller royalty in USDC; the buyer just needs less USDC budget if they hold DIEM.

#### SDK

```bash
npm install venice-x402-client
```

Exports `VeniceClient` (managed) and `createAuthFetch(walletKey)` (composable).

## 5. Agent integrations & tooling

Source: docs.venice.ai/guides/integrations/ai-agents

### Agent apps
- OpenClaw (multi-platform messenger AI)
- Hermes Agent
- NanoClaw

### Coding agents
- Claude Code
- Cursor IDE
- Codex CLI

### MCP + Skills + Video Harness
- Venice MCP Server — exposes chat, image, video, audio, embeddings as MCP tools
- Venice Skills — runtime skill format (similar to Anthropic Skills)
- Venice Video Harness — paid video pipelines

### Agent frameworks
- LangChain
- Vercel AI SDK
- CrewAI
- ElizaOS

**OpenX cross-fit:** OpenX already ships an MCP server (`packages/openx-mcp/`). Cross-listing OpenX brains in the Venice MCP namespace makes every agent in that ecosystem an OpenX buyer with one MCP install.

## 6. Tokenomics — VVV / DIEM (locked May 2026)

Source: alearesearch.substack.com / coinex.com / kucoin.com / tapbit.com / venice.ai/blog

| Field | Value |
|---|---|
| VVV market cap | ~$835M |
| VVV FDV | ~$1.45B |
| VVV total supply | ~79.9M |
| VVV burned | ~33M (~42.8%) |
| VVV trading range (May 2026) | ~$17–18 |
| VVV chain | Base (Ethereum L2) |
| DIEM = | $1/day API credit, perpetual, mintable only by VVV stakers |
| DIEM consumption priority | Spent **before** USDC on x402 |
| DIEM transferability | Tokenized → tradeable as a perpetual AI compute asset |

**Strategic implications:**
- Holders of VVV → mint DIEM → use OpenX × Venice flows essentially "for free" on the Venice side.
- An OpenX buyer who is a VVV staker has effectively negative inference cost (DIEM yields > Venice charge).
- For v0.28+, OpenX could optionally route a fraction of seller royalty into VVV staking — generating yield + tokenomic alignment with Venice.

## 7. Phala partnership (the trust anchor)

Source: phala.com/posts/venice-ai-phala-tee-verifiable-private-ai (Feb 2026)

> *"Venice AI, a platform built from the ground up on a philosophy of user privacy, has taken a monumental step forward by launching End-to-End Encrypted (E2EE) and Trusted Execution Environment (TEE) inference modes. And Phala is proud to provide the core confidential computing infrastructure that makes this possible."*

**Implications:**
- Same Phala trust anchor on both sides → simplifies attestation reasoning. A buyer who trusts Phala for OpenX automatically trusts Phala for Venice.
- Phala's Confidential AI Cloud (NVIDIA H100/H200, Intel TDX, AMD SEV-SNP) is the substrate for both. No new trust dependencies introduced.
- Co-marketing opportunity: Phala has incentive to amplify a Phala-on-Phala composition (Venice + OpenX both as flagship customers).

## 8. What Venice does NOT have (the slot OpenX fills)

- ❌ **Marketplace.** Venice sells API access; not a place where one party publishes a brain and another party pays them per query.
- ❌ **Seller-side economics.** No "earn for hosting a brain" loop. Venice is one-sided (compute provider).
- ❌ **Encrypted seller key custody.** Venice has zero concept of "knowledge that the platform itself can't read." OpenX's Fhenix-wrapped key is unique.
- ❌ **Per-query royalty splits.** No multi-party payment splits. Venice's x402 is one buyer → one Venice escrow.
- ❌ **Trustless storage tier.** No Walrus / Sui equivalent.
- ❌ **Persistent buyer-controlled memory.** No MemWal equivalent.
- ❌ **Cross-listing in agent marketplaces.** Each agent app (OpenClaw, Hermes) connects to Venice; Venice doesn't connect them to each other.

This is the structural opening OpenX walks through.

## 9. What Venice gets from the integration (the BD pitch)

In one sentence to Venice DevRel: *"OpenX is the only marketplace where Venice's 250+ models earn buyer-pays-seller revenue per query, with the buyer's prompt encrypted into the same Phala enclave you already attest, and the seller's brain FHE-wrapped on Fhenix — all settled atomically in x402 USDC on Base."*

Concrete benefits to Venice:
1. **New revenue line.** Each OpenX buyer query = one Venice paid call. No marginal Venice acquisition cost.
2. **Marketplace channel.** Venice models become first-class objects in OpenX listings; sellers actively choose Venice models (advertising for Venice).
3. **Validated x402 use case.** OpenX-Venice composition is a public, reproducible demo of x402 atomic split-payment — useful for Venice's own DevRel.
4. **Compositional moat.** Once OpenX's marketplace volume grows, model providers want to be in Venice's catalog *because* they want to be in OpenX's listings. Network effect compounds in Venice's favor.
5. **Reference architecture.** OpenX × Venice × Phala is the canonical "verifiable private AI marketplace" stack — useful for Venice's pitch to enterprises and for ArXiv:2605.03213 case studies.

## 10. Locked Venice facts for the master PRD

| Fact | Where to use it |
|---|---|
| Phala = TEE provider for Venice | `04-encrypted-inference-architecture-comparison.md`, master PRD trust-anchor reasoning |
| Intel TDX + NVIDIA Conf Comp underneath | Attestation receipt schema in PRD-V1 |
| secp256k1 ECDH → HKDF-SHA256 → AES-256-GCM | PRD-V1 client-side helpers (`packages/sdk/src/privacy/veniceE2EE.ts`) |
| 32-byte nonce required | PRD-V1 attestation helper |
| Streaming required for E2EE | PRD-V1 wire change to `/v3/agents/:slug/chat` (add SSE) |
| E2EE disables tools/web/files | PRD-V1 router routes workflow agents to Venice TEE Tier 3, not E2EE |
| `npm install elliptic @noble/ciphers @noble/hashes` | PRD-V1 deps |
| Venice escrow `0x2670B922ef37C7Df47158725C0CC407b5382293F` | PRD-V2 splitter target |
| Circle USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` | PRD-V2 same asset across both legs |
| EIP-712 USDC domain `('USD Coin', '2')` | PRD-V2 SIWE signature reuse |
| `npm install venice-x402-client` | PRD-V2 client-side helper option |
| /models privacy fields (`anonymized` / `private` + capabilities flags) | PRD-V1 model picker filter |
| Crypto RPC across 11 chains | PRD-V4 worker fallback |
| MCP server + Skills + Video Harness | PRD-V3 cross-marketplace MCP |
| 250+ models | PRD-V1 model picker; Day-90 KPI |
| VVV ~$835M cap | `02-market-intel`; deferred DIEM wiring rationale |
