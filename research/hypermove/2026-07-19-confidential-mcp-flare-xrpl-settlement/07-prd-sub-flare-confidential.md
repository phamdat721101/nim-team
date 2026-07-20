# 07 — Sub-PRD B: Flare FCC/PMW-Aware Confidential Execution Tools

**Flag:** `FEATURE_MCP_FCC_V1` (default ON, master-gated by `FEATURE_MCP_CONFIDENTIAL_V1`)
**Ships last** — the only sub-PRD gated on an external event (Flare's governance vote + Songbird deployment).

## What this replaces

The Notion doc's `flare_execute_confidential_swap` and (implicitly) `flare_verify_fdc_data`'s upgraded role once FCC's own FDC upgrade lands. Where the Notion doc assumes a generic Coston2-testnet TEE, this sub-PRD is explicitly written against the *real* FCC/PMW architecture (Finding 2 in `02-autoresearch-findings.md`): PMW is XRPL-only at launch, FCC targets Songbird first as a canary before Q3 2026 fuller rollout.

## The honest-gate pattern (reused, not invented)

`providers/flare.ts` already has exactly the right shape for this — the `CORPUS_ONLY` set returns `softEmpty` for FAssets/FDC/FCC methods that aren't yet verified on-chain, with the comment: *"a wrong on-chain call is worse than an honest 'not-live-yet'."* This sub-PRD extends that same set with two new methods and the same discipline, rather than introducing a parallel mechanism.

## FCC live-status detection

Before anything else, a small helper checks whether FCC is actually deployed on the target network — not a static flag flip on HyperMove's side, but a genuine external-state check:

```ts
// src/lib/mcp/providers/flare.ts (EXTEND existing file)

/** FCC live-status check — queries a known FCC registry contract method once
 *  deployed. Until then, this always returns false (softEmpty upstream). */
async function isFccLiveOnNetwork(network: string, client: PublicClient): Promise<boolean> {
  if (network !== 'songbird') return false; // FCC ships to Songbird canary first
  try {
    const addr = await client.readContract({
      address: FLARE_CONTRACT_REGISTRY as Address,
      abi: REGISTRY_ABI,
      functionName: 'getContractAddressByName',
      args: ['FlareConfidentialCompute'], // exact registry name TBD on real deployment
    }) as Address;
    return !!addr && !/^0x0+$/.test(addr);
  } catch {
    return false; // registry lookup failing → treat as not-live (never assume live on error)
  }
}
```

This follows the exact `resolveFtsoV2()` pattern already in the same file — drift-proof via registry lookup, never hardcoded, and fails closed (any error → not live) rather than failing open.

## New methods added to `CORPUS_ONLY` / new dedicated set

```ts
// providers/flare.ts — extend existing sets
const FCC_METHODS = new Set(['flareConfidentialSwap', 'flareConfidentialStatus']);
```

`supports()` gains `FCC_METHODS.has(method)`; `call()` gains a branch:

```ts
if (FCC_METHODS.has(input.method)) {
  const live = await isFccLiveOnNetwork(network, client);
  if (!live) {
    return softEmpty(
      this.name,
      `${input.method} requires Flare Confidential Compute, not yet live on ${network}`,
      'FCC governance vote + Songbird canary deployment pending. Check flare.fassets.bridgeStatus-style tooling or dev.flare.network/fcc/overview for current status. PMW is XRPL-only at launch.',
    );
  }
  // Real FCC-backed execution path — implemented once FCC ships (out of scope
  // for this PRD's initial ship; the honest softEmpty above IS the v1 deliverable).
  return this.executeFccConfidential(input);
}
```

**This is the deliberate scope boundary for this ship:** the *real* confidential-swap execution logic against a live FCC deployment cannot be written correctly today because the exact contract interface doesn't exist yet (per `dev.flare.network/fcc/overview`'s own "not yet publicly available" statement, verified live in this session). Building it blind risks the exact "wrong on-chain call is worse than honest not-live-yet" failure mode the codebase's own comments warn against. **The v1 deliverable is the honest gate + live-status check** — the execution logic is explicitly a fast-follow once FCC's real interface is published, tracked as an open item below.

## New tools

```ts
const flareConfidentialSwapTool: ToolDef = {
  name: 'flare.confidential.swap',
  description: 'Execute a confidential swap on Flare via FCC/PMW (XRPL-only PMW scope at launch). Requires a valid confidential.attest quote. Returns a structured fcc_not_live refusal until FCC is deployed on Songbird.',
  tier: 't3_vector',
  inputSchema: {
    type: 'object',
    properties: {
      quote: { type: 'string', description: 'attestation quote from confidential.attest' },
      chain: { type: 'string', description: 'default songbird (FCC canary network)' },
      amount: { type: 'string' },
    },
    required: ['quote'],
  },
  handler: async (args) => {
    const { withAttestationGate } = await import('./confidential');
    return withAttestationGate(args.quote as string, async () => {
      const { buildRouter } = await import('./providers');
      return buildRouter().dispatch({
        chain: String(args.chain ?? 'songbird'),
        method: 'flareConfidentialSwap',
        params: { amount: args.amount },
      });
    });
  },
};

const flareConfidentialStatusTool: ToolDef = {
  name: 'flare.confidential.status',
  description: 'Check whether Flare Confidential Compute (FCC) is live on a given network — the honest pre-check before attempting a confidential swap.',
  tier: 't1_read',
  inputSchema: { type: 'object', properties: { chain: { type: 'string' } } },
  handler: async (args) => {
    const { buildRouter } = await import('./providers');
    return buildRouter().dispatch({ chain: String(args.chain ?? 'songbird'), method: 'flareConfidentialStatus', params: {} });
  },
};
```

Registration:
```ts
if (isMcpFccEnabled()) tools.push(flareConfidentialSwapTool, flareConfidentialStatusTool);
```

## Corpus update

`flare-sources.ts`'s `FLARE_CORPUS` gains one entry, so `flare.builder.brief` synthesis picks up FCC context for free (no change to `briefs.ts` needed — it already iterates the corpus array):

```ts
{ title: 'FCC governance vote + Songbird canary', url: 'https://flare.network/news/flare-confidential-compute-votes-to-launch-on-songbird', snippet: 'FCC (TEEs + upgraded FDC + Protocol Managed Wallets) targets Songbird canary deployment; governance vote July 6-13 2026. PMW is XRPL-only at launch — enables XRPL RWA DeFi without manual bridging.', source_type: 'docs', date: '2026-07-19' },
```

## Open item (explicit fast-follow, not silently deferred)

Once Flare publishes the real FCC contract interface (post-Songbird-deployment), `executeFccConfidential()` needs to be written against the actual ABI. This PRD does not attempt to guess that interface. The `flare.confidential.status` tool exists specifically so a caller — or HyperMove's own team — has a reliable, honest way to know the moment it's time to build that follow-up, without polling external news.

## Tests

- `flare.confidential.status` on `songbird` before FCC deployment → `softEmpty` with the `fcc_not_live` hint.
- `flare.confidential.swap` with a valid attestation quote but FCC not live → still refuses with `fcc_not_live` (attestation passing does not bypass the FCC-liveness gate — the two gates are independent and both required).
- `flare.confidential.swap` with an invalid/missing attestation quote → refuses with `attestation_required` before even checking FCC liveness (fail fast on the cheaper check first is fine here since both checks are async network calls of similar cost — actual order doesn't need to be attestation-first, but the test should pin whichever order is implemented so a refactor doesn't silently flip it).
- `isFccLiveOnNetwork()` on any network other than `songbird` → always `false` without a network call (the canary-network guard).
