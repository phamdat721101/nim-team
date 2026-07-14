# Venice AI privacy architecture — primary-source ingest (2026-06-10)

Combined ingest of 4 Venice primary sources captured during the OpenX × Venice integration research session on 2026-06-10.

## Sources

- **Privacy architecture (4 tiers):** https://docs.venice.ai/overview/privacy
- **TEE & E2EE wire protocol (the real "how"):** https://docs.venice.ai/guides/features/tee-e2ee-models
- **Product positioning + 250+ models:** https://venice.ai/ + https://docs.venice.ai/overview/about-venice
- **x402 integration:** https://docs.venice.ai/guides/integrations/x402-venice-api
- **Guides hub (MCP, Skills, agents):** https://docs.venice.ai/guides/overview

## Why this ingest exists

Venice publicly markets a "4-tier privacy stack" with E2EE as Tier 4. There is a widespread misconception in the agentic-crypto market that Venice E2EE is **fully homomorphic encryption (FHE)** — it is not. Venice E2EE is **client-encrypted-into-attested-TEE**: data is encrypted on the client, the ciphertext is relayed by Venice (which cannot decrypt), and the verified TEE decrypts inside the enclave to run plaintext inference. The privacy boundary is **enclave attestation + ECDH-HPKE**, not homomorphic ciphertext.

This ingest preserves the load-bearing primary-source quotes that lock down the actual claim, so future sessions reasoning about Venice × OpenX × FHE compositions don't conflate the two privacy primitives.

## Locked facts (2026-06-10)

- **Crypto stack:** secp256k1 ECDH → HKDF-SHA256 (`info='ecdsa_encryption'`) → AES-256-GCM. Streaming required for E2EE.
- **TEE substrate:** Intel TDX + NVIDIA Confidential Computing (H100 / H200), provided by **Phala Confidential AI Cloud** per Phala's own announcement.
- **E2EE wire format per encrypted field:** `ephemeral_pubkey (65 bytes) || nonce (12 bytes) || ciphertext+GCM tag` → hex-encoded, ≥186 hex chars.
- **Headers:** `X-Venice-TEE-Client-Pub-Key` (130 hex chars uncompressed, prefix `04`), `X-Venice-TEE-Model-Pub-Key`, `X-Venice-TEE-Signing-Algo: ecdsa`.
- **Attestation:** `GET /api/v1/tee/attestation?model=X&nonce=N` (32-byte nonce). Returns Intel TDX quote (base64) + NVIDIA payload + `signing_key` + `signing_address`.
- **E2EE limitations:** disables web search, file uploads, function calling, Venice system prompt — anything needing plaintext outside enclave.
- **x402 base addresses (locked, Base mainnet):** Venice escrow `0x2670B922ef37C7Df47158725C0CC407b5382293F` · USDC `0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913` (canonical Circle USDC v2 `'USD Coin'/'2'`).
- **Tokenomics:** VVV ~$835M market cap / ~$1.45B FDV (May 2026); ~33M VVV (~42.8% supply) burned; DIEM = $1/day perpetual inference credit, mintable by VVV stakers.
- **Models:** 250+ across chat, image, video, audio, embeddings. Per-model `model_spec.privacy ∈ {'anonymized', 'private'}` and `capabilities.{supportsTeeAttestation, supportsE2EE}` flags.
- **Phala–Venice partnership confirmed (Phala blog, Feb 2026):** *"Venice AI… has taken a monumental step forward by launching End-to-End Encrypted (E2EE) and Trusted Execution Environment (TEE) inference modes. And Phala is proud to provide the core confidential computing infrastructure that makes this possible."*

## Cross-references in this session

- `../research/openx/2026-06-10-venice-privacy-ai-integration/03-venice-deep-dive.md` — full teardown
- `../research/openx/2026-06-10-venice-privacy-ai-integration/04-encrypted-inference-architecture-comparison.md` — TEE vs FHE vs MPC vs ZK matrix
- `../research/openx/2026-06-10-venice-privacy-ai-integration/06-prd-master-venice-integration.md` — load-bearing protocol notes used by PRDs
