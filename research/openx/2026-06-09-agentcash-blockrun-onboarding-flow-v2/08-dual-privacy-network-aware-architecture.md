# 08 — PRD-16 · Network-aware PrivacyMode router (Fhenix vs Seal+Walrus+MemWal)

> **Template:** `create-prd` 8-section + writing-plans bite-sized tasks
> **Owner:** Pham (founder/eng)
> **Status:** new — adds to the 2026-06-08 master PRD as sub-PRD 16
> **Depends on:** PRD-09 registry; PRD-14 seller (PRD-16 wires the picker into the seller wizard); existing `packages/sdk/src/memwal/`, `packages/sui-sdk/src/seal/`, `packages/sdk/src/client/cofheClient.ts`, `packages/sdk/src/walrusMemoryBridge.ts`, `packages/ui/src/molecules/ChainTierPicker`
> **Targets:** Day-30 GA — auto-detection live; manual override available; both privacy paths wired into `sellerPublishService.ts`
> **What we do NOT build:** a third privacy tier (just two: standard / trustless); a privacy-mode migration on existing rows (existing rows keep `mode='fhe'`); a per-step privacy override (privacy is per-agent, not per-step); a hybrid mode that splits keys across both substrates

## 1. Summary

OpenX has shipped two complete privacy substrates already:

- **Standard tier (Fhenix CoFHE on Arbitrum Sepolia).** `BrainKeyVaultV2` wraps a 32-byte symmetric key with `euint128` ciphertext on-chain. Inference runs in plaintext on the platform but the **key custody is encrypted** so the platform alone can't read brain content; the user's wallet permit unlocks decryption per query.
- **Trustless tier (Sui mainnet + Seal IBE + Walrus + MemWal).** Content is sealed using identity-based encryption against a Sui Move policy. Threshold key servers verify the policy + (optional) ERC-8004 KYA proof + (optional) subscription proof before releasing key shares. Walrus stores the encrypted blob; MemWal carries the persistent context memory; Phala TEE handles inference with attestation.

Both work. The `ChainTierPicker` UI primitive is shipped. **What's missing is the routing layer that auto-picks one based on the connected network**, plus the seller-side wiring inside `sellerPublishService.ts` so that the manifest goes to the correct storage adapter.

This PRD ships a `PrivacyModeRouter` (SDK + API), a `useConnectedPrivacyMode` hook (frontend), the schema column to track choice + source, and the wizard wiring so a seller never thinks about privacy unless they want to.

## 2. Background

### 2.1 The current privacy types are too narrow

`packages/sdk/src/privacy/types.ts` today:

```ts
export type PrivacyMode = 'fhe' | 'metadata-only' | 'off';
export interface PrivacyConfig {
  mode: PrivacyMode;
  metadataFilter?: boolean;
  contextEncryption?: boolean;
}
```

This type predates the Sui Trustless tier; it conflates "FHE-key-custody" with "all encryption." Today's reality is broader:

| Mode | Where keys live | Where ciphertext lives | Inference | Used by |
|---|---|---|---|---|
| `'fhe'` | Fhenix CoFHE `BrainKeyVaultV2` | Postgres (encrypted chunks) | plaintext on platform after permit-decrypt | Standard tier; Arbitrum-connected sellers today |
| `'seal_walrus'` | Seal IBE threshold key servers (Sui) | Walrus blob | Phala TEE with attestation | Trustless tier; Sui-connected sellers today |
| `'metadata-only'` | none | regex-redacted plaintext + sealed analytics | plaintext | metadata filter for `paid_calls` (legacy `private-adapter.ts` plan) |
| `'off'` | none | plaintext | plaintext | demo only |

**PRD-16 §5 extends `PrivacyMode` to include `'seal_walrus'`** and adds a derived `PrivacyTier` (`standard` | `trustless`) for human-facing copy.

### 2.2 The asymmetry the user actually cares about

The user's ask: *"system will detect the matching option dependent on network"* + *"user/seller can also manually select"*. Two posture inputs:

| Input | Source | When |
|---|---|---|
| Connected wallet chain id | wagmi/Privy on EVM; @mysten/dapp-kit on Sui | seller signs in or connects wallet |
| Manual override | `ChainTierPicker` radio in wizard step 3 | optional |

