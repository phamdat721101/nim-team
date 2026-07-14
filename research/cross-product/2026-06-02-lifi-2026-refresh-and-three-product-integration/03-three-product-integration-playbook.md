# 03 — Three-Product Integration Playbook (Kinetic + OpenX + n-payment)

**Generated:** 2026-06-02
**Lens:** `/sprint-plan` + `/value-proposition` + `/pre-mortem` (Gstack)

---

## TL;DR

One n-payment-side integration of LiFi Intents + Earn (~370 LOC total) gives all three products LiFi capabilities for free. Each product layers product-specific UX on top: Kinetic gets cross-chain card-swipe + idle-yield treasury + LiFi MCP in agent debate, OpenX gets cross-chain payment substrate + publisher-earnings yield, n-payment gets flow #14 + LiFi MCP as lighthouse customer. Total integration effort: ~4 weeks solo-operator time, parallelized across the existing SCF #44 + Buildathon Wave 2 + Sui Overflow sprints.

---

## A. The integration architecture (one substrate, three product layers)

```
┌─────────────────────────────────────────────────────────────────────────┐
│  PRODUCT LAYER (each owns its UX + business logic)                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   KINETIC                  OPENX                  N-PAYMENT GATEWAY      │
│   (verdict marketplace)    (brain marketplace)    (paid-MCP runtime)     │
│                                                                          │
│   • Cross-chain swipe      • Any-chain buyer →    • Flow #14 = LiFi      │
│   • Idle treasury yield      Stellar seller        Intents adapter       │
│   • LiFi MCP in debate     • Publisher earnings   • Compact-lock micropay│
│   • Hyperliquid rail #6      yield via Earn        for batched MCPs      │
│                                                   • LiFi MCP = lighthouse│
│                                                     customer for Gateway │
└────────────────┬────────────────────┬────────────────────┬──────────────┘
                 │                    │                    │
                 └────────────┬───────┴────────────┬───────┘
                              │                    │
                              ▼                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  N-PAYMENT SUBSTRATE (one integration, all products inherit)            │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                          │
│   src/adapters/lifi-intents.ts (NEW, ~250 LOC) — flow #14                │
│   src/lifi/yield.ts (NEW, ~120 LOC) — yield-optimizer module             │
│                                                                          │
│   PayRouter automatically routes products through flow #14 when LiFi    │
│   gives the best price/UX (transparent to product code)                 │
└────────────────────────────────────┬────────────────────────────────────┘
                                     │
                                     ▼
┌─────────────────────────────────────────────────────────────────────────┐
│  LIFI 2026 STACK                                                         │
│  Intents/Solver Marketplace + Earn vault hub + MCP Server               │
│  + 60+ chains + Compact lock + calls-on-delivery + Open Intents Framework│
└─────────────────────────────────────────────────────────────────────────┘
```

The strategic point: **integrate once into n-payment, ship three product wins.** Compounds with everything we've planned this week (SCF Stellar Agentic Stack, Risein karate-belt cadence, Kinetic Buildathon Wave 2).

---

## B. Kinetic integration (3 wins)

### B1. Cross-chain card-swipe (replaces June 1's LiFi REST quote with LiFi Intents)

The June 1 Kinetic-LiFi spec used `GET /v1/quote` and direct `LiFiDiamond.call(data)` execution. Upgrade to **LiFi Intents**:

| June 1 design | June 2 upgrade |
|---|---|
| Direct quote → call → execute | Intent → solver competition → fill |
| Best price = LiFi's smart routing | Best price = solver auction (typically tighter) |
| `(target, data)` tuple consumed by Kinetic's `target.call(data)` | `intentId` + Compact-lock submission, settlement async |
| Gas: buyer pays per swipe | Gasless after one Compact deposit |
| Unit cost per swipe: ~$0.30-0.80 | Unit cost per swipe: ~$0.001-0.10 |

**Implementation:** swap the existing `CrossChainCardExecutor.sol`'s LiFiDiamond call with intent submission. Same external interface to Kinetic's `SomniaSignalAgent`, different downstream.

### B2. Idle-treasury yield via LiFi Earn

Kinetic's prediction-pool holds idle USDC between verdicts. Plug `src/lifi/yield.ts` from §A of `02-two-agentic-patterns.md`:

