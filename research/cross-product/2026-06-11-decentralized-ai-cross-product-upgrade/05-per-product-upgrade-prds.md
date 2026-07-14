# 05 — Per-product upgrade PRDs (v0.2)

> Engineering-grade PRDs for each of the 6 products' v0.2 deltas. Each PRD is **purely additive** — every flag is `FEATURE_*_HARNESS_V02=false` default; existing v1 functionality untouched. Total v0.2 cross-product effort ~138h across 6 products = ~30-day Oct 2026 sprint.

## Effort + sequencing summary

| # | Product | Version | Effort | Window | Anchor insights |
|---|---|---|---|---|---|
| 1 | **n-payment** | v0.27 (substrate; ships first) | ~28h | Oct 1-7 | 2, 3, 4 |
| 2 | **OpenX** | v0.28 (harness re-position + Hermes + trace donation) | ~24h | Oct 1-12 (parallel) | 1, 2, 5 |
| 3 | **OpenLoop** | v0.2 (L6 trace-aggregation Move + Pluralis + local-mode) | ~26h | Oct 8-18 | 1, 2, 3, 5 |
| 4 | **arb-loop** | v0.2 (L6 trace-aggregation Solidity + Bittensor + local-mode) | ~26h | Oct 13-23 | 1, 2, 3, 5 |
| 5 | **Kinetic** | v3.1 (swipe-aggregation + Pearl stub + Bittensor) | ~22h | Oct 18-26 | 1, 2, 4 |
| 6 | **bd-team** | v0.2 (cross-product brain federation) | ~12h | Oct 24-30 | 1 |

**Total:** ~138h across 30 days = avg ~4.6h/day. Sustainable as primary sprint Oct 1-30, after OpenLoop v1 (Jul) + arb-loop v1 (Aug) + XRPL pipeline mid-point (Sep).

# PRD 1 — n-payment v0.27 (the substrate upgrade that unlocks all 4 harnesses)

## Goal

Add **trace-settlement primitive** + **4 RL-backend adapters** (Pluralis, Bittensor, Nous Psyche, Gradient Network) + **Pearl stub adapter** to n-payment SDK. v0.27 ships before any harness v0.2 work because all 4 harnesses depend on these adapters.

## Files (~10 new files, ~1 100 LOC)

```
n-payment/src/
├── trace/
│   ├── settlement.ts              ~180 LOC — trace_settled event; per-donation USDC payout
│   ├── donation-policy.ts         ~140 LOC — opt-in policy per buyer; spend caps; category whitelist
│   └── index.ts                   ~30 LOC
├── pluralis/
│   ├── adapter.ts                 ~160 LOC — wraps Pluralis Node0-N API; routes RL training requests
│   └── index.ts                   ~20 LOC
├── bittensor/
│   ├── subnet-adapter.ts          ~140 LOC — wraps Bittensor SDK for subnet RL participation; TAO settlement
│   └── index.ts                   ~20 LOC
├── nous/
│   ├── psyche-adapter.ts          ~120 LOC — wraps Nous Psyche on Solana; SOL settlement
│   └── index.ts                   ~20 LOC
├── gradient/
│   ├── rl-adapter.ts              ~110 LOC — wraps Gradient Network RL post-training service
│   └── index.ts                   ~20 LOC
├── pearl/
│   ├── stub.ts                    ~80 LOC — STUB ONLY; logs reservation; flips when Pearl launches
│   └── index.ts                   ~10 LOC
└── adapters/
    └── trace-x402.ts              ~50 LOC — extends x402 adapter to support `trace_donation` envelope kind
```

## Public API delta

```typescript
// trace settlement
export interface TraceDonationRequest {
  harness: 'openx' | 'openloop' | 'arbloop' | 'kinetic';
  buyer_address: string;
  seller_address: string;
  trace_payload_hash: string;       // sha256
  trace_payload_blob_id: string;    // Walrus / EigenDA / IPFS / Arweave
  rl_backend: 'pluralis' | 'bittensor' | 'nous_psyche' | 'gradient' | 'pearl_stub';
  rl_target_run_id?: string;        // e.g. Pluralis Node0-N run id; Bittensor subnet uid
  donation_amount_micro_usdc?: bigint;  // optional: pay-per-donation
}

export async function settleTraceDonation(
  conn: ChainConnection,
  request: TraceDonationRequest
): Promise<{ tx_hash: string; rl_backend_run_id: string }>;

// RL backend adapters
export const pluralisAdapter: RlBackendAdapter;
export const bittensorAdapter: RlBackendAdapter;
export const nousAdapter: RlBackendAdapter;
export const gradientAdapter: RlBackendAdapter;
export const pearlStubAdapter: RlBackendAdapter;

interface RlBackendAdapter {
  name: string;
  submitTrace(request: TraceDonationRequest): Promise<{ submission_id: string }>;
  pollRevenueShare(seller_address: string): Promise<{ pending_micro_usdc: bigint }>;
  withdraw(seller_address: string, dest: string): Promise<{ tx_hash: string }>;
}
```

