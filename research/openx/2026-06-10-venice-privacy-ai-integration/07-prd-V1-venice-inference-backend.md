# 07 — PRD-V1: Venice as 3rd inference backend (anchor)

> Adds Venice's 250+ models as a third inference backend behind Phala TEE (primary) and Bedrock (fallback). Sellers default a model per listing; buyers can override. Privacy mode auto-routes per Venice's 4-tier model.

## Problem

OpenX has one hardcoded inference path (Phala TEE → Bedrock fallback, model selection inside `services/chat.ts`). Buyers cannot select Claude Opus 4.7 for long-context reasoning, Kimi K2.6 for cheap volume, or `tee-qwen3-5-122b-a10b` for verified-TEE inference. Sellers cannot match a brain to a model strength. The hardcoded model is a structural ceiling on conversion + GMV.

## Goal

A buyer browsing an OpenX brain can pick from 12+ Venice models (250+ available; we filter the UI to a curated 12 for v0.27). The buyer's prompt is encrypted client-side via Venice E2EE if they pick `e2ee-*` or sent over an attested TEE if they pick `tee-*`. The seller's brain stays FHE-wrapped on Fhenix throughout. The Phala TEE underneath is the same enclave provider OpenX already uses — no new trust anchor.

## Non-goals

- Replace Phala TEE as primary. (Stays primary; Venice is third.)
- Add tool/function-calling support to Venice E2EE. (Venice E2EE explicitly disables tools — we route tool-using flows through Venice TEE Tier 3 instead.)
- Solana x402 path. (Defer.)

## Architecture

```
   Buyer
     │
     │  ① pick brain X with model "tee-qwen3-5-122b-a10b"
     │  ② sign one x402 envelope on Base USDC
     │  ③ POST /v3/agents/X/chat (stream=true)
     │
     ▼
   OpenX API
     │
     │  paymentGate.ts → x402Splitter.ts (PRD-V2) → settle Venice + paidCallLedger
     │  privacyModeRouter.ts (extended): routeInferenceBackend(agent, override) → 'venice-tee'
     │
     ▼
   services/chat.ts
     │
     │  switch (inference_backend):
     │    case 'phala'           → existing Phala TEE call
     │    case 'bedrock'         → existing Bedrock fallback
     │    case 'venice-tee'      → veniceInference.ts.tee(...)
     │    case 'venice-e2ee'     → veniceInference.ts.e2ee(...)
     │    case 'venice-anonymized' → veniceInference.ts.anonymized(...)
     │
     ▼
   services/veniceInference.ts
     │
     │  ① fetch attestation (cached 5 min)
     │  ② if e2ee: client provided ECDH context — relay encrypted message
     │     if tee:  forward as plaintext under platform x402 SIWE
     │  ③ stream encrypted/plaintext chunks
     │  ④ verify response signature via /tee/signature
     │
     ▼
   Streamed response → SSE → buyer browser
                              ↓
                         decrypt (E2EE) or render (TEE)
                              ↓
                    cognitive memory writeback (encrypted)
```

## Data model

Migration `027_venice_listing_model.sql` adds three columns to `agents`:

```sql
inference_backend TEXT NOT NULL DEFAULT 'phala'    -- enum, see §Backend types
venice_model_id    TEXT                             -- e.g. 'tee-qwen3-5-122b-a10b'
venice_privacy_mode TEXT                            -- 'tee'|'e2ee'|'private'|'anonymized'
```

Plus the attestation cache table (per master PRD §Migration sequence).

## API surface

### Existing endpoint extended: `POST /v3/agents/:slug/chat`

New request fields:
```json
{
  "message": "...",
  "inference_backend_override": "venice-e2ee",  // optional buyer override
  "venice_model_override": "e2ee-glm-5",        // optional buyer override
  "stream": true                                 // required for venice-e2ee
}
```

New required headers when `inference_backend_override` ∈ `{venice-e2ee}`:
```
X-Venice-TEE-Client-Pub-Key: <130 hex chars, prefix 04>
```
(The model pubkey is fetched server-side from cache and forwarded; server adds `X-Venice-TEE-Model-Pub-Key` and `X-Venice-TEE-Signing-Algo` automatically.)

Streaming: SSE for both `tee-*` and `e2ee-*` paths. Plaintext-as-SSE for `tee`; hex-encrypted-as-SSE for `e2ee`. Buyer browser decrypts E2EE chunks.

### New endpoint: `GET /v3/agents/:slug/attestation`

Returns the latest cached Venice attestation for the agent's currently-bound model:
```json
{
  "model": "tee-qwen3-5-122b-a10b",
  "verified": true,
  "tee_provider": "phala",
  "intel_quote_b64": "...",
  "signing_address": "0x...",
  "fetched_at": "2026-06-25T08:30:00Z",
  "expires_at": "2026-06-25T08:35:00Z"
}
```

Whitelisted in `auth.ts` (no wallet required).