Output: a single `PrivacyConfig` per agent.

### 2.3 Why now

- The 2026-06-08 wizard treated privacy as a manifest enum the seller authors. Most sellers will not author it correctly — picking `seal_walrus` from an EVM-only wallet is structurally broken. Auto-detect prevents the bug class.
- The Substack #6 narrative (week of 2026-06-22) is "the network you connect to is the privacy boundary." We need the auto-detect live to make the demo credible.
- Sui Overflow 2026 hackathon judges (deadline Jun 21) will run the wizard from a Sui wallet. If the wizard doesn't auto-detect Sui and offer the Trustless tier defaults, the demo fails.

## 3. Schema design (migration 026)

```sql
-- packages/shared/migrations/026_agent_privacy_mode.sql

ALTER TABLE agents
  ADD COLUMN privacy_mode VARCHAR(20) NOT NULL DEFAULT 'fhe'
    CHECK (privacy_mode IN ('fhe', 'seal_walrus', 'metadata-only', 'off'));

ALTER TABLE agents
  ADD COLUMN privacy_source VARCHAR(10) NOT NULL DEFAULT 'auto'
    CHECK (privacy_source IN ('auto', 'manual'));

ALTER TABLE agents
  ADD COLUMN connected_chain_id BIGINT;  -- numeric chain id at publish; e.g. 421614 for Arbitrum Sepolia

CREATE INDEX agents_privacy_mode_idx ON agents (privacy_mode);
```

Backfill: existing rows get `privacy_mode='fhe'`, `privacy_source='auto'`. The chain_id stays NULL on legacy rows (we re-derive from `agents.chain` when we need to).

## 4. The detection algorithm

```ts
// packages/sdk/src/privacy/networkDetect.ts

import type { PrivacyMode, PrivacyTier } from './types';

export interface NetworkDetectResult {
  mode: PrivacyMode;
  tier: PrivacyTier;
  reason: string;
  chainId?: number | string;
  source: 'auto' | 'manual';
}

const FHENIX_CHAIN_IDS = new Set<number>([
  421614, // Arbitrum Sepolia (Fhenix CoFHE testnet)
  42161,  // Arbitrum One (when Fhenix CoFHE goes mainnet)
  84532,  // Base Sepolia (Fhenix CoFHE testnet)
  1,      // Ethereum mainnet (when Fhenix CoFHE goes there)
  // future: Mantle, Optimism if Fhenix expands
]);

const SUI_CHAIN_IDS = new Set<string>([
  'sui:mainnet',
  'sui:testnet',
  'sui:devnet',
]);

export function detectPrivacyMode(opts: {
  evmChainId?: number;       // wagmi useChainId()
  suiChain?: string;          // @mysten/dapp-kit current chain
  manualOverride?: PrivacyMode;
}): NetworkDetectResult {
  if (opts.manualOverride) {
    const tier: PrivacyTier = opts.manualOverride === 'seal_walrus' ? 'trustless' : 'standard';
    return {
      mode: opts.manualOverride,
      tier,
      reason: 'manual override',
      source: 'manual',
    };
  }
  if (opts.suiChain && SUI_CHAIN_IDS.has(opts.suiChain)) {
    return {
      mode: 'seal_walrus',
      tier: 'trustless',
      reason: `connected to ${opts.suiChain}`,
      chainId: opts.suiChain,
      source: 'auto',
    };
  }
  if (opts.evmChainId && FHENIX_CHAIN_IDS.has(opts.evmChainId)) {
    return {
      mode: 'fhe',
      tier: 'standard',
      reason: `connected to chain ${opts.evmChainId}`,
      chainId: opts.evmChainId,
      source: 'auto',
    };
  }
  // Default: pick standard tier (same default as today). Rationale: Arbitrum
  // Sepolia is the most-connected chain in our user base.
  return {
    mode: 'fhe',
    tier: 'standard',
    reason: 'no recognized network connected; defaulting to Standard',
    source: 'auto',
  };
}
```

The detection is **pure** — no network calls, no wallet signatures. It's just a chain-id lookup. Manual override always wins.