```ts
// In Kinetic's existing trading-pool service:
import { LifiYieldOptimizer } from 'n-payment/lifi';

const optimizer = new LifiYieldOptimizer({
  ownerAddress: KINETIC_TREASURY_ADDRESS,
});

// Run hourly
setInterval(async () => {
  const idle = await getIdleBalance(KINETIC_TREASURY_ADDRESS);
  if (idle > IDLE_THRESHOLD) {
    await optimizer.optimizeIdleBalance(idle, 'base-mainnet');
  }
  
  const current = await getCurrentDeployment();
  if (current) await optimizer.rebalance(current);
}, ONE_HOUR);
```

**Result:** ~$2,880/year additional revenue at $50K idle balance @ 6% blended APY (per `02-two-agentic-patterns.md` §A4).

### B3. LiFi Intents MCP Server in multi-agent debate

Kinetic's multi-agent debate currently uses local tools (sentiment lookup, ETF flow query, etc.). **Add LiFi Intents MCP Server tools** as one of the agent's available actions:

> When agent reasons: *"to fund this verdict's execution, I need to check what cross-chain liquidity is available"*
> → Agent calls `lifi_get_routes(fromChain, toChain, asset, amount)` via MCP
> → Returns solver-quote candidates
> → Agent picks best, submits intent via `lifi_create_intent(...)`

This makes Kinetic one of the **first agentic-DeFi products to use LiFi Intents MCP Server in production reasoning**. Hackathon judges + LiFi BD see this as a flagship integration.

### B4. Updated Kinetic Wave 2 submission narrative

Pre-LiFi-2026: *"Kinetic ships across 5 rails."*

Post-LiFi-2026: *"Kinetic ships across 5 rails plus universal cross-chain coverage via LiFi's solver marketplace. Verdicts settle on whichever chain has the cheapest solver inventory at execution time. The first agentic-DeFi product on the Open Intents Framework."*

The "first OIF-aligned agentic-DeFi product" framing is fresh and Ethereum-Foundation-credible. Add to AKINDO submission per `kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/04-kinetic-upgrade-plan.md` Upgrade #6.

### B5. Effort + sequencing

- Days 1-2 of post-Buildathon-Wave-2 sprint (~2 days): swap existing executor to intent flow
- Days 3-4: idle-treasury yield optimizer integration
- Days 5: LiFi MCP wiring into multi-agent debate
- **Total: 5 days** added to Kinetic roadmap, AFTER Wave 2 submission ships

---

## C. OpenX integration (2 wins)

### C1. Cross-chain payment substrate (Pattern 2 = AI-Memory-Agentic)

The OpenX-on-Stellar tier (planned in `openx/2026-06-01-sui-overflow-2026-gap-analysis/`) needs the buyer-side payment story to work cross-chain. Without LiFi:
- Buyer must already hold USDC on Stellar = friction
- Stellar Session payment channels work but require Stellar wallet

With LiFi Intents Compact lock + calls-on-delivery:

```
Buyer with USDC on Polygon → Compact deposit (one-time, ~$0.50 gas)
   → 1000 brain queries via 1000 small intents
   → Each intent: $0.001 cross-chain payment + calldata-on-delivery: releaseMemory(brainId)
   → OpenX brain server on Stellar releases memory atomically with payment
   → Buyer reads memory data
```

This is Pattern 2 from `02-two-agentic-patterns.md` applied directly to OpenX. **The buyer no longer needs Stellar-side USDC.** Any-chain buyer pays Stellar-side seller.

**Implementation:** OpenX's existing PayRouter (per `n-payment` integration in OpenX) gets configured to route via `lifi-intents` flow when buyer chain ≠ seller chain. Zero new code in OpenX itself; just flow-routing config.

### C2. Publisher-earnings yield via LiFi Earn

OpenX publishers accumulate earnings between monthly withdrawals (~30 days idle). At $100-1000/month per publisher × 100 publishers = ~$50K aggregate idle balance.

Plug LiFi Earn:

```ts
// In OpenX publisher-balance management:
import { LifiYieldOptimizer } from 'n-payment/lifi';

// On every payment received
async function onEarningsReceived(publisherId, amount) {
  const balance = await getPublisherBalance(publisherId);
  if (balance > EARN_THRESHOLD) {
    // Auto-deploy idle balance to vaults
    const optimizer = new LifiYieldOptimizer({
      ownerAddress: getPublisherSmartAccount(publisherId),
    });
    await optimizer.optimizeIdleBalance(balance, 'stellar-mainnet'); // or whichever rail
  }
}
```

