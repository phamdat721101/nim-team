# 05 — Kinetic × NEAR upgrade: cross-chain agentic DeFi via Intents + IronClaw strategy executor

> **Owner:** Pham · **Priority:** P0 (locks Kinetic into NEAR Foundation grant + Sovereign Backer Summit narrative) · **Build days:** 7
> **Frames driven:** 4 (leader-in-growing-space), 9 (structural forcing), 10 (convenience moat)
> **Builds on:** prior Kinetic sessions (2026-05-29 Morph upgrade; 2026-05-30 Somnia; 2026-06-01 Somnia × LiFi; 2026-06-02 SoSoValue intel; 2026-06-03 Somnia × LiFi-LIVE)
> **Codebase:** `/Users/phamdat/initia/signal/` (Kinetic frontend + contracts)
> **Related:** PRD-04 (n-payment NEAR rail) is a hard dependency; Kinetic uses it

## 1. Problem

Kinetic ships agentic-payments + cross-chain DeFi UX on Somnia + Morph + Initia. Each chain integration is bespoke. Today, a Kinetic agent that needs to execute *"swap USDC on Arbitrum to ETH on Base, lend on Base, claim rewards on Optimism, repatriate to Solana"* requires 4 separate contract calls, 4 separate gas tokens, 4 separate UX frictions. NEAR Intents collapses this to **one declarative intent** — and routes all settlement through NEAR's hardcoded buyback.

Kinetic's market position today is "agentic DeFi on emerging chains". Adding NEAR makes it **"agentic DeFi powered by the deflationary L1 with hardcoded buybacks"** — a meaningfully sharper position for SoSoValue Buildathon Wave 2 + Sovereign Backer Summit pitches.

## 2. Goal

Three coordinated builds:

1. **Kinetic Intent Composer** — visual UI where a user constructs multi-leg cross-chain DeFi intents; executes via NEAR Intents.
2. **IronClaw Strategy Executor** — Kinetic strategies (yield optimizers, dollar-cost-average bots, liquidation watchers) deploy *inside* IronClaw on NEAR AI Cloud, with credentials never leaking.
3. **NEAR-as-rail integration** in Kinetic frontend via PRD-04's `@n-payment/near-rail`.

## 3. What we do NOT build

- A NEAR-native fork of Kinetic (still TS frontend; existing Sui + EVM contracts stay)
- Custom strategy primitives (use existing Kinetic strategy types; deploy them inside IronClaw)
- A new account model (NEAR FastAuth bridges existing wallet → NEAR named-account)
- A Kinetic-only Intents protocol (use upstream NEAR Intents + Confidential Intents)

## 4. Architecture (additive layer)

```
┌─────────────────────────────────────────────────────────┐
│  Kinetic frontend (Next.js)                             │
│  ├ Existing: Somnia DEX UI, Morph payments, Initia      │
│  ├ NEW: Intent Composer (visual multi-leg intent build) │
│  └ NEW: IronClaw Strategy Dashboard                     │
└──────────────┬──────────────────────────────────────────┘
               │
               ▼
┌─────────────────────────────────────────────────────────┐
│  Kinetic backend orchestrator                           │
│  ├ Strategy planner (existing — turns user goal → plan) │
│  ├ NEW: NEAR Intents builder (plan → intent payload)    │
│  ├ NEW: IronClaw deployer (strategy code → TEE)         │
│  └ Existing: multi-rail payment dispatcher              │
└──────────────┬──────────────────────────────────────────┘
               │
       ┌───────┴────────┐
       ▼                ▼
┌──────────┐    ┌─────────────────────────────────┐
│  Existing│    │  NEW: NEAR layer                │
│ chains   │    │  ├ NEAR Intents (35+ chain      │
│  Somnia  │    │  │  cross-chain settlement)     │
│  Morph   │    │  ├ NEAR AI Cloud (private       │
│  Initia  │    │  │  inference for plan          │
│  ...     │    │  │  reasoning)                  │
└──────────┘    │  └ IronClaw (strategy executor) │
                └─────────────────────────────────┘
```

## 5. Lighthouse use cases — top 5

### 5.1 Use case A — Multi-leg cross-chain yield strategy in one click

User: *"Move my $5K USDC from Arbitrum to whichever chain has the highest USDC stablecoin yield, monitor weekly, rebalance if rate diverges by 200 bps."*

