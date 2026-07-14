# Kinetic — Product Context (SoSoValue alignment refresh, 2026-05-30)

A re-audit of Kinetic with focus on what's already SoSoValue-native and what the SoSoValue Buildathon push needs to add.

> Source code: `/Users/phamdat/initia/signal/`
> Live URL: `https://ai.overguild.com/`
> Companion sessions: [Somnia gap-and-build-plan](../2026-05-30-somnia-gap-and-build-plan/) · [Morph hackathon plan](../2026-05-29-morph-hackathon-upgrade-plan/)

## TL;DR

- Kinetic is **already 50% SoSoValue-native.** A 337-line `sosovalue_client.py` ships in production, plus four PRDs covering the full integration plan including SoDEX execution.
- The SoSoValue surface is *invisible at the front door* — `ai.overguild.com` leads with Initia EVM + Uniswap-v4 + multi-rail x402. The Buildathon push needs a `/sosovalue` page that mirrors `/morph` and the planned `/somnia`.
- The unique-to-Kinetic-on-SoSoValue contract `KineticSosoIndexAgent.sol` does not yet exist. It's the SoSoValue equivalent of `SomniaAgentMarket.sol`. Same pattern, different chain, different consumer (SSI index agents instead of generic verdict buyers).

## What's already shipped (the SoSoValue-aligned part)

### Backend — `backend/app/sosovalue_client.py` (May 17, 2026)

| Surface | Function | Coverage |
|---|---|---|
| ETF flows | `get_etf_flows()`, `get_etf_momentum()` | BTC + ETH ETF net inflows; 3-day rolling momentum streaks |
| News | `get_hot_news()`, `get_featured_news()` | Real-time + curated headlines, image URLs |
| Macro | `get_macro_events()` | Fed meetings, CPI, NFP — date-indexed |
| Indices | `get_index_list()`, `get_index_snapshot()`, `get_index_constituents()` | Full SSI index catalog + per-index snapshot + token constituents |
| BTC treasuries | `get_btc_treasuries()`, `get_whale_deltas()` | Corporate BTC holdings + delta tracking between refreshes |
| Sectors | `get_sector_spotlight()`, `get_sector_tokens()` | All 22 sector indices + token discovery from hot sectors |
| Currencies | `get_currency_snapshot()`, `get_currency_snapshots_batch()` | Per-token enhanced market data + batched fetch |
| Research | `get_research_conviction()` | Quantitative conviction extraction from analysis text via keyword scoring |
| Bundle | `get_full_context()` | Single-call merge of ETF + news + macro + indices + treasuries + sectors |

