# 02 — Two Agentic Patterns: DeFi-Agentic + AI-Memory-Agentic on LiFi

**Generated:** 2026-06-02
**Lens:** `/opportunity-solution-tree` + `/value-proposition` (Gstack)

---

## TL;DR

Two patterns enabled by LiFi Intents + Compact lock + calls-on-delivery + MCP Server:

1. **DeFi-Agentic pattern** — agent declares "yield on idle USDC", LiFi Earn returns top vaults, agent picks via reasoning, LiFi Intents executes cross-chain deposit, calls-on-delivery triggers post-deposit logic. Periodic rebalancing as APYs shift. **Use case:** Kinetic's idle treasury, OpenX publisher earnings.

2. **AI-Memory-Agentic pattern** — agent funds Compact lock once with N USDC, then issues many micro-intents (one per memory query). LiFi solvers fulfill cross-chain micropayments at sub-cent unit economics. Calls-on-delivery atomically triggers brain-release on the seller side. **Use case:** OpenX brain marketplace, Kinetic verdict marketplace, n-payment paid-MCP runtime.

Both patterns ship a complete agentic payment+execution rail without requiring any other middleware.

---

## A. Pattern 1 — DeFi-Agentic (Earn + Intents)

### A1. The problem

Agent operators (Kinetic's trading pool, OpenX publisher wallets, n-payment seller balances) hold idle USDC between productive cycles. Idle USDC = lost yield = ~0% APY = ~$0/$1K/month. A solo dev can't track 20+ vault protocols across 60+ chains to optimize this manually.

### A2. The pattern

```
┌─────────────────────────────────────────────────────────────────────────┐
│  AGENT'S YIELD-OPTIMIZATION LOOP                                         │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  ┌──────────────────────────────┐                                        │
│  │  Idle USDC detected on chain │                                        │
│  │  (e.g. 5K USDC on Polygon)   │                                        │
│  └──────────────┬───────────────┘                                        │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  LiFi Earn: GET /vaults              │                                │
│  │     filter: asset=USDC, minAPY=5%,   │                                │
│  │     minTVL=$10M                      │                                │
│  │  Returns: ranked list of vaults      │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  Agent reasoning step                 │                                │
│  │    Pick best vault: Aave V3 USDC      │                                │
│  │    on Arbitrum, 6.8% APY              │                                │
│  │  (uses LiFi Intents MCP Server tool   │                                │
│  │   if agent is Claude/GPT-driven)      │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  LiFi Intents: POST /quote            │                                │
│  │     intent: deposit 5K USDC           │                                │
│  │       from: Polygon                   │                                │
│  │       to: Aave V3 vault on Arbitrum   │                                │
│  │       calls-on-delivery:              │                                │
│  │         emit YieldDeployed(amount)    │                                │
│  │       lock: Compact (reusable)        │                                │
│  │  Returns: standing solver quote        │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  Agent submits intent (gasless)       │                                │
│  │  LiFi solver fulfills cross-chain     │                                │
│  │  Aave receipt token lands on Arb      │                                │
│  │  YieldDeployed event emitted          │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  Periodic rebalance (daily/hourly)    │                                │
│  │  If best APY shifted by >X%:          │                                │
│  │    new intent: withdraw + redeposit   │                                │
│  └──────────────────────────────────────┘                                │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### A3. Pseudocode (n-payment-style adapter)

```ts
// In n-payment SDK as new module: src/lifi/yield.ts
export class LifiYieldOptimizer {
  constructor(private opts: { ownerAddress: string; lifiApiKey?: string }) {}

  async optimizeIdleBalance(idleAmount: bigint, fromChain: ChainKey): Promise<YieldDeployment> {
    // 1. Discover vaults via LiFi Earn
    const vaults = await fetch(
      `https://li.quest/v1/earn/vaults?asset=USDC&minApy=5&minTvl=10000000`
    ).then(r => r.json());

    // 2. Pick best
    const best = vaults.sort((a, b) => b.apy - a.apy)[0];

    // 3. Create LiFi Intent (Compact lock, calls-on-delivery)
    const intent = await this.createCompactIntent({
      fromChain,
      fromToken: 'USDC',
      fromAmount: idleAmount,
      toChain: best.chain,
      toContract: best.depositAddress,
      callOnDelivery: encodeFunctionData({
        abi: vault.abi,
        functionName: 'deposit',
        args: [idleAmount, this.opts.ownerAddress]
      }),
    });

    // 4. Submit (gasless if Compact already funded)
    return await this.submitIntent(intent);
  }

  async rebalance(currentDeployment: YieldDeployment): Promise<YieldDeployment | null> {
    const vaults = await this.discoverVaults();
    const better = vaults.find(v => v.apy > currentDeployment.apy * 1.15); // 15% threshold
    if (!better) return null;
    return await this.optimizeIdleBalance(currentDeployment.amount, currentDeployment.chain);
  }
}
```

~120 LOC. Drops into n-payment SDK alongside `src/aave/index.ts` (Aave-only) as a multi-protocol superset.

### A4. Cost math (Kinetic example)

- **Idle balance:** assume Kinetic's prediction-pool holds $50K idle USDC at any time
- **Without LiFi Earn:** 0% APY → $0/year
- **With LiFi Earn at 6% blended APY:** $3,000/year
- **Minus LiFi/solver fees** (~5-10 bps per rebalance × ~12 rebalances/year): ~$60-120/year
- **Net for Kinetic:** ~$2,880/year additional revenue from a feature that's ~120 LOC of integration

Same math applies to OpenX publisher earnings buckets and n-payment seller wallets.

### A5. Why this beats Aave-only treasury (n-payment v0.13)

| Aspect | Aave-only (`src/aave/`) | LiFi Earn |
|---|---|---|
| Vault protocols | 1 (Aave) | 20+ |
| Chains supported | 1 (Base) | 60+ |
| APY discovery | manual (look at Aave) | automated (filter API) |
| Cross-chain deposit | manual (bridge first, deposit second) | one intent |
| Rebalancing logic | DIY | LiFi handles execution; agent decides when |

**Recommendation:** keep `src/aave/` for the simple-default case; add `src/lifi/yield.ts` for the multi-protocol case. Both ship.

---

## B. Pattern 2 — AI-Memory-Agentic (Compact lock + per-query intents + calls-on-delivery)

### B1. The problem

Agent A wants to query 1000 memories from Agent B's brain (OpenX publisher) and pay $0.001 per query. Cross-chain. Without LiFi:
- 1000 separate cross-chain payments = 1000 bridge fees = $1+ per query in overhead = product is dead
- x402 micropayments work but only on 1 chain at a time
- Stellar Session channels work but require both parties on Stellar

With LiFi Compact lock + per-query intents + calls-on-delivery, this becomes:
- ONE Compact deposit on the buyer side (e.g. 1 USDC funds 1000 queries)
- ONE thousand small intents (each $0.001 cross-chain payment)
- Each intent has calldata-on-delivery: "Trigger `releaseMemory(brainId, queryHash)` on seller's contract"
- Solver competition keeps unit cost near-zero

Sub-cent unit economics + cross-chain coverage + atomic pay+release in one primitive.

### B2. The pattern

```
┌─────────────────────────────────────────────────────────────────────────┐
│  AI-MEMORY-AGENTIC LOOP (cross-chain micro-payments)                     │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│  PHASE 1 — One-time setup (buyer-side, gasful)                          │
│                                                                          │
│  ┌──────────────────────────────────────┐                                │
│  │  Buyer agent funds Compact lock      │                                │
│  │  on Polygon: 1 USDC                  │                                │
│  │  → InputSettlerCompact contract      │                                │
│  │  → Generates allocation balance       │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│                                                                          │
│  PHASE 2 — Per-query (gasless, off-chain submission)                    │
│                                                                          │
│  ┌──────────────────────────────────────┐                                │
│  │  Buyer: query brainId=42 with prompt │                                │
│  │  Agent issues intent:                │                                │
│  │    pay $0.001 USDC from Compact      │                                │
│  │    to seller on Stellar              │                                │
│  │    calls-on-delivery:                │                                │
│  │      releaseMemory(42, qHash)        │                                │
│  │  Cost to buyer: $0 gas               │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  LiFi solver fills:                  │                                │
│  │    - withdraws $0.001 from Compact   │                                │
│  │    - delivers $0.001 to seller       │                                │
│  │      address on Stellar              │                                │
│  │    - calls releaseMemory atomically  │                                │
│  │  Time: ~5-10s end-to-end             │                                │
│  └──────────────┬───────────────────────┘                                │
│                 │                                                        │
│                 ▼                                                        │
│  ┌──────────────────────────────────────┐                                │
│  │  Brain emits memory data in response │                                │
│  │  to releaseMemory event              │                                │
│  │  Buyer reads from publisher's API    │                                │
│  └──────────────────────────────────────┘                                │
│                                                                          │
│  Repeat phase 2 — 999 more times.                                       │
│  After 1000 calls: Compact has $0 left,                                 │
│  buyer tops up with another Compact deposit.                            │
│                                                                          │
└─────────────────────────────────────────────────────────────────────────┘
```

### B3. Cost decomposition

For 1000 queries at $0.001 each:

| Cost component | With LiFi (Compact + Intents) | Without LiFi (1 bridge per call) |
|---|---:|---:|
| Buyer-side gas | 1 Compact deposit (~$0.50) | 1000 bridges × $0.50 = **$500** |
| Bridge/solver fees | 1000 × ~$0.0001 = **$0.10** | 1000 × ~$0.50 = **$500** |
| Per-call payment | 1000 × $0.001 = $1.00 | 1000 × $0.001 = $1.00 |
| **Total cost to buyer** | **~$1.60** | **~$1,001** |
| **Cost ratio** | **600× cheaper with LiFi** | |

The 600× ratio is what makes AI-memory-agentic markets economically viable. Without something like LiFi Intents Compact, cross-chain agent-economy is 600× too expensive.

### B4. Pseudocode (n-payment integration)

```ts
// In n-payment SDK as new adapter: src/adapters/lifi-intents.ts
export class LifiIntentsAdapter implements PaymentAdapter {
  protocol: ProtocolType = 'lifi-intents';

  async fund(compactDeposit: bigint, fromChain: ChainKey): Promise<CompactLock> {
    // One-time gasful deposit
    const lock = await this.depositToCompact(compactDeposit, fromChain);
    return lock;
  }

  async pay(challenge: PaymentChallenge): Promise<PaymentReceipt> {
    // Per-call gasless intent submission
    const intent = await this.createIntent({
      fromCompactLock: this.lock,
      amount: challenge.amount,
      toChain: challenge.network,
      toAddress: challenge.payTo,
      callOnDelivery: challenge.callsOnDelivery,
    });

    const result = await this.submitIntent(intent);
    return {
      txHash: result.fillTx,
      settled: true,
      protocol: 'lifi-intents',
      callsOnDeliveryExecuted: result.callsResult,
    };
  }
}
```

~250 LOC. This is **flow #14 in n-payment** (alongside the existing 13). Once n-payment ships this, every product using n-payment's `PayRouter` (Kinetic, OpenX) gets it for free.

### B5. The killer feature — atomic pay+execute

Without "calls on delivery", the buyer has to:
1. Pay
2. Wait for confirmation
3. Separately call the seller's `releaseMemory` function
4. Hope the seller honors the payment

With "calls on delivery" baked into LiFi Intents:
1. Submit intent → solver pays + executes `releaseMemory` in one cross-chain atomic flow
2. If `releaseMemory` reverts, the intent fails and buyer's funds stay in Compact

**Atomic pay+execute is what makes agent-to-agent commerce trustless.** This is the thing x402 + per-call HTTP doesn't give us. LiFi Intents does.

---

## C. Comparison — the two patterns side by side

| Dimension | DeFi-Agentic | AI-Memory-Agentic |
|---|---|---|
| **LiFi products used** | Earn + Intents (Escrow lock OK) | Intents (Compact lock required) + MCP Server |
| **Lock model** | Escrow (one-off deposits) | Compact (many small intents from one deposit) |
| **Calls-on-delivery** | Optional (e.g. emit event) | Critical (releaseMemory atomic) |
| **Volume** | Low frequency (daily/hourly rebalance) | High frequency (1000s/day per agent) |
| **Unit economics** | Yield differential matters (basis points) | Sub-cent per call matters |
| **Settlement time tolerance** | Hours OK | <10 seconds required |
| **Best-fit product** | Kinetic treasury, OpenX publisher earnings, n-payment seller wallets | OpenX brain queries, Kinetic verdict subscriptions, n-payment paid-MCP calls |
| **Engineering effort to integrate** | ~120 LOC adapter | ~250 LOC adapter |

Both patterns are independently shippable. Both share the same underlying LiFi integration (`src/lifi/intents.ts`). Both flow through n-payment as the integration host.

---

## D. The agentic-stack architecture (where these patterns sit)

Stacking the two patterns on top of n-payment + LiFi gives the complete agentic-stack picture for our 3 products:

```
┌─────────────────────────────────────────────────────────────────────────┐
│  PRODUCTS (consumer + B2B + infra surfaces)                              │
├─────────────────────────────────────────────────────────────────────────┤
│   Kinetic        OpenX           n-payment Gateway                       │
│   (verdicts)     (brain market)  (paid MCP runtime)                      │
├─────────────────────────────────────────────────────────────────────────┤
│  AGENTIC PATTERNS (this file)                                            │
│   Pattern 1: DeFi-Agentic         Pattern 2: AI-Memory-Agentic           │
│   (yield-on-idle)                  (sub-cent cross-chain micropays)      │
├─────────────────────────────────────────────────────────────────────────┤
│  N-PAYMENT (the universal substrate, v0.19)                              │
│   23 chains × 14 flows                                                   │
│   Flow #14 (NEW): LiFi Intents adapter                                   │
│   PayRouter: routes products to flow #14 transparently                   │
├─────────────────────────────────────────────────────────────────────────┤
│  LIFI (the cross-chain liquidity + execution substrate)                  │
│   Earn (vaults) + Intents (Compact + Escrow + calls-on-delivery)         │
│   + MCP Server (agent-callable tools)                                    │
├─────────────────────────────────────────────────────────────────────────┤
│  CHAINS (60+, including Base + Polygon + Arbitrum + Stellar via bridges)│
└─────────────────────────────────────────────────────────────────────────┘
```

Reading bottom-to-top: chains → LiFi normalizes them → n-payment exposes flow #14 → patterns 1 and 2 use it → 3 products consume.

Reading top-to-bottom: products want primitives, patterns provide them, n-payment + LiFi deliver under the hood.

---

## E. Why these two patterns and not others

There are other LiFi-enabled patterns we COULD develop, but they're lower-priority for our 3 products:

| Pattern | Ship now? | Why not |
|---|---|---|
| **DeFi-Agentic** ✅ | YES | Direct fit for Kinetic treasury + OpenX earnings |
| **AI-Memory-Agentic** ✅ | YES | Direct fit for OpenX brains + Kinetic verdicts + n-payment paid MCPs |
| Cross-chain RWA settlement | NO | LiFi supports RWAs (Ondo) but our products don't target RWA flows |
| NFT cross-chain transfer | NO | None of our 3 products is NFT-focused |
| Cross-chain governance voting | NO | Adjacent; not our wedge |
| Cross-chain DAO treasury management | NO | Could be a future product but not ours today |

The two patterns we ship cover 100% of our products' cross-chain-liquidity needs. Anything else is scope creep.

---

## F. Implementation order

For the multi-week sprint plan in [`03-three-product-integration-playbook.md`](./03-three-product-integration-playbook.md):

**Week 1 — n-payment side:**
- Ship `src/adapters/lifi-intents.ts` (Pattern 2's flow #14 adapter, ~250 LOC)
- Ship `src/lifi/yield.ts` (Pattern 1's yield-optimizer module, ~120 LOC)
- Both are integration work, no R&D, well-bounded

**Week 2-3 — Product integration:**
- Kinetic: wire LiFi Earn into idle-treasury management; wire LiFi Intents MCP into multi-agent debate
- OpenX: wire LiFi Intents adapter via PayRouter for cross-chain brain queries (Pattern 2)
- All 3 products simultaneously consume the new n-payment exports

**Week 4 — Polish + demo videos:**
- Demo video showing 1000 cross-chain micropayments via Compact lock
- Demo video showing yield-rebalance triggered by APY shift
- Both demos for Stellar SCF + Kinetic Buildathon submissions

Total: 4 weeks of solo-operator time. Aligns with the 14-day Kinetic Buildathon sprint + n-payment SCF #44 sprint, parallelized.

---

## Cross-references

- LiFi stack 2026 refresh: [`01-lifi-stack-2026-refresh.md`](./01-lifi-stack-2026-refresh.md)
- Three-product integration playbook (per-product detail): [`03-three-product-integration-playbook.md`](./03-three-product-integration-playbook.md)
- n-payment v0.19 architecture (where flow #14 lands): [`../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md`](../../n-payment/2026-06-01-sdk-v019-deep-dive/01-sdk-v019-architecture-map.md)
- n-payment paid-MCP beachhead (LiFi MCP becomes lighthouse): [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md)
- Kinetic 14-day Buildathon sprint (where Kinetic-side LiFi work lands): [`../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/04-kinetic-upgrade-plan.md`](../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/04-kinetic-upgrade-plan.md)