Today: 4 chains × 3 protocols × manual monitoring = unworkable for retail.

With Kinetic × NEAR:
- User clicks "Optimize USDC yield" → Kinetic planner uses NEAR AI Cloud to reason
- Plan emitted as structured intent
- NEAR Intents executes leg 1 (USDC → wherever)
- IronClaw-hosted monitor checks rates weekly; emits new intent if divergence > 200 bps
- All settlement routes through Intents → contributes to NEAR buyback

User pays one fee. Everything else is automated. **This is what "agent" means.**

### 5.2 Use case B — Confidential portfolio rebalancing

Whale wants to rotate $100K position without front-running. Today: leaks via mempool, gets sandwich-attacked. With Confidential Intents: route is hidden, MEV-protected. Kinetic frontend pricing: +20% premium for confidential execution (passes to NEAR). **Frame 8 (tail optionality) — uncapped upside if confidential becomes default.**

### 5.3 Use case C — Liquidation watcher in IronClaw

User has Aave position on Polygon. Wants automated liquidation defense across chains.
- Strategy code: "if health factor drops below 1.05, swap stables on any chain to USDC, deposit on Aave."
- Deployed inside IronClaw → credentials sealed in TEE
- Triggers via Chainlink oracle → IronClaw runs strategy → Intent submitted → cross-chain settlement
- User pays $5/month for the IronClaw runtime + Intents fees per execution

**Why IronClaw matters here:** if the strategy runs on a vanilla VPS, anyone who breaks in steals the user's funds. IronClaw makes credential exfiltration cryptographically impossible.

### 5.4 Use case D — Agent-as-a-DAO-treasurer

A DAO treasury wants its idle funds optimized but doesn't trust any single multisig signer with full power. Solution: deploy a Kinetic strategy inside IronClaw with policy ("never withdraw > 5% / week", "always vote with quorum if governance vote pending"). The strategy is auditable (open-source, attested), bounded (TEE), and execution traceable on-chain via Intents.

This positions Kinetic as **the agentic-treasury solution for any DAO** — much bigger TAM than pure DeFi yield optimization.

### 5.5 Use case E — Reflective L5 strategy as paid product

Kinetic strategy author writes a winning yield optimizer. After 3+ months and $100K+ AUM track record, the *strategy itself* becomes IP. Author publishes it on OpenX (PRD-03 NEAR-tier) as a reflective L5 brain priced at $25/execution. Other users license + run inside their IronClaw instances.

**The flywheel:** Kinetic → strategy lives → OpenX IP marketplace → buyer runs strategy in own IronClaw → all paid via n-payment NEAR rail → all routes through Intents → all contributes to NEAR buyback.

This is the cross-product flywheel made real.

## 6. New code (Kinetic frontend + new modules)

### 6.1 Frontend additions (`/Users/phamdat/initia/signal/frontend/src/`)

| File | Purpose |
|---|---|
| `app/intents/composer/page.tsx` | Visual multi-leg intent builder |
| `app/intents/[id]/page.tsx` | Intent execution status + receipt |
| `app/strategies/dashboard/page.tsx` | IronClaw-hosted strategies overview |
| `app/strategies/new/page.tsx` | Strategy authoring wizard (deploys to IronClaw) |
| `hooks/useNearIntents.ts` | Wraps `@n-payment/near-rail` |
| `hooks/useIronClawStrategy.ts` | IronClaw deploy + status polling |
| `components/IntentBuilder.tsx` | Drag-drop multi-leg builder |
| `components/IronClawStatusBadge.tsx` | TEE attestation badge |

### 6.2 Backend (`/Users/phamdat/initia/signal/backend/`)

| File | Purpose |
|---|---|
| `app/services/strategy_planner_near.py` | Reasons over user goal → intent plan via NEAR AI Cloud |
| `app/services/intent_builder.py` | Plan → NEAR Intent payload |
| `app/services/ironclaw_deployer.py` | Strategy → IronClaw deployment via NEAR AI Cloud API |
| `app/api/intents.py` | REST: POST intent, GET status, list intents |
| `app/api/strategies.py` | REST: deploy, pause, withdraw |

### 6.3 Strategy templates (open source, ship in repo)

- `strategy-templates/yield-optimizer-stablecoin.rs` — IronClaw-runnable
- `strategy-templates/dca-bot.rs`
- `strategy-templates/liquidation-defender.rs`
- `strategy-templates/dao-treasurer.rs`

