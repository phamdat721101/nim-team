# 02: Architecture: "Prediction Concierge" (OpenX lists it, HyperMove runs it)

## Shape

```
 Human (OpenX chat / embed)        AI agent (MCP client)
            │                                │
            ▼                                ▼
 ┌────────────────────┐   tool calls   ┌──────────────────────────────────────────────┐
 │ OpenX seller agent │ ─────────────► │ HyperMove MCP server  /api/mcp  (wrapMcpTool) │
 │ "Prediction        │                │  read tools  ─ free or x402 per call          │
 │  Concierge"        │ ◄───────────── │  trade tools ─ policy-gated, user-signed      │
 └────────────────────┘    results     └───────┬──────────────────────┬───────────────┘
                                               │                      │
                              ┌────────────────▼───┐        ┌─────────▼─────────────┐
                              │ Fair-value service │        │ Venue adapters         │
                              │ (odds tables, 1s   │        │  LimitlessPartner (v1) │
                              │  TWAP proxy, book  │        │  PolymarketV2 (later)  │
                              │  recorder)         │        └─────────┬─────────────┘
                              └────────────────────┘                  │ HMAC (backend only)
                                                          Limitless API / CTFExchange (Base)
 Revenue: referral share of users' taker fees (Limitless) + builder fee (Polymarket)
          + x402 per paid tool call (n-payment)
```

**Why the split:** OpenX skills are prompt-only today. `packages/agent/src/skills/skillExecutor.ts` runs `buildSystemPrompt` + `chatCompletion` with no tool calls, and `persona.tools` is metadata only. HyperMove already has an MCP route with `wrapMcpTool` and an x402 paid-endpoint pattern (`src/app/api/paid-endpoint/route.ts`, mock mode or real via `n-payment/middleware`). The split also matches the Core vision: OpenX = marketplace, HyperMove = platform.

## Custody modes

| Mode | Who signs | Scopes we need | Pros | Cons | Use |
|---|---|---|---|---|---|
| **A. User EOA sub-account** | User's wallet signs each EIP-712 order (HyperMove widget / OpenX Privy) | `trading`, `account_creation` | **Non-custodial**: we never hold keys or funds. Lowest regulatory weight | One wallet prompt per order. Users who already have a Limitless profile can't attach (`409`); they can use our referral link instead | **v1** |
| B. Server-wallet sub-account | Limitless signs via a managed Privy wallet; we send unsigned orders | + `delegated_signing` (+ `withdrawal`) | Agent can trade autonomously within limits | Custodial in substance; heavier compliance; key-equivalent risk on our HMAC secret | Later, only with legal sign-off |
| C. Referral-only | User trades on limitless.exchange via our link/embed | none | Zero integration | No agent execution | Day-one distribution |

## MCP tool surface (HyperMove)

| Tool | Paid? | Input → output | Guard |
|---|---|---|---|
| `pm.search_markets` | free | query, venue, horizon → markets (slug, tokens, close time, rules hash, fee model) | — |
| `pm.get_book` | free | slug → best bid/ask, depth, spread, fee bps | — |
| `pm.fair_value` | **x402** (e.g. $0.01) | slug or {asset, window} → q, CI, max price, z, seconds left, model id | Only for markets with a validated model (crypto Up/Down: proxy 99/99); others return `NO_MODEL` |
| `pm.quote` | **x402** | slug, side, outcome, size → expected fill, avg price, fee, **edge vs fair**, slippage | Flags `NEGATIVE_EDGE` |
| `pm.prepare_order` | free | intent → **EIP-712 typed data** (domain, types, message) + human summary | Policy engine (below) runs here |
| `pm.submit_signed` | free | typed data + user signature → order id | Re-checks `effectiveFeeRateBps`, recomputes the digest, matches signer = maker = sub-account wallet |
| `pm.cancel` / `pm.cancel_all` | free | order id / slug | Off-chain cancel only (never an on-chain `OrderCancelled`) |
| `pm.positions` / `pm.redeem_prepare` | free | profile → positions; unsigned redeem tx | Redeem after payout is posted |

## Policy engine (runs in `prepare_order`)

Reuse the n-payment PolicyEngine shape.
- **Spend:** per-order cap, daily cap, max open orders.
- **Market allowlist:** horizon ≥ 15m by default. 5m crypto is **off by default**, because our own data shows retail takers lose there.
- **Fair-value guard:** refuse a BUY above `max_price` when a validated model exists, and warn when no model exists.
- **Responsible-agent rules:** no self-match, no quote spam, no wash trading.
- **Jurisdiction gate:** per ToS.
- **No copy-trading of flagged wallets.**

## Code reuse map (exact paths)

| Need | Reuse | Change |
|---|---|---|
| Order building + EIP-712 | `~/.flashloan-agent/flashloan-skill/src/prediction/provider.ts`: `ORDER_TYPES`, `orderDomain`, `orderDigest`, `OrderBuilder` usage, `@limitless-exchange/sdk@1.3.0` | Split the build from the sign step: return typed data instead of calling `account.signTypedData` |
| Plan/execute/reconcile/cancel lifecycle + ledger | `.../src/prediction/runtime.ts` (`PredictionRuntime`), `ledger.ts`, `contracts.ts`, `schemas/prediction-v1.schema.json` | Add a `partner-eoa` account mode with `onBehalfOf`/`ownerId` = user `profileId` and HMAC partner headers |
| Paper mode | Same runtime (`mode: 'paper'`) | Reuse for the demo and grants |
| Fair value | `.nim/limitless-late-window-20261111/late.py` (1s TWAP proxy, odds tables), `.nim/binance-sim-backtest-20261111/` | Port the table lookup to TS; refresh tables nightly |
| Book recording | `.nim/limitless-late-window-20261111/capture.mjs` | Continuous mode → data for `pm.fair_value` and the tape product |
| MCP + x402 | HyperMove `src/app/api/mcp/route.ts`, `wrapMcpTool`, `src/app/api/paid-endpoint/route.ts`, n-payment middleware | New tool module `pm.*` behind a feature flag (byte-identical when off) |
| Marketplace listing | OpenX `POST /v3/concierge/onboard`, `sellerPublishService.ts` (`persona_tools` ≤ 10) | **Gap:** add tool-calling to `skillExecutor.ts` (or have the OpenX agent proxy to the HyperMove MCP) |
| Real payments | OpenX `middleware/paymentGate.ts` is **mock-first** (HMAC receipts) | **Gap:** wire the n-payment real x402 verification before charging |

## Data flow for one user trade (mode A)

1. The user asks the OpenX agent something like "Should I buy YES on X?".
2. The agent calls `pm.search_markets`, `pm.get_book`, then `pm.fair_value` (paid via x402) and `pm.quote`.
3. The agent shows a summary: price, fee, fair value, edge, worst case.
4. The user agrees, and the agent calls `pm.prepare_order`. The policy check passes and the tool returns typed data.
5. The user's wallet shows the EIP-712 prompt and the user signs.
6. `pm.submit_signed` → HyperMove backend → Limitless `POST /orders` with HMAC partner headers and `ownerId` = `onBehalfOf` = user `profileId`.
7. Reconcile the fill. At settlement, `pm.redeem_prepare` returns an unsigned tx that the user signs.
8. Limitless pays our referral share daily in USDC.
