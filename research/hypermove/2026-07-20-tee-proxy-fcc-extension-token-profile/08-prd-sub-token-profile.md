# 08 — Sub-PRD C: `flare.token.save` / `flare.token.profile` — Token Profile Tool

**Ships third** (or in parallel — zero dependency on Sub-PRDs A/B). Implements the schema the
user supplied verbatim, adapted to this codebase's honest-gate conventions.

## What this ships

Two tools sharing one underlying module:

- **`flare.token.save`** — populates and persists a Token Profile for a given token/network.
- **`flare.token.profile`** — retrieves a previously-saved profile (or computes one on-demand
  if not yet saved), read-only.

```ts
// src/lib/mcp/flare-token-profile.ts (NEW FILE)

import { createPublicClient, http, parseAbi, type Address } from 'viem';
import { ok, fail, softEmpty, type ServiceResult } from './envelope';
import { isMcpTokenProfileEnabled } from '../platform-flag';
import { FLARE_CONTRACT_REGISTRY, FLARE_RPC, FLARE_CHAIN_IDS, deriveFeedId } from './providers/chain-constants';

export type TokenType = 'native' | 'fasset' | 'erc20';
export type FlareNetwork = 'mainnet' | 'coston2' | 'songbird' | 'coston';

export interface TokenProfile {
  identity: {
    tokenName: string;
    tokenSymbol: string;
    tokenType: TokenType;
    underlyingChain: string | null;
  };
  network: {
    flareNetwork: FlareNetwork;
    chainId: number;
    chainIdHex: string;
    contractAddress: string | null;
    assetManagerAddress: string | null;
    contractRegistryAddress: string; // always FLARE_CONTRACT_REGISTRY
  };
  metadata: {
    erc20Name: string | null;
    erc20Symbol: string | null;
    decimals: number | null;
    totalSupply: string | null;
    underlyingAssetName: string | null;
    underlyingAssetSymbol: string | null;
  };
  fassetParams: {
    lotSizeUnderlying: string | null;
    mintingCapUnderlying: string | null;
    mintingFeePercent: string | null;
    redemptionFeePercent: string | null;
    redemptionDefaultPremium: string | null;
    maxRedemptionTicketsPerRequest: number | null;
    fdcAttestationTypeUsed: string | null;
    coreVaultAddress: string | null;
  } | null; // null when tokenType !== 'fasset'
  pricing: {
    priceFeedPair: string | null;
    ftsoFeedId: string | null;
  };
  usage: {
    isNativeCoin: boolean;
    isWrappedNative: boolean;
    isFasset: boolean;
    isOftCompatible: boolean;
    dappsOrVaults: string[] | null;
    notes: string | null;
  };
  sources: string[];
  computedAt: string;
}
```

## Field-by-field provenance discipline (per WR-01/no fabrication)

Every field is one of three provenance classes, and the module tags which class each result
used (via the `sources` array, plus a per-field honesty rule):