Each with example cross-chain leg sequences. **These templates are the developer-evangelism asset.**

## 7. The 7-day build plan

| Day | Deliverable | Frame driven |
|---|---|---|
| **D1** | Strategy planner uses NEAR AI Cloud to convert "I want X" → structured intent plan | 7 |
| **D2** | NEAR Intent payload builder + signing + first end-to-end testnet execution | 1 |
| **D3** | Visual Intent Composer UI in Kinetic frontend | 10 |
| **D4** | IronClaw strategy deployer + 4 strategy templates open-sourced | 9 |
| **D5** | Confidential Intents toggle in UI + premium pricing tier | 8 |
| **D6** | Liquidation watcher strategy live on testnet (case 5.3 demo-ready) | 4 |
| **D7** | Demo video + Substack draft + lighthouse customer (DAO treasurer pilot) onboarding | 14 |

## 8. KPIs (Day 30 / 60 / 90)

| KPI | Day 30 | Day 60 | Day 90 |
|---|---|---|---|
| Multi-leg intents executed via Kinetic | 50 | 1,000 | 5,000 |
| Cumulative USDC volume through Kinetic NEAR rail | $5K | $100K | $500K |
| IronClaw-hosted strategies deployed | 5 | 25 | 100 |
| Confidential Intents % of volume | 5% | 20% | 35% |
| NEAR buyback attribution from Kinetic | $25 | $500 | $2,500 |
| DAO treasury pilots | 1 | 3 | 10 |

## 9. Pre-mortem

| Risk | Probability | Mitigation |
|---|---|---|
| Strategy template bugs cost users money | Medium | All templates ship with mandatory test-net dry-run; onchain bonded operator |
| IronClaw deploy too slow for retail | Medium | Pre-built strategy templates (no custom code) load in <30s |
| NEAR AI Cloud reasoning errors → bad plans | Medium | Plans require user confirmation before submission; "preview" mode shipped from D2 |
| Cross-chain Intents fail mid-execution | Low | Solver bond protects user; rollback via NEAR settlement timeout |
| Sovereign Backer Summit attention dilutes | Low | We're additive (one of many NEAR-aligned products) — not a zero-sum pitch |

## 10. The pitch (NEAR Foundation grant + Sovereign Backer Summit + SoSoValue Buildathon)

**For NEAR Foundation grant:**
> *"Kinetic ships cross-chain agentic DeFi powered by NEAR Intents + IronClaw. Our agents reason via NEAR AI Cloud, execute via NEAR Intents, and contribute every fee to the buyback flywheel. We're the consumer-facing UI that turns NEAR's commercial-architecture-of-intent thesis (Arthur Hayes) into one-click consumer DeFi. We're requesting $100K to fund the Intent Composer + IronClaw strategy executor and ship 4 open-source strategy templates as developer evangelism. By Day 90, Kinetic users will have routed $500K USDC through NEAR Intents — $2,500 in NEAR buyback contribution."*

**For Sovereign Backer Summit:**
> *"NEAR's deflationary thesis needs consumer demand. Kinetic is the consumer demand. Every multi-leg DeFi action a retail user performs goes through Intents. Hyperliquid showed us per-trade revenue can ratchet a token. Kinetic + NEAR Intents shows us the same for *every* DeFi user across *every* chain."*

**For SoSoValue Buildathon Wave 2:**
> *"While Wave 1 winners shipped on a single chain, Kinetic ships cross-chain agentic DeFi via NEAR Intents — 35+ chains in one declarative intent. Plus the only TEE-attested strategy executor (IronClaw) so retail can finally run liquidation defenders without trusting a centralized operator."*

## 11. Cross-references

- 01 — NEAR deep dive (Intents + IronClaw architecture)
- 02 — Gstack scorecard (Frames 4, 9, 10 specifically)
- 03 — OpenX × NEAR (parallel; OpenX hosts strategies as L5 reflective brains)
- 04 — n-payment × NEAR (provides the rail Kinetic calls)
- 06 — Cross-product roadmap (combines all 3 grant pitches)
- Prior sessions: Kinetic Somnia × LiFi (Cohort 2), Morph hackathon (Track 5), SoSoValue Wave 1+2
- Repo: `/Users/phamdat/initia/signal/`