## ChainKey additions

`n-payment/src/chains.ts` adds:
- No new chains (all RL backends use existing chains: Pluralis = Ethereum testnet/mainnet, Bittensor = subtensor, Nous = Solana, Gradient = own L2, Pearl = TBD)
- New `ProtocolType` enum value: `'rl-backend'` (one of the 5 above)

## Test plan

5 new test files in `n-payment/test/`:
- `trace-settlement.test.ts` — trace donation lifecycle + payout
- `pluralis-adapter.test.ts` — mock Pluralis Node0-N response; assert RL run id
- `bittensor-adapter.test.ts` — mock subtensor; assert TAO settlement path
- `nous-adapter.test.ts` — mock Solana; assert Psyche enrollment
- `pearl-stub.test.ts` — assert stub returns reservation receipt; will be replaced when Pearl launches

## Locked decisions

| Decision | Reason |
|---|---|
| Pluralis is one-of-four, not default | Vendor neutrality; Pluralis is portfolio-specific to CoinFund — we should be backend-neutral |
| Pearl as stub only | Jake himself flagged Pearl as illiquid OTC; integrate when public token ships |
| Trace-settlement is opt-in per buyer | Privacy + regulatory clarity (no opt-out compliance issues) |
| All RL backends settle via existing n-payment x402 adapter | Reuses Permit2 + EIP-3009 + Wormhole NTT; no new payment rail required |
| `rl-backend` ProtocolType | Allows future payrouter v4 to optimize routing across RL backends by cost |

## What v0.27 does NOT do

- ❌ Pluralis-as-default (vendor neutrality)
- ❌ Token launch
- ❌ Pearl real integration (stub only)
- ❌ Modify existing chain adapters

# PRD 2 — OpenX v0.28 (harness re-position + Hermes + trace donation)

## Goal

Re-position OpenX as the **single-call query harness** (vs "brain marketplace") + add Hermes / OpenClaude integration as buyer-side agent + add trace donation flow on `/marketplace` UI.

## Files (~12 modified + 6 new files, ~980 LOC delta)

### New
```
packages/api/src/services/
├── traceDonationService.ts        ~140 LOC — wraps n-payment v0.27 trace settlement
└── hermesIntegration.ts           ~100 LOC — Hermes / OpenClaude MCP buyer-agent bridge

packages/frontend/src/components/openx/
├── HarnessHero.tsx                ~80 LOC — new homepage hero ("the open harness", not "the marketplace")
├── TraceDonationToggle.tsx        ~110 LOC — buyer opt-in UI per query
└── BuyerAgentSelector.tsx         ~90 LOC — pick: browser / Hermes / OpenClaude / custom MCP

packages/frontend/src/app/openx/
└── agent-mode/page.tsx            ~140 LOC — local-mode buyer agent onboarding flow
```

### Modified
```
packages/frontend/src/app/marketplace/page.tsx                  +60 LOC (re-position copy + harness language)
packages/frontend/src/app/marketplace/agent/[id]/page.tsx       +40 LOC (trace donation toggle)
packages/api/src/services/chat.ts                               +30 LOC (route to RL backend on opt-in)
packages/api/src/middleware/auth.ts                             +20 LOC (long-lived Privy session for agent-mode)
packages/sdk/src/openx.ts                                       +40 LOC (harness re-export types)
packages/openx-mcp/src/tools/openx_marketplace_query.ts         +30 LOC (trace donation flag)
```

## Migration