## 5. The PrivacyModeRouter (SDK + API)

### 5.1 SDK side — `packages/sdk/src/privacy/privacyModeRouter.ts`

```ts
import type { PrivacyConfig, PrivacyMode } from './types';
import type { MemWalAdapter } from '../memwal/adapter';
import type { CofheClient } from '../client/cofheClient';
import type { WalrusMemoryBridge } from '../walrusMemoryBridge';

export interface StorageAdapter {
  writeBrainContent(args: { brainId: string; encryptedChunks: Uint8Array[] }): Promise<{ blobIds: string[] }>;
  readBrainContent(args: { brainId: string; identity: string; kyaProof?: unknown }): Promise<Uint8Array[]>;
}

export interface PrivacyModeRouter {
  routeStorage(cfg: PrivacyConfig): StorageAdapter;
  routeKeyCustody(cfg: PrivacyConfig): KeyCustodyAdapter;
}

export function createPrivacyModeRouter(opts: {
  memwal: MemWalAdapter;
  cofhe: CofheClient;
  walrus: WalrusMemoryBridge;
}): PrivacyModeRouter {
  return {
    routeStorage(cfg) {
      switch (cfg.mode) {
        case 'seal_walrus':
          // Trustless tier: Walrus blob storage with Seal IBE wrap
          return new WalrusSealStorageAdapter(opts.walrus, opts.memwal);
        case 'fhe':
        case 'metadata-only':
        case 'off':
          // Standard tier: Postgres-backed encrypted chunk storage
          return new PostgresChunkStorageAdapter(opts.cofhe);
      }
    },
    routeKeyCustody(cfg) {
      switch (cfg.mode) {
        case 'seal_walrus':
          // Trustless tier: Seal IBE threshold key servers verify Move policy
          return new SealKeyCustodyAdapter(/* ...sealKeyClient... */);
        case 'fhe':
          // Standard tier: BrainKeyVaultV2 on Fhenix
          return new FhenixKeyCustodyAdapter(opts.cofhe);
        case 'metadata-only':
        case 'off':
          return new PassthroughKeyCustodyAdapter();
      }
    },
  };
}
```

The `WalrusSealStorageAdapter` and `PostgresChunkStorageAdapter` are thin wrappers — most of the actual encryption/decryption logic is already in `memwalAdapter` and `cofheClient`; the router just picks one.

### 5.2 API side — `packages/api/src/services/privacyModeRouter.ts`

The API-side router is invoked by `sellerPublishService.ts` during agent publish:

```ts
import { detectPrivacyMode } from '@openx/sdk/privacy/networkDetect';
import type { PrivacyConfig } from '@openx/sdk/privacy/types';

export async function publishAgentWithPrivacyRouting(input: {
  sellerId: number;
  manifest: ParsedManifest;
  connectedChainId?: number;
  connectedSuiChain?: string;
  manualMode?: 'fhe' | 'seal_walrus';
}): Promise<{ agentId: string; privacy: PrivacyConfig }> {
  const detected = detectPrivacyMode({
    evmChainId: input.connectedChainId,
    suiChain: input.connectedSuiChain,
    manualOverride: input.manualMode,
  });
  const cfg: PrivacyConfig = {
    mode: detected.mode,
    tier: detected.tier,
    source: detected.source,
    metadataFilter: input.manifest.metadata?.pii_redact ?? true,
    contextEncryption: detected.mode !== 'off',
  };
  // Route storage + key custody via SDK router
  // Insert into agents with privacy_mode + privacy_source + connected_chain_id
  // Atomic with brain INSERT
  return { agentId: '...', privacy: cfg };
}
```

This is the only function that touches `agents.privacy_mode`. Any other path goes through it.

## 6. The detection wiring (frontend)

### 6.1 `useConnectedPrivacyMode` hook

