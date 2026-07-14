# 01 — Source-code context & reusability matrix

> Why we can ship Vice Heist in 30 days: ~85% of the substrate is already in production at `ai.overguild.com` and on three testnets (Initia EVM `evm-1`, Somnia `50312`, X Layer `1952`).

## Kinetic state snapshot — Jun 10 2026

Pulled from [`/Users/phamdat/initia/signal/product_context.md`](/Users/phamdat/initia/signal/product_context.md) (41KB canonical) + [`README.md`](/Users/phamdat/initia/signal/README.md). Telemetry as of 2026-05-18 commit:

```
{"signals":175,"cards":20076,"swipes":1025,"trades":19,
 "unique_users":11,"total_transactions":1219}
```

Stack:

```
contracts/   Foundry · Solidity 0.8.24 · 7 deployed contracts on Initia EVM
backend/     Python 3.11 · FastAPI · 3 processes + Node sidecar
frontend/    Vite · React 19 · TypeScript · TailwindCSS v4 · 6 pages
```

## Deployed contracts (Initia EVM testnet `evm-1`)

Chain id **2124225178762456** · RPC `https://jsonrpc-evm-1.anvil.asia-southeast.initia.xyz`

| Contract | Address | Role today | Role in Vice Heist |
|---|---|---|---|
| `SignalRegistry` | `0xc606…Aba37` | Publish AI signals | (unused for Heist — stays for Card mode) |
| `MockIUSD` | `0xbbA5…6444` | ERC20 test token + 1h faucet | **In-game currency for Vice Key purchase + reward payout** |
| `SessionVault` | `0x28F1…0A63` | iUSD session deposits + voucher micropayments | **Reward pool custody between weekly settles** |
| `SignalPaymentGateway` | `0x6bD4…B3b3` | Logs `ServicePaid` for MPP | **Logs `KeyPurchased` event family** (rename, same pattern) |
| `RewardEngine` | `0x08C4…619e` | 3% rebate on wins + streak bonus | **Streak bonus engine for Heist** (the 5% slice of pool) |
| `ProofOfAlpha` | `0x11dd…56DB` | Soulbound ERC-721, 5 tiers (Bronze→Sage) | **Heist Rank: Rookie → Made Man → Capo → Underboss → Don** |
| `ConvictionEngine` | `0xB446…F3B5` | Onchain reputation `commitConviction()` + `resolveCard()` | **Skill score per run** (commit at run start, resolve at run end) |
| `OracleAdapter` (merged, deploy via script) | – | ConnectOracle price proofs | **VRF seed source via Slinky randomness extension** (or fall back to commit-reveal) |
| `CosmosDispatcher` (merged, deploy via script) | – | Owner-gated NFT mirror to Cosmos NFT module + IBC | **Mirror Vice Key NFTs onto Initia L1 NFT module** — visibility in InterwovenKit |
| `VIPScoreAdapter` (merged, deploy via script) | – | Mirrors `ConvictionEngine.reputationScore` to VIP scoring contract | **Mirrors Heist skill score onto Initia VIP scoring contract** — direct esINIT eligibility |

**What we add for Vice Heist (3 new contracts):**

| Contract | LOC | Purpose |
|---|---|---|
| `ViceKey721.sol` | ~180 | ERC-721 entry NFT. `mint(tier, payer)` accepts iUSD, splits 92/5/3 (pool/streak/rake), emits `KeyPurchased(tokenId, tier, runId)`. Burns on `runStart`. |
| `ViceRewardPool.sol` | ~260 | PariMutuel pool, weekly settle on Sundays via scheduler. `settleWeek(weekIndex, distribution[])` with EIP-712 signed Merkle root from backend. Anyone can claim post-settle. |
| `ViceHeistRun.sol` | ~340 | Run lifecycle. `startRun(keyId, vrfCommit)` → `chooseRoom(runId, choice, signedVrf)` × N → `bankRun(runId)` or `failRun(runId)`. Commits skill score to `ConvictionEngine`. |
| **Total new Solidity** | **~780** | + ~400 LOC tests = 1,180 LOC total. Sprint Day 1-9. |

## Backend re-use matrix (~85% existing primitives)

| Vice Heist need | Existing Kinetic primitive | Adaptation |
|---|---|---|
| Procedural room generator | `content_engine.py` 5-stage pipeline (Harvest → Analyze → Narrate → Visual → Assemble) — 71KB | New mode: room templates instead of card templates. Same scheduler cron `card_gen 5min` → new `heist_room_gen 5min`. ~600 LOC delta. |
| Run state machine | `chain_ops.py` reliability layer (60s reconciler + `chain_operations` table + state machine `pending→sent→confirmed→final`) | Add `runs` + `rooms` tables, identical reconciler semantics. ~300 LOC delta. |
| Weekly pool settler | `scheduler.py` (~12 jobs already) | New `heist_settle_weekly` cron Sun 00:00 UTC. Pulls top-100 skill scores from `ConvictionEngine`, builds Merkle root, calls `ViceRewardPool.settleWeek()`. ~200 LOC delta. |
| Leaderboard | DB already + `agent_api.py` patterns | New `/heist/leaderboard` endpoint. Uses existing `db_async.py` asyncpg pool. ~150 LOC delta. |
| Free demo backend | DB only, no chain | New `demo_runs` table. No chain interaction; deterministic seed from session cookie. ~250 LOC delta. |
| **AI Crew Helper endpoint (x402)** | `agent_api.py` + `x402_payment.py` + `x402_settler.py` + `agent-provider/src/tools.ts` already in production | 3 new tools (`reveal-room`, `hint-current`, `save-run`) on existing agent-provider sidecar (port 8003). Existing x402 settler handles payment. ~400 LOC delta. |
| Backend tracking | `db.py` + `db_async.py` + existing card/swipe analytics | New tables (`heist_runs`, `heist_rooms`, `heist_keys`, `heist_claims`, `heist_demo_sessions`). Reuses existing observability (request_id headers, /api/health pool report). ~400 LOC schema + analytics. |
| **Total new Python** | – | **~2,100 LOC over 4 weeks** |

