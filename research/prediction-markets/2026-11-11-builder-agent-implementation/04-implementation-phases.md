# 04: Implementation phases, acceptance gates and approvals

No size labels. Each phase ends at a gate that must be met before the next phase starts. ⚑ = external action that needs owner approval under `communications.md`.

## Phase 0: verify terms and apply

| Step | Output | Gate |
|---|---|---|
| ⚑ Submit the Limitless partner application. Ask: (a) do partner sub-accounts count as referrals, (b) a pinned minimum tier, (c) rate limits, (d) restricted jurisdictions | Approved partner account + written answers | Scopes `trading` + `account_creation` enabled |
| ⚑ Create our referral code (limitless.exchange/referrals) | Code for embeds/links | Code shows in `GET` referral stats |
| Verify Polymarket V2 builder-field and builder-fee terms from a permitted host/region | Notes in `01` | Terms confirmed or the venue dropped |
| Legal check on Vietnam + ToS | Memo | Go/no-go per market |

## Phase 1: read-only tools + paid fair value (no keys, no orders)

| Step | Where | Gate |
|---|---|---|
| `pm.search_markets`, `pm.get_book` | HyperMove `pm` tool module behind a feature flag | Works against the public Limitless API |
| Port the odds-table lookup to TS; nightly table refresh from Binance 1s | HyperMove service | TS output = Python output on 1,000 test windows |
| `pm.fair_value`, `pm.quote` behind x402 (n-payment) | HyperMove paid route | A paid call settles on Base Sepolia, then mainnet |
| Continuous book recorder (from `capture.mjs`) | Worker | 7 days of tape without gaps over 60 s |

## Phase 2: non-custodial execution (mode A), paper first

| Step | Where | Gate |
|---|---|---|
| Add a `partner-eoa` mode to `PredictionRuntime`: build typed data → return it unsigned; `submit_signed` verifies the digest and posts with HMAC + `onBehalfOf` | `~/.flashloan-agent/flashloan-skill/src/prediction/` (or extract a shared package) | Unit tests: digest equality, fee-rate refresh, `FEE_RATE_MISMATCH` retry, `425` handling |
| Sub-account onboarding (EOA proof headers) | HyperMove backend | Test user attached; `409` path tested |
| Policy engine (spend caps, allowlist, fair-value guard) | HyperMove | Blocks a 5m BUY above `max_price` in tests |
| Paper mode end-to-end | Same runtime | 50 paper orders: reconcile/cancel/redeem all green |
| ⚑ First live order with owner funds, tiny size | — | Fill, cancel and redeem verified on chain; referral stats show the attribution |

## Phase 3: OpenX listing

| Step | Where | Gate |
|---|---|---|
| Add tool calling to `skillExecutor.ts`, or an OpenX → HyperMove MCP proxy | `packages/agent/src/skills/` | The agent can call `pm.*` and show results |
| Replace the mock `paymentGate` with real n-payment x402 verification for this agent | `packages/api/src/middleware/paymentGate.ts` | A real receipt is verified on chain |
| ⚑ Publish "Prediction Concierge" via `/v3/concierge/onboard` | OpenX | Listed; per-query price set |

## Phase 4: distribution and funding

| Step | Gate |
|---|---|
| ⚑ Embeds with our `via` code on our site (link on Substack) | Click and attribution stats visible |
| ⚑ Grant applications (Polymarket Builders, Kalshi Builders, Gate) using the Phase 2 demo | Submitted |
| ⚑ Vietnamese tutorials (only if the legal check is "go") | Published via session file + approval |

## Phase 5: Polymarket V2 adapter (builder field)

Only if Phase 0 confirmed the terms. Build `PolymarketV2Adapter` with the same `pm.*` interface, sign the `builder` bytes32 into orders, and run it from a permitted host.

## Metrics (daily)

- Referred taker volume
- Referral USDC received
- x402 paid calls and revenue
- Orders blocked by the fair-value guard
- Distribution of user PnL, as an ethics check
- Ops error rates (`425`, `FEE_RATE_MISMATCH`, `429`)
