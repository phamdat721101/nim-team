# Kinetic — Current Product Audit (as of 2026-05-29)

> Source code: `/Users/phamdat/initia/signal/`
> Live URL: `https://ai.overguild.com`
> Branch read: `main`
> README last touched: 2026-05-27

A clean-eyes audit of what Kinetic is shipping right now, before any Morph-hackathon upgrade work.

## Tagline (current README)

> *"Swipe a card. Summon a monster. Open a real liquidity position."*
> *"The first product where a non-DeFi user opens a concentrated-liquidity position by performing a card-game gesture."*

Positioning today is "Card-Summon DeFi on Uniswap v4," not "payments on Morph." This is a critical fact for the upgrade plan: the product **already does** Morph payments under the hood, but it's *narratively positioned* around Uniswap v4 cards. The Morph integration is a side-rail, not the front door.

## What Kinetic actually ships

### Three card types in the consumer feed
1. **💎 Gem Hunt** — AI-scored Flap + DexScreener hidden gems on X Layer. Swipe APE = "I'm early."
2. **🔮 Prediction** — Multi-agent AI debate (Technical + Sentiment + Fundamentals) producing APE/FADE/HOLD verdicts via SoSoValue + ETF flow data.
3. **🐉 Summon LP** — The card's `entry/target/stop` map deterministically to Uniswap v4 ticks on X Layer. Swiping APE opens a real concentrated-liquidity position. The hook enforces the card's recipe.

The user gesture is **always one swipe**. Tinder-style. Zero DeFi vocabulary visible.

### Track record (verifiable, on-chain)
| Metric | Value | Verification |
|---|---|---|
| Resolved predictions | **5,816+** | `cast call ConvictionEngine.getConvictionCount()` on Initia evm-1 |
| Accuracy | **60.8%** | resolved-correct / resolved-total |
| Active swipes | 1,025+ | `signal_swipes` Postgres table |
| Cards generated | 20,076+ | `cards` Postgres table |

That **5,816 resolved predictions @ 60.8%** number is unique social proof — no other Morph hackathon team will be able to claim 12 months of on-chain prediction data.

### x402 paid agent API (already monetized)

Kinetic ships **8 paid x402 routes** at $0.001–$0.01/call, gated by the x402 protocol with USDC settlement. Live at `https://ai.overguild.com/agent-api/api/v2/agent/*`:

| Endpoint | Price | Purpose |
|---|---|---|
| `GET /api/v2/agent/decisions` | $0.001 | APE/FADE/HOLD verdicts + entry/target/stop, with track record |
| `GET /api/v2/agent/prices` | $0.001 | Aggregated CoinGecko + DexScreener prices |
| `GET /api/v2/agent/pools` | $0.005 | DeFi LP pool advisory (DefiLlama-sourced) |
| `GET /api/v2/agent/track-record` | $0.01 | Historical accuracy + per-token win rates |
| `GET /api/v2/agent/context` | $0.01 | Macro context: ETF flows, sector rotation, hot news |
| (3 more) | — | Available in `agent_api.py` router |

The implementation is in `backend/app/x402_payment.py`, `backend/app/x402_settler.py`, `backend/app/agent_main.py`. CDP Bazaar auto-indexes routes on first successful settle.

### Multi-rail agent payments — Base + Morph + X Layer

Critically, Kinetic already ships **three payment rails** for the same agent API:

| Rail | Path | Network | Asset | Status |
|---|---|---|---|---|
| **x402 (Base)** | `/agent-api/*` | Base mainnet | USDC | Live |
| **Morph Rails** | `/morph-api/*` | `eip155:2910` (Hoodi-anchored) | HoodiTestToken | Live (per `MORPH-DEPLOY.md`) |
| **X Layer** | (signal endpoints) | OKX X Layer testnet 1952 | OKB / mock USDC | Live |

The Morph rail is **already deployed in production** at `https://ai.overguild.com/morph-api/api/v2/agent/decisions`, with HMAC keys, sanctions checks, and idempotent settlement against the Morph Rails facilitator. Configuration is in `backend/app/morph_payment.py` and confirmed by `docs/MORPH-DEPLOY.md`.

**This is the single most important fact for the hackathon plan.** Kinetic is the only candidate I've seen that already has Morph Rails wired end-to-end before the hackathon started.

### Skill Hub manifest

`/.well-known/morph-skill.json` is served by the FastAPI backend (per the Caddy config in `MORPH-DEPLOY.md`). This is Morph's analog of an OpenAPI manifest for agent-discovery layers. Kinetic is *already discoverable* in any agent surface that consumes the manifest.

### On-chain footprint (Uniswap v4 hook)

| Contract | Address (X Layer testnet 1952) |
|---|---|
| `PoolManager` (Uniswap v4-core) | `0xD6486d23c8906f30Cc4dF92722E2749E8Ddc1286` |
| `SignalCardNFT` (ERC-721) | `0xb8482B726001Aa7451A576fF6407593184fEDD96` |
| `SignalCardHookV2` (the hook) | `0xa01b3450D9891074d78496133dB8952F17cb0AC0` |
| `SignalCardRouterV2` (user-facing) | `0x47b9b7eF7d91F11232f38533e0F00F06b01F8cE5` |

The hook implements four callbacks: `beforeAddLiquidity`, `beforeRemoveLiquidity`, `beforeSwap`, `afterSwap`. Dynamic fee = `(30 + AI risk score) × 100 bps`. The novelty: **NFT-as-LP-recipe** (no other v4 hook does this).