## Frontend re-use matrix

| Vice Heist need | Existing Kinetic primitive | Adaptation |
|---|---|---|
| Wallet auth on Initia | `hooks/useWallet.ts` (InterwovenKit + wagmi) — single source of truth | Reuse directly. No new code. |
| Free demo flow | New page `pages/Heist.tsx` | New ~600 LOC TSX. |
| Onchain run flow | `hooks/useApeTransaction.ts` pattern | Mirror as `hooks/useHeistRun.ts`. ~250 LOC. |
| Vice Key purchase modal | `hooks/useSession.ts` (existing iUSD vault flow) | New `<VicePurchaseModal>`. ~150 LOC. |
| Room choice UI (3-button risk picker) | Card swipe UX in `Feed.tsx` | New `<RoomChoice>` component. ~280 LOC. |
| Bank-or-push prompt | New | ~120 LOC. |
| Leaderboard | New | ~200 LOC. |
| Pixel-art asset loader | Vite + public/ pipeline | Add `frontend/public/heist/sprites/` with Aseprite exports. ~50 sprite files initial. |
| **Total new TSX** | – | **~1,800 LOC over 4 weeks** |

## Agent-provider sidecar (Node, port 8003)

The unique-wedge accelerator. Already running on the VPS at `bitnami@47.130.193.211:~/signal-backend/` via PM2.

| File | Today | Heist addition |
|---|---|---|
| `src/server.ts` | x402 paywall + payment session streaming | Add `/heist-crew/*` route family. ~60 LOC delta. |
| `src/tools.ts` | MCP-compatible tool registry | Register 3 new tools (`reveal-room`, `hint-current`, `save-run`). ~180 LOC delta. |
| `src/settler.ts` | n-payment SDK settlement | Reuse verbatim. Zero delta. |
| `src/paywall.ts` | x402 challenge response | Reuse verbatim. Zero delta. |
| **Total new TS** | – | **~240 LOC** |

## Wallet & infrastructure

| Component | State | Notes |
|---|---|---|
| **InterwovenKit** for Initia L1 + EVM `evm-1` | ✅ Production | `main.tsx` wires `InterwovenKitProvider` with `defaultChainId="initiation-2"` |
| **n-payment SDK** (v0.23.0+, ~765 weekly npm DLs) | ✅ Production | Used by agent-provider sidecar; AI Crew Helper consumes its x402 client |
| **CDP Facilitator** for Bazaar discovery | ✅ Live | AI Crew Helper auto-indexes on first successful settle |
| **Bitnami VPS** | ✅ Live `47.130.193.211` | Caddy reverse-proxy: `:8001` and `/agent-api/*` → `:8002`. Add `/heist-api/*` → 8001 and `/heist-crew/*` → 8003. |
| **DB** | ✅ Supabase Postgres | Add 5 tables via single migration. |
| **Reliability layer** | ✅ `chain_ops.py` + reconciler | Vice Heist runs reuse the same idempotency keys + state machine. Re-runs are no-ops. |
| **Observability** | ✅ `request_id` + `/api/health` | Adds `heist_runs_pending_count` to health probe. |

## What this means for the schedule

The 28-day sprint (Jun 30 – Jul 27) breaks down as:

```
Days 1-9    Smart contracts + Foundry tests + deploy script
            (Pham can do this in his sleep — done it twice already
             for Card and Prediction modes)
Days 5-14   Backend room generator + run state machine + DB schema
            (concurrent with contracts)
Days 10-21  Frontend Heist.tsx + run UI + leaderboard + free demo
            (concurrent)
Days 14-21  AI Crew Helper endpoint + 3 tools on agent-provider
Days 22-26  Farcaster Mini App wrapper + Base App QA + visual polish
Day 14      ⚡ Week-2 playable target — free demo Pier tier + onchain
            Vice Key purchase + 1-tier full loop end-to-end.
            Sat Jul 11. Hits Nim brief verbatim.
Day 27-28   Hardening, audit pass, smoke tests, launch readiness
Day 30      🚀 Public launch — Mon Jul 27. Submit Initia VIP application.
```

## What we are NOT building (deferred)

| Feature | Status | Rationale |
|---|---|---|
| Multi-player PvP heist | Day-90+ | Adds matchmaking, sync, exploit surface. Brief says "async". |
| Heist Crew formation (party of 2-4) | Day-60+ | Adds combinatorics. Could be the Day-60 expansion. |
| Heist Card breeding / NFT marketplace | Killed | Brief explicit: "No complex staking, gacha, marketplace, multiplayer, or deep progression for MVP". |
| Cross-chain Vice Key bridging | Day-90+ | We can bridge to Somnia later via existing `KineticProphecyBridge` pattern. |
| Off-Initia deploy (Base / Somnia parallel) | Day-60+ | Initia-first per the brief. Multi-chain comes after VIP whitelist clears. |
| Token emissions / governance token | Killed | Brief explicit: "rewards are funded by player activity, not token emissions". |

---

**Bottom line:** Vice Heist is not a greenfield build. It's a **new mode** on top of an already-deployed agentic-DeFi stack at `ai.overguild.com`. Every primitive in the design exists in production today or is one merged-but-undeployed contract away. The 30-day budget is real — and that is precisely why this proposal is credible against Nim's kill criterion #9 ("MVP cannot ship quickly without turning into a larger game build").