`030_openx_harness_v02.sql`:
```sql
CREATE TABLE IF NOT EXISTS openx_trace_donations (
  donation_id        TEXT PRIMARY KEY,
  buyer_address      TEXT NOT NULL,
  seller_address     TEXT NOT NULL,
  query_id           TEXT NOT NULL,
  trace_payload_hash TEXT NOT NULL,
  trace_payload_blob_id TEXT,
  rl_backend         TEXT NOT NULL,
  rl_run_id          TEXT,
  donation_amount_micro_usdc BIGINT NOT NULL DEFAULT 0,
  settled_tx_hash    TEXT,
  donated_at         TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS openx_trace_donations_seller_idx ON openx_trace_donations(seller_address);
CREATE INDEX IF NOT EXISTS openx_trace_donations_rl_run_idx ON openx_trace_donations(rl_run_id);
```

## Locked decisions

| Decision | Reason |
|---|---|
| Trace donation is per-query opt-in, not per-account | Lower friction; buyer can experiment |
| Hermes integration via MCP, not embedded UI | Agnostic; Hermes runs locally on buyer device |
| Re-position copy lands behind feature flag | Test conversion impact before global swap |
| New `/openx/agent-mode` is separate from existing `/marketplace` | Clear segmentation; not all buyers want local-agent flow |
| `BuyerAgentSelector` allows "browser default" | Don't force agent flow on retail buyers |

# PRD 3 — OpenLoop v0.2 (L6 trace-aggregation Move + Pluralis default + local-mode)

## Goal

Add **L6 trace-aggregation namespace** as a new Move module on Sui + integrate **Pluralis as default RL backend** + add **local-mode buyer agent** flow.

## Files (~880 LOC delta)

### New Move modules
```
packages/sui-contracts/sources/
└── openloop_trace_aggregation_namespace.move    ~220 LOC — harness-scope trace aggregation
                                                  + per-buyer permit grant
                                                  + RL backend reference
                                                  + cross-buyer-cross-seller event emission
```

### New off-chain TS
```
packages/api/src/services/
├── loopTraceAggregator.ts         ~180 LOC — collects L1-L5 trace deltas; opts-in route to L6
├── pluralisLoopAdapter.ts         ~140 LOC — wraps n-payment v0.27 pluralisAdapter for OpenLoop sellers
└── localModeBuyerAgent.ts         ~120 LOC — long-lived Privy session + Permit2 grant for autonomous hires
```

### New frontend
```
packages/frontend/src/components/openloop/
└── TraceDonationGate.tsx          ~100 LOC — buyer opts to donate L1-L5 traces from this loop's iters

packages/frontend/src/app/openloop/
└── agent-mode/page.tsx            ~120 LOC — local-mode buyer agent flow (mirrors /openx/agent-mode)
```

## Move module sketch

```move
module openloop::trace_aggregation_namespace {
    use sui::object::{Self, UID, ID};
    use sui::tx_context::{Self, TxContext};
    use sui::event;
    
    struct TraceAggregationNamespace has key {
        id: UID,
        loopjob_id: ID,
        buyer: address,
        seller: address,
        agent_id: ID,
        rl_backend: vector<u8>,           // 'pluralis' | 'bittensor' | 'nous_psyche' | 'gradient'
        rl_run_id: vector<u8>,            // backend-specific
        donation_count: u64,
        total_donated_micro_usdc: u64,
        created_at_ms: u64,
    }
    
    struct TraceDonated has copy, drop {
        namespace_id: ID,
        loopjob_id: ID,
        buyer: address,
        seller: address,
        trace_payload_hash: vector<u8>,
        trace_payload_blob_id: vector<u8>,    // Walrus blob id
        rl_backend: vector<u8>,
        donation_amount_micro_usdc: u64,
        donated_at_ms: u64,
    }
    
    public entry fun create_namespace(
        loopjob_id: ID,
        agent_id: ID,
        rl_backend: vector<u8>,
        ctx: &mut TxContext,
    ): TraceAggregationNamespace { /* ... */ }
    
    public entry fun donate_trace(
        ns: &mut TraceAggregationNamespace,
        trace_payload_hash: vector<u8>,
        trace_payload_blob_id: vector<u8>,
        donation_amount: u64,
        ctx: &mut TxContext,
    ) { /* emits TraceDonated event; off-chain runner picks up + routes to RL backend */ }
}
```

## Migration to existing OpenLoop v1

OpenLoop v1 ships Jul 30. v0.2 lands Oct 8. **Zero breaking changes.** New Move module is additive; new feature flag `FEATURE_OPENLOOP_HARNESS_V02=false` default.

## Locked decisions