```ts
// packages/frontend/src/hooks/useConnectedPrivacyMode.ts

import { useChainId } from 'wagmi';
import { useCurrentAccount } from '@mysten/dapp-kit';  // hypothetical Sui hook
import { useState, useMemo } from 'react';
import { detectPrivacyMode, type NetworkDetectResult } from '@openx/sdk/privacy/networkDetect';
import type { PrivacyMode } from '@openx/sdk/privacy/types';

export function useConnectedPrivacyMode(): {
  detected: NetworkDetectResult;
  override: PrivacyMode | undefined;
  setOverride: (m: PrivacyMode | undefined) => void;
} {
  const evmChainId = useChainId();
  const suiAccount = useCurrentAccount();
  const [override, setOverride] = useState<PrivacyMode | undefined>();
  const detected = useMemo(
    () => detectPrivacyMode({
      evmChainId,
      suiChain: suiAccount ? 'sui:mainnet' : undefined,
      manualOverride: override,
    }),
    [evmChainId, suiAccount, override]
  );
  return { detected, override, setOverride };
}
```

### 6.2 Wizard step 3 (privacy posture)

Inside `app/seller/onboard/page.tsx` at step 3:

```tsx
const { detected, override, setOverride } = useConnectedPrivacyMode();

return (
  <Step title="Privacy posture">
    <Banner tone="info">
      Auto-detected: <strong>{detected.tier === 'standard' ? 'Standard (Fhenix CoFHE)' : 'Trustless (Seal + Walrus + MemWal)'}</strong>
      <small> · {detected.reason}</small>
    </Banner>
    <details>
      <summary>Override (advanced)</summary>
      <ChainTierPicker
        value={override === 'seal_walrus' ? 'trustless' : 'standard'}
        onChange={(tier) => setOverride(tier === 'trustless' ? 'seal_walrus' : 'fhe')}
      />
    </details>
  </Step>
);
```

The picker is collapsed by default. Most sellers see the auto-detected tier and click "Continue."

### 6.3 Submission carries the choice

When the seller clicks "Publish" at the end of the wizard, the request body includes:

```json
{
  // ...existing fields per PRD-07/14...
  "privacy": {
    "mode": "fhe",
    "tier": "standard",
    "source": "auto",
    "chainId": 421614
  }
}
```

The API delegates to `publishAgentWithPrivacyRouting` (§5.2). The seller never sees raw `PrivacyMode` enum strings — the UI deals in `tier` ('standard' / 'trustless') for human readability.

## 7. The seller-onboard happy paths

### 7.1 Marketing operator with MetaMask on Arbitrum Sepolia

- Step 1: connect MetaMask → `chainId = 421614`
- Step 2: fills profile
- Step 3: banner says "Auto-detected: Standard (Fhenix CoFHE) · connected to chain 421614" — clicks Continue
- Step 4: spawns first agent (kind=workflow, marketing-7-step template)
- Step 5: success card. Agent published with `privacy_mode='fhe'`, `privacy_source='auto'`, `connected_chain_id=421614`.

### 7.2 Sui Foundation hackathon judge with Sui Wallet

- Step 1: connect Sui Wallet → `suiAccount` returned
- Step 2: fills profile
- Step 3: banner says "Auto-detected: Trustless (Seal IBE + Walrus + MemWal · Phala TEE) · connected to sui:mainnet" — clicks Continue
- Step 4: spawns first agent (kind=brain, healthcare research domain — picks Trustless because regulated content)
- Step 5: success card. Agent published with `privacy_mode='seal_walrus'`, `privacy_source='auto'`. Brain content sealed via Seal IBE; blob stored on Walrus testnet; key servers list populated from env.

### 7.3 Crypto-native power user — manual override

- Connects MetaMask Arbitrum (auto-detect → Standard)
- Step 3: opens override; picks Trustless (Seal+Walrus) because they trust threshold-keys posture more
- System warns: "Trustless tier requires a Sui wallet for the on-chain policy. We'll create one for you via Privy embedded wallet (1-click) — or you can connect an existing Sui wallet."
- One-click create → published with `privacy_mode='seal_walrus'`, `privacy_source='manual'`

### 7.4 Privacy migration after publish

A seller who started Standard but later wants Trustless can hit "Migrate privacy" on `/seller/agents/<id>/settings`. Flow uses the existing `MigrationStepper` UI molecule (in `packages/ui`) — same 4 steps:

1. Decrypt on source tier (using existing permit)
2. Re-encrypt for target tier (new identity-based key)
3. Upload to target storage (Walrus or platform store)
4. Register on target chain (new brain published)