**Result:** publishers earn additional 5-8% APY on idle balances. OpenX UI shows "$127.42 earnings + $1.05 yield" instead of just "$127.42 earnings". Revenue boost without buyer-side cost.

### C3. Updated OpenX Sui Overflow + Stellar SCF narratives

**For Sui Overflow Walrus track:**
- Add LiFi as the cross-chain liquidity provider for any-chain Walrus storage payments
- Position: *"Walrus stores. OpenX pays. LiFi solves cross-chain."*

**For Stellar SCF #45 (per `stellar/2026-06-02-scf-v7-biggest-grant-playbook/`):**
- LiFi Intents = the cross-chain payment rail underneath OpenX-on-Stellar
- "Use of Stellar" pillar still scored 5/5 because Stellar Session is the seller-side settlement
- Adds "Use of LiFi/OIF" as ecosystem-impact bullet

### C4. Effort + sequencing

OpenX-on-Stellar already requires PayRouter config; LiFi flow #14 is a one-line config change once n-payment ships the adapter. Yield-optimizer integration is ~1 day. **Total: 1.5 days added** to OpenX SCF #45 sprint (well within the 12-week window).

---

## D. n-payment integration (3 wins) — the substrate work

This is the bulk of the engineering. ~4 days total.

### D1. Add LiFi Intents as flow #14 (the substrate)

New file: `src/adapters/lifi-intents.ts`. Implements `PaymentAdapter` interface (per existing pattern in `src/adapters/x402.ts`, `morph-x402.ts`, `stellar-x402.ts`, etc.). Per pseudocode in `02-two-agentic-patterns.md` §B4.

**Effort:** ~250 LOC adapter + tests + docs. ~3 days.

**Net:** n-payment goes from "22 chains × 13 flows" to **"23 chains × 14 flows"** — sharper headline for SCF #44 application + Coinbase MCP battlecard + foundation-grant pitches.

(Strictly LiFi covers 60+ chains, but n-payment chain-counting tracks the chains its `PaymentClient` natively addresses; LiFi adds *coverage breadth* not *chain primitives*.)

### D2. LiFi Earn yield-optimizer module

New file: `src/lifi/yield.ts`. Stand-alone module (not a `PaymentAdapter`) — sits alongside `src/aave/index.ts` as the multi-protocol superset.

**Effort:** ~120 LOC + tests. ~1 day.

**Net:** n-payment offers two yield-management options:
- **Aave-only** (existing `AaveTreasuryManager`) — simpler, single-protocol, Base-only
- **LiFi Earn** (new `LifiYieldOptimizer`) — multi-protocol, multi-chain, automated rebalancing

Sellers/agents pick which fits their needs. Both ship.

### D3. LiFi Intents MCP Server as Gateway lighthouse customer

Per `n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md` §C, the n-payment Gateway plans 5 lighthouse paid MCPs. **Replace one of them with hosting LiFi Intents MCP Server** on `mcp.n-payment.dev`:

| Original lighthouse | Proposed replacement |
|---|---|
| 5. Stellar Remittance Escrow MCP | **LiFi Intents MCP Server (hosted on n-payment Gateway)** |

Why: LiFi MCP is **already shipped + documented + proven**. Hosting it on n-payment Gateway = automatic listing in Coinbase Bazaar (via CDP-Facilitator settlement loop) = Coinbase Bazaar users discover LiFi Intents through n-payment Gateway. **n-payment becomes the public face of LiFi MCP for Bazaar buyers.**

This is also *real BD value to LiFi*: they get free distribution into Bazaar without setting up their own settlement loop. Pitch to LiFi BD: *"Host your MCP Server on n-payment Gateway. We route settlements through CDP. Coinbase Bazaar users discover your tools. Zero ops overhead for you. Revenue split: 0%/100% (you get all the revenue) — we just want the lighthouse case study."*

The Stellar Remittance Escrow MCP becomes lighthouse #6 instead of #5.

### D4. Effort + sequencing

| Day | Focus | Output |
|---|---|---|
| 1-2 | Build `src/adapters/lifi-intents.ts` (Compact lock + Escrow lock variants) | Adapter with both lock models, integration test |
| 3 | Calls-on-delivery support + `PayRouter` integration | Full feature parity with other adapters |
| 4 | `src/lifi/yield.ts` — Earn-based yield optimizer | Yield module + rebalance logic |
| 5 | Documentation + README updates ("23 chains × 14 flows") | Public-facing copy refreshed |
| 6-7 | Gateway-side integration: host LiFi MCP Server, configure CDP-Facilitator settlement | LiFi MCP discoverable via Coinbase Bazaar through Gateway |