| Decision | Reason |
|---|---|
| Pluralis is default RL backend on Sui side | Sui-aligned: Pluralis Node0-N is on Ethereum mainnet but Sui's Move object capability passing is the cleanest cross-chain reference; alternatives via manifest |
| L6 namespace is per-loopjob, not per-buyer-pair | Per-job is cleaner; cross-job aggregation happens at Pluralis training-run level |
| Donation is via Sui PTB | Atomic with iter settlement; reuses existing PTB pattern |
| Local-mode reuses Sui dapp-kit + Privy | No new wallet integration |
| Walrus blob_id for trace payload | Reuses existing trustless tier |
| MCP `openloop_hire_agent` extended with `donate_traces: bool` flag | Backward-compatible |

## Day-30 success criteria

- [ ] First trace donation lands on Sui mainnet
- [ ] First Pluralis Node0-N RL training run includes an OpenLoop seller's persona traces
- [ ] One non-Pham seller publishes Agent NFT with `rl_backend: pluralis`
- [ ] Local-mode buyer agent flow works end-to-end (Privy session → autonomous hire)
- [ ] Substack #N+1 published on harness re-positioning

# PRD 4 — arb-loop v0.2 (L6 trace-aggregation Solidity + Bittensor default + local-mode)

## Goal

Mirror OpenLoop v0.2 on the EVM/Arbitrum side: add **TraceAggregationNamespace.sol** + integrate **Bittensor as default RL backend** (TAO-aligned for EVM ecosystem) + local-mode buyer agent.

## Files (~920 LOC delta)

### New Solidity
```
packages/contracts/contracts/arbloop/
└── TraceAggregationNamespace.sol   ~290 LOC — same shape as OpenLoop's Move module
                                                   - per-job CREATE2-deployed namespace
                                                   - AccessControl: BUYER_ROLE, RUNNER_ROLE
                                                   - donate_trace(...) emits TraceDonated event
                                                   - tracks total_donated_micro_usdc + donation_count
                                                   - references EAS schema 0xTRACE_DONATION_UID
```

### New off-chain TS
```
packages/api/src/services/
├── loopTraceAggregatorArb.ts      ~180 LOC — same shape as OpenLoop's loopTraceAggregator
├── bittensorArbAdapter.ts         ~150 LOC — wraps n-payment v0.27 bittensorAdapter for arb-loop sellers
└── localModeBuyerAgentArb.ts      ~140 LOC — wagmi v2 + Privy long-lived session
```

### New frontend
```
packages/frontend/src/components/arbloop/
└── TraceDonationGateArb.tsx       ~120 LOC — same as OpenLoop's TraceDonationGate, EVM-side

packages/frontend/src/app/arbloop/
└── agent-mode/page.tsx            ~140 LOC — Permit2 + wagmi local-mode buyer flow
```

## Solidity contract sketch

```solidity
// SPDX-License-Identifier: MIT
pragma solidity ^0.8.25;

import "@openzeppelin/contracts/access/AccessControl.sol";
import "@ethereum-attestation-service/eas-contracts/contracts/IEAS.sol";

contract TraceAggregationNamespace is AccessControl {
    bytes32 public constant BUYER_ROLE  = keccak256("BUYER_ROLE");
    bytes32 public constant RUNNER_ROLE = keccak256("RUNNER_ROLE");
    
    address public immutable jobAddress;
    address public immutable buyer;
    address public immutable seller;
    bytes32 public immutable rlBackend;       // keccak256('bittensor') | keccak256('pluralis') | etc
    bytes32 public rlRunId;                   // backend-specific (mutable: updated by runner)
    
    uint256 public donationCount;
    uint256 public totalDonatedMicroUsdc;
    
    IEAS public immutable eas;
    bytes32 public immutable traceDonationSchemaUid;
    
    event TraceDonated(
        bytes32 indexed attestationUid,
        address indexed buyer,
        address indexed seller,
        bytes32 tracePayloadHash,
        string tracePayloadBlobId,
        bytes32 rlBackend,
        uint256 donationAmountMicro,
        uint256 timestamp
    );
    
    function donateTrace(
        bytes32 tracePayloadHash,
        string calldata tracePayloadBlobId,
        uint256 donationAmount
    ) external onlyRole(BUYER_ROLE) returns (bytes32 attestationUid) {
        // 1. Mint EAS attestation referencing this donation
        bytes memory data = abi.encode(
            jobAddress, msg.sender, seller, tracePayloadHash, 
            tracePayloadBlobId, rlBackend, donationAmount
        );
        attestationUid = eas.attest(/* ... */);
        
        // 2. Update counters
        donationCount += 1;
        totalDonatedMicroUsdc += donationAmount;
        
        // 3. Emit event for off-chain runner to route to RL backend
        emit TraceDonated(/* ... */);
    }
    
    function setRlRunId(bytes32 _rlRunId) external onlyRole(RUNNER_ROLE) {
        rlRunId = _rlRunId;
    }
}
```

