# 02 — Target Architecture and Data Contracts

## Architecture

```text
FinalizedEventIndexer
  → PositionEnricher
  → CandidateNormalizer
  → QuoteCoordinator
  → ValuationAttestor
  → PlanBuilder (existing buildDynamicPlan)
  → Simulator + Risk Gate (existing orchestrator/adapter)
  → Private Relay + Receipt Valuator
```

Each arrow carries an immutable `sourceBlock`, `observedAt`, and expiry. A later stage must reject—not repair—missing or stale evidence.

## Input contract

```ts
type Address = `0x${string}`;
type Hex = `0x${string}`;

interface EnrichedLiquidationCandidate {
  schemaVersion: '1.0';
  id: string;
  chainId: 42161;
  protocol: 'aave-v3' | 'morpho-blue';
  sourceBlock: string;
  sourceBlockHash: Hex;
  observedAt: string;
  expiresAt: string;
  borrower: Address;
  debt: { token: Address; decimals: number; totalWei: string; repayWei: string; flashFeeBps: number };
  collateral: { token: Address; decimals: number; seizeWei: string; liquidationBonusBps: number };
  healthFactorWad: string;
  protocolEvidence: Hex[];
}

interface OracleAttestation {
  asset: Address;
  priceUsdWad: string;
  source: 'chainlink' | 'pyth' | 'protocol-oracle';
  roundOrPublishTime: string;
  observedBlock: string;
  maxAgeSeconds: number;
}

interface ExactRouteQuote {
  venueId: string;
  router: Address;
  approveTarget: Address;
  tokenIn: Address;
  tokenOut: Address;
  amountInWei: string;
  amountOutWei: string;
  minAmountOutWei: string;
  fee: number;
  quoteBlock: string;
  calldata: Hex;
  reservesOrLiquidityEvidence: Hex[];
}
```

`EnrichedLiquidationCandidate` is normalized into the existing `DynamicCandidate`; `ExactRouteQuote` is normalized into the existing `RouteQuote`. This preserves the tested executor boundary instead of duplicating its logic.

## Exact economics

At the same block or an allowed one-block freshness window, calculate:

```text
fairValueOutUsd = collateralSeize × collateralUsd
quotedOutUsd    = exactRouteAmountOut × debtTokenUsd
routeImpactBps  = max(0, (fairValueOutUsd - quotedOutUsd) / fairValueOutUsd × 10,000)

grossUsd        = quotedOutUsd - repayDebtUsd - flashFeeUsd
expectedNetUsd  = grossUsd - estimatedGasUsd - protocolFeesUsd
```

Eligibility requires:

```text
HF < 1.0
routeImpactBps ≤ policy.maxPriceImpactBps
expectedNetUsd ≥ policy.minNetProfitUsd (= 50)
every price attestation fresh
quoteBlock/sourceBlock within policy.maxProposalBlockAge
capability enabled AND forkVerified
final eth_call succeeds
```

`minAmountOut` remains an execution safety bound; it is not the impact measurement. The bridge must record both independently.

## Route selection

1. Derive the actual collateral `→` debt token pair from the enriched position—not a global pair list.
2. Query an allowlisted venue/fee-tier registry at the exact seize amount.
3. Reject a quote with missing calldata, stale block, insufficient liquidity evidence, invalid approval target, or oracle divergence over policy.
4. Start with the best single route. Evaluate split routes only if each leg has executor support, all allocations sum to 10,000 bps, and their aggregate net result exceeds the best single route after additional gas.
5. Bind the selected route to the exact candidate and pricing attestations, then call the existing plan builder.

## Output contract

```ts
interface BridgeDecision {
  id: string;
  candidateId: string;
  stage: 'enrich' | 'quote' | 'value' | 'plan' | 'simulate';
  status: 'blocked' | 'rejected' | 'ready';
  reasonCodes: string[];
  evidence: {
    sourceBlock: string;
    quoteBlocks: string[];
    oracleBlocks: string[];
    capability: string;
  };
  plan?: { id: string; quotedNetProfitUsd: number; priceImpactBps: number };
}
```

All raw RPC credentials, private keys, signed payloads, and secret relay headers are excluded from logs and memory.
