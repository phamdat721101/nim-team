# 08 — Sub-PRD C: XRPL Settlement for the Confidential Tier

**Flag:** `FEATURE_MCP_CONFIDENTIAL_XRPL_SETTLEMENT` (default ON, master-gated by `FEATURE_MCP_CONFIDENTIAL_V1`)
**Ships second** — zero external dependency (the XRPL rail already exists and works today), unlocks revenue-testing before Sub-PRD B's FCC-gated tools are even live.

## What this replaces

The Notion doc has no monetization concept at all. This sub-PRD is the direct answer to "payment is settlement in XRPL network" — not adding XRPL as *an* option, but making it the *exclusive* rail for the new confidential tier, per the design rationale in `03-architecture-and-design.md` (Flare's own PMW is XRPL-only, so payment for confidentially-executed Flare operations should be coherent with that).

## New price tier

`paywall.ts`'s `TIER_PRICE_USD` gains one key. Priced above `t3_vector` ($0.10) to reflect that a confidential call does strictly more work (attestation verification + gated execution) than a vector-search call:

```ts
// paywall.ts — extend PriceTier union (in catalog.ts) and TIER_PRICE_USD
export const TIER_PRICE_USD: Record<PriceTier, string> = {
  t1_read: '0.001',
  t2_realtime: '0.01',
  t3_vector: '0.10',
  confidential: '0.50', // NEW — attestation-gated Flare confidential execution, XRPL-settled only
};
```

`catalog.ts`'s `PriceTier` type union gains `'confidential'`. This is a type-level additive change — every existing `switch`/lookup over `PriceTier` that's exhaustive will get a compiler error pointing at exactly the spots needing a case, which is the correct way to surface this (no silent fallthrough).

## Restricting the tier to XRPL only

`payment-router.ts`'s `supportedNetworks()` currently returns every chain that has *any* rail. The confidential tier needs a narrower selection surface — a buyer choosing to pay for a `confidential.*` tool call should only ever be offered XRPL, never accidentally offered Base/Arbitrum/etc. This is enforced at the `validateSelection()` layer, not by hiding chains from the general `supportedNetworks()` list (which other tiers still need to see all chains):

```ts
// payment-router.ts — new export, used only by the confidential settlement path
const CONFIDENTIAL_TIER_CHAINS = new Set(['xrpl-mainnet', 'xrpl-testnet']);

export function validateConfidentialSelection(sel: Partial<PaymentSelection>): ServiceResult<PaymentSelection> {
  if (!sel.chain || !CONFIDENTIAL_TIER_CHAINS.has(sel.chain)) {
    return fail('payment', `confidential tier settles exclusively via XRPL`, {
      code: 'bad_network',
      hint: `valid networks for the confidential tier: ${Array.from(CONFIDENTIAL_TIER_CHAINS).join(', ')}`,
    });
  }
  return validateSelection(sel); // delegate to the existing general validator for asset/rail checks
}
```

## Wiring into `settleSelection()`

`paywall.ts`'s `settleSelection()` currently calls the general `validateSelection()` unconditionally. It needs a one-line branch so a `confidential`-tier settlement uses the narrower validator, while every other tier's behavior is byte-identical:

```ts
// paywall.ts — settleSelection(), the only change to this function's body
export async function settleSelection(
  userId: string,
  tier: PriceTier,
  selection: Partial<PaymentSelection>,
  proof?: string,
): Promise<SettleResult> {
  const { validateSelection, validateConfidentialSelection } = await import('./payment-router');
  const validated = tier === 'confidential'
    ? validateConfidentialSelection(selection)
    : validateSelection(selection);
  if (!validated.ok) return { ok: false, error: validated.error.message, hint: validated.error.hint };
  // ... rest of the function is unchanged
}
```

Because `selectRail()` already dispatches to `createNPaymentRail(sel.rail)` → `settleXrplRlusd()` for any `selection.chain.startsWith('xrpl')`, **no change is needed to the settlement execution path itself** — only the *selection validation* needed narrowing. This is the concrete payoff of Sub-PRD C reusing `settleXrplRlusd()` rather than writing a new settlement function: the existing function already does exactly the right thing the moment a `confidential`-tier caller is routed to it.

## The 402 challenge for the confidential tier

`buildChallenge()` in `paywall.ts` currently advertises every network's full chain/asset list regardless of tier. For the `confidential` tier specifically, the challenge response should only advertise XRPL — so a well-behaved agent client sees the right options up front instead of discovering the restriction only after a failed attempt:

```ts
// paywall.ts — buildChallenge(), narrow for the confidential tier only
export function buildChallenge(tier: PriceTier, resetInHours: number) {
  const nets = tier === 'confidential'
    ? supportedNetworks().filter((n) => n.chain.startsWith('xrpl'))
    : supportedNetworks();
  return {
    'x-payment-required': {
      chains: nets.map((n) => n.chain),
      assets: Array.from(new Set(nets.flatMap((n) => n.assets))).sort(),
      amount: TIER_PRICE_USD[tier],
      tier,
      amounts: TIER_PRICE_USD,
      facilitators: { x402: '/api/paid-endpoint', mpp: '/api/paid-endpoint?rail=mpp' },
      select_via_headers: ['X-Payment-Chain', 'X-Payment-Rail', 'X-Payment-Asset'],
      retry_after_free_hours: resetInHours,
    },
  };
}
```

## Setting each confidential tool's `tier` field

Both `confidential.attest` and `flare.confidential.status` are cheap reads/checks — reasonable to price at `t2_realtime`/`t1_read` respectively (see Sub-PRD A/B's tool defs). Only `flare.confidential.swap` — the actual gated execution — is priced at the new `confidential` tier, since it's the one operation that genuinely does the attestation-verified, FCC-gated work this whole feature exists for.

## Why not also support EVM/USDC for this tier

Considered and rejected, for the reason already stated in `03-architecture-and-design.md`: Flare's own PMW is XRPL-only at launch. A confidential tool that settles its own fee in a different currency than the assets it confidentially manipulates would be internally inconsistent messaging — "we built the XRPL-coherent version of Flare's own XRPL-first confidential-compute feature, but we'll take your Base USDC for the privilege" undercuts the whole positioning. If Flare later expands PMW beyond XRPL, this restriction should be revisited (tracked in the pre-mortem as a Paper Tiger, not a blocking concern today).

## Tests

- `settleSelection('confidential', { chain: 'base-mainnet' }, ...)` → `bad_network` refusal naming XRPL as the valid option.
- `settleSelection('confidential', { chain: 'xrpl-mainnet' }, proof)` with a valid XRPL RLUSD proof → succeeds via the existing `settleXrplRlusd()` path (integration test reusing the existing XRPL settlement test fixtures, if any exist — otherwise a new fixture mirroring them).
- `buildChallenge('confidential', 0)` → `chains` array contains only `xrpl-*` entries.
- `buildChallenge('t1_read', 0)` (any other tier) → unchanged, full chain list — regression guard that the narrowing is tier-scoped, not global.
- A completed `confidential`-tier session correctly gates `flare.confidential.swap` (100-query bundle, same `SESSION_QUOTA` reuse as every other tier) — no new session logic needed, verified by reading `openSession()`'s existing implementation, which is already tier-agnostic.