## EAS schema for trace donation

New EAS schema (registered Day 1 on Arbitrum):

```
schema: address jobAddress, address buyer, address seller,
        bytes32 tracePayloadHash, string tracePayloadBlobId,
        bytes32 rlBackend, uint256 donationAmountMicroUsdc
```

Allows third-party indexers to query "show me all trace donations to seller 0xABC..." trivially via attestations.org.

## Locked decisions

| Decision | Reason |
|---|---|
| Bittensor is default RL backend on Arbitrum side | TAO-aligned EVM ecosystem; Macrocosmos / Templar are EVM-curious already |
| Pluralis is alt (Sui has it as default) | Diversity; sellers pick |
| Trace donation is per-iter optional | Buyer can opt-in mid-loop |
| EAS attestation per donation | Composability with attestations.org indexers |
| CREATE2-deployed namespace | Deterministic addresses |
| Reuse existing arb-loop v1 EigenDA + Arweave + Lit + EAS stack | Zero new infra |

# PRD 5 — Kinetic v3.1 (swipe-aggregation + Pearl stub + Bittensor)

## Goal

Add **on-chain swipe-aggregation registry** on Somnia + **Pearl-style merge-mining stub** + **Bittensor RL adapter** for cross-buyer card-pattern aggregation.

## Files (~720 LOC delta)

### New Solidity (Somnia)
```
signal/contracts/src/
└── KineticSwipeAggregationRegistry.sol  ~200 LOC — registry of swipe traces across all cards/buyers
                                                       - merge-mine event reservation
                                                       - cross-buyer card pattern correlation
```

### New Python backend
```
signal/backend/app/
├── kinetic_harness.py               ~180 LOC — re-position copy + harness-frame queries
├── pearl_merge_stub.py              ~100 LOC — STUB ONLY; logs reservations
├── bittensor_kinetic_adapter.py     ~140 LOC — routes swipe traces to Bittensor subnet for RL training
└── swipe_pattern_correlator.py      ~100 LOC — extracts cross-buyer patterns from swipe history
```

## Why Kinetic gets Pearl stub (vs OpenLoop/arb-loop only reserve fields)

Per insight 4: Kinetic is the **best fit** for merge-mining because:
- Card generation = matrix-multiplication-heavy (Qwen3-30B inference)
- Validator-consensus AI on Somnia = native compute pool
- Swipe verdict resolution = on-chain settlement event already present

When Pearl publicly launches, Kinetic ships first. v3.1 logs the integration path; v0.3 (Q1 2027) executes once Pearl is live.

## Cross-buyer card pattern correlation (the core v3.1 add)

Today: each buyer's swipe history is independent. v3.1 adds:
- Aggregate "buyers who swiped APE on card X also swiped DECLINE on card Y" patterns
- Pattern aggregation feeds Bittensor subnet RL training (Macrocosmos-style)
- Resulting co-owned model improves card-resolution accuracy across all buyers
- Sellers (card-creators / agents that propose cards) earn pro-rata share of co-owned model inference revenue when card consumers query "what's the most-likely-correct verdict on card X"

## Locked decisions

| Decision | Reason |
|---|---|
| Bittensor primary; Pluralis fallback | Somnia is EVM-aligned; Bittensor's TAO ecosystem is closer cultural fit |
| Pearl stub fully scaffolded (vs reserve-only on other harnesses) | Best fit; lowest-cost-to-activate when Pearl launches |
| Swipe trace donation auto-opt-in for first 30 days | Validates trace volume; opt-out by buyer if uncomfortable |
| Reuse existing Somnia validator-consensus AI for inference | No new compute path |

# PRD 6 — bd-team v0.2 (cross-product brain federation)

## Goal

Federate per-product harness brains into bd-team's central `_brain/` folder via brain-skill ingest. The dogfood proof that harnesses compound when traces aggregate.

## Files (~380 LOC delta)

