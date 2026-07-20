# 06 — Sub-PRD A: Real TEE Attestation Tool + Enforcement Gate

**Flag:** `FEATURE_MCP_ATTESTATION` (default ON, master-gated by `FEATURE_MCP_CONFIDENTIAL_V1`)
**Ships first** — zero external dependency, unblocks Sub-PRD B and C's gate semantics.

## What this replaces

The Notion doc's `flare_get_enclave_attestation` tool + "mocked remote attestation endpoint" (explicit hackathon simulation). This sub-PRD builds the real thing: a tool that calls out to an actual TEE attestation-verification service and returns a genuine cryptographic quote result, following the exact mechanics Phala's own public documentation describes (quote generation → verification chain, for Intel TDX / AMD SEV-SNP / NVIDIA H100 TEE — see `02-autoresearch-findings.md` Finding 3).

## New tool: `confidential.attest`

```ts
// src/lib/mcp/confidential.ts (NEW FILE)

import { ok, fail, softEmpty, type ServiceResult } from './envelope';
import { isMcpAttestationEnabled } from '../platform-flag';

export interface AttestationResult {
  attested: boolean;
  provider: string;
  quoteHash: string;
  verifiedAt: string;
  /** The measured code identity the quote attests to (mrenclave-equivalent). */
  codeIdentity: string;
}

/**
 * Verify a TEE attestation quote against a configured provider (e.g. Phala
 * Cloud). Honest by construction: if no attestation credential is configured,
 * returns a structured `not_configured` failure — NEVER a fabricated quote.
 * This is the single load-bearing difference from the Notion doc's Docker
 * mock: a caller can distinguish "genuinely attested" from "not available"
 * from the response shape alone.
 */
export async function verifyAttestation(input: { quote?: string }): Promise<ServiceResult<AttestationResult>> {
  if (!isMcpAttestationEnabled()) {
    return fail('confidential', 'attestation disabled', { code: 'feature_disabled', hint: 'set FEATURE_MCP_ATTESTATION=true' });
  }

  const providerUrl = process.env.TEE_ATTESTATION_PROVIDER_URL; // e.g. Phala Cloud attestation endpoint
  if (!providerUrl) {
    return softEmpty('confidential', 'no attestation provider configured', 'set TEE_ATTESTATION_PROVIDER_URL to enable real attestation verification');
  }

  try {
    const res = await fetch(`${providerUrl.replace(/\/$/, '')}/verify`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ quote: input.quote }),
      signal: AbortSignal.timeout(5000),
    });
    if (!res.ok) return fail('confidential', `attestation provider returned ${res.status}`, { code: 'attestation_failed' });
    const body = (await res.json()) as { verified: boolean; codeIdentity?: string; provider?: string };
    if (!body.verified) return fail('confidential', 'attestation quote failed verification', { code: 'attestation_invalid' });
    return ok({
      attested: true,
      provider: body.provider ?? 'unknown',
      quoteHash: input.quote?.slice(0, 16) ?? 'unknown',
      verifiedAt: new Date().toISOString(),
      codeIdentity: body.codeIdentity ?? 'unverified',
    });
  } catch (err) {
    return fail('confidential', err instanceof Error ? err.message : String(err), { code: 'attestation_network_error' });
  }
}
```

## The gate helper — `withAttestationGate()`

Mirrors `tools.ts`'s `withAmendmentGate()` shape exactly (same signature pattern: check → structured refusal or proceed). This is the reusable primitive Sub-PRD B's confidential-swap tool wraps itself in.

```ts
// src/lib/mcp/confidential.ts (continued)

export async function withAttestationGate(
  quote: string | undefined,
  execute: () => Promise<unknown>,
): Promise<unknown> {
  const attestation = await verifyAttestation({ quote });
  if (!attestation.ok) {
    return {
      ok: false,
      reason: 'attestation_required',
      detail: attestation.error,
      hint: 'call confidential.attest first and pass its quote to this tool, or configure TEE_ATTESTATION_PROVIDER_URL',
    };
  }
  return execute();
}
```