PRD-16 keeps the migration flow as today; PRD-09 covers the audit trail (an agent that migrates from Standard to Trustless gets `privacy_source='manual'` after migration).

## 8. Buyer-side surface

A buyer browsing `/marketplace/agent/<slug>` or `/marketplace/workflow/<slug>` sees a privacy badge:

| Tier | Badge | Tooltip |
|---|---|---|
| Standard (`fhe`) | "Encrypted at rest · Fhenix" | "The platform holds an encrypted symmetric key on Fhenix CoFHE. Inference runs in plaintext on the platform after the seller's wallet permit decrypts. Best when you trust the platform a little." |
| Trustless (`seal_walrus`) | "Threshold-keyed · Sui · Walrus" | "Brain content is sealed via Seal IBE. Threshold key servers on Sui verify a Move policy + (optional) KYA proof before releasing key shares. Inference runs in a Phala TEE with attestation. Best for regulated content (healthcare, legal, finance)." |
| Metadata-only | "Plain" | (default; no badge) |

The badge is also surfaced in the receipt and in the per-step receipt (PRD-15 §8) for workflows.

## 9. KPIs

| KPI | Day-30 | Day-60 | Day-90 |
|---|---|---|---|
| Agents on Standard tier | 20 | 45 | **65** |
| Agents on Trustless tier | 5 | 15 | **35** |
| Manual override rate | <10% | <8% | **<5%** |
| Sui-wallet-connected sellers | 1 | 3 | **8** |
| Auto-detect failure rate (none of EVM/Sui matched) | 5% | 3% | **<2%** |
| Privacy migrations performed | 0 | 2 | **5** |
| Trustless-tier listings winning regulated-buyer concierge queries | n/a | 25% | **40%** |

## 10. Implementation tasks (writing-plans bite-sized)

Detailed in `10-implementation-plan.md` Section 3. Summary:

| # | Task | File | Estimate |
|---|---|---|---|
| 1 | Migration 026 — privacy_mode/source/chain_id | `packages/shared/migrations/026_agent_privacy_mode.sql` | 15 min |
| 2 | Backfill (existing rows → 'fhe', 'auto') | `scripts/backfill-agent-privacy-mode.ts` | 15 min |
| 3 | Extend `PrivacyMode` + `PrivacyConfig` types | `packages/sdk/src/privacy/types.ts` | 10 min |
| 4 | Create `networkDetect.ts` | `packages/sdk/src/privacy/networkDetect.ts` | 60 min |
| 5 | Create SDK `privacyModeRouter.ts` | `packages/sdk/src/privacy/privacyModeRouter.ts` | 90 min |
| 6 | API service `privacyModeRouter.ts` (publish-routing) | `packages/api/src/services/privacyModeRouter.ts` | 60 min |
| 7 | Wire into `sellerPublishService.ts` | `packages/api/src/services/sellerPublishService.ts` | 45 min |
| 8 | `useConnectedPrivacyMode` hook | `packages/frontend/src/hooks/useConnectedPrivacyMode.ts` | 30 min |
| 9 | Wizard step 3 banner + override | `packages/frontend/src/app/seller/onboard/page.tsx` | 60 min |
| 10 | Buyer-side privacy badge | `packages/frontend/src/components/PrivacyBadge.tsx` | 30 min |
| 11 | Privacy migration UI link | `packages/frontend/src/app/seller/agents/[id]/settings/page.tsx` | 45 min |
| 12 | Smoke — privacy-mode router | `scripts/smoke-privacy-mode-router.ts` | 60 min |
| 13 | Smoke — Sui wallet → Trustless tier publish | `scripts/smoke-sui-trustless-publish.ts` | 75 min |
| 14 | Update PROJECT_CONTEXT.md | `docs/PROJECT_CONTEXT.md` | 15 min |
| 15 | Substack #6 demo recording | (BD task; not eng) | n/a |

**Total: ~10 hours of single-builder work.**

## 11. Risk register