1. **Live on-chain read, reusing an already-verified pattern.** `network.chainId`,
   `network.contractRegistryAddress` (static, pinned in `chain-constants.ts`),
   `network.assetManagerAddress` (for FAssets — via `FlareContractRegistry
   .getContractAddressByName("AssetManager_XRP")`, the exact pattern
   `providers/flare.ts`'s `resolveFtsoV2()` already uses for `FtsoV2`), `metadata.erc20Name/
   Symbol/decimals/totalSupply` (standard ERC-20 reads, once `network.contractAddress` is
   known), `pricing.ftsoFeedId` (via `deriveFeedId()`, already implemented and tested).
2. **Corpus-sourced reference data, honestly labeled — not a live read.**
   `fassetParams.*` (lot size, minting cap, fees, redemption premium, max tickets) — mirrors
   `providers/flare.ts`'s existing `flareFassetsBridgeStatus` handling, which already returns
   corpus-sourced FXRP lifecycle data with an explicit note that live per-asset-manager reads
   are "not yet wired (pending interface verification)". This sub-PRD extends that same
   corpus (`flare-sources.ts`) with the specific numeric parameters from the user's schema,
   sourced from `dev.flare.network/fassets/operational-parameters` — fetched and cited at
   implementation time, not fabricated now.
3. **Not yet determinable from any verified source — explicit `null`, never guessed.**
   `fassetParams.fdcAttestationTypeUsed`, `fassetParams.coreVaultAddress` unless a specific,
   cited source is found during implementation; `usage.dappsOrVaults` beyond what
   `flare-sources.ts`'s existing corpus already names.

```ts
export async function saveTokenProfile(input: { tokenSymbol: string; network: FlareNetwork }): Promise<ServiceResult<TokenProfile>> {
  if (!isMcpTokenProfileEnabled()) {
    return fail('flare-token-profile', 'token profile tool disabled', { code: 'feature_disabled', hint: 'set FEATURE_MCP_TOKEN_PROFILE_V1=true' });
  }
  // 1. Resolve tokenType from a small, explicit known-token map (FLR=native, WFLR=erc20-wrapped,
  //    FXRP/FBTC/FDOGE=fasset) — extend this map deliberately per new token, never infer.
  // 2. For fasset: resolve AssetManager via FlareContractRegistry, then IAssetManager.fAsset()
  //    to get the ERC-20 address (per dev.flare.network/fxrp/token-interactions/fxrp-address).
  // 3. For any resolved contractAddress: standard ERC-20 reads (name/symbol/decimals/totalSupply).
  // 4. Pricing: deriveFeedId() for the token's USD pair, reusing existing chain-constants.ts logic.
  // 5. fassetParams: pull from the extended flare-sources.ts corpus (fasset only); null otherwise.
  // 6. Persist (see "Where profiles are stored" below).
  // Full implementation: task T-C2/T-C3 below.
}

export async function getTokenProfile(input: { tokenSymbol: string; network: FlareNetwork }): Promise<ServiceResult<TokenProfile>> {
  if (!isMcpTokenProfileEnabled()) {
    return fail('flare-token-profile', 'token profile tool disabled', { code: 'feature_disabled' });
  }
  // Look up a previously-saved profile; if none exists, compute on-demand via the same
  // logic as saveTokenProfile() but without persisting (read-only semantics for .profile).
}
```

## Where profiles are stored

Reuses the existing Postgres registry (`src/lib/db.ts`, already used by `/portal`'s
bundle-request registry per the project README) — a new idempotently-created table
(`hypermove_token_profiles`, keyed on `(token_symbol, flare_network)`), following the exact
`CREATE TABLE IF NOT EXISTS` pattern `services/llm/server.ts`'s `ensureQuotaTable()` already
uses. This avoids inventing a new storage mechanism (WR-04) when a working one already exists
in this codebase for exactly this shape of data (small, keyed, occasionally-written records).

## Tool registration

```ts
const flareTokenSaveTool: ToolDef = {
  name: 'flare.token.save',
  description: 'Compute and persist a structured Token Profile for a Flare token (native FLR/WFLR, FAssets FXRP/FBTC/FDOGE, or a standard ERC-20). Live-reads what is verifiable; honestly nulls what is not.',
  tier: 't2_realtime',
  inputSchema: { type: 'object', properties: { tokenSymbol: { type: 'string' }, network: { type: 'string' } }, required: ['tokenSymbol'] },
  handler: async (args) => {
    const { saveTokenProfile } = await import('./flare-token-profile');
    return saveTokenProfile({ tokenSymbol: String(args.tokenSymbol), network: (args.network as FlareNetwork) ?? 'flare' });
  },
};

const flareTokenProfileTool: ToolDef = {
  name: 'flare.token.profile',
  description: 'Retrieve a Token Profile for a Flare token — a previously saved one, or computed fresh if none exists yet.',
  tier: 't1_read',
  inputSchema: { type: 'object', properties: { tokenSymbol: { type: 'string' }, network: { type: 'string' } }, required: ['tokenSymbol'] },
  handler: async (args) => {
    const { getTokenProfile } = await import('./flare-token-profile');
    return getTokenProfile({ tokenSymbol: String(args.tokenSymbol), network: (args.network as FlareNetwork) ?? 'flare' });
  },
};
```

In `getTools()`: `if (isMcpTokenProfileEnabled()) tools.push(flareTokenSaveTool, flareTokenProfileTool);`

## Tests

- `flare.token.profile('FLR')` → `tokenType: 'native'`, `isNativeCoin: true`,
  `contractAddress: null`, correct `chainId`/`chainIdHex` per network, real
  `contractRegistryAddress` (pinned constant), real `ftsoFeedId` (via existing
  `deriveFeedId()` — already tested elsewhere, reused not reimplemented).
- `flare.token.profile('WFLR')` → `tokenType: 'erc20'`, `isWrappedNative: true`, live ERC-20
  metadata reads once a contract address is resolved.
- `flare.token.profile('FXRP')` → `tokenType: 'fasset'`, `isFasset: true`,
  `underlyingChain: 'XRPL'`, `assetManagerAddress` resolved via the registry,
  `fassetParams` populated from the corpus with `sources` naming
  `dev.flare.network/fassets/operational-parameters` — not `null`, but also not claimed as a
  live read.
- `getTools()` diff with `FEATURE_MCP_TOKEN_PROFILE_V1=false` → both tools absent, nothing
  else changes.
- `flare.token.save` persists correctly and `flare.token.profile` retrieves the saved row
  (not a fresh recompute) on a second call — verified via the Postgres test fixtures already
  used for `/portal`'s registry tests, if any exist, else a new minimal fixture mirroring them.