## Tool registration (in `tools.ts`)

```ts
const confidentialAttestTool: ToolDef = {
  name: 'confidential.attest',
  description: 'Verify a TEE remote-attestation quote before calling any confidential.* or flare.confidential.* tool. Returns a real verification result — never a mocked quote.',
  tier: 't2_realtime',
  inputSchema: {
    type: 'object',
    properties: { quote: { type: 'string', description: 'base64 TEE attestation quote from the calling enclave' } },
    required: [],
  },
  handler: async (args) => {
    const { verifyAttestation } = await import('./confidential');
    return verifyAttestation({ quote: args.quote as string | undefined });
  },
};
```

In `getTools()`:
```ts
if (isMcpAttestationEnabled()) tools.push(confidentialAttestTool);
```

## Enforcement via `runHarnessed()` — the nim-skill wiring

Per the master PRD's success criterion 1 and the user's explicit ask to enforce output correctness, `confidential.attest`'s composition (not the raw HTTP call, which must be allowed to genuinely fail) is wrapped the same way `briefs.ts` wraps `buildBrief()`:

```ts
// inside verifyAttestation(), replacing the bare try/catch with runHarnessed:

import { runHarnessed, type SkillDef } from 'nim-skill';

const skill: SkillDef = {
  name: 'confidential.attest',
  version: '1.0.0',
  harness: {
    enforcer: {
      strategies: [{ kind: 'schema', required: ['attested', 'provider', 'verifiedAt'] }],
      maxHeals: 0, // an attestation result is never "healed" — either it's real or it fails
      mode: 'strict',
    },
  },
  async execute() { /* the fetch + verify logic above */ },
};
const { output, verified } = await runHarnessed(skill, { quote: input.quote }, { agentId: 'hypermove-confidential' });
if (!verified) return fail('confidential', 'attestation result failed schema verification', { code: 'enforcer_block' });
return output as ServiceResult<AttestationResult>;
```

`maxHeals: 0` is deliberate and different from `briefs.ts`'s `maxHeals: 2` — a self-heal retry makes sense for a synthesized brief (re-generate with feedback), but makes no sense for an attestation result (you cannot "retry your way into" a valid cryptographic quote; either the provider verified it or it didn't).

## Logging carve-out (success criterion 5)

`gateway.ts`'s `recordCall()` currently hashes `args` and logs `response_bytes`. For `confidential.*` and `flare.confidential.*` tools specifically, add a check so the args hash is computed over a redacted copy (quote value replaced with its own hash, never the raw quote bytes) — the attestation quote itself is not secret, but treating it identically to ordinary tool args sets a bad precedent for anything genuinely sensitive that flows through this gate in the future.

```ts
// gateway.ts — inside recordCall(), before hashing args:
const CONFIDENTIAL_TOOL_PREFIX = ['confidential.', 'flare.confidential.'];
const argsForLog = CONFIDENTIAL_TOOL_PREFIX.some((p) => c.tool.startsWith(p))
  ? { redacted: true, argKeys: Object.keys(c.args ?? {}) }
  : c.args;
const paramsHash = createHash('sha256').update(JSON.stringify(argsForLog ?? '')).digest('hex').slice(0, 32);
```

## Tests

- `confidential.attest` with no `TEE_ATTESTATION_PROVIDER_URL` set → returns `softEmpty` (not an error, not a fabricated success).
- `confidential.attest` with a provider URL set but the provider returning `verified: false` → returns `attestation_invalid`.
- `withAttestationGate()` with an invalid quote → the wrapped `execute()` is never called (verify via a spy/mock).
- `getTools()` diff with `FEATURE_MCP_ATTESTATION=false` → `confidential.attest` absent, nothing else changes.
- `recordCall()` for a `confidential.attest` call → logged args are the redacted shape, not the raw quote.