| Risk | Likelihood | Mitigation |
|---|:-:|---|
| Wagmi chain-id detection returns 0 / undefined during transient state | medium | networkDetect treats undefined as "no override available; default to Standard"; UX shows fallback banner |
| Sui dapp-kit hook is not yet in codebase | medium | feature-flag wired; fall back to "user must pick manually if Sui" until @mysten/dapp-kit hook lands |
| Buyer does not understand the badge | medium | tooltip + landing page explainer (Substack #6 covers in plain English) |
| Trustless tier requires Sui wallet but seller wants Standard tier on Sui | low | not a real case; if a seller manually picks Standard while connected to Sui we still allow it; record `privacy_source='manual'` |
| Migration from Standard to Trustless mid-life loses memory | medium | existing `MigrationStepper` already covers; PRD-09 §6 audit trail records every migration |
| Seal IBE http impl is not wired (only mock) | high | acceptable for v1: sealKeyClient.ts uses `MockSealKeyClient` when `SEAL_KEY_SERVERS` env unset; Trustless tier still works in dev/test; mainnet wires HttpSealKeyClient when @mysten/seal stabilizes |
| The wizard's "create Sui wallet" 1-click is non-trivial | medium | use Privy's existing Sui-account creation primitive; if not ready by Day-30 the override path requires connecting an existing Sui wallet |

## 12. Acceptance criteria

- [ ] Migration 026 applied; all existing rows have `privacy_mode='fhe'`, `privacy_source='auto'`
- [ ] `PrivacyMode` + `PrivacyConfig` types extended with `seal_walrus` + `tier` + `source`
- [ ] `networkDetect.ts` + `privacyModeRouter.ts` exist; pure unit tests pass
- [ ] Wizard step 3 shows auto-detected banner; override radio works
- [ ] Publishing from Arbitrum wallet auto-stores `privacy_mode='fhe'`
- [ ] Publishing from Sui wallet auto-stores `privacy_mode='seal_walrus'`
- [ ] Publishing with manual override stores `privacy_source='manual'`
- [ ] Buyer-facing privacy badge renders correctly
- [ ] `smoke-privacy-mode-router.ts` passes
- [ ] `smoke-sui-trustless-publish.ts` passes
- [ ] PROJECT_CONTEXT.md updated

## 13. Why this is the structural moat

A competitor wanting to copy this would need:
1. **A Fhenix CoFHE deployment** (Arbitrum/Base; non-trivial; we have it)
2. **A Sui Move + Seal IBE + Walrus deployment** (Sui mainnet; non-trivial; we have it)
3. **Wallet-side support for both EVM and Sui in one auth session** (Privy unifies; we use it)
4. **An auto-detection layer that picks one without confusing the seller** (this PRD)
5. **A buyer-facing trust narrative tying it together** (Substack #6 + on-listing badge)

AgentCash, BlockRun, OpenTusk, agnt8x, x402scan, Olas mech-marketplace all picked one stack. Each of them would need to re-platform to copy this. That's 6-12 months of engineering plus 12-18 months of integration partnerships — by which time we own the regulated-buyer segment.

## 14. References

- Live source — `packages/sdk/src/privacy/types.ts` (current type definitions)
- Live source — `packages/sdk/src/memwal/adapter.ts` (adapter; supports both modes)
- Live source — `packages/sdk/src/memwal/fheEnvelope.ts` (FHE envelope wrap)
- Live source — `packages/sui-sdk/src/seal/sealKeyClient.ts` (Mock + Http)
- Live source — `packages/sdk/src/walrusMemoryBridge.ts` (8.8KB)
- Live source — `packages/sdk/src/client/cofheClient.ts` (CoFHE client singleton)
- Live source — `packages/ui/src/molecules/ChainTierPicker` (UI primitive — already accepts standard / trustless)
- Yesterday's PRD-09 (verification tiers, registry foundation): `../2026-06-08-agentcash-blockrun-openx-marketplace/09-prd-agent-registry-profiles.md`
- MemWal × OpenX integration: `../2026-06-04-memwal-openx-deep-integration/05-prd-master-memwal-integration.md`
- MemWal × FHE bridge PRD (the world-first encryption-during-compute spec): `../2026-06-04-memwal-openx-deep-integration/07-prd-fhe-encrypted-memwal-bridge.md`