Note: this entire hook system is on X Layer (OKX), **not Morph**. For the Morph hackathon, the Uniswap v4 angle is incidental — what matters is the x402 / Morph Rails / Skill Hub stack.

### Architecture (top-level)

```
contracts/   Foundry — Solidity 0.8.26 — SignalCardHook V2 + Router + NFT (X Layer)
                                       — SignalRegistry, ConvictionEngine, ProofOfAlpha (Initia EVM)
                                       — SomniaAgentMarket.sol (Somnia)
backend/     Python 3.11+ FastAPI — agent_main.py (port 8002), main.py (port 8001)
             - 5-stage card pipeline (content_engine.py, 71KB)
             - signal_engine.py (35KB)
             - chain.py (30KB) — multi-chain orchestration
             - morph_payment.py (8.7KB) — Morph Rails integration
             - x402_payment.py + x402_settler.py — Coinbase x402 + reconcile state machine
             - somnia_payment.py — Somnia rail
             - agent_api.py (25KB) — paid agent surface
             - 40+ Python modules total
backend/agent-provider/  Node TypeScript — x402 buyer demos for testing the rails
frontend/    React 19 + TypeScript + Vite — Tinder-style swipe + SummonRitual + CardHand
             - 9 src/ subdirs, 449 node_modules
             - viem, wagmi, RainbowKit, OKX wallet, Initia InterwovenKit
docs/        15+ PRDs, 5 proposals, 1 strategy doc, multiple market-intel docs
.logs/       Deployment + runtime logs (signed off May 28)
```

### Tech stack inventory

| Layer | Stack | Comment |
|---|---|---|
| Hook contracts | Solidity 0.8.26, Foundry, Uniswap v4-core, OpenZeppelin | X Layer, not Morph (yet) |
| Backend | Python 3.11+, FastAPI, APScheduler, web3.py, stellar-sdk | Mature; recent CHANGELOG hits May 28 |
| Frontend | React 19, TypeScript, Vite, TailwindCSS v4 | Modern + already mobile-responsive |
| Wallet | OKX Wallet / MetaMask (X Layer) + InterwovenKit (Initia) | No Bitget Wallet yet |
| AI | AWS Bedrock (Nova Lite), multi-agent debate | Cost: low |
| Agent payments | x402 (USDC on Base), Morph Rails, Somnia | 3 rails active |
| Database | PostgreSQL via Supabase | 22 tables incl. `x402_settlements` |
| Deployment | VPS (Bitnami) at `47.130.193.211`, Caddy + uvicorn | Works, but single-region |

## What's deployed where

| Surface | URL | What |
|---|---|---|
| Live consumer app | `https://ai.overguild.com/` | Card feed, swipe UX, summon LP |
| Base x402 API | `https://ai.overguild.com/agent-api/api/v2/agent/*` | Coinbase x402 rail (USDC on Base) |
| Morph Rails API | `https://ai.overguild.com/morph-api/api/v2/agent/*` | Morph Rails (HoodiTestToken on `eip155:2910`) |
| Skill Hub manifest | `https://ai.overguild.com/.well-known/morph-skill.json` | Agent discovery |
| Health endpoint | `https://ai.overguild.com/api/health` | Reports `morph_configured`, `x402_configured`, etc. |
| X Layer contracts | testnet 1952 | Uniswap v4 hook + NFT + Router |
| Initia EVM contracts | evm-1 | ConvictionEngine + SignalRegistry + ProofOfAlpha |

## What Kinetic is great at, today

1. **Multi-rail agent payments.** Three rails (Base / Morph / X Layer) for the same content. No other team in the cohort will have this.
2. **Verifiable on-chain history.** 5,816 resolved predictions = 12 months of un-fakeable track record.
3. **Consumer-grade card UX.** Already mobile-responsive, already passkey-friendly, already <30s onboarding.
4. **Production hygiene.** Idempotent settle state machine, sanctions cache, retry queue, request-id middleware, proper logging. Most hackathon submissions ship without these.
5. **A live Morph deploy.** Already there. Already settled. Already discoverable.

## What Kinetic is not currently optimized for

1. **Morph as the front door.** The README leads with Uniswap v4. Morph is a sub-feature.
2. **PH/SEA persona.** The product is global trading-card themed. No localized OFW or SEA framing.
3. **BGB integration.** No BGB anywhere. Pure USDC + (small) Hoodi test token.
4. **Bitget Wallet.** Not a supported wallet today (OKX + MetaMask + Initia only).
5. **A "this is a payment product" narrative.** Today it reads as a DeFi card game.
6. **A 2-minute Morph-focused demo video.** No such asset exists yet.
7. **Build-in-public on `#MorphBuildSprint` / `#MorphBuildPH`.** Zero posts so far.

## The honest one-line summary

Kinetic is a **fully-shipped agentic-payments-on-Morph product** that's been **mis-marketing itself as a Uniswap v4 card game**. The Morph hackathon is the forcing function to flip that.

The technical work is mostly already done. The work that wins this hackathon is **repositioning, polish, and a sharp PH/SEA story** — not new contracts.

## What this audit unlocks for the upgrade plan

- We don't have to ship a payment rail — we have three.
- We don't have to invent a verifiable track record — we have one.
- We don't have to learn Morph Rails — we deployed it on May 22.
- We have to **rewrite the front door** so Morph judges see Kinetic as "the agentic payments app on Morph," not "the v4 card game with a Morph side-rail."

That's a writing/branding sprint, not an engineering sprint. Different shape, same urgency.