## Service: `packages/api/src/services/veniceInference.ts`

```typescript
import { resilientCall } from '@openx/runtime-utils';
import { logger } from '../lib/logger';
import { veniceAttestationCache } from './veniceAttestationCache';

const VENICE_BASE = 'https://api.venice.ai/api/v1';

export type VeniceBackend = 'venice-tee' | 'venice-e2ee' | 'venice-anonymized';

export interface VeniceInferenceCall {
  backend: VeniceBackend;
  modelId: string;            // e.g. 'tee-qwen3-5-122b-a10b'
  messages: VeniceMessage[];  // already-encrypted if e2ee
  clientPubKey?: string;      // required if e2ee
  signal?: AbortSignal;
}

export interface VeniceInferenceResult {
  stream: ReadableStream;     // SSE-shaped chunks
  attestation: VeniceAttestation;
  modelSigningAddress: string;
}

export class VeniceInferenceService {
  constructor(
    private readonly platformWalletKey: string,  // for x402 sign-in
    private readonly cache = veniceAttestationCache,
  ) {}

  async invoke(call: VeniceInferenceCall): Promise<VeniceInferenceResult> {
    const attestation = await this.cache.getOrFetch(call.modelId);
    
    if (call.backend === 'venice-e2ee' && !call.clientPubKey) {
      throw new Error('venice-e2ee requires clientPubKey');
    }
    
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
      'X-Sign-In-With-X': await this.buildSiweHeader(),
    };
    
    if (call.backend === 'venice-e2ee') {
      headers['X-Venice-TEE-Client-Pub-Key'] = call.clientPubKey!;
      headers['X-Venice-TEE-Model-Pub-Key'] = attestation.signing_key;
      headers['X-Venice-TEE-Signing-Algo'] = 'ecdsa';
    }
    
    const response = await resilientCall(
      () => fetch(`${VENICE_BASE}/chat/completions`, {
        method: 'POST',
        headers,
        body: JSON.stringify({
          model: call.modelId,
          messages: call.messages,
          stream: true,
        }),
        signal: call.signal,
      }),
      { retries: 2, label: 'venice-inference' }
    );
    
    if (!response.ok) {
      const text = await response.text();
      logger.error({ status: response.status, body: text }, 'venice inference failed');
      throw new Error(`Venice inference failed: ${response.status}`);
    }
    
    return {
      stream: response.body!,
      attestation,
      modelSigningAddress: attestation.signing_address,
    };
  }

  private async buildSiweHeader(): Promise<string> {
    // Reuse existing SIWE-on-Base helper; sign as the platform x402 wallet
    // (separate from seller wallet; treats Venice as a single platform-x402 client)
    return buildSiweOnBase(this.platformWalletKey, VENICE_BASE);
  }
}
```

## Service: `packages/api/src/services/veniceAttestationCache.ts`

```typescript
export class VeniceAttestationCache {
  private readonly TTL_MS = 5 * 60 * 1000;
  
  async getOrFetch(modelId: string): Promise<VeniceAttestation> {
    const cached = await this.readDb(modelId);
    if (cached && new Date(cached.expires_at) > new Date()) {
      return cached;
    }
    
    const fresh = await this.fetchFromVenice(modelId);
    await this.writeDb(modelId, fresh);
    return fresh;
  }
  
  private async fetchFromVenice(modelId: string): Promise<VeniceAttestation> {
    const nonce = randomBytes(32).toString('hex');
    const url = `${VENICE_BASE}/tee/attestation?model=${encodeURIComponent(modelId)}&nonce=${nonce}`;
    
    const response = await fetch(url, {
      headers: { 'Authorization': `Bearer ${process.env.VENICE_API_KEY}` },
    });
    
    const att = await response.json();
    
    if (att.verified !== true) {
      throw new Error(`Venice attestation failed: verified=${att.verified}`);
    }
    if (att.nonce !== nonce) {
      throw new Error('Venice attestation nonce mismatch (replay protection)');
    }
    
    return {
      ...att,
      cache_key: modelId,
      fetched_at: new Date().toISOString(),
      expires_at: new Date(Date.now() + this.TTL_MS).toISOString(),
    };
  }
  
  // ... readDb / writeDb implementations against venice_attestation_cache table
}
```

## SDK: `packages/sdk/src/privacy/veniceModelCatalog.ts`