**Total: 7 days of focused n-payment SDK work.** Slots into the v1.0 SDK refactor sprint (per `n-payment/2026-06-01-sdk-v019-deep-dive/05-action-plan.md` weeks 1-4).

---

## E. The unified 4-week sprint

Stacking all three products' LiFi work onto Pham's existing commitments:

| Week | Existing commitments | LiFi additions | Output |
|---|---|---|---|
| **Week 1 (Jun 2-8)** | Tatum × Walrus submission (Jun 6); SCF #44 Interest Form + concept doc | Start n-payment LiFi Intents adapter (days 1-3 of §D4) | Tatum submitted; SCF #44 in flight; flow #14 adapter MVP |
| **Week 2 (Jun 9-15)** | SCF #44 application filed (Jun 14); Sui Overflow polish; Kinetic Buildathon Wave 2 sprint days 5-12 | Finish n-payment LiFi work (days 4-7 of §D4); Kinetic LiFi MCP wiring (§B5 day 5) | n-payment v1.0 ships flow #14; Kinetic Wave 2 narrative includes LiFi Intents |
| **Week 3 (Jun 16-22)** | Sui Overflow submission (Jun 21); Kinetic Wave 2 submission (Jun 14-19) | Kinetic cross-chain card-swipe with LiFi Intents (§B5 days 1-4) | All hackathon submissions live with LiFi-enhanced narratives |
| **Week 4 (Jun 23-30)** | OpenX SCF #45 prep; Stellar SCF Build round joint application drafting | Kinetic idle-treasury yield + OpenX yield optimizer (§B5 day 4 + §C4) | OpenX-on-Stellar tier ready for SCF #45 with LiFi integration; joint SCF stack pitch ready |

**Total LiFi-specific effort: ~10 days spread across 4 weeks.** Compatible with all existing deadlines because most LiFi work is in n-payment (substrate) and inherits to products via PayRouter.

---

## F. The strategic compounding

This LiFi integration compounds with every session this week:

| Prior session | What it locked | LiFi adds |
|---|---|---|
| `n-payment/2026-06-02-mcp-base-competitive-intelligence/` | 22 chains × 13 flows; Coinbase MCP buyer-side; n-payment seller-side runtime | **23 chains × 14 flows** + LiFi MCP as lighthouse customer = stronger battlecard |
| `cross-product/2026-06-02-rollup-live-saylor-hype-stellar-synthesis/` | Hyperliquid as Kinetic rail #6; n-payment Hyperliquid x402 adapter | LiFi Intents covers Hyperliquid via solver — adapter still useful for direct path, but LiFi gives universal coverage as backup |
| `stellar/2026-06-02-scf-v7-biggest-grant-playbook/` | $1.35M lifecycle ceiling across 3 SCF rounds | Each application cites LiFi as cross-chain liquidity primitive; "Use of Stellar" + "Integration Plan" pillars +1 each |
| `stellar/2026-06-02-risein-stellar-monthly-builder-playbook/` | 12-week karate-belt cadence; Cohort 2 positioning | Each belt level can use LiFi Intents as a Stellar-native cross-chain primitive |
| `kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/` | 6 upgrades + projected 92/100 score | LiFi Intents as upgrade #7 → 95/100; first-mover OIF positioning |

**Net: LiFi 2026 refresh enhances every prior plan this week without conflicting with any of them.** Pure compounding.

---

## G. Pre-mortem — three failure scenarios

### G1. LiFi Intents doesn't yet support Stellar mainnet