Rate limiting: 18-req/min ceiling (under SoSoValue's 20-req/min free tier), TTL caches per endpoint (30s–15min), 404-cache for analysis chart names, automatic skip when `sosovalue_api_key` is unset.

### Backend — content engine integration

`backend/app/content_engine.py` (61KB module) calls `sosovalue_client.get_full_context()` during the **harvest** stage of card generation. The `analyze` stage uses ETF flow / sector / macro context as confirmation signals on top of EMA/RSI. The `narrate` stage feeds Claude (via Bedrock) the SoSoValue context as institutional grounding ("BTC ETF saw $340M inflows + Fed holds rates" → narrative).

### Backend — scheduler

`backend/app/scheduler.py` runs `refresh_sosovalue_cache` every 10 minutes (12 cron jobs total; SoSoValue is one). This pre-warms the cache so card generation never blocks on a SoSoValue API call.

### PRDs (already authored)

| File | Date | What it locks down |
|---|---|---|
| `docs/PRD-SosoValue-Phase1.md` | May 4 | Data integration: enrich harvest + analyze + narrate |
| `docs/PRD-SosoValue-FullIntegration.md` | May 5 | Three-phase plan landing at SoDEX execution |
| `docs/PRD-SosoValue-DeepIntegration-CardImageFix.md` | May 8 | Card-image upgrade using SoSoValue news cover images |
| `docs/SOSOVALUE-INTEGRATION.md` | May 4 | 24KB master plan with Phase 3 = SoDEX execution flow |

The `SOSOVALUE-INTEGRATION.md` already specifies:

```python
# Modified APE endpoint (Phase 3, planned):
@app.post("/api/cards/{id}/ape")
async def ape_card(id: int, body: ApeRequest):
    # ... existing on-chain conviction commit ...
    if SODEX_ENABLED and body.execute_trade:
        symbol = map_to_sodex_symbol(card["token_symbol"])
        side = "BUY" if card["verdict"] == "APE" else "SELL"
        order = await sodex.place_order_with_tp_sl(
            symbol=symbol, side=side,
            quantity=body.amount_usd / card["price"],
            tp_price=card.get("target_price"),
            sl_price=card.get("stop_loss")
        )
        # ... record SoDEX order_id in trades table ...
```

The plan is **already designed**. This session's job is to ship Phase 3 — and reposition the front door so it gets credit.

## What is NOT shipped

| Gap | Severity | Effort | Why it matters |
|---|---|---|---|
| `backend/app/sodex_client.py` | High | 1.5 days | The actual SoDEX REST client + EIP-712 signer. PRD has the signature pattern; needs Python translation of the Go SDK pattern. |
| `backend/app/sodex_signer.py` | High | 0.5 day | EIP-712 typed-data signing with `0x01` prefix byte (SoDEX-specific). |
| `SODEX_ENABLED` env flag wired into `/api/cards/{id}/ape` | High | 0.5 day | The actual end-to-end execution. Currently APE writes to `trades` table as simulated. |
| `frontend/src/pages/SoSoValue.tsx` (`/sosovalue` route) | High | 0.5 day | Dedicated landing page; mirrors `/morph` shape. |
| `KineticSosoIndexAgent.sol` (B2B verdict marketplace for SSI indices) | High | 1.5 days | The unique-to-Kinetic-on-SoSoValue differentiator. Mirrors `SomniaAgentMarket.sol`. |
| `frontend/src/components/SsiCard.tsx` (new card type for $MAG7.ssi / $DEFI.ssi rebalances) | Medium | 1 day | Maps to "SSI-index card" Kinetic card type — distinct from Gem/Prediction/Summon. |
| `frontend/src/components/CryptoStockCard.tsx` (new card type for $TSLA / $NVDA / $MSTR perps) | Medium | 1 day | Brings xStock perps into the swipe surface. New TAM. |
| Skill Hub manifest at `/.well-known/sosovalue-skill.json` | Low | 1h | Mirrors the Morph manifest pattern; lists chain (ValueChain), asset (USDC + $SOSO), routes. |
| ERC-8004-style identity registration of Kinetic agent on ValueChain | Medium | 1 day | Note: ERC-8004 is not yet deployed on ValueChain. First-mover signal. |
| `/somnia-api/*` rail config flag mirrored as `/sodex-api/*` x402 rail | Medium | 0.5 day | Pinned to ValueChain mainnet chain id; route descriptions cite "validator-grade SoSoValue analytics + SoDEX execution." |

Total: ~6–8 person-days, parallel-friendly.

## Architecture diagram (SoSoValue layer overlaid on existing Kinetic)

```
                 ┌──────────────────────────────────────────┐
                 │   Consumer card UX (React + Vite)        │
                 │   ai.overguild.com                       │
                 │   ┌─────────┐ ┌────────┐ ┌────────────┐  │
                 │   │ Gem     │ │Predict │ │ SSI-index  │  │← NEW
                 │   │ Hunt    │ │  ion   │ │ card       │  │
                 │   └─────────┘ └────────┘ └────────────┘  │
                 │   ┌─────────────────────────────┐        │
                 │   │ Crypto-stocks perp card     │        │← NEW
                 │   │  ($TSLA, $NVDA, $MSTR…)    │        │
                 │   └─────────────────────────────┘        │
                 └──────────────┬──────────────┬────────────┘
                                │              │
              card swipe (free)              "agent" reads
                                │              │
                ┌───────────────┴──────────────┴─────────────┐
                │  FastAPI backend (40+ Python modules)      │
                │  multi-agent debate · 5-stage card pipe    │
                │  + sosovalue_client.py (already shipped)   │
                │  + sodex_client.py + sodex_signer.py NEW   │
                └──┬──────────┬─────────┬─────────┬──────────┘
                   │          │         │         │
                   │          │         │         ├── /sodex-api/*  ← chain ValueChain (NEW)
                   │          │         │         │     sodex_payment.py (mirror somnia_payment)
                   │          │         │         └── /somnia-api/* ← chain 50312
                   │          │         └── /morph-api/*    ← chain 2910
                   │          └── /agent-api/*               ← Base mainnet (x402)
                   └── (X Layer Uniswap v4 hook surface)

  On ValueChain (NEW SoSoValue surface):

      KineticSosoIndexAgent ──┐                  ┌── SsiIndexExecutor
       (B2B contract pays    ─┤── consume ──────►│   (TP/SL via SoDEX,
        contract for SSI     │   verdict          │    mirror token deposit
        rebalance verdicts)  ▼                    │    via Mirror Protocol)
                            │                     │
                            │                     │
                Kinetic backend (off-chain)
                            │
                            ├── SoSoValue Terminal API → research input
                            ├── SoDEX Trading API     → execution output
                            └── SoSoValue Market Data API → SSI index constituents,
                                                            crypto-stock perps,
                                                            ETF candidate watchlist
```

## What the SoSoValue Buildathon submission unlocks

- **Visibility on the SoSoValue stack.** Kinetic appears in AKINDO Wave 1 submissions, the SoSoValue Discord, the SoSoValue community Telegram, and the official @SoSoValueCrypto retweet pipeline.
- **Direct line to Levi.** Buildathon co-host. ex-MD top global PE firm. 18 years finance. The right kind of investor for a research-to-execution product.
- **API access.** $10K account value or $300K cumulative volume eligibility waived for Buildathon participants. SoDEX API Closed Alpha access otherwise blocked.
- **$10K grant pool, milestone-based.** Multi-wave format means even a Wave 1 submission with the existing 5,816-prediction track record + a *minimal* SoDEX integration is fundable.

## Take-aways

- The 50% that's shipped is the hard part — the data integration, the conviction engine, the on-chain track record, the 4-rail backend. The 50% that's missing is the *narrative* (a `/sosovalue` page) plus the *execution rail* (SoDEX REST + EIP-712 signing).
- The SoSoValue Buildathon is *the* forcing function. Without it, Phase 3 of the integration sits in PRD purgatory. With it, Pham ships Phase 3 in a week, gets paid for the work, and locks in distribution.
- The B2B `KineticSosoIndexAgent.sol` contract is the sleeper unlock. Same pattern as the Somnia work, applied to SSI index rebalances. **No SoSoValue project ships verdict commerce on SSI indices today.** First-mover defensibility.
- Read [`02-sosovalue-ecosystem-map.md`](./02-sosovalue-ecosystem-map.md) for the full SoSoValue stack details, then [`04-gap-analysis-and-fit.md`](./04-gap-analysis-and-fit.md) for the gap-by-gap competitive scan.