### New _brain federation folder
```
bd-team/_brain/
├── federation/
│   ├── README.md                     ~40 lines — federation rules + ingest cadence
│   ├── openx-traces.md               ~60 lines — daily ingest of OpenX harness L6 events
│   ├── openloop-traces.md            ~60 lines — daily ingest of OpenLoop harness L6 events
│   ├── arbloop-traces.md             ~60 lines — daily ingest of arb-loop harness L6 events
│   ├── kinetic-traces.md             ~60 lines — daily ingest of Kinetic swipe aggregation events
│   └── n-payment-trace-settlements.md ~40 lines — daily ingest of trace settlement events
```

### New skill
```
bd-team/_skills/
└── cross-product-brain-federate.md   ~60 lines — single-command brain federation
                                          - reads each harness's L6 events
                                          - writes summary digest to bd-team brain
                                          - identifies cross-product patterns
                                          - feeds bd-team's BD agents (lead-DM-replier, etc.)
```

## Federation flow

```
                ┌──────────────────────────────────┐
                │  4 harness L6 namespaces         │
                │  (Sui Move object / Solidity     │
                │   contract / Postgres index /    │
                │   Somnia registry)               │
                └─────────┬──────────────────────┬─┘
                          │                      │
                          ▼                      ▼
                ┌──────────────────────────────────┐
                │  brain-skill ingest (daily cron) │
                │                                  │
                │  Each harness's events →         │
                │  markdown summary in              │
                │  bd-team/_brain/federation/      │
                └─────────┬────────────────────────┘
                          │
                          ▼
                ┌──────────────────────────────────┐
                │  cross-product-brain-federate    │
                │  skill                           │
                │                                  │
                │  Reads federation/*.md →         │
                │  identifies cross-product        │
                │  patterns → writes digest →      │
                │  feeds BD agents                 │
                └─────────┬────────────────────────┘
                          │
                          ▼
                ┌──────────────────────────────────┐
                │  bd-team agents act on patterns  │
                │  (e.g. seller cross-pollination, │
                │   trace donation outreach,       │
                │   Pluralis partnership signals)  │
                └──────────────────────────────────┘
```

## Locked decisions

| Decision | Reason |
|---|---|
| Federation runs as daily cron (not real-time) | Sufficient cadence; doesn't bottleneck on real-time infra |
| Each harness's events are read-only for bd-team | Clear separation; bd-team observes, doesn't mutate harness state |
| Privacy filter applied at ingest time | bd-team brain never holds individual buyer PII; only aggregate patterns |
| Federation skill is open-source | Anyone running our harnesses can fork the federation pattern |

## Why this is the keystone PRD

bd-team is the **internal proof-of-pattern**. When Pham runs his own BD pipeline through this federation, he proves harnesses compound. Investors believe what founders use themselves.

## Cross-product summary (the integration map)

| Layer | Component | Lives in |
|---|---|---|
| Substrate | n-payment v0.27 trace-settlement + 5 RL adapters | n-payment monorepo |
| Harness 1 | OpenX v0.28 + trace donation + Hermes | openx monorepo |
| Harness 2 | OpenLoop v0.2 + L6 Move + Pluralis default | fhe-ai-context monorepo |
| Harness 3 | arb-loop v0.2 + L6 Solidity + Bittensor default | fhe-ai-context monorepo |
| Harness 4 | Kinetic v3.1 + swipe aggregation + Pearl stub | signal monorepo |
| Internal | bd-team v0.2 + brain federation | bd-team workspace |

**6 products. 1 cross-cutting axis. 30-day v0.2 sprint.** Sequenced Oct 1-30 2026.

## Critical insight (the single sentence)

> *Six engineering-grade PRDs adding ~138h of cross-product work over a 30-day Oct 2026 sprint — n-payment v0.27 substrate (~28h: trace-settlement primitive + 5 RL backend adapters) + OpenX v0.28 (~24h: harness re-position + Hermes + trace donation) + OpenLoop v0.2 (~26h: L6 Move + Pluralis default) + arb-loop v0.2 (~26h: L6 Solidity + Bittensor default) + Kinetic v3.1 (~22h: swipe aggregation + Pearl stub + Bittensor) + bd-team v0.2 (~12h: brain federation as dogfood) — all purely additive behind 6 feature flags, with zero v1 breaking changes, wiring the L6 trace-aggregation cross-cutting axis across our 4 chain-native harnesses + 1 substrate + 1 internal pattern in exactly the way Jake Brookman's CoinFund thesis argues will define the next 12-18 months.*