Likelihood: ~60% (LiFi's chain coverage is broad but Stellar Soroban is non-EVM, less common in cross-chain protocols).

Mitigation:
- For OpenX's Stellar buyer-side flow, fall back to: buyer's USDC bridges via LiFi to a Stellar-anchor chain (e.g., Polygon) → then Stellar Session channel handles the final hop on Stellar
- Two-hop is OK; user-side UX still feels atomic via PayRouter
- Pitch to LiFi BD: "We're an early adopter. Add Stellar mainnet to your roadmap; we drive volume."

### G2. Compact lock requires too much pre-funding for non-crypto users

Likelihood: ~40%.

Mitigation:
- For Pattern 2 (AI-Memory-Agentic), the Compact-lock UX requires explaining "you fund $X once, then make 1000 calls". This may confuse the non-crypto seller (per `n-payment/2026-06-02-mcp-base-competitive-intelligence/06-non-crypto-seller-walkthrough.md`).
- **Hide the Compact lock behind the n-payment Gateway** — Gateway funds the Compact for the buyer agent transparently using credit-on-the-Gateway model.
- User sees "deposit $5 USD, get 5000 paid calls" — the Compact-lock plumbing is invisible.

### G3. LiFi solver inventory thin on long-tail routes

Likelihood: ~30% for less-common chains.

Mitigation:
- For routes with thin solver inventory, fallback to LiFi's classic API quote + LiFiDiamond direct call (the June 1 design)
- PayRouter automatically picks LiFi Intents when solver inventory exists, falls back to direct LiFi quote otherwise
- Keep both paths in the adapter; adds ~50 LOC to `src/adapters/lifi-intents.ts`

---

## H. The single most important sentence

> **Integrate LiFi Intents once into n-payment as flow #14. Kinetic, OpenX, and the n-payment Gateway all inherit cross-chain coverage, gasless intents, Compact-lock micropayments, and calls-on-delivery atomic execution — without product-side re-integration. Add LiFi Earn yield-optimizer as an n-payment module that all three products can call. Ship 23 chains × 14 flows + 20+ vault protocols × 60+ chains in 7 days of solo-operator effort.**

This is the cross-product synergy of the week.

---

## I. The 5 BD asks (post-integration)

After LiFi is integrated, five BD outreach moves compound the value:

1. **LiFi BD partnership** — Kinetic + OpenX + n-payment as reference customers for Agentic Commerce use case → joint case study, co-marketing
2. **Open Intents Framework alignment statement** — Ethereum Foundation OIF mentions n-payment as an OIF-aligned SDK
3. **Coinbase Developer Blog** — n-payment hosting LiFi MCP Server is a clean cross-vendor story
4. **Stellar SCF reference** — LiFi as cross-chain liquidity layer for the Stellar Agentic Stack pitch
5. **Sui Overflow Walrus track** — OpenX-on-Sui Trustless tier uses LiFi as the cross-chain payment layer

Each ask compounds with at least one existing session's plan from this week.

---

## J. Final action list

For Pham, today (June 2):

1. **Read** [`01-lifi-stack-2026-refresh.md`](./01-lifi-stack-2026-refresh.md) and [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md) end-to-end (15 min)
2. **Open issue** in n-payment GitHub repo: "Add LiFi Intents as flow #14 (~250 LOC adapter)"
3. **Open issue** in n-payment GitHub repo: "Add LifiYieldOptimizer module (~120 LOC)"
4. **DM LiFi BD** via their `/contact-sales` form: introduce the 3-product vision and propose Agentic Commerce use-case case study
5. **Update n-payment public README** with "23 chains × 14 flows" tagline (post-substrate-ship)

Five actions. ~1 hour today. Unlocks 4 weeks of compounding integration.

---

## Cross-references

- LiFi stack 2026 refresh: [`01-lifi-stack-2026-refresh.md`](./01-lifi-stack-2026-refresh.md)
- Two agentic patterns: [`02-two-agentic-patterns.md`](./02-two-agentic-patterns.md)
- n-payment paid-MCP beachhead (Lighthouse customer integration): [`../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md`](../../n-payment/2026-06-02-mcp-base-competitive-intelligence/05-beachhead-attack-plan.md)
- Kinetic Buildathon upgrade plan (Wave 2 narrative integration): [`../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/04-kinetic-upgrade-plan.md`](../../kinetic/2026-06-02-sosovalue-buildathon-competitor-intel/04-kinetic-upgrade-plan.md)
- OpenX Sui Overflow gap analysis (Stellar tier extension): [`../../openx/2026-06-01-sui-overflow-2026-gap-analysis/`](../../openx/2026-06-01-sui-overflow-2026-gap-analysis/)
- Stellar SCF biggest-grant playbook: [`../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/`](../../stellar/2026-06-02-scf-v7-biggest-grant-playbook/)
- Cross-product Stellar Agentic Stack synthesis: [`../2026-06-02-rollup-live-saylor-hype-stellar-synthesis/`](../2026-06-02-rollup-live-saylor-hype-stellar-synthesis/)