```typescript
export interface VeniceModelSpec {
  id: string;
  provider: string;             // 'anthropic' | 'openai' | 'qwen' | ...
  contextLength: number;
  pricing: { in: number; out: number };
  privacyMode: 'tee' | 'e2ee' | 'private' | 'anonymized';
  capabilities: {
    supportsTools: boolean;
    supportsFiles: boolean;
    supportsWebSearch: boolean;
    supportsTeeAttestation: boolean;
    supportsE2EE: boolean;
  };
}

// Curated list shown in OpenX UI for v0.27 (12 models).
// Backed by an /api/v1/models call refreshed every 24h via cron.
export const CURATED_VENICE_MODELS: VeniceModelSpec[] = [
  { id: 'tee-qwen3-5-122b-a10b',   provider: 'qwen',      privacyMode: 'tee',        ... },
  { id: 'tee-deepseek-r2',         provider: 'deepseek',  privacyMode: 'tee',        ... },
  { id: 'e2ee-qwen3-5-122b-a10b',  provider: 'qwen',      privacyMode: 'e2ee',       ... },
  { id: 'e2ee-glm-5',              provider: 'glm',       privacyMode: 'e2ee',       ... },
  { id: 'kimi-k2-6',               provider: 'moonshot',  privacyMode: 'private',    ... },
  { id: 'claude-opus-4-7',         provider: 'anthropic', privacyMode: 'anonymized', ... },
  { id: 'openai-gpt-55',           provider: 'openai',    privacyMode: 'anonymized', ... },
  // ... 5 more curated entries
];

export function filterByPrivacyMode(
  models: VeniceModelSpec[],
  mode: 'tee' | 'e2ee' | 'private' | 'anonymized' | 'any'
): VeniceModelSpec[] { /* ... */ }
```

## SDK: `packages/sdk/src/privacy/veniceE2EE.ts`

Pure-client helpers for the browser side. Implements ECDH → HKDF-SHA256 → AES-256-GCM exactly per Venice's spec.

```typescript
import { ec as EC } from 'elliptic';
import { gcm } from '@noble/ciphers/aes';
import { hkdf } from '@noble/hashes/hkdf';
import { sha256 } from '@noble/hashes/sha2';

const HKDF_INFO = new TextEncoder().encode('ecdsa_encryption');

export function generateClientKeypair() { /* secp256k1 keygen */ }

export function encryptForVenice(
  plaintext: string,
  modelPubKeyHex: string,  // 130 hex chars, prefix 04
): string {  // hex of {ephemeral_pub(65) || nonce(12) || ct+tag}
  // ... reference impl from Venice docs
}

export function decryptFromVenice(
  hexCiphertext: string,
  clientPrivKey: Uint8Array,
): string {
  // ... reference impl from Venice docs
}

export function zeroFillPrivKey(buf: Uint8Array): void {
  buf.fill(0);
}
```

## Frontend: `packages/frontend/src/hooks/useVeniceE2EE.ts`

Three-state hook:
- `idle` — buyer hasn't picked an E2EE model
- `attesting` — fetching attestation
- `ready` — keypair generated, attestation verified, ready to encrypt
- `streaming` — receiving + decrypting

Auto-zeros the private key on `useEffect` cleanup.

## Frontend: `packages/frontend/src/components/ModelPicker.tsx`

Renders a radio-button list of curated Venice models + "OpenX default (Phala TEE)" option. Below the list:
- Privacy badge (`<VenicePrivacyBadge mode={...} />`)
- Cost preview ($0.04 → Venice / $0.06 → seller)
- "Why this choice?" expandable explanation

Disabled when seller has set `allow_buyer_override = false`.

## Frontend: `packages/frontend/src/components/VenicePrivacyBadge.tsx`

```typescript
const BADGE_LABELS: Record<VenicePrivacyMode, string> = {
  tee: '🔒 TEE-attested (Phala)',
  e2ee: '🔐 End-to-end encrypted',
  private: '⚪ Zero data retention',
  anonymized: '⚫ Identity anonymized',
};
```

Color-codes match the existing PrivacyBadge from PRD-16. Tooltip cites the relevant Venice docs URL.

## Sequencing & feature flags

- Day 1: migration applied; `FEATURE_VENICE_BACKEND=false`. New columns sit dormant.
- Day 2: services/veniceInference.ts merged behind flag. `FEATURE_VENICE_BACKEND=true` in dev; off in prod.
- Day 5: ModelPicker UI; sellers see new option (renders only when `FEATURE_VENICE_BACKEND=true`).
- Day 9: end-to-end smoke passes; ship to staging.
- Day 10: prod ship with flag flipped 24h after staging soak.

## KPIs

| Metric | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Brains with `inference_backend != 'phala'` | 5 | 25 | 100 |
| Curated Venice models exposed in UI | 12 | 50 | 250+ |
| Buyer queries via Venice TEE | 100 | 1k | 10k |
| Buyer queries via Venice E2EE | 10 | 100 | 1k |
| 99th percentile latency `tee-*` first byte | <800ms | <500ms | <400ms |
| Attestation verification failures | <1% | <0.5% | <0.1% |

## Open questions

1. Should the seller pay for the buyer's first 5 Venice queries as a discovery sweetener? (Inverts cost math; defer.)
2. Should we cache the attestation per-region given Venice may be multi-region? (Probably not in v0.27; cross-region is rare for the buyer flow.)
3. Should we surface model `pricing.in/out` separately on the picker? (Yes — buyers will compare.)
