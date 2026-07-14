# 01 — Source Code Context (All 6 Products + bd-team)

## Re-scan summary (June 15, 2026)

| Surface | Path | Latest activity | Stat |
|---|---|---|---|
| **n-payment SDK** | `/Users/phamdat/payment/n-payment/src/` | Jun 12 (OWS adapter) | 27 chains, 14 protocols, 5+ stables, 36 npm versions (v0.6→v0.25) |
| **OpenX / OpenLoop / arb-loop** | `/Users/phamdat/privacy/fhe-ai-context/packages/` | Jun 14-15 (api + sdk + frontend + worker active) | 11 packages: ui, sdk, runtime-utils, frontend, api, openx-mcp, worker, agent, shared, zama-contracts, contracts |
| **Kinetic** | `/Users/phamdat/initia/signal/` | Jun 10 (backend.log + docs/SOMNIA-KINETIC-INTEGRATION.md) | 60+ Python files (backend) + 18 Solidity contracts + 80+ docs/PRDs |
| **bd-team workspace** | `/Users/phamdat/biz-team/bd-team/` | Jun 15 (this session) | 14 topics, 60+ session folders, 50+ ingests, `_brain/` cadence locked Jun 14 |

## n-payment src/ (the most-shipped surface)

```
27 chains × 14 protocols × 5+ stables. ~3500 LOC each on average.

src/
├── chains.ts             ← 14.5K (27 chain entries with caip2 + tokens + facilitator)
├── client.ts             ← 28K (NPaymentClient orchestrator)
├── types.ts              ← 27.6K
├── index.ts              ← 21.2K
├── middleware.ts         ← 15.9K (next.js + express middleware)
├── adapters/             ← 16 adapters (x402, celo-fee, initia-iusd, rlusd-exact, wormhole-ntt, stellar-mpp/x402, morph-x402, goat, xrpl, aave-gho, spacerouter, solana-x402, circle-gateway, mpp)
├── xrpl/                 ← 9 files (~41K LOC)
├── flare/                ← 8 files (~84K LOC)
├── stellar/              ← 9 files (~57K LOC)
├── ows/                  ← 7 files (~47K LOC) ← Jun 12 NEW
├── celo/                 ← 5 files (~26K LOC) ← v0.25
├── initia/               ← 5 files (~40K LOC)
├── goat/                 ← 7 files (~70K LOC) ← 1528 LOC referenced
├── morph/                ← 4 files
├── wormhole/             ← 4 files (NTT for RLUSD multichain)
├── spacerouter/          ← 5 files
├── stellar/offramp/      ← 4 files (SEP-24 anchor)
├── payrouter/            ← 3 files (cross-chain corridor)
├── policy/               ← 14.7K (policy module)
├── settlement/           ← 7.8K
├── ap2/                  ← 6K (Agent-to-Agent Protocol)
├── agent/                ← 11 files (mcp-server, paid-tool, escrow, delegation, negotiator, etc.)
├── aave/                 ← 7 files
├── bazaar/               ← 3 files
├── offramp/              ← 4 files
└── goat/                 ← 7 files (1528 LOC = the GOAT integration)
```

## fhe-ai-context (OpenX + sister products)

11 packages confirmed:

```
packages/
├── ui/                  ← shared UI primitives
├── sdk/                 ← OpenX TS SDK (15+ source dirs)
├── runtime-utils/       ← shared runtime helpers
├── frontend/            ← Next.js frontend (.next active Jun 15)
├── api/                 ← Express API (Jun 14)
├── openx-mcp/           ← MCP server (Jun 14)
├── worker/              ← background workers (Jun 10)
├── agent/               ← agent runtime
├── shared/              ← shared utilities + 31 migrations (latest: 028 OpenLoop / 029 arb-loop slot reserved)
├── zama-contracts/      ← Fhenix CoFHE Hardhat
└── contracts/           ← main Hardhat contracts (Jun 1 latest)
```

## Kinetic (signal/)

```
backend/app/             ← 64 Python files (FastAPI agent + content engine + agent debate + signal pipeline)
backend/agent-provider/  ← 10 files (multi-provider abstraction)
backend/tests/           ← 12 test groups
contracts/src/           ← 27 Solidity files (SomniaSignalAgent + SomniaCardExecutor + KineticProphecyBridge + KineticSwipeRegistry + KineticReactiveResolver + KineticAgentNFT etc.)
contracts/test/          ← 8 test groups
contracts/script/        ← 7 deploy scripts
frontend/src/            ← 11 dirs (Vite + Wagmi)
docs/PRDs/               ← 15 PRD subdirs
docs/research/           ← 16 research subdirs
docs/strategy/           ← strategy docs
```

## bd-team `_brain/`

Locked Jun 14:
```
_brain/
├── README.md            ← brain overview (Theo Taba: People manage Agents that read/write a Brain)
├── cadence/
│   ├── daily-routine.md ← 14.7K — hour-by-hour weekly routine + 5 levers + Sun rest mandatory
│   └── 7-day-1000-cash-sprint.md ← 15.8K — Jun 16-22 cash sprint
└── sales/
    └── lighthouse-pipeline.md ← 6K — 5 named lighthouse sellers
```

## Total LOC across all surfaces (rough estimate)

| Surface | LOC |
|---|---|
| n-payment SDK | ~600K |
| OpenX/OpenLoop/arb-loop monorepo | ~250K |
| Kinetic backend + contracts + frontend | ~200K |
| **Total shipped code** | **~1.05M LOC** |
| **bd-team _brain/ + research/** | ~800K (markdown) |

## What this means for the agent-OS upgrade

This source map tells us:
1. We have **substantial real surface** to query — agents won't be working on toy data
2. Each product has its own brain trajectory; bd-team needs to federate without duplicating
3. The agent-OS we install must read across all 4 monorepos AND `_brain/` AND `research/` AND `_ingest/`
4. Studio-pattern context-injection must scale to ~1M LOC of code + ~800K of markdown without blowing context windows
